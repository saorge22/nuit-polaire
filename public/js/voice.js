// Vocal de proximité : les voix passent directement entre joueurs (WebRTC), le serveur fixe le volume de chacun.
import { audio } from './audio.js';

export class Voice {
  constructor(send) { this.send = send; this.peers = new Map(); this.me = 0; this.mic = null; this.muted = false; this.on = false; this.myLevel = 0; }

  /** Demande le micro. Sans micro, on écoute seulement. */
  async start(ice) {
    this.ice = ice; this.on = true;
    const ac = audio(); ac.resume?.();
    try {
      this.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      const an = this.an = ac.createAnalyser(); an.fftSize = 256; ac.createMediaStreamSource(this.mic).connect(an);
      this.apply();
    } catch (e) { this.mic = null; this.error = e.name === 'NotAllowedError' ? 'Micro refusé : tu entends les autres mais ils ne t’entendent pas' : 'Aucun micro trouvé : tu peux seulement écouter'; }
    for (const p of this.peers.values()) p.tx?.sender.replaceTrack(this.track).catch(() => {});
    setInterval(() => this.levels(), 100);
    return !!this.mic;
  }
  get track() { return this.mic?.getAudioTracks()[0] || null; }
  announce() { if (this.on) { this.closeAll(); this.send({ t: 'voice', on: 1, mic: !!this.mic && !this.muted }); } }
  toggle() { if (!this.mic) return; this.muted = !this.muted; this.apply(); this.send({ t: 'mic', on: !this.muted }); }
  apply() { if (this.track) this.track.enabled = !this.muted; }

  /** Met à jour la liste des correspondants. `voice` change quand quelqu'un recharge sa page : on refait le lien. */
  sync(me, players) {
    this.me = me; if (!this.on) return;
    const mine = players.find((p) => p.n === me)?.voice; if (!mine) return;
    const want = new Map(players.filter((p) => p.n !== me && p.voice).map((p) => [p.n, p.voice]));
    for (const [n, p] of this.peers) if (want.get(n) !== p.key) this.close(n);
    for (const [n, key] of want) if (!this.peers.has(n)) { const p = this.make(n, key); if (me < n) this.offer(p); }
  }
  make(n, key) {
    const pc = new RTCPeerConnection({ iceServers: this.ice }), p = { n, key, pc, queue: [], vol: 0, level: 0 };
    pc.onicecandidate = (e) => { if (e.candidate) this.send({ t: 'rtc', to: n, d: { c: e.candidate.toJSON() } }); };
    pc.ontrack = (e) => this.play(p, e.track);
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') p.tries = 0;
      if (pc.connectionState === 'failed' && this.peers.get(n) === p && this.me < n) setTimeout(() => { if (this.peers.get(n) !== p) return; this.close(n); this.offer(this.make(n, key)); }, 2000);
    };
    this.peers.set(n, p); return p;
  }
  async offer(p) {
    try { p.tx = p.pc.addTransceiver('audio', { direction: 'sendrecv' }); await p.tx.sender.replaceTrack(this.track); await p.pc.setLocalDescription(); this.send({ t: 'rtc', to: p.n, d: { s: p.pc.localDescription.toJSON() } }); } catch (e) { console.warn('vocal', e); }
  }
  async signal(from, d) {
    if (!this.on || !d) return;
    let p = this.peers.get(from);
    try {
      if (d.s?.type === 'offer') {
        if (!p || p.pc.signalingState !== 'stable' || p.pc.remoteDescription) { const key = p?.key; if (p) this.close(from); p = this.make(from, key); }
        await p.pc.setRemoteDescription(d.s);
        p.tx = p.pc.getTransceivers()[0]; p.tx.direction = 'sendrecv'; await p.tx.sender.replaceTrack(this.track);
        await p.pc.setLocalDescription(); this.send({ t: 'rtc', to: from, d: { s: p.pc.localDescription.toJSON() } });
      } else if (!p) return;
      else if (d.s) await p.pc.setRemoteDescription(d.s);
      else if (d.c) { if (!p.pc.remoteDescription) { p.queue.push(d.c); return; } await p.pc.addIceCandidate(d.c); }
      if (d.s) for (const c of p.queue.splice(0)) await p.pc.addIceCandidate(c);
    } catch (e) { console.warn('vocal', e); }
  }
  play(p, track) {
    const ac = audio(), stream = new MediaStream([track]);
    p.el = new Audio(); p.el.srcObject = stream; p.el.muted = true; p.el.play().catch(() => {}); // Chrome a besoin d'un lecteur pour que le flux arrive
    p.gain = ac.createGain(); p.gain.gain.value = 0; p.low = ac.createBiquadFilter(); p.low.type = 'lowpass'; p.low.frequency.value = 18000; p.an = ac.createAnalyser(); p.an.fftSize = 256;
    const src = ac.createMediaStreamSource(stream); src.connect(p.an); src.connect(p.low).connect(p.gain).connect(ac.destination);
    this.volume(p, p.vol, true);
  }
  volume(p, v, force) {
    if (v === p.vol && !force) return; p.vol = v; if (!p.gain) return;
    const t = audio().currentTime; p.gain.gain.setTargetAtTime(Math.abs(v) / 100 * 1.2, t, .08); p.low.frequency.setTargetAtTime(v < 0 ? 700 : 18000, t, .08);
  }
  volumes(map) { for (const p of this.peers.values()) this.volume(p, map[p.n] || 0); }
  levels() {
    const buf = new Uint8Array(128), lv = (an) => { an.getByteTimeDomainData(buf); let m = 0; for (const b of buf) m = Math.max(m, Math.abs(b - 128)); return m / 128; };
    this.myLevel = this.an && !this.muted ? lv(this.an) : 0; for (const p of this.peers.values()) p.level = p.an ? lv(p.an) : 0;
  }
  /** Qui parle et que j'entends ? */
  talking(n) { if (n === this.me) return this.myLevel > .06; const p = this.peers.get(n); return !!p && p.vol !== 0 && p.level > .06; }
  connected() { return [...this.peers.values()].filter((p) => p.pc.connectionState === 'connected').length; }
  close(n) { const p = this.peers.get(n); if (!p) return; this.peers.delete(n); p.pc.onconnectionstatechange = null; p.pc.close(); if (p.el) p.el.srcObject = null; p.gain?.disconnect(); }
  closeAll() { for (const n of [...this.peers.keys()]) this.close(n); }
}

// Puente con FL Studio: un script MIDI dentro de FL manda el estado del proyecto por un puerto virtual y acá se lee.
// El mensaje es sysex: F0 7D 5A [parte] [partes] [vuelta] texto F7. El texto es JSON en ASCII. Solo entra información: la app nunca le escribe a FL.
const Puente = {
  est: 'no', s: null, hace: 0, puerto: '', B: {}, L: [],
  en(f) { this.L.push(f); return () => this.L = this.L.filter(g => g !== f); }, avisa() { for (const f of [...this.L]) f(this); },
  get vivo() { return this.s && performance.now() - this.hace < 12000; }, get sirve() { return !!navigator.requestMIDIAccess; },
  recibe(d) { // d: Uint8Array con un mensaje completo
    if (d[0] !== 0xF0 || d[1] !== 0x7D || d[2] !== 0x5A || d.length < 8) return false; const [i, n, k] = [d[3], d[4], d[5]]; if (this.B.k !== k || this.B.n !== n) this.B = { k, n, P: [] }; let t = ''; for (let j = 6; j < d.length - 1; j++) t += String.fromCharCode(d[j]); this.B.P[i] = t;
    if (this.B.P.filter(x => x != null).length < n) return false; let s; try { s = JSON.parse(this.B.P.join('')); } catch { this.B = {}; return false; } this.B = {};
    const N = x => Number(x) || 0, tx = x => String(x ?? '').slice(0, 60); this.s = { bpm: N(s.bpm), modo: N(s.modo), pat: N(s.pat), np: N(s.np), pn: tx(s.pn), toca: N(s.toca), met: N(s.met), win: (s.win || []).slice(0, 5).map(N), ch: (s.ch || []).slice(0, 64).map(c => ({ n: tx(c.n), st: String(c.st || '').replace(/[^01]/g, '').padEnd(64, '0'), v: N(c.v), p: N(c.p), mu: N(c.mu), fx: N(c.fx) })), mx: (s.mx || []).slice(0, 64).map(m => ({ n: tx(m.n), v: N(m.v), p: N(m.p), m: N(m.m) })) };
    this.hace = performance.now(); this.est = 'si'; this.avisa(); return true;
  },
  async conecta() {
    if (!this.sirve) { this.est = 'nohay'; this.avisa(); return; } this.est = 'espera'; this.avisa();
    try { const m = this.m ||= await navigator.requestMIDIAccess({ sysex: true }); const une = () => { this.puerto = [...m.inputs.values()].map(i => { i.onmidimessage = e => this.recibe(e.data); return i.name; }).join(', '); this.avisa(); }; m.onstatechange = une; une(); if (!m.inputs.size) { this.est = 'sinpuerto'; this.avisa(); } }
    catch { this.est = 'nego'; this.avisa(); }
  },
};
setInterval(() => { if (Puente.est === 'si' && !Puente.vivo) { Puente.est = 'espera'; Puente.avisa(); } }, 3000);

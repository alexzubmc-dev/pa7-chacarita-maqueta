// El proyecto: canales, patrones, playlist y mezclador. Todo lo que se escucha sale de este objeto.
// Los tiempos van en pasos (semicorcheas). Las octavas usan la numeración de FL Studio: el Do central es C5 (nota 60).
const COL = ['#ff7a66', '#f2b75c', '#93cf8c', '#6fc5c9', '#93a9f2', '#c79ae4', '#ea94b4', '#c4c4c8'];
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, NOTA = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], NOTAES = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
const aMidi = s => { const m = /^([A-G])([#b]?)(\d+)$/.exec(s); if (!m) throw Error('nota ' + s); return PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * +m[3]; };
const nomNota = p => NOTA[p % 12] + Math.floor(p / 12), nomEs = p => NOTAES[p % 12];
const ESC = { mayor: [0, 2, 4, 5, 7, 9, 11], menor: [0, 2, 3, 5, 7, 8, 10], dorica: [0, 2, 3, 5, 7, 9, 10], pentmenor: [0, 3, 5, 7, 10], pentmayor: [0, 2, 4, 7, 9], blues: [0, 3, 5, 6, 7, 10] };
const ESCN = { mayor: 'Major (ionian) · mayor', menor: 'Minor natural (aeolian) · menor', dorica: 'Dorian · dórica', pentmenor: 'Minor pentatonic · pentatónica menor', pentmayor: 'Major pentatonic · pentatónica mayor', blues: 'Blues' };
const ACO = { mayor: [0, 4, 7], menor: [0, 3, 7], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], '7': [0, 4, 7, 10], '9': [0, 4, 7, 10, 14], m9: [0, 3, 7, 10, 14], sus4: [0, 5, 7], octava: [0, 12] };

// Instrumentos disponibles. bat: percusión (una sola nota). fl: con qué se consigue algo así en FL Studio.
const INS = {
  kick: { n: 'Kick', es: 'Bombo', bat: 1 }, clap: { n: 'Clap', es: 'Palmas', bat: 1 }, hat: { n: 'Hat', es: 'Platillo cerrado', bat: 1 }, snare: { n: 'Snare', es: 'Caja', bat: 1 },
  open: { n: 'Open hat', es: 'Platillo abierto', bat: 1 }, rim: { n: 'Rimshot', es: 'Aro de la caja', bat: 1 }, tom: { n: 'Tom', es: 'Tom', bat: 1 }, conga: { n: 'Conga', es: 'Conga', bat: 1 }, tamb: { n: 'Tambourine', es: 'Pandereta', bat: 1 }, shaker: { n: 'Shaker', es: 'Shaker', bat: 1 }, snap: { n: 'Snap', es: 'Chasquido', bat: 1 }, bell: { n: 'Cowbell', es: 'Cencerro', bat: 1 }, crash: { n: 'Crash', es: 'Platillo de choque', bat: 1 },
  bajo: { n: 'Bass', es: 'Bajo eléctrico', o: 28 }, sbajo: { n: 'Synth bass', es: 'Bajo sintetizado', o: 28 }, funk: { n: 'Funk guitar', es: 'Guitarra funk', o: 64 }, acus: { n: 'Acoustic guitar', es: 'Guitarra acústica', o: 52 }, ep: { n: 'E-piano', es: 'Piano eléctrico', o: 60 }, piano: { n: 'Piano', es: 'Piano', o: 60 }, brass: { n: 'Brass', es: 'Bronces', o: 60 }, pad: { n: 'Strings pad', es: 'Colchón de cuerdas', o: 60 }, lead: { n: 'Lead', es: 'Sinte solista', o: 72 }, voz: { n: 'Vocal guide', es: 'Voz guía', o: 60 },
};
const raiz = i => INS[i].bat ? 60 : INS[i].o >= 60 ? 60 : INS[i].o + 8;

// 'x...X..o' (x golpe, X fuerte, o fantasma) o '0 E2 2, 4 G4+B4 1.5 90' (paso, nota o acorde, largo, fuerza)
function notas(s, r = 60) {
  s = s.trim(); if (!s) return [];
  if (/^[xXo.\s|]+$/.test(s)) return [...s.replace(/[\s|]/g, '')].flatMap((c, t) => c === '.' ? [] : [{ t, l: 1, p: r, v: c === 'X' ? 1 : c === 'o' ? .32 : .78, s: 1 }]);
  return s.split(',').filter(x => x.trim()).flatMap(x => { const [t, n, l = 1, v = 78] = x.trim().split(/\s+/); return n.split('+').map(k => ({ t: +t, l: +l, p: aMidi(k), v: v / 100 })); });
}
let _id = 1;
const canal = (i, k, o = {}) => ({ id: o.id || i, i, n: o.n || INS[i].n, col: COL[k % 8], vol: .78, pan: 0, mut: false, mix: 0, cut: 1, atk: 0, rel: .25, sel: false, ...o });
const pista = (n, o = {}) => ({ n, vol: .8, pan: 0, mut: false, lc: 0, lo: 0, mi: 0, hi: 0, comp: 0, rev: 0, del: 0, sc: 0, ...o });
const NPIS = 8;
/* {bpm, sw, can:{kick:'x...'}} arma un patrón; {pats:[{n,bars,can}], lista:'0 0 0, 1 0 4'} arma varios. mez: {kick:1} rutea y mpis: {1:{vol:.6}} ajusta pistas */
function proy(o = {}) {
  const pats = o.pats || [{ n: o.n || 'Pattern 1', bars: o.bars, can: o.can || {} }], ids = [...new Set([...(o.orden || []), ...pats.flatMap(p => Object.keys(p.can))])];
  const ch = ids.map((id, k) => canal(id.replace(/\d$/, ''), k, { id, ...(o.ch?.[id] || {}), mix: o.mez?.[id] || 0 }));
  const P = { bpm: o.bpm || 120, sw: o.sw || 0, ch, pats: pats.map((p, k) => { const N = {}; for (const [id, s] of Object.entries(p.can)) N[id] = notas(s, raiz(id.replace(/\d$/, ''))); const fin = Math.max(0, ...Object.values(N).flat().map(n => n.t + .01)); return { n: p.n || 'Pattern ' + (k + 1), col: COL[(k + 1) % 8], bars: p.bars || (fin > 32 ? 4 : fin > 16 ? 2 : 1), N }; }), pat: 0, mix: Array.from({ length: NPIS + 1 }, (_, k) => pista(k ? 'Insert ' + k : 'Master', o.mpis?.[k])), lista: (o.lista || '').split(',').filter(x => x.trim()).map(x => { const [p, tr, b] = x.trim().split(/\s+/).map(Number); return { p, tr, b }; }), marc: (o.marc || []).map(([b, n]) => ({ b, n })), modo: o.modo || 'pat', esc: o.esc || null };
  if (ch[0]) ch[0].sel = true; return P;
}
const Bus = { L: [], en(f) { this.L.push(f); return () => this.L = this.L.filter(g => g !== f); }, di(tipo, d) { for (const f of [...this.L]) f(tipo, d); } };

// Estado vivo del estudio, con deshacer
const E = {
  P: proy(), ui: null, ev: {}, H: [], F: [],
  carga(P) { this.P = JSON.parse(JSON.stringify(P)); this.H = []; this.F = []; this.ev = {}; Bus.di('carga'); Bus.di('cambio'); },
  foto() { const s = JSON.stringify(this.P); if (this.H.at(-1) !== s) { this.H.push(s); if (this.H.length > 80) this.H.shift(); } this.F = []; },
  cambia(f, tipo) { this.foto(); f(this.P); this.nota(tipo); Bus.di('cambio'); }, // un cambio completo
  toca(tipo) { this.nota(tipo); Bus.di('cambio'); }, // sigue un gesto que ya sacó su foto
  nota(k) { if (k) { this.ev[k] = (this.ev[k] || 0) + 1; Bus.di('hizo', k); } },
  atras() { if (!this.H.length) return false; this.F.push(JSON.stringify(this.P)); this.P = JSON.parse(this.H.pop()); this.nota('deshacer'); Bus.di('cambio'); return true; },
  adelante() { if (!this.F.length) return false; this.H.push(JSON.stringify(this.P)); this.P = JSON.parse(this.F.pop()); Bus.di('cambio'); return true; },
  get pat() { return this.P.pats[this.P.pat]; }, c(id) { return this.P.ch.find(c => c.id === id); }, de(id, p = this.P.pat) { return this.P.pats[p]?.N[id] || []; },
};
const finLista = P => Math.max(1, ...P.lista.map(c => c.b + P.pats[c.p].bars));
if (typeof module !== 'undefined') module.exports = { proy, notas, aMidi, nomNota, INS, ESC, ACO, E, Bus, finLista, raiz };

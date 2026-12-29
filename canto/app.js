{
// ================= utilidades
const $ = s => document.querySelector(s), app = $('#app'), full = $('#full'), nav = $('#nav');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = a => a[Math.floor(Math.random() * a.length)];
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const median = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };
const NOM = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
const nom = m => NOM[((Math.round(m) % 12) + 12) % 12], nomO = m => nom(m) + (Math.floor(Math.round(m) / 12) - 1);
const dia = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const mas = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const I = {
  dial: '<path d="M4 17a9 9 0 1 1 16 0M12 14l4-6"/><circle cx="12" cy="14" r="1.5"/>', cal: '<path d="M12 20C5 15 3 12 3 8.700A4.700 4.700 0 0 1 12 7a4.700 4.700 0 0 1 9 1.700C21 12 19 15 12 20zM6 12h3l2-3 2 5 1.500-2H18"/>', lec: '<path d="M12 3l8 4.500-8 4.500-8-4.500zM4 12l8 4.500 8-4.500M4 16.500L12 21l8-4.500"/>', prog: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM9 13l2 2 4-4"/>', yo: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', ex: '<path d="M4 18h5v-4h5v-5h6V5"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  lee: '<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>', pro: '<path d="M5 20v-7M12 20V4M19 20v-11"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', pausa: '<path d="M8 5v14M16 5v14"/>', play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  menos: '<path d="M5 12h14"/>', mas: '<path d="M5 12h14M12 5v14"/>', oir: '<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6"/>',
};
const ic = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;

BY.libre = { id: 'libre', cat: 'cancion', n: 'Canto libre' };
// ================= datos guardados en el teléfono
const KEY = 'entona.v1', BASE = { rango: null, rangos: [], hist: [], rutinas: [], etapa: 0, mins: 15, guia: 'eco', vol: .7, lat: 0, aire: 0, hoy: null, prog: {}, cal: null };
let S = { ...BASE }, okSave = true;
const num = (v, d, a, b) => Number.isFinite(+v) && v !== null ? clamp(+v, a, b) : d, esDia = d => /^\d{4}-\d\d-\d\d$/.test(d);
function limpia(o) { // valida lo leído, también al importar una copia
  const r = { ...BASE }, L = a => Array.isArray(a) ? a.filter(x => x && esDia(x.d)) : [], rg = q => q && +q.hi - +q.lo >= 5 ? { lo: Math.round(num(q.lo, 48, 30, 90)), hi: Math.round(num(q.hi, 65, 35, 100)), med: !!q.med } : null;
  r.rango = rg(o.rango);
  r.rangos = L(o.rangos).map(x => ({ d: x.d, ...rg(x) })).filter(x => x.lo);
  r.hist = L(o.hist).filter(h => BY[h.e]).map(h => ({ d: h.d, e: h.e, s: h.s == null ? null : Math.round(num(h.s, 0, 0, 100)), t: Math.round(num(h.t, 0, 0, 7200)) }));
  r.rutinas = L(o.rutinas).map(x => ({ d: x.d, et: Math.round(num(x.et, 0, 0, ETAPAS.length - 1)) }));
  r.etapa = Math.round(num(o.etapa, 0, 0, ETAPAS.length - 1)); r.mins = [10, 15, 25].includes(o.mins) ? o.mins : 15;
  r.guia = o.guia === 'junto' ? 'junto' : 'eco'; r.vol = num(o.vol, .7, 0, 1); r.lat = num(o.lat, 0, 0, 400); r.aire = num(o.aire, 0, 0, 200);
  r.prog = {}; for (const p of PROG) { const q = o.prog?.[p.id]; if (q) { const l = (Array.isArray(q.l) ? q.l : []).filter(i => BY[i]); r.prog[p.id] = { id: p.id, k: Math.round(num(q.k, 0, 0, p.dias.length)), l, f: (Array.isArray(q.f) ? q.f : []).filter(i => l.includes(i)), h: Math.round(num(q.h, 0, 0, 20)) }; } }
  if (o.cal && ESCALAS.includes(o.cal.e)) r.cal = { e: o.cal.e, ini: Math.round(num(o.cal.ini, 48, 33, 96)), fin: Math.round(num(o.cal.fin, 67, 33, 96)), bpm: Math.round(num(o.cal.bpm, 90, 40, 200)), baja: o.cal.baja !== false };
  if (o.hoy && esDia(o.hoy.d) && Array.isArray(o.hoy.l)) r.hoy = { d: o.hoy.d, l: o.hoy.l.filter(i => BY[i]), f: (o.hoy.f || []).filter(i => BY[i]), c: !!o.hoy.c, m: r.mins };
  return r;
}
try { S = limpia(JSON.parse(localStorage.getItem(KEY)) || {}); } catch { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); okSave = true; } catch { okSave = false; } };
const rango = () => S.rango || { lo: 48, hi: 67 };

// grabaciones en IndexedDB
const idb = (modo, f, al = 'rec') => new Promise((ok, no) => {
  const q = indexedDB.open('entona', 2);
  q.onupgradeneeded = () => { for (const n of ['rec', 'song']) if (!q.result.objectStoreNames.contains(n)) q.result.createObjectStore(n, { keyPath: 'id' }); }; q.onerror = q.onblocked = () => no(q.error);
  q.onsuccess = () => { const t = q.result.transaction(al, modo), r = f(t.objectStore(al)); t.oncomplete = () => { ok(r.result); q.result.close(); }; t.onerror = t.onabort = () => { no(t.error); q.result.close(); }; };
});

// ================= audio
let ctx, master, stream, ana, src, buf, lock;
function audio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    master = ctx.createGain(); const c = ctx.createDynamicsCompressor(); master.connect(c).connect(ctx.destination);
  }
  master.gain.value = S.vol; ctx.resume(); return ctx;
}
const sesion = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch { } };
async function micOn() {
  audio(); if (stream && stream.getAudioTracks()[0].readyState === 'live') return true;
  if (!navigator.mediaDevices?.getUserMedia) throw { name: 'NoApi' };
  sesion('play-and-record');
  stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  ana = ctx.createAnalyser(); ana.fftSize = ctx.sampleRate > 60000 ? 4096 : 2048; buf = new Float32Array(ana.fftSize);
  src = ctx.createMediaStreamSource(stream); src.connect(ana); return true;
}
function micOff() { stream?.getTracks().forEach(t => t.stop()); src?.disconnect(); stream = ana = src = null; sesion('playback'); }
const oye = () => { if (!ana) return { midi: null, rms: 0 }; ana.getFloatTimeDomainData(buf); return Pitch.detect(buf, ctx.sampleRate); };
const micErr = e => e?.name === 'NotFoundError' ? 'No encuentro un micrófono en este dispositivo.'
  : e?.name === 'NotAllowedError' ? 'El micrófono está bloqueado. Dale permiso en los ajustes del navegador para esta página y volvé a intentar. Dentro de la app de Claude no está disponible: abrí la página en Chrome o Safari.'
  : 'No pude abrir el micrófono. Cerrá otras apps que lo estén usando y volvé a intentar.';
// tono de guía: parecido a un piano eléctrico
let voces = [];
function tono(m, t, dur, v = .3, a = m) {
  const g = ctx.createGain(), f = 440 * 2 ** ((m - 69) / 12), f2 = 440 * 2 ** ((a - 69) / 12), largo = dur > 1.1 || a !== m;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015);
  g.gain.exponentialRampToValueAtTime(v * (largo ? .6 : .35), t + dur * .85); g.gain.linearRampToValueAtTime(.0001, t + dur + .05); g.connect(master);
  for (const [h, k] of [[1, 1], [2, .4], [3, .18], [4, .08]]) {
    const o = ctx.createOscillator(), q = ctx.createGain(); q.gain.value = k; o.frequency.setValueAtTime(f * h, t);
    if (a !== m) o.frequency.exponentialRampToValueAtTime(f2 * h, t + dur);
    o.connect(q).connect(g); o.start(t); o.stop(t + dur + .1); voces.push(o); o.onended = () => voces.splice(voces.indexOf(o), 1);
  }
}
const callar = () => { [...voces].forEach(o => { try { o.stop(); } catch { } }); voces = []; };
async function despierta(on) { try { if (on) lock = await navigator.wakeLock?.request('screen'); else { lock?.release(); lock = null; } } catch { } }

// ================= tiempos y rutina
const patron = p => p.map(n => Array.isArray(n) ? { a: n[0], b: n[2] ?? n[0], d: n[1] } : { a: n, b: n, d: 1 });
const tiempos = p => patron(p).reduce((s, n) => s + n.d, 0);
function dura(e) { // segundos aproximados
  if (e.tipo === 'aire') return (e.series || Array(e.reps).fill(e.fases)).reduce((s, f) => s + f.reduce((x, y) => x + y[1], 0), 4);
  if (e.tipo === 'sosten') return 75; if (e.tipo === 'mia') return 180; if (e.tipo === 'quiz') return e.reps * 6;
  const b = 60 / e.bpm;
  if (e.frases) return e.frases.reduce((s, f) => s + (tiempos(f.pat) * 2 + 4) * b, 2);
  const T = e.gen || tiempos(e.pat), dem = e.ciego ? e.reps : 2;
  return (e.reps * (T + 3) + dem * (T + 1)) * b + 2;
}
const minT = s => s < 60 ? Math.round(s / 5) * 5 + ' s' : Math.max(1, Math.round(s / 60)) + ' min';
function debil() { // categoría con peor promedio reciente
  const r = ['afina', 'agil', 'reg', 'reso', 'ctrl'].map(c => [c, S.hist.filter(h => BY[h.e].cat === c && h.s != null).slice(-6).map(h => h.s)]).filter(x => x[1].length >= 3).map(([c, a]) => [c, avg(a)]).sort((a, b) => a[1] - b[1]);
  return r.length > 1 && r[0][1] < 75 ? r[0][0] : null;
}
function arma() {
  const e = ETAPAS[S.etapa], k = S.rutinas.filter(r => r.et === S.etapa).length, pick = (a, j = 0) => a[(k + j) % a.length];
  const ini = [pick(e.aire), pick(e.calor)], fin = S.mins > 10 ? [pick(e.oido), ...(S.mins > 15 ? [pick(e.can)] : []), 'mia', 'c5'] : ['c5'];
  let tec = [], tot = [...ini, ...fin].reduce((s, i) => s + dura(BY[i]) + 20, 0);
  const cola = e.tec.map((_, j) => pick(e.tec, j)), d = debil();
  if (d) { const x = EX.find(q => q.cat === d && e.tec.includes(q.id)); if (x) cola.splice(1, 0, x.id); }
  cola.push('s1', 'a4', 's3', 'a5', 'a2', 's2', 'a8', 'a6', 'g2');
  for (const i of [...new Set(cola)]) if (!tec.length || tot + dura(BY[i]) / 2 < S.mins * 60) { tec.push(i); tot += dura(BY[i]) + 20; }
  return [...ini, ...tec, ...fin];
}
function rutina() {
  const h = dia();
  if (!S.hoy || S.hoy.d !== h || (!S.hoy.f.length && S.hoy.m !== S.mins)) { S.hoy = { d: h, l: arma(), f: [], c: false, m: S.mins }; save(); }
  return S.hoy;
}
const diasCon = () => new Set(S.hist.map(h => h.d));
function racha() { const s = diasCon(); let d = new Date(), n = 0; if (!s.has(dia(d))) d = mas(d, -1); while (s.has(dia(d))) { n++; d = mas(d, -1); } return n; }

// ================= dibujos
// boca en matriz de puntos: L labio, M sombra, B brillo, D diente, O fondo, T lengua
const MAPA = `...............LLL....LLL...............
............LLLLLLLLLLLLLLLL............
..........LLLBBBBBLLLLLLLLLLL...........
.........LLBBLLLLLLLLLLLLLLLLLL.........
........LLBLLLLLLLLLLLLLLLLLLLLL........
.......LLBLLLLLLDDDDDDDDLLLLLLLLL.......
......LLLLLLBDDDDDDDDDDDDDDLLLLLLL......
.....LLLLLBDDDDDDDDDDDDDDDDDDLLLLLL.....
....LLLLLDDDDDDDDDDDDDDDDDDDDDDLLLLL....
...LLLLLOOOOODDDDDDDDDDDDDOOOOOOLLLLL...
..LLLLLOOOOOOOOOOOOOOOOOOOOOOOOOOLLLLL..
...LLLLLOOOOOOOOOOOOOOOOOOOOOOOOLLLLL...
....LLLLMOOOOOOOOOOOOOOOOOOOOOOLLLLL....
....LLLLLOOOOOOOOOTTTTOOOOOOOOOLLLLL....
.....LLLLLOOOOTTTTTTTTTTTOOOOOLLLLL.....
......LLLLLOOTTTTTTTTTTTTTTOOLLLLL......
.......LLLLLTTTTTTTTTTTTTTTTLLLLL.......
........LLLLLLTTTTTTTTTTTTLLLLLL........
.........LLLLLLLTTTTTTTTLLLLLLL.........
..........MLLLLLLLLLLLLLLLLLLM..........
...........MLLLLLLLLLLLLLLLLM...........
............MMMLLLLLLLLLLMM.............
..............MMMMMMMMMMMM..............
.................MMMMMM.................`.split('\n');
const PUNTO = { L: [4, '#fff'], B: [4.6, '#fff'], M: [2.6, '#a9a9ad'], D: [2.6, '#8c8c91'], O: [1.3, '#5b5b60'], T: [3.6, '#ff3b27'] };
const BOCA = `<svg class="boca" viewBox="8 -4 384 248" aria-hidden="true">${MAPA.flatMap((f, y) => [...f].map((k, x) => PUNTO[k] ? `<circle cx="${x * 10 + 5}" cy="${y * 10 + 5}" r="${PUNTO[k][0]}" fill="${PUNTO[k][1]}"/>` : '')).join('')}</svg>`;
function notas(e, w = 56, h = 40, pad = 7) { // miniatura con la forma del ejercicio
  const c = '#fff';
  if (e.tipo === 'mia') e = { pat: [0, 4, 2, 7, 5, 9, 7] };
  if (e.tipo === 'aire' || e.tipo === 'sosten') { const f = e.fases || (e.series ? [['in', 4], ['s', 9]] : [['in', 3], ['s', 12]]), T = f.reduce((s, x) => s + x[1], 0); let x = 0, y = h - pad, d = `M${pad} ${y}`; for (const [k, t] of f) { x += t / T * (w - 2 * pad); y = k === 'in' ? pad : k === 'hold' ? y : h - pad; d += ` L${pad + x} ${y}`; } return `<path d="${d}Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`; }
  const p = patron(e.pat || e.frases?.[0].pat || (e.tipo === 'quiz' ? [0, [7, 1]] : e.gen > 3 ? [0, 4, 2, 7, 5] : [0, 5, 2])), T = p.reduce((s, n) => s + n.d, 0), lo = Math.min(...p.map(n => Math.min(n.a, n.b))), hi = Math.max(...p.map(n => Math.max(n.a, n.b))), al = pad > 7 ? 14 : 5;
  const X = t => pad + al / 2 + t / T * (w - 2 * pad - al), Y = n => hi === lo ? h / 2 : h - pad - al / 2 - (n - lo) / (hi - lo) * (h - 2 * pad - al); let t = 0;
  return p.map(n => { const a = X(t); t += n.d; return `<path d="M${a} ${Y(n.a)}L${Math.max(a + .1, X(t) - al * 1.25)} ${Y(n.b)}" stroke="${c}" stroke-width="${al}" stroke-linecap="round"/>`; }).join('');
}
// dibujos de los programas: f(x, y) da el radio del punto; negativo = rojo
const ARTE = {
  diaria: (x, y) => { const h = 2 + 8 * Math.abs(Math.sin(x * .55) * Math.cos(x * .21 + .6)), on = Math.abs(y - 6) <= h / 2; return on ? (x === 17 ? -3.8 : 3.8) : 1; },
  agudas: (x, y) => { const c = 12 - 12 * (x / 35) ** 2.2; return Math.abs(y - c) < .8 ? (x > 31 ? -4.2 : 4.2) : y > c ? 1.2 + 1.6 * Math.max(0, 1 - (y - c) / 7) : .8; },
  mixta: (x, y) => { const a = Math.hypot(x - 13, y - 6) < 6.4, b = Math.hypot(x - 22, y - 6) < 6.4; return a && b ? -4 : a || b ? 2.6 : .8; },
  vibrato: (x, y) => { const c = 6 + Math.sin(x * .95) * Math.min(4.6, x * .16); return Math.abs(y - c) < .95 ? 4 : .9; },
  terap: (x, y) => { let v = .8; for (const [a, b, q] of [[6, 9, 2.6], [12, 4, 1.7], [18, 7.5, 3.4], [25, 3, 2], [30, 9, 2.5]]) { const d = Math.hypot(x - a, y - b); if (d < q) v = d > q - 1.1 ? 3.8 : 1.6; } return v; },
  armonia: (x, y) => { const s = [0, 2, 1, 0][Math.floor(x / 9)], n = [10 - s * .5, 6 - s, 2 - s * .5].map(Math.round); return x % 9 === 8 ? .8 : y === n[1] ? -4 : y === n[0] || y === n[2] ? 3.8 : .8; },
  oido: (x, y) => { const d = Math.hypot(x - 6, y - 6); return d < 1.5 ? -4 : 1 + 3 * Math.max(0, Math.cos(d * 1.25)) * Math.max(.15, 1 - d / 32); },
};
const arte = id => `<svg class="arte" viewBox="0 0 360 130" aria-hidden="true">${Array.from({ length: 36 * 13 }, (_, i) => { const x = i % 36, y = Math.floor(i / 36), v = ARTE[id](x, y); return `<circle cx="${x * 10 + 5}" cy="${y * 10 + 5}" r="${Math.abs(v).toFixed(1)}" fill="${v < 0 ? '#ff3b27' : v > 2.2 ? '#fff' : v > 1.5 ? '#a9a9ad' : '#5b5b60'}"/>`; }).join('')}</svg>`;
const mini = e => `<svg class="shape" viewBox="0 0 56 40" aria-hidden="true">${notas(e)}</svg>`;
const fila = (e, o = {}) => `<li><button class="item" data-a="${o.a || 'ver'}" data-v="${e.id}">${mini(e)}<span><b>${e.n}</b><small>${o.hecho ? (practicado(dia(), e.id) ? '<span class="ok">Hecho</span>' : 'Saltado') : `${CATS[e.cat]}, ${minT(dura(e))}`}</small></span>${ic('play')}</button></li>`;
function teclas(lo, hi) {
  const a = Math.min(36, lo - lo % 12), n = Math.ceil((Math.max(84, hi + 1) - a) / 12) * 7, bl = [0, 2, 4, 5, 7, 9, 11]; let w = '', b = '';
  for (let i = 0; i < n; i++) { const m = a + 12 * Math.floor(i / 7) + bl[i % 7], on = x => x >= lo && x <= hi ? 'on' : ''; w += `<i class="${on(m)}"></i>`; if (![2, 6].includes(i % 7)) b += `<u class="${on(m + 1)}" style="left:${(i + .68) / n * 100}%;width:${.64 / n * 100}%"></u>`; }
  return `<div class="keys" role="img" aria-label="Teclado con tu rango marcado, de ${nomO(lo)} a ${nomO(hi)}">${w}${b}</div>`;
}

// ================= pantallas
let tab = 'hoy', sub = 'pro';
const tipoVoz = (lo, hi) => { const c = lo + Math.min(hi - lo, 24) * .5; return c < 53 ? 'grave (cerca de bajo o barítono)' : c < 58 ? 'media (cerca de barítono o tenor)' : c < 63 ? 'media-aguda (cerca de tenor o contralto)' : c < 67 ? 'aguda (cerca de mezzosoprano)' : 'muy aguda (cerca de soprano)'; };
const TABS = { libre: ['Afinador', 'dial'], cal: ['Calentamiento', 'cal'], hoy: ['Lecciones', 'lec'], prog: ['Programa', 'prog'], pro: ['Perfil', 'yo'] };
const seg = (k, n) => `<span class="seg" role="img" aria-label="${Math.min(k, n)} de ${n} días">${Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'on' : ''}"></i>`).join('')}</span>`;
const cajaSong = () => `<p class="soft" id="cn">Elegí un audio de tu teléfono, como una pista de karaoke. Queda guardado acá. Usá audífonos para que el micrófono oiga solo tu voz.</p><div id="cp" hidden><audio id="ca" controls></audio><div class="chips" role="group" aria-label="Velocidad" style="margin:10px 0">${[['0.6', 'Lenta'], ['0.8', 'Media'], ['1', 'Normal']].map(([v, n]) => `<button data-a="velo" data-v="${v}" aria-pressed="${v === '1'}">${n}</button>`).join('')}<button data-a="atras">−5 s</button></div></div><input type="file" id="cf" accept="audio/*,.mp3,.m4a,.wav"><label class="btn alt" for="cf">Elegir audio</label>`;
// calentamiento a medida
const ext = e => { const p = patron(e.pat).flatMap(n => [n.a, n.b]); return [Math.min(...p), Math.max(...p)]; };
function calFit(id) { const e = BY[id], g = rango(), [a, b] = ext(e), lib = g.hi - g.lo - (b - a), ini = lib > 4 ? g.lo + 2 : g.lo + Math.max(0, Math.floor(lib / 2)); return { e: id, ini, fin: Math.max(ini + b - a, Math.min(g.hi - (lib > 4 ? 2 : 0), ini + b - a + 7)), bpm: e.bpm, baja: true }; }
const calS = () => { S.cal ||= calFit('a3'); const [a, b] = ext(BY[S.cal.e]); if (S.cal.fin - S.cal.ini < b - a) S.cal.fin = S.cal.ini + b - a; return S.cal; };
function calK(c) { const [a, b] = ext(BY[c.e]), x = c.ini - a, n = c.fin - b - x, up = Array.from({ length: n + 1 }, (_, i) => x + i); return c.baja ? [...up, ...up.slice(0, -1).reverse()] : up; }
function ir(t) { if (tab === 'libre' && t !== 'libre') libreOff(); tab = t; pinta(); scrollTo(0, 0); }
function pinta() {
  nav.innerHTML = Object.entries(TABS).map(([k, [n, i]]) => `<button data-a="tab" data-v="${k}" ${k === tab ? 'aria-current="page"' : ''}><span>${ic(i)}</span>${n}</button>`).join('');
  app.innerHTML = V[tab](); if (tab === 'libre') libreIni(); if (tab === 'cal') { const c = $('.chips.scroll'), b = c.querySelector('[aria-pressed=true]'); c.scrollLeft = b.offsetLeft - (c.clientWidth - b.offsetWidth) / 2; }
}
const V = {
  hoy() {
    const r = rutina(), q = r.l.filter(i => !r.f.includes(i)), et = ETAPAS[S.etapa], seg = q.reduce((s, i) => s + dura(BY[i]) + 20, 0), con = diasCon(), hoy = new Date(), lun = mas(hoy, -((hoy.getDay() + 6) % 7)), k = S.rutinas.filter(x => x.et === S.etapa).length, n = racha(), g = rango();
    const N = 'Día ' + (S.rutinas.length + (r.c ? 0 : 1));
    const T = !S.rango ? ['Hola', 'Primero, tu voz', 'En un minuto encuentro tu nota más grave y tu más aguda. Con eso ajusto cada ejercicio a vos.', 'Medir mi voz', 'rango']
      : r.c ? [N, 'Rutina de hoy hecha', 'Mañana te espera otra. Descansá la voz o cantá algo por gusto.', 'Cantar libre', 'tab']
      : [N, r.f.length ? `Te quedan ${minT(seg)}` : `Tu rutina de hoy, ${minT(seg)}`, r.f.length ? `Te faltan ${q.length} ${q.length === 1 ? 'ejercicio' : 'ejercicios'}.` : et.foco, r.f.length ? 'Continuar' : 'Empezar', 'rutina'];
    return `<header class="top"><div class="lab">${hoy.toLocaleDateString('es', { weekday: 'long' })}<br>${hoy.toLocaleDateString('es', { day: 'numeric', month: 'long' })}</div><div class="big">${T[0]}</div><h1 class="lab">${T[1]}<i class="pt"></i></h1></header>
    <section class="card">${BOCA}<p>${T[2]}</p><button class="btn wide" data-a="${T[4]}" data-v="libre">${T[3]}</button>${S.rango ? '' : '<div class="row" style="justify-content:center;margin-top:6px"><button class="link" data-a="manual">Ajustar mi voz a mano</button></div>'}</section>
    <div class="week">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((x, i) => { const d = mas(lun, i), s = con.has(dia(d)); return `<div class="${s ? 'si' : ''} ${dia(d) === dia() ? 'hoy' : ''}"><i>${d.getDate()}</i>${x}</div>`; }).join('')}</div>
    <div class="dos"><button class="card cla" data-a="tab" data-v="pro"><span class="lab">Racha</span><span class="num">${n}</span>${n === 1 ? 'día seguido' : 'días seguidos'}</button><button class="card" data-a="tab" data-v="pro"><span class="lab">Tu voz</span><span class="num">${S.rango ? g.hi - g.lo : '–'}</span>${S.rango ? `${nomO(g.lo)} a ${nomO(g.hi)}` : 'sin medir'}</button></div>
    <section class="card"><h2 style="margin-bottom:4px">Nivel ${S.etapa + 1}: ${et.n}</h2><p class="soft">${k >= POR_ETAPA ? 'Completaste las rutinas de este nivel.' : `Rutina ${k + (r.c ? 0 : 1)} de ${POR_ETAPA}`}</p>
    ${k >= POR_ETAPA && S.etapa < ETAPAS.length - 1 ? `<p><button class="btn" data-a="sube">Pasar a ${ETAPAS[S.etapa + 1].n}</button></p>` : ''}
    ${r.f.length ? '' : `<div class="chips" role="group" aria-label="Duración">${[10, 15, 25].map(m => `<button data-a="mins" data-v="${m}" aria-pressed="${S.mins === m}">${m} min</button>`).join('')}</div>`}
    <ul class="list" style="margin-top:10px">${r.l.map(i => fila(BY[i], { a: 'rut1', hecho: r.f.includes(i) })).join('')}</ul></section>${okSave ? '' : '<p class="card">Este navegador no me deja guardar tu progreso. Salí del modo privado para conservarlo.</p>'}`;
  },
  cal() {
    const c = calS(), e = BY[c.e], g = rango(), K = calK(c), t = dura({ ...e, reps: K.length, bpm: c.bpm }), fuera = S.rango && (c.ini < g.lo || c.fin > g.hi);
    const paso = (k, n, v) => `<div class="step"><span>${n}</span><button data-a="cs" data-v="${k}-" aria-label="Bajar: ${n.toLowerCase()}">−</button><b>${v}</b><button data-a="cs" data-v="${k}+" aria-label="Subir: ${n.toLowerCase()}">+</button></div>`;
    return `<header class="top"><h1>Calentamiento</h1></header>
    <div class="chips scroll" role="group" aria-label="Escala">${ESCALAS.map(i => `<button data-a="ce" data-v="${i}" aria-pressed="${i === c.e}">${BY[i].n}</button>`).join('')}</div>
    <section class="card cla"><svg class="pic" viewBox="0 0 320 84" aria-hidden="true">${notas(e, 320, 84, 14)}</svg><div class="row" style="justify-content:space-between"><h2 style="margin:0">${e.n}</h2><span>«${Array.isArray(e.syl) ? e.syl.join('-') : e.syl}», ${K.length} ${K.length === 1 ? 'vuelta' : 'vueltas'}</span></div></section>
    <section class="card">${paso('ini', 'Nota inicial', nomO(c.ini))}${paso('fin', 'Nota final', nomO(c.fin))}${paso('bpm', 'Velocidad', c.bpm)}
    <div class="chips" style="margin:14px 0"><button data-a="cb" aria-pressed="${c.baja}">Subir y bajar</button><button data-a="cr" aria-pressed="false">Adaptar a mi rango</button></div>
    ${fuera ? '<p><i class="pt" style="margin:0 8px 0 0"></i>Sale de tu rango medido. Probá con cuidado.</p>' : ''}<p id="err" class="msg" hidden></p><button class="btn wide" data-a="calva">Empezar, ${minT(t)}</button><div class="row" style="justify-content:center"><button class="link" data-a="calva" data-v="sin">Sin micrófono</button></div></section>
    <section class="card"><h2 style="margin-bottom:4px">Guiados</h2><ul class="list">${EX.filter(e => e.cat === 'calor').map(e => fila(e)).join('')}</ul></section>`;
  },
  prog() {
    return `<header class="top"><h1>Programa</h1></header><h2 class="fuera">Temas</h2><div class="temas">${TEMAS.map(([n, l], i) => `<button data-a="tema" data-v="${i}"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="#111112"/><circle cx="40" cy="40" r="34" pathLength="24" class="o2"/><g transform="translate(12 20)">${notas(BY[l.split(' ')[0]])}</g></svg>${n}</button>`).join('')}</div>
    <h2 class="fuera">Programas</h2>${[{ id: 'diaria', n: ['Rutina', 'diaria'], sub: ETAPAS[S.etapa].n + ': ' + ETAPAS[S.etapa].foco, d: 1 }, ...PROG].map(p => { const q = S.prog[p.id], hechos = p.d ? S.rutinas.filter(x => x.et === S.etapa).length : q?.k || 0, tot = p.d ? POR_ETAPA : p.dias.length;
      return `<button class="card prg" data-a="${p.d ? 'tab' : 'pver'}" data-v="${p.d ? 'hoy' : p.id}">${arte(p.id)}<span class="lab">${p.n[0]}</span><span class="tit">${p.n[1]}</span><span class="soft">${p.sub}</span>${hechos || p.d ? seg(hechos, tot) : ''}</button>`; }).join('')}`;
  },
  libre() {
    const a = clamp(12 * Math.round((rango().lo + 5) / 12), 36, 72), g = rango();
    return `<header class="top"><h1>Afinador vocal</h1><p class="soft">${S.rango ? `Tu voz va de ${nomO(g.lo)} a ${nomO(g.hi)}.` : 'Medí tu voz para ver tu rango en el dial.'}</p></header>
    <section class="card"><div class="dial"><canvas id="dial" role="img" aria-label="Dial de notas con tu rango marcado"></canvas><div><b id="ln">–</b><span id="lh">&nbsp;</span></div></div><p id="lc" class="est">Tocá empezar y cantá una nota</p>
    <div class="row" style="justify-content:center"><button class="btn" id="lbtn" data-a="lmic">Empezar</button><button class="btn alt rec" id="rbtn" data-a="graba" hidden>Grabar</button></div><p id="lerr" class="msg" hidden></p></section>
    <section class="card"><h2>Tu rango</h2><p>${S.rango ? `${g.hi - g.lo} semitonos. Voz ${tipoVoz(g.lo, g.hi)}.` : 'Sin medir. Lleva un minuto.'}</p><div class="row"><button class="btn alt" data-a="rango">${S.rango ? 'Medir otra vez' : 'Medir mi voz'}</button><button class="link" data-a="manual">Ajustar a mano</button></div></section>
    <section class="card"><h2>Tu línea</h2><canvas id="libre" role="img" aria-label="Línea de tu voz en vivo"></canvas></section>
    <section class="card"><h2>Tu canción favorita</h2>${cajaSong()}</section>
    <section class="card"><h2>Nota de referencia</h2><div class="piano">${NOM.map((x, i) => `<button class="${x.includes('♯') ? 'n' : ''}" data-a="toca" data-v="${a + i}" aria-label="${nomO(a + i)}">${x.includes('♯') ? '' : x}</button>`).join('')}</div></section>
    <section class="card"><h2>Mis grabaciones</h2><div id="recs"></div></section>`;
  },
  pro: () => `<header class="top"><h1>Perfil</h1></header><div class="chips" role="group" aria-label="Sección" style="margin-bottom:14px">${[['pro', 'Progreso'], ['lee', 'Aprender'], ['aju', 'Ajustes']].map(([k, n]) => `<button class="osc" data-a="sub" data-v="${k}" aria-pressed="${sub === k}">${n}</button>`).join('')}</div>${P[sub]()}`,
};
const P = {
  lee: () => `${LECC.map((l, i) => `<details class="card" ${i ? '' : 'open'}><summary>${l.t}</summary><div>${l.p.map(p => `<p>${p}</p>`).join('')}${l.ex ? `<button class="btn alt" data-a="ver" data-v="${l.ex}">Practicar: ${BY[l.ex].n}</button>` : ''}</div></details>`).join('')}`,
  pro() {
    const r = rango(), h = S.hist, hoy = new Date(), n = racha(), D = Array.from({ length: 14 }, (_, i) => { const d = mas(hoy, i - 13); return { d, m: h.filter(x => x.d === dia(d)).reduce((s, x) => s + x.t, 0) / 60 }; }), mx = Math.max(10, ...D.map(d => d.m));
    const sk = Object.entries(CATS).map(([c, n]) => [n, h.filter(x => BY[x.e].cat === c && x.s != null).slice(-6).map(x => x.s)]).filter(x => x[1].length), R = S.rangos;
    return `<section class="card cla nums"><div><span class="num">${n}</span>${n === 1 ? 'día seguido' : 'días seguidos'}</div><div><span class="num">${Math.round(h.reduce((s, x) => s + x.t, 0) / 60)}</span>minutos</div><div><span class="num">${S.rutinas.length}</span>rutinas</div></section>
    <section class="card"><h2>Tu rango</h2>${S.rango ? `<p>De ${nomO(r.lo)} a ${nomO(r.hi)}, ${r.hi - r.lo} semitonos.${R.length > 1 && r.med ? ` La primera vez fueron ${R[0].hi - R[0].lo}.` : ''}</p>` : '<p>Aún no lo mido. Uso un rango medio mientras tanto.</p>'}${teclas(r.lo, r.hi)}
    <div class="row" style="margin-top:14px"><button class="btn alt" data-a="rango">${S.rango ? 'Medir otra vez' : 'Medir mi voz'}</button><button class="link" data-a="manual">Ajustar a mano</button></div></section>
    <section class="card"><h2>Minutos, últimos 14 días</h2><div class="days">${D.map(x => `<div class="${x.m ? '' : 'no'}">${x.m >= 1 ? Math.round(x.m) : ''}<i style="--v:${x.m / mx * 75}%"></i>${x.d.getDate()}</div>`).join('')}</div></section>
    <section class="card"><h2>Puntaje por habilidad</h2>${sk.length ? sk.map(([n, a]) => `<div class="bar"><span>${n}</span><i style="--v:${avg(a)}%"></i><b>${Math.round(avg(a))}</b></div>`).join('') + '<p class="small soft">Promedio de tus últimos 6 intentos en cada una.</p>' : '<p class="soft">Aparece cuando termines tu primer ejercicio con micrófono.</p>'}${S.aire ? `<p>Tu «ssss» más largo: ${S.aire.toFixed(1)} segundos.</p>` : ''}</section>`;
  },
  aju: () => `<section class="card"><h2>Nivel</h2><div class="chips">${ETAPAS.map((e, i) => `<button data-a="etapa" data-v="${i}" aria-pressed="${S.etapa === i}">${i + 1}. ${e.n}</button>`).join('')}</div></section>
    <section class="card"><h2>Ajustes</h2><p id="gl">Guía</p><div class="chips" role="group" aria-labelledby="gl"><button data-a="guia" data-v="eco" aria-pressed="${S.guia === 'eco'}">Escucho y repito</button><button data-a="guia" data-v="junto" aria-pressed="${S.guia === 'junto'}">Suena conmigo</button></div>
    <p class="small soft" style="margin-top:8px">«Suena conmigo» solo con audífonos. Si no, el micrófono oye la guía y el puntaje sale falso.</p>
    <label for="vol">Volumen de la guía</label><input type="range" id="vol" min="0" max="1" step=".05" value="${S.vol}">
    <label for="lat">Retraso de audio: <span id="latv">${S.lat}</span> ms</label><input type="range" id="lat" min="0" max="400" step="20" value="${S.lat}"><p class="small soft">Subilo si tu línea sale tarde respecto a las barras. Pasa con audífonos Bluetooth, que pueden tardar 200 ms o más.</p></section>
    <section class="card"><h2>Copia de seguridad</h2><p class="soft">Tu progreso vive solo en este teléfono. Copiá este texto a tus notas de vez en cuando. Las grabaciones no van incluidas.</p><textarea id="copia" aria-label="Copia de seguridad" spellcheck="false"></textarea><div class="row" style="margin-top:10px"><button class="btn alt" data-a="copia">Copiar mi progreso</button><button class="link" data-a="pega">Restaurar lo pegado</button></div><p id="cmsg" role="status" class="soft" style="margin-top:8px"></p></section>`,
};

// ================= pantalla completa
let cierra = null, rut = null, med = null; // rut: rutina en curso (la del día o un programa). med: calentamiento a medida
function abre(html, cls = '') { cierra?.(); cierra = null; full.className = cls; full.innerHTML = html; full.hidden = false; app.inert = nav.inert = true; full.scrollTop = 0; }
function sale() { cierra?.(); cierra = null; callar(); micOff(); despierta(false); ctx?.suspend(); full.hidden = true; full.innerHTML = ''; app.inert = nav.inert = false; rut = null; med = null; pinta(); }
const barra = (t, s = '') => `<div class="fbar"><button class="round" data-a="sale" aria-label="Cerrar">${ic('x')}</button><div><b>${t}</b><span class="small" id="sub">${s}</span></div><span style="width:48px"></span></div>`;
function ver(id) {
  const e = BY[id], r = rut, i = r?.l.indexOf(id), mic = !e.tipo || e.tipo === 'sosten' || e.tipo === 'mia';
  callar(); med = null;
  abre(`${barra(r ? `Ejercicio ${i + 1} de ${r.l.length}` : CATS[e.cat], '')}<div class="fbody"><svg class="pic" viewBox="0 0 320 120" aria-hidden="true">${notas(e, 320, 120, 20)}</svg><h1>${e.n}</h1><p style="font-size:18px;margin-top:8px">${e.para}</p>
   <ol class="steps">${e.como.map(x => `<li>${x}</li>`).join('')}</ol><p class="msg">${e.ojo}</p>${e.armo ? '<p class="msg"><i class="pt" style="margin:0 8px 0 0"></i>Necesitás audífonos: las otras voces suenan mientras cantás.</p>' : !e.tipo && S.guia === 'eco' ? '<p class="soft small">Escuchá el ejemplo en silencio y cantá cuando diga «Tu turno».</p>' : ''}<p id="err" class="msg" hidden></p></div>
   <div class="ffoot"><button class="btn wide" data-a="va" data-v="${id}">${e.armo ? 'Tengo audífonos' : 'Empezar'}, ${minT(dura(e))}</button><div class="row" style="justify-content:center">${mic ? `<button class="link" data-a="sinmic" data-v="${id}">${e.armo ? 'Sin audífonos, sin puntaje' : 'Sin micrófono'}</button>` : ''}${r ? `<button class="link" data-a="salta" data-v="${id}">Saltar</button>` : ''}</div></div>`);
}
let ocupado = false;
async function va(id, mic = true) {
  if (ocupado) return; const e = BY[id], den = !full.hidden; audio(); if (e.tipo === 'quiz' || e.tipo === 'aire') { sesion('playback'); mic = false; }
  if (mic) {
    ocupado = true; try { await micOn(); } catch (x) { const p = $('#err'); if (p) { p.textContent = micErr(x) + (e.tipo ? '' : ' También podés practicar sin micrófono.'); p.hidden = false; p.scrollIntoView({ block: 'center' }); } return; } finally { ocupado = false; }
    if (den ? full.hidden : tab !== 'cal') return micOff();
  } else micOff();
  despierta(true); const f = { aire: respira, sosten, quiz, mia }[e.tipo]; f ? f(e, mic) : canta(e, mic, med);
}
function fin(e, s, t, html) { // s: 0-100 o null
  if (t >= 10) { S.hist.push({ d: dia(), e: e.id, s, t: Math.round(t) }); if (S.hist.length > 4000) S.hist.shift(); }
  const r = S.hoy, R = rut; if (r && r.d === dia() && r.l.includes(e.id) && !r.f.includes(e.id)) r.f.push(e.id);
  if (R && R !== r && !R.f.includes(e.id)) { R.f.push(e.id); R.h++; }
  const ult = R && R.f.length >= R.l.length, sig = R && R.l.find(i => !R.f.includes(i)), pd = ult && R !== r && PROG.find(p => p.id === R.id), k0 = R?.k; cerrarRut(); if (pd) avanza(R); save(); callar(); micOff(); despierta(false);
  const prev = S.hist.filter(h => h.e === e.id && h.s != null).slice(0, -1).slice(-5).map(h => h.s);
  abre(`${barra(e.n)}<div class="fbody">${s == null ? '' : `<div class="score">${s}</div><p style="font-size:20px;font-weight:600;margin-top:10px">${s >= 85 ? 'Muy afinado' : s >= 65 ? 'Buen trabajo' : s >= 40 ? 'Vas tomando forma' : 'Con calma, esto se entrena'}${prev.length ? `. Tu promedio era ${Math.round(avg(prev))}.` : '.'}</p>`}${html}${ult ? `<h2>${pd ? R.k >= 7 ? `Completaste ${pd.n.join(' ').toLowerCase()}` : R.k > k0 ? `Terminaste el día ${R.k} de 7` : 'Este día queda pendiente' : 'Terminaste la rutina de hoy'}</h2><p>Tomá agua y dejá descansar la voz un rato.</p>` : ''}</div>
   <div class="ffoot">${sig ? `<button class="btn wide" data-a="sig" data-v="${sig}">Sigue: ${BY[sig].n}</button>` : '<button class="btn wide" data-a="sale">Listo</button>'}<button class="link" style="justify-self:center" data-a="${med ? 'calva' : 'ver2'}" data-v="${med ? '' : e.id}">Repetir</button></div>`, 'redf');
}
const practicado = (d, i) => S.hist.some(h => h.d === d && h.e === i);
function cerrarRut() { const r = S.hoy; if (r && !r.c && r.f.length >= r.l.length) { r.c = true; if (r.l.filter(i => practicado(r.d, i)).length >= r.l.length / 2) S.rutinas.push({ d: r.d, et: S.etapa }); } }

function avanza(R) { if (R.h >= R.l.length / 2) R.k++; R.l = []; R.f = []; R.h = 0; } // saltarse casi todo no cuenta como día
function pver(id) {
  const p = PROG.find(x => x.id === id), q = S.prog[id] || { k: 0, f: [] }, fin = q.k >= p.dias.length;
  abre(`${barra('Programa')}<div class="fbody">${arte(id)}<div class="lab" style="margin-top:22px">${p.n[0]}</div><h1 class="tit">${p.n[1]}</h1><p style="font-size:18px">${p.sub}</p>${seg(q.k, 7)}<h2>Introducción</h2>${p.p.map(x => `<p>${x}</p>`).join('')}<h2>Los 7 días</h2><ol class="dias">${p.dias.map((d, i) => { const l = d.split(' ').map(x => BY[x]); return `<li class="${i < q.k ? 'si' : i === q.k ? 'hoy' : ''}"><b>${i + 1}</b><div>${l.map(e => e.n).join(', ')}<br><span class="soft small">${i < q.k ? 'Hecho' : minT(l.reduce((s, e) => s + dura(e) + 20, 0))}</span></div></li>`; }).join('')}</ol></div>
  <div class="ffoot"><button class="btn wide" data-a="pva" data-v="${id}">${fin ? 'Empezar de nuevo' : q.f.length ? `Continuar día ${q.k + 1}` : `Empezar día ${q.k + 1}`}</button></div>`);
}
function pva(id) { const p = PROG.find(x => x.id === id), q = S.prog[id] ||= { id, k: 0, l: [], f: [], h: 0 }; if (q.k >= p.dias.length) q.k = 0; if (!q.l.length) { q.l = p.dias[q.k].split(' '); q.f = []; q.h = 0; } rut = q; save(); ver(q.l.find(i => !q.f.includes(i))); }
function tema(i) { const [n, l] = TEMAS[i]; abre(`${barra('Tema')}<div class="fbody"><h1>${n}</h1><ul class="list" style="margin-top:10px">${l.split(' ').map(x => fila(BY[x])).join('')}</ul></div>`); }

// ================= motor de canto: rollo de notas + voz en vivo
function claves(e) { // tónicas que caben en tu rango, subiendo de a semitono
  const g = rango(), P = e.frases ? e.frases.flatMap(f => patron(f.pat)) : e.gen ? [{ a: 0, b: 9 }] : patron(e.pat), mn = Math.min(...P.map(n => Math.min(n.a, n.b))), mx = Math.max(...P.map(n => Math.max(n.a, n.b)));
  let lo = g.lo + 1 - mn, hi = g.hi - 1 - mx; if (hi < lo) lo = hi = Math.round((g.lo + g.hi - mn - mx) / 2);
  const N = e.frases ? e.frases.length : e.reps, x = lo + Math.round((hi - lo) * (e.zona ?? .3));
  if (e.frases) return Array(N).fill(x);
  if (e.baja) return Array.from({ length: N }, (_, i) => Math.max(lo, x + 3 - i));
  const up = Math.min(hi - x, Math.ceil(N * .6)); return Array.from({ length: N }, (_, i) => x + (i <= up ? i : Math.max(0, 2 * up - i)));
}
function inventa(n) { const E = [0, 2, 4, 5, 7, 9]; let i = Math.floor(Math.random() * 3), o = [E[i]]; while (o.length < n) { i = clamp(i + rnd(n > 3 ? [-2, -1, 1, 2, 3] : [-1, 1, 1, 2]), 0, 5); if (E[i] !== o.at(-1)) o.push(E[i]); } return o.map((x, j) => j === n - 1 ? [x, 2] : x); }
function canta(e, mic, op) {
  const BPM = op?.bpm || e.bpm, K = op?.K || claves(e), N = K.length, g = rango();
  let ev = [], tr = [], rep = 0, tx = 0, vel = 1, t = ctx.currentTime + .8, t0 = t, raf, pausa = false, txt = '', vivo = null, suave = [], ult = 0, dicho = -1, frase = '';
  const lat = () => S.lat / 1000 + (ctx.outputLatency || ctx.baseLatency || 0) + ana?.fftSize / ctx.sampleRate / 2 || 0;
  abre(`${barra(e.n, '')}<div class="turn" id="turn" role="status">Escuchá</div><canvas id="roll" role="img" aria-label="Notas por cantar y tu voz"></canvas><div class="live"><span id="pt" class="soft"></span><b id="pn">–</b><span id="pc"></span></div>
  <div class="ctl"><button data-a="grave"><span class="round">${ic('down')}</span>Más grave</button><button data-a="lento"><span class="round">${ic('menos')}</span>Más lento</button><button data-a="pausa"><span class="round play">${ic('pausa')}</span><span id="pl">Pausa</span></button><button data-a="rapido"><span class="round">${ic('mas')}</span>Más rápido</button><button data-a="agudo"><span class="round">${ic('up')}</span>Más agudo</button></div>`, 'stage');
  const cv = $('#roll'), c = cv.getContext('2d'); let W, H; const medida = () => { const q = devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0); }, ro = new ResizeObserver(medida); ro.observe(cv); medida();
  const syl = (i, p) => { const s = e.frases?.[rep].l || e.syl; return s === 'nota' ? nom(p) : Array.isArray(s) ? s[Math.min(i, s.length - 1)] : (s || ''); };
  function agrega() { // programa la siguiente repetición: tónica, ejemplo, tu turno
    const b = 60 / (BPM * vel), r = K[rep] + tx, P = patron(e.frases ? e.frases[rep].pat : e.gen ? inventa(e.gen) : e.pat), T = P.reduce((s, n) => s + n.d, 0) * b, jun = S.guia === 'junto' && !e.ciego, dem = e.frases || e.ciego || rep < (jun ? 1 : 2);
    const pon = (quien, x0) => { let x = x0; P.forEach((n, i) => { const d = n.d * b; ev.push({ q: quien, rep, t: x, d, a: r + n.a, b: r + n.b, s: syl(i, r + n.a), f: [], g: [], h: [], v: 0, tot: 0 }); if (quien === 'd' || jun) tono(r + n.a, x, (e.corta ? .45 : .92) * d, quien === 'd' ? .3 : .16, r + n.b); x += d; }); for (const o of e.armo || []) { let z = x0; for (const n of patron(o)) { tono(r + n.a, z, .95 * n.d * b, quien === 'd' ? .12 : .16); ev.push({ q: 'o', rep, t: z, d: n.d * b, a: r + n.a, b: r + n.a }); z += n.d * b; } } };
    if (!e.frases || !rep) { [0, 4, 7].forEach(n => tono(r + (e.id === 'a8' && n === 4 ? 3 : n), t, b * 1.1, .13)); t += b * 1.5; }
    if (dem) { pon('d', t); t += T + b * .6; } else { tono(r + P[0].a, t, b * .9, .28); t += b * 1.1; }
    const v = t + b * .4; pon('y', v); t = v + T + b; rep++;
  }
  function cuadro() {
    raf = requestAnimationFrame(cuadro); if (pausa || ctx.state !== 'running') return;
    const now = ctx.currentTime; while (rep < N && t < now + 1.2) agrega();
    if (mic && now - ult > .022) {
      ult = now; const o = oye(), tv = now - lat(), x = ev.find(k => k.q === 'y' && tv >= k.t && tv < k.t + k.d); let m = o.midi;
      if (m != null) { suave.push(m); if (suave.length > 3) suave.shift(); m = median(suave); } else suave = [];
      if (x) { const u = (tv - x.t) / x.d, obj = x.a + (x.b - x.a) * u, dentro = tv - x.t > Math.min(.18, x.d * .28) && x.t + x.d - tv > Math.min(.08, x.d * .12); if (dentro) x.tot++; if (m != null) { if (dentro) { x.v++; x.f.push(m - obj); x.h.push(tv); x.g.push(o.midi - obj); } const er = m - obj, oc = Math.abs(er) > 8 ? Math.round(er / 12) * 12 : 0; m -= oc; vivo = { er: m - obj, tol: e.tol || .5 }; } else vivo = null; } else vivo = null;
      tr.push({ t: tv, m, r: o.rms, ok: vivo && m != null ? Math.abs(vivo.er) <= vivo.tol * .6 : null, y: !!x }); if (tr.length > 900) tr.splice(0, 200);
      $('#pn').textContent = m == null ? '–' : nom(m); $('#pc').textContent = vivo ? Math.abs(vivo.er) <= vivo.tol * .6 ? 'Ahí es' : vivo.er < 0 ? 'Subí un poco' : 'Bajá un poco' : ''; $('#pt').textContent = x ? `Meta: ${nom(x.a)}` : '';
    }
    const cur = ev.find(k => k.q !== 'o' && now >= k.t - .35 && now < k.t + k.d), rr = cur?.q === 'y' ? cur.rep : ev.filter(k => k.q === 'y' && k.t + k.d + .1 < now).at(-1)?.rep ?? -1;
    if (cur?.q !== 'y' && rr > dicho && mic) { dicho = rr; const z = nota(ev.filter(k => k.q === 'y' && k.rep === rr)); frase = z.voz < .15 ? 'No te escuché' : z.s >= 80 ? 'Muy bien' : z.med < -.3 ? 'Quedaste un poco bajo' : z.med > .3 ? 'Quedaste un poco alto' : 'Seguí así'; }
    const nt = cur?.q === 'y' ? 'Tu turno' : cur?.q === 'd' ? 'Escuchá' : frase || 'Escuchá'; if (nt !== txt) $('#turn').textContent = txt = nt; $('#sub').textContent = `Vuelta ${Math.min(N, (cur?.rep ?? rr) + 1 || 1)} de ${N}`;
    dibuja(now, cur); if (rep >= N && now > t) termina();
  }
  let cy = null, sp = 14;
  function dibuja(now, cur) {
    c.clearRect(0, 0, W, H); const px = 92, x0 = W * .3, X = q => x0 + (q - now) * px, ve = ev.filter(k => k.t < now + 4 && k.t + k.d > now - 1.5).sort((a, b) => (b.q === 'o') - (a.q === 'o')), R = ve.length ? ve : ev.slice(-3); if (!R.length) return;
    const lo = Math.min(...R.map(k => Math.min(k.a, k.b))), hi = Math.max(...R.map(k => Math.max(k.a, k.b))), md = (lo + hi) / 2, s2 = Math.max(12, hi - lo + 5); cy = cy == null ? md : cy + (md - cy) * .06; sp += (s2 - sp) * .06; const vis = e.ciego ? R.filter(k => k.q === 'y' && now >= k.t + k.d) : R;
    const Y = m => H / 2 - (m - cy) * (H - 30) / sp, al0 = clamp((H - 30) / sp * .95, 12, 30); c.textBaseline = 'middle'; c.lineCap = 'round'; c.lineJoin = 'round';
    c.font = '600 13px Space Mono,monospace'; new Set(vis.flatMap(k => [k.a, k.b])).forEach(m => { c.strokeStyle = '#ffffff1c'; c.lineWidth = 1; c.beginPath(); c.moveTo(44, Y(m)); c.lineTo(W, Y(m)); c.stroke(); });
    for (const k of ve) {
      if (e.ciego && k.q === 'd') continue; if (e.ciego && k.q === 'y' && now < k.t + k.d) continue;
      const al = k.q === 'o' ? al0 * .6 : Math.min(al0, k.d * px * .85), a = X(k.t) + al / 2, z = Math.max(a + .1, X(k.t + k.d * (e.corta ? .55 : 1)) - al / 2 - 3), on = k === cur && now >= k.t; c.strokeStyle = k.q === 'o' ? '#6a2a24' : k.q === 'd' ? '#2b2b2d' : on ? '#77777c' : '#4a4a4d';
      if (e.dina && k.q === 'y') { c.fillStyle = c.strokeStyle; const m = (a + z) / 2, y = Y(k.a); c.beginPath(); c.moveTo(a, y); c.quadraticCurveTo(m, y - al * 2, z, y); c.quadraticCurveTo(m, y + al * 2, a, y); c.fill(); }
      else { c.lineWidth = al; c.beginPath(); c.moveTo(a, Y(k.a)); c.lineTo(z, Y(k.b)); c.stroke(); }
      if (k.s) { c.fillStyle = k.q === 'd' ? '#a0a0a5' : '#fff'; c.font = '700 16px Space Mono,monospace'; c.fillText(k.s, a - al / 2 + 2, Y(k.a) - al / 2 - 12); }
    }
    let p = null; for (const q of tr) { const x = X(q.t); if (x < -10 || q.m == null || Math.abs(q.m - cy) > sp) { p = null; continue; } if (p && Math.abs(q.m - p.m) < 3) { c.strokeStyle = q.ok ? '#fff' : q.y ? '#ff3b27' : '#8c8c91'; c.lineWidth = clamp(3 + q.r * 45, 3, 12); c.beginPath(); c.moveTo(X(p.t), Y(p.m)); c.lineTo(x, Y(q.m)); c.stroke(); } p = q; }
    c.fillStyle = '#8c8c91'; for (let y = 6; y < H; y += 12) { c.beginPath(); c.arc(x0, y, 1.8, 0, 7); c.fill(); }
    c.fillStyle = '#111112'; c.fillRect(0, 0, 42, H); c.fillStyle = '#b4b4b8'; c.font = '600 13px Space Mono,monospace'; let ya = []; [...new Set(vis.flatMap(k => [k.a, k.b]))].forEach(m => { const y = Y(m); if (ya.every(q => Math.abs(q - y) > 13)) { c.fillText(nomO(m), 5, y); ya.push(y); } });
  }
  function nota(L) { // puntaje de un grupo de notas; tolera cantar una octava aparte
    const er = L.flatMap(k => k.f), oc = Math.round(median(er) / 12) * 12, tol = e.tol || .5; let p = 0, n = 0, v = 0;
    for (const k of L) { n += k.tot; v += k.v; for (const f of k.f) { const a = Math.abs(f - oc); p += a <= tol * .5 ? 1 : a <= tol ? .7 : a <= tol * 1.6 ? .3 : 0; } }
    return { s: n ? Math.round(100 * Math.min(1, p / (n * .9))) : 0, med: median(er) - oc, voz: n ? v / n : 0, oc };
  }
  function termina() {
    cancelAnimationFrame(raf); const Yo = ev.filter(k => k.q === 'y'), seg = ctx.currentTime - t0; if (!mic) return fin(e, null, seg, `<h1>Hecho</h1><p style="margin-top:12px">Sin micrófono no hay puntaje, pero la práctica cuenta.</p>`);
    const z = nota(Yo); if (z.voz < .15) return fin(e, null, seg, '<h1>Casi no te escuché</h1><p style="margin-top:12px">Acercá el teléfono a unos 30 cm, cantá un poco más fuerte y revisá que nada tape el micrófono.</p>');
    const n0 = Yo.filter(k => k.rep === 0).length, por = e.gen || e.frases ? null : Array.from({ length: n0 }, (_, i) => { const L = Yo.filter((k, j) => j % n0 === i); return { s: L[0].s, m: median(L.flatMap(k => k.f)) - z.oc }; });
    const cen = Math.round(z.med * 100), tip = Math.abs(cen) < 15 ? 'Tu centro de afinación está justo.' : cen < 0 ? `Tendés a quedar bajo, unos ${-cen} cents (100 cents son un semitono). Imaginá la nota un poco más arriba y cuidá el aire al final.` : `Tendés a quedar alto, unos ${cen} cents (100 cents son un semitono). Soltá un poco de presión y cantá más suave.`;
    const vb = e.vib && vibra(Yo.filter((k, i) => i % n0 === n0 - 1)), vt = !e.vib ? '' : vb ? `<h2>Tu vibrato</h2><div class="score" style="margin:0 0 8px">${vb.hz.toFixed(1)}</div><p>ondas por segundo, de ±${vb.c} cents. ${vb.hz < 4.5 ? 'Es una onda lenta: soltá un poco más el aire.' : vb.hz > 7.2 ? 'Es una onda rápida: aflojá la presión y el cuello.' : 'Está en la zona habitual.'}</p>` : '<h2>Tu vibrato</h2><p>Todavía no oigo una onda regular. Es normal: seguí con los pulsos y buscá soltura.</p>';
    fin(e, z.s, seg, `${vt}<p>${tip}</p>${z.oc ? `<p>Cantaste una octava más ${z.oc < 0 ? 'grave' : 'aguda'} que la guía. Lo tomé como válido. Si pasa siempre, volvé a medir tu rango en Afinador.</p>` : ''}${por && n0 > 1 && !e.tol ? `<div class="nb" role="img" aria-label="Afinación de cada nota: ${por.map(p => Math.round(p.m * 100) + ' cents').join(', ')}">${por.map(p => `<i class="${Math.abs(p.m) > .27 ? 'fu' : ''}" style="--y:${clamp(-p.m * 60, -57, 57)}px"></i>`).join('')}</div><p class="small">Cada nota del ejercicio. Dentro de la franja está afinada; por debajo, baja; por encima, alta.</p>` : ''}`);
  }
  function vibra(L) { // busca una onda regular entre 3 y 9 Hz en cada nota larga
    const R = L.map(k => { const i0 = Math.floor(k.g.length * .25), y = k.g.slice(i0), t = k.h.slice(i0), n = y.length; if (n < 30 || t[n - 1] - t[0] < 1) return null; const mt = avg(t), my = avg(y), sl = t.reduce((s, v, i) => s + (v - mt) * (y[i] - my), 0) / t.reduce((s, v) => s + (v - mt) ** 2, 0), q = y.map((v, i) => v - my - sl * (t[i] - mt)), va = avg(q.map(v => v * v)); let b = { a: 0 };
      for (let h = 3; h <= 9; h += .1) { let c = 0, d = 0; q.forEach((v, i) => { const w = 2 * Math.PI * h * t[i]; c += v * Math.cos(w); d += v * Math.sin(w); }); const a = 2 * Math.hypot(c, d) / n; if (a > b.a) b = { a, h }; } const u = Math.PI * b.h * ana.fftSize / ctx.sampleRate; b.a *= u / Math.sin(u); /* la ventana de análisis aplana la onda */ return b.a > .12 && b.a * b.a / 2 / va > .35 ? b : null; }).filter(Boolean);
    return R.length >= Math.ceil(L.length / 3) ? { hz: median(R.map(b => b.h)), c: Math.round(median(R.map(b => b.a)) * 100) } : null;
  }
  const alterna = on => { pausa = on; if (on) ctx.suspend(); else ctx.resume(); const b = $('.ctl .play'); if (b) { b.innerHTML = ic(on ? 'play' : 'pausa'); $('#pl').textContent = on ? 'Seguir' : 'Pausa'; } }, avisa = s => { frase = s; const q = $('#turn'); q.textContent = s; };
  acc = { pausa: () => alterna(!pausa), grave: () => { tx--; avisa('Bajo medio tono'); }, agudo: () => { if (K[0] + tx < g.hi) tx++; avisa('Subo medio tono'); }, lento: () => { vel = Math.max(.5, vel - .1); avisa(`Velocidad ${Math.round(vel * 100)} %`); }, rapido: () => { vel = Math.min(1.5, vel + .1); avisa(`Velocidad ${Math.round(vel * 100)} %`); }, oculta: () => alterna(true) };
  cierra = () => { cancelAnimationFrame(raf); ro.disconnect(); acc = {}; if (pausa) ctx.resume(); }; cuadro();
}
let acc = {};

// ================= respiración guiada
function respira(e) {
  const P = (e.series || Array(e.reps).fill(e.fases)).flatMap((f, i) => f.map(x => [...x, i])), N = e.series?.length || e.reps, TX = { in: 'Inhalá', hold: 'Sostené sin apretar', out: 'Soltá el aire', s: 'Ssss parejo', pulse: 'S, s, s, s' };
  abre(`${barra(e.n, '')}<div class="breath"><svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="142" pathLength="36" class="o1"/><circle id="aro" cx="150" cy="150" r="60" pathLength="24"/></svg><div role="status"><b id="cu">3</b><span id="fa">Prepárate</span></div></div><div class="ctl"><button data-a="pausa"><span class="round play">${ic('pausa')}</span><span id="pl">Pausa</span></button></div>`, 'stage');
  let i = -1, t = 0, prev = performance.now(), pausa = false, raf, tot = 0, ps = -1; const E0 = [['pre', 3, 0], ...P]; i = 0;
  const suena = f => tono(f === 'in' ? 67 : f === 'hold' ? 64 : 60, ctx.currentTime + .02, .25, .12);
  (function paso() {
    raf = requestAnimationFrame(paso); const n = performance.now(), dt = Math.min(.25, (n - prev) / 1000); prev = n; if (pausa) return; t += dt; tot += dt;
    let [f, d, k] = E0[i]; if (t >= d) { t -= d; i++; ps = -1; if (i >= E0.length) { cancelAnimationFrame(raf); return fin(e, null, tot, '<h1>Bien respirado</h1><p style="margin-top:12px">Quedate un momento con esa sensación de costillas abiertas y hombros sueltos.</p>'); } [f, d, k] = E0[i]; suena(f); navigator.vibrate?.(30); }
    const u = t / d, s = Math.floor(t); if (f === 'pulse' && s !== ps) { ps = s; tono(60, ctx.currentTime + .01, .08, .12); }
    $('#aro').setAttribute('r', f === 'pre' ? 60 : f === 'in' ? 60 + 80 * Math.sin(u * Math.PI / 2) : f === 'hold' ? 140 : f === 'pulse' ? 140 - 80 * (s + Math.min(1, (t - s) * 4)) / d : 140 - 80 * u);
    $('#cu').textContent = Math.ceil(d - t); $('#fa').textContent = TX[f] || 'Prepárate'; $('#sub').textContent = `Vuelta ${k + 1} de ${N}`;
  })();
  const alt = on => { pausa = on; $('.ctl .play').innerHTML = ic(on ? 'play' : 'pausa'); $('#pl').textContent = on ? 'Seguir' : 'Pausa'; };
  acc = { pausa: () => alt(!pausa), oculta: () => alt(true) }; cierra = () => { cancelAnimationFrame(raf); acc = {}; };
}
function sosten(e, mic) {
  abre(`${barra(e.n, '')}<div class="breath"><svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="142" pathLength="36" class="o1"/><circle id="aro" cx="150" cy="150" r="50" pathLength="24"/></svg><div role="status"><b id="cu">0.0</b><span id="fa">Silencio, mido el ruido</span></div></div>${mic ? '' : '<div class="ffoot"><button class="btn wide" data-a="mano" id="mb">Empecé</button></div>'}`, 'stage');
  let raf, piso = [], est = 'ruido', t0 = performance.now(), ini = 0, call = 0, vol = [], R = [], th = .01, a0 = t0, sube = 0; if (!mic) { est = 'esp'; $('#fa').textContent = 'Inhalá y tocá el botón'; }
  const acaba = (n, fin0) => { const s = (fin0 - ini) / 1000; est = 'pausa'; t0 = n; if (s > 1.5) { const m = avg(vol), cv = Math.sqrt(avg(vol.map(v => (v - m) ** 2))) / (m || 1); R.push({ s, p: mic ? Math.round(100 * clamp(1 - cv, 0, 1)) : null }); } $('#fa').textContent = s > 1.5 ? 'Descansá y respirá' : 'Muy corto, otra vez'; if ($('#mb')) $('#mb').textContent = 'Empecé'; };
  const listo = () => { const m = Math.max(...R.map(r => r.s)), rec = m > S.aire && mic, q = Math.max(1, ...R.map(r => r.s)); if (mic) S.aire = Math.max(S.aire, m); fin(e, null, (performance.now() - a0) / 1000, `<div class="score">${m.toFixed(1)}</div><p style="font-size:20px;font-weight:600;margin-top:10px">segundos, tu mejor intento${rec ? ' y tu nueva marca' : ''}</p>${R.map((r, i) => `<div class="bar" style="grid-template-columns:5.6em 1fr 8em"><span>Intento ${i + 1}</span><i style="--v:${r.s / q * 100}%"></i><b>${r.s.toFixed(1)} s${r.p == null ? '' : `, ${r.p} %`}</b></div>`).join('')}${mic ? '<p class="small">El porcentaje indica qué tan parejo fue el volumen.</p>' : ''}`); };
  (function paso() {
    raf = requestAnimationFrame(paso); const n = performance.now(); let v = 0; if (mic && ana) { ana.getFloatTimeDomainData(buf); v = Math.sqrt(avg(Array.from(buf, x => x * x))); }
    $('#sub').textContent = `Intento ${Math.min(3, R.length + 1)} de 3`;
    if (est === 'ruido') { if (n - t0 > 300) piso.push(v); if (n - t0 > 1300) { th = Math.max(.003, median(piso) * 3); est = 'esp'; $('#fa').textContent = 'Inhalá y soltá «ssss»'; } }
    else if (est === 'esp' && mic) { if (v > th) { sube ||= n; if (n - sube > 180) { est = 'va'; ini = sube; call = 0; vol = []; $('#fa').textContent = 'Parejo'; } } else sube = 0; }
    else if (est === 'va') { const s = (n - ini) / 1000; $('#cu').textContent = s.toFixed(1); $('#aro').setAttribute('r', 140 - Math.min(90, s * 3)); if (mic) { if (s > .4) vol.push(v); if (v < th * .7) { call ||= n; if (n - call > 350) { vol.splice(-Math.ceil(vol.length * .06) - 12); sube = 0; acaba(n, call); } } else call = 0; } }
    else if (est === 'pausa' && n - t0 > 3500) { if (R.length >= 3) { cancelAnimationFrame(raf); return listo(); } est = 'esp'; $('#cu').textContent = '0.0'; $('#aro').setAttribute('r', 50); $('#fa').textContent = mic ? 'Inhalá y soltá «ssss»' : 'Inhalá y tocá el botón'; }
  })();
  acc = { mano: () => { const n = performance.now(); if (est === 'esp') { est = 'va'; ini = n; $('#mb').textContent = 'Terminé'; $('#fa').textContent = 'Parejo'; } else if (est === 'va') acaba(n, n); } }; cierra = () => { cancelAnimationFrame(raf); acc = {}; };
}

// ================= oído
function quiz(e) {
  const O = { sube: [['1', 'Sube'], ['-1', 'Baja']], inter: [['2', 'Paso corto'], ['4', 'Tercera'], ['7', 'Quinta'], ['12', 'Octava']], modo: [['4', 'Mayor'], ['3', 'Menor']] }[e.quiz];
  let i = 0, ok = 0, dif = 7, P, to, t0 = performance.now(), libre = false; const g = rango(), base = clamp(Math.round((g.lo + g.hi) / 2) - 3, 50, 70);
  abre(`${barra(e.n, '')}<div class="breath"><button class="btn" data-a="otra" style="font-size:22px;padding:22px 34px">Escuchar otra vez</button></div><div class="turn" id="turn" role="status"></div><div class="fbody" style="flex:none"><div class="opts">${O.map(([v, n]) => `<button data-a="resp" data-v="${v}">${n}</button>`).join('')}</div></div>`, 'stage');
  const toca = () => { callar(); const t = ctx.currentTime + .15; if (e.quiz === 'modo') [0, P.v, 7].forEach(n => tono(P.r + n, t, 1.8, .18)); else { tono(P.r, t, .7, .3); tono(P.r + P.v, t + .8, .9, .3); } };
  const nueva = () => { i++; libre = true; const r = base + Math.floor(Math.random() * 7) - 3; P = e.quiz === 'sube' ? { r, v: rnd([1, -1]) * dif } : { r, v: +rnd(O)[0] }; full.querySelectorAll('.opts button').forEach(b => b.className = ''); $('#turn').textContent = '¿Qué oíste?'; $('#sub').textContent = `Pregunta ${i} de ${e.reps}`; toca(); };
  acc = { otra: () => P && toca(), resp: v => {
    if (!libre) return; libre = false; const b = e.quiz === 'sube' ? String(Math.sign(P.v)) : String(P.v), bien = v === b; if (bien) ok++; if (e.quiz === 'sube') dif = clamp(dif + (bien ? -1 : 2), 1, 9);
    full.querySelectorAll('.opts button').forEach(x => x.className = x.dataset.v === b ? 'bien' : x.dataset.v === v ? 'mal' : ''); $('#turn').textContent = bien ? 'Correcto' : `Era ${O.find(o => o[0] === b)[1].toLowerCase()}`;
    if (!bien) toca(); to = setTimeout(() => i < e.reps ? nueva() : fin(e, Math.round(ok / e.reps * 100), (performance.now() - t0) / 1000, `<p>Acertaste ${ok} de ${e.reps}.${e.quiz === 'sube' ? ` Llegaste a distinguir ${dif === 1 ? 'un semitono, la distancia más pequeña del piano' : dif + ' semitonos de distancia'}.` : ''}</p>`), bien ? 900 : 2300);
  } };
  cierra = () => { clearTimeout(to); acc = {}; }; to = setTimeout(nueva, 500);
}

// ================= medir el rango
async function mideRango() {
  abre(`${barra('Medir mi voz')}<div class="fbody"><h1>Dos notas y listo</h1><ol class="steps"><li>Buscá un lugar en silencio y poné el teléfono a unos 30 cm.</li><li>Cantá una «a» cómoda y bajá poco a poco hasta tu nota más grave.</li><li>Después subí con «uu» hasta tu nota más aguda, sin forzar.</li></ol><p class="msg">Si duele o raspa, ya te pasaste: quedate con la anterior. Esto se mide de nuevo cuando quieras.</p><p id="err" class="msg" hidden></p></div><div class="ffoot"><button class="btn wide" data-a="mide">Empezar</button><button class="link" style="justify-self:center" data-a="manual">Ajustar a mano</button></div>`);
  acc = { mide: async () => {
    try { await micOn(); } catch (x) { const p = $('#err'); if (p) { p.textContent = micErr(x); p.hidden = false; p.scrollIntoView({ block: 'center' }); } return; }
    if (full.hidden) return micOff(); despierta(true); let fase = 0, lo = null, hi = null, H = [], raf, ult = 0;
    abre(`${barra('Medir mi voz', '')}<div class="breath"><svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="142" pathLength="36" class="o1"/><circle id="aro" cx="150" cy="150" r="60" pathLength="24"/></svg><div><b id="cu">–</b><span id="fa">Cantá «a»</span></div></div><div class="turn" id="turn" role="status">Bajá hasta tu nota más grave</div><div class="ffoot"><button class="btn wide" data-a="fase" id="fb" disabled>Sostené una nota</button><button class="link" style="justify-self:center" data-a="denuevo">Borrar y repetir</button></div>`, 'stage');
    const pon = () => { const v = fase ? hi : lo, b = $('#fb'); b.disabled = v == null; b.style.opacity = v == null ? .5 : 1; b.textContent = v == null ? 'Sostené una nota' : `Es ${nomO(v)}, ${fase ? 'terminar' : 'seguir'}`; $('#sub').textContent = fase ? 'Paso 2 de 2' : 'Paso 1 de 2'; }; pon();
    (function paso() { raf = requestAnimationFrame(paso); const n = performance.now(); if (n - ult < 25) return; ult = n; const o = oye(); H.push({ n, m: o.midi }); H = H.filter(x => n - x.n < 550); $('#cu').textContent = o.midi == null ? '–' : nom(o.midi); $('#aro').setAttribute('r', clamp(60 + o.rms * 500, 60, 138));
      const ms = H.map(x => x.m); if (H.length > 10 && n - H[0].n > 480 && ms.every(m => m != null) && Math.max(...ms) - Math.min(...ms) < 1.1) { const m = Math.round(median(ms)); if (fase ? hi == null || m > hi : lo == null || m < lo) { fase ? hi = m : lo = m; pon(); navigator.vibrate?.(20); } } })();
    cierra = () => { cancelAnimationFrame(raf); acc = {}; };
    acc = { denuevo: () => { fase ? hi = null : lo = null; H = []; pon(); }, fase: () => {
      if (!fase) { fase = 1; H = []; $('#turn').textContent = 'Ahora subí hasta tu nota más aguda'; $('#fa').textContent = 'Cantá «uu»'; return pon(); }
      if (hi - lo < 5) { $('#turn').textContent = 'Muy cerca de la grave. Probá subir más'; hi = null; return pon(); }
      S.rango = { lo, hi, med: true }; S.rangos.push({ d: dia(), lo, hi }); if (S.hoy && !S.hoy.f.length) S.hoy = null; save(); micOff(); despierta(false);
      const tipo = tipoVoz(lo, hi); S.cal = null; save();
      abre(`${barra('Tu rango')}<div class="fbody"><h1>De ${nomO(lo)} a ${nomO(hi)}</h1><p style="font-size:19px;margin:12px 0 20px">Son ${hi - lo} semitonos, ${((hi - lo) / 12).toFixed(1)} octavas.</p>${teclas(lo, hi)}<p style="margin-top:20px">Hoy tu voz suena ${tipo}. Es solo una orientación: una clasificación de verdad la hace un maestro escuchando también tu timbre.</p><p>Desde ahora cada ejercicio empieza en una zona cómoda para vos.</p></div><div class="ffoot"><button class="btn wide" data-a="sale">Listo</button></div>`);
    } };
  } }; cierra = () => { acc = {}; };
}
function manual() {
  let { lo, hi } = rango(); const P = [['Grave', 40, 62], ['Media', 47, 69], ['Aguda', 55, 77]];
  const d = () => { full.querySelector('.fbody').innerHTML = `<h1>Ajusta tu rango</h1><p style="margin-top:10px">Elegí el que más se parezca a tu voz y tocá las notas para comprobar.</p><div class="chips" style="margin:18px 0">${P.map(([n, a, b]) => `<button data-a="pre" data-v="${a}-${b}" aria-pressed="${lo === a && hi === b}">Voz ${n.toLowerCase()}</button>`).join('')}</div>${[['lo', 'Nota más grave', lo], ['hi', 'Nota más aguda', hi]].map(([k, n, v]) => `<div class="step"><span>${n}</span><button data-a="mn" data-v="${k}-" aria-label="Bajar ${n.toLowerCase()}">−</button><b>${nomO(v)}</b><button data-a="mn" data-v="${k}+" aria-label="Subir ${n.toLowerCase()}">+</button><button data-a="toca" data-v="${v}" aria-label="Oír ${nomO(v)}">${ic('oir')}</button></div>`).join('')}<div style="margin-top:20px">${teclas(lo, hi)}</div>`; };
  abre(`${barra('Mi voz')}<div class="fbody"></div><div class="ffoot"><button class="btn wide" data-a="gm">Guardar</button></div>`); d();
  acc = { pre: v => { [lo, hi] = v.split('-').map(Number); d(); }, mn: v => { const s = v.endsWith('+') ? 1 : -1; if (v.startsWith('lo')) lo = clamp(lo + s, 33, hi - 7); else hi = clamp(hi + s, lo + 7, 96); d(); tocar(v.startsWith('lo') ? lo : hi); }, gm: () => { S.rango = { lo, hi, med: false }; if (S.hoy && !S.hoy.f.length) S.hoy = null; S.cal = null; save(); sale(); } }; cierra = () => { acc = {}; };
}
const tocar = m => { audio(); if (!stream) sesion('playback'); callar(); tono(+m, ctx.currentTime + .03, 1.4, .35); };

// ================= canto libre
let lraf, lro, mr, urls = [];
function libreIni() { const cv = $('#libre'); lro = new ResizeObserver(() => { lienzo(cv, [], 0); dial(null); }); lro.observe(cv); document.fonts?.ready.then(() => { if ($('#dial') && !stream) dial(null); }); lista(); cargaSong(); }
let aguja = null;
function dial(m) { // de Do2 a Do6 en 270 grados: blanco = tu rango, rojo = lo que cantás
  const cv = $('#dial'); if (!cv) return; const q = devicePixelRatio || 1, W = cv.clientWidth; if (!W) return; if (cv.width !== Math.round(W * q)) cv.width = cv.height = Math.round(W * q); const c = cv.getContext('2d'), g = rango(), R = W / 2, r1 = R * .84, A = n => (135 + (clamp(n, 36, 84) - 36) / 48 * 270) * Math.PI / 180, P = (n, d) => [R + Math.cos(A(n)) * d, R + Math.sin(A(n)) * d], pt = (n, d, z, f) => { c.fillStyle = f; c.beginPath(); c.arc(...P(n, d), z, 0, 7); c.fill(); };
  c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, W, W); aguja = m == null ? null : aguja == null || Math.abs(m - aguja) > 5 ? m : aguja + (m - aguja) * .4;
  for (let n = 36; n <= 84; n++) { const en = S.rango && n >= g.lo && n <= g.hi; pt(n, r1, en ? R * .021 : R * .013, en ? '#fff' : '#6a6a6e'); if (en) pt(n, r1 * 1.065, R * .013, '#8c8c91'); if (n % 12 === 0) { c.fillStyle = '#b4b4b8'; c.font = '13px Space Mono,monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nomO(n), ...P(n, R * .69)); } }
  if (S.rango) for (const n of [g.lo, g.hi]) { pt(n, r1, R * .035, '#fff'); }
  if (aguja != null) { for (let d = .56; d < .98; d += .05) pt(aguja, R * d, R * .02, '#ff3b27'); pt(aguja, r1, R * .05, '#ff3b27'); }
  const ce = m == null ? null : (m - Math.round(m)) * 10; for (let i = -5; i <= 5; i++) { const on = ce != null && Math.round(ce) === i; c.fillStyle = on ? Math.abs(i) < 2 ? '#fff' : '#ff3b27' : i ? '#4e4e51' : '#b4b4b8'; c.beginPath(); c.arc(R + i * R * .075, W * .9, on ? R * .032 : i ? R * .014 : R * .02, 0, 7); c.fill(); }
}
function libreOff() { if (cu) { $('#ca')?.pause(); URL.revokeObjectURL(cu); cu = null; } cancelAnimationFrame(lraf); lro?.disconnect(); if (mr?.state === 'recording') mr.stop(); mr = null; micOff(); despierta(false); urls.forEach(u => URL.revokeObjectURL(u)); urls = []; }
let lcy = null;
function lienzo(cv, tr, now) {
  const q = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * q)) { cv.width = W * q; cv.height = H * q; } const c = cv.getContext('2d'); c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, W, H);
  const g = rango(), v = tr.filter(p => p.m != null && now - p.t < 1500).map(p => p.m), md = v.length ? median(v) : lcy ?? (g.lo + g.hi) / 2; lcy = lcy == null ? md : lcy + (md - lcy) * .05; const Y = m => H / 2 - (m - lcy) * H / 16, X = t => W - 20 - (now - t) / 6000 * (W - 60);
  c.font = '600 13px Space Mono,monospace'; c.textBaseline = 'middle'; for (let m = Math.ceil(lcy - 8); m < lcy + 8; m++) { const na = !nom(m).includes('♯'); c.strokeStyle = na ? '#ffffff30' : '#ffffff10'; c.lineWidth = 1; c.beginPath(); c.moveTo(48, Y(m)); c.lineTo(W, Y(m)); c.stroke(); if (na) { c.fillStyle = '#b4b4b8'; c.fillText(nomO(m), 10, Y(m)); } }
  let p = null; c.lineCap = 'round'; for (const k of tr) { if (k.m == null) { p = null; continue; } if (p && Math.abs(k.m - p.m) < 3 && X(p.t) > 46) { c.strokeStyle = Math.abs(k.m - Math.round(k.m)) < .25 ? '#fff' : '#ff3b27'; c.lineWidth = clamp(3 + k.r * 45, 3, 12); c.beginPath(); c.moveTo(X(p.t), Y(p.m)); c.lineTo(X(k.t), Y(k.m)); c.stroke(); } p = k; }
}
function escucha(cv, cada) { // bucle común: suaviza, dibuja la línea y avisa
  let tr = [], s = [], ult = 0; cancelAnimationFrame(lraf);
  (function paso() { lraf = requestAnimationFrame(paso); const n = performance.now(); if (n - ult < 22) return; ult = n; const o = oye(); let m = o.midi; if (m != null) { s.push(m); if (s.length > 3) s.shift(); m = median(s); } else s = []; tr.push({ t: n, m, r: o.rms }); tr = tr.filter(p => n - p.t < 6500); lienzo(cv, tr, n); cada(m, n); })();
}
const cents = m => { const c = Math.round((m - Math.round(m)) * 100); return Math.abs(c) < 15 ? 'En el centro' : `${Math.abs(c)} cents ${c > 0 ? 'alto' : 'bajo'}`; };
async function lmic() {
  if (stream) { cancelAnimationFrame(lraf); if (mr?.state === 'recording') mr.stop(); micOff(); despierta(false); $('#lbtn').textContent = 'Empezar'; $('#rbtn').hidden = true; $('#ln').textContent = '–'; $('#lh').textContent = '\u00a0'; $('#lc').textContent = 'Tocá empezar y cantá una nota'; dial(null); return; }
  if (ocupado) return; ocupado = true; try { await micOn(); } catch (x) { const p = $('#lerr'); if (p) { p.textContent = micErr(x); p.hidden = false; } return; } finally { ocupado = false; }
  if (tab !== 'libre' || !full.hidden) return micOff(); despierta(true); $('#lerr').hidden = true; $('#lbtn').textContent = 'Apagar'; $('#rbtn').hidden = !window.MediaRecorder;
  escucha($('#libre'), (m, n) => { dial(m); $('#ln').textContent = m == null ? '–' : nom(m); $('#lh').textContent = m == null ? '\u00a0' : `${Math.round(440 * 2 ** ((m - 69) / 12))} Hz`; $('#lc').textContent = mr?.state === 'recording' ? `Grabando, ${Math.floor((n - mr.t0) / 1000)} s` : m == null ? 'Te escucho' : cents(m); });
}
function mia(e, mic) { // canción libre dentro de la rutina
  abre(`${barra(e.n, '0:00')}<div class="fbody"><canvas id="libre" role="img" aria-label="Línea de tu voz en vivo"></canvas><div class="live" style="padding-inline:0"><span id="lt" class="soft"></span><b id="ln">–</b><span id="lc" class="soft"></span></div>${cajaSong()}</div><div class="ffoot"><button class="btn wide" data-a="ya">Terminé</button></div>`);
  const t0 = performance.now(), V = []; let lo = null, hi = null; const seg = () => (performance.now() - t0) / 1000, it = setInterval(() => { const q = Math.floor(seg()); $('#sub').textContent = `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`; }, 500); cargaSong();
  if (mic) escucha($('#libre'), (m, n) => { $('#ln').textContent = m == null ? '–' : nom(m); $('#lt').textContent = m == null ? 'Te escucho' : nomO(m); $('#lc').textContent = m == null ? '' : cents(m); if (m == null) V.length = 0; else { V.push(m); if (V.length > 9) V.shift(); if (V.length > 8 && Math.max(...V) - Math.min(...V) < 1) { const k = Math.round(median(V)); lo = lo == null ? k : Math.min(lo, k); hi = hi == null ? k : Math.max(hi, k); } } });
  acc = { ya: () => fin(e, null, seg(), `<h1>Eso es cantar</h1><p style="margin-top:12px">${lo == null ? 'Anotá qué parte te costó más: mañana empezá por ahí.' : `Fuiste de ${nomO(lo)} a ${nomO(hi)}. ${S.rango && hi >= S.rango.hi - 1 ? 'La canción toca tu techo: probá bajarle el tono.' : 'Anotá qué parte te costó más: mañana empezá por ahí.'}`}</p>`) };
  cierra = () => { clearInterval(it); cancelAnimationFrame(lraf); acc = {}; $('#ca')?.pause(); if (cu) { URL.revokeObjectURL(cu); cu = null; } };
}
let cu = null;
function cancion(f, nombre) { if (cu) URL.revokeObjectURL(cu); cu = URL.createObjectURL(f); const a = $('#ca'); a.src = cu; a.preservesPitch = true; $('#cp').hidden = false; $('#cn').textContent = nombre; a.onerror = () => { if ($('#cn')) { $('#cn').textContent = 'No pude abrir ese archivo. Probá con un MP3, M4A o WAV.'; $('#cp').hidden = true; } }; }
async function cargaSong() { try { const r = await idb('readonly', o => o.get('fav'), 'song'); if (r && $('#ca') && !cu) cancion(r.b, r.n); } catch { } }
async function eligeSong(f) { cancion(f, f.name); try { await idb('readwrite', o => o.put({ id: 'fav', n: f.name, b: f }), 'song'); } catch { if ($('#cn')) $('#cn').textContent = f.name + '. No hay espacio para guardarla: la vas a tener que elegir de nuevo.'; } }
function graba() {
  const b = $('#rbtn'); if (mr?.state === 'recording') return mr.stop(); if (!stream) return;
  const M = mr = new MediaRecorder(stream), d = []; M.t0 = performance.now(); M.ondataavailable = x => d.push(x.data);
  M.onstop = async () => { const s = Math.round((performance.now() - M.t0) / 1000); let mal = ''; if (s >= 2) { try { await idb('readwrite', o => o.put({ id: Date.now(), s, b: new Blob(d, { type: M.mimeType }) })); S.hist.push({ d: dia(), e: 'libre', s: null, t: s }); save(); } catch { mal = 'No pude guardar la grabación. Quizá falta espacio en el teléfono.'; } } if (tab === 'libre' && $('#rbtn')) { const r = $('#rbtn'); r.textContent = 'Grabar'; r.classList.remove('on'); if (mal) { $('#lerr').textContent = mal; $('#lerr').hidden = false; } lista(); } };
  M.start(); b.textContent = 'Detener'; b.classList.add('on');
}
async function lista() {
  let L = []; try { L = (await idb('readonly', o => o.getAll())).reverse(); } catch { } const el = $('#recs'); if (!el) return; urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
  el.innerHTML = L.length ? `<ul class="list">${L.map(r => { const u = URL.createObjectURL(r.b); urls.push(u); return `<li style="padding:12px 0"><div class="row"><b style="flex:1">${new Date(r.id).toLocaleDateString('es', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}, ${Math.round(+r.s)} s</b><button class="link" data-a="borra" data-v="${+r.id}">Borrar</button></div><audio controls preload="metadata" src="${u}"></audio></li>`; }).join('')}</ul>` : '<p class="soft">Todavía no hay ninguna. Grabá hoy la misma estrofa que grabarás dentro de un mes.</p>';
}

// ================= acciones
function repinta() { const x = $('.chips.scroll')?.scrollLeft, d = document.activeElement?.dataset, a = d?.a, v = d?.v; pinta(); if ($('.chips.scroll')) $('.chips.scroll').scrollLeft = x; if (a) [...app.querySelectorAll(`[data-a="${a}"]`)].find(b => b.dataset.v === v)?.focus({ preventScroll: true }); }
const A = {
  tab: ir, sale, ver: id => { rut = null; ver(id); }, ver2: ver, va: id => va(id), sinmic: id => va(id, false), rango: () => { if (tab === 'libre') libreOff(); mideRango(); }, manual: () => { if (tab === 'libre') libreOff(); manual(); }, pver, pva, tema, toca: tocar, lmic, graba,
  rutina: () => { const r = rutina(), i = r.l.find(x => !r.f.includes(x)); rut = r; if (i) ver(i); }, rut1: id => { rut = rutina(); ver(id); }, sig: ver,
  salta: id => { const r = rut; if (!r) return sale(); if (!r.f.includes(id)) r.f.push(id); const n = r.l.find(i => !r.f.includes(i)); if (r === S.hoy) cerrarRut(); else if (!n) avanza(r); save(); n ? ver(n) : sale(); },
  mins: v => { S.mins = +v; save(); pinta(); }, sub: v => { sub = v; pinta(); },
  ce: v => { S.cal = calFit(v); save(); repinta(); }, cr: () => { S.cal = calFit(S.cal.e); save(); repinta(); }, cb: () => { S.cal.baja = !S.cal.baja; save(); repinta(); },
  cs: v => { const c = S.cal, q = v.endsWith('+') ? 1 : -1, k = v.slice(0, -1), [a, b] = ext(BY[c.e]), d = b - a; if (k === 'bpm') c.bpm = clamp(c.bpm + q * 4, 40, 200); else if (k === 'ini') { c.ini = clamp(c.ini + q, 33, 90 - d); c.fin = clamp(c.fin, c.ini + d, c.ini + d + 24); } else { c.fin = clamp(c.fin + q, 33 + d, 90); c.ini = clamp(c.ini, c.fin - d - 24, c.fin - d); } save(); repinta(); if (k !== 'bpm') tocar(c[k]); },
  calva: v => { const c = calS(); rut = null; med = { K: calK(c), bpm: c.bpm }; va(c.e, v !== 'sin'); },
  sube: () => { S.etapa = Math.min(S.etapa + 1, ETAPAS.length - 1); if (!S.hoy?.c) S.hoy = null; save(); pinta(); scrollTo(0, 0); }, etapa: v => { S.etapa = +v; if (S.hoy && !S.hoy.f.length) S.hoy = null; save(); pinta(); }, guia: v => { S.guia = v; save(); pinta(); },
  velo: (v, b) => { $('#ca').playbackRate = +v; b.parentNode.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); }, atras: () => { const a = $('#ca'); a.currentTime = Math.max(0, a.currentTime - 5); },
  borra: async (v, b) => { if (b.dataset.ok) { try { await idb('readwrite', o => o.delete(+v)); } catch { } lista(); } else { b.dataset.ok = 1; b.textContent = '¿Seguro? Borrar'; } },
  copia: async () => { const t = $('#copia'); t.value = JSON.stringify({ ...S, hoy: null }); try { await navigator.clipboard.writeText(t.value); $('#cmsg').textContent = 'Copiado. Pegalo en tus notas.'; } catch { t.select(); $('#cmsg').textContent = 'Mantené presionado el texto y copialo.'; } },
  pega: () => { try { const o = JSON.parse($('#copia').value); if (!Array.isArray(o.hist)) throw 0; S = limpia(o); save(); pinta(); $('#cmsg').textContent = 'Progreso restaurado.'; } catch { $('#cmsg').textContent = 'Ese texto no es una copia válida. Pegá acá la copia completa.'; } },
};
document.addEventListener('click', x => { const b = x.target.closest('[data-a]'); if (!b || b.disabled) return; const f = acc[b.dataset.a] || A[b.dataset.a]; f?.(b.dataset.v, b); });
document.addEventListener('input', x => { if (x.target.id === 'vol') { S.vol = +x.target.value; if (master) master.gain.value = S.vol; save(); } if (x.target.id === 'lat') { S.lat = +x.target.value; $('#latv').textContent = S.lat; save(); } });
document.addEventListener('change', x => { if (x.target.id === 'vol') tocar(60); if (x.target.id === 'cf' && x.target.files[0]) eligeSong(x.target.files[0]); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { acc.oculta?.(); if (tab === 'libre' && stream && full.hidden) lmic(); } else { if (full.hidden && tab === 'hoy') pinta(); if (!full.hidden && acc.pausa) despierta(true); } });
document.addEventListener('keydown', x => { if (x.key === 'Escape' && !full.hidden) sale(); });
pinta();
navigator.storage?.persist?.().catch(() => { });
if ('serviceWorker' in navigator && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => { });
}

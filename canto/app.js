{
// ================= utilidades
const $ = s => (!document.getElementById('full').hidden && document.getElementById('full').querySelector(s)) || document.querySelector(s), app = $('#app'), full = $('#full'), nav = $('#nav');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = a => a[Math.floor(Math.random() * a.length)];
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const median = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };
const NOM = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
const nom = m => NOM[((Math.round(m) % 12) + 12) % 12], nomO = m => nom(m) + (Math.floor(Math.round(m) / 12) - 1);
const dia = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const mas = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const I = {
  sig: '<path d="M6 5l8 7-8 7zM18 5v14"/>',
  oreja: '<path d="M6.500 9a5.500 5.500 0 0 1 11 0c0 4.500-3.200 4.600-3.600 8-.3 2.400-1.700 4-3.700 4-2.200 0-3.700-1.500-3.700-3.700"/><path d="M9.500 9.500a2.500 2.500 0 0 1 5 0c0 1.800-2 2-2 4"/>',
  dial: '<path d="M4 17a9 9 0 1 1 16 0M12 14l4-6"/><circle cx="12" cy="14" r="1.5"/>', cal: '<path d="M12 20C5 15 3 12 3 8.700A4.700 4.700 0 0 1 12 7a4.700 4.700 0 0 1 9 1.700C21 12 19 15 12 20zM6 12h3l2-3 2 5 1.500-2H18"/>', lec: '<path d="M12 3l8 4.500-8 4.500-8-4.500zM4 12l8 4.500 8-4.500M4 16.500L12 21l8-4.500"/>', prog: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM9 13l2 2 4-4"/>', yo: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', ex: '<path d="M4 18h5v-4h5v-5h6V5"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  lee: '<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>', pro: '<path d="M5 20v-7M12 20V4M19 20v-11"/>',
  comp: '<path d="M9 18V6l10-2v11"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="15" r="2.500"/>', aju: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>', des: '<path d="M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11H9"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', pausa: '<path d="M8 5v14M16 5v14"/>', play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  menos: '<path d="M5 12h14"/>', mas: '<path d="M5 12h14M12 5v14"/>', oir: '<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6"/>',
};
const ic = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;

BY.libre = { id: 'libre', cat: 'cancion', n: 'Canto libre' };
// ================= datos guardados en el teléfono
const KEY = 'entona.v1', BASE = { rango: null, rangos: [], hist: [], rutinas: [], etapa: 0, mins: 20, tri: null, mez: {}, mix: [], guia: 'eco', vol: .7, lat: 0, aire: 0, hoy: null, prog: {}, cal: null, timbre: 'voz', fx: true, marcas: {}, ideas: {}, afn: 0, vh: null, canc: [], notas: [], borr: '', curso: {}, oido: Oir.nuevo() };
let S = { ...BASE, oido: Oir.nuevo() }, okSave = true;
Object.defineProperty(BY.f2, 'pat', { get: () => [[0, 5, todo()]] }); Object.defineProperty(BY.f3, 'pat', { get: () => [[todo(), 5, 0]] });
const todo = () => clamp(rango().hi - rango().lo - 2, 5, 30); // casi todo tu rango
// pasos de un programa: 'pr|n1' prueba, 'an|cuerdas' animación, 'mz|azar|tras|p1,n1' mezcla
const VX = {};
function X(id) {
  if (Object.hasOwn(BY, id)) return BY[id]; if (typeof id !== 'string') return; if (Object.hasOwn(VX, id)) return VX[id]; const [k, a, b, c] = id.split('|'), L = c?.split(',') || []; let o;
  if (k === 'an' && Object.hasOwn(Anima.ID, a)) o = { id, cat: 'idea', tipo: 'anim', an: a, n: Anima.ID[a].n };
  else if (k === 'pr' && Object.hasOwn(BY, a)) o = Object.assign(Object.create(BY[a]), { id, base: a, prueba: 1, n: 'Prueba: ' + BY[a].n });
  else if (k === 'co' && Object.hasOwn(BY, a) && +b > 0 && +b < 13) o = Object.assign(Object.create(BY[a]), { id, base: a, reps: +b }); // versión corta
  else if (k === 'mz' && ['serie', 'azar'].includes(a) && ['alt', 'tras', 'no'].includes(b) && L.length > 1 && L.every(i => Object.hasOwn(BY, i) && !BY[i].tipo && !BY[i].frases)) o = { id, cat: 'mezcla', mix: L, orden: a, ver: b, n: a === 'serie' ? 'Por turnos' : b === 'no' ? 'Mezcla a ciegas' : 'Mezcla sorpresa' };
  return o && (VX[id] = o);
}
const num = (v, d, a, b) => Number.isFinite(+v) && v !== null ? clamp(+v, a, b) : d, esDia = d => /^\d{4}-\d\d-\d\d$/.test(d);
// Tres rutinas por día. La 1 es la de siempre (una idea central, en app.js). La 2 mezcla dos programas. La 3 es oído y melodías, con poca voz.
const Tres = (() => {
  const NOM = { aire: 'Aire', mixta: 'Voz mixta', agudas: 'Notas agudas', vibrato: 'Vibrato', bm: 'Bruno Mars', armonia: 'Armonía' }; // belting y voz rasposa quedan afuera: piden días suaves y preguntar antes cómo está la voz
  const SOLA = ['aire', 'mixta', 'agudas', 'vibrato', 'bm'], RELL = ['a3', 's1', 'g1', 'a5', 's2', 'e1', 'g3', 'a7', 's3', 'd1', 'g4', 'a8', 'd3', 'a4'];
  const MEM = ['o9', 'q6', 'o5', 'q10', 'o8', 'o7'], MEL = ['w1', 'w3', 'w2', 'w1', 'w4'], OI = ['oi-dibujo', 'oi-grado', 'oi-pulso', 'oi-bajo', 'oi-nota', 'oi-ritmo', 'oi-salto', 'oi-voces', 'oi-misma', 'oi-acorde'], AIRE = ['r1', 'r7', 'r9', 'r2', 'r6'];
  const T = { 1: ['Tu voz', 'Una idea para todo el día.'], 2: ['Mezcla', 'Partes de tus programas, turnadas.'], 3: ['Oído y melodías', 'Escuchar, recordar y cantar suave.'] };
  const veces = k => S.mez[k] || 0, rama = id => RAMAS.find(r => r.id === id);
  const sem = id => { const q = S.prog[id], nv = q?.nv || 0; return [rama(id).niv[nv].sem, clamp(Math.max(Math.floor((q?.ks[nv] || 0) / 5), Math.floor(veces(id) / 2)), 0, 3)]; };
  const ids = x => [x.nu, x.mz.replace(/,/g, ' '), x.ap].join(' ').split(' ').filter(i => Object.hasOwn(BY, i));
  const gira = (a, n) => a.length ? [...a.slice(n % a.length), ...a.slice(0, n % a.length)] : a;
  const cabe = (cola, seg) => { const L = []; let tot = 0; for (const [x, o] of cola) { if (!x || L.some(q => q[0] === x)) continue; const d = dura(X(x)) + 15; if (L.length > 3 && tot + d * .6 > seg) continue; L.push([x, o]); tot += d; } return L.sort((a, b) => a[1] - b[1]).map(x => x[0]); };
  function elige() { const P = S.mix.length ? S.mix : SOLA; return [...P].sort((a, b) => veces(a) - veces(b) || P.indexOf(a) - P.indexOf(b)).slice(0, 2); }
  function mezcla(seg, hoy) { // se turnan A, B, A, B con lo de tu semana en cada programa, y lo anterior como repaso
    const de = elige(), no = new Set(hoy.map(i => X(i)).flatMap(e => e.mix || [e.base || e.id])), pool = de.map(id => { const [s, w] = sem(id), n = veces(id); return [...new Set([...gira(ids(s[w]), n), ...s.slice(0, w).reverse().flatMap(ids)])].filter(i => !no.has(i)); });
    const J = []; for (let j = 0; j < 6; j++) pool.forEach(p => p[j] && !J.includes(p[j]) && J.push(p[j]));
    const mz = J.slice(0, 4).filter(i => !BY[i].tipo && !BY[i].frases && !BY[i].armo).slice(0, 2), cal = de.map(id => { const [s, w] = sem(id); return s[w].cal.split(' ').find(i => BY[i].cat === 'calor' && !BY[i].tipo); });
    return { de, l: cabe([[`co|${cal[0] || 'c2'}|6`, 0], ['co|c5|3', 9], ...J.slice(0, 4).map((x, j) => [x, 2 + j / 10]), ...(mz.length > 1 ? [[`mz|serie|alt|${mz.join(',')}`, 3]] : []), ...(seg > 700 ? [['mia', 8]] : []), ...J.slice(4).map((x, j) => [x, 4 + j / 10]), ...(cal[1] && cal[1] !== cal[0] ? [[`co|${cal[1]}|6`, 1]] : []), ...gira(RELL.filter(i => !no.has(i) && !J.includes(i)), veces('t2')).map((x, j) => [x, 5 + j / 10])], seg) };
  }
  function suave(seg) {
    const n = veces('t3'), o = gira(OI, n * 2), m = gira(MEM, n);
    return { de: [], l: cabe([[AIRE[n % AIRE.length], 0], ['co|c5|3', 9], ['oi-mix', 2], [m[0], 4], [MEL[n % MEL.length], 6], [o[0], 1], [o[1], 5], [m[1], 7], [o[2], 3], [m[2], 7.5], [o[3], 5.5], [o[4], 3.5], [m[3], 7.7]], seg) };
  }
  const nueva = (n, h) => ({ id: 't' + n, tri: n, f: [], h: 0, c: false, m: S.mins, x: S.mix.join(), ...(n === 2 ? mezcla(S.mins * 60, h) : suave(S.mins * 60)) });
  function dame(n) { // arma la que falta; si ya la empezaste no se toca hasta mañana
    const d = dia(), h = rutina().l; if (S.tri?.d !== d) S.tri = { d, r: [] };
    const r = S.tri.r[n - 2]; if (!r || (!r.f.length && (r.m !== S.mins || (n === 2 && r.x !== S.mix.join())))) { S.tri.r[n - 2] = nueva(n, h); save(); } return S.tri.r[n - 2];
  }
  const todas = () => [rutina(), dame(2), dame(3)], falta = R => R.l.filter(i => !R.f.includes(i)).reduce((s, i) => s + dura(X(i)) + 15, 0);
  const sigue = () => todas().findIndex(r => !r.c) + 1, duele = () => S.vh?.d === dia() && S.vh.v === 'duele';
  const con = R => R.de.map(i => NOM[i].toLowerCase()).join(' y ').replace('bruno mars', 'Bruno Mars').replace('y i', 'e i').replace(/^./, x => x.toUpperCase());
  function hecha(R) { if (R.c || R.f.length < R.l.length) return; R.c = true; if (R.h >= R.l.length / 2) for (const k of [R.id, ...R.de]) S.mez[k] = veces(k) + 1; } // saltarse casi todo no adelanta
  function foco(R, e) {
    const b = e.base || e.id; if (R.tri === 3) return e.tipo === 'oir' ? { lab: 'Para el oído', foco: 'Si dudás, tarareala bajito. En las últimas tres probá solo en tu cabeza.' } : e.cat === 'afina' || e.cat === 'oido' ? { lab: 'Para el oído', foco: 'Antes de cantar, oíla un segundo en tu cabeza.' } : null;
    if (e.tipo === 'mia') return { lab: 'Para juntar todo', foco: `Elegí una sola frase y usá ahí lo de hoy: ${con(R).replace(/^[ANV]/, x => x.toLowerCase())}.` };
    for (const id of R.de) { const [s, w] = sem(id), q = s.slice(0, w + 1).reverse().find(x => ids(x).includes(b)); if (q) return { lab: 'De ' + NOM[id], foco: q.foco }; } return null;
  }
  const tarjeta = () => { const L = todas(), q = sigue(); return `<section class="card"><h2 style="margin-bottom:4px">Tus tres rutinas</h2><p class="soft">${q ? 'Repartilas en el día. Con la primera ya cumpliste.' : 'Hiciste las tres. Dejá descansar la voz.'}</p>
    <ul class="list">${L.map((r, i) => `<li><button class="item" data-a="${i ? 'triv' : 'rutina'}" data-v="${i + 1}" ${!i && r.c ? 'disabled' : ''}><span class="oin">${i + 1}</span><span><b>${T[i + 1][0]}</b><small>${r.c ? '<span class="ok">Hecha</span>' : `${i === 1 ? con(r) : T[i + 1][1].slice(0, -1)}. ${r.f.length ? 'Te quedan ' : ''}${minT(falta(r)).replace(' ', '&nbsp;')}`}</small></span>${r.c && !i ? '' : ic('play')}</button></li>`).join('')}</ul>
    <p class="small soft" style="margin:12px 0 8px">Minutos de cada una</p><div class="chips" role="group" aria-label="Minutos de cada una">${[10, 15, 20, 25].map(m => `<button data-a="mins" data-v="${m}" aria-pressed="${S.mins === m}" aria-label="${m} minutos">${m}</button>`).join('')}</div></section>`; };
  function ver1(n) {
    n = +n; const R = dame(n), no = n === 2 && duele(), y = full.hidden ? 0 : full.scrollTop, emp = R.f.length, sig = R.l.find(i => !R.f.includes(i));
    abre(`${barra(`Rutina ${n} de 3`)}<div class="fbody"><h1>${T[n][0]}</h1><p style="font-size:18px;margin-top:10px">${n === 2 ? `Hoy se turnan ejercicios de ${con(R).replace(/^[ANV]/, x => x.toLowerCase())}. Cambiar seguido cuesta más en el momento y ayuda a que quede.` : 'Escuchás más de lo que cantás, así la voz descansa de las otras dos.'}</p>${no ? '<p class="msg">Hoy marcaste que te duele la voz. Esta dejala para otro día y no cantes.</p>' : ''}
    ${n === 2 ? `<h2 style="margin-top:22px">Qué programas mezclo</h2><div class="chips" role="group" aria-label="Programas para mezclar"><button data-a="mezp" data-v="" aria-pressed="${!S.mix.length}">Van rotando</button>${Object.entries(NOM).map(([k, x]) => `<button data-a="mezp" data-v="${k}" aria-pressed="${S.mix.includes(k)}">${x}</button>`).join('')}</div><p class="small soft" style="margin-top:10px">${emp ? 'Lo que cambies se usa desde mañana, porque esta ya la empezaste. ' : ''}Si elegís uno solo, la rutina se concentra en ese. Si elegís más, van de a dos por día. Los días del programa se cuentan aparte. Belting y voz rasposa no entran acá: esos piden más cuidado.</p>` : ''}
    <h2 style="margin-top:22px">Los pasos</h2><ul class="list">${R.l.map(i => fila(X(i), { a: 'trip', hecho: R.f.includes(i) })).join('')}</ul></div><div class="ffoot">${no || R.c ? '<button class="btn wide" data-a="sale">Listo</button>' : `<button class="btn wide" data-a="trip" data-v="${sig}">${emp ? 'Continuar' : 'Empezar'}, ${minT(falta(R))}</button>`}</div>`);
    full.scrollTop = y; acc = { trip: id => { if (no) return; rut = R; ver(id); }, mezp: k => { S.mix = !k ? [] : S.mix.includes(k) ? S.mix.filter(x => x !== k) : [...S.mix, k]; save(); ver1(n); } }; cierra = () => { acc = {}; };
  }
  const fin = R => { const q = sigue(); return `<h2>Terminaste la rutina ${R.tri} de 3</h2><p>${!q ? 'Hiciste las tres de hoy. Tomá agua y dejá descansar la voz.' : q === 1 ? 'Te queda la primera, la de la idea de hoy. Hacela después de un descanso.' : q === 3 ? 'Te queda la de oído, que es suave. Hacela más tarde.' : 'Te queda la mezcla. Hacela después de un descanso.'}</p>${R.tri === 3 ? '<p>Si te quedó una melodía dando vueltas, grabala en Componer antes de que se vaya.</p>' : ''}`; };
  function limpia(o, r) {
    const n = v => Math.round(num(v, 0, 0, 9999)); r.mez = {}; for (const k of ['t2', 't3', ...Object.keys(NOM)]) if (o.mez?.[k]) r.mez[k] = n(o.mez[k]); r.mix = (Array.isArray(o.mix) ? [...new Set(o.mix)] : []).filter(k => Object.hasOwn(NOM, k)); r.tri = null;
    if (o.tri && esDia(o.tri.d) && Array.isArray(o.tri.r)) r.tri = { d: o.tri.d, r: [2, 3].map(t => { const q = o.tri.r[t - 2], l = (Array.isArray(q?.l) ? q.l : []).filter(X); return l.length ? { id: 't' + t, tri: t, l, f: (Array.isArray(q.f) ? q.f : []).filter(i => l.includes(i)), h: n(q.h), c: !!q.c, m: n(q.m), x: String(q.x || ''), de: (Array.isArray(q.de) ? q.de : []).filter(k => Object.hasOwn(NOM, k)) } : null; }) };
  }
  return { T, dame, todas, sigue, cierra: hecha, foco, tarjeta, ver: ver1, fin, limpia };
})();
function limpia(o) { // valida lo leído, también al importar una copia
  const r = { ...BASE }, L = a => Array.isArray(a) ? a.filter(x => x && esDia(x.d)) : [], rg = q => q && +q.hi - +q.lo >= 5 ? { lo: Math.round(num(q.lo, 48, 30, 90)), hi: Math.round(num(q.hi, 65, 35, 100)), med: !!q.med } : null;
  r.rango = rg(o.rango);
  r.rangos = L(o.rangos).map(x => ({ d: x.d, ...rg(x) })).filter(x => x.lo);
  r.hist = L(o.hist).filter(h => Object.hasOwn(BY, h.e)).map(h => ({ d: h.d, e: h.e, s: h.s == null ? null : Math.round(num(h.s, 0, 0, 100)), t: Math.round(num(h.t, 0, 0, 7200)) }));
  r.rutinas = L(o.rutinas).map(x => ({ d: x.d, et: Math.round(num(x.et, 0, 0, ETAPAS.length - 1)) }));
  r.etapa = Math.round(num(o.etapa, 0, 0, ETAPAS.length - 1)); r.mins = o.mez && [10, 15, 20, 25].includes(o.mins) ? o.mins : 20; // antes había una sola rutina, de 15
  r.guia = o.guia === 'junto' ? 'junto' : 'eco'; r.vol = num(o.vol, .7, 0, 1); r.lat = num(o.lat, 0, 0, 400); r.aire = num(o.aire, 0, 0, 200);
  r.timbre = ['piano', 'criolla', 'flauta', 'chelo'].includes(o.timbre) ? o.timbre : 'voz'; r.fx = o.fx !== false; r.marcas = {}; for (const k in o.marcas || {}) if (Object.hasOwn(BY, k)) r.marcas[k] = num(o.marcas[k], 0, 0, 200);
  r.prog = {}; for (const p of RAMAS) { const q = o.prog?.[p.id]; if (!q || q.nv == null) continue; // los programas viejos de 7 días empiezan de nuevo
    const l = (Array.isArray(q.l) ? q.l : []).filter(X), pr = {}; for (let n = 0; n < 3; n++) { const f = z => { const w = {}; for (const i in z || {}) if (Object.hasOwn(BY, i)) w[i] = Math.round(num(z[i], 0, 0, 200) * 10) / 10; return w; }; pr[n] = { a: f(q.pr?.[n]?.a), b: f(q.pr?.[n]?.b) }; }
    r.prog[p.id] = { id: p.id, nv: Math.round(num(q.nv, 0, 0, 2)), ks: [0, 1, 2].map(n => Math.round(num(q.ks?.[n], 0, 0, DIAS))), l, f: (Array.isArray(q.f) ? q.f : []).filter(i => l.includes(i)), h: Math.round(num(q.h, 0, 0, 20)), pr, u: esDia(q.u) ? q.u : null }; }
  if (o.cal && ESCALAS.includes(o.cal.e)) r.cal = { e: o.cal.e, ini: Math.round(num(o.cal.ini, 48, 33, 96)), fin: Math.round(num(o.cal.fin, 67, 33, 96)), bpm: Math.round(num(o.cal.bpm, 90, 40, 200)), baja: o.cal.baja !== false };
  if (o.hoy && esDia(o.hoy.d) && Array.isArray(o.hoy.l)) r.hoy = { d: o.hoy.d, l: o.hoy.l.filter(X), f: (Array.isArray(o.hoy.f) ? o.hoy.f : []).filter(X), c: !!o.hoy.c, m: r.mins, et: Math.round(num(o.hoy.et, r.etapa, 0, 9)), id: Math.round(num(o.hoy.id, 0, 0, 2)), v: o.hoy.v ? 1 : 0, hu: !!o.hoy.hu, no: [0, 1, 2].includes(o.hoy.no) ? o.hoy.no : null };
  r.ideas = {}; for (const k in o.ideas || {}) if (/^\d-[012]$/.test(k)) r.ideas[k] = Math.round(num(o.ideas[k], 1, 0, 2)); r.afn = Math.round(num(o.afn, 0, 0, 2)); r.vh = o.vh && esDia(o.vh.d) && VOZHOY.some(x => x[0] === o.vh.v) ? { d: o.vh.d, v: o.vh.v } : null;
  Tres.limpia(o, r); r.oido = Oir.limpia(o.oido); r.canc = limpiaC(o.canc); r.borr = String(o.borr || '').slice(0, 5000); r.notas = (Array.isArray(o.notas) ? o.notas : []).filter(n => n && typeof n.t === 'string' && IDC.test(n.id)).slice(0, 2000).map(n => ({ id: n.id, d: esDia(n.d) ? n.d : dia(), t: n.t.slice(0, 5000) })); r.curso = {}; for (const k in o.curso || {}) if (CAMINO.includes(k)) r.curso[k] = Math.round(num(o.curso[k], 1, 1, 2));
  return r;
}
try { S = limpia(JSON.parse(localStorage.getItem(KEY)) || {}); } catch { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); okSave = true; } catch { okSave = false; } };
const rango = () => S.rango || { lo: 48, hi: 67 };

// grabaciones en IndexedDB
const idb = (modo, f, al = 'rec') => new Promise((ok, no) => {
  const q = indexedDB.open('entona', 3);
  q.onupgradeneeded = () => { for (const n of ['rec', 'song', 'comp']) if (!q.result.objectStoreNames.contains(n)) q.result.createObjectStore(n, { keyPath: 'id' }); }; q.onerror = q.onblocked = () => no(q.error);
  q.onsuccess = () => { const t = q.result.transaction(al, modo), r = f(t.objectStore(al)); t.oncomplete = () => { ok(r.result); q.result.close(); }; t.onerror = t.onabort = () => { no(t.error); q.result.close(); }; };
});

// ================= audio
let ctx, master, stream, ana, src, buf, lock;
function audio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    master = ctx.createGain(); const c = ctx.createDynamicsCompressor(); master.connect(c).connect(ctx.destination);
  }
  if (!audio.ya) { audio.ya = true; const c = ctx; Sonido.carga(c, ['piano', ...(S.timbre === 'voz' ? [] : [S.timbre])]).then(() => Sonido.carga(c, ['arpa', 'bateria', 'bajo', 'criolla', 'flauta'])).then(() => Sonido.carga(c, Object.keys(Sonido.Z))); }
  master.gain.value = S.vol; ctx.resume(); return ctx;
}
const sesion = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch { } };
async function micOn() {
  audio(); if (stream && stream.getAudioTracks()[0].readyState === 'live') return true;
  if (!navigator.mediaDevices?.getUserMedia) throw { name: 'NoApi' };
  sesion('play-and-record');
  stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  ana = ctx.createAnalyser(); ana.fftSize = ctx.sampleRate > 60000 ? 4096 : 2048; buf = new Float32Array(ana.fftSize);
  src = ctx.createMediaStreamSource(stream); let q = src; for (const Q of [.541, 1.307]) { const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 75; f.Q.value = 20 * Math.log10(Q); q.connect(f); q = f; } q.connect(ana); /* saca el retumbe y el aire que le pega al micrófono */ Sonido.seco = true; return true;
}
function micOff() { stream?.getTracks().forEach(t => t.stop()); src?.disconnect(); stream = ana = src = null; Sonido.seco = false; sesion('playback'); }
const corte = () => { const w = Math.round(ctx.sampleRate * .015), h = w / 3 | 0; let m = 1; for (let i = buf.length - w; i >= 0; i -= h) { let s = 0; for (let j = i; j < i + w; j++) s += buf[j] * buf[j]; m = Math.min(m, s / w); } return Math.sqrt(m); }; // el instante más callado: separa «ta-ta»
const FINO = { gate: .0015, lim: .4, mar: .22 }, cerrado = e => e.cat === 'calor' && /^(brr|rr|mm|vv|zz|ng|uu)/.test(e.syl); // sorbete, brrr y otros sonidos cerrados: salen tapados o cortados y piden más oído
const oye = fino => { if (!ana) return { midi: null, rms: 0 }; const n = (ctx.sampleRate > 60000 ? 4096 : 2048) * (fino ? 2 : 1); if (ana.fftSize !== n) { ana.fftSize = n; buf = new Float32Array(n); } ana.getFloatTimeDomainData(buf); return Pitch.detect(buf, ctx.sampleRate, fino ? FINO : undefined); };
const micErr = e => e?.name === 'NotFoundError' ? 'No encuentro un micrófono en este dispositivo.'
  : e?.name === 'NotAllowedError' ? 'El micrófono está bloqueado. Dale permiso en los ajustes del navegador para esta página y volvé a intentar. Dentro de la app de Claude no está disponible: abrí la página en Chrome o Safari.'
  : 'No pude abrir el micrófono. Cerrá otras apps que lo estén usando y volvé a intentar.';
// tono de guía: el piano grabado, o uno sintetizado mientras carga
let voces = [];
function tono(m, t, dur, v = .3, a = m, ins = 'piano') {
  const N = Sonido.nota(ctx, master, ins, m, t, dur, v, { b: a }) || (ins !== 'piano' && Sonido.nota(ctx, master, 'piano', m, t, dur, v, { b: a })); if (N) { voces.push(...N); N.at(-1).addEventListener('ended', () => { voces = voces.filter(x => !N.includes(x)); }); return; }
  const g = ctx.createGain(), f = 440 * 2 ** ((m - 69) / 12), f2 = 440 * 2 ** ((a - 69) / 12), largo = dur > 1.1 || a !== m;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015);
  g.gain.exponentialRampToValueAtTime(v * (largo ? .6 : .35), t + dur * .85); g.gain.linearRampToValueAtTime(.0001, t + dur + .05); g.connect(master);
  for (const [h, k] of [[1, 1], [2, .4], [3, .18], [4, .08]]) {
    const o = ctx.createOscillator(), q = ctx.createGain(); q.gain.value = k; o.frequency.setValueAtTime(f * h, t);
    if (a !== m) o.frequency.exponentialRampToValueAtTime(f2 * h, t + dur);
    o.connect(q).connect(g); o.start(t); o.stop(t + dur + .1); voces.push(o); o.onended = () => voces.splice(voces.indexOf(o), 1);
  }
}
const TUBO = ['c2', 't1', 'f5', 'f6'], CAB = ['p2', 'n1', 'n2', 'n3', 'n5'];
function ejemplo(e, L, vol = .3) { // L: notas con {t, d, a, b, s}. Suena como voz o como piano, según el ajuste
  if (S.timbre !== 'voz' && !e.ras && !e.brillo) return L.forEach(n => tono(n.a, n.t, (e.corta ? .45 : .92) * n.d, vol, n.b, S.timbre));
  const N = Voz.frase(ctx, master, L, { vol: vol * 1.1, corta: e.corta, dina: e.dina, brillo: e.brillo, ras: e.ras, sorbete: TUBO.includes(e.id), reg: e.reg || (CAB.includes(e.id) ? 'c' : ''), vib: e.vib ? i => i === L.length - 1 : null }); voces.push(...N); N[0].addEventListener('ended', () => { voces = voces.filter(x => !N.includes(x)); });
}
const callar = () => { [...voces].forEach(o => { try { o.stop(); } catch { } }); voces = []; };
async function despierta(on) { try { if (on) lock = await navigator.wakeLock?.request('screen'); else { lock?.release(); lock = null; } } catch { } }

// ================= tiempos y rutina
const patron = p => p.map(n => Array.isArray(n) ? { a: n[0], b: n[2] ?? n[0], d: n[1] } : { a: n, b: n, d: 1 });
const tiempos = p => patron(p).reduce((s, n) => s + n.d, 0);
const hueco = (e, i) => e.resp?.includes(i) ? 1 : e.hue?.[i] || 0, largo = (e, P = patron(e.pat)) => P.reduce((s, n, i) => s + n.d + hueco(e, i), hueco(e, -1)); // silencios: resp es un tiempo para respirar; hue, cuántos tiempos callar después de cada nota (-1: antes de la primera)
const enGrupos = (e, L) => { const G = [[]]; L.forEach((k, i) => { G.at(-1).push(k); if (hueco(e, i) && i < L.length - 1) G.push([]); }); return G; };
const BATE = { funk: [['k', 0], ['s', 1], ['k', 1.5], ['k', 2], ['s', 3], ['h', 0], ['h', .5], ['h', 1], ['h', 1.5], ['h', 2], ['h', 2.5], ['h', 3], ['h', 3.5]], balada: [['k', 0], ['s', 2], ['k', 3.5], ['h', 0], ['h', 1], ['h', 2], ['h', 3]], clic: [['r', 0], ['r', 1], ['r', 2], ['r', 3]] };
function bate(k, t, n, b, suave) { // n tiempos de batería. En tu turno queda solo lo mínimo, para no ensuciar la medición
  for (let c = 0; c < n; c += 4) for (const [g, x] of BATE[k]) { if (c + x >= n || (suave && g === 'k') || (suave && x % 1)) continue; const q = t + (c + x) * b, v = { k: .5, s: .36, h: .1, r: .3 }[g] * (suave ? .4 : 1), N = Sonido.golpe(ctx, master, suave && g === 's' ? 'r' : g, q, v); if (N) voces.push(...N); else if (g !== 'h') tono(g === 'k' ? 48 : 84, q, .06, .12); }
}
function dura(e) { // segundos aproximados
  if (e.tipo === 'anim') return 40; if (e.tipo === 'pasos') return e.pasos.reduce((q, x) => q + x[0], 0); if (e.mix) return e.mix.reduce((q, i) => { const m = BY[i], b = 60 / m.bpm, T = m.gen ? m.gen + 1 : tiempos(m.pat); return q + vueltas(e) * (T + 3) * b + (m.pide ? 0 : (T + 1) * b) + (e.ver === 'no' ? 0 : 2.4 * vueltas(e) * (e.ver === 'alt' ? .5 : 1)); }, 2);
  if (e.nota) return e.reps * 14; if (e.tipo === 'afina') return e.reps * (e.dur + (e.sil || 0) + (e.dis ? 2.5 : 0) + (e.juicio ? 7 : 5.5));
  if (e.tipo === 'aire') return (e.series || Array(e.reps).fill(e.fases)).reduce((s, f) => s + f.reduce((x, y) => x + y[1], 0), 4);
  if (e.tipo === 'sosten') return 75; if (e.tipo === 'mia') return 180; if (e.tipo === 'quiz') return e.reps * 8; if (e.tipo === 'oir') return e.reps * (e.id === 'oi-mix' ? 17 : 8); if (e.tipo === 'melo') return e.reps * (e.partes ? 55 : e.sil || e.tras ? 26 : 22);
  const b = 60 / e.bpm;
  if (e.frases) return e.frases.reduce((s, f) => s + (tiempos(f.pat) * 2 + 4) * b, 2);
  if (e.ram) { let q = 0; for (let i = 0; i < e.reps; i++) q += (4 + largo(e) * (i ? 1 : 2)) * 60 / (e.ram[0] + e.ram[1] * i * .6) + .5; return q; } if (e.bat) return ((4 + largo(e)) * e.reps + 2 * largo(e)) * b + 2;
  const T = (e.gen || largo(e)) + (e.pausa || 0) / 2, dem = e.pide ? 0 : e.ciego ? e.reps : 2;
  return (e.reps * (T + 3) + dem * (T + 1)) * b + 2;
}
const vueltas = e => e.mix.some(i => BY[i].fuerte) ? 3 : e.orden === 'serie' ? 5 : 6; // por cada ejercicio de la mezcla
const minT = s => s < 60 ? Math.round(s / 5) * 5 + ' s' : Math.max(1, Math.round(s / 60)) + ' min';
function debil() { // categoría con peor promedio reciente
  const r = ['afina', 'agil', 'reg', 'reso', 'ctrl'].map(c => [c, S.hist.filter(h => BY[h.e].cat === c && h.s != null).slice(-6).map(h => h.s)]).filter(x => x[1].length >= 3).map(([c, a]) => [c, avg(a)]).sort((a, b) => a[1] - b[1]);
  return r.length > 1 && r[0][1] < 75 ? r[0][0] : null;
}
function arma() { // una idea central: animación, calentar, ejercicios de esa idea, canción y enfriar
  const E = ETAPAS[S.etapa], k = S.rutinas.filter(r => r.et === S.etapa).length, i = k % 3, D = IDEAS[S.etapa][i], v = k >= 3 && S.ideas[S.etapa + '-' + i] !== 0 ? 1 : 0, pick = a => a[k % a.length], m = S.mins;
  const mez = D.ej.filter(x => !BY[x].tipo && !BY[x].frases && !BY[x].armo), mz = v && mez.length > 1 && `mz|serie|alt|${mez.join(',')}`, sue = mz ? D.ej.filter(x => !mez.includes(x)) : D.ej;
  // [paso, orden en la rutina]; se agregan por prioridad mientras entren en el tiempo
  const cola = [['an|' + D.an, 0], [D.calor, 2], ['co|c5|4', 9], ...(mz ? [[mz, 4]] : [[sue[0], 3]]), ...(m > 10 ? [['mia', 8]] : []), ...sue.slice(mz ? 0 : 1).map((x, j) => [x, 4 + j / 10]), ...(m > 10 ? [[pick(E.oido), 6]] : []), [pick(E.aire), 1], ...(m > 15 ? [[pick(E.can), 7], [pick(E.calor.filter(x => x !== D.calor)), 2.5]] : []), ...[...new Set([...E.tec, EX.find(x => x.cat === debil())?.id, ['q2', 'q4', 'q5', 'q6'][k % 4], 's3', 'a2', 'd2', 'a3', 's1', 'a4'])].filter(x => x && !D.ej.includes(x)).map((x, j) => [x, 5 + j / 10])];
  const L = []; let tot = 0; for (const [x, o] of cola) { const d = dura(X(x)) + 15; if (L.some(q => q[0] === x) || (L.length > 3 && tot + d * .6 > m * 60)) continue; L.push([x, o]); tot += d; }
  return { l: L.sort((a, b) => a[1] - b[1]).map(x => x[0]), et: S.etapa, id: i, v };
}
const ideaHoy = () => { const h = S.hoy; return IDEAS[h.et][h.id]; };
function rutina() {
  const h = dia();
  if (!S.hoy || S.hoy.d !== h || (!S.hoy.f.length && S.hoy.m !== S.mins)) { S.hoy = { d: h, ...arma(), f: [], c: false, m: S.mins, hu: false, no: null }; save(); }
  return S.hoy;
}
const diasCon = () => new Set(S.hist.map(h => h.d));
const semana = () => { const s = diasCon(), h = new Date(), l = mas(h, -((h.getDay() + 6) % 7)); return [0, 1, 2, 3, 4, 5, 6].filter(i => s.has(dia(mas(l, i)))).length; };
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
  if (e.dib) e = { pat: e.dib }; if (e.tipo === 'anim') e = { pat: [0, 3, 6, 3, 0] };
  if (e.mix) return e.mix.slice(0, 3).map((i, j) => `<g transform="translate(${j * w / 3} 0)">${notas(BY[i], w / 3, h, pad * .8)}</g>`).join('');
  if (e.tipo === 'mia') e = { pat: [0, 4, 2, 7, 5, 9, 7] };
  if (e.tipo === 'aire' || e.tipo === 'sosten') { const f = e.fases || (e.series ? [['in', 4], ['s', 9]] : [['in', 3], ['s', 12]]), T = f.reduce((s, x) => s + x[1], 0); let x = 0, y = h - pad, d = `M${pad} ${y}`; for (const [k, t] of f) { x += t / T * (w - 2 * pad); y = k === 'in' ? pad : k === 'hold' ? y : h - pad; d += ` L${pad + x} ${y}`; } return `<path d="${d}Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`; }
  const p = patron(e.pat || e.frases?.[0].pat || (e.dib && e.tipo === 'melo' ? e.dib : e.tipo === 'oir' ? [2, 5, 0, 7] : e.tipo === 'quiz' ? [0, [7, 1]] : e.gen > 3 ? [0, 4, 2, 7, 5] : [0, 5, 2])), T = p.reduce((s, n) => s + n.d, 0), lo = Math.min(...p.map(n => Math.min(n.a, n.b))), hi = Math.max(...p.map(n => Math.max(n.a, n.b))), al = pad > 7 ? 14 : 5;
  const X = t => pad + al / 2 + t / T * (w - 2 * pad - al), Y = n => hi === lo ? h / 2 : h - pad - al / 2 - (n - lo) / (hi - lo) * (h - 2 * pad - al); let t = 0;
  return p.map((n, i) => { const a = X(t), ra = 'rf'.includes(e.ras?.[i] ?? '.'); t += n.d; return `<path d="M${a} ${Y(n.a)}L${Math.max(a + .1, X(t) - al * 1.25)} ${Y(n.b)}" stroke="${c}" stroke-width="${ra ? al * .6 : al}" stroke-linecap="round"${ra ? ` stroke-dasharray=".1 ${al * .85}"` : ''}/>`; }).join('');
}
// dibujos de los programas: f(x, y) da el radio del punto; negativo = rojo
const ARTE = {
  bm: (x, y) => { const p = Math.floor(x / 4), h = [5, 9, 3, 7, 10, 4, 8, 6, 11][p], on = x % 4 < 3 && 12 - y < h; return !on ? .8 : p % 2 && x % 4 === 1 ? -4 : 3.6; },
  aire: (x, y) => { const h = x < 23 ? 4.6 : 4.6 * (1 - (x - 23) / 13), d = Math.abs(y - 6), u = x % 12; return x > 30 && d < .6 ? -4 : d < h * (.55 + .45 * Math.abs(Math.sin(u * .26))) ? 3.8 - x * .05 : .8; },
  belting: (x, y) => { const h = .8 + 5.6 * (x / 35) ** 1.5, d = Math.abs(y - 6); return Math.abs(d - h) < .7 ? 4 : d < h && x % 7 === 3 ? -(1.6 + x / 13) : .8; },
  rasgado: (x, y) => { const z = x > 11 && x < 24, c = 6 + 3 * Math.sin(x * .55) + (z ? 3 * Math.sin(x * 2.6) : 0); return Math.abs(y - c) < (z ? 1.3 : .8) ? z ? -4 : 3.8 : .8; },
  diaria: (x, y) => { const h = 2 + 8 * Math.abs(Math.sin(x * .55) * Math.cos(x * .21 + .6)), on = Math.abs(y - 6) <= h / 2; return on ? (x === 17 ? -3.8 : 3.8) : 1; },
  agudas: (x, y) => { const c = 12 - 12 * (x / 35) ** 2.2; return Math.abs(y - c) < .8 ? (x > 31 ? -4.2 : 4.2) : y > c ? 1.2 + 1.6 * Math.max(0, 1 - (y - c) / 7) : .8; },
  mixta: (x, y) => { const a = Math.hypot(x - 13, y - 6) < 6.4, b = Math.hypot(x - 22, y - 6) < 6.4; return a && b ? -4 : a || b ? 2.6 : .8; },
  vibrato: (x, y) => { const c = 6 + Math.sin(x * .95) * Math.min(4.6, x * .16); return Math.abs(y - c) < .95 ? 4 : .9; },
  terap: (x, y) => { let v = .8; for (const [a, b, q] of [[6, 9, 2.6], [12, 4, 1.7], [18, 7.5, 3.4], [25, 3, 2], [30, 9, 2.5]]) { const d = Math.hypot(x - a, y - b); if (d < q) v = d > q - 1.1 ? 3.8 : 1.6; } return v; },
  armonia: (x, y) => { const s = [0, 2, 1, 0][Math.floor(x / 9)], n = [10 - s * .5, 6 - s, 2 - s * .5].map(Math.round); return x % 9 === 8 ? .8 : y === n[1] ? -4 : y === n[0] || y === n[2] ? 3.8 : .8; },
  oido: (x, y) => { const d = Math.hypot(x - 6, y - 6); return d < 1.5 ? -4 : 1 + 3 * Math.max(0, Math.cos(d * 1.25)) * Math.max(.15, 1 - d / 32); },
};
const arte = id => `<svg class="arte" viewBox="0 0 360 130" aria-hidden="true">${Array.from({ length: 36 * 13 }, (_, i) => { const x = i % 36, y = Math.floor(i / 36), v = ARTE[id](x, y); return `<circle cx="${x * 10 + 5}" cy="${y * 10 + 5}" r="${Math.abs(v).toFixed(1)}" fill="${v < 0 ? '#ff3b27' : v > 2.2 ? '#fff' : v > 1.5 ? '#a9a9ad' : '#5b5b60'}"/>`; }).join('')}</svg>`;
const mini = e => `<svg class="shape" viewBox="0 0 56 40" aria-hidden="true">${e.tipo === 'pasos' ? '<g fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round"><circle cx="28" cy="8" r="3.500"/><path d="M28 15v10M28 25l-5 9M28 25l5 9M20 19h16"/></g>' : notas(e)}</svg>`;
const fila = (e, o = {}) => `<li><button class="item" data-a="${o.a || 'ver'}" data-v="${e.id}">${mini(e)}<span><b>${e.n}</b><small>${o.hecho ? (e.tipo === 'anim' || (e.mix || [e.base || e.id]).some(i => practicado(dia(), i)) ? '<span class="ok">Hecho</span>' : 'Saltado') : `${CATS[e.cat] || (e.mix ? 'Mezcla' : 'La idea')}, ${minT(dura(e))}`}</small></span>${ic('play')}</button></li>`;
function teclas(lo, hi) {
  const a = Math.min(36, lo - lo % 12), n = Math.ceil((Math.max(84, hi + 1) - a) / 12) * 7, bl = [0, 2, 4, 5, 7, 9, 11]; let w = '', b = '';
  for (let i = 0; i < n; i++) { const m = a + 12 * Math.floor(i / 7) + bl[i % 7], on = x => x >= lo && x <= hi ? 'on' : ''; w += `<i class="${on(m)}"></i>`; if (![2, 6].includes(i % 7)) b += `<u class="${on(m + 1)}" style="left:${(i + .68) / n * 100}%;width:${.64 / n * 100}%"></u>`; }
  return `<div class="keys" role="img" aria-label="Teclado con tu rango marcado, de ${nomO(lo)} a ${nomO(hi)}">${w}${b}</div>`;
}

// ================= pantallas
let tab = 'hoy', sub = 'pro';
const tipoVoz = (lo, hi) => { const c = lo + Math.min(hi - lo, 24) * .5; return c < 53 ? 'grave (cerca de bajo o barítono)' : c < 58 ? 'media (cerca de barítono o tenor)' : c < 63 ? 'media-aguda (cerca de tenor o contralto)' : c < 67 ? 'aguda (cerca de mezzosoprano)' : 'muy aguda (cerca de soprano)'; };
const TABS = { libre: ['Afinar', 'dial'], oir: ['Oído', 'oreja'], cal: ['Calentar', 'cal'], hoy: ['Hoy', 'lec'], prog: ['Programa', 'prog'], comp: ['Componer', 'comp'], cur: ['Curso', 'lee'] };
const seg = (k, n) => `<span class="seg" role="img" aria-label="${Math.min(k, n)} de ${n} días">${Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'on' : ''}"></i>`).join('')}</span>`;
const cajaSong = go => `<p class="soft" id="cn">Elegí una canción de tu teléfono. Le saco la voz acá mismo y te muestro las notas y la letra para que las sigas. Usá audífonos para que el micrófono oiga solo tu voz.</p><div id="cp" hidden><div id="kar"></div><audio id="ca" controls></audio>${Pista.caja()}<div class="chips" role="group" aria-label="Velocidad" style="margin:10px 0">${[['0.6', 'Lenta'], ['0.8', 'Media'], ['1', 'Normal']].map(([v, n]) => `<button data-a="velo" data-v="${v}" aria-pressed="${v === '1'}">${n}</button>`).join('')}</div></div>${go ? '<div class="row"><button class="btn" id="kgo" data-a="kgo" disabled>Empezar</button>' : ''}<input type="file" id="cf" accept="audio/*,.mp3,.m4a,.wav"><label class="btn alt" for="cf" id="cfl">Elegir canción</label>${go ? '</div>' : ''}`;
// calentamiento a medida
const ext = e => { const p = patron(e.pat).flatMap(n => [n.a, n.b]); return [Math.min(...p), Math.max(...p)]; };
function calFit(id) { const e = BY[id], g = rango(), [a, b] = ext(e), lib = g.hi - g.lo - (b - a), ini = lib > 4 ? g.lo + 2 : g.lo + Math.max(0, Math.floor(lib / 2)); return { e: id, ini, fin: Math.max(ini + b - a, Math.min(g.hi - (lib > 4 ? 2 : 0), ini + b - a + 7)), bpm: e.bpm, baja: true }; }
const calS = () => { S.cal ||= calFit('a3'); const [a, b] = ext(BY[S.cal.e]); if (S.cal.fin - S.cal.ini < b - a) S.cal.fin = S.cal.ini + b - a; return S.cal; };
function calK(c) { const [a, b] = ext(BY[c.e]), x = c.ini - a, n = c.fin - b - x, up = Array.from({ length: n + 1 }, (_, i) => x + i); return c.baja ? [...up, ...up.slice(0, -1).reverse()] : up; }
function ir(t) { if (tab === 'libre') libreOff(); tab = t; pinta(); scrollTo(0, 0); }
function pinta() {
  nav.innerHTML = Object.entries(TABS).map(([k, [n, i]]) => `<button data-a="tab" data-v="${k}" ${k === tab ? 'aria-current="page"' : ''}><span>${ic(i)}</span>${n}</button>`).join('');
  app.innerHTML = V[tab](); if (tab === 'libre') libreIni(); document.querySelectorAll('canvas[data-an]').forEach(mini2); if (tab === 'cal') { const c = $('.chips.scroll'), b = c.querySelector('[aria-pressed=true]'); c.scrollLeft = b.offsetLeft - (c.clientWidth - b.offsetWidth) / 2; }
}
const NOCHE = ['Todavía no', 'A medias', 'Sí'];
function tarjetaIdea(r) { // la idea acompaña el día: rutina, un momento suelto y la pregunta de la noche
  const D = ideaHoy(), f = RESPALDO[D.an], paso = (ok, n, h) => `<li class="${ok ? 'ok1' : ''}"><i></i><div><b>${n}</b>${h}</div></li>`;
  return `<section class="card idea"><span class="lab">La idea de hoy${r.v ? ', segunda vuelta' : ''}</span><canvas data-an="${D.an}" width="352" height="192" aria-hidden="true"></canvas><h2 class="tit">${D.t}</h2><p>${D.foco}</p>
  <ol class="dia">${paso(r.c, 'En la rutina', `<p>Todos los pasos apuntan a lo mismo${r.v ? ' y esta vez van mezclados' : ''}.</p>`)}${paso(r.hu, 'En algún momento del día', `<p>${D.hueco}</p>${r.hu ? '' : '<button class="btn alt" data-a="hueco">Lo hice</button>'}`)}${paso(r.no != null, 'A la noche', `<p>${D.preg}</p><div class="chips" role="group" aria-label="${D.preg}">${NOCHE.map((n, i) => `<button data-a="noche" data-v="${i}" aria-pressed="${r.no === i}">${n}</button>`).join('')}</div>${r.no == null ? '' : `<p class="soft" style="margin-top:8px">${r.v ? 'Queda anotado.' : r.no ? 'Anotado. Esta idea vuelve tres rutinas más adelante, con los ejercicios mezclados.' : 'Está bien. Esta idea vuelve tres rutinas más adelante y la practicamos otra vez paso a paso.'}</p>`}`)}</ol>
  <div class="row"><button class="link" data-a="idea" data-v="${D.an}">Ver la animación</button><button class="link" data-a="bases" data-v="dia">Por qué funciona</button></div>${f ? `<p class="small soft">El tema se apoya en ${FUENTES[f].c}.</p>` : '<p class="small soft">Esta idea viene de la costumbre de los maestros. No encontré un estudio que la pruebe por separado.</p>'}</section>`;
}
const V = {
  hoy() {
    const r = rutina(), q = r.l.filter(i => !r.f.includes(i)), et = ETAPAS[S.etapa], seg = q.reduce((s, i) => s + dura(X(i)) + 15, 0), con = diasCon(), hoy = new Date(), lun = mas(hoy, -((hoy.getDay() + 6) % 7)), k = S.rutinas.filter(x => x.et === S.etapa).length, n = semana(), g = rango();
    const sg = S.rango ? Tres.sigue() : 0, N = 'Día ' + (S.rutinas.length + (r.c ? 0 : 1));
    const T = !S.rango ? ['Hola', 'Primero, tu voz', 'En un minuto encuentro tu nota más grave y tu más aguda. Con eso ajusto cada ejercicio a vos.', 'Medir mi voz', 'rango']
      : r.c && sg ? [N, sg === 2 ? 'Primera rutina hecha' : 'Te queda la de oído', sg === 2 ? 'Descansá un rato. Cuando quieras, te espera la segunda.' : 'Es suave para la voz, así que va bien para más tarde.', `Ver la rutina ${sg}`, 'triv', sg]
      : r.c ? [N, 'Las tres, hechas', 'Dejá descansar la voz. Podés escribir una canción o leer una lección.', 'Componer algo', 'tab']
      : [N, r.f.length ? `Te quedan ${minT(seg)}` : `Primera rutina, ${minT(seg)}`, r.f.length ? `Te faltan ${q.length} ${q.length === 1 ? 'paso' : 'pasos'}.` : `Toda gira en una idea: ${ideaHoy().t.toLowerCase()}.`, r.f.length ? 'Continuar' : 'Empezar', 'rutina'];
    return `<header class="top"><button class="round eng" data-a="tab" data-v="pro" aria-label="Ajustes y progreso">${ic('aju')}</button><div class="lab">${hoy.toLocaleDateString('es', { weekday: 'long' })}<br>${hoy.toLocaleDateString('es', { day: 'numeric', month: 'long' })}</div><div class="big">${T[0]}</div><h1 class="lab">${T[1]}<i class="pt"></i></h1></header>
    <section class="card">${BOCA}<p>${T[2]}</p><button class="btn wide" data-a="${T[4]}" data-v="${T[5] || 'comp'}">${T[3]}</button>${S.rango ? '' : '<div class="row" style="justify-content:center;margin-top:6px"><button class="link" data-a="manual">Ajustar mi voz a mano</button></div>'}</section>
    ${ins ? '<section class="card cla"><h2>Llevala en tu teléfono</h2><p>Queda con su ícono, a pantalla completa y anda sin internet.</p><button class="btn wide neg" data-a="instala">Instalar ZubS</button></section>' : ''}
    ${S.rango ? Tres.tarjeta() + tarjetaIdea(r) : ''}
    <div class="week">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((x, i) => { const d = mas(lun, i), s = con.has(dia(d)); return `<div class="${s ? 'si' : ''} ${dia(d) === dia() ? 'hoy' : ''}"><i>${d.getDate()}</i>${x}</div>`; }).join('')}</div>
    <div class="dos"><button class="card cla" data-a="tab" data-v="pro"><span class="lab">Esta semana</span><span class="num">${n}</span>${n === 1 ? 'día cantado' : 'días cantados'}</button><button class="card" data-a="tab" data-v="pro"><span class="lab">Tu voz</span><span class="num">${S.rango ? g.hi - g.lo : '–'}</span>${S.rango ? `${nomO(g.lo)} a ${nomO(g.hi)}` : 'sin medir'}</button></div>
    <section class="card"><h2 style="margin-bottom:4px">Nivel ${S.etapa + 1}: ${et.n}</h2><p class="soft">${k >= POR_ETAPA ? 'Completaste las rutinas de este nivel.' : `Rutina ${k + (r.c ? 0 : 1)} de ${POR_ETAPA}`}</p>
    ${k >= POR_ETAPA && S.etapa < ETAPAS.length - 1 ? `<p><button class="btn" data-a="sube">Pasar a ${ETAPAS[S.etapa + 1].n}</button></p>` : ''}
    <ul class="list" style="margin-top:10px">${r.l.map(i => fila(X(i), { a: 'rut1', hecho: r.f.includes(i) })).join('')}</ul></section>${okSave ? '' : '<p class="card">Este navegador no me deja guardar tu progreso. Salí del modo privado para conservarlo.</p>'}`;
  },
  cal() {
    const c = calS(), e = BY[c.e], g = rango(), K = calK(c), t = dura({ ...e, reps: K.length, bpm: c.bpm }), fuera = S.rango && (c.ini < g.lo || c.fin > g.hi);
    const paso = (k, n, v) => `<div class="step"><span>${n}</span><button data-a="cs" data-v="${k}-" aria-label="Bajar: ${n.toLowerCase()}">−</button><b>${v}</b><button data-a="cs" data-v="${k}+" aria-label="Subir: ${n.toLowerCase()}">+</button></div>`;
    const vh = S.vh?.d === dia() ? S.vh.v : null, rec = VOZHOY.find(x => x[0] === vh)?.[2];
    return `<header class="top"><h1>Calentamiento</h1></header>
    <section class="card"><h2>¿Cómo está tu voz?</h2><div class="chips" role="group" aria-label="Cómo está tu voz">${VOZHOY.map(([k, n]) => `<button data-a="vozhoy" data-v="${k}" aria-pressed="${vh === k}">${n}</button>`).join('')}</div>${vh === 'duele' ? '<p class="msg" style="margin-top:14px">Hoy no cantes. Tomá agua, hablá poco y descansá. Si el dolor vuelve o la ronquera pasa las tres semanas, consultá a un otorrinolaringólogo.</p>' : vh ? `<p class="soft" style="margin:12px 0 0">Te conviene «${CALENT.find(c => c.id === rec).n}».</p>` : ''}</section>
    ${vh === 'duele' ? '' : `<h2 class="fuera">Paso a paso</h2>${[...CALENT].sort((a, b) => (b.id === rec) - (a.id === rec)).map(c => `<button class="card cal1 ${c.id === rec ? 'cla' : ''}" data-a="calen" data-v="${c.id}"><span><span class="lab">${c.cu}</span><b>${c.n}</b><small>${[...new Set(c.l.map(x => x[0]))].join(', ').toLowerCase()}</small></span><span class="num">${Math.round(c.l.reduce((s, x) => s + dura(X(`co|${x[1]}|${x[2]}`)) + 10, 0) / 60)}<small>min</small></span></button>`).join('')}`}
    <button class="link" data-a="bases" data-v="cal" style="margin:0 0 14px 6px">Por qué estos calentamientos</button>
    <h2 class="fuera">Diafragma, aire y postura</h2><div class="temas anis">${['diafragma', 'costillas', 'acostado', 'sentado', 'postura', 'cuello'].map(k => `<button data-a="idea" data-v="${k}"><canvas data-an="${k}" width="352" height="192"></canvas>${Anima.ID[k].n}</button>`).join('')}</div>
    <section class="card"><h2 style="margin-bottom:4px">Ejercicios sin cantar</h2><ul class="list">${['b1', 'b2', 'b3', 'r6', 'r7', 'r8', 'r9', 'r1', 'r2', 'r3', 'r5', 'r4'].map(i => fila(BY[i])).join('')}</ul><button class="link" data-a="bases" data-v="cue">Qué dicen los estudios</button></section>
    <h2 class="fuera">Escalas a tu medida</h2><div class="chips scroll" role="group" aria-label="Escala">${ESCALAS.map(i => `<button data-a="ce" data-v="${i}" aria-pressed="${i === c.e}">${BY[i].n}</button>`).join('')}</div>
    <section class="card cla"><svg class="pic" viewBox="0 0 320 84" aria-hidden="true">${notas(e, 320, 84, 14)}</svg><div class="row" style="justify-content:space-between"><h2 style="margin:0">${e.n}</h2><span>«${Array.isArray(e.syl) ? e.syl.join('-') : e.syl}», ${K.length} ${K.length === 1 ? 'vuelta' : 'vueltas'}</span></div></section>
    <section class="card">${paso('ini', 'Nota inicial', nomO(c.ini))}${paso('fin', 'Nota final', nomO(c.fin))}${paso('bpm', 'Velocidad', c.bpm)}
    <div class="chips" style="margin:14px 0"><button data-a="cb" aria-pressed="${c.baja}">Subir y bajar</button><button data-a="cr" aria-pressed="false">Adaptar a mi rango</button></div>
    ${fuera ? '<p><i class="pt" style="margin:0 8px 0 0"></i>Sale de tu rango medido. Probá con cuidado.</p>' : ''}<p id="err" class="msg" hidden></p><button class="btn wide" data-a="calva">Empezar, ${minT(t)}</button><div class="row" style="justify-content:center"><button class="link" data-a="calva" data-v="sin">Sin micrófono</button></div></section>
    <section class="card"><h2 style="margin-bottom:4px">Uno por uno</h2><ul class="list">${EX.filter(e => e.cat === 'calor').map(e => fila(e)).join('')}</ul></section>`;
  },
  prog() {
    return `<header class="top"><h1>Programa</h1></header><h2 class="fuera">Temas</h2><div class="temas">${TEMAS.map(([n, l], i) => `<button data-a="tema" data-v="${i}"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="#111112"/><circle cx="40" cy="40" r="34" pathLength="24" class="o2"/><g transform="translate(12 20)">${notas(BY[l.split(' ')[0]])}</g></svg>${n}</button>`).join('')}</div>
    <h2 class="fuera">Programas</h2>${[{ id: 'diaria', n: ['Rutina', 'diaria'], sub: ETAPAS[S.etapa].n + ': ' + ETAPAS[S.etapa].foco, d: 1 }, ...RAMAS].map(p => { const q = S.prog[p.id];
      return `${p.id === 'belting' ? '<h2 class="fuera">Para más adelante</h2><p class="soft fuera">Piden una voz con base. Están abiertos: fijate en cada uno qué conviene tener antes.</p>' : ''}<button class="card prg" data-a="${p.d ? 'tab' : 'pver'}" data-v="${p.d ? 'hoy' : p.id}">${arte(p.id)}<span class="lab">${p.n[0]}</span><span class="tit">${p.n[1]}</span><span class="soft">${p.sub}</span>${p.d ? seg(S.rutinas.filter(x => x.et === S.etapa).length, POR_ETAPA) : `<span class="tres">${NIVELES.map((n, i) => { const k = q?.ks[i] || 0; return `<span class="${q && q.nv === i ? 'act' : ''}"><i style="--v:${k / DIAS * 100}%"></i>${n}<small>${k >= DIAS ? 'Hecho' : k ? `Día ${k + 1}` : '20 días'}</small></span>`; }).join('')}</span>`}</button>`; }).join('')}
    <section class="card"><h2>En qué se basan</h2><p>Cada programa usa ejercicios y dosis de estudios y artículos sobre voz. Podés leer qué encontró cada uno y qué no.</p><button class="btn alt" data-a="fuentes">Ver las ${Object.keys(FUENTES).length} fuentes</button></section>`;
  },
  libre() {
    const a = clamp(12 * Math.round((rango().lo + 5) / 12), 36, 72), g = rango();
    return `<header class="top"><h1>Afinador vocal</h1><p class="soft">${S.rango ? `Tu voz va de ${nomO(g.lo)} a ${nomO(g.hi)}.` : 'Medí tu voz para ver tu rango en el dial.'}</p></header>
    <section class="card"><div class="dial"><canvas id="dial" role="img" aria-label="Dial de notas con tu rango marcado"></canvas><div><b id="ln">–</b><span id="lh">&nbsp;</span></div></div><p id="lc" class="est">Tocá empezar y cantá una nota</p>
    <div class="row" style="justify-content:center"><button class="btn" id="lbtn" data-a="lmic">Empezar</button><button class="btn alt rec" id="rbtn" data-a="graba" hidden>Grabar</button></div><p id="lerr" class="msg" hidden></p></section>
    <section class="card"><h2>Entrenar afinación</h2><div class="chips tres3" role="group" aria-label="Nivel">${NIVELES.map((n, i) => `<button data-a="afn" data-v="${i}" aria-pressed="${S.afn === i}">${n}</button>`).join('')}</div><h3>${AFINIV[S.afn].t}</h3><p>${AFINIV[S.afn].p}</p>
    <ul class="list">${NAFI.filter(e => e.nv === S.afn && !e.mas).map(e => `<li><button class="item" data-a="ver" data-v="${e.id}">${mini(e)}<span><b>${e.n}</b><small>${S.marcas[e.id] ? `Tu mejor: ${Math.round(S.marcas[e.id])}` : 'Sin probar'}, ${minT(dura(e))}</small></span>${ic('play')}</button></li>`).join('')}</ul>
    ${S.afn < 2 && NAFI.filter(e => e.nv === S.afn).every(e => S.marcas[e.id] >= 80) ? `<p class="foco">Tenés 80 o más en los cuatro. Probá el nivel ${NIVELES[S.afn + 1].toLowerCase()}.</p>` : ''}<button class="btn wide" data-a="afi">Hacer los cuatro, ${minT(NAFI.filter(e => e.nv === S.afn && !e.mas).reduce((s, e) => s + dura(e) + 10, 0))}</button><button class="link" data-a="bases" data-v="afi">Por qué así</button>${S.afn === 2 ? `<h3 style="margin-top:18px">Notas sueltas, a ciegas</h3><ul class="list">${NAFI.filter(e => e.mas).map(e => fila(e)).join('')}</ul>` : ''}</section>
    <section class="card"><h2>Tu rango</h2><p>${S.rango ? `${g.hi - g.lo} semitonos. Voz ${tipoVoz(g.lo, g.hi)}.` : 'Sin medir. Lleva un minuto.'}</p><div class="row"><button class="btn alt" data-a="rango">${S.rango ? 'Medir otra vez' : 'Medir mi voz'}</button><button class="link" data-a="manual">Ajustar a mano</button></div></section>
    <section class="card"><h2>Tu línea</h2><canvas id="libre" role="img" aria-label="Línea de tu voz en vivo"></canvas></section>
    <section class="card"><h2>Tu canción favorita</h2>${cajaSong(1)}</section>
    <section class="card"><h2>Nota de referencia</h2><div class="piano">${NOM.map((x, i) => `<button class="${x.includes('♯') ? 'n' : ''}" data-a="toca" data-v="${a + i}" aria-label="${nomO(a + i)}">${x.includes('♯') ? '' : x}</button>`).join('')}</div></section>
    <section class="card"><h2>Mis grabaciones</h2><div id="recs"></div></section>`;
  },
  oir: () => ES.vista(), comp: () => TL.vistaComp(), cur: () => TL.vistaCurso(),
  pro: () => `<header class="top"><button class="round" data-a="tab" data-v="hoy" aria-label="Volver a Hoy" style="background:var(--card);margin-bottom:14px">${ic('x')}</button><h1>Ajustes y progreso</h1></header><div class="chips" role="group" aria-label="Sección" style="margin-bottom:14px">${[['pro', 'Progreso'], ['lee', 'Aprender'], ['aju', 'Ajustes']].map(([k, n]) => `<button class="osc" data-a="sub" data-v="${k}" aria-pressed="${sub === k}">${n}</button>`).join('')}</div>${P[sub]()}`,
};
const P = {
  lee: () => `<h2 class="fuera">Animaciones</h2><div class="temas anis">${Object.entries(Anima.ID).filter(([, a]) => !a.oc).map(([k, a]) => `<button data-a="idea" data-v="${k}"><canvas data-an="${k}" width="352" height="192"></canvas>${a.n}</button>`).join('')}</div><h2 class="fuera">Lecturas</h2>${LECC.map((l, i) => `<details class="card" ${i ? '' : 'open'}><summary>${l.t}</summary><div><button class="lam" data-a="idea" data-v="${l.an}" aria-label="Ver animación: ${Anima.ID[l.an].n}"><canvas data-an="${l.an}" width="704" height="384"></canvas><span class="round">${ic('play')}</span></button>${l.p.map(p => `<p>${p}</p>`).join('')}<div class="row">${l.ex ? `<button class="btn alt" data-a="ver" data-v="${l.ex}">Practicar: ${BY[l.ex].n}</button>` : ''}</div></div></details>`).join('')}<section class="card"><h2>En qué se basa la app</h2><p>Estudios y artículos de especialistas, con sus límites.</p><button class="btn alt" data-a="fuentes">Ver las fuentes</button></section>`,
  pro() {
    const r = rango(), h = S.hist, hoy = new Date(), n = semana(), D = Array.from({ length: 14 }, (_, i) => { const d = mas(hoy, i - 13); return { d, m: h.filter(x => x.d === dia(d)).reduce((s, x) => s + x.t, 0) / 60 }; }), mx = Math.max(10, ...D.map(d => d.m));
    const sk = Object.entries(CATS).map(([c, n]) => [n, h.filter(x => BY[x.e]?.cat === c && x.s != null).slice(-6).map(x => x.s)]).filter(x => x[1].length), R = S.rangos;
    return `<section class="card cla nums"><div><span class="num">${n}</span>${n === 1 ? 'día' : 'días'} esta semana</div><div><span class="num">${Math.round(h.reduce((s, x) => s + x.t, 0) / 60)}</span>minutos</div><div><span class="num">${S.rutinas.length + (S.mez.t2 || 0) + (S.mez.t3 || 0)}</span>rutinas</div></section>
    <section class="card"><h2>Tu rango</h2>${S.rango ? `<p>De ${nomO(r.lo)} a ${nomO(r.hi)}, ${r.hi - r.lo} semitonos.${R.length > 1 && r.med ? ` La primera vez fueron ${R[0].hi - R[0].lo}.` : ''}</p>` : '<p>Aún no lo mido. Uso un rango medio mientras tanto.</p>'}${teclas(r.lo, r.hi)}
    <div class="row" style="margin-top:14px"><button class="btn alt" data-a="rango">${S.rango ? 'Medir otra vez' : 'Medir mi voz'}</button><button class="link" data-a="manual">Ajustar a mano</button></div></section>
    <section class="card"><h2>Minutos, últimos 14 días</h2><div class="days">${D.map(x => `<div class="${x.m ? '' : 'no'}">${x.m >= 1 ? Math.round(x.m) : ''}<i style="--v:${x.m / mx * 75}%"></i>${x.d.getDate()}</div>`).join('')}</div></section>
    <section class="card"><h2>Puntaje por habilidad</h2>${sk.length ? sk.map(([n, a]) => `<div class="bar"><span>${n}</span><i style="--v:${avg(a)}%"></i><b>${Math.round(avg(a))}</b></div>`).join('') + '<p class="small soft">Promedio de tus últimos 6 intentos en cada una.</p>' : '<p class="soft">Aparece cuando termines tu primer ejercicio con micrófono.</p>'}${S.aire ? `<p>Tu «ssss» más largo: ${S.aire.toFixed(1)} segundos.</p>` : ''}</section>`;
  },
  aju: () => `<section class="card"><h2>Nivel</h2><div class="chips">${ETAPAS.map((e, i) => `<button data-a="etapa" data-v="${i}" aria-pressed="${S.etapa === i}">${i + 1}. ${e.n}</button>`).join('')}</div></section>
    <section class="card"><h2>Ajustes</h2><p id="tl">Sonido del ejemplo</p><div class="chips" role="group" aria-labelledby="tl" style="margin-bottom:16px">${[['voz', 'Voz, con sílabas'], ['piano', 'Piano'], ['criolla', 'Guitarra'], ['flauta', 'Flauta'], ['chelo', 'Chelo']].map(([v, n]) => `<button data-a="timbre" data-v="${v}" aria-pressed="${S.timbre === v}">${n}</button>`).join('')}</div><div class="chips" role="group" aria-label="Sonido al terminar" style="margin-bottom:16px"><button data-a="fx" aria-pressed="${S.fx}">Arpa al terminar un ejercicio</button></div><p id="gl">Guía</p><div class="chips" role="group" aria-labelledby="gl"><button data-a="guia" data-v="eco" aria-pressed="${S.guia === 'eco'}">Escucho y repito</button><button data-a="guia" data-v="junto" aria-pressed="${S.guia === 'junto'}">Suena conmigo</button></div>
    <p class="small soft" style="margin-top:8px">«Suena conmigo» solo con audífonos. Si no, el micrófono oye la guía y el puntaje sale falso.</p>
    <label for="vol">Volumen de la guía</label><input type="range" id="vol" min="0" max="1" step=".05" value="${S.vol}">
    <label for="lat">Retraso de audio: <span id="latv">${S.lat}</span> ms</label><input type="range" id="lat" min="0" max="400" step="20" value="${S.lat}"><p class="small soft">Subilo si tu línea sale tarde respecto a las barras. Pasa con audífonos Bluetooth, que pueden tardar 200 ms o más.</p></section>
    <section class="card"><h2>Instrumentos</h2><p class="soft">Son grabaciones de instrumentos de verdad, salvo la voz y el sintetizador. Las recorté, emparejé sus volúmenes y corregí su afinación.</p><p class="small soft">Piano: <a href="https://archive.org/details/SalamanderGrandPianoV3" target="_blank" rel="noopener">Salamander Grand Piano</a>, de Alexander Holm, y <a href="https://github.com/nbrosowsky/tonejs-instruments" target="_blank" rel="noopener">tonejs-instruments</a>, de Nicholaus Brosowsky, los dos con licencia <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>. Batería: muestras de Sonic Pi, de dominio público.</p></section>
    <section class="card"><h2>Copia de seguridad</h2><p class="soft">Tu progreso y tus canciones viven solo en este teléfono. Copiá este texto a tus notas de vez en cuando. Los audios de tu voz no van incluidos.</p><textarea id="copia" aria-label="Copia de seguridad" spellcheck="false"></textarea><div class="row" style="margin-top:10px"><button class="btn alt" data-a="copia">Copiar mi progreso</button><button class="link" data-a="pega">Restaurar lo pegado</button></div><p id="cmsg" role="status" class="soft" style="margin-top:8px"></p></section>`,
};

// ================= pantalla completa
let cierra = null, rut = null, med = null; // rut: rutina en curso (la del día o un programa). med: calentamiento a medida
function abre(html, cls = '') { cierra?.(); cierra = null; full.className = cls; full.innerHTML = html; full.hidden = false; app.inert = nav.inert = true; full.scrollTop = 0; }
function sale() { cierra?.(); cierra = null; callar(); micOff(); despierta(false); ctx?.suspend(); full.hidden = true; full.innerHTML = ''; app.inert = nav.inert = false; rut = null; med = null; pinta(); }
const barra = (t, s = '') => `<div class="fbar"><button class="round" data-a="sale" aria-label="Cerrar">${ic('x')}</button><div><b>${t}</b><span class="small" id="sub">${s}</span></div><span style="width:48px"></span></div>`;
const foco = e => { if (!rut) return null; if (rut.tri) return e ? Tres.foco(rut, e) : null; if (rut === S.hoy) { const D = ideaHoy(); return { t: D.t, foco: D.foco, dia: 1, can: D.can }; } const p = RAMAS.find(x => x.id === rut.id); return p ? p.niv[rut.nv].sem[Math.min(3, Math.floor(rut.ks[rut.nv] / 5))] : null; };
function ver(id) {
  const e = X(id), r = rut, i = r?.l.indexOf(id), mic = !e.tipo || e.tipo === 'sosten' || e.tipo === 'mia', f = foco(e), arm = e.aud || e.armo || e.mix?.some(x => BY[x].armo);
  if (e.tipo === 'anim') return idea(e.an, id); callar(); med = null; const vista = !e.dibu && !['quiz', 'oir', 'melo'].includes(e.tipo) && e.tipo !== 'mia' && e.tipo !== 'afina' && !e.mix, paso = r?.pasos?.[i], aid = e.dibu || e.an, AN = (e.dibu || ['afina', 'melo', 'oir', 'quiz', 'mia'].includes(e.tipo)) && Anima.ID[aid];
  const cuerpo = e.mix ? `<p style="font-size:18px;margin-top:8px">${{ alt: 'Los ejercicios se turnan. En una de cada dos vueltas no ves tu línea: escuchate.', tras: 'Vienen en orden sorpresa y con otras vocales. Ves tu línea recién al terminar cada vuelta.', no: 'Orden sorpresa y sin línea. Al final te ponés nota vos y después ves el puntaje.' }[e.ver]}</p><ul class="list" style="margin:14px 0">${e.mix.map(x => `<li class="item">${mini(BY[x])}<span><b>${BY[x].n}</b><small>${BY[x].como[1]}</small></span></li>`).join('')}</ul><p class="msg">Si hoy te sale peor que por separado, está bien: mezclar cuesta más en el momento y ayuda a que quede.</p>`
    : `<p style="font-size:18px;margin-top:8px">${e.para}</p><ol class="steps">${e.como.map(x => `<li>${x}</li>`).join('')}</ol><p class="msg">${e.ojo}</p>`;
  abre(`${barra(r ? `Paso ${i + 1} de ${r.l.length}` : CATS[e.cat] || 'Mezcla', '')}<div class="fbody">${vista ? '<canvas id="demo" class="pic" role="img" aria-label="Ejemplo animado del ejercicio"></canvas><button class="btn alt wide" data-a="demo" style="margin:-8px 0 20px">Ver y oír el ejemplo</button>' : AN ? `<canvas id="ani" class="ani" role="img" aria-label="${AN.n}"></canvas><div class="chips cen" style="margin:12px 0 20px" role="group" aria-label="Oír y ver">${AN.op.map(([v, n], j) => `<button data-a="ao" data-v="${v}" aria-pressed="${!j}">${n}</button>`).join('')}</div>` : `<svg class="pic" viewBox="0 0 320 120" aria-hidden="true">${notas(e, 320, 120, 20)}</svg>`}<h1>${e.n}</h1>${paso ? `<p class="foco"><span class="lab">${paso[0]}</span>${paso[3]}</p>` : f ? `<p class="foco"><span class="lab">${f.lab || 'Hoy'}</span>${e.tipo === 'mia' && f.can ? f.can : f.foco}</p>` : ''}${e.prueba ? '<p>La misma prueba del primer día y del último, para ver cuánto cambiaste.</p>' : ''}${cuerpo}${arm ? `<p class="msg"><i class="pt" style="margin:0 8px 0 0"></i>Necesitás audífonos: ${e.aud ? 'la nota fija suena mientras cantás' : 'las otras voces suenan mientras cantás'}.</p>` : !e.tipo && S.guia === 'eco' ? `<p class="soft small">${e.pide ? 'Cantá cuando diga «Tu turno».' : 'Escuchá el ejemplo en silencio y cantá cuando diga «Tu turno».'}</p>` : ''}<p id="err" class="msg" hidden></p></div>
   <div class="ffoot"><button class="btn wide" data-a="va" data-v="${id}">${e.tipo === 'mia' ? 'Preparar la canción' : `${arm ? 'Tengo audífonos' : 'Empezar'}, ${minT(dura(e))}`}</button><div class="row" style="justify-content:center">${mic ? `<button class="link" data-a="sinmic" data-v="${id}">${arm ? 'Sin audífonos, sin puntaje' : 'Sin micrófono'}</button>` : ''}${r ? `<button class="link" data-a="salta" data-v="${id}">Saltar</button>` : ''}</div></div>`);
  if (vista) demo(e); if (AN) { const v = vive($('#ani'), aid); acc = { ao: (o, b) => { b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); v.toca(o); } }; cierra = () => { v.fin(); callar(); acc = {}; }; }
}
// ejemplo animado: una boca y las notas, con sonido
function demo(e) {
  const cv = $('#demo'), q = devicePixelRatio || 1, W = cv.clientWidth, H = Math.round(W * .46), c = cv.getContext('2d'); cv.width = W * q; cv.height = H * q; cv.style.height = H + 'px'; c.scale(q, q); let raf, P, r, t0 = 0, b = 1, L = [], LO = [], T = 1;
  const aire = e.tipo === 'aire' || (e.tipo === 'sosten' && !e.nota), F = aire ? e.fases || e.series?.[1] || [['in', 3], ['s', 9]] : null;
  const silaba = i => { const x = e.voz || e.frases?.[0].l || e.syl; return x === 'nota' ? nom(r + P[i].a) : Array.isArray(x) ? x[Math.min(i, x.length - 1)] : x; };
  function arma() { r = e.nota ? notaF(e, 0) : claves(e)[0]; P = patron(e.dib || (e.frases ? e.frases[0].pat : e.gen ? inventa(e) : e.pat)); b = 60 / (e.bpm || 84); let x = hueco(e, -1) * b; L = P.map((n, i) => { const k = { t: x, d: n.d * b, a: r + n.a, b: r + n.b, s: silaba(i), r: 'rf'.includes(e.ras?.[i] ?? '.') }; x += k.d + hueco(e, i) * b; return k; }); T = x; LO = (e.armo || []).flatMap(o => { let z = 0; return patron(o).map(n => { const k = { t: z, d: n.d * b, a: r + n.a, b: r + n.b }; z += k.d; return k; }); }); }
  function pinta(t) {
    c.clearRect(0, 0, W, H);
    if (aire) { let x = Math.max(0, t), u = 0, tx = ''; for (const [k, d] of F) { if (x < d) { u = k === 'in' ? Math.sin(x / d * Math.PI / 2) : k === 'hold' ? 1 : k === 'pulse' ? 1 - (Math.floor(x) + Math.min(1, x % 1 * 4)) / d : 1 - x / d; tx = { in: 'Inhalá', hold: 'Sostené', out: 'Soltá', s: 'Ssss', pulse: 'S, s, s' }[k]; break; } x -= d; } const A = { ...Anima.ID.aire, fase: () => clamp(u, 0, 1) }, z = H / Anima.GY; Anima.puntos(c, (W - z * Anima.GX) / 2, 0, z, A.f('ok', 0)); c.fillStyle = '#fff'; c.font = '700 16px Space Mono,monospace'; c.textBaseline = 'top'; c.textAlign = 'left'; c.fillText(tx, 14, 12); return; }
    const i = L.findIndex(n => t >= n.t && t < n.t + n.d), n = L[i], v = Voz.lee((n || L[0]).s, 'a'); let vo = v.v; if (n && v.sigue) for (let j = i; j >= 0; j--) { const w = Voz.lee(L[j].s, ''); if (w.v) { vo = w.v; break; } }
    const tubo = TUBO.includes(e.id), ng = (n || L[0]).s === 'ng', [ab, an] = tubo ? [.1, .1] : ng ? [.35, .6] : v.tr === 'zumba' ? [.1, .7] : Anima.VOC[vo] || Anima.VOC.a, cons = n && (v.nasal || v.golpe) ? clamp((t - n.t) / .13, 0, 1) : 1, sing = !!n, z = W * .4 / 24, y0 = (H - z * 20) / 2, bo = Anima.boca(11.5, 9.5, .92, (sing ? ab * cons * (e.dina ? .4 + .8 * Math.sin(Math.PI * (t - n.t) / n.d) : 1) : ab * .35), an, 0, sing && v.tr === 'trino' ? Math.sin(t * 90) : 0);
    Anima.puntos(c, 6, y0, z, (x, y) => tubo && x > 13 && Math.abs(y - 9.5) < .7 ? 2.6 : bo(x, y) || .45, 24, 20);
    const x0 = W * .46, x1 = W - 16, todas = [...L, ...LO], lo = Math.min(...todas.map(k => Math.min(k.a, k.b))), hi = Math.max(...todas.map(k => Math.max(k.a, k.b))), al = clamp(H / Math.max(9, hi - lo + 3) * .8, 6, 15), X1 = q => x0 + al / 2 + q / T * (x1 - x0 - al), Y = m => hi === lo ? H / 2 : H - 26 - (m - lo) / (hi - lo) * (H - 58), oculta = e.ciego && t < T; c.lineCap = 'round';
    for (const [K, f] of [[LO, '#6a2a24'], [L, '#fff']]) for (const k of K) { const act = t >= k.t && t < k.t + k.d; c.strokeStyle = K === L ? act ? '#fff' : t >= k.t + k.d ? '#a9a9ad' : '#77777c' : f; if (e.dina && K === L) { c.fillStyle = c.strokeStyle; const a = X1(k.t), d = X1(k.t + k.d), y = Y(k.a); c.beginPath(); c.moveTo(a, y); c.quadraticCurveTo((a + d) / 2, y - al * 2.4, d, y); c.quadraticCurveTo((a + d) / 2, y + al * 2.4, a, y); c.fill(); continue; } c.lineWidth = K === L ? al : al * .6; const a = X1(k.t), d = Math.max(a + .1, X1(k.t + k.d * (e.corta ? .5 : 1)) - al - 2); if (k.r) { c.lineWidth = al * .6; c.setLineDash([.1, al * .85]); } c.beginPath(); c.moveTo(a, Y(k.a)); c.lineTo(d, Y(k.b)); c.stroke(); c.setLineDash([]); }
    if (n) { const u = (t - n.t) / n.d, on = e.vib && i === L.length - 1 && t - n.t > .5 ? .5 * Math.sin(t * Math.PI * 11) : 0; c.fillStyle = '#ff3b27'; c.beginPath(); c.arc(X1(t), Y(n.a + (n.b - n.a) * u + on), al * .62 + 2, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '700 18px Space Mono,monospace'; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText(v.sigue ? '' : n.s, 6 + z * 12, 4); }
  }
  if (!aire) arma(); pinta(-1); document.fonts?.ready.then(() => { if (!raf && $('#demo') === cv) pinta(-1); });
  const para = () => { cancelAnimationFrame(raf); raf = 0; callar(); const x = full.querySelector('[data-a=demo]'); if (x) x.textContent = 'Ver y oír el ejemplo'; pinta(-1); };
  acc = { demo: (_, bt) => { if (raf) return para(); audio(); if (!stream) sesion('playback'); callar(); if (!aire) arma(); t0 = ctx.currentTime + .25; bt.textContent = 'Parar';
    if (aire) { let x = t0; T = 0; for (const [k, d] of F) { T += d; if (k === 'pulse') for (let j = 0; j < d; j++) voces.push(...Voz.aire(ctx, master, x + j, .3, 0, .1)); else if (k !== 'hold') voces.push(...Voz.aire(ctx, master, x, d, k === 'in')); x += d; } } else { enGrupos(e, L.map(n => ({ ...n, t: n.t + t0 }))).forEach(G => ejemplo(e, G, LO.length ? .32 : .3)); if (e.bat) bate(e.bat, t0, T / b, b); LO.forEach(n => tono(n.a, n.t + t0, n.d * .95, .13)); }
    (function paso() { raf = requestAnimationFrame(paso); const t = ctx.currentTime - t0; pinta(t); if (t > T + .2) para(); })(); } };
  cierra = () => { cancelAnimationFrame(raf); callar(); acc = {}; };
}
// ideas animadas
const base0 = () => clamp(rango().lo + 2, 43, 62);
const mini2 = cv => { const c = cv.getContext('2d'), k = cv.dataset.an, A = Anima.ID[k]; Anima.cuadro(c, cv.width, k, A.op.at(A.g || ['aire', 'cuerdas'].includes(k) ? 0 : -1)[0], A.dur * .42); };
function vive(cv, id, alCambio) { // hace andar una animación en un canvas; devuelve controles
  const A = Anima.ID[id], q = devicePixelRatio || 1, c = cv.getContext('2d'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches; let W = 0, o = A.op[0][0], t0 = performance.now(), raf, una = false, ult = 0;
  const med1 = () => { W = cv.clientWidth; const H = W * Anima.GY / Anima.GX; cv.width = W * q; cv.height = H * q; cv.style.height = H + 'px'; c.setTransform(q, 0, 0, q, 0, 0); Anima.cuadro(c, W, id, o, A.dur * .4); }; med1(); alCambio?.(A.tx(o, 0));
  (function paso() { raf = requestAnimationFrame(paso); if (!cv.isConnected) return cancelAnimationFrame(raf); const n = performance.now(); if (n - ult < 30) return; ult = n; let t = (n - t0) / 1000; if (quieto && !una) return; if (t > A.dur) { if (quieto) { una = false; return; } t %= A.dur; } if (t < 0) t = 0; Anima.cuadro(c, W, id, o, t); alCambio?.(A.tx(o, t)); })();
  return { fin: () => cancelAnimationFrame(raf), toca: v => { o = v; audio(); if (!stream) sesion('playback'); callar(); const i = ctx.currentTime + .12, r = base0(); t0 = performance.now() + 120; una = true;
    A.son({ canta: (L, s, op = {}) => { let x = i + (op.en || 0); voces.push(...Voz.frase(ctx, master, L.map(([n, d, b]) => { const k = { t: x, d, a: r + n, b: r + (b ?? n), s }; x += d; return k; }), { vol: .3, ...op })); }, tono: (n, d, e = 0) => tono(r + n, i + e, d, .2), aire: (t, d, s) => voces.push(...Voz.aire(ctx, master, i + t, d, s, .07)), golpe: (k, t, v = .4) => { const N = Sonido.golpe(ctx, master, k, i + t, v); if (N) voces.push(...N); } }, v); } };
}
function idea(k, paso) {
  const A = Anima.ID[k], f = paso && foco(), nx = paso && rut?.l.find(i => i !== paso && !rut.f.includes(i));
  abre(`${barra(f ? f.dia ? 'La idea de hoy' : 'La idea de la semana' : 'Animación')}<div class="fbody">${f ? `<div class="lab" style="margin-bottom:10px">${f.t}</div>` : ''}<canvas id="ani" class="ani" role="img" aria-label="${A.n}"></canvas><p class="est" id="at" role="status"></p><div class="chips cen" role="group" aria-label="Escuchar y ver">${A.op.map(([v, n], i) => `<button data-a="ao" data-v="${v}" aria-pressed="${!i}">${n}</button>`).join('')}</div><h1 style="margin-top:22px">${A.n}</h1><p style="font-size:18px;margin-top:10px">${A.p}</p>${f ? `<p class="foco"><span class="lab">${f.dia ? 'Hoy' : 'Esta semana'}</span>${f.foco}</p>` : ''}<p class="small soft">${A.mudo ? 'Tocá una opción para verla.' : 'Tocá una opción para oírla.'} Es un dibujo simplificado, no una imagen médica.</p></div>
  <div class="ffoot">${paso ? `<button class="btn wide" data-a="ideaok" data-v="${paso}">${nx ? `Sigue: ${X(nx).n}` : 'Listo'}</button>` : '<button class="btn wide" data-a="sale">Listo</button>'}</div>`);
  const v = vive($('#ani'), k, x => { const p = $('#at'); if (p && p.textContent !== x) p.textContent = x; });
  acc = { ao: (o, b) => { b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); v.toca(o); } }; cierra = () => { v.fin(); callar(); acc = {}; };
}
let ocupado = false;
async function va(id, mic = true) {
  if (ocupado) return; const e = X(id), den = !full.hidden; audio(); if (['quiz', 'oir', 'aire', 'pasos'].includes(e.tipo)) { sesion('playback'); mic = false; }
  if (e.bat || e.mix?.some(i => BY[i].bat)) await Promise.race([Sonido.carga(ctx, ['bateria']), new Promise(r => setTimeout(r, 2500))]);
  if (['quiz', 'oir', 'melo'].includes(e.tipo) && Timbre.falta().length) { ocupado = true; const p = $('#err'); if (p) { p.textContent = 'Cargando los instrumentos…'; p.hidden = false; } await Promise.race([Sonido.carga(ctx, Timbre.falta()), new Promise(r => setTimeout(r, 6000))]); if (p) p.hidden = true; ocupado = false; if (den ? full.hidden : tab !== 'oir' && tab !== 'libre') return; }
  if (e.tipo === 'mia') return mia(e, mic);
  if (mic) {
    ocupado = true; try { await micOn(); } catch (x) { const p = $('#err'); if (p) { p.textContent = micErr(x) + ((e.tipo && !e.nota) ? '' : ' También podés practicar sin micrófono.'); p.hidden = false; p.scrollIntoView({ block: 'center' }); } return; } finally { ocupado = false; }
    if (den ? full.hidden : tab !== 'cal') return micOff();
  } else micOff();
  despierta(true); const f = { aire: respira, pasos, sosten, quiz: ES.corre, oir: ES.corre, melo: ES.melo, afina }[e.tipo]; f ? f(e, mic) : canta(e, mic, med);
}
const lee1 = (e, v) => v == null ? '–' : e.ram ? `${Math.round(v)} por minuto` : e.tipo === 'sosten' ? `${(+v).toFixed(1)} s` : Math.round(v);
function fin(e, s, t, html, o = {}) { // s: 0-100 o null. o.partes: puntaje por ejercicio de una mezcla. o.v: marca en segundos
  const id = e.base || e.id, P0 = o.partes || (t >= 10 ? [{ e: id, s }] : []); const prev = S.hist.filter(h => h.e === id && h.s != null).slice(-5).map(h => h.s);
  for (const p of P0) { S.hist.push({ d: dia(), e: p.e, s: p.s, t: Math.round(t / P0.length) }); if (S.hist.length > 4000) S.hist.shift(); }
  const r = S.hoy, R = rut; if (!R?.tri && r && r.d === dia() && r.l.includes(e.id) && !r.f.includes(e.id)) r.f.push(e.id);
  const enProg = R && R !== r, rama = enProg && RAMAS.find(p => p.id === R.id), k0 = rama && R.ks[R.nv], nv = rama && R.nv; let extra = '', av = null;
  if (enProg && !R.f.includes(e.id)) { R.f.push(e.id); R.h++; }
  if (rama && e.prueba) { const v = o.v ?? s, z = R.pr[nv][k0 ? 'b' : 'a']; if (v != null) z[id] = v; const a = R.pr[nv].a[id]; if (k0 && a != null && v != null) extra = `<p class="foco"><span class="lab">Día 1 y hoy</span>${lee1(e, a)} → ${lee1(e, v)}</p>`; }
  const ult = R && R.f.length >= R.l.length, sig = R && R.l.find(i => !R.f.includes(i)); cerrarRut(); if (ult && rama) av = avanza(R); if (R?.tri) Tres.cierra(R); save(); callar(); micOff(); despierta(false); if (S.fx && ctx) [60, 64, 67, 72].forEach((m, i) => tono(m, ctx.currentTime + .08 + i * .11, 1.6, .13 - i * .01, undefined, 'arpa'));
  const cierre = !ult ? '' : R.pasos ? `<h2>${R.id === 'enf' ? 'Voz en reposo' : R.id === 'cue' ? 'Cuerpo listo' : 'Voz lista'}</h2><p>¿Cómo la sentís ahora?</p><div class="chips" id="qq">${['Mejor', 'Igual', 'Peor'].map(x => `<button data-a="quedo" data-v="${x}" aria-pressed="false">${x}</button>`).join('')}</div><p id="qr" role="status"></p>` : R.afi ? '<h2>Terminaste los cuatro</h2><p>Repetilos otro día: volver después de un descanso ayuda más que insistir hoy.</p>' : R.tri ? Tres.fin(R) : !rama ? `<h2>Terminaste ${Tres.sigue() ? 'la primera rutina' : 'las tres rutinas'}</h2><p>Quedate con la idea: ${ideaHoy().foco.toLowerCase().replace(/^que /, 'que ')}</p><p><b>Más tarde:</b> ${ideaHoy().hueco}</p>${Tres.sigue() ? '<p>Si querés seguir, hay otra esperándote en Hoy. Mejor después de un descanso.</p>' : ''}` : !av ? '<h2>Este día queda pendiente</h2><p>Hiciste menos de la mitad de los ejercicios. Mañana lo repetimos.</p>' : R.ks[nv] >= DIAS ? resumen(rama, R, nv) : `<h2>Terminaste el día ${k0 + 1} de ${DIAS}</h2><p>${k0 === 0 && facil(rama, R, nv) ? `Las pruebas te salieron muy bien. Si te resultó fácil, probá directo el nivel ${NIVELES[nv + 1].toLowerCase()}.` : R.ks[nv] % 5 ? 'Tomá agua y dejá descansar la voz un rato.' : `Cerraste la semana. La próxima es «${SEMANAS[R.ks[nv] / 5][0].toLowerCase()}»: ${SEMANAS[R.ks[nv] / 5][1].toLowerCase()}`}</p>`;
  abre(`${barra(e.n)}<div class="fbody">${s == null ? '' : `<div class="score">${s}</div><p style="font-size:20px;font-weight:600;margin-top:10px">${o.ti ? o.ti : s >= 85 ? 'Muy afinado' : s >= 65 ? 'Buen trabajo' : s >= 40 ? 'Vas tomando forma' : 'Con calma, esto se entrena'}${prev.length ? `. Tu promedio era ${Math.round(avg(prev))}.` : '.'}</p>`}${extra}${html}${cierre}</div>
   <div class="ffoot">${sig ? `<button class="btn wide" data-a="sig" data-v="${sig}">Sigue: ${X(sig).n}</button>` : av && R.ks[nv] >= DIAS ? `<button class="btn wide" data-a="pver" data-v="${rama.id}|${Math.min(2, nv + 1)}">${nv < 2 ? `Ver el nivel ${NIVELES[nv + 1].toLowerCase()}` : 'Volver al programa'}</button>` : '<button class="btn wide" data-a="sale">Listo</button>'}<button class="link" style="justify-self:center" data-a="${med ? 'calva' : 'ver2'}" data-v="${med ? '' : e.id}">Repetir</button></div>`, 'redf');
}
const facil = (p, R, nv) => nv < 2 && !p.fija && p.niv[nv].test.split(' ').every(i => R.pr[nv].a[i] >= 85);
function resumen(p, R, nv) { // primer día contra último
  const L = p.niv[nv].test.split(' ').map(i => ({ e: BY[i], a: R.pr[nv].a[i], b: R.pr[nv].b[i] })), sube = L.filter(x => x.a != null && x.b > x.a).length;
  return `<h2>Completaste el nivel ${NIVELES[nv].toLowerCase()}</h2>${L.map(x => `<div class="comp"><b>${x.e.n}</b><span>Día 1<i>${lee1(x.e, x.a)}</i></span><span>Hoy<i>${lee1(x.e, x.b)}</i></span></div>`).join('')}<p>${sube === L.length ? 'Mejoraste respecto del primer día.' : sube ? `Mejoraste en ${sube} de ${L.length} pruebas.` : 'El número no subió. Puede ser el día o el cansancio, así que no lo tomes como definitivo.'} ${nv < 2 ? 'Si cantás la meta del nivel con comodidad, pasá al siguiente. Si no, repetí las semanas 3 y 4.' : 'Mantené la rama con dos o tres días por semana.'}</p>`;
}
const practicado = (d, i) => S.hist.some(h => h.d === d && h.e === i);
function cerrarRut() { const r = S.hoy; if (r && !r.c && r.f.length >= r.l.length) { r.c = true; if (r.l.filter(i => i.startsWith('an|') || (X(i).mix || [X(i).base || i]).some(j => practicado(r.d, j))).length >= r.l.length / 2) S.rutinas.push({ d: r.d, et: S.etapa }); } }

function avanza(R) { // saltarse casi todo no cuenta como día
  const ok = R.h >= R.l.filter(i => !i.startsWith('an|')).length / 2; if (ok) { R.ks[R.nv]++; R.u = dia(); } R.l = []; R.f = []; R.h = 0; return ok;
}
const nuevoProg = id => ({ id, nv: 0, ks: [0, 0, 0], l: [], f: [], h: 0, pr: { 0: { a: {}, b: {} }, 1: { a: {}, b: {} }, 2: { a: {}, b: {} } }, u: null });
const ficha = f => `<div class="fu"><b>${f.c}</b><small>${f.t}</small><p>${f.r}</p><p class="soft"><b>Límite:</b> ${f.l}</p><a href="${f.u}" target="_blank" rel="noopener">Abrir el trabajo original</a></div>`;
function pver(v) {
  const [id, m] = v.split('|'), p = RAMAS.find(x => x.id === id), q = S.prog[id] || nuevoProg(id), nv = m == null ? q.nv : +m, N = p.niv[nv], k = q.ks[nv], w = Math.min(3, Math.floor(k / 5)), hecho = k >= DIAS, curso = q.nv === nv && q.f.length, min = planDia(p, nv, Math.min(k, DIAS - 1)).reduce((s, i) => s + dura(X(i)) + 15, 0);
  abre(`${barra('Programa')}<div class="fbody">${arte(id)}<div class="lab" style="margin-top:22px">${p.n[0]}</div><h1 class="tit">${p.n[1]}</h1>
  <div class="chips tres3" role="group" aria-label="Nivel">${NIVELES.map((n, i) => `<button data-a="pver" data-v="${id}|${i}" aria-pressed="${i === nv}">${n}</button>`).join('')}</div>
  <h2 style="margin-top:22px">${N.t}</h2><p>${N.si}</p><p class="foco"><span class="lab">Meta</span>${N.logro}</p>${seg(k, DIAS)}<p class="soft" style="margin-top:8px">${hecho ? 'Nivel completo.' : `Día ${k + 1} de ${DIAS}. Cuatro semanas de cinco días.`}</p>${p.antes ? `<h2>Antes conviene</h2><ul class="list pre">${p.antes.map(([a, b]) => { const r = RAMAS.find(x => x.id === a), ok = (S.prog[a]?.ks[b] || 0) >= DIAS; return `<li><button class="item" data-a="pver" data-v="${a}|${b}"><span><b>${r.n.join(' ')}</b><small>Nivel ${NIVELES[b].toLowerCase()}. ${ok ? '<span class="ok">Hecho</span>' : 'Todavía no'}</small></span>${ic('sig')}</button></li>`; }).join('')}</ul>` : ''}${p.guia ? `<button class="btn alt wide" data-a="guiap" data-v="${v}" style="margin:18px 0 4px">${p.guia.b}</button>` : ''}${p.av ? `<p class="msg">${p.av}</p>` : ''}
  <h2>Las cuatro semanas</h2>${N.sem.map((x, i) => `<details class="card sem ${i < w || hecho ? 'si' : i === w ? 'hoy' : ''}" ${i === w ? 'open' : ''}><summary><span><small>Semana ${i + 1}${p.fija ? '' : ': ' + SEMANAS[i][0].toLowerCase()}</small>${x.t}</span></summary><div><p>${x.foco}</p>${p.fija ? '' : `<p class="soft">${SEMANAS[i][1]}</p>`}<ul class="chips ejs">${[...new Set([x.nu, x.mz.replace(/,/g, ' '), x.ap].join(' ').split(' ').filter(Boolean))].map(j => `<li>${BY[j].n}</li>`).join('')}</ul></div></details>`).join('')}
  <h2>Por qué este orden</h2><p>${p.pq}</p><canvas id="ani" class="ani" role="img" aria-label="${Anima.ID[N.sem[w].an].n}"></canvas><div class="row" style="margin:12px 0 4px"><button class="btn alt" data-a="idea" data-v="${N.sem[w].an}">Ver y oír: ${Anima.ID[N.sem[w].an].n.toLowerCase()}</button></div>
  <h2>Fuentes</h2>${p.fu.map(f => `<details class="card"><summary>${FUENTES[f].c}</summary><div>${ficha(FUENTES[f])}</div></details>`).join('')}<p class="small soft">Los ejercicios vienen de esos trabajos y de la costumbre de los maestros. El armado por semanas y los puntajes son de la app: ningún profesional los revisó todavía.</p></div>
  <div class="ffoot">${q.u === dia() && !curso ? '<p class="small soft" style="margin:0;text-align:center">Hoy ya hiciste tu día. Con uno alcanza: la voz también mejora descansando.</p>' : ''}<button class="btn wide" data-a="pva" data-v="${id}|${nv}">${hecho ? 'Repetir semanas 3 y 4' : curso ? `Continuar día ${k + 1}` : `Empezar día ${k + 1}, ${minT(min)}`}</button></div>`);
  const a = vive($('#ani'), N.sem[w].an); cierra = () => { a.fin(); acc = {}; };
}
function guiap(v) { // guía de lectura de un programa: qué se sabe, de dónde sale y con qué se practica
  const p = RAMAS.find(x => x.id === v.split('|')[0]), G = p.guia;
  abre(`${barra('Guía')}<div class="fbody"><h1>${G.t}</h1><p style="font-size:18px;margin-top:12px">${G.p}</p>${G.l.map((x, i) => `<details class="card" ${i ? '' : 'open'}><summary>${x.t}</summary><div><p><b>Qué se sabe.</b> ${x.s}</p><p><b>Cómo llevarlo a tu voz.</b> ${x.c}</p>${x.e ? `<ul class="chips ejs">${x.e.split(' ').map(j => `<li>${BY[j].n}</li>`).join('')}</ul>` : ''}<p class="small soft">${x.f ? 'Fuente: ' + x.f.split(' ').map(f => `<a href="${FUENTES[f].u}" target="_blank" rel="noopener">${FUENTES[f].c}</a>`).join(', ') + '.' : 'Esto es criterio de la app, no una fuente.'}</p></div></details>`).join('')}
  <h2>Por qué canción empezar</h2><p>Las más lentas y con frases cortas van primero. El orden es criterio de la app. Bajales el tono si te quedan altas.</p><ol class="steps">${G.c.map(x => `<li><b>${x[0]}.</b> ${x[1]}</li>`).join('')}</ol><p class="msg">${G.n}</p></div><div class="ffoot"><button class="btn wide" data-a="pver" data-v="${v}">Volver al programa</button></div>`);
}
function pva(v, listo) {
  const [id, m] = v.split('|'), nv = +m, p = RAMAS.find(x => x.id === id);
  if (p.tarde && listo !== true) { // antes de pedirle fuerza a la voz, preguntar cómo está
    abre(`${barra('Antes de empezar')}<div class="fbody"><h1>¿Cómo está tu voz ahora?</h1><p style="font-size:18px;margin-top:12px">Hablá un poco y tragá. Contestá por lo que sentís, no por las ganas.</p><div class="opts" style="grid-template-columns:1fr;margin-top:20px"><button data-a="gok">Bien</button><button data-a="gno">Cansada o ronca</button><button data-a="gno">Me duele o me pica</button></div><div id="gm" role="status" style="margin-top:18px"></div></div>`);
    acc = { gok: () => { acc = {}; pva(v, true); }, gno: () => { $('#gm').innerHTML = '<p class="msg">Hoy dejalo. Tu día queda esperando y no se pierde nada. Si te duele, lo mejor es silencio y agua; si está cansada, podés aflojarla suave.</p><button class="btn alt wide" data-a="calen" data-v="can">Voz cansada, 5 min</button>'; $('#gm').scrollIntoView({ block: 'end' }); } }; cierra = () => { acc = {}; }; return;
  }
  const q = S.prog[id] ||= nuevoProg(id);
  if (q.nv !== nv) { q.nv = nv; q.l = []; } if (q.ks[nv] >= DIAS) q.ks[nv] = 10; if (!q.l.length) { q.l = planDia(p, nv, q.ks[nv]); q.f = []; q.h = 0; } rut = q; save(); ver(q.l.find(i => !q.f.includes(i)));
}
function bases(k) {
  const B = BASES[k]; rut = null; if (tab === 'libre') libreOff(); abre(`${barra('Por qué funciona')}<div class="fbody"><h1>${B.t}</h1><ol class="steps">${B.p.map(x => `<li>${x}</li>`).join('')}</ol><h2>Fuentes</h2>${B.fu.map(f => `<details class="card"><summary>${FUENTES[f].c}</summary><div>${ficha(FUENTES[f])}</div></details>`).join('')}<p class="small soft">El orden, los tiempos y los puntajes son de la app. Ningún profesional los revisó todavía.</p></div><div class="ffoot"><button class="btn wide" data-a="sale">Listo</button></div>`);
}
function calen(id) { const C = CALENT.find(c => c.id === id); rut = { id, l: C.l.map(x => `co|${x[1]}|${x[2]}`), f: [], h: 0, pasos: C.l }; const T = rut;
  abre(`${barra('Calentamiento')}<div class="fbody"><span class="lab">${C.cu}</span><h1>${C.n}</h1><p style="font-size:18px;margin-top:10px">${C.p}</p><ul class="list" style="margin-top:14px">${C.l.map((x, i) => `<li class="item">${mini(BY[x[1]])}<span><b>${BY[x[1]].n}</b><small>${x[0]}. ${x[3]}</small></span></li>`).join('')}</ul></div><div class="ffoot"><button class="btn wide" data-a="calya">Empezar</button></div>`);
  acc = { calya: () => { rut = T; ver(T.l[0]); } }; cierra = () => { acc = {}; }; }
function fuentes() {
  abre(`${barra('Fuentes')}<div class="fbody"><h1>En qué se basan los programas</h1><p style="margin-top:12px">Leí estos trabajos, o su resumen cuando el texto completo no es libre. De ahí salen cuatro decisiones:</p><ol class="steps"><li><b>Primero repetir, después mezclar.</b> La semana 1 va por ejercicio. Desde la 2 se alternan.</li><li><b>La pantalla se retira de a poco.</b> Ver tu línea ayuda al principio. Si está siempre, cuesta aprender a oírse.</li><li><b>Consignas sobre el sonido, no sobre los músculos.</b> Por eso cada semana tiene una imagen simple.</li><li><b>Prueba igual el primer día y el último.</b> Así comparás con vos, no con otros.</li></ol><p class="msg">Lo que nadie probó: este armado exacto de semanas, los puntajes ni la app completa. Un maestro que te escuche en persona ve cosas que un teléfono no puede.</p>${Object.values(FUENTES).map(f => `<details class="card"><summary>${f.c}</summary><div>${ficha(f)}</div></details>`).join('')}</div><div class="ffoot"><button class="btn wide" data-a="sale">Listo</button></div>`);
}
function tema(i) { const [n, l] = TEMAS[i]; abre(`${barra('Tema')}<div class="fbody"><h1>${n}</h1><ul class="list" style="margin-top:10px">${l.split(' ').map(x => fila(BY[x])).join('')}</ul></div>`); }

// ================= motor de canto: rollo de notas + voz en vivo
function claves(e) { // tónicas que caben en tu rango, subiendo de a semitono
  const g = rango(), P = e.frases ? e.frases.flatMap(f => patron(f.pat)) : e.pide ? [{ a: 0, b: 12 }] : e.gen ? [{ a: 0, b: 9 }] : patron(e.pat), mn = Math.min(...P.map(n => Math.min(n.a, n.b))), mx = Math.max(...P.map(n => Math.max(n.a, n.b)));
  let lo = g.lo + 1 - mn, hi = g.hi - 1 - mx; if (hi < lo) lo = hi = Math.round((g.lo + g.hi - mn - mx) / 2);
  const N = e.frases ? e.frases.length : e.reps, x = lo + Math.round((hi - lo) * (e.zona ?? .3));
  if (e.frases) return Array(N).fill(x);
  if (e.baja) return Array.from({ length: N }, (_, i) => Math.max(lo, x + 3 - i));
  const up = Math.min(hi - x, Math.ceil(N * .6)); return Array.from({ length: N }, (_, i) => x + (i <= up ? i : Math.max(0, 2 * up - i)));
}
const SALTOS = [[2, 'tono arriba'], [4, 'tercera arriba'], [5, 'cuarta arriba'], [7, 'quinta arriba'], [12, 'octava arriba']];
function inventa(e) { // melodías al azar dentro de una escala
  const n = e.gen; if (e.pide) { const [x, tx] = rnd(SALTOS), p = [[0, 2], [x, 2]]; p.tx = tx; return p; }
  const E = e.esc || [0, 2, 4, 5, 7, 9]; let i = Math.floor(Math.random() * 3), o = [E[i]]; while (o.length < n) { i = clamp(i + rnd(n > 3 ? [-2, -1, 1, 2, 3] : [-1, 1, 1, 2]), 0, 5); if (E[i] !== o.at(-1)) o.push(E[i]); } return o.map((x, j) => j === n - 1 ? [x, 2] : x);
}
// otras vocales para las semanas de mezcla
const OTRAS = { a: ['a', 'o', 'e'], ma: ['ma', 'mi', 'mo'], mi: ['mi', 'ma', 'mu'], no: ['no', 'na', 'ni'], la: ['la', 'lo', 'li'], nu: ['nu', 'no', 'na'], gu: ['gu', 'go', 'ga'], nei: ['nei', 'ne', 'na'], o: ['o', 'a', 'u'], mo: ['mo', 'ma', 'mu'], u: ['u', 'o', 'a'] };
function turnos(e) { // orden de la mezcla: por turnos, o al azar sin repetir dos veces seguidas
  const n = e.mix.length, o = []; for (let v = 0; v < vueltas(e); v++) { let q = e.mix.map((_, i) => i); if (e.orden === 'azar') do q.sort(() => Math.random() - .5); while (n > 1 && q[0] === o.at(-1)); o.push(...q); } return o;
}
function canta(e, mic, op) {
  const ord = e.mix && turnos(e), E = i => ord ? BY[e.mix[ord[clamp(i, 0, ord.length - 1)]]] : e, cl = ord && e.mix.map(i => claves(BY[i])), K = op?.K || (ord ? ord.map((j, i) => { const n = ord.slice(0, i).filter(x => x === j).length; return cl[j][Math.min(n * 2, cl[j].length - 1)]; }) : claves(e)), N = K.length, g = rango(), visto = new Set(), oc = i => e.ver === 'alt' ? i % 2 === 1 : !!e.ver, calla = [], ent = [], ram = !ord && e.ram;
  let vb = ram ? ram[0] : 0, limpia = 0, mudo = 0, son = 0, ev = [], tr = [], rep = 0, tx = 0, vel = 1, t = ctx.currentTime + .8, t0 = t, raf, pausa = false, txt = '', vivo = null, suave = [], ult = 0, dicho = -1, frase = '';
  const lat = () => S.lat / 1000 + (ctx.outputLatency || ctx.baseLatency || 0) + ana?.fftSize / ctx.sampleRate / 2 || 0;
  abre(`${barra(e.n, '')}<div class="turn" id="turn" role="status">Escuchá</div><canvas id="roll" role="img" aria-label="Notas por cantar y tu voz"></canvas><div class="live"><span id="pt" class="soft"></span><b id="pn">–</b><span id="pc"></span></div>
  <div class="ctl"><button data-a="grave"><span class="round">${ic('down')}</span>Más grave</button><button data-a="lento"><span class="round">${ic('menos')}</span>Más lento</button><button data-a="pausa"><span class="round play">${ic('pausa')}</span><span id="pl">Pausa</span></button><button data-a="rapido"><span class="round">${ic('mas')}</span>Más rápido</button><button data-a="agudo"><span class="round">${ic('up')}</span>Más agudo</button></div>`, 'stage');
  const cv = $('#roll'), c = cv.getContext('2d'); let W, H; const medida = () => { const q = devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0); }, ro = new ResizeObserver(medida); ro.observe(cv); medida();
  const syl = (i, p) => { const q = E(rep), v = e.ver && e.ver !== 'alt' && OTRAS[q.syl], s = q.frases?.[rep].l || (v ? v[Math.floor(rep / e.mix.length) % v.length] : q.syl); return s === 'nota' ? nom(p) : Array.isArray(s) ? s[Math.min(i, s.length - 1)] : (s || ''); };
  function agrega() { // programa la siguiente repetición: tónica, ejemplo, tu turno
    const q = E(rep), b = 60 / ((ram ? vb : op?.bpm || q.bpm) * vel), r = K[rep] + tx, pt = q.frases ? q.frases[rep].pat : q.gen ? inventa(q) : q.pat, P = patron(pt), T = largo(q, P) * b, jun = S.guia === 'junto' && !q.ciego, dem = q.pide ? false : q.frases || q.ciego || (ord ? !visto.has(q.id) : rep < (jun ? 1 : 2)); visto.add(q.id);
    const pon = (quien, x0) => { let x = x0 + hueco(q, -1) * b; const L = P.map((n, i) => { const d = n.d * b, k = { t: x, d, a: r + n.a, b: r + n.b, s: syl(i, r + n.a), r: 'rf'.includes(q.ras?.[i] ?? '.') }; ev.push({ ...k, q: quien, rep, i, f: [], g: [], h: [], w: [], v: 0, tot: 0 }); x += d; const hu = hueco(q, i) * b; if (hu && i < P.length - 1 && (q.resp || (quien === 'y' && hu > .4))) calla.push([x, x + hu - (q.resp ? 0 : .3), q.resp ? 'Tomá aire' : 'Silencio']); x += hu; return k; }); if (quien === 'd' || jun) { enGrupos(q, L).forEach(G => ejemplo(q, G, quien === 'd' ? .3 : .16)); if (quien === 'd') L.forEach((k, i) => q.resp?.includes(i) && Voz.aire(ctx, master, k.t + k.d, b * .9, 1, .03)); } for (const o of q.armo || []) { let z = x0; for (const n of patron(o)) { tono(r + n.a, z, .95 * n.d * b, quien === 'd' ? .12 : .16); ev.push({ q: 'o', rep, t: z, d: n.d * b, a: r + n.a, b: r + n.a }); z += n.d * b; } } };
    if (q.bat) { // con batería todo cae dentro del compás: cuatro tiempos de entrada, ejemplo y tu turno, sin cortar
      const D = dem && (!ram || !rep), y = t + 4 * b + (D ? T : 0); [0, q.men ? 3 : 4, 7].forEach(n => tono(r + n, t, b * 1.6, .13)); tono(r + P[0].a, t + 2 * b, b * .9, .26); bate(q.bat, t, 4 + (D ? T / b : 0), b); bate(q.bat, y, T / b, b, mic);
      if (D) pon('d', t + 4 * b); else calla.push([t + 2 * b, y - .35, ram ? `Ahora a ${Math.round(vb * vel)}` : 'Preparate']); const dl = ev.at(-1); if (D && y - dl.t - dl.d > .5) calla.push([dl.t + dl.d + .1, y - .35, 'Preparate']); pon('y', y); t = y + T + (ram ? .5 : 0); rep++; return;
    }
    if (!q.frases || !rep) { [0, 4, 7].forEach(n => tono(r + ((q.id === 'a8' || q.esc || q.men) && n === 4 ? 3 : n), t, b * 1.1, .13)); t += b * 1.5; }
    if (dem) { pon('d', t); t += T + b * .6; if (q.pausa) { calla.push([t, t + q.pausa * b, 'Imaginala en silencio']); t += q.pausa * b; } } else { if (q.pide) { calla.push([t - b, t + b * 3.4, 'Cantá: ' + pt.tx]); t += b; } tono(r + P[0].a, t, b * .9, .28); t += b * (q.pide ? 2 : 1.1); }
    const v = t + b * .4; pon('y', v); t = v + T + b + (oc(rep) && e.ver !== 'no' && mic ? 2.6 : 0); rep++;
  }
  function escalon() { // sube la velocidad si salió limpio, baja si se ensució
    const z = mic && nota(ev.filter(k => k.q === 'y' && k.rep === rep - 1)), v = Math.round(vb * vel); if (!mic || z.s >= 75) { if (mic) limpia = Math.max(limpia, v); vb = Math.min(ram[2], vb + ram[1]); } else if (z.voz >= .15 && z.s < 55) vb = Math.max(ram[0] * .75, vb - ram[1]);
  }
  function cuadro() {
    raf = requestAnimationFrame(cuadro); if (pausa || ctx.state !== 'running') return;
    const now = ctx.currentTime; while (rep < N && t < now + (ram ? .5 : 1.2)) { if (ram && rep) escalon(); agrega(); }
    if (mic && now - ult > .022) {
      ult = now; const o = oye(cerrado(E(Math.max(0, rep - 1)))), tv = now - lat(), x = ev.find(k => k.q === 'y' && tv >= k.t && tv < k.t + k.d); let m = o.midi;
      if (o.midi == null) { mudo ||= tv; son = 0; } else if (++son === 2) { if (!ent.length || (mudo && tv - mudo > .06)) ent.push(tv - .022); mudo = 0; } if (m != null) { suave.push(m); if (suave.length > 3) suave.shift(); m = median(suave); } else suave = [];
      if (x) { const u = (tv - x.t) / x.d, obj = x.a + (x.b - x.a) * u, dentro = tv - x.t > Math.min(.18, x.d * .28) && x.t + x.d - tv > Math.min(.08, x.d * .12); if (dentro) x.tot++; if (E(x.rep).aire) x.w.push([tv, m == null ? 0 : o.rms]); if (m != null) { if (dentro) { x.v++; x.f.push(m - obj); x.h.push(tv); x.g.push(o.midi - obj); } const er = m - obj, oc = Math.abs(er) > 8 ? Math.round(er / 12) * 12 : 0; m -= oc; vivo = { er: m - obj, tol: E(x.rep).tol || .5 }; } else vivo = null; if (x.r) vivo = null; } else vivo = null;
      const ocu = x && oc(x.rep); tr.push({ oc: ocu, t: tv, m, r: o.rms, ok: vivo && m != null ? Math.abs(vivo.er) <= vivo.tol * .6 : null, y: !!x && !x.r }); if (tr.length > 1500) tr.splice(0, 300);
      $('#pn').textContent = m == null || ocu ? '–' : nom(m); $('#pc').textContent = ocu ? 'Escuchate' : x?.r ? 'Corto y suave' : vivo ? Math.abs(vivo.er) <= vivo.tol * .6 ? 'Ahí es' : vivo.er < 0 ? 'Subí un poco' : 'Bajá un poco' : ''; $('#pt').textContent = x ? `Meta: ${nom(x.a)}` : '';
    }
    const cur = ev.find(k => k.q !== 'o' && now >= k.t - .35 && now < k.t + k.d), rr = cur?.q === 'y' ? cur.rep : ev.filter(k => k.q === 'y' && k.t + k.d + .1 < now).at(-1)?.rep ?? -1;
    const med1 = ev.some(k => k.q === 'y' && k.rep === rr && k.t > now); if (med1) { } else if (cur?.q !== 'y' && rr > dicho && mic && e.ver === 'no') { dicho = rr; frase = 'Seguimos'; } else if (cur?.q !== 'y' && rr > dicho && mic) { dicho = rr; const z = nota(ev.filter(k => k.q === 'y' && k.rep === rr)); frase = z.voz < .15 ? 'No te escuché' : z.s >= 80 ? 'Muy bien' : z.med < -.3 ? 'Quedaste un poco bajo' : z.med > .3 ? 'Quedaste un poco alto' : 'Seguí así'; }
    const pd = calla.find(k => now >= k[0] - .1 && now < k[1]), nt = pd ? pd[2] : cur?.q === 'y' ? oc(cur.rep) ? 'Tu turno, sin mirar' : 'Tu turno' : cur?.q === 'd' ? 'Escuchá' : frase || 'Escuchá'; if (nt !== txt) $('#turn').textContent = txt = nt; $('#sub').textContent = `${ord ? E(cur?.rep ?? rr + 1).n + ', ' : 'Vuelta '}${Math.min(N, (cur?.rep ?? rr) + 1 || 1)} de ${N}`;
    const z = rr >= 0 && cur?.q !== 'y' && oc(rr) && e.ver !== 'no' && mic && ev.filter(k => k.q === 'y' && k.rep === rr), f1 = z && z.at(-1).t + z.at(-1).d; if (z && now > f1 + .1 && now < f1 + 2.9) repaso(z, now); else dibuja(now, cur); if (rep >= N && now > t) termina();
  }
  function repaso(L, now) { // tu línea entera sobre las notas, recién al terminar la vuelta
    c.clearRect(0, 0, W, H); const a = L[0].t, z = L.at(-1).t + L.at(-1).d, X = q => 46 + (q - a) / (z - a) * (W - 62), lo = Math.min(...L.map(k => Math.min(k.a, k.b))), hi = Math.max(...L.map(k => Math.max(k.a, k.b))), sp = Math.max(9, hi - lo + 5), Y = m => H / 2 - (m - (lo + hi) / 2) * (H - 60) / sp, al = clamp((H - 60) / sp * .9, 10, 28); c.lineCap = c.lineJoin = 'round'; c.textBaseline = 'middle';
    for (const k of L) { c.strokeStyle = '#4a4a4d'; c.lineWidth = al; c.beginPath(); c.moveTo(X(k.t) + al / 2, Y(k.a)); c.lineTo(Math.max(X(k.t) + al / 2 + .1, X(k.t + k.d) - al / 2 - 2), Y(k.b)); c.stroke(); }
    c.fillStyle = '#b4b4b8'; c.font = '600 13px Space Mono,monospace'; new Set(L.map(k => k.a)).forEach(m => c.fillText(nomO(m), 5, Y(m))); c.fillText('Tu línea', 5, 14);
    let p = null; for (const q of tr) { if (q.t < a || q.t > z || q.m == null) { p = null; continue; } if (p && Math.abs(q.m - p.m) < 3) { c.strokeStyle = q.ok ? '#fff' : q.y ? '#ff3b27' : '#8c8c91'; c.lineWidth = 5; c.beginPath(); c.moveTo(X(p.t), Y(p.m)); c.lineTo(X(q.t), Y(q.m)); c.stroke(); } p = q; }
  }
  let cy = null, sp = 14;
  function dibuja(now, cur) {
    c.clearRect(0, 0, W, H); const px = 92, x0 = W * .3, X = q => x0 + (q - now) * px, ve = ev.filter(k => k.t < now + 4 && k.t + k.d > now - 1.5).sort((a, b) => (b.q === 'o') - (a.q === 'o')), R = ve.length ? ve : ev.slice(-3); if (!R.length) return;
    const lo = Math.min(...R.map(k => Math.min(k.a, k.b))), hi = Math.max(...R.map(k => Math.max(k.a, k.b))), md = (lo + hi) / 2, s2 = Math.max(12, hi - lo + 5); cy = cy == null ? md : cy + (md - cy) * .06; sp += (s2 - sp) * .06; const vis = R.filter(k => !E(k.rep).ciego || (k.q === 'y' && now >= k.t + k.d));
    const Y = m => H / 2 - (m - cy) * (H - 30) / sp, al0 = clamp((H - 30) / sp * .95, 12, 30); c.textBaseline = 'middle'; c.lineCap = 'round'; c.lineJoin = 'round';
    c.font = '600 13px Space Mono,monospace'; new Set(vis.flatMap(k => [k.a, k.b])).forEach(m => { c.strokeStyle = '#ffffff1c'; c.lineWidth = 1; c.beginPath(); c.moveTo(44, Y(m)); c.lineTo(W, Y(m)); c.stroke(); });
    for (const k of ve) {
      const e = E(k.rep); if (e.ciego && k.q === 'd') continue; if (e.ciego && k.q === 'y' && now < k.t + k.d) continue;
      const al = k.q === 'o' ? al0 * .6 : Math.min(al0, k.d * px * .85), a = X(k.t) + al / 2, z = Math.max(a + .1, X(k.t + k.d * (e.corta ? .55 : 1)) - al / 2 - 3), on = k === cur && now >= k.t; c.strokeStyle = k.q === 'o' ? '#6a2a24' : k.q === 'd' ? '#2b2b2d' : on ? '#77777c' : '#4a4a4d';
      if (e.dina && k.q === 'y') { c.fillStyle = c.strokeStyle; const m = (a + z) / 2, y = Y(k.a); c.beginPath(); c.moveTo(a, y); c.quadraticCurveTo(m, y - al * 2, z, y); c.quadraticCurveTo(m, y + al * 2, a, y); c.fill(); }
      else { c.lineWidth = k.r ? al * .6 : al; if (k.r) c.setLineDash([.1, al * .8]); c.beginPath(); c.moveTo(a, Y(k.a)); c.lineTo(z, Y(k.b)); c.stroke(); c.setLineDash([]); }
      if (k.s) { c.fillStyle = k.q === 'd' ? '#a0a0a5' : '#fff'; c.font = '700 16px Space Mono,monospace'; c.fillText(k.s, a - al / 2 + 2, Y(k.a) - al / 2 - 12); }
    }
    let p = null; for (const q of tr) { const x = X(q.t); if (x < -10 || q.oc || q.m == null || Math.abs(q.m - cy) > sp) { p = null; continue; } if (p && Math.abs(q.m - p.m) < 3) { c.strokeStyle = q.ok ? '#fff' : q.y ? '#ff3b27' : '#8c8c91'; c.lineWidth = clamp(3 + q.r * 45, 3, 12); c.beginPath(); c.moveTo(X(p.t), Y(p.m)); c.lineTo(x, Y(q.m)); c.stroke(); } p = q; }
    c.fillStyle = '#8c8c91'; for (let y = 6; y < H; y += 12) { c.beginPath(); c.arc(x0, y, 1.8, 0, 7); c.fill(); }
    c.fillStyle = '#111112'; c.fillRect(0, 0, 42, H); c.fillStyle = '#b4b4b8'; c.font = '600 13px Space Mono,monospace'; let ya = []; [...new Set(vis.flatMap(k => [k.a, k.b]))].forEach(m => { const y = Y(m); if (ya.every(q => Math.abs(q - y) > 13)) { c.fillText(nomO(m), 5, y); ya.push(y); } });
  }
  function nota(L) { // puntaje de un grupo de notas; tolera cantar una octava aparte. Lo rasposo no cuenta
    L = L.filter(k => !k.r);    const er = L.flatMap(k => k.f), oc = Math.round(median(er) / 12) * 12; let p = 0, n = 0, v = 0;
    for (const k of L) { const tol = E(k.rep).tol || .5; n += cerrado(E(k.rep)) ? Math.max(k.v, k.tot * .6) : k.tot; v += k.v; for (const f of k.f) { const a = Math.abs(f - oc); p += a <= tol * .5 ? 1 : a <= tol ? .7 : a <= tol * 1.6 ? .3 : 0; } }
    return { s: n ? Math.round(100 * Math.min(1, p / (n * .9))) : 0, med: median(er) - oc, voz: n ? v / L.reduce((s, k) => s + k.tot, 0) : 0, oc };
  }
  function termina() {
    cancelAnimationFrame(raf); const Yo = ev.filter(k => k.q === 'y'), seg = ctx.currentTime - t0; if (!mic) return fin(e, null, seg, `<h1>Hecho</h1><p style="margin-top:12px">Sin micrófono no hay puntaje, pero la práctica cuenta.</p>`);
    const z = nota(Yo); if (z.voz < .15) return fin(e, null, seg, '<h1>Casi no te escuché</h1><p style="margin-top:12px">Acercá el teléfono a unos 30 cm, cantá un poco más fuerte y revisá que nada tape el micrófono.</p>');
    const partes = ord && e.mix.map((i, j) => ({ e: i, s: nota(Yo.filter(k => ord[k.rep] === j)).s })), n0 = Yo.filter(k => k.rep === 0).length, por = ord || e.gen || e.frases || e.ras ? null : Array.from({ length: n0 }, (_, i) => { const L = Yo.filter((k, j) => j % n0 === i); return { s: L[0].s, m: median(L.flatMap(k => k.f)) - z.oc }; });
    const cen = Math.round(z.med * 100), tip = Math.abs(cen) < 15 ? 'Tu centro de afinación está justo.' : cen < 0 ? `Tendés a quedar bajo, unos ${-cen} cents (100 cents son un semitono). Imaginá la nota un poco más arriba y cuidá el aire al final.` : `Tendés a quedar alto, unos ${cen} cents (100 cents son un semitono). Soltá un poco de presión y cantá más suave.`;
    const lar = Yo.filter((k, i) => E(k.rep).vib && Yo[i + 1]?.rep !== k.rep), vb = lar.length && vibra(lar), vt = !lar.length ? '' : vb ? `<h2>Tu vibrato</h2><div class="score" style="margin:0 0 8px">${vb.hz.toFixed(1)}</div><p>ondas por segundo, de ±${vb.c} cents. ${vb.hz < 4.5 ? 'Es una onda lenta: soltá un poco más el aire.' : vb.hz > 7.2 ? 'Es una onda rápida: aflojá la presión y el cuello.' : 'Está en la zona habitual.'}</p>` : '<h2>Tu vibrato</h2><p>Todavía no oigo una onda regular. Es normal: seguí con los pulsos y buscá soltura.</p>';
    const sale1 = pre => fin(e, z.s, seg, `${pre || ''}${alAire(Yo)}${alRitmo(Yo)}${alVel()}${partes ? partes.map(p => `<div class="bar" style="grid-template-columns:9.5em 1fr 2.2em"><span>${BY[p.e].n}</span><i style="--v:${p.s}%"></i><b>${p.s}</b></div>`).join('') : ''}${vt}<p>${tip}</p>${z.oc ? `<p>Cantaste una octava más ${z.oc < 0 ? 'grave' : 'aguda'} que la guía. Lo tomé como válido. Si pasa siempre, volvé a medir tu rango en Afinar.</p>` : ''}${por && n0 > 1 && !e.tol ? `<div class="nb" role="img" aria-label="Afinación de cada nota: ${por.map(p => Math.round(p.m * 100) + ' cents').join(', ')}">${por.map(p => `<i class="${Math.abs(p.m) > .27 ? 'fu' : ''}" style="--y:${clamp(-p.m * 60, -57, 57)}px"></i>`).join('')}</div><p class="small">Cada nota del ejercicio. Dentro de la franja está afinada; por debajo, baja; por encima, alta.</p>` : ''}`, { partes, v: ram ? limpia : undefined }); if (e.ver !== 'no') return sale1();
    const J = [['Floja', 0, 50], ['Bien', 50, 75], ['Muy bien', 75, 101]]; callar(); micOff(); abre(`${barra(e.n)}<div class="fbody"><h1>Antes de ver el puntaje</h1><p style="font-size:18px;margin-top:12px">¿Cómo sentís que te salió? Aprender a oírte es lo que te va a servir cuando no tengas la app.</p><div class="opts" style="grid-template-columns:1fr;margin-top:20px">${J.map(([n], i) => `<button data-a="juicio" data-v="${i}">${n}</button>`).join('')}</div></div>`);
    acc = { juicio: i => { const [n, a, b] = J[+i], q = z.s < a ? 'La medición dio más bajo que lo que sentiste. Grabate en Afinar y volvé a escucharte.' : z.s >= b ? 'Te salió mejor de lo que creías.' : 'Tu oído coincidió con la medición.'; sale1(`<p class="foco"><span class="lab">Dijiste «${n.toLowerCase()}»</span>${q}</p>`); } }; cierra = () => { acc = {}; };
  }
  function alAire(Y) { // por frase: ¿había voz en el último tramo?, ¿cuánto cambió el volumen entre la primera y la última nota?
    const F = []; let G = []; Y.forEach((k, j) => { if (!E(k.rep).aire) return; G.push(k); if (E(k.rep).resp?.includes(k.i) || Y[j + 1]?.rep !== k.rep) { F.push(G); G = []; } }); if (!F.length) return '';
    const R = F.map(g => { const a = g[0].t, z = g.at(-1).t + g.at(-1).d, w = g.flatMap(k => k.w), tr = (x, y, S = w) => S.filter(q => q[0] >= x && q[0] < y), D = z - a, fi = tr(z - Math.max(.45, D * .15) - .12, z - .12), on = S => S.map(q => q[1]).filter(Boolean), lle = fi.length > 3 && on(fi).length / fi.length > .5, y = g.at(-1), una = g.length === 1 || y.d >= 3, p = on(una ? tr(y.t + .3, y.t + y.d * .4) : tr(g[0].t + .12, g[0].t + g[0].d)), u = on(una ? tr(z - y.d * .3, z - .15) : tr(g.at(-1).t + .1, z - .15)); return { lle, db: E(g[0].rep).aire === 1 && (una || g[0].a === y.a) && lle && p.length > 5 && u.length > 5 ? 20 * Math.log10(median(u) / median(p)) : null }; });
    const n = R.filter(r => r.lle).length, D = R.map(r => r.db).filter(x => x != null), db = D.length ? median(D) : null, bien = n / R.length >= .8;
    return `<h2>Tu aire</h2><div class="score" style="margin:0 0 8px">${n}<small style="font-size:.5em"> de ${R.length}</small></div><p>${R.length > 1 ? 'frases' : 'frase'} en las que llegaste con voz al final. ${!bien ? 'Empezá más suave: al principio es cuando más aire se va.' : db == null ? 'Te alcanzó.' : db < -6 ? 'Pero el volumen se cayó bastante. Guardá más al principio.' : db < -3 ? 'El volumen bajó un poco hacia el final.' : db > 5 ? 'Terminaste más fuerte de lo que empezaste. Fijate si estás empujando.' : 'Y el volumen se mantuvo parejo.'}</p>`;
  }
  function alVel() {
    if (!ram) return ''; const k = e.base || e.id, a = S.marcas[k] || 0; S.marcas[k] = Math.max(a, limpia); save(); if (!limpia) return `<h2>Tu velocidad limpia</h2><p>Todavía ninguna, y está bien: empezá con «Más lento» y subí cuando las notas salgan separadas.</p>`;
    return `<h2>Tu velocidad limpia</h2><div class="score" style="margin:0 0 8px">${limpia}</div><p>pulsos por minuto. ${!a ? 'Es tu punto de partida.' : limpia > a ? `Antes llegabas a ${Math.round(a)}.` : limpia === a ? 'Igualaste tu mejor marca.' : `Tu mejor marca es ${Math.round(a)}.`}</p>`;
  }
  function alRitmo(Y) { // compara cada entrada con tu propio promedio, porque el retraso del teléfono no se puede separar del tuyo
    const X = Y.filter(k => E(k.rep).pul && (!k.i || E(k.rep).corta || hueco(E(k.rep), k.i - 1))); if (X.length < 5) return '';
    const D = X.map(k => { const q = E(k.rep), b = k.d / patron(q.pat)[k.i].d, o = ent.map(t => t - k.t).filter(d => d > -.25 && d < .33).sort((x, y) => Math.abs(x) - Math.abs(y))[0], P = patron(q.pat); let p = hueco(q, -1); for (let j = 0; j < k.i; j++) p += P[j].d + hueco(q, j); return o == null ? null : { d: o, y: p % 1 > 0, b }; }), V = D.filter(Boolean); if (V.length < X.length * .4) return '<h2>Tu ritmo</h2><p>No pude separar bien tus entradas. Probá con notas más cortas y el teléfono más cerca.</p>';
    const M = median(V.map(v => v.d)), n = V.filter(v => Math.abs(v.d - M) <= .08).length, G = y => V.filter(v => v.y === y).map(v => v.d), dif = G(true).length > 2 && G(false).length > 2 ? median(G(true)) - median(G(false)) : 0, ms = Math.round(Math.abs(M) * 1000);
    return `<h2>Tu ritmo</h2><div class="score" style="margin:0 0 8px">${n}<small style="font-size:.5em"> de ${X.length}</small></div><p>entradas parejas, a menos de 8 centésimas de segundo de tu promedio. ${n / X.length >= .8 ? 'Tenés el pulso firme.' : 'Marcá el pulso con el pie y volvé a probar.'}${Math.abs(dif) > .05 ? ` En el «y» entrás ${dif > 0 ? 'más tarde' : 'antes'} que en los golpes.` : ''}${ms > 110 ? ` Todas caen unos ${ms} milésimas ${M > 0 ? 'después' : 'antes'}: puede ser el teléfono. Se corrige en Ajustes, «Retraso de audio».` : ''}</p>`;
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
function lienzoA(cv) { // canvas listo para un dibujo animado que maneja otro reloj
  const c = cv.getContext('2d'); let W0 = 0; return (...a) => { const W = cv.clientWidth; if (!W) return; if (W !== W0) { W0 = W; const q = devicePixelRatio || 1, H = W * Anima.GY / Anima.GX; cv.style.height = H + 'px'; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0); } Anima.cuadro(c, W, ...a); };
}
function pasos(e) { // consignas de cuerpo con dibujo y reloj
  const N = e.pasos.length; let i = -1, t = 0, prev = performance.now(), pausa = false, raf, tot = 0, d = null;
  abre(`${barra(e.n, '')}<div class="breath dib"><canvas id="bd" class="ani" aria-hidden="true"></canvas><div role="status"><h1 id="pt1"></h1><p id="pt2"></p></div><b id="cu"></b></div><div class="ctl"><button data-a="pausa"><span class="round play">${ic('pausa')}</span><span id="pl">Pausa</span></button><button data-a="pasig"><span class="round">${ic('sig')}</span>Siguiente</button></div>`, 'stage'); const L = lienzoA($('#bd'));
  const va = () => { if (++i >= N) { cancelAnimationFrame(raf); fin(e, null, tot, e.fin || '<h1>Listo</h1><p style="margin-top:12px">Caminá unos pasos y fijate qué se mantiene solo.</p>'); return false; } t = 0; d = e.pasos[i]; $('#pt1').textContent = d[1]; $('#pt2').textContent = d[2]; $('#sub').textContent = `${i + 1} de ${N}`; tono(i ? 67 : 60, ctx.currentTime + .02, .8, .14, undefined, 'arpa'); navigator.vibrate?.(30); return true; };
  const alt = on => { pausa = on; $('.ctl .play').innerHTML = ic(on ? 'play' : 'pausa'); $('#pl').textContent = on ? 'Seguir' : 'Pausa'; }; if (!va()) return;
  (function paso() { raf = requestAnimationFrame(paso); const n = performance.now(), dt = Math.min(.25, (n - prev) / 1000); prev = n; if (pausa) return; t += dt; tot += dt; if (t >= d[0] && !va()) return; $('#cu').textContent = Math.ceil(d[0] - t); L(d[3], d[4], t % Anima.ID[d[3]].dur); })();
  acc = { pausa: () => alt(!pausa), pasig: va, oculta: () => alt(true) }; cierra = () => { cancelAnimationFrame(raf); acc = {}; };
}
function respira(e) {
  const P = (e.series || Array(e.reps).fill(e.fases)).flatMap((f, i) => f.map(x => [...x, i])), N = e.series?.length || e.reps, TX = { in: 'Inhalá', hold: 'Sostené sin apretar', out: 'Soltá el aire', s: 'Ssss parejo', pulse: 'S, s, s, s' };
  abre(`${barra(e.n, '')}${e.dibu ? '<div class="breath dib"><canvas id="bd" class="ani" aria-hidden="true"></canvas>' : '<div class="breath"><svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="142" pathLength="36" class="o1"/><circle id="aro" cx="150" cy="150" r="60" pathLength="24"/></svg>'}<div role="status"><b id="cu">3</b><span id="fa">Preparate</span></div></div><div class="ctl"><button data-a="pausa"><span class="round play">${ic('pausa')}</span><span id="pl">Pausa</span></button></div>`, 'stage');
  let i = 0, t = 0, prev = performance.now(), pausa = false, raf, tot = 0, ps = -1; const E0 = [['pre', 3, 0], ...P], L = e.dibu && lienzoA($('#bd')), lleno = P[0][0] !== 'in';
  const suena = f => tono(f === 'in' ? 67 : f === 'hold' ? 64 : 60, ctx.currentTime + .02, .8, .14, undefined, 'arpa');
  (function paso() {
    raf = requestAnimationFrame(paso); const n = performance.now(), dt = Math.min(.25, (n - prev) / 1000); prev = n; if (pausa) return; t += dt; tot += dt;
    let [f, d, k] = E0[i]; if (t >= d) { t -= d; i++; ps = -1; if (i >= E0.length) { cancelAnimationFrame(raf); return fin(e, null, tot, '<h1>Bien respirado</h1><p style="margin-top:12px">Quedate un momento con esa sensación de costillas abiertas y hombros sueltos.</p>'); } [f, d, k] = E0[i]; suena(f); navigator.vibrate?.(30); }
    const u = t / d, s = Math.floor(t); if (f === 'pulse' && s !== ps) { ps = s; tono(60, ctx.currentTime + .01, .08, .12); }
    const ai = f === 'pre' ? lleno ? Math.sin(Math.min(1, u) * Math.PI / 2) : 0 : f === 'in' ? Math.sin(u * Math.PI / 2) : f === 'hold' ? 1 : f === 'pulse' ? 1 - (s + Math.min(1, (t - s) * 4)) / d : 1 - u; if (L) L(e.dibu, 'ok', tot, ai, !['pre', 'in', 'hold'].includes(f)); else $('#aro').setAttribute('r', 60 + 80 * ai);
    $('#cu').textContent = Math.ceil(d - t); $('#fa').textContent = TX[f] || (lleno ? 'Tomá aire' : 'Preparate'); $('#sub').textContent = `Vuelta ${k + 1} de ${N}`;
  })();
  const alt = on => { pausa = on; $('.ctl .play').innerHTML = ic(on ? 'play' : 'pausa'); $('#pl').textContent = on ? 'Seguir' : 'Pausa'; };
  acc = { pausa: () => alt(!pausa), oculta: () => alt(true) }; cierra = () => { cancelAnimationFrame(raf); acc = {}; };
}
// notas del estudio: fa para «ii» y do a sol para la «o»; una octava más grave en voces graves
function notaF(e, i) { const g = rango(), ba = (g.lo + Math.min(g.hi, g.lo + 24)) / 2 < 58 ? 48 : 60, m = e.nota === 'fa' ? ba + 5 : ba + [0, 2, 4, 5, 7][Math.floor(i / 2) % 5]; return clamp(m, g.lo, g.hi); }
function sosten(e, mic) {
  const NR = e.reps, V = e.nota ? `«${e.voz}»` : '«ssss»', dale = () => { if (!e.nota) return; const m = notaF(e, R.length); if (R.length < NR) { callar(); ejemplo({ id: 'p2' }, [{ t: ctx.currentTime + .1, d: 1.1, a: m, b: m, s: e.voz }], .28); espera = performance.now() + 1500; $('#sub').textContent = nom(m); } }; let espera = 0;
  abre(`${barra(e.n, '')}<div class="breath"><svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="142" pathLength="36" class="o1"/><circle id="aro" cx="150" cy="150" r="50" pathLength="24"/></svg><div role="status"><b id="cu">0.0</b><span id="fa">Silencio, mido el ruido</span></div></div>${mic ? '' : '<div class="ffoot"><button class="btn wide" data-a="mano" id="mb">Empecé</button></div>'}`, 'stage');
  let raf, piso = [], est = 'ruido', t0 = performance.now(), ini = 0, call = 0, vol = [], R = [], th = .01, a0 = t0, sube = 0; if (!mic) { est = 'esp'; $('#fa').textContent = 'Inhalá y tocá el botón'; dale(); }
  const acaba = (n, fin0) => { const s = (fin0 - ini) / 1000; est = 'pausa'; t0 = n; if (s > 1.5) { const m = avg(vol), cv = Math.sqrt(avg(vol.map(v => (v - m) ** 2))) / (m || 1); R.push({ s, p: mic ? Math.round(100 * clamp(1 - cv, 0, 1)) : null }); } $('#fa').textContent = s > 1.5 ? 'Descansá y respirá' : 'Muy corto, otra vez'; if ($('#mb')) $('#mb').textContent = 'Empecé'; };
  const listo = () => { const kk = e.base || e.id, me = e.nota === 'escala' ? avg(R.map(r => r.s)) : Math.max(...R.map(r => r.s)), vieja = e.nota ? S.marcas[kk] || 0 : S.aire, m = me, rec = m > vieja && mic, q = Math.max(1, ...R.map(r => r.s)); if (mic) { if (e.nota) S.marcas[kk] = Math.max(vieja, m); else S.aire = Math.max(S.aire, m); } fin(e, null, (performance.now() - a0) / 1000, `<div class="score">${m.toFixed(1)}</div><p style="font-size:20px;font-weight:600;margin-top:10px">segundos, ${e.nota === 'escala' ? 'tu promedio' : 'tu mejor intento'}${rec ? ' y tu nueva marca' : ''}</p>${R.map((r, i) => `<div class="bar" style="grid-template-columns:5.6em 1fr 8em"><span>${e.nota === 'escala' ? nomO(notaF(e, i)) : `Intento ${i + 1}`}</span><i style="--v:${r.s / q * 100}%"></i><b>${r.s.toFixed(1)} s${r.p == null ? '' : `, ${r.p} %`}</b></div>`).join('')}${mic ? '<p class="small">El porcentaje indica qué tan parejo fue el volumen.</p>' : ''}`, { v: mic ? m : null }); };
  (function paso() {
    raf = requestAnimationFrame(paso); const n = performance.now(); let v = 0; if (mic && ana) { ana.getFloatTimeDomainData(buf); v = Math.sqrt(avg(Array.from(buf, x => x * x))); }
    $('#sub').textContent = `${e.nota ? nomO(notaF(e, Math.min(NR - 1, R.length))) + ', ' : 'Intento '}${Math.min(NR, R.length + 1)} de ${NR}`; if (n < espera) return;
    if (est === 'ruido') { if (n - t0 > 300) piso.push(v); if (n - t0 > 1300) { th = Math.max(.003, median(piso) * 3); est = 'esp'; $('#fa').textContent = `Inhalá y cantá ${V}`; dale(); } }
    else if (est === 'esp' && mic) { if (v > th) { sube ||= n; if (n - sube > 180) { est = 'va'; ini = sube; call = 0; vol = []; $('#fa').textContent = 'Parejo'; } } else sube = 0; }
    else if (est === 'va') { const s = (n - ini) / 1000; $('#cu').textContent = s.toFixed(1); $('#aro').setAttribute('r', 140 - Math.min(90, s * 3)); if (mic) { if (s > .4) vol.push(v); if (v < th * .7) { call ||= n; if (n - call > 350) { vol.splice(-Math.ceil(vol.length * .06) - 12); sube = 0; acaba(n, call); } } else call = 0; } }
    else if (est === 'pausa' && n - t0 > 3500) { if (R.length >= NR) { cancelAnimationFrame(raf); return listo(); } est = 'esp'; $('#cu').textContent = '0.0'; $('#aro').setAttribute('r', 50); $('#fa').textContent = mic ? `Inhalá y cantá ${V}` : 'Inhalá y tocá el botón'; dale(); }
  })();
  acc = { mano: () => { const n = performance.now(); if (est === 'esp') { est = 'va'; ini = n; $('#mb').textContent = 'Terminé'; $('#fa').textContent = 'Parejo'; } else if (est === 'va') acaba(n, n); } }; cierra = () => { cancelAnimationFrame(raf); acc = {}; };
}

// ================= oído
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
  const d = () => { full.querySelector('.fbody').innerHTML = `<h1>Ajustá tu rango</h1><p style="margin-top:10px">Elegí el que más se parezca a tu voz y tocá las notas para comprobar.</p><div class="chips" style="margin:18px 0">${P.map(([n, a, b]) => `<button data-a="pre" data-v="${a}-${b}" aria-pressed="${lo === a && hi === b}">Voz ${n.toLowerCase()}</button>`).join('')}</div>${[['lo', 'Nota más grave', lo], ['hi', 'Nota más aguda', hi]].map(([k, n, v]) => `<div class="step"><span>${n}</span><button data-a="mn" data-v="${k}-" aria-label="Bajar ${n.toLowerCase()}">−</button><b>${nomO(v)}</b><button data-a="mn" data-v="${k}+" aria-label="Subir ${n.toLowerCase()}">+</button><button data-a="toca" data-v="${v}" aria-label="Oír ${nomO(v)}">${ic('oir')}</button></div>`).join('')}<div style="margin-top:20px">${teclas(lo, hi)}</div>`; };
  abre(`${barra('Mi voz')}<div class="fbody"></div><div class="ffoot"><button class="btn wide" data-a="gm">Guardar</button></div>`); d();
  acc = { pre: v => { [lo, hi] = v.split('-').map(Number); d(); }, mn: v => { const s = v.endsWith('+') ? 1 : -1; if (v.startsWith('lo')) lo = clamp(lo + s, 33, hi - 7); else hi = clamp(hi + s, lo + 7, 96); d(); tocar(v.startsWith('lo') ? lo : hi); }, gm: () => { S.rango = { lo, hi, med: false }; if (S.hoy && !S.hoy.f.length) S.hoy = null; S.cal = null; save(); sale(); } }; cierra = () => { acc = {}; };
}
const tocar = m => { audio(); if (!stream) sesion('playback'); callar(); tono(+m, ctx.currentTime + .03, 1.4, .35); };

// ================= entrenamiento del afinador
function afina(e) {
  const g = rango(), mitad = (g.lo + g.hi) / 2, lib = e.libre, HZ = [], C = 41, id = e.base || e.id, t00 = performance.now(); let F = 26, i = 0, est = '', obj = null, B = null, tx = '', t1 = 0, vz = 0, uv = 0, ult = 0, raf, to, s = [], filas = [], M = [], R = [], ant = 0, dr = [], cor = 0;
  abre(`${barra(e.n, '')}<div class="turn" id="turn" role="status">Escuchá</div><canvas id="casc" role="img" aria-label="Tu nota: a la izquierda, más grave; a la derecha, más aguda"></canvas><div class="live"><span id="ax" class="soft"></span><b id="pn">–</b><span id="pc"></span></div><div class="fbody" id="pie" style="flex:none"></div>`, 'stage');
  const cv = $('#casc'), c = cv.getContext('2d'); let W, H; const mide = () => { const q = devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0); F = Math.max(16, Math.min(60, Math.floor(H / (W / C)))); ult = 0; }, ro = new ResizeObserver(mide); ro.observe(cv); mide();
  const col = d => Math.round(clamp(d / 100, -1.25, 1.25) * 16) + 20, dilo = x => Math.abs(x) <= e.tol ? 'justo' : x < 0 ? 'abajo' : 'arriba', say = x => { const p = $('#turn'); if (p.textContent !== x) p.textContent = x; };
  const boton = (a, t) => `<button class="btn alt" data-a="${a}">${t}</button>`;
  function nueva() {
    if (i >= e.reps) return termina(); i++; $('#sub').textContent = `${i} de ${e.reps}`; $('#pie').innerHTML = lib ? '' : `<div class="row" style="justify-content:center">${boton('otra', 'Oír otra vez')}</div>`; const J = e.salto && rnd(e.salto), an = J ? J[0] : 0, lo = g.lo + 2 - Math.min(0, an), hi = g.hi - 3 - Math.max(0, an), a = clamp(mitad - 6, lo, Math.max(lo, hi)), z = clamp(mitad + 4, a, Math.max(a, hi));
    do B = Math.round(a + Math.random() * (z - a)); while (B === ant && z - a > 2); ant = B; obj = lib ? null : B + an; tx = J ? J[1] : ''; suena();
  }
  function suena() {
    clearTimeout(to); dr.forEach(o => { try { o.stop(); } catch { } }); dr = []; callar(); M = []; filas = []; s = []; vz = 0; cor++; const y = cor, d0 = e.dis || e.sil ? 1.3 : 1.2, x0 = ctx.currentTime + .15; est = 'oir'; $('#ax').textContent = ''; let fin1 = 0;
    if (!lib) { const L = [[B, d0]]; if (e.oye) L.push([obj, 1.2]); let x = x0; for (const [m, d] of L) { ejemplo({ id: 'a1' }, [{ t: x, d, a: m, b: m, s: 'a' }], .32); x += d + .1; } if (e.dis) { const D = []; while (D.length < 3) { const m = B + rnd([-7, -5, -4, -2, 2, 3, 5, 6, 8]); if (!D.includes(m)) D.push(m); } x += .3; D.forEach(m => { tono(m, x, .5, .22); x += .62; }); } fin1 = (x - ctx.currentTime) * 1000 + 180; say(e.dis ? 'Recordá la primera' : 'Escuchá'); }
    const canta = () => { if (y !== cor) return; est = 'cantar'; t1 = performance.now(); uv = 0; say(lib ? 'Cantá una nota cómoda' : e.salto && !e.oye ? 'Cantá ' + tx : e.oye ? 'Cantá la segunda' : 'Ahora vos'); if (e.dron && Sonido.hay('chelo')) dr = Sonido.nota(ctx, master, 'chelo', B, ctx.currentTime + .03, 45, .2); else if (e.dron) { const o = ctx.createOscillator(), o2 = ctx.createOscillator(), k = ctx.createGain(), k2 = ctx.createGain(); o.frequency.value = 440 * 2 ** ((B - 69) / 12); o2.frequency.value = o.frequency.value * 2; k.gain.value = .12; k2.gain.value = .4; o.connect(k); o2.connect(k2).connect(k); k.connect(master); o.start(); o2.start(); dr = [o, o2]; } };
    to = setTimeout(() => { if (e.sil) { est = 'sil'; say('Imaginala'); to = setTimeout(canta, e.sil * 1000); } else canta(); }, fin1);
  }
  function cierraNota() {
    est = 'fin'; dr.forEach(o => { try { o.stop(); } catch { } }); dr = []; const q = M.slice(Math.floor(M.length * .12)), er = median(q), sd = Math.sqrt(avg(q.map(x => (x - er) ** 2))), larga = e.dur >= 4, p = Math.round(clamp(100 - (lib ? Math.max(0, sd - 14) * 1.8 : Math.max(0, Math.abs(er) - e.tol / 3) * 1.5 + (larga ? Math.max(0, sd - 22) * .8 : 0)), 0, 100)), o = { er, sd, p, j: null };
    if (e.juicio) { est = 'juicio'; say('¿Dónde quedaste?'); $('#pie').innerHTML = `<div class="opts" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[['abajo', 'Abajo'], ['justo', 'Justo'], ['arriba', 'Arriba']].map(([v, n]) => `<button data-a="juz" data-v="${v}">${n}</button>`).join('')}</div>`; acc.juz = v => { delete acc.juz; o.j = v === dilo(er); muestra(o); }; } else muestra(o);
  }
  function muestra(o) {
    est = 'ver'; R.push(o); const x = Math.round(Math.abs(o.er)); say(lib ? o.sd < 20 ? 'Muy quieta' : o.sd < 40 ? 'Bastante quieta' : 'Se movió' : Math.abs(o.er) <= e.tol ? 'Justa' : `Quedaste ${o.er < 0 ? 'abajo' : 'arriba'}`); $('#ax').textContent = lib ? '' : x < 3 ? 'Casi exacta' : `${x} ${x === 1 ? 'centésima' : 'centésimas'} ${o.er < 0 ? 'abajo' : 'arriba'}`; $('#pn').textContent = lib ? nom(Math.round(obj)) : nom(obj); $('#pc').textContent = o.j == null ? '' : o.j ? 'Lo adivinaste' : 'No era eso';
    $('#pie').innerHTML = `<div class="row" style="justify-content:center">${boton('prox', i < e.reps ? 'Siguiente' : 'Ver resultado')}</div>`; to = setTimeout(nueva, 3600);
  }
  function termina() {
    cancelAnimationFrame(raf); const p = Math.round(avg(R.map(x => x.p))), n = R.filter(x => Math.abs(x.er) <= e.tol).length, m = median(R.map(x => x.er)), J = R.filter(x => x.j != null), sd = avg(R.map(x => x.sd)), ab = R.filter(x => x.er < 0).length;
    S.marcas[id] = Math.max(S.marcas[id] || 0, p); fin(e, p, (performance.now() - t00) / 1000, `${lib ? `<p>Tu nota se movió unas ${Math.round(sd)} centésimas de semitono en promedio. ${sd < 20 ? 'Es muy poco.' : 'Menos volumen y aire más parejo la aquietan.'}</p>` : `<div class="puntos" role="img" aria-label="Dónde quedó cada nota">${R.map(x => `<i style="--x:${50 + clamp(x.er / 100, -1, 1) * 46}%" class="${Math.abs(x.er) <= e.tol ? '' : 'fu'}"></i>`).join('')}</div><p class="small soft" style="display:flex;justify-content:space-between"><span>Abajo</span><span>Justo</span><span>Arriba</span></p><p>${n === R.length ? 'Todas' : `${n} de ${R.length}`} dentro del margen de ${e.tol} centésimas de semitono.</p><p>${Math.abs(m) <= e.tol / 2 || Math.max(ab, R.length - ab) < R.length * .7 ? 'No te vas siempre para el mismo lado: buena señal.' : m < 0 ? 'Tendés a quedar abajo. Imaginá la nota un poco más arriba y no aflojes el aire.' : 'Tendés a pasarte. Bajá el volumen y no empujes al empezar.'}</p>`}${J.length ? `<p><b>Tu oído acertó ${J.filter(x => x.j).length} de ${J.length}.</b> Ese es el número que más te conviene subir.</p>` : ''}`);
  }
  (function paso() {
    raf = requestAnimationFrame(paso); const n = performance.now(); if (n - ult < 24) return; const dt = Math.min(80, n - ult) / 1000; ult = n;
    if (est === 'cantar') {
      const o = oye(); let m = o.midi; if (m != null) { s.push(m); if (s.length > 3) s.shift(); m = median(s); uv = n; } else if (n - uv > 160) s = [];
      if (m != null) { vz += dt; if (lib && obj == null && vz > .5) obj = median(HZ.splice(0)); else if (lib && obj == null) HZ.push(m); if (obj != null) { let d = m - obj; d -= 12 * Math.round(d / 12); d *= 100; if (vz > .3) M.push(d); filas.unshift(d); if (filas.length > (e.dur > 6 ? 420 : 200)) filas.pop(); const vis = e.ver === 'si' || (e.ver === 'corta' && vz < 1.7); $('#pn').textContent = vis ? nom(m) : '–'; $('#pc').textContent = vis ? Math.abs(d) <= e.tol ? 'Ahí está' : d < 0 ? 'Subí un poco' : 'Bajá un poco' : ''; if (!vis) say(e.ver === 'corta' ? 'Seguí sin mirar' : 'Escuchate'); } $('#ax').textContent = `${Math.min(e.dur, vz).toFixed(1).replace('.', ',')} s`; if (vz >= e.dur + .3 && M.length > 8) cierraNota(); }
      else if (vz > .9 && n - uv > 1100) { if (M.length > 14) cierraNota(); else { vz = 0; M = []; } }
      else if (!vz && n - t1 > 9000) { t1 = n; $('#ax').textContent = 'No te escucho'; }
    }
    // cascada: cada fila es un instante; la de arriba es ahora
    c.clearRect(0, 0, W, H); const z = Math.min(W / C, H / F), x0 = (W - z * C) / 2, vis = est === 'ver' || (est === 'cantar' && (e.ver === 'si' || (e.ver === 'corta' && vz < 1.7))), K = est === 'ver' ? filas.length / F : 5, an = Math.max(1, Math.round(e.tol / 100 * 16));
    const f = []; if (vis) for (let y = 0; y < F; y++) { const q = filas.slice(Math.floor(y * K), Math.max(Math.floor(y * K) + 1, Math.floor((y + 1) * K))); if (q.length) f[y] = median(q); }
    Anima.puntos(c, x0, 0, z, (x, y) => f[y] != null && Math.abs(col(f[y]) - x) < (y ? 1 : 2) ? Math.abs(f[y]) <= e.tol ? 4.6 : -4.4 : Math.abs(x - 20) <= an ? 1.7 : .6, C, F);
  })();
  acc = { otra: () => { if (est !== 'ver' && est !== 'juicio') suena(); }, prox: () => { clearTimeout(to); nueva(); } }; cierra = () => { cor++; cancelAnimationFrame(raf); clearTimeout(to); ro.disconnect(); dr.forEach(o => { try { o.stop(); } catch { } }); acc = {}; }; nueva();
}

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
function libreOff(f) { if (cu) { $('#ca')?.pause(); URL.revokeObjectURL(cu); cu = null; } cancelAnimationFrame(lraf); lro?.disconnect(); if (mr?.state === 'recording') mr.stop(); mr = null; if (!f) micOff(); despierta(false); urls.forEach(u => URL.revokeObjectURL(u)); urls = []; return true; } // f: dejo el micrófono abierto para la pantalla que sigue
let lcy = null;
function lienzo(cv, tr, now) {
  const q = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * q)) { cv.width = W * q; cv.height = H * q; } const c = cv.getContext('2d'); c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, W, H);
  const g = rango(), v = tr.filter(p => p.m != null && now - p.t < 1500).map(p => p.m), md = v.length ? median(v) : lcy ?? (g.lo + g.hi) / 2; lcy = lcy == null ? md : lcy + (md - lcy) * .05; const Y = m => H / 2 - (m - lcy) * H / 16, X = t => W - 20 - (now - t) / 6000 * (W - 60);
  c.font = '600 13px Space Mono,monospace'; c.textBaseline = 'middle'; for (let m = Math.ceil(lcy - 8); m < lcy + 8; m++) { const na = !nom(m).includes('♯'); c.strokeStyle = na ? '#ffffff30' : '#ffffff10'; c.lineWidth = 1; c.beginPath(); c.moveTo(48, Y(m)); c.lineTo(W, Y(m)); c.stroke(); if (na && !(H < 260 && [0, 5].includes(((m % 12) + 12) % 12))) { c.fillStyle = '#b4b4b8'; c.fillText(nomO(m), 10, Y(m)); } }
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
function mia(e, mic) { // preparar la canción: recién al tocar Empezar se abre el micrófono y la pantalla de cantar
  micOff(); despierta(false); abre(`${barra(e.n)}<div class="fbody mia">${cajaSong()}</div><div class="ffoot"><button class="btn wide" id="kgo" data-a="kgo" disabled>Empezar</button><button class="link" style="justify-self:center" data-a="kcap">Cantar sin canción</button></div>`); cargaSong();
  acc = { kgo: () => Pista.escena(e, mic, () => mia(e, mic)), kcap: () => capela(e, mic) }; cierra = () => { acc = {}; $('#ca')?.pause(); if (cu) { URL.revokeObjectURL(cu); cu = null; } };
}
async function capela(e, mic) { // sin canción: solo tu línea en vivo
  if (ocupado) return; if (mic) { ocupado = true; try { await micOn(); } catch (x) { const p = $('#cn'); if (p) p.textContent = micErr(x); return; } finally { ocupado = false; } if (full.hidden) return micOff(); } despierta(true);
  abre(`${barra(e.n, '0:00')}<div class="fbody mia"><canvas id="libre" role="img" aria-label="Línea de tu voz en vivo"></canvas><div class="live" style="padding-inline:0"><span id="lt" class="soft"></span><b id="ln">–</b><span id="lc" class="soft"></span></div></div><div class="ffoot"><button class="btn wide" data-a="ya">Terminé</button></div>`);
  const t0 = performance.now(), V = []; let lo = null, hi = null; const seg = () => (performance.now() - t0) / 1000, it = setInterval(() => { const q = Math.floor(seg()); $('#sub').textContent = `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`; }, 500);
  if (mic) escucha($('#libre'), (m, n) => { $('#ln').textContent = m == null ? '–' : nom(m); $('#lt').textContent = m == null ? 'Te escucho' : nomO(m); $('#lc').textContent = m == null ? '' : cents(m); if (m == null) V.length = 0; else { V.push(m); if (V.length > 9) V.shift(); if (V.length > 8 && Math.max(...V) - Math.min(...V) < 1) { const k = Math.round(median(V)); lo = lo == null ? k : Math.min(lo, k); hi = hi == null ? k : Math.max(hi, k); } } });
  acc = { ya: () => fin(e, null, seg(), `<h1>Eso es cantar</h1><p style="margin-top:12px">${lo == null ? 'Anotá qué parte te costó más: mañana empezá por ahí.' : `Fuiste de ${nomO(lo)} a ${nomO(hi)}. ${S.rango && hi >= S.rango.hi - 1 ? 'La canción toca tu techo: probá bajarle el tono.' : 'Anotá qué parte te costó más: mañana empezá por ahí.'}`}</p>`) };
  cierra = () => { clearInterval(it); cancelAnimationFrame(lraf); acc = {}; };
}
let cu = null;
function cancion(f) { if (cu) URL.revokeObjectURL(cu); cu = URL.createObjectURL(f); const a = $('#ca'); if (!a) return; a.preservesPitch = true; $('#cp').hidden = false; $('#cn').textContent = Pista.r.n; $('#cfl').textContent = 'Cambiar canción'; a.onerror = () => { if ($('#cn')) { $('#cn').textContent = 'No pude abrir ese archivo. Probá con un MP3, M4A o WAV.'; $('#cp').hidden = true; } }; a.src = cu; }
async function cargaSong() { try { const r = Pista.r || await idb('readonly', o => o.get('fav'), 'song'); if (r && $('#ca') && !cu) Pista.abre(r); } catch { } }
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
  tab: ir, sale, ver: id => { rut = null; if (tab === 'libre') libreOff(); ver(id); }, ver2: ver, va: id => va(id), sinmic: id => va(id, false), rango: () => { if (tab === 'libre') libreOff(); mideRango(); }, manual: () => { if (tab === 'libre') libreOff(); manual(); }, pver, pva, tema, fuentes, bases, calen, afn: v => { S.afn = +v; save(); repinta(); if (tab === 'libre') { const b = app.querySelector(`[data-a=afn][data-v="${v}"]`); b?.scrollIntoView({ block: 'center' }); } }, afi: () => { rut = { id: 'afi', afi: 1, l: NAFI.filter(e => e.nv === S.afn && !e.mas).map(e => e.id), f: [], h: 0 }; if (tab === 'libre') libreOff(); ver(rut.l[0]); },
  vozhoy: v => { S.vh = { d: dia(), v }; save(); repinta(); }, hueco: () => { rutina().hu = true; save(); repinta(); }, noche: v => { const r = rutina(); r.no = +v; S.ideas[r.et + '-' + r.id] = +v; save(); repinta(); }, quedo: (v, b) => { b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#qr').textContent = { Mejor: 'Perfecto. Aprovechá para cantar ahora.', Igual: 'Es normal. Probá una canción suave y fijate cómo responde.', Peor: 'Entonces hoy descansá. Si te pasa seguido, consultá a un profesional de la voz.' }[v]; }, idea: k => { rut = null; idea(k); }, ideaok: id => { const r = rut; if (r && !r.f.includes(id)) r.f.push(id); save(); const n = r?.l.find(i => !r.f.includes(i)); n ? ver(n) : sale(); }, fx: () => { S.fx = !S.fx; save(); pinta(); }, timbre: async v => { S.timbre = v; save(); pinta(); audio(); callar(); if (v !== 'voz') await Sonido.carga(ctx, [v]); ejemplo({ id: 'a3' }, [0, 4, 7].map((n, i) => ({ t: ctx.currentTime + .1 + i * .5, d: .5, a: base0() + n + 5, b: base0() + n + 5, s: 'la' }))); }, toca: tocar, lmic, graba,
  rutina: () => { const r = rutina(), i = r.l.find(x => !r.f.includes(x)); rut = r; if (i) ver(i); }, rut1: id => { rut = rutina(); ver(id); }, sig: ver,
  salta: id => { const r = rut; if (!r) return sale(); if (!r.f.includes(id)) r.f.push(id); const n = r.l.find(i => !r.f.includes(i)); if (r === S.hoy) cerrarRut(); else if (r.tri) Tres.cierra(r); else if (!n) { if (!r.ks) return sale(); const id = r.id, ok = avanza(r); save(); if (!ok) return sale(); return pver(id); } save(); n ? ver(n) : sale(); },
  mins: v => { S.mins = +v; save(); repinta(); }, triv: Tres.ver, sub: v => { sub = v; pinta(); },
  ce: v => { S.cal = calFit(v); save(); repinta(); }, cr: () => { S.cal = calFit(S.cal.e); save(); repinta(); }, cb: () => { S.cal.baja = !S.cal.baja; save(); repinta(); },
  cs: v => { const c = S.cal, q = v.endsWith('+') ? 1 : -1, k = v.slice(0, -1), [a, b] = ext(BY[c.e]), d = b - a; if (k === 'bpm') c.bpm = clamp(c.bpm + q * 4, 40, 200); else if (k === 'ini') { c.ini = clamp(c.ini + q, 33, 90 - d); c.fin = clamp(c.fin, c.ini + d, c.ini + d + 24); } else { c.fin = clamp(c.fin + q, 33 + d, 90); c.ini = clamp(c.ini, c.fin - d - 24, c.fin - d); } save(); repinta(); if (k !== 'bpm') tocar(c[k]); },
  calva: v => { const c = calS(); rut = null; med = { K: calK(c), bpm: c.bpm }; va(c.e, v !== 'sin'); },
  guiap, sube: () => { S.etapa = Math.min(S.etapa + 1, ETAPAS.length - 1); if (!S.hoy?.c) S.hoy = null; save(); pinta(); scrollTo(0, 0); }, etapa: v => { S.etapa = +v; if (S.hoy && !S.hoy.f.length) S.hoy = null; save(); pinta(); }, guia: v => { S.guia = v; save(); pinta(); },
  velo: (v, b) => { $('#ca').playbackRate = +v; b.parentNode.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); }, kgo: () => { rut = null; Pista.escena(BY.mia, true); },
  borra: async (v, b) => { if (b.dataset.ok) { try { await idb('readwrite', o => o.delete(+v)); } catch { } lista(); } else { b.dataset.ok = 1; b.textContent = '¿Seguro? Borrar'; } },
  copia: async () => { const t = $('#copia'); t.value = JSON.stringify({ ...S, hoy: null }); try { await navigator.clipboard.writeText(t.value); $('#cmsg').textContent = 'Copiado. Pegalo en tus notas.'; } catch { t.select(); $('#cmsg').textContent = 'Mantené presionado el texto y copialo.'; } },
  pega: () => { try { const o = JSON.parse($('#copia').value); if (!Array.isArray(o.hist)) throw 0; S = limpia(o); save(); pinta(); $('#cmsg').textContent = 'Progreso restaurado.'; } catch { $('#cmsg').textContent = 'Ese texto no es una copia válida. Pegá acá la copia completa.'; } },
};
document.addEventListener('click', x => { const b = x.target.closest('[data-a]'); if (!b || b.disabled) return; const f = acc[b.dataset.a] || A[b.dataset.a]; f?.(b.dataset.v, b); });
document.addEventListener('input', x => { if (x.target.id === 'vol') { S.vol = +x.target.value; if (master) master.gain.value = S.vol; save(); } if (x.target.id === 'lat') { S.lat = +x.target.value; $('#latv').textContent = S.lat; save(); } });
document.addEventListener('change', x => { if (x.target.id === 'vol') tocar(60); if (x.target.id === 'cf' && x.target.files[0]) { Pista.elige(x.target.files[0]); x.target.value = ''; } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { acc.oculta?.(); if (tab === 'libre' && stream && full.hidden) lmic(); } else { if (full.hidden && tab === 'hoy') pinta(); if (!full.hidden && acc.pausa) despierta(true); } });
document.addEventListener('keydown', x => { if (x.key === 'Escape' && !full.hidden) sale(); });
// ================= componer y curso
const H = { $, esc, clamp, nom, nomO, dia, ic, idb, abre, sale, barra, full, NIVELES, audio, corte, sesion, micOn, micOff, micErr, oye, lienzo, callar, despierta, tocar, rango, save, ir, suma: (_, t) => { S.hist.push({ d: dia(), e: 'libre', s: null, t: Math.round(t) }); save(); }, get S() { return S; }, get ctx() { return ctx; }, get master() { return master; }, get stream() { return stream; }, get voces() { return voces; }, vive, mini2, fin, repinta, anotaT: (e, t) => { S.hist.push({ d: dia(), e, s: null, t: Math.round(t) }); save(); }, get acc() { return acc; }, set acc(v) { acc = v; }, set cierra(f) { cierra = f; } };
const TL = Taller(H), ES = Escucha(H); Object.assign(A, TL.A, ES.A, Pista.A); Pista.conecta(Object.assign(H, { pone: cancion, libreOff }));
try { localStorage.removeItem('zubs.uso'); } catch { }
// instalar desde Chrome en Android
let ins = null; addEventListener('beforeinstallprompt', x => { x.preventDefault(); ins = x; if (tab === 'hoy' && full.hidden && !stream) repinta(); }); addEventListener('appinstalled', () => { ins = null; if (tab === 'hoy' && full.hidden) repinta(); });
A.instala = async () => { const x = ins; if (!x) return; ins = null; x.prompt(); await x.userChoice.catch(() => { }); repinta(); };
pinta();
navigator.storage?.persist?.().catch(() => { });
if ('serviceWorker' in navigator && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => { });
}

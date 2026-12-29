// Motor de composición: de la voz a notas, tonalidad, acordes, estructura, MIDI y WAV. Sin pantalla: se puede probar en node.
const Comp = (() => {
  const med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; }, suma = a => a.reduce((x, y) => x + y, 0), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pc = m => ((Math.round(m) % 12) + 12) % 12;
  const ESC = { M: [0, 2, 4, 5, 7, 9, 11], m: [0, 2, 3, 5, 7, 8, 10] }, TRI = { M: [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], dim: [0, 3, 6], sus4: [0, 5, 7] };

  // ---------- 1. del tono cantado a notas. tr: [{t en segundos, m midi o null, r volumen}]
  function notas(tr) {
    const f = tr.map((x, i) => { if (x.m == null) return { ...x }; const v = [tr[i - 1]?.m, x.m, tr[i + 1]?.m].filter(y => y != null); return { ...x, m: med(v) }; });
    const G = []; let g = null, pen = [];
    const cierra = () => { if (g && g.length > 1) G.push(g); g = null; pen = []; };
    for (let i = 0; i < f.length; i++) {
      const x = f[i]; if (g && x.q != null && x.q < .3 * med(g.slice(-10).map(y => y.r))) { cierra(); continue; } if (x.m == null) { const h = f.slice(i, i + 3); if (h.every(y => y.m == null) || h.length < 3 || (g && x.r < .35 * med(g.slice(-8).map(y => y.r)))) cierra(); continue; }
      if (g && x.t - g.at(-1).t > .16) cierra(); if (!g) { g = [x]; pen = []; continue; }
      const c = med(g.slice(-14).map(y => y.m)); if (Math.abs(x.m - c) <= .7) { g.push(...pen, x); pen = []; continue; }
      pen.push(x); const u = pen.slice(-3).map(y => y.m); if (u.length === 3 && Math.max(...u) - Math.min(...u) < .5) { const k = Math.max(0, (pen.length - 3) >> 1), a = g.concat(pen.slice(0, k)), b = pen.slice(k); if (a.length > 1) G.push(a); g = b.length > 3 ? b.slice(-3) : b; g.ini = b[0].t; g.sig = 1; pen = []; }
    }
    cierra();
    // la misma nota repetida: el volumen baja un instante entre sílabas
    const H = []; for (const q of G) { let ini = 0; const r = q.map(x => x.r); for (let i = 3; i < q.length - 3; i++) { const an = Math.max(...r.slice(Math.max(ini, i - 6), i)), de = Math.max(...r.slice(i + 1, i + 7)); if (r[i] < .55 * Math.min(an, de) && r[i] <= r[i - 1] && r[i] <= r[i + 1] && q[i].t - q[ini].t > .09 && q.at(-1).t - q[i].t > .09) { const s = q.slice(ini, i); s.ini = ini ? undefined : q.ini; s.sig = !ini && q.sig; H.push(s); ini = i; } } const s = q.slice(ini); s.ini = ini ? undefined : q.ini; s.sig = !ini && q.sig; H.push(s); }
    let N = H.map(q => { const k = Math.floor(q.length * .2), z = q.slice(k, q.length - Math.floor(q.length * .15)); return { m: med((z.length ? z : q).map(x => x.m)), t: q.ini ?? q[0].t, f: q.at(-1).t + .02, r: Math.max(...q.map(x => x.r)), sig: q.sig }; });
    // adornos y resbalones muy cortos se unen a la nota de al lado
    for (let i = 0; i < N.length; i++) { const n = N[i]; if (n.f - n.t >= .1) continue; const a = N[i - 1], b = N[i + 1], pa = a && n.t - a.f < .06, pb = b && b.t - n.f < .06; if (pa && (!pb || Math.abs(a.m - n.m) <= Math.abs(b.m - n.m))) a.f = n.f; else if (pb) b.t = n.t; else if (n.f - n.t >= .07) continue; N.splice(i--, 1); }
    for (let i = 1; i < N.length; i++) if (N[i].sig && N[i].t - N[i - 1].f < .05 && Math.abs(N[i].m - N[i - 1].m) < .6) { const a = N[i - 1], b = N[i]; a.m = (a.m * (a.f - a.t) + b.m * (b.f - b.t)) / (b.f - a.t); a.f = b.f; N.splice(i--, 1); }
    const pico = med(N.map(n => n.r)); N = N.filter(n => n.r > pico * .12); if (!N.length) return { notas: [], desv: 0 };
    // sin referencia, casi nadie canta justo en 440: se corrige el corrimiento general
    let sx = 0, sy = 0; for (const n of N) { const d = n.f - n.t; sx += d * Math.cos(2 * Math.PI * n.m); sy += d * Math.sin(2 * Math.PI * n.m); } const desv = Math.atan2(sy, sx) / 2 / Math.PI;
    const R = N.map(n => ({ m: Math.round(n.m - desv), t: n.t, d: n.f - n.t })), c = med(R.map(n => n.m)); for (const [i, n] of R.entries()) for (const s of [12, -12]) if (Math.abs(n.m - c) > 13 && Math.abs(n.m + s - c) < Math.abs(n.m - c) - 6) R[i].m += s;
    return { notas: R, desv };
  }

  // ---------- 2. tempo, compás y tonalidad
  function tempo(N) { // busca el pulso que mejor explica dónde empieza cada nota
    if (N.length < 4) return { bpm: 90, t0: N[0]?.t || 0, seguro: 0 }; const f = (p, w = 1) => { let x = 0, y = 0; for (const n of N) { const a = 2 * Math.PI * n.t / p; x += Math.cos(a); y += Math.sin(a); } return [Math.hypot(x, y) / N.length * w, Math.atan2(y, x)]; };
    let mejor = null; for (let b = 60; b <= 160; b++) { const p = 60 / b, a = f(p)[0], c = f(p / 2)[0], e = f(p / 4)[0], dm = med(N.map(n => n.d)) / p, s = (a * .5 + c * .7 + e * .25) * Math.exp(-((Math.log2(b / 100) / .75) ** 2) / 2) * (dm < .3 || dm > 2.2 ? .8 : 1); if (!mejor || s > mejor.s) mejor = { s, b, seguro: c }; }
    const p = 60 / mejor.b, fase = f(p)[1] / 2 / Math.PI * p, k = Math.round((N[0].t - fase) / p); let t0 = fase + k * p; if (Math.abs(t0 - N[0].t) > p * .3) t0 = N[0].t; return { bpm: mejor.b, t0, seguro: mejor.seguro };
  }
  function cuantiza(N, bpm, t0, paso = .5) { // a pulsos, con la cuadrícula elegida (0 = sin ajustar)
    const p = 60 / bpm, q = x => paso ? Math.round(x / paso) * paso : Math.round(x * 48) / 48, min = paso || .1; const L = N.map(n => ({ m: n.m, b: Math.max(0, q((n.t - t0) / p)), d: Math.max(min, q(n.d / p)) }));
    const o = []; for (const n of L) { const a = o.at(-1); if (a && n.b <= a.b) { if (n.m === a.m || n.d < min) { a.d = Math.max(a.d, n.d); continue; } n.b = a.b + min; } if (a) { const h = n.b - a.b; if (a.d > h || (paso && h - a.d <= Math.max(paso, .5) && h - a.d > 0)) a.d = h; } o.push(n); } return o;
  }
  const KM = [5, 2, 3.5, 2, 4.5, 4, 2, 4.5, 2, 3.5, 1.5, 4], Km = [5, 2, 3.5, 4.5, 2, 4, 2, 4.5, 3.5, 2, 1.5, 4];
  function tonalidad(mel) { // perfiles de Temperley: en 18 melodías de prueba acertaron más que los de Krumhansl
    const h = Array(12).fill(0); mel.forEach(n => h[pc(n.m)] += n.d); const co = (a, b) => { const x = suma(a) / 12, y = suma(b) / 12; let s = 0, u = 0, v = 0; for (let i = 0; i < 12; i++) { s += (a[i] - x) * (b[i] - y); u += (a[i] - x) ** 2; v += (b[i] - y) ** 2; } return s / Math.sqrt(u * v || 1); };
    const R = []; for (let t = 0; t < 12; t++) for (const [mo, K] of [['M', KM], ['m', Km]]) R.push({ ton: t, modo: mo, p: co(h.map((_, i) => h[(i + t) % 12]), K) }); return R.sort((a, b) => b.p - a.p).slice(0, 4);
  }

  // ---------- 3. acordes. {g: semitonos desde la tónica, q: tipo}
  const A = s => s.split(' ').map(x => { const m = x.match(/^(1[01]|\d)(.*)$/); return { g: +m[1], q: m[2] || 'M' }; }), igual = (a, b) => a.length === b.length && a.every((x, i) => x.g === b[i].g && x.q === b[i].q);
  const DIAT = { M: A('0 2m 4m 5 7 9m'), m: A('0m 3 5m 7m 7 8 10') }, PREST = { M: A('5m 10 3 8 2'), m: A('5 2 1') };
  const PROG = {
    M: [['Cuatro acordes del pop', 'Gira y no descansa nunca: sirve para estribillos', '0 7 9m 5'], ['La emotiva', 'Los mismos cuatro, empezando por el triste', '9m 5 0 7'], ['Los cincuenta', 'Balada romántica de toda la vida', '0 9m 5 7'], ['Tres acordes', 'Directa: folclore, rock y punk', '0 5 7 5'], ['Canon', 'Baja paso a paso, muy cantable', '0 7 9m 4m 5 0 5 7'], ['Jazz suave', 'Empuja de vuelta a casa', '2m7 7 0maj7 9m7'], ['Nostálgica', 'El cuarto grado se vuelve menor y duele', '0 4m 5 5m'], ['Rock de estadio', 'Con un acorde prestado, más áspera', '0 10 5 0'], ['Blues de doce', 'La forma completa del blues', '07 07 07 07 57 57 07 07 77 57 07 77'], ['Esperanza', 'Arranca lejos de casa y llega de a poco', '5 7 9m 0']],
    m: [['Menor del pop', 'Oscura pero con impulso', '0m 8 3 10'], ['Andaluza', 'Baja con dramatismo: flamenco y rock', '0m 10 8 7'], ['Bolero menor', 'Clásica, con tensión antes de volver', '0m 5m 7 0m'], ['Épica', 'Sube desde lo oscuro', '8 10 0m 0m'], ['Balada menor', 'Triste y ancha', '0m 5m 10 3'], ['Dos acordes', 'Hipnótica, deja espacio a la voz', '0m 10 0m 10'], ['Círculo de quintas', 'Cada acorde empuja al que sigue', '0m 5m 10 3 8 5m 7 0m'], ['Dórica', 'El cuarto mayor le da luz: funk y rock', '0m 5 0m 5']],
  };
  const tonos = a => TRI[a.q].map(i => (a.g + i) % 12);
  function pesos(P, comp, ton) { // cuánto suena cada nota en cada compás
    const W = Array.from({ length: P.c }, () => Array(12).fill(0)); for (const n of P.mel) { let b = n.b, d = n.d; while (d > 1e-6) { const k = Math.floor(b / comp + 1e-6), h = Math.min(d, (k + 1) * comp - b); if (W[k]) W[k][pc(n.m - ton)] += h * (Math.abs(b - Math.round(b)) < .01 ? 1.25 : 1) * (Math.abs(b % comp) < .01 ? 1.4 : 1); b += h; d -= h; if (h < 1e-6) break; } } return W;
  }
  const calza = (w, a, modo) => { const T = suma(w); if (!T) return .75; const t = tonos(a); let s = 0; for (let i = 0; i < 12; i++) if (w[i]) s += w[i] * (t.includes(i) ? 1 : t.includes((i + 11) % 12) ? .05 : ESC[modo].includes(i) ? .5 : .15); return s / T; };
  const ajuste = (W, ac, modo) => { const v = W.map((w, i) => [suma(w), calza(w, ac[i % ac.length], modo)]).filter(x => x[0]); return v.length ? Math.round(suma(v.map(x => x[1])) / v.length * 100) : null; };
  // qué tan natural es pasar de un acorde a otro
  const pasa = (a, b, modo) => { if (a.g === b.g) return a.q === b.q ? -.12 : .1; const d = (b.g - a.g + 12) % 12; let s = d === 5 ? .3 : d === 7 ? .16 : d === 2 || d === 10 ? .14 : d === 9 || d === 8 ? .14 : .02; if (modo === 'M' && a.g === 7 && b.g === 0) s += .12; if (modo === 'm' && a.g === 7 && a.q === 'M' && b.g === 0) s += .15; return s; };
  function armoniza(P, comp, ton, modo, tipo = 'natural') { // el camino de acordes que mejor sigue a la melodía (Viterbi)
    const W = pesos(P, comp, ton), C = [...DIAT[modo], ...(tipo === 'sorpresa' ? PREST[modo] : [])], n = P.c, ex = a => tipo === 'calida' ? (/^m/.test(a.q) && a.g !== 0 ? .16 : a.g === 0 ? -.06 : 0) : tipo === 'sorpresa' ? (PREST[modo].some(x => x.g === a.g && x.q === a.q) ? .2 : 0) : a.g === 0 ? .1 : 0;
    let V = C.map((a, i) => ({ s: calza(W[0], a, modo) * 1.5 + ex(a) + (a.g === 0 ? .25 : tipo === 'natural' ? 0 : .12), r: [i] }));
    for (let k = 1; k < n; k++) V = C.map((a, i) => { let m = null; V.forEach((v, j) => { let s = v.s + pasa(C[j], a, modo) + (k % 4 === 0 && a.g === 0 ? .08 : 0) + (v.r.length > 1 && v.r.at(-2) === i ? -.08 : 0); if (!m || s > m.s) m = { s, r: v.r }; }); return { s: m.s + calza(W[k], a, modo) * 1.5 + ex(a) + (k === n - 1 && n > 2 && [7, 5, 0].includes(a.g) ? .12 : 0), r: [...m.r, i] }; });
    return V.sort((a, b) => b.s - a.s)[0].r.map(i => ({ ...C[i] }));
  }
  function sugiere(P, comp, ton, modo, evita) { // ordenadas por cuánto calzan con lo cantado
    const W = pesos(P, comp, ton), L = [], mete = (n, d, ac) => { if (L.some(x => igual(x.ac, ac)) || (evita && igual(ac, evita))) return; L.push({ n, d, ac, fit: ajuste(W, ac, modo) }); }, hay = P.mel.length;
    if (hay) { mete('Hecha para tu melodía', 'Elegida compás por compás según tus notas', armoniza(P, comp, ton, modo)); mete('Más cálida', 'Prefiere los acordes menores', armoniza(P, comp, ton, modo, 'calida')); mete('Con sorpresa', 'Suma acordes prestados de otra tonalidad', armoniza(P, comp, ton, modo, 'sorpresa')); }
    const C = PROG[modo].map(([n, d, s]) => { const a = A(s); return { n, d, ac: Array.from({ length: P.c }, (_, i) => ({ ...a[i % a.length] })) }; }).map(x => ({ ...x, fit: ajuste(W, x.ac, modo) })); if (hay) C.sort((a, b) => b.fit - a.fit); C.forEach(x => mete(x.n, x.d, x.ac)); return L;
  }
  function alternativas(P, i, comp, ton, modo) { const w = pesos(P, comp, ton)[i], ant = P.ac[i - 1], sig = P.ac[i + 1]; return [...DIAT[modo], ...PREST[modo], ...(modo === 'M' ? A('77 2m7 0maj7 0sus4 11dim') : A('77 0m7 2dim'))].map(a => ({ a, fit: Math.round(calza(w, a, modo) * 100), s: calza(w, a, modo) + (ant ? pasa(ant, a, modo) : 0) * .7 + (sig ? pasa(a, sig, modo) : 0) * .7 })).sort((x, y) => y.s - x.s); }

  // ---------- 4. ideas a partir de tu melodía
  function grado(m, ton, modo) { const E = ESC[modo]; let mejor = 0, dm = 99; const o = Math.floor((m - ton) / 12), r = (m - ton) - o * 12; E.concat(12).forEach((x, i) => { if (Math.abs(x - r) < dm) { dm = Math.abs(x - r); mejor = i; } }); return o * 7 + mejor; }
  const deGrado = (g, ton, modo) => ton + Math.floor(g / 7) * 12 + ESC[modo][((g % 7) + 7) % 7];
  function variaciones(P, comp, ton, modo, rg = { lo: 40, hi: 80 }) {
    if (!P.mel.length) return []; const M = P.mel, G = M.map(n => grado(n.m, ton, modo)), fin = P.c * comp, V = [], enRango = mel => { const lo = Math.min(...mel.map(n => n.m)), hi = Math.max(...mel.map(n => n.m)); let s = 0; while (hi + s > rg.hi && lo + s - 12 >= rg.lo - 2) s -= 12; while (lo + s < rg.lo && hi + s + 12 <= rg.hi + 2) s += 12; return s ? mel.map(n => ({ ...n, m: n.m + s })) : mel; };
    const pon = (n, d, mel) => { mel = enRango(mel); if (mel.length && JSON.stringify(mel) !== JSON.stringify(M)) V.push({ n, d, mel, c: P.c }); }, base = Math.round(G.reduce((a, b) => a + b, 0) / G.length);
    const u = M.length - 1, enCasa = pc(M[u].m - ton) === 0, cerca = q => { let b = null; for (let g = G[u] - 7; g <= G[u] + 7; g++) if (((g % 7) + 7) % 7 === q && (b == null || Math.abs(g - (G[u - 1] ?? G[u])) < Math.abs(b - (G[u - 1] ?? G[u])))) b = g; return b; };
    const cola = Math.max(1, Math.round(M.length * .3)), dest = enCasa ? 4 : 0, gf = cerca(dest); pon(enCasa ? 'Pregunta' : 'Respuesta', enCasa ? 'Empieza igual y termina abierta, pidiendo que siga' : 'Empieza igual y termina en casa', M.map((n, i) => { const k = i - (M.length - 1 - cola); return k <= 0 ? n : { ...n, m: deGrado(Math.round(G[M.length - 1 - cola] + (gf - G[M.length - 1 - cola]) * k / cola), ton, modo) }; }));
    pon('Más arriba', 'La misma línea, una cuarta más aguda: sirve para el estribillo', M.map((n, i) => ({ ...n, m: deGrado(G[i] + 3, ton, modo) })));
    const lar = P.c >= 4 ? 2 * comp : comp, mot = M.map((n, i) => ({ ...n, g: G[i] })).filter(n => n.b < lar), S = []; for (let k = 0; k * lar < fin; k++) for (const n of mot) if (n.b + k * lar < fin) S.push({ m: deGrado(n.g - k, ton, modo), b: n.b + k * lar, d: Math.min(n.d, lar - n.b) }); pon('Secuencia', 'Repite tu comienzo y baja un escalón cada vez', S);
    pon('Espejo', 'Donde subías, baja', M.map((n, i) => ({ ...n, m: deGrado(2 * G[0] - G[i], ton, modo) })));
    const F = M.filter((n, i) => i === 0 || Math.abs(n.b - Math.round(n.b)) < .01 && (n.d >= .5 || n.b % comp === 0)); pon('Con más aire', 'Menos notas y más largas', F.map((n, i) => ({ m: n.m, b: n.b, d: Math.max(n.d, Math.min(3, (F[i + 1]?.b ?? fin) - n.b)) })));
    pon('Con más ritmo', 'Parte las notas largas para que haya más sílabas', M.flatMap(n => n.d >= 1 ? [{ ...n, d: n.d / 2 }, { ...n, b: n.b + n.d / 2, d: n.d / 2 }] : [n])); return V;
  }

  // ---------- 5. estructura
  const FORMAS = [
    { n: 'Pop clásica', d: 'La más usada: la estrofa cuenta y el estribillo repite la idea fuerte.', s: ['Intro', 'Estrofa', 'Estribillo', 'Estrofa', 'Estribillo', 'Puente', 'Estribillo'] },
    { n: 'Directo al estribillo', d: 'Lo más pegadizo suena en los primeros segundos.', s: ['Estribillo', 'Estrofa', 'Estribillo', 'Estrofa', 'Estribillo', 'Estribillo'] },
    { n: 'Balada que crece', d: 'Dos estrofas antes del estribillo, para que se haga esperar.', s: ['Intro', 'Estrofa', 'Estrofa', 'Estribillo', 'Estrofa', 'Estribillo', 'Puente', 'Estribillo', 'Final'] },
    { n: 'Con pre-estribillo', d: 'Una parte corta que empuja hacia el estribillo.', s: ['Estrofa', 'Pre', 'Estribillo', 'Estrofa', 'Pre', 'Estribillo', 'Puente', 'Estribillo'] },
    { n: 'AABA', d: 'Sin estribillo: una melodía, un contraste y vuelta. Mucho jazz y bolero.', s: ['Estrofa', 'Estrofa', 'Puente', 'Estrofa'] },
    { n: 'Corta', d: 'Menos de un minuto, para mostrar la idea.', s: ['Estrofa', 'Estribillo', 'Estribillo'] },
  ];
  const CONTR = { M: { Estribillo: '5 7 9m 0', Puente: '9m 4m 5 7', Pre: '2m 5 7 7', Estrofa: '0 9m 5 7' }, m: { Estribillo: '8 10 0m 0m', Puente: '3 10 5m 7', Pre: '5m 5m 7 7', Estrofa: '0m 8 3 10' } };
  function propone(rol, base, comp, ton, modo, rg) { // crea la parte que falta, en contraste con la que ya hay
    const c = rol === 'Pre' ? 4 : base.c; let ac = Array.from({ length: c }, (_, i) => ({ ...A(CONTR[modo][rol] || CONTR[modo].Estrofa)[i % 4] })), mel = [];
    if (rol === 'Intro' || rol === 'Final') { ac = base.ac.slice(0, Math.min(4, base.c)).map(x => ({ ...x })); if (rol === 'Final') ac[ac.length - 1] = { g: 0, q: modo }; return { n: rol, c: ac.length, ac, mel, prop: 1 }; }
    if (base.mel.length && rol === 'Estribillo') { mel = variaciones(base, comp, ton, modo, rg).find(v => v.n === 'Más arriba')?.mel || []; if (mel.length) ac = sugiere({ c, mel, ac: [] }, comp, ton, modo, base.ac)[0].ac; }
    else if (base.mel.length && rol === 'Puente') { mel = variaciones(base, comp, ton, modo, rg).find(v => v.n === 'Con más aire')?.mel || []; mel = mel.map(n => ({ ...n, m: deGrado(grado(n.m, ton, modo) + 2, ton, modo) })); if (mel.length) ac = sugiere({ c, mel, ac: [] }, comp, ton, modo, base.ac)[0].ac; }
    return { n: rol, c, ac, mel, prop: 1 };
  }
  const rolDe = P => P.n.replace(/ \d+$/, '');
  function consejos(C) { // lo que un compañero de banda te diría al escuchar el borrador
    const o = [], de = r => C.partes.find(p => rolDe(p) === r), E = de('Estrofa'), H = de('Estribillo'), alt = p => p.mel.length ? suma(p.mel.map(n => n.m * n.d)) / suma(p.mel.map(n => n.d)) : null, den = p => p.mel.length / p.c;
    if (C.partes.length === 1) o.push(['Falta contraste', `Tenés una sola parte. Probá una estructura y te propongo ${rolDe(C.partes[0]) === 'Estribillo' ? 'una estrofa' : 'un estribillo'} para empezar.`, 'est']);
    if (E && H) { const a = alt(E), b = alt(H); if (a != null && b != null) { if (b - a < 2) o.push(['El estribillo no se despega', 'Suena a la misma altura que la estrofa. Subilo un poco para que se note la llegada.', 'mel']); else o.push(['Buen salto', `El estribillo está ${Math.round(b - a)} semitonos arriba de la estrofa: se va a notar cuando llegue.`]); if (Math.abs(den(E) - den(H)) < .6) o.push(['Mismo ritmo en las dos partes', 'Probá un estribillo con notas más largas, o una estrofa con más sílabas.', 'mel']); } if (E.ac.length === H.ac.length && igual(E.ac, H.ac)) o.push(['Mismos acordes', 'Estrofa y estribillo comparten la progresión. Funciona, pero podés empezar el estribillo en otro acorde.', 'aco']); }
    for (const p of C.partes) { if (!p.mel.length) { if (!['Intro', 'Final'].includes(rolDe(p))) o.push([`«${p.n}» no tiene melodía`, 'Poné a sonar sus acordes y cantá encima lo primero que salga.', 'mel']); continue; } const f = ajuste(pesos(p, C.comp, C.ton), p.ac, C.modo); if (f != null && f < 55) o.push([`Choques en «${p.n}»`, 'Varios acordes pelean con la melodía. Mirá las sugerencias.', 'aco']); if (p.mel.length > 3 && p.mel.every(n => n.b % 1 === 0)) o.push([`«${p.n}» cae siempre en el pulso`, 'Probá adelantar medio tiempo alguna palabra: le da movimiento.', 'mel']); const am = Math.max(...p.mel.map(n => n.m)) - Math.min(...p.mel.map(n => n.m)); if (am < 5) o.push([`«${p.n}» se mueve poco`, 'Todas las notas están muy cerca. Un solo salto grande puede volverla más recordable.', 'mel']); }
    if (C.orden.length > 5 && !de('Puente')) o.push(['Sin puente', 'Con tantas repeticiones, una parte distinta cerca del final refresca.', 'est']); const v = {}; o.forEach(x => v[x[0]] ||= x); return Object.values(v).slice(0, 5);
  }

  // ---------- 6. maqueta: de la canción a eventos, en pulsos
  const EST = { sola: 'Guitarra sola', balada: 'Balada', pop: 'Pop', rock: 'Rock', cumbia: 'Cumbia', reguet: 'Reguetón', vals: 'Vals' };
  const PAT = { // acorde [pulso, duración, fuerza, 'todo' o número de nota], bajo [pulso, duración, 0 raíz / 1 quinta], batería [pulso, golpe, fuerza]
    sola: { a: [0, 1, 2, 3, 2, 1, 2, 3].map((n, i) => [i * .5, .9, i ? .55 : .75, n]), b: [[0, 4, 0]], t: [] },
    balada: { a: [0, 1, 2, 3].map(b => [b, 1, b ? .45 : .6, 'todo']), b: [[0, 2.5, 0], [2.5, .5, 0], [3, 1, 1]], t: [[0, 'k', .8], [2, 's', .55], [2.5, 'k', .5], ...[0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map(b => [b, 'h', b % 1 ? .2 : .32])] },
    pop: { a: [[0, 1.4, .6, 'todo'], [1.5, .9, .5, 'todo'], [2.5, 1.4, .55, 'todo']], b: [[0, 1.4, 0], [1.5, .9, 0], [2.5, 1, 0], [3.5, .5, 1]], t: [[0, 'k', .9], [1, 's', .7], [2, 'k', .8], [2.5, 'k', .6], [3, 's', .75], ...[0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map(b => [b, 'h', b % 1 ? .35 : .25])] },
    rock: { a: [0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map(b => [b, .45, b % 1 ? .42 : .6, 'todo']), b: [0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map(b => [b, .45, 0]), t: [[0, 'k', 1], [1, 's', .9], [1.5, 'k', .6], [2, 'k', .9], [3, 's', .95], ...[0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map(b => [b, 'h', .4])] },
    cumbia: { a: [.5, 1.5, 2.5, 3.5].map(b => [b, .35, .6, 'todo']), b: [[0, 1.5, 0], [2, .9, 1], [3, .9, 0]], t: [[0, 'k', .7], [2, 'k', .7], ...[0, 1, 2, 3].flatMap(b => [[b, 'g', .5], [b + .5, 'h', .35], [b + .75, 'h', .3]])] },
    reguet: { a: [[0, 1.9, .5, 'todo'], [2, 1.9, .5, 'todo']], b: [[0, .7, 0], [.75, .7, 0], [1.5, .5, 0], [2, .7, 0], [2.75, .7, 0], [3.5, .5, 1]], t: [...[0, 1, 2, 3].map(b => [b, 'k', .9]), ...[.75, 1.5, 2.75, 3.5].map(b => [b, 's', .7]), ...[0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map(b => [b, 'h', .2])] },
    vals: { a: [[1, .8, .5, 'todo'], [2, .8, .45, 'todo']], b: [[0, 1, 0]], t: [[0, 'k', .7], [1, 'h', .4], [2, 'h', .35]] },
    vals3: { a: [0, 1, 2, 3, 2, 1].map((n, i) => [i * .5, .9, i ? .5 : .7, n]), b: [[0, 3, 0]], t: [] },
  };
  function acordeMidi(a, ton, ant) { // elige la inversión más cercana al acorde anterior
    const T = tonos(a).map(x => (x + ton) % 12), op = []; for (let i = 0; i < T.length; i++) { const v = []; let m = 48 + ((T[i] - 48 % 12 + 12) % 12); for (let j = 0; j < T.length; j++) { let x = 48 + T[(i + j) % T.length]; while (x < m) x += 12; v.push(x); m = x + 1; } op.push(v); }
    const c = ant ? suma(ant) / ant.length : 56; return op.sort((x, y) => Math.abs(suma(x) / x.length - c) - Math.abs(suma(y) / y.length - c))[0];
  }
  // instrumentos: el estilo propone y cada canción puede cambiarlos
  const PORE = { sola: 'criolla', balada: 'piano', pop: 'piano', rock: 'guitarra', cumbia: 'armonio', reguet: 'piano', vals: 'criolla' }, INA = ['piano', 'criolla', 'guitarra', 'organo', 'armonio', 'arpa'], INM = ['flauta', 'violin', 'chelo', 'saxo', 'trompeta', 'clarinete', 'piano', 'criolla', 'xilofon'], ins = C => [INA.includes(C.ia) ? C.ia : PORE[C.est] || 'piano', INM.includes(C.im) ? C.im : 'flauta'];
  function eventos(C, ids) { ids ||= C.orden; // [{b, d, m, v, tr}] y en qué pulso empieza cada parte
    const o = [], marcas = []; let b0 = 0, ant = null, [ia, im] = ins(C); const pt = PAT[C.comp === 3 ? (C.est === 'sola' ? 'vals3' : 'vals') : C.est === 'vals' ? 'balada' : C.est] || PAT.balada;
    for (const id of ids) { const P = C.partes.find(p => p.id === id); if (!P) continue; marcas.push({ b: b0, id, n: P.n, c: P.c });
      P.ac.forEach((a, k) => { const x = b0 + k * C.comp, v = ant = acordeMidi(a, C.ton, ant), r = 36 + ((a.g + C.ton) % 12) - ((a.g + C.ton) % 12 > 7 ? 12 : 0), q = TRI[a.q][2];
        for (const [b, d, f, w] of pt.a) if (b < C.comp) (w === 'todo' ? v : [[...v, v[0] + 12][Math.min(w, v.length)]]).forEach((m, j) => o.push({ i: ia, j,  b: x + b, d: Math.min(d, C.comp - b), m, v: f, tr: 'aco', k: k }));
        for (const [b, d, w] of pt.b) if (b < C.comp) o.push({ b: x + b, d: Math.min(d, C.comp - b), m: r + (w ? q : 0), v: .75, tr: 'baj', i: 'bajo' });
        for (const [b, g, f] of pt.t) if (b < C.comp) o.push({ b: x + b, d: .2, m: { k: 36, s: 38, h: 42, g: 73 }[g], g, v: f, tr: 'bat' }); });
      for (const n of P.mel) if (n.b < P.c * C.comp) o.push({ b: b0 + n.b, d: Math.min(n.d, P.c * C.comp - n.b), m: n.m, v: .8, tr: 'mel', i: im }); b0 += P.c * C.comp; }
    return { ev: o.sort((a, b) => a.b - b.b), marcas, total: b0 };
  }

  // ---------- 7. sonidos (sirven en vivo y para exportar)
  let rui; const ruido = c => { if (rui?.c === c) return rui.b; const b = c.createBuffer(1, c.sampleRate / 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; rui = { c, b }; return b; };
  function suena(c, out, e, t, d) {
    if (e.tr === 'clic') { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = e.m > 90 ? 1760 : 1175; g.gain.setValueAtTime(e.v * .35, t); g.gain.exponentialRampToValueAtTime(.0005, t + .05); o.connect(g).connect(out); o.start(t); o.stop(t + .06); return [o]; }
    if (e.i) { const ra = Sonido.I[e.i].ras ? .016 : .004, N = Sonido.nota(c, out, e.i, e.m, t + (e.j || 0) * ra, d, e.v * { aco: .21, baj: .4, mel: .3 }[e.tr]); if (N) return N; }
    if (e.tr === 'bat' && e.g !== 'g') { const N = Sonido.golpe(c, out, e.g === 'k' && e.v < .6 ? 'b' : e.g === 's' && e.v < .6 ? 'r' : e.g, t, e.v * { k: .75, s: .5, h: .24 }[e.g]); if (N) return N; }
    const f = 440 * 2 ** ((e.m - 69) / 12), g = c.createGain(), N = []; g.connect(out); const osc = (ty, hz, k, a = t, z = t + d + .3) => { const o = c.createOscillator(), q = c.createGain(); o.type = ty; o.frequency.setValueAtTime(hz, t); q.gain.value = k; o.connect(q).connect(g); o.start(a); o.stop(z); N.push(o); return o; }, env = (v, at, dec, fin) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); if (dec) g.gain.exponentialRampToValueAtTime(Math.max(.0002, v * dec), t + Math.max(at + .02, d)); g.gain.linearRampToValueAtTime(0, t + d + fin); };
    if (e.tr === 'aco') { env(e.v * .17, .008, .35, .12); osc('sine', f, 1); osc('sine', f * 2, .35); osc('triangle', f * 3, .1); }
    else if (e.tr === 'baj') { env(e.v * .42, .01, .5, .06); osc('triangle', f, 1); osc('sine', f, .6); }
    else if (e.tr === 'mel') { env(e.v * .3, .025, .75, .07); osc('triangle', f, .8); osc('sine', f * 2, .22); osc('sine', f, .4); }
    else if (e.g === 'k') { g.gain.setValueAtTime(e.v * .8, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); const o = osc('sine', 130, 1, t, t + .3); o.frequency.exponentialRampToValueAtTime(45, t + .1); }
    else { const b = c.createBufferSource(), k = c.createBiquadFilter(), L = { s: [1800, .16, .4], h: [8000, .045, .3], g: [3800, .13, .22] }[e.g]; b.buffer = ruido(c); k.type = e.g === 'h' ? 'highpass' : 'bandpass'; k.frequency.value = L[0]; k.Q.value = .7; g.gain.setValueAtTime(e.v * L[2], t); g.gain.exponentialRampToValueAtTime(.001, t + L[1]); b.connect(k).connect(g); b.start(t); b.stop(t + L[1] + .02); N.push(b); if (e.g === 's') { const o = osc('triangle', 190, .5, t, t + .1); o.frequency.exponentialRampToValueAtTime(120, t + .08); } }
    N[0].onended = () => g.disconnect(); return N;
  }

  // ---------- 8. archivos
  function midi(C, ids, nomAc) { // tipo 1: tempo y partes, melodía, acordes, bajo y batería por separado
    const { ev, marcas, total } = eventos(C, ids), Q = 480, by = (v, n) => Array.from({ length: n }, (_, i) => (v >>> (8 * (n - 1 - i))) & 255), vl = v => { const o = [v & 127]; while (v >>= 7) o.unshift((v & 127) | 128); return o; }, tx = s => [...String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/♯/g, '#')].map(c => c.charCodeAt(0) & 127), meta = (k, d) => [255, k, ...vl(d.length), ...d];
    const pista = L => { L.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let t = 0; const o = []; for (const [x, , d] of L) { o.push(...vl(x - t), ...d); t = x; } const fin = Math.round(total * Q); o.push(...vl(Math.max(0, fin - t)), 255, 47, 0); return [...tx('MTrk'), ...by(o.length, 4), ...o]; }, T = b => Math.round(b * Q);
    const sf = [0, -5, 2, -3, 4, -1, 6, 1, -4, 3, -2, 5][(C.ton + (C.modo === 'm' ? 3 : 0)) % 12], P = [pista([[0, 0, meta(3, tx(C.n))], [0, 0, meta(81, by(Math.round(6e7 / C.bpm), 3))], [0, 0, meta(88, [C.comp, 2, 24, 8])], [0, 0, meta(89, [sf & 255, C.modo === 'm' ? 1 : 0])], ...marcas.map(m => [T(m.b), 0, meta(6, tx(m.n))])])];
    [['mel', 'Melodia', 0, Sonido.I[ins(C)[1]].gm], ['aco', 'Acordes', 1, Sonido.I[ins(C)[0]].gm], ['baj', 'Bajo', 2, 33], ['bat', 'Bateria', 9, null]].forEach(([k, n, ch, pr]) => { const L = [[0, 0, meta(3, tx(n))]]; if (pr != null) L.push([0, 0, [192 | ch, pr]]); let hay = 0; for (const e of ev) if (e.tr === k) { hay = 1; L.push([T(e.b), 2, [144 | ch, cl(e.m, 0, 127), cl(Math.round(e.v * 115), 1, 127)]], [Math.max(T(e.b) + 1, T(e.b + e.d) - 2), 1, [128 | ch, cl(e.m, 0, 127), 0]]); } if (k === 'aco' && nomAc) { let b = 0; for (const id of ids || C.orden) { const p = C.partes.find(x => x.id === id); if (!p) continue; p.ac.forEach((a, i) => L.push([T(b + i * C.comp), 0, meta(1, tx(nomAc(a, C.ton)))])); b += p.c * C.comp; } } if (hay) P.push(pista(L)); });
    return new Uint8Array([...tx('MThd'), ...by(6, 4), ...by(1, 2), ...by(P.length, 2), ...by(Q, 2), ...P.flat()]);
  }
  function wav(x, sr) { const n = x.length, b = new DataView(new ArrayBuffer(44 + n * 2)), s = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, sr, true); b.setUint32(28, sr * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); s(36, 'data'); b.setUint32(40, n * 2, true); let p = 0; for (let i = 0; i < n; i++) p = Math.max(p, Math.abs(x[i])); const k = p > .98 ? .98 / p : 1; for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, Math.round(x[i] * k * 32767), true); return new Uint8Array(b.buffer); }
  function zip(n, d) { // un solo archivo, sin comprimir
    const T = Array.from({ length: 256 }, (_, i) => { for (let k = 0; k < 8; k++) i = i & 1 ? 0xEDB88320 ^ (i >>> 1) : i >>> 1; return i >>> 0; }); let c = -1; for (const x of d) c = T[(c ^ x) & 255] ^ (c >>> 8); c = ~c >>> 0;
    const N = [...n].map(x => x.charCodeAt(0) & 127), le = (v, k) => Array.from({ length: k }, (_, i) => (v >>> (8 * i)) & 255), cab = [...le(20, 2), 0, 0, 0, 0, 0, 0, 0x21, 0x5A, ...le(c, 4), ...le(d.length, 4), ...le(d.length, 4), ...le(N.length, 2), 0, 0], A = [0x50, 0x4B, 3, 4, ...cab, ...N], B = [0x50, 0x4B, 1, 2, 20, 0, ...cab, ...Array(14).fill(0), ...N];
    return new Blob([new Uint8Array(A), d, new Uint8Array([...B, 0x50, 0x4B, 5, 6, 0, 0, 0, 0, 1, 0, 1, 0, ...le(B.length, 4), ...le(A.length + d.length, 4), 0, 0])], { type: 'application/zip' });
  }
  // cuánto se corre el audio grabado respecto del reloj de la app: compara volúmenes
  function alinea(env, tr, hop) { // env: volumen del audio cada hop s; tr: [{t, r}] con t desde el inicio de la grabación
    const T = tr.filter(x => x.t >= 0), pico = Math.max(...T.map(x => x.r), 1e-6), pe = Math.max(...env, 1e-6); let mejor = [-1, 0]; for (let s = -.5; s <= .5; s += hop) { let q = 0, a = 0, b = 0; for (const x of T) { const e = (env[Math.round((x.t + s) / hop)] || 0) / pe, r = x.r / pico; q += e * r; a += e * e; b += r * r; } q /= Math.sqrt(a * b) || 1; if (q > mejor[0]) mejor = [q, s]; } return mejor[1];
  }
  return { ESC, TRI, DIAT, PROG, FORMAS, EST, notas, tempo, cuantiza, tonalidad, armoniza, sugiere, alternativas, variaciones, propone, consejos, eventos, suena, midi, wav, zip, alinea, pesos, ajuste, grado, deGrado, rolDe, igual, INA, INM, ins };
})();
if (typeof module !== 'undefined') module.exports = Comp;

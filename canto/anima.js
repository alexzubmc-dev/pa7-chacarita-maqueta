// Voz sintética para los ejemplos y animaciones que explican cada idea. Todo se genera acá: no hay audios ni videos.
const Voz = (() => {
  const FO = { a: [780, 1220, 2600], e: [460, 1950, 2600], i: [290, 2300, 3000], o: [480, 860, 2500], u: [330, 720, 2350], m: [250, 1050, 2200] };
  let onda, octx, soplo;
  function lee(s, p = 'a') { // de una sílaba saca la vocal, el tipo de sonido y cómo empieza
    s = String(s ?? '').toLowerCase().normalize('NFD').replace(/[^a-z~]/g, '');
    const v = (s.match(/[aeiou]/) || [])[0], tr = /^(brr|rrr)/.test(s) ? 'trino' : /^[vz]+$/.test(s) ? 'zumba' : /^(m+|ng)$/.test(s) ? 'boca' : '';
    return { v: tr ? 'm' : v || p, tr, nasal: /^[mn]/.test(s) && !tr, aire: /^[js]/.test(s), golpe: /^[gdbtkpc]/.test(s), sigue: !s || s === '~' };
  }
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  // L: [{t, d, a, b, s}] en segundos del contexto. o: {vol, vib, dina, corta, reg, sorbete}
  function frase(ctx, out, L, o = {}) {
    if (octx !== ctx) { octx = ctx; const n = 40, r = new Float32Array(n), im = new Float32Array(n); for (let h = 1; h < n; h++) im[h] = h ** -1.1; onda = ctx.createPeriodicWave(r, im); soplo = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = soplo.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const osc = ctx.createOscillator(), env = ctx.createGain(), am = ctx.createGain(), peso = ctx.createBiquadFilter(), lfo = ctx.createOscillator(), prof = ctx.createGain(), tem = ctx.createOscillator(), temg = ctx.createGain(), nodos = [osc, lfo, tem], t0 = L[0].t, t1 = L.at(-1).t + L.at(-1).d + .15, vol = o.vol ?? .3;
    osc.setPeriodicWave(onda); osc.connect(peso); peso.type = 'highshelf'; peso.frequency.value = 900; am.connect(env).connect(out); env.gain.setValueAtTime(0, Math.max(0, t0 - .01));
    lfo.frequency.value = o.vibHz || 5.5; lfo.connect(prof).connect(osc.detune); prof.gain.value = 0; tem.frequency.value = 26; tem.connect(temg).connect(am.gain); temg.gain.value = 0;
    const fs = [[5, 1.5], [9, .8], [10, .4]].map(([q, g], i) => { const f = ctx.createBiquadFilter(), k = ctx.createGain(); f.type = 'bandpass'; f.Q.value = q; k.gain.value = g * (o.brillo && i ? 2.6 : 1); peso.connect(f).connect(k).connect(am); return f; }), base = ctx.createBiquadFilter(), bg = ctx.createGain(); base.type = 'lowpass'; base.frequency.value = 420; bg.gain.value = .38; peso.connect(base).connect(bg).connect(am);
    const al = L[0].a > 57 ? 1.14 : 1, forma = (v, t, k) => FO[v].forEach((f, i) => { const x = i || !o.sorbete ? f * al : 220; k ? fs[i].frequency.setTargetAtTime(x, t, k) : fs[i].frequency.setValueAtTime(x, t); });
    let v = 'a', prev = null, sil = 0;
    L.forEach((n, i) => {
      const q = lee(n.s, v), ra = o.ras?.[i], cr = ra === 'f', d = o.corta ? n.d * .45 : n.d, g = Math.min(.05, d / 4), ult = i === L.length - 1, lig = i && !o.corta, cabeza = o.reg ? o.reg[i % o.reg.length] === 'c' : null; v = q.v === 'm' ? v : q.v;
      osc.frequency.setValueAtTime(hz(prev ?? n.a), n.t); osc.frequency.exponentialRampToValueAtTime(hz(n.a), n.t + (prev == null || o.corta ? .002 : g)); if (cr) { osc.frequency.setValueAtTime(44, n.t); osc.frequency.linearRampToValueAtTime(34, n.t + d); } else if (n.b !== n.a) osc.frequency.exponentialRampToValueAtTime(hz(n.b), n.t + d); prev = n.b;
      if (q.nasal && !o.sorbete) { forma('m', n.t, i ? .012 : 0); forma(q.v, n.t + .07, .02); } else forma(q.v, n.t, i ? .02 : 0);
      peso.gain.setTargetAtTime(o.sorbete || q.tr ? -14 : (cabeza ?? n.a > 66) ? -11 : cabeza === false ? 3 : 0, n.t, .03);
      tem.frequency.setValueAtTime(ra === 'r' ? hz(n.a) / 3 : 26, n.t); /* rasgado: un golpe cada tres vueltas, como se filmó en un cantante de rock */ temg.gain.setTargetAtTime(ra === 'r' ? .6 : q.tr === 'trino' ? .5 : q.tr === 'zumba' ? .2 : 0, n.t, .01);
      if (o.dina) { env.gain.setValueAtTime(vol * .15, n.t + .02); env.gain.linearRampToValueAtTime(vol * 1.1, n.t + d / 2); env.gain.linearRampToValueAtTime(vol * .08, n.t + d); }
      else { if (lig && (q.golpe || q.aire)) env.gain.setTargetAtTime(vol * .12, n.t - .03, .008); env.gain.setTargetAtTime(vol * (q.tr === 'boca' ? .8 : 1), n.t + (q.golpe ? .02 : 0), .014); if (ult || o.corta) env.gain.setTargetAtTime(0, n.t + d - .06, .03); }
      if (o.vib && o.vib(i, n)) { prof.gain.setValueAtTime(0, n.t); prof.gain.linearRampToValueAtTime(o.vibC || 45, n.t + Math.min(.8, d * .4)); } else prof.gain.setValueAtTime(0, n.t);
      if (q.aire && sil < 24) { sil++; const b = ctx.createBufferSource(), f = ctx.createBiquadFilter(), k = ctx.createGain(); b.buffer = soplo; f.type = 'highpass'; f.frequency.value = 1500; k.gain.value = vol * .12; b.connect(f).connect(k).connect(out); b.start(Math.max(0, n.t - .03), Math.random() * .5, .08); nodos.push(b); }
    });
    nodos.slice(0, 3).forEach(x => { x.start(t0); x.stop(t1); }); osc.onended = () => { env.disconnect(); }; return nodos;
  }
  function aire(ctx, out, t, d, sube, vol = .05) { // ruido de respiración
    if (octx !== ctx) frase(ctx, out, [{ t, d: .01, a: 60, b: 60, s: 'a' }], { vol: 0 });
    const b = ctx.createBufferSource(), f = ctx.createBiquadFilter(), k = ctx.createGain(); b.buffer = soplo; b.loop = true; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(sube ? 500 : 3200, t); f.frequency.linearRampToValueAtTime(sube ? 1300 : 3000, t + d); k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(vol, t + .3); k.gain.setValueAtTime(vol, t + d - .25); k.gain.linearRampToValueAtTime(0, t + d); b.connect(f).connect(k).connect(out); b.start(t); b.stop(t + d + .05); return [b];
  }
  return { frase, lee, aire };
})();

// ================= animaciones en matriz de puntos
const Anima = (() => {
  const GX = 44, GY = 24, cl = (v, a, b) => Math.max(a, Math.min(b, v)), sua = u => (1 - Math.cos(Math.PI * cl(u, 0, 1))) / 2, TAU = Math.PI * 2;
  // pinta una función f(x, y) -> radio de 0 a 5; negativo = rojo
  function puntos(c, x0, y0, z, f, gx = GX, gy = GY) {
    const G = [[], [], [], []]; for (let y = 0; y < gy; y++) for (let x = 0; x < gx; x++) { const v = f(x, y); if (v) (v < 0 ? G[0] : v > 2.2 ? G[1] : v > 1.5 ? G[2] : G[3]).push([x, y, Math.min(4.6, Math.abs(v))]); }
    ['#ff3b27', '#fff', '#a9a9ad', '#5b5b60'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); for (const [x, y, r] of G[i]) { const a = x0 + (x + .5) * z, b = y0 + (y + .5) * z; c.moveTo(a + r * z / 10, b); c.arc(a, b, r * z / 10, 0, 7); } c.fill(); });
  }
  // boca: ab = apertura 0..1, an = ancho 0..1
  const VOC = { a: [.95, .72], e: [.55, .88], i: [.24, 1], o: [.62, .42], u: [.24, .22], m: [0, .7] };
  const boca = (cx, cy, k, ab, an, red = 0, tr = 0) => (x, y) => {
    const dx = (x - cx) / k, dy = (y - cy - (tr ? tr * Math.sin(x * 2.1) * .5 : 0)) / k, ri = 2.2 + an * 7.6, hi = ab * 6.6, ro = ri + 2.6, ho = hi + 2.7 - (dy < 0 ? .7 * Math.exp(-dx * dx) : 0), e = (dx / ro) ** 2 + (dy / ho) ** 2;
    if (e > 1) return 0; if (hi < .25) return Math.abs(dy) < .5 ? 1.7 : 4; const i = (dx / ri) ** 2 + (dy / hi) ** 2; if (i > 1) return 4;
    if (dy < -hi + 1.5 && an > .5) return 2; if (dy > hi * .3 && Math.abs(dx) < ri * .7) return -3.6; return 1.1;
  };
  const linea = (x, y, yy, g = .8) => Math.abs(y - yy) < g;
  // cada idea: n título, p explicación, op opciones, dur segundos de un ciclo, f(op, t) -> función de puntos, tx etiquetas, son sonido
  const ID = {
    aire: { n: 'Cómo entra el aire', p: 'Al inhalar, el diafragma baja y las costillas se abren. Los hombros no participan. Al cantar, el aire sale despacio.', op: [['ok', 'Respiración baja'], ['mal', 'Hombros arriba']], dur: 9,
      fase: (o, t) => t < 3 ? sua(t / 3) : 1 - sua((t - 3) / 6),
      f(o, t) { const u = this.fase(o, t), mal = o === 'mal', rx = 8.5 + (mal ? .4 : 3) * u, dome = (mal ? 5 : 6 - 4.6 * u), hom = mal ? 3.4 - 2.4 * u : 3.4, cy = 12.5 - (mal ? u * .8 : 0);
        return (x, y) => { const dx = x - 21.5, e = (dx / rx) ** 2 + ((y - cy) / 9.2) ** 2, yd = 18.5 - dome * Math.max(0, 1 - (dx / rx) ** 2); if (Math.abs(dx) > 4 && Math.abs(dx) < 16 && linea(x, y, hom + (Math.abs(dx) - 4) * .16, .6)) return mal ? -3.6 : 3; if (Math.abs(dx) < 1 && y < 6) return 2; if (e < 1 && Math.abs(y - yd) < .7) return mal ? 3 : -4; if (e < 1 && y < yd) return e > .8 ? 3.6 : Math.abs(dx) < 1.2 ? .8 : 1.2 + 1.9 * u; if (e < 1.12 && y >= yd && y < 22) return .9; return .5; }; },
      tx: (o, t) => t < 3 ? 'Entra' : 'Sale despacio', son: (h, o) => { h.aire(0, 3, 1); h.aire(3, 6, 0); } },
    cuerdas: { n: 'Por qué una nota es aguda', p: 'Estas son las cuerdas vistas desde arriba, en cámara muy lenta. Para subir se estiran: quedan más largas, más finas y vibran más rápido.', op: [['g', 'Grave'], ['m', 'Media'], ['a', 'Aguda']], dur: 3,
      f(o, t) { const [L, T, v, ab] = { g: [11, 5.2, 1, 3], m: [15, 3.6, 2, 2.1], a: [19, 2.2, 3, 1.3] }[o], ap = Math.max(0, Math.sin(t * TAU * v)) * ab; return (x, y) => { const dx = Math.abs(x - 21.5), dy = Math.abs(y - 11.5), k = dx / L; if (k > 1) return .6; const w = ap * (1 - k * k), g = T * (1 - k ** 4 * .6); return dy < w ? .01 : dy < w + 1 ? -3.8 : dy < w + g ? 3.8 : .6; }; },
      tx: o => ({ g: 'Cortas y gruesas', m: 'Un poco estiradas', a: 'Largas y finas' })[o], son: (h, o) => h.canta([[{ g: 2, m: 9, a: 17 }[o], 2.6]], 'a') },
    registros: { n: 'Pecho y cabeza', p: 'La misma nota se puede cantar de dos formas. En pecho las cuerdas se juntan en todo su espesor. En cabeza vibran solo los bordes. Escuchá la diferencia.', op: [['p', 'Pecho'], ['c', 'Cabeza']], dur: 3,
      f(o, t) { const H = o === 'p' ? 6.5 : 2, ab = Math.max(0, Math.sin(t * TAU * 1.5)) * (o === 'p' ? 3 : 2); return (x, y) => { const dx = Math.abs(x - 21.5), yc = 11, dy = Math.abs(y - yc), k = dy / H, gap = ab + (k > 1 ? 40 : 1.2 * k ** 3), masa = (y - 5) >= dx * .05 && y > 4.5 && y < 19; if (k <= 1 && dx > gap && dx < 15) return dx < gap + 1.3 ? -4 : 3.8; if (masa && dx > 5 + Math.max(0, H + 1.5 - dy) * 0 && dx < 15 && k > 1) return dx > 4 + (dy - H) * 1.1 ? 1.8 : .5; return .5; }; },
      tx: o => o === 'p' ? 'Borde grueso, sonido lleno' : 'Borde fino, sonido liviano', son: (h, o) => h.canta([[12, 2.6]], 'a', { reg: o }) },
    mezcla: { n: 'La zona compartida', p: 'Pecho y cabeza se superponen cerca de una octava. Si cambiás justo al borde, se nota el salto. Si vas aligerando dentro de la zona compartida, no.', op: [['salto', 'De golpe'], ['suave', 'Repartido']], dur: 4,
      f(o, t) { const u = cl(t / 3.4, 0, 1), X = 2 + u * 39, Y = x => 20 - (x - 2) * .42, sal = o === 'salto', qui = sal && X > 27.5 && X < 30; return (x, y) => { if (Math.hypot(x - X, y - Y(X) - (qui ? 3 * Math.sin(X * 9) : 0)) < 1.6) return -4.4; const p = x < 29, c = x > 14; if (linea(x, y, Y(x), .6) && x < X) return sal && Math.abs(x - 29) < 1.5 ? .5 : 3; if (y === 22 && p) return 3.6; if (y === 1 && c) return 3.6; if (p && c && y > 1 && y < 22) return 1.3; return .5; }; },
      eti: [[1, 23.6, 'Pecho'], [36, 3.6, 'Cabeza']], tx: o => o === 'salto' ? 'Se oye el quiebre' : 'Un solo sonido', son: (h, o) => o === 'salto' ? h.canta([[0, 2.05, 12], [15, .08], [13, 1.2, 19]], 'a', { reg: 'pcc' }) : h.canta([[0, 3.4, 19]], 'a', { reg: 'c' }) },
    sorbete: { n: 'Qué hace el sorbete', p: 'Al cerrar casi toda la boca, parte de la presión vuelve hacia atrás y mantiene las cuerdas apenas separadas. Chocan menos y vibran igual.', op: [['a', 'Boca abierta'], ['s', 'Con sorbete']], dur: 2.4,
      f(o, t) { const S = o === 's', v = Math.sin(t * TAU * 2.5), ap = S ? 1.3 + v * .9 : Math.max(0, v) * 2.4, ch = !S && v < 0; return (x, y) => { const dy = Math.abs(y - 11.5), H = x < 7 ? 4 : x < 11 ? 99 : x < 30 ? 7 : S ? 1.6 : 8 + (x - 30) * .3; if (x >= 7 && x < 11) return dy < ap ? 1 : dy < ap + 5 ? (ch && dy < 1.6 ? -4.4 : 3.8) : dy < 9 ? 1.6 : .4; if (dy > H && dy < H + 1.3) return x < 41 ? 3.4 : .4; if (dy > H) return .4; if (x < 7) return 2; const a = Math.sin((x - t * 14) * .8), b = S && x < 30 ? Math.sin((x + t * 14) * .8) : -1; return b > .55 ? -2.9 : a > .35 ? (S && x < 30 ? 2.9 : 2.3) : .9; }; },
      eti: [[1, 23.6, 'Cuerdas'], [34, 23.6, 'Labios']], tx: o => o === 's' ? 'La presión vuelve y cuida' : 'Las cuerdas chocan más', son: (h, o) => h.canta([[5, 2.2]], o === 's' ? 'u' : 'a', { sorbete: o === 's' }) },
    vibrato: { n: 'Qué es el vibrato', p: 'La nota sube y baja apenas, varias veces por segundo. Suele sonar natural entre 5 y 7. Más lento parece un temblor ancho. Más rápido, nervioso.', op: [['0', 'Recta'], ['3.5', 'Lenta'], ['5.5', 'Habitual'], ['8', 'Rápida']], dur: 4,
      f(o, t) { const h = +o, A = h ? (h < 5 ? 5 : h < 7 ? 3.6 : 2.6) : 0, Y = q => q < 0 ? null : 11.5 - A * cl(q / .8, 0, 1) * Math.sin(q * TAU * h); return (x, y) => { const q = t - (38 - x) / 26, yy = Y(q); if (x === 38 && yy != null && Math.abs(y - yy) < 1.6) return -4.4; if (yy != null && x <= 38) { const y2 = Y(q + .02) ?? yy, a = Math.min(yy, y2) - .7, b = Math.max(yy, y2) + .7; if (y >= a && y <= b) return x > 37 ? -4 : 3.8; } return y === 11 || y === 12 ? 1.1 : .5; }; },
      tx: o => +o ? `${o.replace('.', ',')} ondas por segundo` : 'Sin onda', son: (h, o) => h.canta([[9, 3.9]], 'a', +o ? { vib: () => 1, vibHz: +o, vibC: +o < 5 ? 80 : +o < 7 ? 50 : 38 } : {}) },
    vocales: { n: 'La boca cambia el sonido', p: 'La nota nace en las cuerdas y la vocal se arma con la boca. En los agudos, abrir un poco cada vocal suele hacerla más fácil.', op: [['a', 'A'], ['e', 'E'], ['i', 'I'], ['o', 'O'], ['u', 'U']], dur: 2.4,
      f(o, t) { const [ab, an] = VOC[o], u = sua(t / .25), b = boca(21.5, 12, 1.12, ab * (.75 + .25 * u), an * (.9 + .1 * u)); return (x, y) => b(x, y) || .5; }, tx: o => ({ a: 'Abierta y alta', e: 'Ancha', i: 'Ancha y casi cerrada', o: 'Redonda', u: 'Chiquita y redonda' })[o], son: (h, o) => h.canta([[7, 2.2]], o) },
    afinar: { n: 'Cuándo una nota está justa', p: 'Dos notas casi iguales se pelean y se oye un latido. Cuanto más cerca están, más lento late. Cuando coinciden, el latido desaparece.', op: [['b', 'Baja'], ['j', 'Justa'], ['a', 'Alta']], dur: 4,
      f(o, t) { const d = { b: 3, j: 0, a: -3 }[o], u = cl(t / 3.8, 0, 1) * 43, lat = o === 'j' ? 1 : .5 + .5 * Math.cos(t * TAU * 2.6); return (x, y) => { if (x <= u && linea(x, y, 7 + d, 1)) return o === 'j' ? 4 : -4; if (y === 6 || y === 7 || y === 8) return 1.8; if (y > 14) { const h = 1 + 3.4 * lat; return Math.abs(y - 18.5) < h && x > 3 && x < 40 ? 3 : .5; } return .5; }; },
      eti: [[1.5, 23.6, 'Fuerza del sonido']], tx: o => ({ b: 'Un poco abajo: late', j: 'Encaja: queda quieta', a: 'Un poco arriba: late' })[o], son: (h, o) => { const d = { b: -.21, j: 0, a: .21 }[o]; h.tono(9, 3.8); h.tono(9 + d, 3.8); } },
    acorde: { n: 'Tres voces, un acorde', p: 'Cada voz canta su línea y juntas arman el acorde. Escuchá cada una sola y después las tres: tenés que poder seguir la tuya.', op: [['0', 'Grave'], ['1', 'Media'], ['2', 'Aguda'], ['3', 'Las tres']], dur: 6.4, V: [[0, 0, -1, 0], [4, 5, 2, 4], [7, 9, 7, 7]],
      f(o, t) { const k = Math.min(3, Math.floor(t / 1.6)), V = this.V, X = cl(t / 6.4, 0, 1) * 44; return (x, y) => { const i = Math.min(3, Math.floor(x / 11)), m = x % 11 === 10; for (let v = 0; v < 3; v++) { const yy = 19 - V[v][i] * 1.75; if (!m && linea(x, y, yy, .9)) return o === '3' || +o === v ? (i === k ? -4.2 : 3.8) : 1.8; } return Math.abs(x - X) < .5 ? 1.7 : .5; }; },
      tx: o => ({ 0: 'Casi no se mueve', 1: 'La del medio', 2: 'La que más se oye', 3: 'Las tres juntas' })[o], son(h, o) { for (let v = 0; v < 3; v++) if (o === '3' || +o === v) h.canta(this.V[v].map(n => [n + 3, 1.6]), 'u', { vol: o === '3' ? .16 : .28 }); } },
    oido: { n: 'Oír, imaginar, cantar', p: 'Entre oír y cantar hay un paso que casi todos saltean: imaginar la nota. Probá hacerlo en el silencio del medio.', op: [['x', 'Ver los tres pasos']], dur: 9, N: [0, 4, 7],
      f(o, t) { const e = Math.min(2, Math.floor(t / 3)), r = t - e * 3; return (x, y) => { const z = Math.floor(x / 15), q = x % 15; if (z > 2) return .5; const i = Math.floor(q / 4.4), yy = 18 - (this.N[i] ?? 99) * 1.7; if (q < 13.2 && q % 4.4 < 3.4 && linea(x, y, yy, 1)) { const act = z === e && r > i * .8 && r < i * .8 + .8, ya = z < e || (z === e && r > i * .8); return z === 1 ? (ya ? 1.8 : .9) : ya ? (z === 2 ? -4 : act ? 4.6 : 3.6) : 1; } return .5; }; },
      tx: (o, t) => ['1. Escuchá', '2. Imaginala en silencio', '3. Cantala'][Math.min(2, Math.floor(t / 3))], son(h) { h.canta(this.N.map(n => [n + 5, .8]), 'la'); h.canta(this.N.map(n => [n + 5, .8]), 'la', { en: 6 }); } },
    volumen: { n: 'Cambiar el volumen sin mover la nota', p: 'Al crecer, la nota tiende a subir; al apagar, a bajar. El trabajo es que solo cambie el grosor.', op: [['ok', 'Pareja'], ['mal', 'Se corre']], dur: 5,
      f(o, t) { const X = cl(t / 4.6, 0, 1) * 44; return (x, y) => { const u = x / 43, g = .6 + 6.4 * Math.sin(Math.PI * u), yy = 11.5 - (o === 'mal' ? 3.2 * Math.sin(Math.PI * u) - 3 * Math.max(0, u - .7) * 3 : 0); if (Math.abs(y - yy) < g) return x <= X ? (x > X - 1.5 ? -4.4 : 3.8) : 1.6; return y === 11 ? 1.2 : .5; }; },
      tx: o => o === 'ok' ? 'Crece y vuelve en la misma nota' : 'Sube al crecer y cae al final', son: (h, o) => o === 'ok' ? h.canta([[8, 4.6]], 'a', { dina: 1 }) : h.canta([[8, 2.3, 8.7], [8.7, 2.3, 7.4]], 'a', {}) },
    practica: { n: 'Por qué se mezclan los ejercicios', p: 'En la primera semana repetís cada ejercicio. Después se mezclan. Mezclado sale peor en el momento, pero en los estudios se aprende mejor. Si sentís que «empeoraste» al mezclar, es parte del plan.', op: [['b', 'Por bloques'], ['m', 'Mezclado']], dur: 5, S: { b: 'AAAABBBBCCCC', m: 'BACABCBACCAB' },
      f(o, t) { const k = Math.min(12, Math.floor(t / .32)), S = this.S[o]; return (x, y) => { const i = Math.floor((x - 1) / 3.5), q = (x - 1) % 3.5; if (x < 1 || i > 11 || q >= 2.6) return .4; const fila = { A: 4, B: 11, C: 18 }[S[i]]; return Math.abs(y - fila) < 1.6 ? (i < k ? (i === k - 1 ? -4.4 : 3.8) : 1.3) : .4; }; },
      tx: o => o === 'b' ? 'Cómodo hoy' : 'Cuesta hoy, queda más', son(h, o) { [...this.S[o]].forEach((c, i) => h.tono({ A: 5, B: 9, C: 12 }[c], .26, i * .32)); } },
    brillo: { n: 'Brillo no es volumen', p: 'Un sonido brillante concentra más energía en la zona que mejor oímos, y por eso «ñe» y «nei» se destacan sin gritar. Puede pedir más presión de aire: practicalo en tandas cortas.', op: [['n', 'Opaco'], ['b', 'Brillante']], dur: 3,
      f(o, t) { const u = sua(t / .4), B = Array.from({ length: 15 }, (_, i) => { const k = i / 14, a = 17 * Math.exp(-k * 2.6) + 3 * Math.sin(i * 2.3), z = o === 'b' ? 13 * Math.exp(-(((k - .62) / .16) ** 2)) : 0; return cl(a * .8 + z * u + Math.sin(t * 20 + i) * .5, 1, 21); }); return (x, y) => { const i = Math.floor(x / 3); if (x % 3 === 2 || i > 14) return .3; return 22 - y <= B[i] && y < 22 ? (o === 'b' && i > 5 && i < 12 ? -3.8 : 3.6) : .5; }; },
      eti: [[0, 23.8, 'Graves'], [36, 23.8, 'Agudos']], tx: o => o === 'b' ? 'Más filo, se oye más' : 'La energía queda abajo', son: (h, o) => h.canta([[6, 2.6]], 'e', { brillo: o === 'b', reg: o === 'b' ? 'p' : 'c' }) },
  };
  // dibuja un cuadro en un canvas ya escalado; W ancho en px
  function cuadro(c, W, id, o, t, u, sale) { // con u (cuánto aire hay), el dibujo sigue al ejercicio
    const A = ID[id], [gx, gy] = A.g || [GX, GY], z = W / gx, H = gy * z; c.clearRect(0, 0, W, H + 8); puntos(c, 0, 0, z, u == null ? A.f(o, t) : A.u(o, u, t, sale), gx, gy);
    if (A.eti) { c.textBaseline = 'bottom'; c.textAlign = 'left'; for (const [x, y, s, e = {}] of typeof A.eti === 'function' ? A.eti(o, t) : A.eti) { const k = Math.max(12, W * .036) * (e.k || 1); c.font = `${e.c === 'r' || e.k ? '700 ' : ''}${k}px Space Mono,monospace`; const w = c.measureText(s).width, X = Math.max(-2, Math.min(x * z - (e.m ? w / 2 + 3 : e.d ? w + 3 : 0), W - w - 4)); c.fillStyle = '#111112'; c.fillRect(X + 1, y * z - k * 1.15, w + 4, k * 1.2); c.fillStyle = e.c === 'r' ? '#ff5a48' : e.c === 'g' ? '#a9a9ad' : '#f0f0f1'; c.fillText(s, X + 3, y * z); } } // rótulos: m centrado, d a la derecha, c color, k tamaño
  }
  return { ID, cuadro, puntos, boca, VOC, GX, GY };
})();
if (typeof module !== 'undefined') module.exports = { Voz, Anima };

// Instrumentos grabados. Cada archivo de snd/ trae varias notas en fila; acá está dónde empieza cada una y cuánto corregir su afinación.
// Piano: Salamander Grand Piano, de Alexander Holm (CC BY 3.0). Batería: muestras de Sonic Pi (CC0). El resto: tonejs-instruments, de Nicholaus Brosowsky (CC BY 3.0).
const Sonido = (() => {
  const Z = { // [nota, segundo en que empieza, segundos que dura, centésimas de desvío]
    piano: [[27,0.1,5,-16],[33,5.45,5,-6],[39,10.8,5,-4],[45,16.15,5,0],[51,21.5,5,-2],[57,26.85,5,1],[63,32.2,5,1],[69,37.55,5,1],[75,42.9,5,3],[81,48.25,5,7],[87,53.6,5,7],[93,58.95,5,15]],
    guitarra: [[40,0.1,3.6,0],[45,4.05,3.6,1],[50,8,3.6,-3],[54,11.95,3.6,-6],[58,15.9,3.6,-1],[62,19.85,3.32,-6],[66,23.524,3.6,3],[70,27.474,3.6,0],[74,31.424,3.22,-2]],
    criolla: [[38,0.1,3,-3],[42,3.45,3,-1],[47,6.8,3,0],[52,10.15,3,-5],[57,13.5,3,-7],[61,16.85,3,-2],[66,20.2,3,3],[71,23.55,3,-1],[76,26.9,1.49,-5],[81,28.74,1.59,-11]],
    bajo: [[28,0.1,3.2,-6],[34,3.65,3.2,-6],[40,7.2,3.2,-3],[46,10.75,3.2,-4],[52,14.3,3.2,-6],[58,17.85,3.2,-3]],
    violin: [[55,0.1,4.2,-3],[60,4.65,4.2,-13],[64,9.2,4.2,4],[69,13.75,4.2,13],[72,18.3,4.2,-2],[76,22.85,4.2,-3],[79,27.4,4.2,-3],[84,31.95,4.2,-20]],
    chelo: [[36,0.1,2.6,-1],[41,3.05,2.6,0],[45,6,2.6,0],[50,8.95,2.6,0],[54,11.9,2.6,0],[58,14.85,2.6,0],[62,17.8,2.6,-1],[66,20.75,2.51,0],[69,23.611,2.5,0]],
    flauta: [[60,0.1,4,-1],[64,4.45,4,-2],[69,8.8,4,-2],[72,13.15,4,-1],[76,17.5,4,-1],[81,21.85,4,0],[84,26.2,4,-15]],
    trompeta: [[53,0.1,3.6,-11],[57,4.05,3.6,1],[63,8,3.6,-4],[67,11.95,3.6,-1],[74,15.9,3.6,1],[77,19.85,3.6,4],[81,23.8,3.6,0]],
    saxo: [[50,0.1,3.8,-1],[54,4.25,3.8,0],[58,8.4,3.8,0],[62,12.55,3.8,0],[66,16.7,3.8,0],[70,20.85,3.8,-1],[74,25,3.8,1],[78,29.15,3.8,0]],
    organo: [[36,0.1,4,8],[45,4.45,4,6],[51,8.8,4,1],[57,13.15,4,2],[63,17.5,4,5],[69,21.85,4,2],[75,26.2,4,-1],[81,30.55,4,-3]],
    armonio: [[42,0.1,4,-6],[47,4.45,4,2],[52,8.8,4,5],[57,13.15,4,6],[62,17.5,4,6],[67,21.85,4,8],[72,26.2,4,5]],
    clarinete: [[50,0.1,3.6,5],[53,4.05,3.6,2],[58,8,3.6,1],[62,11.95,3.6,3],[65,15.9,3.6,6],[70,19.85,3.6,3],[74,23.8,3.6,3],[77,27.75,3.6,6],[82,31.7,3.6,4]],
    arpa: [[41,0.1,3.6,-8],[45,4.05,3.6,-7],[52,8,3.6,-5],[55,11.95,3.6,-10],[59,15.9,3.6,-14],[62,19.85,3.6,-13],[65,23.8,3.6,-1],[69,27.75,3.6,-9],[72,31.7,3.6,-11],[76,35.65,3.6,-13],[79,39.6,3.6,-7],[86,43.55,3.6,-7]],
    xilofon: [[67,0.1,1.9,13],[72,2.35,1.9,12],[79,4.6,1.9,14],[84,6.85,1.9,15]],
    bateria: [['k',0.1,0.27,0],['b',0.72,0.56,0],['s',1.633,0.44,0],['r',2.427,0.31,0],['h',3.092,0.21,0],['H',3.649,1.4,0],['t',5.399,0.67,0],['c',6.421,0.35,0],['p',7.121,0.31,0],['S',7.779,1.4,0]],
  };
  // so: se sostiene (se puede alargar). re: cuánto tarda en apagarse al soltar. g: volumen parejo entre instrumentos
  const I = { piano: { n: 'Piano', re: .16, g: 1, gm: 0 }, guitarra: { n: 'Guitarra acústica', re: .12, g: 1, gm: 25, ras: 1 }, criolla: { n: 'Guitarra criolla', re: .12, g: 1, gm: 24, ras: 1 }, bajo: { n: 'Bajo', re: .06, g: 1, gm: 33 }, violin: { n: 'Violín', so: 1, re: .07, g: .85, gm: 40 }, chelo: { n: 'Chelo', so: 1, re: .08, g: .9, gm: 42 }, flauta: { n: 'Flauta', so: 1, re: .05, g: .8, gm: 73 }, trompeta: { n: 'Trompeta', so: 1, re: .04, g: .8, gm: 56 }, saxo: { n: 'Saxo', so: 1, re: .05, g: .85, gm: 65 }, organo: { n: 'Órgano', so: 1, re: .04, g: .75, gm: 19 }, armonio: { n: 'Armonio', so: 1, re: .06, g: .8, gm: 20 }, clarinete: { n: 'Clarinete', so: 1, re: .05, g: .8, gm: 71 }, arpa: { n: 'Arpa', re: .3, g: 1, gm: 46 }, xilofon: { n: 'Xilófono', re: .2, g: 1, gm: 13 }, bateria: { n: 'Batería', g: 1 } };
  const B = {}, P = {}, hz = m => 440 * 2 ** ((m - 69) / 12); let salas = new WeakMap(), seco = false; const eco = {};
  // busca el arranque real de cada nota: el mp3 agrega unos milisegundos al principio
  function ajusta(b, L, so) { /* los que se soplan o se frotan entran tarde: se saltea ese aire */ const x = b.getChannelData(0), sr = b.sampleRate; return L.map(([m, a, d, c]) => { const i0 = Math.max(0, (a - .04) * sr | 0), i1 = Math.min(x.length, (a + (so ? .7 : .3)) * sr | 0); let pk = 0; for (let i = i0; i < i1; i++) pk = Math.max(pk, Math.abs(x[i])); let i = i0; while (i < i1 && Math.abs(x[i]) < pk * (so ? .16 : .02)) i++; const t = Math.max(0, i / sr - (so ? .012 : .002)); return { m, a: t, d: Math.max(.2, a + d - t), c }; }); }
  function carga(ctx, L) { // trae y decodifica; si algo falla, la app sigue con los sonidos sintetizados
    return Promise.all(L.filter(k => Z[k]).map(k => P[k] ||= (async () => { try { const r = await fetch('snd/' + k + '.mp3'); if (!r.ok) throw 0; const b = await ctx.decodeAudioData(await r.arrayBuffer()); B[k] = { b, z: ajusta(b, Z[k], I[k].so) }; return true; } catch { setTimeout(() => delete P[k], 15000); return false; } })()));
  }
  // un poco de sala, para que no suene pegado al oído. Con el micrófono abierto se saca: la cola ensuciaría la medición
  function sala(ctx, out) {
    let s = salas.get(out); if (s) return s; const e = ctx.createGain(), w = ctx.createGain(), c = ctx.createConvolver(), sr = ctx.sampleRate, n = Math.round(sr * 1.3), b = eco[sr] || ctx.createBuffer(2, n, sr); if (!eco[sr]) for (let k = 0; k < 2; k++) { const x = b.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const u = i / n; y += (Math.random() * 2 - 1 - y) * (.55 - .4 * u); x[i] = i < 400 ? 0 : y * (1 - u) ** 3.2; } } eco[sr] = b; c.buffer = b; w.gain.value = .32; e.connect(out); e.connect(w).connect(c).connect(out); salas.set(out, s = e); return s;
  }
  function nota(ctx, out, k, m, t, d, v = .3, o = {}) { // o.b: nota a la que se desliza. Devuelve las fuentes, o null si el instrumento no cargó
    const X = B[k], q = I[k]; if (!X) return null; let z = X.z[0]; for (const y of X.z) if (Math.abs(y.m - m) < Math.abs(z.m - m)) z = y; const r = 2 ** ((m - z.m - z.c / 100) / 12), largo = z.d / r, N = [], sal = seco ? out : sala(ctx, out), V = v * q.g * 2.6, cr = .22, bucle = q.so && d > largo - .15;
    const una = (a, de, du, en) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = X.b; s.playbackRate.value = r; if (o.b != null && o.b !== m) { s.detune.setValueAtTime(0, t); s.detune.linearRampToValueAtTime((o.b - m) * 100, t + d); } g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(V, a + en); const f = Math.min(a + du, t + d); if (bucle && a + du < t + d) { g.gain.setValueAtTime(V, a + du - cr); g.gain.linearRampToValueAtTime(0, a + du); } else { g.gain.setValueAtTime(V, Math.max(a + en, f)); g.gain.setTargetAtTime(0, Math.max(a + en, f), q.re); } s.connect(g).connect(sal); s.start(a, z.a + de * r, Math.max(.05, Math.min(z.d - de * r, (f - a + q.re * 6) * r))); s.onended = () => g.disconnect(); N.push(s); };
    if (!bucle) una(t, 0, largo, q.so ? .014 : .003); else { const de = Math.min(.9, largo * .35), tr = largo - de - .12; let a = t, i = 0; while (a < t + d && i++ < 60) { const du = i > 1 ? tr : largo - .12; una(a, i > 1 ? de : 0, du, i > 1 ? cr : .014); a += du - cr; } }
    return N;
  }
  function golpe(ctx, out, k, t, v = .5) { const X = B.bateria; if (!X) return null; const i = Z.bateria.findIndex(z => z[0] === k), z = X.z[i]; if (!z) return null; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = X.b; g.gain.value = v; s.connect(g).connect(seco ? out : sala(ctx, out)); s.start(t, z.a, z.d); s.onended = () => g.disconnect(); return [s]; }
  return { I, Z, nota, golpe, carga, hay: k => !!B[k], cual: (ctx, out) => sala(ctx, out), set seco(v) { seco = v; }, get seco() { return seco; } };
})();
if (typeof module !== 'undefined') module.exports = { Sonido };

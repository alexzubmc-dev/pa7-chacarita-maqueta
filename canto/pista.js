// Tu canción: saca la voz dentro del teléfono, encuentra las notas que canta y arma la pantalla para seguirlas con la letra.
const Pista = (() => {
  const E = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // ---------- sacar la voz: borra lo que suena igual en los dos lados (el centro), salvo los graves
  function fft(N) {
    const c = new Float32Array(N / 2), s = new Float32Array(N / 2), rev = new Uint32Array(N), b = Math.log2(N); for (let i = 0; i < N / 2; i++) { c[i] = Math.cos(2 * Math.PI * i / N); s[i] = Math.sin(2 * Math.PI * i / N); } for (let i = 0; i < N; i++) { let x = i, r = 0; for (let j = 0; j < b; j++) { r = r << 1 | x & 1; x >>= 1; } rev[i] = r; }
    return (x, y, sg) => { // sg: -1 ida, 1 vuelta
      for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { let t = x[i]; x[i] = x[j]; x[j] = t; t = y[i]; y[i] = y[j]; y[j] = t; } }
      for (let L = 2; L <= N; L <<= 1) { const h = L >> 1, st = N / L; for (let i = 0; i < N; i += L) for (let k = 0, q = 0; k < h; k++, q += st) { const a = i + k, d = a + h, wr = c[q], wi = sg * s[q], tr = x[d] * wr - y[d] * wi, ti = x[d] * wi + y[d] * wr; x[d] = x[a] - tr; y[d] = y[a] - ti; x[a] += tr; y[a] += ti; } }
    };
  }
  const paso = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function cabeza(n, sr) { const b = new ArrayBuffer(44 + n * 4), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); w(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 4, true); return b; }
  async function sinVoz(L, R, sr, avisa = () => { }, sigue = () => true) {
    const N = 4096, H = N / 4, n = L.length, F = fft(N), w = new Float32Array(N), x = new Float32Array(N), y = new Float32Array(N), ol = new Float32Array(N), or = new Float32Array(N), M = N / 2 + 1, sc = new Float32Array(M), sp = new Float32Array(M), G = new Float32Array(M), b = cabeza(n, sr), out = new Int16Array(b, 44), oido = fuerza(sr, N), me = new Float32Array(M); let eM = 0, eS = 0;
    for (let i = 0; i < N; i++) w[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N); for (let k = 0; k < M; k++) G[k] = paso(k * sr / N, 110, 190);
    const pon = v => Math.max(-32768, Math.min(32767, Math.round(v * 32767))); let t = performance.now();
    for (let p = -N + H; p < n; p += H) {
      for (let i = 0; i < N; i++) { const j = p + i, on = j >= 0 && j < n; x[i] = on ? L[j] * w[i] : 0; y[i] = on ? R[j] * w[i] : 0; }
      F(x, y, -1);
      for (let k = 0; k < M; k++) {
        const q = (N - k) % N, lr = (x[k] + x[q]) / 2, li = (y[k] - y[q]) / 2, rr = (y[k] + y[q]) / 2, ri = (x[q] - x[k]) / 2;
        sc[k] = sc[k] * .5 + (lr * rr + li * ri); sp[k] = sp[k] * .5 + (lr * lr + li * li + rr * rr + ri * ri) / 2;
        const ce = paso(sc[k] / (sp[k] + 1e-12), .55, .93), g = G[k] * ce, mr = (lr + rr) / 2, mi = (li + ri) / 2; me[k] = ce * Math.hypot(mr, mi); if (G[k] > .9) { eM += mr * mr + mi * mi; eS += ((lr - rr) ** 2 + (li - ri) ** 2) / 4; }
        const a = lr - g * mr, c = li - g * mi, d = rr - g * mr, e = ri - g * mi; x[k] = a - e; y[k] = c + d; if (q !== k) { x[q] = a + e; y[q] = d - c; }
      }
      oido.cuadro(me); F(x, y, 1); const z = 1 / (N * 1.5);
      for (let i = 0; i < N; i++) { ol[i] += x[i] * w[i] * z; or[i] += y[i] * w[i] * z; }
      for (let i = 0; i < H; i++) { const j = p + i; if (j >= 0 && j < n) { out[j * 2] = pon(ol[i]); out[j * 2 + 1] = pon(or[i]); } }
      ol.copyWithin(0, H); or.copyWithin(0, H); ol.fill(0, N - H); or.fill(0, N - H);
      if (performance.now() - t > 30) { avisa(Math.max(0, p / n)); await new Promise(r => setTimeout(r)); if (!sigue()) return null; t = performance.now(); }
    }
    return { b, mono: eS < eM * .002, no: oido.notas(p0 => (p0 * H - N / 2 + H) / sr) };
  }
  // ---------- las notas que canta la voz: en cada instante busco la altura cuyos armónicos suman más en el centro,
  // sigo el camino más parejo entre instantes y lo redondeo a notas. Devuelve [[inicio, duración, midi], ...]
  const LO = 40, PS = 5, NB = 44 * PS + 1, CAL = .38, ENT = 1, PEN = .035, AL = .06, BO = 1, LAR = 1, HUE = .5; // de Mi2 a Do6, en pasos de 20 cents
  function fuerza(sr, N) {
    const Q = [], K = Math.min(N / 2 - 2, Math.floor(4500 * N / sr)), k0 = Math.ceil(75 * N / sr);
    return {
      cuadro(a) {
        const o = new Float32Array(NB);
        for (let k = k0; k < K; k++) {
          const c = a[k]; if (c < 1e-4 || c <= a[k - 1] || c < a[k + 1]) continue; const l = Math.log(a[k - 1] + 1e-9), m = Math.log(c), r = Math.log(a[k + 1] + 1e-9), f = (k + (l - r) / (2 * (l - 2 * m + r) - 1e-9)) * sr / N, w = Math.pow(c * f * f / (f * f + 62500), .6), n = 69 + 12 * Math.log2(f / 440);
          for (let h = 1, q = w; h <= 10; h++, q *= .8) { const x = (n - 12 * Math.log2(h) - LO) * PS; if (x < -2) break; for (let i = Math.max(0, Math.ceil(x - 2.5)); i <= x + 2.5 && i < NB; i++) o[i] += q * Math.cos((i - x) / 5 * Math.PI) ** 2; }
        }
        Q.push(o);
      },
      camino(cen) { // cen: el registro del que canta. Lejos de ahí cuesta más, así no salto al bajo ni a la octava
        const T = Q.length, mx = Q.map(o => Math.max(...o)), or = [...mx].sort((a, b) => a - b), ref = or[Math.floor(T * .9)] || 1, S = NB, C = new Float32Array(NB), D = new Float32Array(NB), at = Q.map(() => new Int16Array(NB + 1)); G = Float32Array.from({ length: NB }, (_, i) => cen ? AL * Math.max(0, Math.abs(LO + i / PS - cen) - 6) : 0); let mudo = 0;
        for (let t = 0; t < T; t++) {
          let bi = 0; for (let i = 1; i < S; i++) if (C[i] > C[bi]) bi = i; const B = at[t];
          for (let i = 0; i < S; i++) { let b = C[i], j = i; for (let d = 1; d <= 12; d++) { const p = d * PEN; if (i >= d && C[i - d] - p > b) { b = C[i - d] - p; j = i - d; } if (i + d < S && C[i + d] - p > b) { b = C[i + d] - p; j = i + d; } } if (C[bi] - ENT * 1.4 > b) { b = C[bi] - ENT * 1.4; j = bi; } if (mudo - ENT > b) { b = mudo - ENT; j = S; } D[i] = b + Math.min(1.2, Q[t][i] / ref) - G[i]; B[i] = j; }
          if (C[bi] - ENT > mudo) { B[S] = bi; mudo = C[bi] - ENT + CAL; } else { B[S] = S; mudo += CAL; } C.set(D);
        }
        const m = new Float32Array(T); let i = S; for (let k = 0, b = mudo; k < S; k++) if (C[k] > b) { b = C[k]; i = k; } for (let t = T - 1; t >= 0; t--) { m[t] = i === S ? 0 : LO + i / PS; i = at[t][i]; } return m;
      },
      notas(seg) { const v = this.camino().filter(x => x).sort(); return v.length ? aNotas(this.camino(v[v.length >> 1]), seg) : []; }
    };
  }
  function aNotas(m, seg) {
    const T = m.length, med = m.slice(); for (let t = 0; t < T; t++) if (m[t]) { const v = []; for (let i = Math.max(0, t - 3); i <= Math.min(T - 1, t + 3); i++) if (m[i]) v.push(m[i]); v.sort((a, b) => a - b); med[t] = v[v.length >> 1]; }
    let sx = 0, sy = 0; for (const v of med) if (v) { sx += Math.cos(2 * Math.PI * v); sy += Math.sin(2 * Math.PI * v); } const af = Math.atan2(sy, sx) / (2 * Math.PI); // cuánto se corre el disco del La 440
    const L = []; let a = -1, n = 0; const cierra = t => { if (a >= 0) L.push({ a, z: t, n }); a = -1; };
    for (let t = 0; t < T; t++) { if (!med[t]) { cierra(t); continue; } const x = med[t] - af; if (a < 0) { a = t; n = Math.round(x); } else if (Math.abs(x - n) > .65) { cierra(t); a = t; n = Math.round(x); } } cierra(T);
    for (let i = 0; i < L.length; i++) { const k = L[i], p = L[i - 1], s = L[i + 1]; if (k.z - k.a >= 5) continue; const pg = p && p.z === k.a, sg = s && s.a === k.z; if (pg && sg && p.n === s.n) { p.z = s.z; L.splice(i, 2); i--; } else if (pg && Math.abs(p.n - k.n) < 3) { p.z = k.z; L.splice(i, 1); i--; } else if (sg && Math.abs(s.n - k.n) < 3) { s.a = k.a; L.splice(i, 1); i--; } else if (k.z - k.a < 4) { L.splice(i, 1); i--; } }
    for (let i = 1; i < L.length; i++) if (L[i].n === L[i - 1].n && L[i].a - L[i - 1].z < 3) { L[i - 1].z = L[i].z; L.splice(i--, 1); }
    return L.filter(k => seg(k.z) - seg(k.a) > .11).map(k => [+seg(k.a).toFixed(3), +(seg(k.z) - seg(k.a)).toFixed(3), +(k.n + af).toFixed(2)]);
  }
  // ---------- datos y letra que ya vienen adentro del archivo
  const u32 = (d, o) => d.getUint32(o), txt = (u, e) => new TextDecoder(e).decode(u), lim = s => s.replace(/\0+$/, '').trim();
  async function etiquetas(f) {
    const r = {}; try {
      const h = new DataView(await f.slice(0, 10).arrayBuffer()), ss = (d, o) => d.getUint8(o) << 21 | d.getUint8(o + 1) << 14 | d.getUint8(o + 2) << 7 | d.getUint8(o + 3);
      if (h.byteLength === 10 && h.getUint8(0) === 73 && h.getUint8(1) === 68 && h.getUint8(2) === 51) {
        const v = h.getUint8(3), B = await f.slice(10, 10 + ss(h, 6)).arrayBuffer(), d = new DataView(B); let o = h.getUint8(5) & 64 && v > 2 ? (v === 4 ? ss(d, 0) : u32(d, 0) + 4) : 0;
        const enc = ['windows-1252', 'utf-16', 'utf-16be', 'utf-8'], K = { TIT2: 'ti', TT2: 'ti', TPE1: 'ar', TP1: 'ar' }, hl = v === 2 ? 6 : 10;
        while (v > 1 && o + hl < d.byteLength && d.getUint8(o)) {
          const id = txt(new Uint8Array(B, o, v === 2 ? 3 : 4)), n = v === 2 ? d.getUint8(o + 3) << 16 | d.getUint16(o + 4) : v === 4 ? ss(d, o + 4) : u32(d, o + 4); o += hl; if (n < 1 || o + n > d.byteLength) break; const u = new Uint8Array(B, o, n), e = u[0] & 3, an = e === 1 || e === 2 ? 2 : 1, fin = i => { while (i < n && (u[i] || (an === 2 && u[i + 1]))) i += an; return i; };
          if (K[id]) r[K[id]] = lim(txt(u.subarray(1), enc[e]).split('\0')[0]);
          if (id === 'USLT' || id === 'ULT') r.l = lim(txt(u.subarray(fin(4) + an), enc[e]));
          if (id === 'SYLT' && u[4] === 2) { let i = fin(6) + an; const L = []; while (i < n) { const z = fin(i); if (z + an + 4 > n) break; const s = txt(u.subarray(i, z), enc[e]); L.push([u32(d, o + z + an) / 1000, s]); i = z + an + 4; } const J = []; for (const [t, s] of L) { if (!J.length || /^[\r\n]/.test(s) || /[\r\n]$/.test(J.at(-1).s)) J.push({ t, s }); else J.at(-1).s += s; } if (J.length > 3) r.s = J.map(x => ({ t: x.t, s: x.s.trim() })); }
          o += n;
        }
      } else if (txt(new Uint8Array(h.buffer, 4, 4)) === 'ftyp') {
        let o = 0; while (o + 8 < f.size) { const c = new DataView(await f.slice(o, o + 16).arrayBuffer()); let n = u32(c, 0); if (n === 1) n = Number(c.getBigUint64(8)); if (n < 8) break; if (txt(new Uint8Array(c.buffer, 4, 4)) === 'moov') { const B = await f.slice(o, o + n).arrayBuffer(), d = new DataView(B), lee = (a, z, ruta) => { while (a + 8 <= z) { const m = u32(d, a), id = txt(new Uint8Array(B, a + 4, 4), 'latin1'); if (m < 8 || a + m > z) return; if (id === ruta[0]) lee(a + 8 + (id === 'meta' ? 4 : 0), a + m, ruta.slice(1)); else if (!ruta.length) { const k = { '©nam': 'ti', '©ART': 'ar', '©lyr': 'l' }[id]; if (k && m > 24) r[k] = lim(txt(new Uint8Array(B, a + 24, m - 24))); } a += m; } }; lee(8, n, ['udta', 'meta', 'ilst']); break; } o += n; }
      }
    } catch { } return r;
  }
  const limpio = s => String(s || '').replace(/[_]+/g, ' ').replace(/[([][^)\]]*(official|oficial|video|audio|lyric|letra|karaoke|visualizer|remaster|kbps|\b(?:mp3|m4a|hd|hq|4k|\d{2,3} ?k)\b)[^)\]]*[)\]]/gi, '').replace(/\s+/g, ' ').trim(), pelado = s => limpio(s).replace(/[([][^)\]]*[)\]]/g, ' ').replace(/\s(ft|feat|featuring)\b\.?.*$/i, '').replace(/\s+/g, ' ').trim() || limpio(s), llano = s => pelado(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const delNombre = n => { const s = limpio(n.replace(/\.[a-z0-9]{2,4}$/i, '')).replace(/^\d{1,2}[\s.-]+(?=\D)/, '').replace(/\s+/g, ' ').trim(), p = s.split(/\s+[-–]\s+/); return p.length > 1 ? { ar: p[0], ti: p.slice(1).join(' ') } : { ar: '', ti: s }; };
  // texto común o con tiempos [mm:ss.cc]; un renglón vacío con tiempo es una pausa
  function lee(s) {
    const of = +(s.match(/\[offset:\s*([+-]?\d+)/i)?.[1] || 0) / 1000, L = [], P = []; for (const x of s.replace(/\r\n?/g, '\n').split('\n')) { const T = [...x.matchAll(/\[(\d{1,3}):(\d{1,2}(?:[.:]\d{1,3})?)\]/g)], q = x.replace(/\[(\d|ti:|ar:|al:|by:|re:|ve:|au:|la:|id:|length:|offset:)[^\]]*\]/gi, '').replace(/<\d+:\d+[^>]*>/g, '').trim(); if (T.length) T.forEach(m => L.push({ t: Math.max(0, +m[1] * 60 + +m[2].replace(':', '.') - of), s: q })); else if (q && !/^\[[^\]]*\]$/.test(q)) P.push({ s: q }); }
    return L.length > 1 ? L.sort((a, b) => a.t - b.t) : P;
  }
  // ---------- poner los tiempos solo, con las notas que encontré en el audio
  const silabas = s => (s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[aeiouy]+/g) || []).length || 1;
  function corre(L, N) { // la letra tiene los tiempos de otra versión: busco cuánto hay que correrla para que cada línea caiga donde entra la voz
    const C = L.filter(x => x.s), fin = N.at(-1)[0] + N.at(-1)[1], n = Math.ceil(fin * 20) + 1, on = new Float32Array(n), vo = new Uint8Array(n), en = N.filter((k, i) => !i || k[0] - N[i - 1][0] - N[i - 1][1] > .2).map(k => k[0]);
    for (const t of en) for (let i = -8; i <= 8; i++) { const j = Math.round(t * 20) + i; if (j >= 0 && j < n) on[j] = Math.max(on[j], Math.exp(-i * i / 18)); } for (const k of N) for (let j = Math.max(0, Math.round(k[0] * 20)); j < (k[0] + k[1]) * 20 && j < n; j++) vo[j] = 1;
    const mira = d => { let p = 0; for (const x of C) { const j = Math.round((x.t + d) * 20); if (j < 0 || j >= n) { p -= .5; continue; } p += on[j]; for (let q = 4; q < 16; q += 3) p += (vo[j + q] || 0) * .1; for (let q = -10; q < -2; q += 3) p -= (vo[j + q] || 0) * .06; } return p / C.length; };
    let a = { p: -9 }; const Q = []; for (let d = -90; d <= 90; d += .05) { const v = mira(d); Q.push([d, v]); if (v > a.p) a = { p: v, d }; } const b = Math.max(...Q.filter(x => Math.abs(x[0] - a.d) > 1).map(x => x[1])); return { d: a.d, p: a.p, m: a.p - b };
  }
  function reparte(L, N) { // letra sin tiempos: reparto las líneas entre las entradas de la voz, según cuántas sílabas tiene cada una
    const n = L.length, J = N.length, G = N.map((k, i) => i ? Math.max(0, k[0] - N[i - 1][0] - N[i - 1][1]) : 2), ac = [0]; for (const k of N) ac.push(ac.at(-1) + k[1]); if (J < n || n < 2) return null;
    const w = L.map(x => silabas(x.s)), ro = ac[J] / w.reduce((a, b) => a + b, 0), bo = j => Math.min(1.5, G[j]) * BO, C = Array.from({ length: n }, () => new Float32Array(J).fill(1e9)), B = Array.from({ length: n }, () => new Int32Array(J));
    const largo = (i, v) => { const q = Math.log((v + .15) / (w[i] * ro + .15)); return q * q * LAR; };
    for (let j = 0; j <= J - n; j++) C[0][j] = ac[j] * .15 - bo(j);
    for (let i = 1; i < n; i++) for (let j = i; j <= J - n + i; j++) { let m = 1e9, q = 0; for (let k = j - 1, h = 0; k >= i - 1 && j - k < 90; k--) { const c = C[i - 1][k] + largo(i - 1, ac[j] - ac[k]) + h * HUE; if (c < m) { m = c; q = k; } h += Math.max(0, Math.min(3, G[k]) - .3); } C[i][j] = m - bo(j); B[i][j] = q; }
    let j = n - 1, m = 1e9; for (let k = n - 1; k < J; k++) { const c = C[n - 1][k] + largo(n - 1, ac[J] - ac[k]); if (c < m) { m = c; j = k; } } if (m > 1e8) return null; const R = Array(n); for (let i = n - 1; i >= 0; i--) { R[i] = { t: Math.max(0, +(N[j][0] - .1).toFixed(2)), s: L[i].s }; j = B[i][j]; } return R;
  }
  const conT = L => L?.length > 0 && L.every(x => x.t != null), linea = (L, t) => { let i = -1; while (i + 1 < L.length && L[i + 1].t <= t) i++; return i; };

  function acomoda(r) { // pone los tiempos si faltan. Devuelve true si pudo
    if (modo || busyV || !r.l?.length) return false;
    if (r.sd && r.du) { if (conT(r.l) && Math.abs(r.sd - r.du) > 4) { r.sy = r.l; r.l = r.l.filter(x => x.s).map(x => ({ s: x.s })); } delete r.sd; } // busqué la letra antes de saber cuánto dura la canción
    if (conT(r.l) || !(r.no?.length > 7)) return false; let L = null; const fin = r.du || r.no.at(-1)[0] + r.no.at(-1)[1] + 5;
    if (conT(r.sy)) { const o = corre(r.sy, r.no); if (o.m > .1 && o.p > .5) L = r.sy.map(x => ({ t: +(x.t + o.d).toFixed(2), s: x.s })).filter(x => x.t >= 0 && x.t < fin); }
    if (!(L?.length > 1)) L = reparte(r.l.filter(x => x.s), r.no); if (!L) return false; r.l = L; r.au = 1; return true;
  }
  const parecida = (a, b) => { const P = new Set(b.flatMap(x => llano(x.s).split(' '))), Q = a.flatMap(x => llano(x.s).split(' ')).filter(Boolean); return Q.filter(x => P.has(x)).length >= Q.length * .6; };

  // ---------- pantalla
  let R = null, vl = false, av2 = '', job = 0, raf = 0, modo = '', mk = 0, cual = 'o', V = new Map(), cand = [], ci = 0, av = '', al = '', busy = false; const $$ = s => { const f = document.getElementById('full'); return (!f.hidden && f.querySelector(s)) || document.querySelector(s); }, guarda = async () => { if (R) try { await H.idb('readwrite', o => o.put({ ...R, l: R.v || R.l, v: undefined }), 'song'); } catch { av = 'No hay espacio para guardarla: vas a tener que elegirla de nuevo.'; estado(); } };
  let H = {}; const permiso = () => { try { return localStorage.getItem('entona.letra') === '1'; } catch { return false; } };
  const caja = () => `<p id="kle" class="small soft" role="status"></p><div id="kex"></div><div id="kvo" class="chips" role="group" aria-label="Voz de la canción" style="margin:10px 0"></div><p id="kst" class="small soft" role="status"></p>`;
  function voz() { const e = $$('#kvo'); if (e) e.innerHTML = [['k', 'Sin voz'], ['o', 'Con voz']].map(([v, n]) => `<button data-a="kvoz" data-v="${v}" aria-pressed="${cual === v}" ${v === 'k' && !R?.k ? 'disabled' : ''}>${n}</button>`).join(''); }
  function boton() { const b = $$('#kgo'); if (!b) return; b.disabled = !R || busyV || modo === 'marca'; b.textContent = R && busyV ? av2 || 'Preparando' : 'Empezar'; }
  function estado() { boton(); const e = $$('#kst'); if (e) { e.textContent = av; e.hidden = !av; } const g = $$('#kle'); if (g) { g.textContent = al; g.hidden = !al; } }
  function letra() {
    const e = $$('#kar'); boton(); if (!e || !R) return; cancelAnimationFrame(raf); const L = R.l || [], T = conT(L), x = $$('#kex'), au1 = $$('#ca'); x.innerHTML = ''; if (au1) { au1.hidden = !(modo === 'marca' || (!modo && L.length && (!T || vl))); if (au1.hidden) au1.pause(); }
    if (!modo && T && !vl) { e.innerHTML = `<div class="kbox kno"><p>${R.au ? 'La letra está lista. Los tiempos los puse escuchando la canción, así que alguna línea puede ir corrida.' : 'La letra está lista.'}</p><button class="link" data-a="kver">Revisarla</button></div>`; return; }
    if (modo === 'edita') { e.innerHTML = `<label class="lab" for="ktx">Letra, un renglón por línea</label><textarea id="ktx" rows="9" placeholder="Pegá la letra acá. Si trae tiempos, como [00:12.50], también los uso.">${E(L.map(x => T ? `[${String(Math.floor(x.t / 60)).padStart(2, '0')}:${(x.t % 60).toFixed(2).padStart(5, '0')}] ${x.s}` : x.s).join('\n'))}</textarea><div class="row" style="margin-top:10px"><button class="btn" data-a="kguarda">Guardar</button><button class="link" data-a="kcierra">Cancelar</button></div>`; return; }
    if (modo === 'busca') { e.innerHTML = `<label class="lab" for="kq">Canción y artista</label><input id="kq" type="text" value="${E(porDefecto())}" autocomplete="off"><p class="small soft" style="margin:8px 0">Esto sale del teléfono: le mando solo ese texto a LRCLIB, una base pública de letras. Tu audio y tu voz no se mandan. Como cualquier página, ese sitio también ve tu conexión y la dirección de esta app. Las próximas canciones las busco sin preguntarte.</p><div class="row"><button class="btn" data-a="kbusca" ${busy ? 'disabled' : ''}>${busy ? 'Buscando' : 'Buscar'}</button><button class="link" data-a="kcierra">Cancelar</button></div>`; return; }
    if (modo === 'marca') { e.innerHTML = `<div class="kmar"><span class="lab">Línea ${Math.min(mk + 1, L.length)} de ${L.length}</span><p class="kan">${mk ? E(L[mk - 1].s) : ''}</p><p class="kah">${mk < L.length ? E(L[mk].s) : 'Terminaste'}</p><p class="kan">${E(L[mk + 1]?.s || '')}</p></div><button class="btn wide" data-a="ktap" style="min-height:84px">Acá empieza esta línea</button><div class="row" style="justify-content:center"><button class="link" data-a="kdes" ${mk ? '' : 'disabled'}>Deshacer</button><button class="link" data-a="kcierra">Cancelar</button></div>`; return; }
    if (!L.length) { e.innerHTML = `<div class="kbox kno"><p>Falta la letra. También podés cantar sin ella.</p><div class="row" style="justify-content:center"><button class="btn" data-a="kir" data-v="busca">Buscarla</button><button class="btn alt" data-a="kir" data-v="edita">Pegarla</button></div></div>`; return; }
    e.innerHTML = `${T ? '<p id="kcu" class="kcu" aria-hidden="true">&nbsp;</p>' : ''}<div class="kbox${T ? '' : ' klib'}" id="kbox" tabindex="0" role="region" aria-label="Letra">${L.map((x, i) => T ? `<button class="kl" data-a="kva" data-v="${i}">${E(x.s) || '♪'}</button>` : `<p class="kl">${E(x.s)}</p>`).join('')}</div>`; x.innerHTML = `${T ? `<div class="chips" role="group" aria-label="Correr la letra"><button data-a="kof" data-v="-0.3">Letra antes</button><button data-a="kof" data-v="0.3">Letra después</button></div>` : busyV ? '<p class="foco">Los tiempos se ponen solos cuando termine de preparar la canción.</p>' : `<p class="foco">No pude poner los tiempos solo. Escuchá la canción una vez y tocá en cada comienzo.</p><button class="btn wide alt" data-a="kir" data-v="marca">Marcar los tiempos</button>`}
    <div class="row">${T ? '<button class="link" data-a="kver">Ocultar</button><button class="link" data-a="kir" data-v="marca">Marcar a mano</button>' : ''}${cand.length > 1 ? `<button class="link" data-a="kotra">No es esta letra</button>` : ''}<button class="link" data-a="kir" data-v="edita">Editar letra</button><button class="link" data-a="kir" data-v="busca">Buscar otra</button></div>`;
    if (T) sigue();
  }
  function sigue() {
    const box = $$('#kbox'), cu = $$('#kcu'), B = [...box.children], L = R.l; let u = -2;
    (function p() { if (!box.isConnected) return; raf = requestAnimationFrame(p); const a = $$('#ca'); if (!a) return; const t = a.currentTime, i = linea(L, t);
      if (i !== u) { B[u]?.classList.remove('on'); B[u]?.removeAttribute('aria-current'); B.forEach((b, k) => b.classList.toggle('ya', k < i)); B[i]?.classList.add('on'); B[i]?.setAttribute('aria-current', 'true'); u = i; const b = B[Math.max(0, i)]; box.scrollTo({ top: b.offsetTop - box.clientHeight / 2 + b.offsetHeight / 2, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
      const pausa = i < 0 || !L[i].s, n = pausa ? L.findIndex((x, k) => k > i && x.s) : -1, f = n < 0 ? 99 : L[n].t - t, s = !a.paused && f <= 4 ? 'Entrás en ' + Math.ceil(f) : '\u00a0'; if (cu.textContent !== s) cu.textContent = s; })();
  }
  const pintaTodo = () => { voz(); estado(); letra(); };
  function fuente(v, sigueT = true) { const a = $$('#ca'); if (!a || !R) return; const t = a.currentTime, son = !a.paused, ve = a.playbackRate; cual = v === 'k' && R.k ? 'k' : 'o'; H.pone(cual === 'k' ? R.k : R.b); a.defaultPlaybackRate = a.playbackRate = ve; if (sigueT) a.addEventListener('loadedmetadata', () => { a.currentTime = Math.min(t, a.duration || t); if (son) a.play().catch(() => { }); }, { once: true }); voz(); }
  function abre(r, recien) { const nueva = R?.b !== r.b; R = r; if (!r.ti) Object.assign(r, delNombre(r.n)); r.ti = limpio(r.ti) || r.ti; r.ar = limpio(r.ar); if (r.v) { r.l = r.v; delete r.v; } if (nueva) { cand = []; av = al = ''; vl = false; } modo = ''; V = new Map(); cual = R.k ? 'k' : 'o'; H.pone(cual === 'k' ? R.k : R.b); pintaTodo(); if ((!R.no || (!R.k && !R.km)) && !busyV) procesa(); if (!recien && nueva && !conT(r.l) && permiso()) busca(porDefecto(), true); else if (acomoda(r)) { guarda(); letra(); } }
  const porDefecto = () => [pelado(R.ti), pelado(R.ar)].filter(Boolean).join(' ');
  let busyV = false;
  async function procesa() {
    const j = ++job, r = R; busyV = true; const di = s => { if (j === job) { av = s; estado(); } };
    try {
      av2 = 'Preparando'; di('La preparo una sola vez. Dejá esta pantalla abierta.'); const c = new OfflineAudioContext(2, 1, 44100), b = await c.decodeAudioData(await r.b.arrayBuffer()); r.du = b.duration; if (j !== job) return;
      if (b.duration > 600) { r.km = 1; r.no = []; di('Dura más de 10 minutos: te la dejo con voz y sin notas para no trabar el teléfono.'); return; }
      const iz = b.getChannelData(0), o = await sinVoz(iz, b.numberOfChannels > 1 ? b.getChannelData(1) : iz, b.sampleRate, p => { if (j === job) { av2 = `Preparando, ${Math.round(p * 100)} %`; boton(); } }, () => j === job); if (!o || j !== job) return;
      r.no = o.no; const hay = o.no.length > 7, no = hay ? 'Las notas las saco del audio, así que alguna puede estar mal.' : 'No encontré una melodía clara. Vas a ver tu voz, sin notas para seguir.';
      if (o.mono) { r.km = 1; di('Los dos lados suenan iguales, así que no puedo sacarle la voz' + (hay ? ' y las notas pueden salir peor' : '') + '. Probá con una versión estéreo.'); } else { r.k ||= new Blob([o.b], { type: 'audio/wav' }); di('Puede quedar un poco de eco de la voz. ' + no); if (R === r) fuente('k'); }
    } catch { r.km = 1; r.no ||= []; di('No pude preparar este archivo. Igual podés cantarle encima.'); } finally { if (j === job) { busyV = false; boton(); if (R === r) { acomoda(r); if (!modo) letra(); } await guarda(); voz(); } }
  }
  async function elige(f) {
    job++; busyV = false; av2 = ''; const e = await etiquetas(f), n = delNombre(f.name), r = { id: 'fav', n: f.name, b: f, ti: e.ti || n.ti, ar: e.ar || (e.ti ? '' : n.ar), l: e.s || (e.l ? lee(e.l) : null) }; abre(r, true); await guarda();
    if (!conT(r.l) && permiso()) { const q = porDefecto(), a = $$('#ca'); if (a && !(a.duration > 0)) await new Promise(k => { a.addEventListener('loadedmetadata', k, { once: true }); setTimeout(k, 4000); }); if (R === r) busca(q, true); }
  }
  const pon = (r, c) => { const cerca = c.syncedLyrics && (!r.du || !c.duration || Math.abs(c.duration - r.du) <= 4); delete r.au; r.sd = r.du ? 0 : c.duration; r.sy = !cerca && c.syncedLyrics ? lee(c.syncedLyrics) : null; r.l = lee(cerca ? c.syncedLyrics : c.plainLyrics || c.syncedLyrics.replace(/\[\d+:[\d.:]+\]/g, '')); al = `Letra: «${c.trackName}», de ${c.artistName}.`; modo = ''; };
  async function busca(q, solo) {
    const r = R; if (!q.trim() || busy) return; busy = true; const a = $$('#ca'); if (a?.duration > 0 && isFinite(a.duration)) r.du = a.duration; letra(); const ab = new AbortController(), to = setTimeout(() => ab.abort(), 15000);
    try { const pide = async o => { const x = await fetch('https://lrclib.net/api/search?' + new URLSearchParams(o), { signal: ab.signal }); if (!x.ok) throw 0; return x.json(); };
      const d = c => r.du && c.duration ? Math.abs(c.duration - r.du) : 5, bien = c => c.syncedLyrics && d(c) <= 4, propia = q.trim() !== porDefecto(), ti = llano(r.ti), ar = llano(r.ar), va = c => { const t = llano(c.trackName), n = llano(c.artistName); return t.includes(ti) && (!ar || n.includes(ar) || ar.includes(n) || t.includes(ar)); };
      const Q = [{ q: q.trim() }]; if (!propia) { if (r.ar) Q.push({ track_name: pelado(r.ti), artist_name: pelado(r.ar) }); if (r.ti !== pelado(r.ti)) Q.push({ q: [r.ti, r.ar].filter(Boolean).join(' ') }); Q.push({ q: pelado(r.ti) }); } // de la más precisa a la más amplia, hasta dar con una que dure lo mismo
      const L = [], ya = new Set(); for (const o of Q) { let j; try { j = await pide(o); } catch (x) { if (L.length) break; throw x; } if (R !== r) return; for (const c of j) if (!ya.has(c.id) && !c.instrumental && (c.syncedLyrics || c.plainLyrics) && (propia || va(c))) { ya.add(c.id); L.push(c); } if (L.some(bien)) break; }
      const p = c => (bien(c) ? 0 : c.syncedLyrics ? 500 : 1000) + d(c); cand = L.sort((x, y) => p(x) - p(y)).slice(0, 8); ci = 0; if (solo && r.l?.length && !(cand[0]?.syncedLyrics && parecida(r.l, lee(cand[0].syncedLyrics)))) { cand = []; return; } try { localStorage.setItem('entona.letra', '1'); } catch { } if (cand.length) { pon(r, cand[0]); await guarda(); } else al = 'No la encontré. Probá con otro título o pegala a mano.'; }
    catch { if (R === r) al = solo ? 'No pude buscar la letra. Fijate si tenés internet.' : 'No pude conectarme. Fijate si tenés internet, o pegá la letra a mano.'; } finally { clearTimeout(to); busy = false; if (R === r) { if (acomoda(r)) guarda(); estado(); letra(); } }
  }
  // ---------- la pantalla de cantar: notas en rojo que se pintan de blanco cuando las cantás
  function utiles(N, L) { // con la letra a tiempo, saco lo que suena antes de la voz y en las pausas
    if (!conT(L)) return N; const P = L.map((x, i) => x.s ? null : [x.t + .6, L[i + 1]?.t ?? 1e9]).filter(Boolean), a = L.find(x => x.s)?.t ?? 0; return N.filter(([t, d]) => t + d > a - .8 && !P.some(p => t >= p[0] && t + d <= p[1]));
  }
  let yendo = false;
  async function escena(e, mic, vuelve) {
    if (yendo || !R || busyV) return; yendo = true; const r = R, ve0 = $$('#ca')?.playbackRate || 1; $$('#ca')?.pause();
    try { H.audio(); if (mic) await H.micOn(); } catch (x) { av = H.micErr(x); estado(); $$('#kst')?.scrollIntoView({ block: 'center' }); return; } finally { yendo = false; }
    if (!$$('#kgo') || R !== r) return H.micOff(); if (!H.full.hidden || H.libreOff(true)) H.despierta(true); V = new Map();
    const { clamp, nom, nomO, ic } = H, VE = [[.6, 'Lenta'], [.8, 'Media'], [1, 'Normal']], med = L => [...L].sort((a, b) => a - b)[L.length >> 1];
    H.abre(`${H.barra(E(r.ti || 'Tu canción'), '0:00')}<p id="kcd" class="kcu" role="status"></p><canvas id="kro" role="img" aria-label="Las notas de la canción, en rojo. Se pintan de blanco cuando las cantás"></canvas><div id="kly"></div><div class="live"><span id="pt" class="soft"></span><b id="pn">–</b><span id="pc"></span></div>
    <div class="ctl"><button data-a="katr"><span class="round">−5</span>Atrás</button><button data-a="kvel"><span class="round" id="kv1"></span><span id="kv2"></span></button><button data-a="kpau"><span class="round play"></span><span id="kp2"></span></button><button data-a="kcam" ${r.k ? '' : 'disabled'}><span class="round">${ic('oreja')}</span><span id="kc2"></span></button><button data-a="kfin"><span class="round"><i class="kst"></i></span>Terminar</button></div><audio id="kca"></audio>`, 'stage');
    const a = $$('#kca'), cv = $$('#kro'), c = cv.getContext('2d'), so = (s, x) => { const q = $$(s); if (q && q.textContent !== x) q.textContent = x; }; let W, Al, rf, url, vel = Math.max(0, VE.findIndex(v => v[0] === ve0)), src = cual, L = null, T = false, N = [], pos = 0, ant = performance.now(), ult = 0, oc = 0, su = [], tr = [], son = 0, lo = null, hi = null, es = [], cy = null, sp = 14, li = -2;
    const mide = () => { const q = devicePixelRatio || 1; W = cv.clientWidth; Al = cv.clientHeight; cv.width = W * q; cv.height = Al * q; c.setTransform(q, 0, 0, q, 0, 0); }, ro = new ResizeObserver(mide);
    const pinB = () => { $$('.ctl .play').innerHTML = ic(a.paused ? 'play' : 'pausa'); so('#kp2', a.paused ? 'Seguir' : 'Pausa'); }, rit = () => { a.preservesPitch = true; a.defaultPlaybackRate = a.playbackRate = VE[vel][0]; so('#kv1', Math.round(VE[vel][0] * 100)); so('#kv2', VE[vel][1]); }, toca = () => a.play().catch(() => pinB());
    const carga = () => { const t = pos, on = !a.paused; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(src === 'k' && r.k ? r.k : r.b); a.src = url; rit(); so('#kc2', src === 'k' && r.k ? 'Sin voz' : 'Con voz'); if (t) a.addEventListener('loadedmetadata', () => { a.currentTime = t; }, { once: true }); if (on) toca(); };
    const datos = () => { if (L === r.l) return; L = r.l; T = conT(L); const vi = new Map(N.map(n => [n.t, n])); N = utiles(r.no || [], L).map(([t, d, m]) => vi.get(t) || { t, d, m, p: [], v: 0 }); li = -2; if (L?.length && !T) $$('#kly').innerHTML = `<div class="kbox klib" tabindex="0" role="region" aria-label="Letra">${L.map(x => `<p class="kl">${E(x.s)}</p>`).join('')}</div>`; }; L = 0; datos();
    const ve = () => VE[vel][0], lat = () => ((H.S.lat || 0) / 1000 + (H.ctx.outputLatency || H.ctx.baseLatency || 0) + .023) * ve();
    function mira(now) { // qué estás cantando y sobre qué nota
      const o = H.oye(), tv = pos - lat(); let m = o.midi; if (m != null) { su.push(m); if (su.length > 3) su.shift(); m = med(su); } else su = []; oyeR(m);
      const k = N.find(n => tv >= n.t - .05 && tv < n.t + n.d + .05); let ok = false, er = 0;
      if (m != null) { es.push(m); if (es.length > 9) es.shift(); if (es.length > 8 && Math.max(...es) - Math.min(...es) < 1) { const q = Math.round(med(es)); lo = lo == null ? q : Math.min(lo, q); hi = hi == null ? q : Math.max(hi, q); } if (k) oc = Math.round((m - k.m) / 12) * 12; } else es = [];
      if (k && m != null) { er = m - oc - k.m; ok = Math.abs(er) <= 1; if (ok) { const x = clamp(tv, k.t, k.t + k.d), u = k.p.at(-1); if (u && x >= u[0] && x - u[1] < .2) u[1] = Math.max(u[1], x); else k.p.push([x - k.t < .15 ? k.t : x, x]); const z = k.p.at(-1); if (k.t + k.d - z[1] < .08) z[1] = k.t + k.d; } }
      tr.push({ t: tv, m: m == null ? null : m - oc, ok }); if (tr.length > 400) tr.splice(0, 100);
      so('#pn', m == null ? '–' : nom(m)); so('#pt', k ? `Meta: ${nom(k.m)}` : ''); so('#pc', !k || m == null ? '' : ok ? 'Ahí es' : er < 0 ? 'Subí un poco' : 'Bajá un poco');
    }
    function dibuja() {
      c.clearRect(0, 0, W, Al); const px = 95, x0 = W * .3, X = t => x0 + (t - pos) * px, ver = N.filter(n => X(n.t) < W + 20 && X(n.t + n.d) > 0), ref = ver.length ? ver.map(n => n.m) : N.length ? [(N.find(n => n.t > pos) || N.at(-1)).m] : tr.filter(q => q.m != null && pos - q.t < 1.5).map(q => q.m);
      if (ref.length) { const l = Math.min(...ref), h = Math.max(...ref), md = (l + h) / 2; cy = cy == null ? md : cy + (md - cy) * .06; sp += (Math.max(13, h - l + 6) - sp) * .06; } const y0 = cy ?? 60, Y = m => Al / 2 - (m - y0) * (Al - 20) / sp, al = clamp((Al - 20) / sp * .85, 9, 26);
      c.textBaseline = 'middle'; c.lineCap = c.lineJoin = 'round'; const filas = N.length ? [...new Set(ver.map(n => n.m))] : [-6, -4, -2, 0, 2, 4, 6].map(d => Math.round(y0) + d); c.strokeStyle = '#ffffff1c'; c.lineWidth = 1; for (const m of filas) { c.beginPath(); c.moveTo(44, Y(m)); c.lineTo(W, Y(m)); c.stroke(); }
      const barra = (n, col) => { const g = Math.min(al, Math.max(5, n.d * px - 3)), a = X(n.t) + g / 2, z = Math.max(a + .1, X(n.t + n.d) - g / 2 - 3); c.strokeStyle = col; c.lineWidth = g; c.beginPath(); c.moveTo(a, Y(n.m)); c.lineTo(z, Y(n.m)); c.stroke(); };
      for (const n of ver) { barra(n, '#ff3b27'); if (n.p.length) { c.save(); c.beginPath(); for (const [a, z] of n.p) c.rect(X(a) - .5, 0, (z - a) * px + 1, Al); c.clip(); barra(n, '#fff'); c.restore(); } }
      let p = null; for (const q of tr) { const x = X(q.t); if (q.m == null || x < 0 || Math.abs(q.m - y0) > sp) { p = null; continue; } if (p && q.t >= p.t && q.t - p.t < .3 && Math.abs(q.m - p.m) < 3 && !(q.ok && p.ok)) { c.strokeStyle = N.length ? '#a9a9ad' : '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(X(p.t), Y(p.m)); c.lineTo(x, Y(q.m)); c.stroke(); } p = q; }
      c.fillStyle = '#8c8c91'; for (let y = 6; y < Al; y += 12) { c.beginPath(); c.arc(x0, y, 1.8, 0, 7); c.fill(); }
      const u = tr.at(-1); if (u?.m != null && pos - u.t < .5) { c.fillStyle = '#fff'; c.strokeStyle = '#111112'; c.lineWidth = 3; c.beginPath(); c.arc(X(u.t), clamp(Y(u.m), 9, Al - 9), 8, 0, 7); c.fill(); c.stroke(); }
      c.fillStyle = '#111112'; c.fillRect(0, 0, 42, Al); c.fillStyle = '#b4b4b8'; c.font = '600 13px Space Mono,monospace'; const ya = []; for (const m of filas) { const y = Y(m); if (ya.every(q => Math.abs(q - y) > 14)) { c.fillText(nomO(m), 5, y); ya.push(y); } }
    }
    function cuadro() {
      rf = requestAnimationFrame(cuadro); const now = performance.now(), dt = Math.min(.25, (now - ant) / 1000); ant = now; datos();
      if (!a.paused && a.readyState > 2) { son += dt; pos += dt * ve(); const e = a.currentTime - pos; pos = Math.abs(e) > .15 ? a.currentTime : pos + e * .1; } else if (a.readyState) pos = a.currentTime;
      if (!a.paused) for (const n of N) if (pos >= n.t + n.d && pos < n.t + n.d + .5) n.v = 1;
      if (mic && !a.paused && now - ult > 22) { ult = now; mira(now); } dibuja(); so('#sub', `${Math.floor(pos / 60)}:${String(Math.floor(pos % 60)).padStart(2, '0')}`);
      let f = null; const sn = N.find(n => n.t > pos), an = N.findLast(n => n.t <= pos);
      if (T) { const i = linea(L, pos), n = L.findIndex((x, k) => k > i && x.s); if (i !== li) { li = i; $$('#kly').innerHTML = `<p class="kah">${E(L[i]?.s || '') || '♪'}</p><p class="kan">${E(L[n]?.s || '')}</p>`; } if ((i < 0 || !L[i].s) && n >= 0) f = L[n].t - pos; }
      else if (sn && sn.t - (an ? an.t + an.d : 0) > 4) f = sn.t - pos;
      so('#kcd', f != null && f <= 4 && !a.paused ? 'Entrás en ' + Math.ceil(f / ve()) : '\u00a0');
    }
    function termina() {
      const Q = N.filter(n => n.v), tot = Q.reduce((s, n) => s + n.d, 0), pin = Q.reduce((s, n) => s + n.p.reduce((q, [x, z]) => q + z - x, 0), 0), pc = Math.round(100 * Math.min(1, pin / (tot || 1)));
      const nt = !mic || tot < 3 ? '' : lo == null && !pin ? '<p>Casi no te escuché. Acercá el teléfono y revisá que nada tape el micrófono.</p>' : `<p style="font-size:18px">Pintaste de blanco el <b>${pc} %</b> de las notas que sonaron.</p><p class="small">Las notas las saco del audio y alguna puede estar mal, así que tomalo como una guía. Cantar una octava más grave o más aguda también cuenta.</p>`;
      const rg = lo == null ? '' : `<p>Fuiste de ${nomO(lo)} a ${nomO(hi)}.${H.S.rango && hi >= H.S.rango.hi - 1 ? ' La canción toca tu techo: probá otra más grave.' : ''}</p>`; H.fin(e, null, son, `<h1>Eso es cantar</h1><div style="margin-top:12px">${nt}${mic ? `<p>${cuenta()}</p>` : ''}${rg}<p>Anotá qué parte te costó más: mañana empezá por ahí.</p></div>`);
    }
    H.acc = { katr: () => { const t = Math.max(0, a.currentTime - 5); a.currentTime = pos = t; tr = []; for (const n of N) if (n.t + n.d > t) { n.p = []; n.v = 0; } }, kvel: () => { vel = (vel + 1) % VE.length; rit(); }, kpau: () => { a.paused ? toca() : a.pause(); }, kcam: () => { src = src === 'k' ? 'o' : 'k'; carga(); }, kfin: termina, oculta: () => a.pause(), ...(vuelve ? { sale: vuelve } : {}) };
    H.cierra = () => { cancelAnimationFrame(rf); ro.disconnect(); a.onended = a.onplay = a.onpause = null; a.pause(); a.removeAttribute('src'); URL.revokeObjectURL(url); H.acc = {}; };
    a.onplay = a.onpause = pinB; a.onended = termina; ro.observe(cv); mide(); carga(); pinB(); toca(); cuadro();
  }
  const au = () => $$('#kca') || $$('#ca'), A = {
    kver: () => { vl = !vl; letra(); },
    kvoz: v => fuente(v), kir: v => { modo = v; if (v === 'marca') { mk = 0; R.v = R.l; R.l = R.l.filter(x => x.s).map(x => ({ s: x.s })); fuente('o', false); const a = au(); a.currentTime = 0; a.play().catch(() => { }); } letra(); },
    kcierra: () => { if (modo === 'marca') { R.l = R.v; delete R.v; au().pause(); } modo = ''; acomoda(R); letra(); }, kguarda: () => { const x = lee($$('#ktx').value); delete R.sd; if (!conT(x)) { delete R.au; R.sy = null; } R.l = x; cand = []; modo = ''; acomoda(R); guarda(); letra(); }, kbusca: () => busca($$('#kq').value),
    ktap: () => { if (mk >= R.l.length) return; R.l[mk].t = Math.max(mk ? R.l[mk - 1].t + .05 : 0, au().currentTime - .15 * au().playbackRate); mk++; if (mk === R.l.length) { delete R.v; delete R.au; modo = ''; au().pause(); al = 'Quedó marcada. Si va corrida, ajustala con los botones.'; estado(); guarda(); } letra(); },
    kdes: () => { if (mk) { mk--; const a = au(); a.currentTime = Math.max(0, R.l[mk].t - 3); delete R.l[mk].t; letra(); } }, kva: i => { au().currentTime = R.l[+i].t + .01; }, kof: v => { R.l.forEach(x => x.t = Math.max(0, x.t + +v)); guarda(); }, kotra: () => { ci = (ci + 1) % cand.length; pon(R, cand[ci]); acomoda(R); guarda(); estado(); letra(); },
  };
  // con el micrófono abierto: en qué líneas cantaste
  const oyeR = m => { const a = au(); if (!a || a.paused || !conT(R?.l)) return; const i = linea(R.l, a.currentTime); if (i < 0 || !R.l[i].s) return; V.set(i, (V.get(i) || 0) + (m == null ? 0 : 1)); }, cuenta = () => { const T = [...V.values()]; return T.length > 1 ? `Cantaste en ${T.filter(x => x > 7).length} de las ${T.length} líneas que sonaron. ` : ''; };
  return { caja, abre, elige, escena, oye: oyeR, cuenta, utiles, corre, reparte, A, sinVoz, fuerza, lee, etiquetas, delNombre, get r() { return R; }, conecta: h => H = h };
})();

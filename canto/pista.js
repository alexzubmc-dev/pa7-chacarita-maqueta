// Tu canción: saca la voz dentro del teléfono y muestra la letra al ritmo de la música.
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
    const N = 4096, H = N / 4, n = L.length, F = fft(N), w = new Float32Array(N), x = new Float32Array(N), y = new Float32Array(N), ol = new Float32Array(N), or = new Float32Array(N), M = N / 2 + 1, sc = new Float32Array(M), sp = new Float32Array(M), G = new Float32Array(M), b = cabeza(n, sr), out = new Int16Array(b, 44); let eM = 0, eS = 0;
    for (let i = 0; i < N; i++) w[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N); for (let k = 0; k < M; k++) G[k] = paso(k * sr / N, 110, 190);
    const pon = v => Math.max(-32768, Math.min(32767, Math.round(v * 32767))); let t = performance.now();
    for (let p = -N + H; p < n; p += H) {
      for (let i = 0; i < N; i++) { const j = p + i, on = j >= 0 && j < n; x[i] = on ? L[j] * w[i] : 0; y[i] = on ? R[j] * w[i] : 0; }
      F(x, y, -1);
      for (let k = 0; k < M; k++) {
        const q = (N - k) % N, lr = (x[k] + x[q]) / 2, li = (y[k] - y[q]) / 2, rr = (y[k] + y[q]) / 2, ri = (x[q] - x[k]) / 2;
        sc[k] = sc[k] * .5 + (lr * rr + li * ri); sp[k] = sp[k] * .5 + (lr * lr + li * li + rr * rr + ri * ri) / 2;
        const g = G[k] * paso(sc[k] / (sp[k] + 1e-12), .55, .93), mr = (lr + rr) / 2, mi = (li + ri) / 2; if (G[k] > .9) { eM += mr * mr + mi * mi; eS += ((lr - rr) ** 2 + (li - ri) ** 2) / 4; }
        const a = lr - g * mr, c = li - g * mi, d = rr - g * mr, e = ri - g * mi; x[k] = a - e; y[k] = c + d; if (q !== k) { x[q] = a + e; y[q] = d - c; }
      }
      F(x, y, 1); const z = 1 / (N * 1.5);
      for (let i = 0; i < N; i++) { ol[i] += x[i] * w[i] * z; or[i] += y[i] * w[i] * z; }
      for (let i = 0; i < H; i++) { const j = p + i; if (j >= 0 && j < n) { out[j * 2] = pon(ol[i]); out[j * 2 + 1] = pon(or[i]); } }
      ol.copyWithin(0, H); or.copyWithin(0, H); ol.fill(0, N - H); or.fill(0, N - H);
      if (performance.now() - t > 30) { avisa(Math.max(0, p / n)); await new Promise(r => setTimeout(r)); if (!sigue()) return null; t = performance.now(); }
    }
    return { b, mono: eS < eM * .002 };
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
  const delNombre = n => { const s = n.replace(/\.[a-z0-9]{2,4}$/i, '').replace(/[_]+/g, ' ').replace(/[([][^)\]]*(official|oficial|video|audio|lyric|letra|karaoke|hd|hq|4k|remaster|kbps)[^)\]]*[)\]]/gi, '').replace(/^\d{1,2}[\s.-]+(?=\D)/, '').replace(/\s+/g, ' ').trim(), p = s.split(/\s+[-–]\s+/); return p.length > 1 ? { ar: p[0], ti: p.slice(1).join(' ') } : { ar: '', ti: s }; };
  // texto común o con tiempos [mm:ss.cc]; un renglón vacío con tiempo es una pausa
  function lee(s) {
    const of = +(s.match(/\[offset:\s*([+-]?\d+)/i)?.[1] || 0) / 1000, L = [], P = []; for (const x of s.replace(/\r\n?/g, '\n').split('\n')) { const T = [...x.matchAll(/\[(\d{1,3}):(\d{1,2}(?:[.:]\d{1,3})?)\]/g)], q = x.replace(/\[(\d|ti:|ar:|al:|by:|re:|ve:|au:|la:|id:|length:|offset:)[^\]]*\]/gi, '').replace(/<\d+:\d+[^>]*>/g, '').trim(); if (T.length) T.forEach(m => L.push({ t: Math.max(0, +m[1] * 60 + +m[2].replace(':', '.') - of), s: q })); else if (q) P.push({ s: q }); }
    return L.length > 1 ? L.sort((a, b) => a.t - b.t) : P;
  }
  const conT = L => L?.length > 0 && L.every(x => x.t != null), linea = (L, t) => { let i = -1; while (i + 1 < L.length && L[i + 1].t <= t) i++; return i; };

  // ---------- pantalla
  let R = null, job = 0, raf = 0, modo = '', mk = 0, cual = 'o', V = new Map(), cand = [], ci = 0, av = '', al = '', busy = false; const $$ = s => document.querySelector(s), guarda = async () => { if (R) try { await H.idb('readwrite', o => o.put({ ...R, l: R.v || R.l, v: undefined }), 'song'); } catch { av = 'No hay espacio para guardarla: vas a tener que elegirla de nuevo.'; estado(); } };
  let H = {}; const permiso = () => { try { return localStorage.getItem('entona.letra') === '1'; } catch { return false; } };
  const caja = () => `<p id="kle" class="small soft" role="status"></p><div id="kex"></div><div id="kvo" class="chips" role="group" aria-label="Voz de la canción" style="margin:10px 0"></div><p id="kst" class="small soft" role="status"></p>`;
  function voz() { const e = $$('#kvo'); if (e) e.innerHTML = [['k', 'Sin voz'], ['o', 'Con voz']].map(([v, n]) => `<button data-a="kvoz" data-v="${v}" aria-pressed="${cual === v}" ${v === 'k' && !R?.k ? 'disabled' : ''}>${n}</button>`).join(''); }
  function estado() { const e = $$('#kst'); if (e) { e.textContent = av; e.hidden = !av; } const g = $$('#kle'); if (g) { g.textContent = al; g.hidden = !al; } }
  function letra() {
    const e = $$('#kar'); if (!e || !R) return; cancelAnimationFrame(raf); const L = R.l || [], T = conT(L), x = $$('#kex'); x.innerHTML = '';
    if (modo === 'edita') { e.innerHTML = `<label class="lab" for="ktx">Letra, un renglón por línea</label><textarea id="ktx" rows="9" placeholder="Pegá la letra acá. Si trae tiempos, como [00:12.50], también los uso.">${E(L.map(x => T ? `[${String(Math.floor(x.t / 60)).padStart(2, '0')}:${(x.t % 60).toFixed(2).padStart(5, '0')}] ${x.s}` : x.s).join('\n'))}</textarea><div class="row" style="margin-top:10px"><button class="btn" data-a="kguarda">Guardar</button><button class="link" data-a="kcierra">Cancelar</button></div>`; return; }
    if (modo === 'busca') { e.innerHTML = `<label class="lab" for="kq">Canción y artista</label><input id="kq" type="text" value="${E([R.ti, R.ar].filter(Boolean).join(' '))}" autocomplete="off"><p class="small soft" style="margin:8px 0">Esto sale del teléfono: le mando solo ese texto a LRCLIB, una base pública de letras. Tu audio y tu voz no se mandan. Como cualquier página, ese sitio también ve tu conexión y la dirección de esta app. Las próximas canciones las busco sin preguntarte.</p><div class="row"><button class="btn" data-a="kbusca" ${busy ? 'disabled' : ''}>${busy ? 'Buscando' : 'Buscar'}</button><button class="link" data-a="kcierra">Cancelar</button></div>`; return; }
    if (modo === 'marca') { e.innerHTML = `<div class="kmar"><span class="lab">Línea ${Math.min(mk + 1, L.length)} de ${L.length}</span><p class="kan">${mk ? E(L[mk - 1].s) : ''}</p><p class="kah">${mk < L.length ? E(L[mk].s) : 'Terminaste'}</p><p class="kan">${E(L[mk + 1]?.s || '')}</p></div><button class="btn wide" data-a="ktap" style="min-height:84px">Acá empieza esta línea</button><div class="row" style="justify-content:center"><button class="link" data-a="kdes" ${mk ? '' : 'disabled'}>Deshacer</button><button class="link" data-a="kcierra">Cancelar</button></div>`; return; }
    if (!L.length) { e.innerHTML = `<div class="kbox kno"><p>Falta la letra.</p><div class="row" style="justify-content:center"><button class="btn" data-a="kir" data-v="busca">Buscarla</button><button class="btn alt" data-a="kir" data-v="edita">Pegarla</button></div></div>`; return; }
    e.innerHTML = `${T ? '<p id="kcu" class="kcu" aria-hidden="true">&nbsp;</p>' : ''}<div class="kbox${T ? '' : ' klib'}" id="kbox" tabindex="0" role="region" aria-label="Letra">${L.map((x, i) => T ? `<button class="kl" data-a="kva" data-v="${i}">${E(x.s) || '♪'}</button>` : `<p class="kl">${E(x.s)}</p>`).join('')}</div>`; x.innerHTML = `${T ? `<div class="chips" role="group" aria-label="Correr la letra"><button data-a="kof" data-v="-0.3">Letra antes</button><button data-a="kof" data-v="0.3">Letra después</button></div>` : `<p class="foco">Todavía no sabe cuándo entra cada línea. Escuchá la canción una vez y tocá en cada comienzo.</p><button class="btn wide alt" data-a="kir" data-v="marca">Marcar los tiempos</button>`}
    <div class="row">${cand.length > 1 ? `<button class="link" data-a="kotra">No es esta letra</button>` : ''}<button class="link" data-a="kir" data-v="edita">Editar letra</button><button class="link" data-a="kir" data-v="busca">Buscar otra</button></div>`;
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
  function abre(r) { const nueva = R?.b !== r.b; R = r; if (!r.ti) Object.assign(r, delNombre(r.n)); if (r.v) { r.l = r.v; delete r.v; } if (nueva) { cand = []; av = al = ''; } modo = ''; V = new Map(); cual = R.k ? 'k' : 'o'; H.pone(cual === 'k' ? R.k : R.b); pintaTodo(); if (!R.k && !R.km && !busyV) procesa(); }
  let busyV = false;
  async function procesa() {
    const j = ++job, r = R; busyV = true; const di = s => { if (j === job) { av = s; estado(); } };
    try {
      di('Preparando la canción…'); const c = new OfflineAudioContext(2, 1, 44100), b = await c.decodeAudioData(await r.b.arrayBuffer()); r.du = b.duration; if (j !== job) return;
      if (b.duration > 600) { r.km = 1; di('Dura más de 10 minutos: te la dejo con voz para no trabar el teléfono.'); return; } if (b.numberOfChannels < 2) { r.km = 1; di('Este archivo es mono: tiene los dos lados iguales y no puedo separar la voz. Probá con una versión estéreo o una de karaoke.'); return; }
      const o = await sinVoz(b.getChannelData(0), b.getChannelData(1), b.sampleRate, p => di(`Sacando la voz, ${Math.round(p * 100)} %. Mientras tanto podés escucharla.`), () => j === job); if (!o || j !== job) return;
      if (o.mono) { r.km = 1; di('Los dos lados suenan iguales y no puedo separar la voz. Probá con una versión estéreo o una de karaoke.'); } else { r.k = new Blob([o.b], { type: 'audio/wav' }); di('Listo. Puede quedar un poco de eco de la voz.'); if (R === r) fuente('k'); }
    } catch { r.km = 1; di('No pude sacarle la voz a este archivo. Igual podés cantarle encima.'); } finally { if (j === job) { busyV = false; await guarda(); voz(); } }
  }
  async function elige(f) {
    job++; busyV = false; const e = await etiquetas(f), n = delNombre(f.name), r = { id: 'fav', n: f.name, b: f, ti: e.ti || n.ti, ar: e.ar || (e.ti ? '' : n.ar), l: e.s || (e.l ? lee(e.l) : null) }; abre(r); await guarda();
    if (!conT(r.l) && permiso()) { const q = [r.ti, r.ar].filter(Boolean).join(' '), a = $$('#ca'); if (a && !(a.duration > 0)) await new Promise(k => { a.addEventListener('loadedmetadata', k, { once: true }); setTimeout(k, 4000); }); if (R === r) busca(q, true); }
  }
  const pon = (r, c) => { const cerca = c.syncedLyrics && (!r.du || !c.duration || Math.abs(c.duration - r.du) <= 4); r.l = lee(cerca ? c.syncedLyrics : c.plainLyrics || c.syncedLyrics.replace(/\[\d+:[\d.:]+\]/g, '')); al = `Letra: «${c.trackName}», de ${c.artistName}.${cerca ? '' : ' Es de otra versión, así que hay que marcar los tiempos.'}`; modo = ''; };
  async function busca(q, solo) {
    const r = R; if (!q.trim() || busy) return; busy = true; const a = $$('#ca'); if (a?.duration > 0 && isFinite(a.duration)) r.du = a.duration; letra(); const ab = new AbortController(), to = setTimeout(() => ab.abort(), 15000);
    try { const x = await fetch('https://lrclib.net/api/search?q=' + encodeURIComponent(q.trim()), { signal: ab.signal }); if (!x.ok) throw 0; const L = (await x.json()).filter(c => !c.instrumental && (c.syncedLyrics || c.plainLyrics)); if (R !== r) return; const d = c => r.du && c.duration ? Math.abs(c.duration - r.du) : 5, p = c => (c.syncedLyrics && d(c) <= 4 ? 0 : 1000) + d(c); cand = L.sort((x, y) => p(x) - p(y)).slice(0, 8); ci = 0; if (solo && r.l?.length && !(cand[0]?.syncedLyrics && d(cand[0]) <= 4)) { cand = []; return; } try { localStorage.setItem('entona.letra', '1'); } catch { } if (cand.length) { pon(r, cand[0]); await guarda(); } else al = 'No la encontré. Probá con otro título o pegala a mano.'; }
    catch { if (R === r) al = solo ? 'No pude buscar la letra. Fijate si tenés internet.' : 'No pude conectarme. Fijate si tenés internet, o pegá la letra a mano.'; } finally { clearTimeout(to); busy = false; if (R === r) { estado(); letra(); } }
  }
  const au = () => $$('#ca'), A = {
    kvoz: v => fuente(v), kir: v => { modo = v; if (v === 'marca') { mk = 0; R.v = R.l; R.l = R.l.filter(x => x.s).map(x => ({ s: x.s })); const a = au(); a.currentTime = 0; a.play().catch(() => { }); } letra(); },
    kcierra: () => { if (modo === 'marca') { R.l = R.v; delete R.v; au().pause(); } modo = ''; letra(); }, kguarda: () => { R.l = lee($$('#ktx').value); cand = []; modo = ''; guarda(); letra(); }, kbusca: () => busca($$('#kq').value),
    ktap: () => { if (mk >= R.l.length) return; R.l[mk].t = Math.max(mk ? R.l[mk - 1].t + .05 : 0, au().currentTime - .15 * au().playbackRate); mk++; if (mk === R.l.length) { delete R.v; modo = ''; al = 'Quedó marcada. Si va corrida, ajustala con los botones.'; estado(); guarda(); } letra(); },
    kdes: () => { if (mk) { mk--; const a = au(); a.currentTime = Math.max(0, R.l[mk].t - 3); delete R.l[mk].t; letra(); } }, kva: i => { au().currentTime = R.l[+i].t + .01; }, kof: v => { R.l.forEach(x => x.t = Math.max(0, x.t + +v)); guarda(); }, kotra: () => { ci = (ci + 1) % cand.length; pon(R, cand[ci]); guarda(); estado(); letra(); },
  };
  // con el micrófono abierto: en qué líneas cantaste
  const oye = m => { const a = au(); if (!a || a.paused || !conT(R?.l)) return; const i = linea(R.l, a.currentTime); if (i < 0 || !R.l[i].s) return; V.set(i, (V.get(i) || 0) + (m == null ? 0 : 1)); }, cuenta = () => { const T = [...V.values()]; return T.length > 1 ? `Cantaste en ${T.filter(x => x > 7).length} de las ${T.length} líneas que sonaron. ` : ''; };
  return { caja, abre, elige, oye, cuenta, A, sinVoz, lee, etiquetas, delNombre, get r() { return R; }, conecta: h => H = h };
})();

// Salidas: MIDI para seguir en FL y WAV para escuchar en cualquier lado.
const Exporta = (() => {
  const vlq = n => { const b = [n & 127]; while (n >>= 7) b.unshift(n & 127 | 128); return b; }, tx = s => [...new TextEncoder().encode(s)], u32 = n => [n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255];
  const pistaM = L => { const b = L.flat(); return [77, 84, 114, 107, ...u32(b.length), ...b]; }, meta = (d, t, x) => [...vlq(d), 255, t, ...vlq(x.length), ...x];
  // una pista por canal; la canción entera si está en modo Song
  function notasDe(P, id) { const L = [], mete = (p, off) => { for (const n of p.N[id] || []) if (!n.m && n.t < p.bars * 16) L.push({ t: n.t + off, l: n.l, p: n.p, v: n.v }); }; if (P.modo === 'song' && P.lista.length) { for (const c of P.lista) if (!c.m && !P.trm?.[c.tr]) mete(P.pats[c.p], c.b * 16); } else mete(P.pats[P.pat], 0); return L; }
  function midi(P) {
    const K = 24, q = Math.round(6e7 / P.bpm), T = [pistaM([meta(0, 3, tx('Zub16')), meta(0, 81, [q >> 16 & 255, q >> 8 & 255, q & 255]), meta(0, 88, [4, 2, 24, 8]), ...(P.modo === 'song' ? P.marc.reduce((a, m) => { a.push(meta((m.b * 16 - (a.k || 0)) * K, 6, tx(m.n))); a.k = m.b * 16; return a; }, []) : []), meta(0, 47, [])])];
    P.ch.forEach((c, i) => { const N = notasDe(P, c.id); if (!N.length) return; const k = i % 16, ev = N.flatMap(n => [[Math.max(0, Math.round(n.t * K)), 1, n.p, Math.max(1, Math.round(n.v * 127))], [Math.max(1, Math.round((n.t + n.l) * K) - 1), 0, n.p, 0]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); let u = 0; T.push(pistaM([meta(0, 3, tx(c.n)), ...ev.map(([t, on, p, v]) => { const r = [...vlq(t - u), (on ? 144 : 128) | k, p, v]; u = t; return r; }), meta(0, 47, [])])); });
    return new Uint8Array([77, 84, 104, 100, 0, 0, 0, 6, 0, 1, T.length >> 8, T.length & 255, 0, K * 4, ...T.flat()]);
  }
  function wav(b) { const n = b.length, a = new DataView(new ArrayBuffer(44 + n * 4)), s = (o, t) => [...t].forEach((c, i) => a.setUint8(o + i, c.charCodeAt(0))), L = b.getChannelData(0), R = b.getChannelData(1); s(0, 'RIFF'); a.setUint32(4, 36 + n * 4, true); s(8, 'WAVEfmt '); a.setUint32(16, 16, true); a.setUint16(20, 1, true); a.setUint16(22, 2, true); a.setUint32(24, b.sampleRate, true); a.setUint32(28, b.sampleRate * 4, true); a.setUint16(32, 4, true); a.setUint16(34, 16, true); s(36, 'data'); a.setUint32(40, n * 4, true); for (let i = 0, o = 44; i < n; i++, o += 4) { a.setInt16(o, Math.max(-1, Math.min(1, L[i])) * 32767, true); a.setInt16(o + 2, Math.max(-1, Math.min(1, R[i])) * 32767, true); } return a.buffer; }
  let dl; const claudeDl = () => dl ||= (window.claude?.use ? Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(r, 4000, null))]).catch(() => null) : Promise.resolve(null));
  if (window.claude?.use) claudeDl();
  async function baja(nombre, datos, tipo) { const b = new Blob([datos], { type: tipo }), d = await claudeDl(); if (d) { try { await d.save({ filename: nombre, data: b }); return true; } catch { return false; } } if (window.claude?.use) return null; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2e4); return true; }
  const limpio = s => (s || 'zub16').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w -]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'zub16';
  return { midi, wav, baja, limpio, notasDe };
})();

// Detector de tono (YIN). Recibe muestras Float32 y devuelve {hz, midi, rms, clear}.
// midi es fraccionario: 60 = Do4, 60.5 = 50 cents arriba. midi = null si no hay voz clara.
const Pitch = (() => {
  const FMIN = 65, FMAX = 1200, GATE = 0.004;
  let d = new Float32Array(0);
  function detect(x, sr, o = {}) { // o.gate, o.lim y o.mar: más oído para sonidos tapados o cortados, como el sorbete y el brrr
    let e = 0;
    for (let i = 0; i < x.length; i++) e += x[i] * x[i];
    const rms = Math.sqrt(e / x.length), none = { hz: 0, midi: null, rms, clear: 0 };
    if (rms < (o.gate || GATE)) return none;
    const tMax = Math.min(Math.floor(sr / FMIN), Math.floor(x.length * 0.55)), tMin = Math.floor(sr / FMAX), W = x.length - tMax;
    if (d.length < tMax + 1) d = new Float32Array(tMax + 1);
    let run = 0, tau = -1, best = 1, bestT = -1;
    d[0] = 1;
    for (let t = 1; t <= tMax; t++) {
      let s = 0;
      for (let i = 0; i < W; i++) { const v = x[i] - x[i + t]; s += v * v; }
      run += s;
      d[t] = run > 0 ? s * t / run : 1;
      if (t > tMin && d[t] < best) { best = d[t]; bestT = t; }
      // primer valle bajo el umbral: evita saltar a la octava de abajo
      if (t > tMin + 1 && d[t - 1] < 0.14 && d[t] >= d[t - 1] && (tau < 0 || d[t - 1] < d[tau])) tau = t - 1;
      if (tau > 0 && t > tau * 1.3) break; // un valle mejor muy cerca le gana a un rizo
    }
    if (tau < 0) { if (best > (o.lim || 0.25) || bestT >= tMax) return none; tau = bestT; }
    if (o.mar) for (let t = tMin + 2, m = d[tau] + o.mar; t < tau * 0.8; t++) if (d[t] <= m && d[t] < d[t - 1] && d[t] <= d[t + 1]) { // con soplido gana la octava de abajo: vale el primer valle parecido
      let k = t; for (let j = t + 1; j < t * 1.25; j++) if (d[j] < d[k]) k = j;
      tau = k; break;
    }
    let p = tau;
    if (tau > 1 && tau < tMax) {
      const a = d[tau - 1], b = d[tau], c = d[tau + 1] || b, q = a - 2 * b + c;
      if (q > 0 && Math.abs(a - c) < 2 * q) p = tau + (a - c) / (2 * q);
    }
    const hz = sr / p;
    if (hz < FMIN || hz > FMAX) return none;
    return { hz, midi: 69 + 12 * Math.log2(hz / 440), rms, clear: 1 - d[tau] };
  }
  return { detect };
})();
if (typeof module !== 'undefined') module.exports = Pitch;

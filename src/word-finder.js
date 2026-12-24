// Finds short spoken orders in a stream of microphone blocks.
/** Voices hum at a steady pitch; clatter, wind and hiss do not. */
export function hums(b, rate) {
  const k = Math.max(1, Math.round(rate / 12000)), n = Math.floor(b.length / k), x = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < k; j++) s += b[i * k + j]; x[i] = s / k; }
  const r = rate / k, lo = Math.floor(r / 500), hi = Math.min(n - 60, Math.ceil(r / 90)); let best = 0;
  for (let l = lo; l <= hi; l++) { let c = 0, a = 1e-9, d = 1e-9; for (let i = 0; i + l < n; i++) { c += x[i] * x[i + l]; a += x[i] * x[i]; d += x[i + l] * x[i + l]; } best = Math.max(best, c / Math.sqrt(a * d)); }
  return best > 0.5;
}
const LONGEST = 2.6, PAUSE = 0.38, LEAD = 0.35;
export class WordFinder {
  constructor(rate, size = 1024) { this.rate = rate; this.block = size / rate; this.t = 0; this.past = []; this.floor = 0.004; this.before = []; this.said = null; this.sent = -99; this.misses = 0; }
  reset() { this.said = null; this.before = []; }
  get hearing() { return !!this.said && this.voiced >= 2; }
  /** Feed one block. Returns the blocks of a finished phrase, or null. `strict` asks for a louder voice; `raw` is how loud the block was with the game still in it. */
  push(data, strict = false, raw = 0) {
    let e = 0; for (const v of data) e += v * v; e = Math.sqrt(e / data.length); this.t += this.block;
    // Background = the middle level of the last three seconds, so steady music counts as background and a word does not
    this.past.push(e); if (this.past.length * this.block > 3) this.past.shift();
    if ((this.n = (this.n ?? 0) + 1) % 6 === 0) { const s = [...this.past].sort((a, b) => a - b); this.floor = s[Math.floor(s.length * 0.55)]; }
    const start = Math.max(0.0035, this.floor * (strict ? 3 : 2));
    if (!this.said) {
      this.before.push(data); if (this.before.length * this.block > LEAD) this.before.shift();
      if (e > start) { this.said = this.before; this.before = []; this.quiet = 0; this.loud = this.voiced = this.hers = this.all = 0; this.peak = e; }
      return null;
    }
    this.said.push(data); this.peak = Math.max(this.peak, e);
    if (e > Math.max(0.003, this.floor * 1.7, this.peak * 0.16)) { this.quiet = 0; this.hers += e; this.all += Math.max(e, raw); this.loud += this.block; if (hums(data, this.rate)) this.voiced++; } else this.quiet += this.block;
    const long = this.said.length * this.block > LONGEST; if (this.quiet < PAUSE && !long) return null;
    const parts = this.said, ok = this.loud > 0.09 && this.voiced >= 2 && this.hers > 0.25 * this.all, gap = long ? 4 : this.misses > 4 ? 1.5 : 0; this.said = null; this.before = parts.slice(-Math.round(LEAD / this.block));
    if (!ok || this.t - this.sent < gap) return null; this.sent = this.t; return parts;
  }
}

// Tells the game's own sounds, coming back through the microphone, from her voice.
// It never looks at words: it compares what the microphone hears with what the game is playing.
/** How alike two loudness curves are, 0..1, allowing the microphone to lag by up to `lag` steps. `own` starts `lag` steps early. */
export function alike(mic, own, lag = 14) {
  const calm = a => a.map((_, i) => Math.sqrt((a[Math.max(0, i - 1)] + a[i] + a[Math.min(a.length - 1, i + 1)]) / 3)), m = calm(mic), o = calm(own), n = m.length; let best = 0;
  if (n < 6 || Math.max(...own) < 0.004) return 0;
  for (let l = 0; l <= lag; l++) {
    const at = own.length - n - l; if (at < 0) break; let sm = 0, so = 0; for (let i = 0; i < n; i++) { sm += m[i]; so += o[at + i]; } sm /= n; so /= n;
    let c = 0, a = 1e-12, b = 1e-12; for (let i = 0; i < n; i++) { const x = m[i] - sm, y = o[at + i] - so; c += x * y; a += x * x; b += y * y; } best = Math.max(best, c / Math.sqrt(a * b));
  }
  return best;
}
/** Listens along with the microphone and learns how loudly the game comes back into it. */
export class SelfEar {
  constructor(step) { this.lag = Math.max(2, Math.ceil(0.3 / step)); this.keep = Math.ceil(12 / step); this.mic = []; this.own = []; this.gain = null; this.n = 0; }
  push(mic, own) {
    this.mic.push(mic); this.own.push(own); if (this.mic.length > this.keep) { this.mic.shift(); this.own.shift(); }
    if (++this.n % 20) return; const r = []; for (let i = this.lag; i < this.mic.length; i += 2) { const o = this.near(i); if (o > 0.008) r.push(this.mic[i] / o); } if (r.length > 40) this.gain = r.sort((a, b) => a - b)[Math.floor(r.length * 0.6)];
  }
  /** The loudest the game was in the moment before step i. */
  near(i) { let o = 0; for (let k = Math.max(0, i - this.lag); k <= i; k++) o = Math.max(o, this.own[k]); return o; }
  /** The last `n` steps: { like: 0..1, mine: true when the game alone is loud enough to explain them }. */
  judge(n) {
    const from = Math.max(0, this.mic.length - n), mic = this.mic.slice(from), like = alike(mic, this.own.slice(Math.max(0, from - this.lag)), this.lag); let over = 0, loud = 0; const top = Math.max(...mic) * 0.35;
    if (this.gain !== null) for (let i = from; i < this.mic.length; i++) if (this.mic[i] > top) { loud++; if (this.mic[i] > this.near(i) * this.gain * 2.2 + 0.003) over++; }
    return { like, mine: loud > 0 && over / loud < 0.25 };
  }
  /** Is this phrase the game itself? A clear order needs stronger proof before it is dropped. */
  isGame(n, order = false) { const { like, mine } = this.judge(n); return order ? like > 0.93 || (mine && like > 0.6) : like > 0.72 || mine; }
}

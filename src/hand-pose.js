// Hand shapes, shared with another project of ours, plus the two signals
// this game uses: a still, upright palm stops the train; a waving palm whistles.
const gap = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 0.75);
export function describe(p) {
  const d = (a, b) => gap(p[a], p[b]), span = Math.max(0.015, d(0, 9), d(5, 17));
  const fingers = [8, 12, 16, 20].every(t => d(t, 0) > d(t - 2, 0) * 1.18 && d(t, t - 3) > span * 0.55);
  return { palm: fingers && d(4, 8) / span >= 0.27 && p[12].y < p[0].y - span * 0.6, x: p[9].x, y: p[9].y, span };
}
export class HandSignals {
  constructor() { this.reset(); }
  reset() { this.seen = -Infinity; this.palm = this.waving = this.stopped = false; this.turns = []; this.dir = 0; this.origin = this.rest = this.since = 0; }
  /** hands: lists of 21 points. Returns 'stop' once per held palm; `waving` and `palm` stay readable. */
  sample(hands, now) {
    const h = hands.map(describe).filter(h => h.palm).sort((a, b) => b.span - a.span)[0];
    if (!h) { if (now - this.seen > 350) this.reset(); else if (this.turns.length && now - this.turns.at(-1) > 700) this.waving = false; return null; }
    if (!this.palm) { this.reset(); this.palm = true; this.origin = this.rest = h.x; this.since = now; }
    this.seen = now;
    // Waving: the palm sweeps one way, then back, then again
    const far = Math.max(0.05, h.span * 0.35), dx = h.x - this.origin;
    if (Math.sign(dx) === this.dir) this.origin = h.x; // keep following a sweep to its end
    else if (Math.abs(dx) > far) { this.dir = Math.sign(dx); this.origin = h.x; this.turns.push(now); }
    this.turns = this.turns.filter(t => now - t < 1700); this.waving = this.turns.length >= 3 && now - this.turns.at(-1) < 700;
    // Stop: the palm stays put
    if (Math.abs(h.x - this.rest) > Math.max(0.03, h.span * 0.2)) { this.rest = h.x; this.since = now; }
    if (!this.stopped && !this.waving && now - this.since > 500) { this.stopped = true; return 'stop'; }
    return null;
  }
}

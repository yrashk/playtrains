// Takes the game's own sound out of the microphone. We know exactly what is played, so this learns how the room carries it back
// and subtracts it (a frequency-domain Kalman filter: it keeps learning while she speaks), then turns down what is still left of it,
// only at the pitches where the game is sounding. Runs beside the sound engine as an AudioWorklet; the class also works alone, for tests.
const B = 256, N = 512, K = 257;
const COS = new Float64Array(N / 2), SIN = new Float64Array(N / 2), REV = new Uint16Array(N), WIN = new Float64Array(N);
for (let i = 0; i < N / 2; i++) { COS[i] = Math.cos(2 * Math.PI * i / N); SIN[i] = Math.sin(2 * Math.PI * i / N); }
for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < 9; b++) r |= ((i >> b) & 1) << (8 - b); REV[i] = r; WIN[i] = Math.sin(Math.PI * (i + 0.5) / N); }
function fft(re, im) {
  for (let i = 0; i < N; i++) { const j = REV[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= N; len <<= 1) for (let h = len >> 1, st = N / len, i = 0; i < N; i += len) for (let j = 0; j < h; j++) {
    const c = COS[j * st], s = -SIN[j * st], a = i + j, b = a + h, x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y;
  }
}
/** Back to sound from the lower half of a spectrum; the result is left in re. */
function back(re, im) { im[0] = im[K - 1] = 0; for (let k = 1; k < K - 1; k++) { re[N - k] = re[k]; im[N - k] = im[k]; im[k] = -im[k]; } fft(re, im); for (let i = 0; i < N; i++) re[i] /= N; }
const D = n => new Float64Array(n);

export class Canceller {
  constructor(rate) {
    const M = (this.M = Math.ceil(0.4 * rate / B)); // the sound may take up to 0.4 s to come back
    this.X = Array.from({ length: M }, () => [D(K), D(K)]); this.W = Array.from({ length: M }, () => [D(K), D(K)]); this.P = Array.from({ length: M }, () => D(K).fill(1)); this.at = 0; this.turn = 0;
    this.re = D(N); this.im = D(N); this.near = D(K); this.sum = D(K); this.x0 = D(B); this.e0 = D(B); this.e = D(B); this.tail = D(B); this.out = new Float32Array(B);
    this.held = Array.from({ length: 12 }, () => D(K)); this.hAt = 0; this.own = D(K); this.leak = D(K).fill(0); this.seen = new Uint16Array(K); this.gain = D(K).fill(1); this.pow = D(K); this.ey = this.ee = 0; this.active = 0;
  }
  /** One block from the microphone and the same block of what the game played. Returns what is left: her. */
  push(mic, own) {
    const { M, X, W, P, re, im, near, sum, e } = this; this.at = (this.at + M - 1) % M; const now = X[this.at]; let loud = 0;
    for (let i = 0; i < B; i++) { re[i] = this.x0[i]; re[i + B] = own[i]; loud += own[i] * own[i]; } im.fill(0); fft(re, im); for (let k = 0; k < K; k++) { now[0][k] = re[k]; now[1][k] = im[k]; }
    // 1. What should come back, and what is left without it
    re.fill(0); im.fill(0); for (let p = 0; p < M; p++) { const [a, b] = X[(this.at + p) % M], [c, d] = W[p]; for (let k = 0; k < K; k++) { re[k] += a[k] * c[k] - b[k] * d[k]; im[k] += a[k] * d[k] + b[k] * c[k]; } } back(re, im);
    let ey = 0, ee = 0; for (let i = 0; i < B; i++) { e[i] = mic[i] - re[i + B]; ey += mic[i] * mic[i]; ee += e[i] * e[i]; } this.ey += 0.06 * (ey - this.ey); this.ee += 0.06 * (ee - this.ee);
    // 2. Learn from the difference
    for (let i = 0; i < B; i++) { re[i] = 0; re[i + B] = e[i]; } im.fill(0); fft(re, im); const er = this.er ??= D(K), ei = this.ei ??= D(K); er.set(re.subarray(0, K)); ei.set(im.subarray(0, K));
    for (let k = 0; k < K; k++) { near[k] += 0.12 * (er[k] * er[k] + ei[k] * ei[k] - near[k]); sum[k] = near[k] + 1e-7; }
    for (let p = 0; p < M; p++) { const [a, b] = X[(this.at + p) % M], q = P[p]; for (let k = 0; k < K; k++) sum[k] += q[k] * (a[k] * a[k] + b[k] * b[k]); }
    for (let p = 0; p < M; p++) { const [a, b] = X[(this.at + p) % M], [c, d] = W[p], q = P[p]; for (let k = 0; k < K; k++) { const u = q[k] / sum[k]; c[k] += u * (a[k] * er[k] + b[k] * ei[k]); d[k] += u * (a[k] * ei[k] - b[k] * er[k]); q[k] = 0.9994 * (1 - 0.5 * u * (a[k] * a[k] + b[k] * b[k])) * q[k] + 0.0006 * (c[k] * c[k] + d[k] * d[k]) + 1e-9; } }
    for (let j = 0; j < 3; j++) { const [c, d] = W[(this.turn = (this.turn + 1) % M)]; re.fill(0); im.fill(0); re.set(c); im.set(d); back(re, im); im.fill(0); re.fill(0, B); fft(re, im); c.set(re.subarray(0, K)); d.set(im.subarray(0, K)); }
    if (this.ee > this.ey * 1.6) { for (const w of W) { w[0].fill(0); w[1].fill(0); } for (const q of P) q.fill(1); this.ee = this.ey; } // it went astray: start over
    if (this.ee > this.ey) for (let i = 0; i < B; i++) e[i] = mic[i];
    // 3. Turn down what remains: per pitch, how loudly does the game usually leak through?
    for (let i = 0; i < B; i++) { re[i] = this.x0[i] * WIN[i]; re[i + B] = own[i] * WIN[i + B]; this.x0[i] = own[i]; } im.fill(0); fft(re, im); const h = this.held[(this.hAt = (this.hAt + 1) % this.held.length)]; for (let k = 0; k < K; k++) h[k] = re[k] * re[k] + im[k] * im[k];
    for (let k = 0; k < K; k++) { let m = this.own[k] * 0.8; for (const q of this.held) { const v = Math.max(q[k], 0.5 * (q[k - 1] ?? 0), 0.5 * (q[k + 1] ?? 0)); if (v > m) m = v; } this.own[k] = m; }
    for (let i = 0; i < B; i++) { re[i] = this.e0[i] * WIN[i]; re[i + B] = e[i] * WIN[i + B]; this.e0[i] = e[i]; } im.fill(0); fft(re, im);
    for (let k = 0; k < K; k++) {
      const s = re[k] * re[k] + im[k] * im[k], o = this.own[k]; this.pow[k] += 0.5 * (s - this.pow[k]); let g = 1;
      if (o > 1e-5) { const l = Math.log10((s + 1e-9) / o), up = this.seen[k] < 60 ? 0.12 : 0.005; if (this.seen[k] < 60) this.seen[k]++; this.leak[k] = Math.min(2, this.leak[k] + (l > this.leak[k] ? up : -up / 3)); g = Math.max(0.02, 1 - 2.5 * 10 ** this.leak[k] * o / (this.pow[k] + 1e-9)); }
      this.gain[k] = g < this.gain[k] ? g : this.gain[k] + 0.6 * (g - this.gain[k]);
    }
    for (let k = 0; k < K; k++) { const g = k && k < K - 1 ? (this.gain[k - 1] + 2 * this.gain[k] + this.gain[k + 1]) / 4 : this.gain[k]; re[k] *= g; im[k] *= g; } back(re, im);
    const out = this.out; for (let i = 0; i < B; i++) { out[i] = this.tail[i] + re[i] * WIN[i]; this.tail[i] = re[i + B] * WIN[i + B]; } return out;
  }
}
/** Fewer samples a second, without the pitches that would fold over. */
export class Thinner {
  constructor(k) { const n = (this.n = 16 * k + 1); this.k = k; this.h = Array.from({ length: n }, (_, i) => { const t = i - (n - 1) / 2, x = Math.PI * t / k * 0.9; return (t ? Math.sin(x) / x : 1) * 0.9 / k * (0.54 - 0.46 * Math.cos(2 * Math.PI * i / (n - 1))); }); this.b = new Float32Array(n); this.i = this.c = 0; }
  /** Calls to(value) for every k-th sample. */
  push(v, to) { const { n, h, b } = this; b[this.i] = v; this.i = (this.i + 1) % n; if (++this.c < this.k) return; this.c = 0; let s = 0; for (let j = 0, i = this.i; j < n; j++) { s += b[i] * h[j]; if (++i === n) i = 0; } to(s); }
}
if (globalThis.registerProcessor) registerProcessor('echo', class extends AudioWorkletProcessor {
  constructor({ processorOptions: { k } }) { super(); this.mic = new Thinner(k); this.own = new Thinner(k); this.ear = new Canceller(sampleRate / k); this.m = new Float32Array(B); this.o = new Float32Array(B); this.i = this.j = 0; this.big = new Float32Array(2 * B); this.half = 0; this.raw = 0; }
  process([mic, own]) {
    const m = mic[0], o = own[0], n = m?.length ?? o?.length ?? 128;
    for (let i = 0; i < n; i++) { this.mic.push(m ? m[i] : 0, v => (this.m[this.i++] = v)); this.own.push(o ? o[i] : 0, v => (this.o[this.j++] = v)); if (this.i === B) { this.i = this.j = 0; this.block(); } }
    return true;
  }
  block() {
    for (const v of this.m) this.raw += v * v; this.big.set(this.ear.push(this.m, this.o), this.half * B);
    if (++this.half === 2) { this.half = 0; this.port.postMessage({ pcm: this.big.slice(), raw: Math.sqrt(this.raw / (2 * B)) }); this.raw = 0; }
  }
});

// Measures the echo canceller without a microphone: the real tunes, a made-up room, spoken orders. In the console of http://localhost:8765:
//   t = await import('/tools/echo-test.js'); await t.report('snow')
// Spoken orders come from the Mac: say -v Samantha -o .claude/sim/Samantha-stop.wav --data-format=LEI16@16000 stop
import { Canceller, Thinner } from '../src/echo-worklet.js';
const RATE = 16000, HOP = 256;
/** The real sound engine, run faster than time: seconds of music (and effects) of one land, 16 kHz mono. */
export async function tune(place, sec = 16, act = () => {}) {
  const R = 48000, off = new OfflineAudioContext(1, R * sec, R), was = window.AudioContext, si = window.setInterval; let beat; const ctx = new Proxy(off, { get: (t, k) => (k === 'state' ? 'running' : k === 'resume' ? () => {} : typeof t[k] === 'function' ? t[k].bind(t) : t[k]) });
  const a = await import('/src/audio.js?sim=' + Math.random()); window.AudioContext = function () { return ctx; }; window.setInterval = f => ((beat = f), 0); try { a.initAudio(); } finally { window.AudioContext = was; window.setInterval = si; }
  a.visit(place); for (const n of ['owl', 'fox', 'bear', 'penguin', 'reindeer']) a.layers.add(n); a.setBand(true); let i = 0; for (let t = 0.05; t < sec - 0.1; t += 0.05) { const n = i++; void off.suspend(t).then(() => { beat(); act(a, n); off.resume(); }); }
  const b = (await off.startRendering()).getChannelData(0), out = [], th = new Thinner(3); for (const v of b) th.push(v, x => out.push(x)); return Float32Array.from(out);
}
const rms = (a, i = 0, j = a.length) => { let s = 0; for (; i < j; i++) s += a[i] * a[i]; return Math.sqrt(s / Math.max(1, j)); }, power = (a, i, j) => { let s = 0; for (let q = i; q < j; q++) s += a[q] * a[q]; return Math.sqrt(s / (j - i)); };
let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
/** The way through the room: loudspeaker, delay, echoes from the walls. `browser` = an echo canceller of the browser already worked on it, unevenly. */
export function room(own, { delay = 0.06, gain = 0.6, bend = 0.3, tail = 0.18, browser = false } = {}) {
  seed = 7; const n = own.length, d = Math.round(delay * RATE), L = Math.round(tail * RATE), h = new Float32Array(L); h[0] = 1; for (let i = 20; i < L; i++) h[i] = rnd() * 0.12 * Math.exp(-5 * i / L); const o = new Float32Array(n), taps = []; for (let i = 0; i < L; i++) if (Math.abs(h[i]) > 0.012) taps.push([i + d, h[i]]);
  const x = own.map(v => v - bend * v * v * v - bend * 0.25 * v * v); for (const [t, v] of taps) for (let i = t; i < n; i++) o[i] += v * gain * x[i - t];
  if (browser) { let g = 0.1, to = 0.1; for (let i = 0; i < n; i++) { if (i % 1600 === 0) to = 0.03 + 0.25 * Math.abs(rnd()) ** 2; g += (to - g) * 0.002; o[i] *= g; } } for (let i = 0; i < n; i++) o[i] += rnd() * 0.0006; return o;
}
export async function wav(name) { const c = new OfflineAudioContext(1, 1, RATE), b = await (await fetch('/.claude/sim/' + name + '.wav')).arrayBuffer(); return (await c.decodeAudioData(b)).getChannelData(0).slice(); }
export function clean(mic, own) { const c = new Canceller(RATE), out = new Float32Array(mic.length), t = performance.now(); for (let i = 0; i + HOP <= mic.length; i += HOP) out.set(c.push(mic.subarray(i, i + HOP), own.subarray(i, i + HOP)), i); c.ms = (performance.now() - t) / (mic.length / HOP); return Object.assign(out, { c }); }
export const dB = v => +(20 * Math.log10(v + 1e-9)).toFixed(1);
export function put(mic, voice, at, level = 0.05) { const k = level / rms(voice), i0 = Math.round(at * RATE); for (let i = 0; i < voice.length && i0 + i < mic.length; i++) mic[i0 + i] += voice[i] * k; }
/** How much of the game is left, second by second, and how well a voice comes through. */
export async function report(place, opt) {
  const own = await tune(place), mic = room(own, opt), only = clean(mic, own), v = await wav('Samantha-stop'), both = mic.slice(); put(both, v, 10); put(both, v, 13); const mix = clean(both, own), sec = [1, 2, 4, 8, 12, 15].map(s => [dB(power(mic, s * RATE, (s + 1) * RATE)), dB(power(only, s * RATE, (s + 1) * RATE))]);
  const n = v.length, near = new Float32Array(mic.length); put(near, v, 10); let best = 0; for (let l = 0; l < 512; l += 8) { let c = 0, a = 1e-12, b = 1e-12; for (let i = 0; i < n; i++) { const x = near[160000 + i], y = mix[160000 + i + l]; c += x * y; a += x * x; b += y * y; } best = Math.max(best, c / Math.sqrt(a * b)); }
  return { place, own: dB(rms(own)), sec, voiceIn: dB(power(near, 160000, 160000 + n)), voiceOut: dB(power(mix, 160256, 160256 + n)), voiceLike: +best.toFixed(2), ms: +only.c.ms.toFixed(3) };
}
/** Everything the finder takes for a word, as text: [second, words, order]. `make` is a way to listen: (mic, own) => [{ at, pcm }]. */
export async function words(found) {
  const { transcribe } = await import('../src/name.js'), { findCommand } = await import('../src/commands.js'), out = []; for (const { at, pcm } of found) { const text = await transcribe(pcm, 12); out.push([+at.toFixed(1), text.trim(), findCommand(text)]); } return out;
}
export async function hear(mic, own) {
  const { WordFinder } = await import('../src/word-finder.js'), { forWhisper } = await import('../src/open-ear.js'), f = new WordFinder(RATE, 512), out = clean(mic, own), found = [];
  for (let i = 0; i + 512 <= mic.length; i += 512) { const p = f.push(out.slice(i, i + 512), false, power(mic, i, i + 512)); if (p) found.push({ at: i / RATE - p.length * 0.032, pcm: await forWhisper(p, RATE) }); } return found;
}
/** A busy moment: whistles, animals and Jingle talking over the music. For tune(): act. */
export async function busy() {
  const ix = await (await fetch('/voices/index.json')).json(), all = await (await fetch('/voices/jingle.bin')).arrayBuffer(), c = new OfflineAudioContext(1, 1, 24000), clips = []; for (const k of Object.keys(ix).filter(k => !k.startsWith('pack:') && ix[k][0] + ix[k][1] <= all.byteLength).slice(0, 400)) { if (clips.length > 3) break; try { const b = await c.decodeAudioData(all.slice(ix[k][0], ix[k][0] + ix[k][1])); if (b.duration > 1.5) clips.push([b.getChannelData(0), b.sampleRate]); } catch {} }
  const calls = ['gibbon', 'seal', 'trumpet', 'owl', 'troll', 'orca', 'penguin', 'moose']; return (a, n) => { if (n % 30 === 5) a.sfx[calls[(n / 30 | 0) % 8]](); if (n % 90 === 20) a.whistle(true); if (n % 90 === 38) a.whistle(false); if (n % 100 === 50) a.playVoice(...clips[(n / 100 | 0) % clips.length], 1.06); };
}

// All music and sound effects are synthesised here; there are no audio files.
import { SONGS, TUNES, CHORDS } from './songs.js';
let meter; const wave = new Float32Array(1024);
/** How loud the game itself is right now. */
export function loudness() { if (!meter) return 0; meter.getFloatTimeDomainData(wave); let s = 0; for (const v of wave) s += v * v; return Math.sqrt(s / 1024); }
let wet, place = 'snow';
// Which part of the band each friend plays
const PART = { hornbill: 'owl', elephant: 'bear', gibbon: 'fox', buffalo: 'penguin', cat: 'reindeer', panda: 'bear', monkey: 'fox', crane: 'owl', tiger: 'penguin', dragon: 'reindeer',
  otter: 'reindeer', blackbear: 'bear', orca: 'owl', raccoon: 'fox', eagle: 'penguin', sealion: 'penguin', pelican: 'owl', roadrunner: 'reindeer', grizzly: 'bear', hummingbird: 'fox',
  stork: 'owl', hedgehog: 'reindeer', foxcub: 'fox', squirrel: 'bear', bee: 'penguin', puffin: 'penguin', moose: 'bear', lynx: 'reindeer', seal: 'owl', troll: 'fox', tanuki: 'bear', shiba: 'reindeer', sika: 'owl', macaque: 'fox', moonrabbit: 'penguin', tortoise: 'bear', waterbear: 'penguin', jellyfish: 'owl', moonmouse: 'fox', rover: 'reindeer', dot: 'fox', honey: 'penguin', twirl: 'bear', lacy: 'owl', bolt: 'reindeer', trike: 'penguin', rex: 'fox', stego: 'bear', longneck: 'owl', ptera: 'reindeer' }, plays_ = p => layers.has(p) || [...layers].some(n => PART[n] === p);
let ctx, lim, master, music, fx, voice, rev, noiseBuf;
export const layers = new Set();
const F = m => 440 * 2 ** ((m - 69) / 12);

export function initAudio() {
  if (ctx) { ctx.resume(); return; }
  soundMode();
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  lim = ctx.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 6; lim.connect(ctx.destination);
  master = ctx.createGain(); master.connect(lim); meter = ctx.createAnalyser(); meter.fftSize = 1024; master.connect(meter);
  rev = ctx.createConvolver(); const n = ctx.sampleRate * 1.8, ib = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ib.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
  rev.buffer = ib; const rg = (wet = ctx.createGain()); rg.gain.value = 0.22; rev.connect(rg).connect(master);
  const bus = (v, wet) => { const g = ctx.createGain(); g.gain.value = v; g.connect(master); if (wet) g.connect(rev); return g; };
  music = bus(0.5, true); fx = bus(0.8, true); voice = bus(1.5, false);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  next = ctx.currentTime + 0.3; setInterval(schedule, 60);
}
/** For the microphone: the sound engine, and the very last sound before the loudspeaker. */
export const engine = () => ({ ctx, out: lim });
export const setMuted = m => master && master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.05);
export const suspend = s => ctx && (s ? ctx.suspend() : ctx.resume());

function tone(out, type, f, t, dur, vol, { a = 0.005, slide, lp, vib } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.5; lg.gain.value = f * vib; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur + 0.1); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  let n = o; if (lp) { const q = ctx.createBiquadFilter(); q.frequency.value = lp; o.connect(q); n = q; }
  n.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
}
function noise(out, t, dur, vol, type, freq, q = 1, a = 0.002) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; s.loop = true;
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.8); s.stop(t + dur + 0.02);
}

// --- The band --------------------------------------------------------------
const mine = new Set(), book = () => TUNES[place] ?? (mine.has('box') ? [...SONGS, ...TUNES.box] : SONGS);
/** Santa's music box adds a tune to the snowy land. */
export function unlock(n) { mine.add(n); }
export function playTune(n) { song = TUNES[n][0]; key = 0; plays = 1; step = 0; rest = 4; if (ctx) next = ctx.currentTime + 0.3; }
/** Another land has its own tunes and its own instruments. */
export function visit(land) { if (land === place) return; place = land; bag = []; song = book()[0]; key = 0; plays = 1; step = 0; rest = 4; if (ctx) next = ctx.currentTime + 0.4; }
let echoNow = 0;
/** A cave answers back. */
export function echo(k) { if (!wet || Math.abs(k - echoNow) < 0.02) return; echoNow = k; wet.gain.setTargetAtTime(0.22 + 0.55 * k, ctx.currentTime, 0.2); }
let song = SONGS[0], bag = [], step = 0, next = 0, tempo = 168, key = 0, plays = 1, rest = 0;
export const nowPlaying = () => song.name;
export const setTempo = k => { tempo = 150 + 34 * k; };
export function restartMusic() { song = book()[place === 'thai' || place === 'canada' ? 1 : 0]; key = 0; plays = 1; step = rest = 0; next = ctx.currentTime + 0.15; }
/** Shuffle through every carol before any comes back, each time in a fresh key. */
export function nextSong() {
  if (!bag.length) bag = book().filter(s => s !== song).map(s => [Math.random(), s]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  song = bag.pop(); key = [0, 2, -2, 3][Math.floor(Math.random() * 4)]; plays = Math.max(1, Math.round(80 / (song.steps / 2))); step = 0; rest = 8;
}
function schedule() {
  if (ctx.state !== 'running') return;
  if (next < ctx.currentTime - 0.3) next = ctx.currentTime + 0.05;
  while (next < ctx.currentTime + 0.2) {
    const e = 30 / (tempo * song.pace);
    if (rest > 0) { if (rest-- % 2 === 0) sleigh(next, 0.09); } else { play(step, next, e); if (++step >= song.steps) { step = 0; if (--plays <= 0) nextSong(); } }
    next += e;
  }
}
/** The leading instrument of each land. */
const LEAD = {
  core: (m, t, len, e) => { tone(music, 'sine', F(m + 12), t, 0.55, 0.34, { a: 0.002 }); tone(music, 'sine', F(m + 36), t, 0.09, 0.09, { a: 0.001 }); tone(music, 'triangle', F(m), t, 0.4, 0.16, { lp: 1400 }); noise(music, t, 0.02, 0.05, 'bandpass', 1500, 2); if (len > e * 2.6) tone(music, 'sine', F(m + 24), t + e, 0.4, 0.08); }, // wood and stone bars, hit with a soft stick
  garden: (m, t, len, e) => { tone(music, 'sine', F(m + 24), t, 1.5, 0.17, { a: 0.003 }); tone(music, 'triangle', F(m + 12), t, 1.1, 0.13, { lp: 3000 }); tone(music, 'sine', F(m + 43), t, 0.18, 0.035); if (len > e * 2.6) tone(music, 'sine', F(m + 36), t + e, 1, 0.05); }, // a music box, wound up with a little key
  moon: (m, t, len, e) => { for (const [d, v] of [[0, 1], [e * 1.5, 0.35], [e * 3, 0.14]]) { tone(music, 'sine', F(m + 12), t + d, len + 1.3, 0.2 * v, { a: 0.09, vib: 0.004 }); tone(music, 'triangle', F(m + 12) * 1.004, t + d, len + 0.9, 0.07 * v, { a: 0.14, lp: 2200 }); tone(music, 'sine', F(m + 24), t + d, 0.9, 0.06 * v); } }, // like a wet finger on a glass, with an echo from far away
  japan: (m, t, len) => { tone(music, 'triangle', F(m + 12) * 1.012, t, 0.95, 0.27, { slide: F(m + 12), lp: 3400 }); tone(music, 'sawtooth', F(m + 12), t, 0.16, 0.05, { lp: 2600 }); tone(music, 'sine', F(m + 24), t, 0.5, 0.07); noise(music, t, 0.015, 0.06, 'bandpass', 2600, 2); if (len > 0.9) tone(music, 'triangle', F(m), t + 0.09, 0.8, 0.1, { lp: 1800 }); }, // the koto, thirteen strings plucked with fingertips
  china: (m, t, len, e) => { const n = len > e * 2.6 ? Math.round(len / e) : 1; for (let q = 0; q < n; q++) { const at = t + q * e, v = q ? 0.1 : 0.24; tone(music, 'triangle', F(m + 12) * (q ? 1 : 0.985), at, 0.75, v, { slide: F(m + 12), lp: 3800 }); tone(music, 'sine', F(m + 24), at, 0.35, v * 0.4); noise(music, at, 0.02, v * 0.25, 'bandpass', 3400, 1.5); } }, // plucked strings
  canada: (m, t, len) => { tone(music, 'sawtooth', F(m + 12), t, len * 0.95 + 0.06, 0.09, { a: 0.045, lp: 2400, vib: 0.006 }); tone(music, 'sine', F(m + 12), t, len, 0.12, { a: 0.04, vib: 0.006 }); }, // a fiddle
  california: (m, t, len) => { tone(music, 'triangle', F(m + 12), t, 0.5, 0.26, { lp: 2600 }); tone(music, 'triangle', F(m + 12) * 2.001, t + 0.012, 0.3, 0.09); if (len > 0.5) tone(music, 'triangle', F(m + 16), t + 0.02, 0.4, 0.06); }, // a ukulele
  ukraine: (m, t, len, e) => { const n = len > e * 1.6 ? Math.round(len / e * 2) : 1; for (let q = 0; q < n; q++) tone(music, 'triangle', F(m + 12), t + q * e / 2, 0.55, q ? 0.09 : 0.24, { lp: 4200 }); tone(music, 'sine', F(m + 24), t, 0.7, 0.1); }, // the bandura
  norway: (m, t, len) => { tone(music, 'sawtooth', F(m + 12), t, len * 0.95 + 0.05, 0.075, { a: 0.03, lp: 3000, vib: 0.005 }); tone(music, 'sawtooth', F(m + 7), t, len, 0.025, { a: 0.05, lp: 1700 }); tone(music, 'sine', F(m + 24), t, len, 0.05, { a: 0.05 }); }, // a hardanger fiddle with its humming strings
};
function play(i, t0, e) {
  const bar = song.beats * 2, beat = i % bar, ch = CHORDS[song.bars[Math.floor(i / bar)]].map(m => m + key), all = layers.size >= 5;
  for (const [m0, d, late] of song.at.get(i) ?? []) {
    const m = m0 + key, len = d * 2 * e, t = t0 + late * e;
    if (place === 'thai') { for (let q = 0; q < Math.max(1, Math.round(len / (e * 1.02))); q++) { tone(music, 'sine', F(m + 12), t + q * e, 0.34, q ? 0.12 : 0.24); tone(music, 'triangle', F(m + 12) * 2.76, t + q * e, 0.07, 0.06); tone(music, 'sine', F(m), t + q * e, 0.26, 0.08); } } // wooden bars, struck again while a note lasts
    else if (LEAD[place]) LEAD[place](m, t, len, e);
    else { tone(music, 'sine', F(m + 24), t, 0.9, 0.2); tone(music, 'sine', F(m + 24) * 3.01, t, 0.25, 0.045); }
    if (plays_('owl')) { tone(music, 'triangle', F(m + 12), t, len * 0.95 + 0.08, 0.2, { a: 0.05, vib: 0.007 }); noise(music, t, 0.12, 0.02, 'bandpass', F(m + 12) * 2, 3); }
    if (all) tone(music, 'sawtooth', F(m + 12), t, len, 0.055, { a: 0.02, lp: 2200 });
  }
  const t = t0, low = beat === 0 || (bar === 8 && beat === 4), up = bar === 6 ? beat === 2 || beat === 4 : beat === 2 || beat === 6;
  if (i % 2 === 0) sleigh(t, plays_('reindeer') ? 0.13 : 0.035); else if (plays_('reindeer')) sleigh(t, 0.06);
  if (plays_('penguin') && low) { const f = F(ch[beat ? 2 : 0]); tone(music, 'sawtooth', f * 0.88, t, 0.3, 0.32, { a: 0.015, lp: 560, slide: f }); tone(music, 'square', f * 2, t, 0.13, 0.05, { lp: 900 }); }
  if (plays_('fox') && up) ch.forEach((m, k) => tone(music, 'triangle', F(m + 12), t + k * 0.012, 0.24, 0.13));
  if (plays_('bear')) {
    if (low) tone(music, 'sine', 130, t, 0.22, 0.55, { slide: 45 });
    if (up) noise(music, t, 0.13, bar === 6 ? 0.12 : 0.2, 'bandpass', 1900, 0.7);
    if (bar === 8 && i % 32 > 27) noise(music, t + e / 2, 0.07, 0.12, 'bandpass', 1900, 0.7);
  }
}
function sleigh(t, v) { if (place === 'thai') { tone(music, 'sine', 3120, t, 0.35, v * 0.35); tone(music, 'sine', 4710, t, 0.2, v * 0.2); return; } noise(music, t, 0.09, v, 'highpass', 7500); for (const f of [5230, 6110, 7340]) tone(music, 'sine', f, t, 0.13, v * 0.18); }

// --- Effects ---------------------------------------------------------------
let whistleNode, level = 0.5;
/** Quiet the band while Jingle is listening. */
let band = false, soft = 1;
/** Quieter music while she can give orders by voice (0.6), and much quieter while she speaks (0.2). */
export function soften(k) { if (k === soft) return; soft = k; level = band ? 0.5 * soft : 0; music?.gain.setTargetAtTime(level, ctx.currentTime, 0.06); }
export function setBand(on) { band = on; level = on ? 0.5 * soft : 0; music?.gain.setTargetAtTime(level, ctx.currentTime, 0.1); }
const HORN = { mali: [370, 466], long: [440, 554, 659], cedar: [311, 370, 466, 554], sunny: [330, 415, 494, 622], sonia: [392, 494, 587], fjell: [349, 523], sakura: [440, 523, 659, 784], luna: [523, 784, 988], flora: [466, 587, 698, 880], ember: [233, 294, 349, 466] };
let airless = false;
/** Where there is no air a whistle makes no sound at all. */
export function vacuum(on) { airless = on; }
export function whistle(on, who = 'jingle') {
  if (!ctx || (on && airless)) return; const t = ctx.currentTime;
  if (on && !whistleNode) {
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16, t + 0.07); g.connect(fx);
    const horn = HORN[who], src = (horn ?? [523, 659, 784, 1047]).map((f, i) => { const o = ctx.createOscillator(), k = ctx.createGain(); o.type = horn ? 'sawtooth' : 'triangle'; o.frequency.setValueAtTime(f * (horn ? 0.99 : 0.9), t); o.frequency.exponentialRampToValueAtTime(f, t + 0.12); if (who === 'mali') for (let q = 1; q < 40; q++) o.frequency.setValueAtTime(q % 2 ? f * 1.19 : f, t + q * 0.34); if (horn) { const lp = ctx.createBiquadFilter(); lp.frequency.value = 1500; k.gain.value = 0.42 - i * 0.05; o.connect(lp).connect(k).connect(g); o.start(); return o; } k.gain.value = 0.5; o.connect(k).connect(g); o.start(); return o; });
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), k = ctx.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2600; k.gain.value = horn ? 0.04 : 0.4; s.connect(f).connect(k).connect(g); s.start();
    whistleNode = { g, src: [...src, s] };
  } else if (!on && whistleNode) {
    const { g, src } = whistleNode; whistleNode = null; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t + 0.12, 0.07);
    src.forEach(o => o.stop(t + 0.7));
  }
}
const now = () => ctx.currentTime;
export const sfx = {
  radio: () => { const t = now(); noise(fx, t, 0.09, 0.1, 'bandpass', 2400, 2); [0.1, 0.22, 0.34, 0.5].forEach((d, i) => tone(fx, 'square', [880, 1175, 988, 1397][i] * (0.97 + Math.random() * 0.06), t + d, 0.09, 0.07, { lp: 1900 })); noise(fx, t + 0.66, 0.12, 0.09, 'bandpass', 2400, 2); },
  beep: () => tone(fx, 'square', 1050, now(), 0.26, 0.05, { lp: 1800 }), hatch: () => { noise(fx, now(), 0.9, 0.1, 'highpass', 2500, 0.7, 0.05); tone(fx, 'sine', 95, now() + 0.75, 0.25, 0.4, { slide: 60 }); },
  blast: () => { const t = now(); noise(fx, t, 11, 0.42, 'lowpass', 210, 0.8, 2.2); noise(fx, t + 1.5, 9, 0.16, 'bandpass', 620, 0.6, 1.8); tone(fx, 'sawtooth', 41, t, 10, 0.16, { lp: 130, slide: 62, a: 2.4 }); }, burn: () => { noise(fx, now(), 4.5, 0.26, 'lowpass', 260, 0.8, 0.8); }, thump: () => { tone(fx, 'sine', 90, now(), 0.35, 0.45, { slide: 45 }); noise(fx, now(), 0.8, 0.14, 'lowpass', 500, 0.7); },
  hum: () => [57, 64, 69, 73, 76].forEach((m, i) => tone(fx, 'sine', F(m), now() + i * 0.35, 6, 0.09, { a: 1.2, vib: 0.004 })), dots: () => { for (let i = 0; i < 9; i++) tone(fx, 'sine', F(84 + [0, 4, 7, 12, 9, 16, 14, 19, 24][i]), now() + i * 0.06, 0.4, 0.06, { a: 0.005 }); },
  drill: () => { const t = now(); tone(fx, 'sawtooth', 70, t, 3.2, 0.1, { lp: 520, slide: 128, a: 0.5, vib: 0.05 }); tone(fx, 'square', 35, t, 3.2, 0.06, { lp: 260, slide: 62, a: 0.5 }); noise(fx, t, 3.2, 0.13, 'bandpass', 900, 0.8, 0.6); },
  rumble: () => { const t = now(); noise(fx, t, 3.4, 0.3, 'lowpass', 150, 0.8, 0.7); for (let i = 0; i < 9; i++) noise(fx, t + 0.25 + i * 0.3 + Math.random() * 0.2, 0.06, 0.12, 'bandpass', 700 + Math.random() * 900, 3); },
  crack: () => { const t = now(); for (const [d, v] of [[0, 0.3], [0.07, 0.2], [0.16, 0.34], [0.2, 0.16]]) noise(fx, t + d, 0.045, v, 'bandpass', 2400 + d * 4000, 1.5); [72, 76, 79, 84].forEach((m, i) => tone(fx, 'sine', F(m), t + 0.24 + i * 0.07, 0.4, 0.12)); tone(fx, 'sine', 900, t + 0.55, 0.16, 0.16, { slide: 1500 }); },
  trike: () => [0, 0.3].forEach((d, i) => tone(fx, 'sawtooth', 260 - i * 30, now() + d, 0.28, 0.13, { slide: 190, lp: 1100, a: 0.03 })), rex: () => { const t = now(); tone(fx, 'sawtooth', 420, t, 0.55, 0.16, { slide: 250, lp: 1700, a: 0.06, vib: 0.06 }); tone(fx, 'sine', 780, t + 0.62, 0.14, 0.14, { slide: 1150 }); }, stego: () => [0, 0.34, 0.68].forEach(d => tone(fx, 'triangle', 150, now() + d, 0.28, 0.28, { slide: 116, a: 0.04 })), longneck: () => tone(fx, 'sine', 230, now(), 1.5, 0.3, { slide: 390, a: 0.3, vib: 0.02 }), ptera: () => [0, 0.16, 0.34].forEach((d, i) => tone(fx, 'sawtooth', 1150 + i * 160, now() + d, 0.13, 0.08, { slide: 1700, lp: 4200, a: 0.01 })), mamarex: () => { const t = now(); tone(fx, 'sawtooth', 96, t, 1.5, 0.2, { slide: 66, lp: 520, a: 0.25, vib: 0.05 }); tone(fx, 'sine', 62, t, 1.6, 0.3, { a: 0.2 }); noise(fx, t, 1.4, 0.1, 'lowpass', 420, 1, 0.3); },
  dot: () => [0, 0.12, 0.24].forEach((d, i) => tone(fx, 'sine', 1300 + i * 330, now() + d, 0.12, 0.17, { slide: 1800 + i * 330 })), honey: () => [67, 71, 74, 79].forEach((m, i) => tone(fx, 'triangle', F(m), now() + i * 0.09, 0.8, 0.13, { lp: 2200 })), twirl: () => [0, 0.16, 0.32].forEach((d, i) => tone(fx, 'sine', 330 * (1 + i * 0.35), now() + d, 0.35, 0.16, { slide: 620 * (1 + i * 0.35), vib: 0.02 })), lacy: () => [0, 0.07, 0.14, 0.21, 0.28, 0.35, 0.42, 0.49].forEach((d, i) => tone(fx, 'triangle', F(76 + [0, 4, 7, 12, 7, 4, 7, 12][i]), now() + d, 0.12, 0.13)), bolt: () => [0, 0.12, 0.26, 0.36].forEach((d, i) => tone(fx, 'square', [523, 659, 1047, 784][i], now() + d, 0.1, 0.07, { lp: 2400 })),
  tortoise: () => [0, 0.45].forEach(d => tone(fx, 'sine', 170, now() + d, 0.4, 0.34, { slide: 215, a: 0.1 })), waterbear: () => [0, 0.14, 0.28, 0.4].forEach((d, i) => tone(fx, 'sine', 520 + (i % 2) * 180, now() + d, 0.12, 0.24, { slide: 800, a: 0.01 })), jellyfish: () => [0, 0.2, 0.42].forEach((d, i) => tone(fx, 'sine', 620 + i * 210, now() + d, 0.9, 0.17, { slide: 700 + i * 230, a: 0.12, vib: 0.03 })), moonmouse: () => [0, 0.1, 0.24].forEach((d, i) => tone(fx, 'sine', 1900 + i * 240, now() + d, 0.08, 0.17, { slide: 2500, a: 0.008 })), rover: () => [0, 0.1, 0.2, 0.32, 0.44].forEach((d, i) => tone(fx, 'square', [784, 1047, 659, 1319, 988][i], now() + d, 0.08, 0.07, { lp: 2600 })),
  snore: () => { for (const d of [0, 1.15]) { const t = now() + d; noise(fx, t, 0.6, 0.16, 'bandpass', 210, 3, 0.35); tone(fx, 'sawtooth', 62, t, 0.6, 0.12, { lp: 260, a: 0.3, slide: 48 }); tone(fx, 'sine', 620, t + 0.66, 0.4, 0.05, { slide: 330, a: 0.1 }); } },
  chuff: v => { noise(fx, now(), 0.16, 0.05 + 0.09 * v, 'bandpass', 620 + v * 350, 0.8, 0.01); },
  purr: v => { const t = now(); for (let i = 0; i < 2; i++) tone(fx, 'sawtooth', 58 + v * 26, t + i * 0.06, 0.09, 0.1 + 0.05 * v, { lp: 240 + v * 160 }); },
  birds: () => [[0, 2900, 3700], [0.12, 3500, 2700], [0.27, 3100, 4200], [0.38, 3100, 4200], [0.52, 3900, 2600], [0.7, 2800, 3900]].forEach(([d, a, b]) => tone(fx, 'sine', a, now() + d, 0.11, 0.13, { slide: b, a: 0.015 })),
  step: () => noise(fx, now(), 0.05, 0.09, 'bandpass', 900 + Math.random() * 300, 1.2),
  trumpet: () => { const t = now() + 0.25; tone(fx, 'sawtooth', 330, t, 0.35, 0.16, { lp: 1700, slide: 620, a: 0.05 }); tone(fx, 'sawtooth', 640, t + 0.32, 0.9, 0.2, { lp: 2100, slide: 420, vib: 0.05, a: 0.03 }); },
  elephant: () => sfx.trumpet(), gibbon: () => [0, 0.28, 0.5].forEach((d, i) => tone(fx, 'sine', 520 + i * 130, now() + d, 0.26, 0.25, { slide: 860 + i * 160, a: 0.04 })), buffalo: () => tone(fx, 'sawtooth', 150, now(), 0.8, 0.3, { lp: 520, slide: 105, a: 0.1, vib: 0.03 }),
  hornbill: () => [0, 0.22, 0.4].forEach(d => tone(fx, 'square', 460, now() + d, 0.14, 0.12, { lp: 1500, slide: 330 })), cat: () => tone(fx, 'triangle', 620, now(), 0.55, 0.3, { slide: 430, a: 0.08, vib: 0.03 }),
  panda: () => { for (const d of [0, 0.18]) tone(fx, 'triangle', 240, now() + d, 0.16, 0.3, { slide: 330, a: 0.03 }); }, monkey: () => [0, 0.13, 0.26, 0.42].forEach((d, i) => tone(fx, 'sine', 760 + (i % 2) * 240, now() + d, 0.12, 0.22, { slide: 1150, a: 0.02 })), crane: () => [0, 0.3].forEach(d => tone(fx, 'square', 620, now() + d, 0.26, 0.1, { lp: 2100, slide: 520, vib: 0.05 })), tiger: () => tone(fx, 'sawtooth', 160, now(), 0.75, 0.3, { lp: 700, slide: 90, a: 0.09, vib: 0.07 }), dragon: () => { tone(fx, 'sine', 380, now(), 0.5, 0.25, { slide: 980, a: 0.04 }); sfx.ding(); },
  blackbear: () => sfx.bear(), otter: () => [0, 0.12, 0.3].forEach((d, i) => tone(fx, 'sine', 1300 + i * 160, now() + d, 0.1, 0.18, { slide: 1750, a: 0.01 })), orca: () => { tone(fx, 'sine', 620, now(), 0.9, 0.22, { slide: 1500, a: 0.12, vib: 0.04 }); tone(fx, 'sine', 1400, now() + 0.8, 0.7, 0.16, { slide: 760, a: 0.08 }); }, raccoon: () => [0, 0.09, 0.18, 0.27, 0.36].forEach(d => tone(fx, 'triangle', 540, now() + d, 0.07, 0.24, { slide: 700, vib: 0.08 })), eagle: () => [0, 0.2, 0.36, 0.5].forEach((d, i) => tone(fx, 'sine', 2300 - i * 150, now() + d, 0.17, 0.13, { slide: 1700 - i * 100, a: 0.01 })),
  sealion: () => [0, 0.24, 0.48, 0.66].forEach(d => tone(fx, 'sawtooth', 300, now() + d, 0.15, 0.13, { slide: 215, a: 0.01 })), pelican: () => [0, 0.2].forEach(d => tone(fx, 'triangle', 210, now() + d, 0.14, 0.26, { slide: 150, vib: 0.05 })), roadrunner: () => [0, 0.13].forEach(d => tone(fx, 'square', 720, now() + d, 0.08, 0.1, { slide: 640 })), grizzly: () => sfx.bear(), hummingbird: () => { for (let i = 0; i < 9; i++) tone(fx, 'sine', 2500 + (i % 3) * 350, now() + i * 0.055, 0.05, 0.09, { slide: 3100, a: 0.004 }); },
  stork: () => { for (let i = 0; i < 9; i++) noise(fx, now() + i * 0.07, 0.03, 0.34, 'bandpass', 1500 + (i % 2) * 300, 6, 0.002); }, hedgehog: () => [0, 0.14, 0.24].forEach(d => noise(fx, now() + d, 0.09, 0.2, 'bandpass', 900, 3, 0.02)), foxcub: () => sfx.fox(), squirrel: () => [0, 0.08, 0.16, 0.3].forEach(d => tone(fx, 'square', 1500, now() + d, 0.05, 0.08, { slide: 1100, a: 0.004 })), bee: () => tone(fx, 'sawtooth', 210, now(), 0.9, 0.09, { slide: 260, a: 0.12, vib: 0.05 }),
  puffin: () => [0, 0.22].forEach(d => tone(fx, 'sawtooth', 190, now() + d, 0.2, 0.12, { slide: 150, a: 0.04 })), moose: () => tone(fx, 'sawtooth', 165, now(), 0.8, 0.22, { lp: 620, slide: 215, a: 0.15, vib: 0.02 }), lynx: () => tone(fx, 'triangle', 620, now(), 0.5, 0.26, { slide: 430, a: 0.08, vib: 0.03 }), seal: () => [0, 0.3].forEach(d => tone(fx, 'sawtooth', 350, now() + d, 0.2, 0.12, { slide: 270, a: 0.02 })), troll: () => [0, 0.16, 0.32, 0.48].forEach((d, i) => tone(fx, 'sawtooth', 150 - i * 9, now() + d, 0.14, 0.24, { lp: 560, slide: 118 })),
  shiba: () => [0, 0.26].forEach(d => tone(fx, 'sawtooth', 420, now() + d, 0.13, 0.2, { lp: 1900, slide: 300, a: 0.01 })), moonrabbit: () => [0, 0.25, 0.5].forEach(d => { tone(fx, 'sine', 190, now() + d, 0.12, 0.34, { slide: 110, a: 0.004 }); noise(fx, now() + d, 0.05, 0.12, 'bandpass', 700, 1.4); }), tanuki: () => [0, 0.18, 0.36, 0.45, 0.54].forEach(d => tone(fx, 'sine', 170, now() + d, 0.16, 0.4, { slide: 105, a: 0.004 })), sika: () => tone(fx, 'sine', 900, now(), 0.7, 0.2, { slide: 1350, a: 0.08, vib: 0.03 }), macaque: () => [0, 0.16, 0.36].forEach((d, i) => tone(fx, 'sine', 620 + i * 90, now() + d, 0.15, 0.24, { slide: 900 + i * 60, a: 0.03, vib: 0.03 })),
  splash: () => noise(fx, now(), 0.7, 0.2, 'bandpass', 900, 0.5, 0.04),
  click: () => { tone(fx, 'square', 320, now(), 0.05, 0.1, { lp: 1500 }); tone(fx, 'triangle', 170, now() + 0.05, 0.08, 0.3); },
  hop: () => tone(fx, 'sine', 300, now(), 0.35, 0.3, { slide: 900 }),
  ding: () => [0, 4, 7, 12].forEach((k, i) => tone(fx, 'sine', F(84 + k), now() + i * 0.08, 0.7, 0.16)),
  boing: () => tone(fx, 'sine', 420, now(), 0.4, 0.3, { slide: 160, vib: 0.12 }),
  snow: () => noise(fx, now(), 0.3, 0.18, 'lowpass', 1500, 0.6, 0.02),
  bell: () => { for (const [f, v] of [[830, 0.2], [1660, 0.12], [2510, 0.06]]) tone(fx, 'sine', f, now(), 1.4, v); },
  golden: () => { for (const [f, v, d] of [[988, 0.2, 2], [1976, 0.12, 1.5], [2960, 0.09, 1], [4180, 0.05, 0.7]]) { tone(fx, 'sine', f, now(), d, v); tone(fx, 'sine', f * 1.003, now() + 0.32, d, v * 0.8); } },
  star: () => { for (let i = 0; i < 14; i++) tone(fx, 'sine', F(96 - i), now() + i * 0.05, 0.5, 0.07); },
  boom: () => { const t = now(), v = 0.5 + Math.random() * 0.5; noise(fx, t, 0.7, 0.22 * v, 'lowpass', 420, 0.5); for (let i = 0; i < 6; i++) noise(fx, t + 0.15 + Math.random() * 0.4, 0.05, 0.05, 'highpass', 4000); },
  beep: () => tone(fx, 'square', 880, now(), 0.16, 0.05, { lp: 2500 }),
  owl: () => { tone(fx, 'sine', 420, now(), 0.25, 0.3, { a: 0.05 }); tone(fx, 'sine', 400, now() + 0.35, 0.55, 0.3, { a: 0.06, slide: 350 }); },
  penguin: () => { for (const d of [0, 0.2]) tone(fx, 'sawtooth', 340, now() + d, 0.16, 0.2, { lp: 1200, slide: 250 }); },
  fox: () => { for (const d of [0, 0.15]) tone(fx, 'triangle', 700, now() + d, 0.1, 0.3, { slide: 1050 }); },
  bear: () => tone(fx, 'sawtooth', 120, now(), 0.6, 0.35, { lp: 480, slide: 75, a: 0.08, vib: 0.05 }),
  reindeer: () => { for (let i = 0; i < 5; i++) sleigh(now() + i * 0.09, 0.2); },
};

/** Play a spoken clip; music dips underneath so words stay clear. */
/** iPhones and iPads: a game that plays sound, also when the little switch on the side says silent; other rules while the microphone listens. */
let mics = 0; const soundMode = () => { try { if (navigator.audioSession) navigator.audioSession.type = mics ? 'play-and-record' : 'playback'; } catch {} };
/** Call before opening the microphone; call what it returns when done. The last one to finish switches back. */
export function useMic() { let on = true; mics++; soundMode(); return () => { if (!on) return; on = false; mics--; soundMode(); }; }
/** A recorded sentence, unpacked right before it is spoken. */
export async function decodeVoice(bytes) { const b = await new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 24000).decodeAudioData(bytes.slice(0)); return { pcm: b.getChannelData(0), rate: b.sampleRate }; }
export function playVoice(pcm, rate, pitch) {
  if (!ctx) return { stop() {}, done: Promise.resolve() };
  let i = 0, j = pcm.length - 1; while (i < j && Math.abs(pcm[i]) < 0.01) i++; while (j > i && Math.abs(pcm[j]) < 0.008) j--; // no silence around the words
  i = Math.max(0, i - rate * 0.04); j = Math.min(pcm.length, j + rate * 0.12);
  const b = ctx.createBuffer(1, pcm.length, rate); b.copyToChannel(pcm, 0);
  const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = pitch; s.connect(voice);
  music.gain.setTargetAtTime(Math.min(level, 0.14), now(), 0.08); s.start(0, i / rate, (j - i) / rate);
  return { stop: () => { try { s.stop(); } catch {} }, done: new Promise(r => { s.onended = () => { music.gain.setTargetAtTime(level, now(), 0.25); r(); }; }) };
}

import { helper } from './helper.js';
import { loudness, useMic } from './audio.js';
import { SelfEar } from './self-hearing.js';
// "What's your name?" The recording is transcribed on this device and dropped.
/** Pick the name out of "Hi Jingle, my name is Mia!" */
export function findName(text) {
  let s = text.replace(/\[[^\]]*\]|\([^)]*\)/g, ' ').replace(/[’]/g, "'").replace(/[^\p{L}\p{M}' -]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (/\b(?:name|name is|name's|i'm|i am|this is|call me)$/i.test(s)) return ''; // stopped before saying it
  const m = s.match(/\b(?:name is|name's|call me)\s+(.+)$/i) ?? s.match(/\b(?:i'm|i am|this is|it's|it is)\s+(.+)$/i); if (m) s = m[1];
  s = s.replace(/^(?:(?:hi|hello|hey|um+|uh+|well|yes|my|jingle)\s+)+(?=\S)/i, '').replace(/\s+(?:and|thank|thanks|please|but|what|nice)\b.*$/i, '');
  return s.split(' ').slice(0, 2).join(' ').slice(0, 24).replace(/(^|[ -])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
}

const NOT_NAMES = new Set("a again all correct did didn't good is it it's like nah no nope not ok okay right say said that that's the this was way wrong yes you your".split(' '));
/** Understand the reply to "Did I say that right?": {yes}, {no, name?} or null when unclear. */
export function findAnswer(text) {
  const s = text.toLowerCase().replace(/[’]/g, "'"), no = /\b(no|nope|nah|wrong|not|didn't|incorrect)\b/.test(s);
  const told = /\b(name is|name's|call me|i'm|i am|it's|it is)\s+\S/.test(s), rest = findName(text.replace(/^[\s\p{P}]*((no|nope|nah|yes|yeah)\b[\s\p{P}]*)+/iu, ''));
  const name = (no || told) && rest && !rest.toLowerCase().split(/[ -]/).some(w => NOT_NAMES.has(w)) ? rest : '';
  if (name) return { no: true, name };
  if (no) return { no: true };
  return /\b(yes|yeah|yep|yup|yay|ya|uh-huh|mm-hmm|mhm|right|correct|you did|sure|ok|okay|perfect|good)\b/.test(s) ? { yes: true } : null;
}

let loaded = false, worker, waiting, onLoad = () => {};
function ear() {
  if (worker) return worker;
  worker = helper('ear-worker', { type: 'module' });
  const fail = e => { console.warn('Speech recognition unavailable:', e); worker?.terminate(); worker = null; loaded = false; onLoad(null); waiting?.reject(new Error(e)); waiting = null; };
  worker.onerror = e => fail(e.message);
  worker.onmessage = ({ data }) => { if (data.error) fail(data.error); else if (data.text !== undefined) { waiting?.resolve(data.text); waiting = null; } else { if (data.ready) loaded = true; onLoad(data.ready ? 1 : data.progress); } };
  return worker;
}
/** pcm: 16 kHz mono Float32Array */
export const transcribe = (pcm, max = 24) => new Promise((resolve, reject) => { waiting = { resolve, reject }; ear().postMessage({ pcm, max }); });
export function prepareEar(progress) { onLoad = progress; ear(); if (loaded) progress(1); }
export function closeEar() { loaded = false; worker?.terminate(); worker = null; waiting?.reject(new Error('closed')); waiting = null; }

/** Record until she has spoken and gone quiet. Resolves null when nothing was said. */
export async function listen(onLevel, signal, pause = 700) {
  const ear = new SelfEar(0.04); let steps = 0;
  const letGo = useMic(), stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).catch(e => { letGo(); throw e; });
  const ctx = new (window.AudioContext || window.webkitAudioContext)(), stop = () => { stream.getTracks().forEach(t => t.stop()); letGo(); void ctx.close(); };
  try {
    if (signal.aborted) return null;
    const an = ctx.createAnalyser(); an.fftSize = 1024; ctx.createMediaStreamSource(stream).connect(an);
    const rec = new MediaRecorder(stream), chunks = []; rec.ondataavailable = e => chunks.push(e.data); const ended = new Promise(r => (rec.onstop = r)); rec.start();
    const buf = new Float32Array(1024), t0 = performance.now(); let floor = 0.02, spoke = 0, lastLoud = 0;
    await new Promise(done => { const id = setInterval(() => {
      an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; const rms = Math.sqrt(s / buf.length), t = performance.now() - t0; ear.push(rms, loudness()); steps++;
      if (t < 250) floor = Math.max(0.008, Math.min(0.03, rms * 2)); onLevel(Math.min(1, rms * 9));
      if (rms > floor * 1.5) { spoke++; lastLoud = t; }
      if (signal.aborted || t > 7000 || (spoke > 3 && t - lastLoud > pause)) { clearInterval(id); done(); }
    }, 40); });
    rec.stop(); await ended; if (signal.aborted || spoke <= 3 || ear.judge(steps).like > 0.85) return null; // nothing said, or only the game itself
    const off = new OfflineAudioContext(1, 1, 16000), audio = await off.decodeAudioData(await new Blob(chunks, { type: rec.mimeType }).arrayBuffer());
    return audio.getChannelData(0).slice();
  } finally { stop(); }
}

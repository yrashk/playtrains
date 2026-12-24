import { helper } from './helper.js';
import { openEar, forWhisper } from './open-ear.js';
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
  const parts = []; let ear, floor = 0.012, spoke = 0, lastLoud = 0, t = 0, done; const over = new Promise(r => (done = r)); signal.addEventListener('abort', done, { once: true });
  ear = await openEar(({ pcm, raw }) => {
    let s = 0; for (const v of pcm) s += v * v; const rms = Math.sqrt(s / pcm.length); t += pcm.length / (ear?.rate ?? 16000); parts.push(pcm);
    if (t < 0.25) floor = Math.max(0.003, Math.min(0.03, rms * 2)); onLevel(Math.min(1, rms * 14));
    if (rms > floor * 1.5 && rms > raw * 0.25) { spoke++; lastLoud = t; } // loud, and not just the game itself
    if (t > 7 || (spoke > 3 && t - lastLoud > pause / 1000)) done();
  }, () => done());
  try { if (!signal.aborted) await over; if (signal.aborted || spoke <= 3) return null; return await forWhisper(parts, ear.rate); } finally { ear.stop(); }
}

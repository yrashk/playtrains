// Spoken train commands. Whisper runs on this device; recordings are dropped after each phrase.
import { transcribe, prepareEar } from './name.js';
import { WordFinder } from './word-finder.js';
import { useMic } from './audio.js';
import { SelfEar } from './self-hearing.js';
const WORDS = [
  ['fly', /\b(fly|flying|flight|flies|flyer|take ?off|wings)\b/], ['land', /\b(land|landing)\b/],
  ['cabin', /\b(cabin|cabins|cabinet|cabbing|kevin|cab|inside)\b/], ['roof', /\b(roof|roofs|ruff|rufe|ruth|woof|rooftop|on top)\b/], ['above', /\b(above|sky)\b/], ['follow', /\b(follow|behind|outside)\b/],
  ['reset', /\b(reset|start over|start again|start all over|erase|new game|delete)\b/],
  ['stop', /\b(stop|stops|stopped|halt|whoa|woah|brakes?)\b/], ['tune', /\b(tune|tunes|tuning|song|songs|music|carol)\b/],
  ['slower', /\b(slow|slower|slowly|slow down)\b/], ['faster', /\b(fast|faster|quick|quicker|speed up|hurry)\b/],
  ['back', /\b(reverse|back|backwards?|back up)\b/], ['mountain', /\b(mountains?|roller ?coaster|coaster|loop)\b/], ['left', /\bleft\b/], ['right', /\bright\b/],
  ['whistle', /\b(whistle|whistles|whistling|toot|tooth|choo|chu|horn|beep)\b/], ['puff', /\b(po+f|pu+f+s?|puffs|steam|smoke|chuff)\b|\b([pt]o\w{1,3}) \2\b/], // "poof poof" is often written down as "post post"
  ['reindeer', /\b(rein ?deers?|norway)\b/], ['change', /\b(change|changes|switch|swap|other train|another train)\b/], ['tunnel', /\b(tunnel|tunnels|station|thailand)\b/],
  ['world', /\b(maps?|world)\b/],
  ['go', /\b(forward|forwards|go|ahead|drive|start)\b/],
];
/** "Jingle, go faster please!" → 'faster'. Long sentences are chatter, not orders. */
export function findCommand(text) {
  const s = text.toLowerCase().replace(/\[[^\]]*\]|\([^)]*\)/g, ' ').replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!s || new Set(s.split(' ')).size > 7 || /\b(don't|do not|not)\b/.test(s)) return null;
  return WORDS.find(([, r]) => r.test(s))?.[0] ?? null;
}
const TAP = "registerProcessor('tap', class extends AudioWorkletProcessor { constructor() { super(); this.b = new Float32Array(1024); this.n = 0; } process([i]) { if (i[0]) for (const v of i[0]) { this.b[this.n++] = v; if (this.n === 1024) { this.port.postMessage(this.b.slice()); this.n = 0; } } return true; } });";

/** Two or more words in a row from the line being spoken are the game hearing itself. A single "stop" is hers. */
const plain = t => t.toLowerCase().replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
export const echoes = (text, own) => { const t = plain(text); return !!own && t.includes(' ') && ` ${plain(own)} `.includes(` ${t} `); };
/** loud(): the train whistle is blowing, so only a strong voice counts. line(): what the game is saying right now, so its own words are not taken for hers. */
export function voiceCommands({ onCommand, onState, loud, line = () => '', level = () => 0, onVoice = () => {}, onMiss = () => {} }) {
  const me = { active: false }; let session = 0, stream, ctx, busy = false, letGo = null;
  me.stop = (state = 'off') => { session++; me.active = busy = false; next = finder = null; onVoice(false); stream?.getTracks().forEach(t => t.stop()); stream = null; letGo?.(); letGo = null; if (ctx) void ctx.close(); ctx = null; onState(state); };
  let next = null, finder = null;
  me.hear = async (pcm, own = '', self = [false, false]) => {
    if (busy) { next = [pcm, own, self]; return null; } // the newest order waits its turn instead of being lost
    busy = true; const id = session; onState('thinking');
    try {
      const text = await transcribe(pcm, 12); if (id !== session) return null; me.last = text; if (me.answer?.(text)) return null;
      const c = findCommand(text); if (self[c ? 1 : 0] || (c && echoes(text, own))) return null; // the game's own music and voices
      if (finder) finder.misses = c ? 0 : finder.misses + 1; if (c) onCommand(c); else onMiss(text); return c;
    } catch { return null; } finally { if (id === session) { busy = false; onState('listening'); if (next) { const n = next; next = null; void me.hear(...n); } } }
  };
  me.start = async () => {
    const id = ++session; me.active = true; onState('starting', 0);
    try {
      letGo?.(); letGo = useMic(); const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      if (id !== session) return s.getTracks().forEach(t => t.stop()); stream = s; s.getAudioTracks()[0].onended = () => { if (id === session) me.stop('error'); };
      await new Promise((ok, no) => prepareEar(p => { if (p === null) no(new Error('model')); else if (p === 1) ok(); else if (id === session) onState('starting', p); })); if (id !== session) return;
      ctx = new (window.AudioContext || window.webkitAudioContext)(); const url = URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' })); await ctx.audioWorklet.addModule(url); URL.revokeObjectURL(url); if (id !== session) return;
      const rate = ctx.sampleRate, block = 1024 / rate, tap = new AudioWorkletNode(ctx, 'tap', { numberOfOutputs: 0 }); ctx.createMediaStreamSource(s).connect(tap);
      finder = new WordFinder(rate); let own = '', was = false; const ear = new SelfEar(block);
      tap.port.onmessage = ({ data }) => {
        if (id !== session) return; 
        let e = 0; for (const v of data) e += v * v; ear.push(Math.sqrt(e / data.length), level()); const talking = line(); if (!finder.said) own = ''; own ||= talking; const parts = finder.push(data, !!talking || loud());
        const now = finder.hearing; if (now !== was) onVoice(was = now); if (parts) void send(parts, rate, own, [ear.isGame(parts.length), ear.isGame(parts.length, true)]);
      };
      onState('listening');
    } catch (e) { if (id === session) me.stop(e?.name === 'NotAllowedError' ? 'denied' : 'error'); }
  };
  async function send(parts, rate, own, self) {
    const n = parts.length * 1024, off = new OfflineAudioContext(1, Math.ceil(n * 16000 / rate), 16000), b = off.createBuffer(1, n, rate); parts.forEach((p, i) => b.copyToChannel(p, 0, i * 1024));
    const src = off.createBufferSource(); src.buffer = b; src.connect(off.destination); src.start(); return me.hear((await off.startRendering()).getChannelData(0).slice(), own, self);
  }
  return me;
}

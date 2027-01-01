// Spoken train commands. Whisper runs on this device; recordings are dropped after each phrase.
import { transcribe, prepareEar } from './name.js';
import { WordFinder } from './word-finder.js';
import { openEar, forWhisper } from './open-ear.js';
const WORDS = [
  ['fly', /\b(fly|flying|flight|flies|flyer|take ?off|wings)\b/], ['land', /\b(land|landing)\b/],
  ['cabin', /\b(cabin|cabins|cabinet|cabbing|kevin|cab|inside)\b/], ['roof', /\b(roof|roofs|ruff|rufe|ruth|woof|rooftop|on top)\b/], ['above', /\b(above|sky)\b/], ['follow', /\b(follow|behind|outside)\b/],
  ['reset', /\b(reset|start over|start again|start all over|erase|new game|delete)\b/],
  ['stop', /\b(stop|stops|stopped|halt|whoa|woah|brakes?)\b/], ['tune', /\b(tune|tunes|tuning|song|songs|music|carol)\b/],
  ['slower', /\b(slow|slower|slowly|slow down)\b/], ['faster', /\b(fast|faster|quick|quicker|speed up|hurry)\b/],
  ['back', /\b(reverse|back|backwards?|back up)\b/], ['mountain', /\b(mountains?|roller ?coaster|coaster|loop)\b/], ['left', /\bleft\b/], ['right', /\bright\b/],
  ['whistle', /\b(whistle|whistles|whistling|toot|tooth|choo|chu|horn|beep)\b/], ['puff', /\b(po+f|pu+f+s?|puffs|steam|smoke|chuff)\b|\b([pt]o\w{1,3}) \2\b/], // "poof poof" is often written down as "post post"
  ['reindeer', /\b(rein ?deers?|rain ?(deer|dear|beer|bear)s?|norway|r(ei|ai)[nm]\w* ?(\w+ )?station|reimbeast\w*)\b/], ['change', /\b(change|changes|switch|swap|other train|another train)\b/], ['tunnel', /\b(tunnel|tunnels|station|thailand)\b/],
  ['core', /\b(dinosaurs?|dinos?|drill|drills|digger|dig|under ?ground|lava|volcanos?|volcanoes|(middle|center|centre|core) of the (earth|world)|the earth|to the core)\b/], ['garden', /\b(gardens?|flowers?|black ?holes?|workshop|castle|vines?)\b/], ['moon', /\b(moon|moons|rocket|rockets|space ?ship|moonport)\b/], ['world', /\b(maps?|world)\b/],
  ['go', /\b(forward|forwards|go|ahead|drive|start)\b/],
];
/** "Jingle, go faster please!" → 'faster'. Long sentences are chatter, not orders. */
export function findCommand(text) {
  const s = text.toLowerCase().replace(/\[[^\]]*\]|\([^)]*\)/g, ' ').replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!s || new Set(s.split(' ')).size > 7 || /\b(don't|do not|not)\b/.test(s)) return null;
  return WORDS.find(([, r]) => r.test(s))?.[0] ?? null;
}

/** Two or more words in a row from the line being spoken are the game hearing itself. A single "stop" is hers. */
const plain = t => t.toLowerCase().replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
export const echoes = (text, own) => { const t = plain(text); return !!own && t.includes(' ') && ` ${plain(own)} `.includes(` ${t} `); };
/** loud(): the train whistle is blowing, so only a strong voice counts. line(): what the game is saying right now, so its own words are not taken for hers. */
export function voiceCommands({ onCommand, onState, loud, line = () => '', onVoice = () => {}, onMiss = () => {} }) {
  const me = { active: false }; let session = 0, ear = null, busy = false;
  me.stop = (state = 'off') => { session++; me.active = busy = false; next = finder = null; onVoice(false); ear?.stop(); ear = null; onState(state); };
  let next = null, finder = null;
  me.hear = async (pcm, own = '') => {
    if (busy) { next = [pcm, own]; return null; } // the newest order waits its turn instead of being lost
    busy = true; const id = session; onState('thinking');
    try {
      const text = await transcribe(pcm, 12); if (id !== session) return null; me.last = text; if (me.answer?.(text)) return null;
      const c = findCommand(text); if (c && echoes(text, own)) return null; // the game's own words
      if (finder) finder.misses = c ? 0 : finder.misses + 1; if (c) onCommand(c); else onMiss(text); return c;
    } catch { return null; } finally { if (id === session) { busy = false; onState('listening'); if (next) { const n = next; next = null; void me.hear(...n); } } }
  };
  me.start = async () => {
    const id = ++session; me.active = true; onState('starting', 0);
    try {
      let own = '', was = false, on = false;
      const e = await openEar(({ pcm, raw }) => {
        if (id !== session || !on) return; const talking = line(); if (!finder.said) own = ''; own ||= talking; const parts = finder.push(pcm, !!talking || loud(), raw);
        const now = finder.hearing; if (now !== was) onVoice(was = now); if (parts) void forWhisper(parts, e.rate).then(x => id === session && me.hear(x, own));
      }, () => { if (id === session) me.stop('error'); });
      if (id !== session) return e.stop(); ear = e; // the room is learned while the listener loads
      await new Promise((ok, no) => prepareEar(p => { if (p === null) no(new Error('model')); else if (p === 1) ok(); else if (id === session) onState('starting', p); })); if (id !== session) return;
      finder = new WordFinder(ear.rate, 512); on = true; onState('listening');
    } catch (e) { if (id === session) me.stop(e?.name === 'NotAllowedError' ? 'denied' : 'error'); }
  };
  return me;
}

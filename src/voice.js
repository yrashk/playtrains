// Spoken lines. Kokoro-82M (Apache-2.0) runs in a worker on this device, turns
// each line into sound once, and the clips are kept in IndexedDB afterwards.
import { playVoice } from './audio.js';

const CAST = { // [Kokoro voice, speaking speed, playback pitch]
  jingle: ['af_heart', 0.95, 1.06], fox: ['bf_emma', 0.9, 1.14], penguin: ['am_puck', 0.85, 1.26], owl: ['bm_george', 0.95, 1.0],
  bunny: ['af_sky', 0.9, 1.24], bear: ['am_fenrir', 1.0, 0.88], reindeer: ['af_bella', 0.9, 1.12], santa: ['am_santa', 0.9, 0.98], yeti: ['am_fenrir', 1.05, 0.78],
};
// {n} becomes ", Name" once we know it. Ordered by when she is likely to hear them, so early lines are ready first.
export const LINES = {
  ask: ['jingle', "Hi! I'm Jingle, the Christmas train! What's your name?"],
  tapmic: ['jingle', 'Tap the microphone, and tell me!'],
  listening: ['jingle', "I'm listening!"],
  think: ['jingle', 'Oh, let me think!'],
  lovely: ['jingle', 'Oh, what a lovely name!'],
  isee: ['jingle', 'Oh, I see!'],
  right: ['jingle', 'Is that right?'],
  yesno: ['jingle', 'Say yes, or no!'],
  unheard: ['jingle', "I couldn't hear you. Try again!"],
  unclear: ['jingle', "I didn't catch that. Try again!"],
  learning: ['jingle', "I'm still learning to listen. One moment!"],
  typeit: ['jingle', "I can't hear you right now. You can type your name!"],
  askface: ['jingle', 'Do you want to drive the train with your face?'],
  askvoice: ['jingle', 'Do you want to tell me what to do with your voice?'],
  hello: ['jingle', "Hello{n}! You are the engineer today! Pull the lever up, and off we go!"],
  friends: ['jingle', "Five friends are waiting for us in the snow. Let's find them all!"],
  choose: ['jingle', 'The track splits ahead. Which way shall we go? You choose!'],
  slow: ['jingle', 'I see a friend! Slow down, and stop at the platform.'],
  missed: ['jingle', "Oops! We rolled a little too far. Let's back up!"],
  fox: ['fox', "You found me! I'm Fox. Can I play my strings on your train?"],
  bear: ['bear', "Hello there! I'm Bear, and I brought my big drum. Boom, boom, boom!"],
  owl: ['owl', "Hoo hoo! Good evening. I shall play the flute for you."],
  penguin: ['penguin', "Honk honk! I'm Penguin! I play the tuba. Honk!"],
  reindeer: ['reindeer', "Oh, hooray! I'm Reindeer, and I have sleigh bells! Listen!"],
  more: ['jingle', 'Listen{n}! Our band is getting bigger!'],
  all: ['jingle', "Everyone is on board! Now let's go to the village station, and light the big Christmas tree!"],
  village: ['jingle', 'There is the big tree! Slow down, and stop at the red station!'],
  santa: ['santa', 'Ho ho ho! Merry Christmas{n}! What a wonderful engineer you are!'],
  done: ['jingle', 'You did it{n}! Look at the tree! It is so beautiful!'],
  gift: ['santa', 'I brought you a present{n}. Tap it, and see what is inside!'],
  bell: ['jingle', 'A golden bell! Listen to it ring when you blow the whistle!'],
  yeti: ['yeti', 'Hello, little train! You found me! Shh, I am a secret yeti.'],
  missing: ['jingle', 'Some friends are still waiting in the snow. Follow the golden dots, and we will find them!'],
  talk: ['jingle', 'I am listening! Tell me what to do!'],
  erase: ['jingle', 'Do you want to start all over? I will forget everything. Yes, or no?'],
  wild: ['jingle', 'Here comes the mountain! Hold on tight! Woo hoo!'],
  help: ['jingle', 'Listen! Somebody is calling from the top of the mountain. Let us go and help!'],
  bunny: ['bunny', "You found me! I'm Snowflake the bunny, and I was lost up here! Can I ride with you?"],
  loop: ['jingle', 'We are upside down! Wheeee!'],
  stars: ['jingle', 'You caught all the golden stars{n}! You are a superstar!'],
  fly: ['jingle', 'Up, up, and away! Look where you want to go, and we will fly there!'],
  rolling: ['jingle', 'Uh-oh! We are rolling backwards! Push the lever up!'],
  soon: ['jingle', 'Hold on! We will fly as soon as we are out of here!'],
  landed: ['jingle', 'Back on the track! What a beautiful flight{n}!'],
  star: ['owl', 'Hoo! A shooting star! Quick, make a wish!'],
  isit: ['jingle', '{N}!'],
  again: ['jingle', 'Oops, sorry! Tell me your name one more time.'],
  head: ['jingle', 'Now you can drive with your head! Lean in to go, and tilt to choose the track.'],
};

const clips = new Map(), keys = new Map(); let db, worker, idle, report = () => {}, name = '', current, queue = Promise.resolve(), token = 0;
const text = id => LINES[id][1].replace('{n}', name && ', ' + name).replace('{N}', name);
const key = id => JSON.stringify([text(id), ...CAST[LINES[id][0]].slice(0, 2), 'q8']);
const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const usable = id => id !== 'isit'; // the read-back is made on the spot and never stored
const DIALOG = new Set(['ask', 'tapmic', 'listening', 'think', 'lovely', 'isee', 'right', 'yesno', 'unheard', 'unclear', 'learning', 'typeit', 'isit', 'again', 'askface', 'askvoice']);

function engine() {
  if (worker) return worker;
  worker = new Worker(new URL('./voice-worker.js', import.meta.url), { type: 'module' });
  const fail = e => { console.warn('Voices unavailable:', e); worker?.terminate(); worker = null; report('failed', 0); };
  worker.onerror = e => fail(e.message);
  worker.onmessage = ({ data }) => {
    if (data.error) return fail(data.error);
    if (data.progress !== undefined) return report('loading', data.progress * 0.7);
    const clip = { pcm: data.pcm, rate: data.rate };
    if (db && data.id !== 'isit') try { db.transaction('clips', 'readwrite').objectStore('clips').put(clip, data.key); } catch {}
    if (data.key === key(data.id)) { clips.set(data.id, clip); keys.set(data.id, data.key); }
    progress();
  };
  return worker;
}
function progress() {
  const all = Object.keys(LINES).filter(usable), k = all.filter(id => keys.get(id) === key(id)).length / all.length;
  report(k === 1 ? 'ready' : 'loading', 0.7 + 0.3 * k); clearTimeout(idle);
  if (k === 1) idle = setTimeout(() => { worker?.terminate(); worker = null; }, 300000); // free the memory once everything is spoken
}
async function prepare(ids, first) {
  const todo = [];
  for (const id of ids) {
    const k = key(id); if (keys.get(id) === k) continue; clips.delete(id);
    const c = db && await req(db.transaction('clips').objectStore('clips').get(k)).catch(() => null);
    if (c) { clips.set(id, c); keys.set(id, k); } else todo.push({ id, dialog: DIALOG.has(id), key: k, text: text(id), voice: CAST[LINES[id][0]][0], speed: CAST[LINES[id][0]][1] });
  }
  if (todo.length) { clearTimeout(idle); engine().postMessage({ lines: todo, first }); }
}
export async function loadVoices(who, onProgress) {
  name = who; report = onProgress;
  try { const o = indexedDB.open('jingle-voices', 1); o.onupgradeneeded = () => o.result.createObjectStore('clips'); db = await req(o); } catch { db = null; }
  await prepare(Object.keys(LINES).filter(usable)); progress();
}
/** Learn a name. Only the read-back is made until it is confirmed. */
export async function setName(who, confirmed) { name = who; await prepare(confirmed ? Object.keys(LINES).filter(id => LINES[id][1].includes('{n}')) : ['isit'], true); progress(); }
/** Keep the voice model loaded and free for her name while the name screen is open. */
export function nameTime(on) { if (on || worker) { clearTimeout(idle); engine().postMessage({ hold: on }); if (!on) progress(); } }
export async function whenReady(id, ms = 45000) { const t = performance.now(); while (!clips.has(id) && performance.now() - t < ms && worker) await new Promise(r => setTimeout(r, 120)); return clips.has(id); }
/** Drop every stored clip that speaks this name. */
export const forget = async who => { if (!db || !who) return; const s = db.transaction('clips', 'readwrite').objectStore('clips'); for (const k of await req(s.getAllKeys())) if (String(k).includes(who)) await req(s.delete(k)); };
export const hasLine = id => clips.has(id);
/** Say a line after whatever is being said; `now` interrupts instead. */
export function say(id, { now = false } = {}) {
  if (now) { token++; current?.stop(); }
  const mine = token, asked = performance.now();
  return (queue = queue.then(async () => {
    const c = clips.get(id); if (!c || mine !== token || say.muted || !say.fits(id, (performance.now() - asked) / 1000)) return false;
    current = playVoice(c.pcm, c.rate, CAST[LINES[id][0]][2]); say.speaker = LINES[id][0]; say.line = LINES[id][1];
    await current.done; current = null; say.speaker = null; say.line = ''; return true;
  }));
}
/** Asked right before a line is spoken: does it still fit the moment? */
say.fits = () => true;
say.stop = () => { token++; current?.stop(); };

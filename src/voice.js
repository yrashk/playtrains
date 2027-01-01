// Spoken lines, recorded once with Kokoro-82M (Apache-2.0) and shipped in voices/ (see tools/record-voices.js).
// On a computer the same model also runs in a worker, to put her name into the sentences; those clips stay in IndexedDB.
import { playVoice, decodeVoice } from './audio.js';
import { helper } from './helper.js';
import { FAR_LINES, FAR_CAST, FAR_GROUPS } from './far-lines.js';

const CAST = { ...FAR_CAST, // [Kokoro voice, speaking speed, playback pitch]
  jingle: ['af_heart', 0.95, 1.06], fox: ['bf_emma', 0.9, 1.14], penguin: ['am_puck', 0.85, 1.26], owl: ['bm_george', 0.95, 1.0],
  mali: ['af_bella', 0.95, 1.1], elephant: ['am_fenrir', 0.95, 0.95], gibbon: ['am_puck', 0.95, 1.2], buffalo: ['bm_george', 0.95, 0.86], hornbill: ['bf_emma', 0.95, 1.2], cat: ['af_sky', 0.9, 1.16],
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
  gift2: ['santa', 'Ho ho ho! You are back{n}! I have another surprise for you. Tap it!'],
  g_teddy: ['jingle', 'A teddy bear! He can sit on my roof, and look out for us!'],
  g_star: ['jingle', 'A star lantern! Now we shine everywhere we go!'],
  g_box: ['jingle', 'A music box! Listen! It has its own little tune.'],
  g_globe: ['jingle', 'A snow globe! There is a tiny snowy village inside!'],
  g_birds: ['jingle', 'A birdhouse! Blow the whistle, and the little bird will sing with us!'],
  g_balloons: ['jingle', 'Balloons! One, two, three, four, five! So many colors!'],
  g_hat: ['jingle', 'A Santa hat, just for me! How do I look{n}?'],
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
  tunnel: ['jingle', 'Look! A tunnel, right under the great mountain! Shall we go in? You choose!'],
  inside: ['jingle', 'Ooh! Look at all the ice and the lights!'],
  arrive: ['jingle', 'This is the big station inside the mountain. Stop here, and you can drive another train!'],
  swap_thai: ['jingle', 'That is my friend Mali, the train from Thailand! Do you want to drive her? Tap her picture!'],
  bye: ['jingle', 'Have fun{n}! I will wait right here with a cup of cocoa.'],
  greet: ['jingle', 'You came back{n}! I missed you. Where shall we go now?'],
  passby: ['jingle', 'Look up! That is Mali, flying over the mountain!'],
  world: ['jingle', 'This is our whole world{n}! Look, there is our train!'],
  pole: ['jingle', 'Left goes around the frozen pond. Right goes to the reindeer station!'],
  moonport: ['jingle', 'Left goes to the Moonport! A real rocket is waiting there! Right goes to the reindeer station!'],
  swap_core: ['jingle', 'That train with the big drill is Ember! She can dig all the way down, to the middle of the Earth, where the dinosaurs live! Do you want to go? Tap the picture!'],
  swap_moon: ['jingle', 'That silver train is Luna! She lives on the Moon! Do you want to fly there in a rocket? Tap the picture!'],
  swap_norway: ['jingle', 'That red train is Fjell, from Norway! Do you want to fly there with the reindeer? Tap the picture!'],
  over_norway: ['jingle', 'Look down there! That is Norway, with tall mountains and waterfalls!'],
  over_thai: ['jingle', 'Look down there! That is Thailand! It is warm and sunny.'],
  homeward: ['jingle', 'Time to fly home. I know the way!'],
  // Mali's land. The part before _ is the train that speaks these.
  mali_greet: ['mali', "Sah-waht-dee kah{n}! That means hello! I am Mali. Pull the lever up, and let's ride into the sunshine!"],
  mali_friends: ['mali', 'Five friends are waiting in Thailand. Each one will teach us something!'],
  mali_choose: ['mali', 'The track splits! Left, or right? You choose!'],
  mali_sea: ['mali', 'Left goes to the market. Right goes over the sea! Which way{n}?'],
  mali_slow: ['mali', 'I see a friend! Slow down, and stop at the platform.'],
  mali_missed: ['mali', "Oops, a little too far. Let's back up!"],
  mali_market: ['mali', 'This market is right on the rails! Blow the horn, and watch it fold away!'],
  mali_temple: ['mali', 'See the golden temple? People go there to be quiet, and kind.'],
  mali_water: ['mali', 'Now we are riding on the sea! It feels like floating!'],
  mali_wave: ['mali', 'Elephants! Blow the horn, and they will answer!'],
  elephant: ['elephant', 'Hello! I am Elephant. In Thai my name is chahng! My trunk has no bones at all, but I can pick up one tiny peanut. I brought my big drum!'],
  gibbon: ['gibbon', 'Hoo hoo hoo! I am Gibbon! I have no tail, and every morning I sing with my family. I play the wooden bars!'],
  buffalo: ['buffalo', 'Hello, my friend. I am Water Buffalo. Rice is a grass, and it loves wet feet, just like me! Here is my gong.'],
  hornbill: ['hornbill', 'Good day! I am Hornbill. I eat fruit, and drop the seeds, so I plant new trees all over the forest! I play the flute.'],
  cat: ['cat', 'Meow! I am a Siamese cat. Siam is the old name of Thailand! My little cymbals go ching, ching!'],
  mali_more: ['mali', 'Listen{n}! Our band is growing!'],
  mali_all: ['mali', "Everyone is here! Now let's go to the river station. Something beautiful will happen!"],
  mali_village: ['mali', 'There is the river station! Slow down, and stop.'],
  mali_missing: ['mali', 'Some friends are still waiting. Follow the golden dots!'],
  mali_done: ['mali', 'Look{n}! Lanterns! People make a wish, and let them fly up into the sky. Make a wish too!'],
  mali_arrive: ['mali', 'Here is a station where you can change trains! Stop at the platform, and tap the other train!'],
  mali_swap_china: ['mali', 'We are above the clouds! That is Long, the fast train from China. Do you want to drive him? Tap the picture!'],
  mali_over_china: ['mali', 'Look down! That is China! Can you see the Great Wall?'],
  mali_swap_snow: ['mali', 'Do you want to drive Jingle again? Tap the picture!'],
  mali_bye: ['mali', 'Kop koon kah! That means thank you! See you soon{n}!'],
  mali_passby: ['mali', 'Look up! There goes Jingle, flying home!'],
  mali_over_snow: ['mali', 'Brr! Look at all that snow! That is where Jingle lives!'],
  mali_homeward: ['mali', 'Time to fly home. Hold on!'],
  mali_fly: ['mali', 'Up we go! Look where you want to fly!'],
  mali_soon: ['mali', 'We will fly as soon as we are out in the sunshine!'],
  mali_landed: ['mali', 'Back on the rails! That was so much fun{n}!'],
  mali_star: ['mali', 'Look, a shooting star! Quick, make a wish!'],
  mali_bridge: ['mali', 'Left is the sea. Right is a bridge, all the way up into the clouds! Shall we?'],
  mali_ferry: ['mali', 'Left goes home. Right goes to the sea, where a big ship is waiting for us! Which way?'],
  mali_swap_canada: ['mali', 'We are on a ship! It is so big, it can carry a whole train! Do you want to sail across the ocean, to Canada? Tap the picture!'],
  mali_sail: ['mali', 'Off we go, over the big, big ocean! Blow the horn, and the dolphins will jump!'],
  mali_whale: ['mali', 'Look, whales! They are the biggest animals in the whole world. And those little lights are jellyfish!'],
  mali_over_canada: ['mali', 'Look down! That is Vancouver Island, in Canada! So many tall trees!'],
  mali_rolling: ['mali', 'Oh oh! We are rolling backwards! Push the lever up!'],
  sunset: ['jingle', "The sun is going down. Let's have one more adventure!"], sleepy: ['jingle', "I am getting sleepy. Let's stop at the next station."], goodnight: ['jingle', 'Good night{n}! Sleep well. I will wait right here for you.'], tomorrow: ['jingle', 'Shhh! Everyone is sleeping. See you tomorrow!'],
  mali_sunset: ['mali', "The sun is going down. Let's have one more adventure!"], mali_sleepy: ['mali', "I am getting sleepy. Let's stop at the next station."], mali_goodnight: ['mali', 'Good night{n}! Sleep well. I will wait right here for you.'], mali_tomorrow: ['mali', 'Shhh! Everyone is sleeping. See you tomorrow!'],
  ...FAR_LINES,
  isit: ['jingle', '{N}!'],
  again: ['jingle', 'Oops, sorry! Tell me your name one more time.'],
  head: ['jingle', 'Now you can drive with your head! Lean in to go, and tilt to choose the track.'],
  look: ['jingle', 'Now you can look around with your head! Turn, and see what is there.'],
};

const clips = new Map(), keys = new Map(); let db, worker, idle, report = () => {}, name = '', current, queue = Promise.resolve(), token = 0;
// Words the voice model would spell out or read wrongly: [word, the sounds it makes of it, the right sounds]
const SOUNDS = [['fjell', '[ˈˌ]?ɛfdʒ[ˈˌ]?ɛl', 'fjˈɛl'], ['pryvit', 'pɹ[ˈˌ]?aɪvɪt', 'pɹˈɪvˈiːt'], ['bzz', 'b[ˈˌ]?iːz[ˈˌ]?iːz[ˈˌ]?iː', 'bˈəzzz'],
  ['sakura', 's[æa]kjˈʊə?ɹ+ə', 'sˈɑːkʊɹɑː'], ['arigato', '[æa]ɹɪɡˈɑː[ɾtT](?:oʊ|əʊ|O|Q)', 'ɑːɹiɡˈɑːtoʊ'], ['konnichiwa', 'kˈ(?:ɑː|ɒ)nɪʃˌɪwə', 'koʊnnˈiːtʃiwɑː'], ['sayonara', 'sˌaɪənˈɑːɹ+ə', 'sˌɑːjoʊnˈɑːɹɑː'], ['kyoto', 'kaɪˈ(?:oʊ|əʊ)[ɾtT](?:oʊ|əʊ)', 'kjˈoʊtoʊ'], ['tokyo', 'tˈ(?:oʊ|əʊ)kɪˌ(?:oʊ|əʊ)', 'tˈoʊkjoʊ'],
  ['osaka', '(?:ɑː|ɒ)sˈɑːkə', 'ˈoʊsɑːkɑː'], ['sapporo', 's[æa]pˈ[oɔ]ːɹ(?:oʊ|əʊ)', 'sˈɑːpoʊɹoʊ'], ['tohoku', 't(ˈ)(?:oʊ|əʊ)h(?:oʊ|əʊ)kˌuː', 'toʊhˈoʊkuː'], ['tanuki', 't(?:ˈæn|anˈ)uːki', 'tˈɑːnuːki'],
  ['ptera', 'tˈiəɹə', 'tˈɛɹə'], ['stego', 'stˈiːɡ', 'stˈɛɡ']];
/** The corrections a sentence needs. They are part of its key, so clips from before are not used again. */
const sounds = t => SOUNDS.filter(([w]) => t.toLowerCase().includes(w)).map(([, wrong, right]) => [wrong, right]);
const text = id => LINES[id][1].replace('{n}', name && ', ' + name).replace('{N}', name);
const key = id => JSON.stringify([text(id), ...CAST[LINES[id][0]].slice(0, 2), 'q8', ...sounds(LINES[id][1])]);
// Every sentence is also shipped as a small sound file, named after its words and voice; without her name in it
const hash = t => { let a = 0x811c9dc5, b = 0x1b873593; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193) >>> 0; b = Math.imul(b ^ c, 0x5bd1e995) >>> 0; b ^= b >>> 13; } return ((a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0')).slice(0, 12); };
const plain = id => LINES[id][1].replace('{n}', ''), file = id => hash(JSON.stringify([plain(id), ...CAST[LINES[id][0]].slice(0, 2), ...sounds(plain(id))]));
/** What tools/record-voices.js has to record. */
export const recipe = () => Object.keys(LINES).filter(id => id !== 'isit').map(id => ({ id, file: file(id), pack: group(id) ?? 'jingle', text: plain(id), voice: CAST[LINES[id][0]][0], speed: CAST[LINES[id][0]][1], sounds: sounds(plain(id)) }));
const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
// Lines of a faraway land are made only when she is about to go there
const GROUPS = { ...FAR_GROUPS, mali: ['elephant', 'gibbon', 'buffalo', 'hornbill', 'cat'] }, group = id => Object.keys(GROUPS).find(g => id.startsWith(g + '_') || GROUPS[g].includes(id)), wanted = new Set();
const usable = id => id !== 'isit' && (!group(id) || wanted.has(group(id))); // the read-back is made on the spot and never stored
const DIALOG = new Set(['ask', 'tapmic', 'listening', 'think', 'lovely', 'isee', 'right', 'yesno', 'unheard', 'unclear', 'learning', 'typeit', 'isit', 'again', 'askface', 'askvoice']);

function engine() {
  if (worker) return worker;
  worker = helper('voice-worker', { type: 'module' });
  const fail = e => { console.warn('Voices unavailable:', e); worker?.terminate(); worker = null; };
  worker.onerror = e => fail(e.message);
  worker.onmessage = ({ data }) => {
    if (data.error) return fail(data.error);
    if (data.progress !== undefined) return;
    const clip = { pcm: data.pcm, rate: data.rate };
    if (db && data.id !== 'isit') try { db.transaction('clips', 'readwrite').objectStore('clips').put(clip, data.key); } catch {}
    if (data.key === key(data.id)) { clips.set(data.id, clip); keys.set(data.id, data.key); }
    progress();
  };
  return worker;
}
function progress() { // the model's memory is given back once her name is in every sentence
  clearTimeout(idle); if (worker && Object.keys(LINES).filter(named).every(id => keys.get(id) === key(id))) idle = setTimeout(() => { worker?.terminate(); worker = null; }, 120000);
}
// Computers also say her name. Phones and tablets are too small for the voice model, so there the sentences go without it.
const ua = navigator.userAgent, strong = !/iPhone|iPad|iPod|Android|Mobile/i.test(ua) && !(/Mac/.test(ua) && navigator.maxTouchPoints > 1);
const packed = new Map(), packs = new Map(); let index = null, settled = false, listed; const list = new Promise(r => (listed = r)); // which recordings there are
/** Fetch the recorded sentences of one land: one file for all of them. */
function pack(p) {
  if (!packs.has(p)) packs.set(p, (async () => {
    await list; if (!index) throw new Error('no list of voices');
    const ids = Object.keys(LINES).filter(id => (group(id) ?? 'jingle') === p && index[file(id)]), at = index['pack:' + p]; if (!ids.length) return;
    const r = await fetch(new URL(`../voices/${p}.bin?v=${at}`, import.meta.url)); if (!r.ok) throw new Error('voices ' + r.status); const all = await r.arrayBuffer();
    for (const id of ids) { const [a, n] = index[file(id)], c = { bytes: all.slice(a, a + n) }; packed.set(id, c); if (!clips.has(id)) clips.set(id, c); }
  })().catch(e => { packs.delete(p); throw e; }));
  return packs.get(p);
}
const named = id => id !== 'isit' && usable(id) && !!name && LINES[id][1].includes('{n}'), missing = id => id !== 'isit' && usable(id) && !packed.has(id);
/** Have the model speak what no recording can: her name, or a sentence that was never recorded. */
async function prepare(ids, first) {
  const todo = [];
  for (const id of ids) {
    const k = key(id); if (keys.get(id) === k && clips.has(id)) continue; keys.delete(id); packed.has(id) ? clips.set(id, packed.get(id)) : clips.delete(id); if (!strong) continue;
    const c = db && await req(db.transaction('clips').objectStore('clips').get(k)).catch(() => null);
    if (c) { clips.set(id, c); keys.set(id, k); } else todo.push({ id, dialog: DIALOG.has(id), key: k, text: text(id), voice: CAST[LINES[id][0]][0], speed: CAST[LINES[id][0]][1], sounds: sounds(LINES[id][1]) });
  }
  if (todo.length) { clearTimeout(idle); engine().postMessage({ lines: todo, first }); }
}
const fill = () => prepare(Object.keys(LINES).filter(id => named(id) || missing(id)));
/** Fetch the recordings that are still owed. A lost connection: try again, a little later each time. */
const owed = new Set(['jingle']); let again, pause = 3000;
async function collect() {
  clearTimeout(again);
  try {
    if (!index) { const r = await fetch(new URL('../' + (document.documentElement.dataset.voices ?? 'voices/index.json'), import.meta.url), { cache: 'no-cache' }); if (!r.ok) throw new Error('voices ' + r.status); index = await r.json(); }
    listed(); for (const p of [...owed]) { await pack(p); owed.delete(p); } pause = 3000; return true;
  } catch (e) { console.warn('Recorded voices are missing:', e); clearTimeout(again); again = setTimeout(collectLate, pause); pause = Math.min(60000, pause * 2); return false; } finally { listed(); }
}
async function collectLate() { if (await collect()) { report('ready', 1); await fill(); progress(); } }
addEventListener('online', () => { if (settled && owed.size) void collectLate(); });
export async function loadVoices(who, onProgress) {
  name = who; report = onProgress; report('loading', 0.2);
  try { const o = indexedDB.open('jingle-voices', 1); o.onupgradeneeded = () => o.result.createObjectStore('clips'); db = await req(o); } catch { db = null; }
  await collect() ? report('ready', 1) : report('failed', 0);
  settled = true; await fill(); progress();
}
/** Get another land's voices ready. */
export async function voicesFor(g) { if (!GROUPS[g] || wanted.has(g)) return; wanted.add(g); try { await pack(g); } catch { owed.add(g); clearTimeout(again); again = setTimeout(collectLate, pause); return; } await prepare(Object.keys(LINES).filter(id => group(id) === g && (named(id) || missing(id)))); progress(); }
/** Learn a name. Only the read-back is made until it is confirmed. */
export async function setName(who, confirmed) { name = who; await prepare(confirmed ? Object.keys(LINES).filter(id => usable(id) && LINES[id][1].includes('{n}') && (name || keys.has(id))) : ['isit'], true); progress(); }
/** Keep the voice model loaded and free for her name while the name screen is open. */
export function nameTime(on) { if (strong && (on || worker)) { clearTimeout(idle); engine().postMessage({ hold: on }); if (!on) progress(); } }
export async function whenReady(id, ms = 45000) { const t = performance.now(); while (!clips.has(id) && performance.now() - t < ms && (worker || !settled)) await new Promise(r => setTimeout(r, 120)); return clips.has(id); }
/** Drop every stored clip that speaks this name. */
export const forget = async who => { if (!db || !who) return; const s = db.transaction('clips', 'readwrite').objectStore('clips'); for (const k of await req(s.getAllKeys())) if (String(k).includes(who)) await req(s.delete(k)); };
export const hasLine = id => clips.has(id);
const waiting = new Set(); // asked for but not spoken yet, so nothing is queued twice
/** Say a line after whatever is being said; `now` interrupts instead. */
export function say(id, { now = false } = {}) {
  id = say.as(id); if (!LINES[id] || (!now && waiting.has(id))) return Promise.resolve(false); if (now) { token++; current?.stop(); }
  const mine = token, asked = performance.now();
  waiting.add(id); return (queue = queue.then(async () => {
    waiting.delete(id);
    const c = clips.get(id); if (!c || mine !== token || say.muted || !say.fits(id, (performance.now() - asked) / 1000)) return false;
    let clip = c; if (c.bytes) try { clip = await decodeVoice(c.bytes); } catch (e) { console.warn('Unreadable voice:', id, e); if ((c.bad = (c.bad ?? 0) + 1) > 2) { packed.delete(id); clips.delete(id); } return false; } // the others keep talking
    const { pcm, rate } = clip; if (mine !== token) return false;
    current = playVoice(pcm, rate, CAST[LINES[id][0]][2]); say.speaker = LINES[id][0]; say.line = LINES[id][1];
    await current.done; current = null; say.speaker = null; say.line = ''; return true;
  }).catch(e => { console.warn('Voice:', e); current = null; say.speaker = null; say.line = ''; return false; }));
}
/** Asked right before a line is spoken: does it still fit the moment? */
say.fits = () => true;
/** The train she drives may have its own words for a line. */
say.as = id => id;
say.stop = () => { token++; current?.stop(); };

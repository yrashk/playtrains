// How long she may play. A daily limit, bedtime hours, and the page for parents behind a sum or a PIN.
// Kept apart from the game's own save, so "erase everything" does not give the time back.
const KEY = 'jingle-parents', MORNING = 4 * 3600e3, MORE = 600; // a new day begins at four in the night
const START = { limit: 0, bed: false, from: '19:30', to: '07:00', pin: '', day: '', used: 0, extra: 0, stop: null, awake: 0, zone: '', trip: 0 };
let kept = { ...START }, owed = 0, flushed = 0;

const dayOf = t => { const d = new Date(t - MORNING); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'); };
const dayNumber = day => { const [y, m, d] = String(day).split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
// After a journey over two or more time zones the day starts afresh, but only once in 20 real hours: changing the clock there and back gains nothing
const FAR = 120, AGAIN = 20 * 3600e3, zoneNow = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone ?? ''; } catch { return ''; } };
/** How many minutes a place's clock is ahead of UTC. */
function ahead(zone, t) {
  const p = {}; for (const { type, value } of new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(t)) p[type] = +value;
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - t) / 60e3);
}
/** Has she travelled? Summer time is no journey: both places are compared at the same moment. */
function travelled(s, t) {
  const zone = zoneNow(), old = s.zone; if (!zone || zone === old) return false; s.zone = zone; if (!old) return false;
  try { return Math.abs(ahead(zone, t) - ahead(old, t)) >= FAR && Math.abs(t - s.trip) >= AGAIN; } catch { return false; }
}
/** What is stored now (another tab may have changed it), with yesterday's minutes cleared. */
function read(t = Date.now()) {
  try { const s = JSON.parse(localStorage[KEY] ?? 'null'); if (s) kept = { ...START, ...s }; } catch {}
  for (const k of ['limit', 'used', 'extra', 'awake', 'trip']) if (!Number.isFinite(kept[k])) kept[k] = 0; if (kept.stop !== null && !Number.isFinite(kept.stop)) kept.stop = null;
  const zone = kept.zone, trip = travelled(kept, t), on = dayNumber(dayOf(t)) - dayNumber(kept.day); if (trip) kept.trip = t;
  if (trip || !(on === 0 || on === -1)) Object.assign(kept, { day: dayOf(t), used: 0, extra: 0, stop: null }); // back to yesterday, by flying west, is no new day
  if (kept.zone !== zone) write();
  return kept;
}
function write() { try { localStorage[KEY] = JSON.stringify(kept); } catch {} }
const change = f => { flush(); f(read()); write(); };
function flush() { if (!owed) return; read().used += owed; owed = 0; flushed = Date.now(); write(); }

const seconds = hm => { const [h, m] = hm.split(':').map(Number); return h * 3600 + m * 60; };
/** Seconds until bedtime, 0 while it lasts. "10 more minutes" moves it. */
function bedLeft(s, t) {
  if (!s.bed || s.from === s.to) return Infinity;
  const d = new Date(t), now = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds(), a = seconds(s.from), b = seconds(s.to), night = a < b ? now >= a && now < b : now >= a || now < b;
  return Math.max(night ? 0 : (a - now + 86400) % 86400, (s.awake - t) / 1000);
}
/** The three things that can end the day: [seconds left, out of how many the sun shows, how close it must be to be shown]. */
const ends = (s, t) => { const used = s.used + owed; return [[s.limit ? s.limit * 60 + s.extra - used : Infinity, s.limit * 60 + s.extra, 1e9], [bedLeft(s, t), 3600, 3600], [s.stop === null ? Infinity : s.stop - used, MORE, 1e9]]; };

export const playtime = {
  /** Seconds of play left, Infinity without a limit. */
  left: (t = Date.now()) => Math.max(0, Math.min(...ends(read(t), t).map(e => e[0]))),
  /** How high the sun stands, 1 to 0. Null when there is nothing to show. */
  sun: (t = Date.now()) => { const e = ends(read(t), t).filter(([l, , close]) => l < close); return e.length ? Math.max(0, Math.min(1, ...e.map(([l, of]) => l / (of || 1)))) : null; },
  count(sec) { owed += sec; if (Date.now() - flushed > 5000) flush(); },
  flush,
  more() { change(s => { const t = Date.now(), [limit, bed, stop] = ends(s, t).map(e => Math.max(0, e[0])), want = Math.min(limit, bed, stop) + MORE; if (want === Infinity) return; if (limit < want) s.extra = s.used + want - s.limit * 60; if (bed < want) s.awake = t + want * 1000; if (stop < want) s.stop = s.used + want; }); },
  finish() { change(s => (s.stop = s.used)); },
  unfinish() { change(s => (s.stop = null)); },
  set(o) { change(s => { if ('limit' in o && o.limit !== s.limit) { s.extra = 0; s.stop = null; } if ('bed' in o || 'from' in o || 'to' in o) s.awake = 0; Object.assign(s, o); }); },
  get now() { const s = read(); return { ...s, used: s.used + owed }; },
};
addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => document.hidden && flush());

const HOLD = 3000, TRIES = 3;
/** The page itself. Buttons with data-parents open it: hold for three seconds, then answer.
    data-parents="games" asks the same, then goes on to `rooms.games` in place of this page. */
export function parentsPage(box, { onOpen, onClose, rooms = {} }) {
  const $ = s => box.querySelector(s), ask = $('.ask'), page = $('.page'); let mode = 'sum', typed = '', answer = '', first = '', wrong = 0, room = null;
  $('.pad').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join('') + '<i></i><button data-n="0">0</button><button data-n="back" aria-label="Delete the last digit">⌫</button>';

  const dots = () => { const n = mode === 'sum' ? answer.length : 4; $('.typed').textContent = mode === 'sum' ? typed.padEnd(n, '_').split('').join(' ') : [...Array(n)].map((_, i) => (i < typed.length ? '●' : '○')).join(' '); };
  function question(m, note = '') {
    mode = m; typed = ''; page.hidden = true; ask.hidden = false;
    if (m === 'sum') { let a, b; do { a = 4 + Math.floor(Math.random() * 6); b = 4 + Math.floor(Math.random() * 6); } while (a * b < 24); answer = String(a * b); $('.ask h2').textContent = `${a} × ${b} = ?`; }
    else $('.ask h2').textContent = { pin: 'Your PIN', new: 'Choose a PIN', again: 'Once more' }[m];
    $('.ask p').textContent = note || { sum: 'For grown-ups', pin: 'For grown-ups', new: 'Four digits. Write it down: there is no way to look it up.', again: 'Type the same four digits.' }[m]; dots();
  }
  const deny = () => { if (++wrong >= TRIES) return box.close(); ask.classList.remove('no'); void ask.offsetWidth; ask.classList.add('no'); question(mode, 'Not quite. Try again.'); };
  function digit(n) {
    if (ask.hidden) return; if (n === 'back') { typed = typed.slice(0, -1); return dots(); }
    typed += n; dots(); if (typed.length < (mode === 'sum' ? answer.length : 4)) return;
    if (mode === 'sum') typed === answer ? enter() : deny();
    else if (mode === 'pin') typed === playtime.now.pin ? enter() : deny();
    else if (mode === 'new') { first = typed; question('again'); }
    else if (typed === first) { playtime.set({ pin: typed }); show(); } else question('new', 'Those were different. Start again.');
  }
  $('.pad').onclick = e => { const n = e.target.closest('button')?.dataset.n; if (n) digit(n); };

  const minutes = s => { const m = Math.max(1, Math.round(s / 60)); return m === 1 ? '1 minute' : m < 120 ? m + ' minutes' : Math.round(m / 60) + ' hours'; };
  const enter = () => { if (!room) return show(); const go = room; box.close(); go(); };
  function show() {
    ask.hidden = true; page.hidden = false; const s = playtime.now, left = playtime.left(), used = Math.floor(s.used / 60);
    box.querySelectorAll('[data-limit]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.limit === s.limit)); $('.bed').setAttribute('aria-pressed', s.bed); $('.bed').textContent = s.bed ? 'On' : 'Off'; $('.hours').hidden = !s.bed;
    for (const k of ['from', 'to']) if (document.activeElement !== $(`[name=${k}]`)) $(`[name=${k}]`).value = s[k];
    $('.used').textContent = `Today: ${used}${s.limit ? ' of ' + Math.round((s.limit * 60 + s.extra) / 60) : ''} ${!s.limit && used === 1 ? 'minute' : 'minutes'}${s.limit && s.trip && Date.now() - s.trip < AGAIN ? ', started again after your trip' : ''}`; $('.left').textContent = left === Infinity ? 'No limit' : left ? `Ends in ${minutes(left)}` : 'Finished for now';
    $('.more').disabled = left === Infinity; const stopped = s.stop !== null && s.stop <= s.used; $('.finish').hidden = left === 0 && !stopped; $('.finish').textContent = stopped ? 'Undo “Finish now”' : 'Finish now';
    $('.pin').textContent = s.pin ? 'Remove the PIN' : 'Use a PIN instead of the sum';
  }
  box.querySelectorAll('[data-limit]').forEach(b => (b.onclick = () => { playtime.set({ limit: +b.dataset.limit }); show(); }));
  $('.bed').onclick = () => { playtime.set({ bed: !playtime.now.bed }); show(); };
  for (const k of ['from', 'to']) $(`[name=${k}]`).onchange = e => { if (e.target.value) playtime.set({ [k]: e.target.value }); show(); };
  $('.more').onclick = () => { playtime.more(); show(); };
  $('.finish').onclick = () => { const s = playtime.now; if (s.stop !== null && s.stop <= s.used) { playtime.unfinish(); show(); } else { playtime.finish(); box.close(); } };
  $('.pin').onclick = () => { if (playtime.now.pin) { playtime.set({ pin: '' }); show(); } else question('new'); };
  box.querySelectorAll('.shut').forEach(b => (b.onclick = () => box.close())); box.onclose = () => { typed = answer = first = ''; onClose(); };
  addEventListener('keydown', e => { if (!box.open) return; e.stopPropagation(); if (ask.hidden) return; if (/^\d$/.test(e.key)) digit(e.key); else if (e.key === 'Backspace') digit('back'); }, true); // wherever the focus is
  const open = to => { if (box.open) return; wrong = 0; room = rooms[to] ?? null; flush(); question(playtime.now.pin ? 'pin' : 'sum'); onOpen(); box.showModal(); };

  document.querySelectorAll('[data-parents]').forEach(b => {
    let t = 0, tip = 0; const up = () => { if (!t) return; clearTimeout(t); t = 0; b.classList.remove('hold'); b.classList.add('tip'); clearTimeout(tip); tip = setTimeout(() => b.classList.remove('tip'), 2500); };
    const down = () => { if (t) return; b.classList.remove('tip'); b.classList.add('hold'); t = setTimeout(() => { t = 0; b.classList.remove('hold'); open(b.dataset.parents); }, HOLD); };
    b.onpointerdown = e => { b.setPointerCapture(e.pointerId); down(); }; b.onpointerup = b.onpointercancel = b.onblur = up; b.oncontextmenu = e => e.preventDefault();
    b.onkeydown = e => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) down(); }; b.onkeyup = up;
    b.onclick = e => { e.stopPropagation(); if (e.detail === 0) open(b.dataset.parents); }; // a screen reader cannot hold; the question is still asked
  });
}

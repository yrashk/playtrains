// Saved games: any number of them, each under its own name, in this browser. They can be opened, saved over, deleted,
// downloaded as a file (one, some or all) and read back from such a file, also on another device.
const KEY = 'jingle-games', APP = 'playtrains', MOST = 200;
const HERE = ['ways', 'head', 'desk', 'slot']; // belongs to this device or this very moment, never to a saved game

const isObject = o => !!o && typeof o === 'object' && !Array.isArray(o), title = s => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
const ONCE = { ladybird: 'dot', honeybee: 'honey', snail: 'twirl', spider: 'lacy', robot: 'bolt' }; // the Garden Planet's friends had other names at first
export const renamed = list => (Array.isArray(list) ? [...new Set(list.map(n => (Object.hasOwn(ONCE, n) ? ONCE[n] : n)))] : []);
/** Only what the game knows, each thing of the right kind: a damaged or foreign file must never stop the game from starting. */
export function cleanGame(raw, { lands, segs, gifts, paint }) {
  if (!isObject(raw)) return null; const some = (list, known) => (Array.isArray(list) ? [...new Set(list)].filter(n => known.includes(n)) : []), color = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
  const part = (p, l) => ({ riders: some(renamed(p?.riders), l.names), done: p?.done === true, ...(color(p?.paint) ? { paint: p.paint } : {}) }), g = { paint, ...part(raw, lands.snow) };
  for (const [id, l] of Object.entries(lands)) if (id !== 'snow') g[id] = part(raw[id], l);
  g.land = typeof raw.land === 'string' && Object.hasOwn(lands, raw.land) ? raw.land : 'snow'; g.gifts = some(raw.gifts, gifts); g.name = typeof raw.name === 'string' ? raw.name.slice(0, 24) : ''; g.asked = raw.asked === true;
  for (const k of ['bell', 'bunny', 'star']) if (raw[k] === true) g[k] = true; if (Number.isInteger(raw.season)) g.season = raw.season; if (typeof raw.at === 'string') g.at = raw.at.slice(0, 20);
  const q = raw.pos; if (Array.isArray(q) && q[0] === g.land && typeof q[1] === 'string' && Object.hasOwn(segs, q[1]) && Number.isFinite(q[2]) && q[2] >= 0) g.pos = q.slice(0, 3);
  return g;
}

/** `now()` gives the game being played, `open(game, name)` starts a saved one, `slot(name)` remembers which one is being played. */
export function savedGames(box, { known, now, open, slot, onOpen, onClose }) {
  const $ = s => box.querySelector(s), rows = $('.list'), field = $('form input'), note = $('.note'), picked = new Set(); let yes = null;
  const clean = g => cleanGame(g, known), read = () => { try { const l = JSON.parse(localStorage[KEY] ?? '[]'); return (Array.isArray(l) ? l : []).map(s => ({ name: title(s?.name), at: Number.isFinite(s?.at) ? s.at : 0, game: clean(s?.game) })).filter(s => s.name && s.game); } catch { return []; } };
  const write = list => { try { localStorage[KEY] = JSON.stringify(list); return true; } catch { tell('This browser has no room to save it.'); return false; } };
  const current = () => clean(now()), bare = g => JSON.stringify({ ...g, pos: 0, at: 0, season: 0 });
  const tell = t => (note.textContent = t);
  /** One question at a time, in place of the buttons below the list. */
  function ask(text, label, then) { yes = then; $('.sure p').textContent = text; $('.sure .yes').textContent = label; $('.sure').hidden = false; $('.foot').hidden = true; tell(''); $('.sure .no').focus(); }
  function calm() { yes = null; $('.sure').hidden = true; $('.foot').hidden = false; }

  function put(name) { const list = read().filter(s => s.name !== name); if (list.length >= MOST) return tell('The list is full. Delete a game first.'); if (write([{ name, at: Date.now(), game: current() }, ...list])) { slot(name); field.value = name; tell(`Saved “${name}”.`); } draw(); }
  const over = name => ask(`Save over “${name}”? What was saved there is replaced.`, 'Save over', () => put(name));
  function remove(names) { if (write(read().filter(s => !names.includes(s.name)))) tell(names.length === 1 ? `Deleted “${names[0]}”.` : `Deleted ${names.length} games.`); names.forEach(n => picked.delete(n)); draw(); }
  function start(name) {
    const s = read().find(q => q.name === name), kept = read().some(q => bare(q.game) === bare(current())); if (!s) return draw();
    ask(kept ? `Open “${name}”?` : `Open “${name}”? The game you are playing now is not saved and will be gone.`, 'Open', () => open(s.game, name));
  }
  function download(names) {
    const games = read().filter(s => names.includes(s.name)); if (!games.length) return; const day = new Date().toLocaleDateString('sv'), what = games.length === 1 ? games[0].name.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'game' : games.length + ' games';
    const a = document.createElement('a'), url = URL.createObjectURL(new Blob([JSON.stringify({ app: APP, version: 1, games }, null, 1)], { type: 'application/json' })); a.href = url; a.download = `Play Trains - ${what} - ${day}.json`; box.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    tell(games.length === 1 ? `Downloaded “${games[0].name}”.` : `Downloaded ${games.length} games in one file.`);
  }
  /** Nothing is ever replaced by an import: a name that is taken gets a number, and an exact copy is left out. */
  async function bring(files) {
    const list = read(); let added = 0, same = 0, bad = 0;
    for (const f of files) {
      let d = null; try { if (f.size < 2e6) d = JSON.parse(await f.text()); } catch {} if (d?.app !== APP || !Array.isArray(d.games)) { bad++; continue; }
      for (const s of d.games) {
        const game = clean(s?.game), name = title(s?.name); if (!game || !name) { bad++; continue; } if (list.some(q => q.name === name && JSON.stringify(q.game) === JSON.stringify(game))) { same++; continue; } if (list.length >= MOST) { bad++; continue; }
        let free = name; for (let i = 2; list.some(q => q.name === free); i++) free = `${name.slice(0, 34)} (${i})`; list.push({ name: free, at: Number.isFinite(s.at) ? s.at : Date.now(), game }); added++;
      }
    }
    if (added && !write(list)) return draw(); draw(); tell([added && `Imported ${added} ${added === 1 ? 'game' : 'games'}.`, same && `${same} already here.`, bad && `${bad} could not be read.`].filter(Boolean).join(' ') || 'No games in that file.');
  }

  const button = (text, label, act, kind = '') => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.setAttribute('aria-label', label); b.className = kind; b.onclick = act; return b; };
  function draw() {
    calm(); const list = read().sort((a, b) => b.at - a.at), names = list.map(s => s.name); for (const n of picked) if (!names.includes(n)) picked.delete(n);
    rows.replaceChildren(...list.map(s => {
      const li = document.createElement('li'), l = document.createElement('label'), c = document.createElement('input'), b = document.createElement('b'), m = document.createElement('small'), acts = document.createElement('div');
      c.type = 'checkbox'; c.checked = picked.has(s.name); c.setAttribute('aria-label', `Choose ${s.name}`); c.onchange = () => { c.checked ? picked.add(s.name) : picked.delete(s.name); foot(names); };
      const friends = Object.values(s.game).reduce((n, p) => n + (isObject(p) && p.riders ? p.riders.length : 0), s.game.riders.length + (s.game.bunny ? 1 : 0)); b.textContent = s.name; m.textContent = `${known.lands[s.game.land].title[0]} · ${friends} ${friends === 1 ? 'friend' : 'friends'}${s.at ? ' · ' + new Date(s.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : ''}`;
      l.append(c, b, m); acts.append(button('Open', `Open ${s.name}`, () => start(s.name), 'go'), button('Save over', `Save this game over ${s.name}`, () => over(s.name)), button('Download', `Download ${s.name}`, () => download([s.name])), button('Delete', `Delete ${s.name}`, () => ask(`Delete “${s.name}” for good?`, 'Delete', () => remove([s.name])))); li.append(l, acts); return li;
    })); $('.none').hidden = !!list.length; foot(names);
  }
  function foot(names) {
    const some = [...picked]; $('.down').hidden = !names.length; $('.down').textContent = some.length ? `Download ${some.length} chosen` : 'Download all'; $('.down').onclick = () => download(some.length ? some : names);
    $('.drop').hidden = !some.length; $('.drop').textContent = `Delete ${some.length} chosen`; $('.drop').onclick = () => ask(some.length === 1 ? `Delete “${some[0]}” for good?` : `Delete ${some.length} games for good?`, 'Delete', () => remove(some));
  }
  $('form').onsubmit = e => { e.preventDefault(); const name = title(field.value); if (!name) { field.focus(); return tell('Give it a name first.'); } read().some(s => s.name === name) ? over(name) : put(name); };
  $('.sure .yes').onclick = () => { const f = yes; calm(); f?.(); }; $('.sure .no').onclick = calm;
  $('.bring').onclick = () => $('[type=file]').click(); $('[type=file]').onchange = async e => { const files = [...e.target.files]; e.target.value = ''; if (files.length) await bring(files); };
  $('.shut').onclick = () => box.close(); box.onclose = onClose;
  return { show() { if (box.open) return; picked.clear(); tell(''); draw(); const g = now(); field.value = g.slot ?? g.name ?? ''; onOpen(); box.showModal(); } };
}
/** A saved game, played on this device: its own settings for face, voice and desk stay as they are. */
export const adopt = (game, mine) => ({ ...game, ...Object.fromEntries(HERE.filter(k => mine[k] !== undefined).map(k => [k, mine[k]])) });

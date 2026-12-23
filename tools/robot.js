// A test driver for the console: const r = await import('/tools/robot.js'); r.start({ land: 'thai' }) reloads; then r.go().
import { segs, switches } from '../src/track.js';
export { segs, switches };
const home = () => { if (location.hostname !== 'localhost') throw new Error('not the game'); };
export function start(save, date = '2026-07-02') { home(); window.game?.wipe(); localStorage.jingle = JSON.stringify({ asked: true, name: '', ways: { face: false, voice: false }, riders: [], ...save }); location.href = '/?date=' + date; }
export async function play() { home(); document.querySelector('#play').click(); await new Promise(r => setTimeout(r, 300)); document.querySelector('#voices').style.display = 'none'; }
export const run = (sec, dt = 1 / 30) => { for (let i = 0; i < sec / dt; i++) game.step(dt); };
export const hud = v => document.querySelectorAll('.hud').forEach(e => (e.style.display = v ? '' : 'none'));
export function put(name, s) { const g = game; g.path.list = [{ seg: segs[name], start: 0 }]; g.path.d = s; g.path.update(2, 40); g.train.place(1); }
/** Drive to a stop on the shortest way and halt there. Returns seconds of game time, or null when lost. */
export function to(stop, max = 400) {
  const g = game, look = () => { let best = null; const walk = (seg, start, n, turns) => { if (n > 14 || (best && start > best.d)) return; if (seg === stop.seg) { const d = start + stop.s; if (d > -3 && (!best || d < best.d)) best = { d, turns }; } const sw = switches.find(k => k.from === seg); if (sw) sw.options.forEach((o, i) => walk(o, start + seg.length, n + 1, [...turns, [sw, i]])); else walk(seg.next(), start + seg.length, n + 1, turns); }; const h = g.path.locate(g.path.d); walk(h.seg, h.start - g.path.d, 0, []); return best; };
  for (let t = 0; t < max; t += 1 / 30) {
    const b = look(); if (!b) return null; if (b.turns[0] && b.turns[0][0].state !== b.turns[0][1] && !g.locked(b.turns[0][0])) g.setSwitch(...b.turns[0]);
    const stopIn = g.train.speed ** 2 / 13; g.setLever(b.d < stopIn + 1.5 ? 0 : b.d < 40 ? 1 : 3); g.step(1 / 30); if (g.lever === 0 && Math.abs(g.train.speed) < 0.05 && b.d < 8) return Math.round(t);
  }
  return null;
}
/** Every friend, then the finale. */
export function friends() { const g = game, out = {}; for (const f of g.friends.filter(f => f.state === 'wait')) { out[f.name] = to(f.stop); run(3); out[f.name] += f.state === 'ride' ? ' on board' : ' MISSED ' + f.state; } return out; }
export const touch = (x = 5, y = innerHeight / 2) => { const c = document.querySelector('#view'); for (const t of ['pointerdown', 'pointerup']) c['on' + t]({ pointerId: 7, clientX: x, clientY: y }); };

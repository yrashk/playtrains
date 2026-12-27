// Records every sentence once, so no phone has to. In the console of http://localhost:8765, with tools/keep-voices.py running:
//   (await import('/tools/record-voices.js')).record()
// Afterwards run tools/pack-voices.py. Only sentences that are new or changed are recorded.
import { recipe } from '../src/voice.js';
const KEEP = 'http://localhost:8766/';
export const state = { done: 0, left: 0, error: '' };
export async function record() {
  if (location.hostname !== 'localhost') throw new Error('not the game');
  await fetch(KEEP + 'recipe', { method: 'POST', body: JSON.stringify(recipe()) });
  const have = new Set(await (await fetch(KEEP)).json()), todo = recipe().filter(l => !have.has(l.file)); if (location.search === '?back') todo.reverse(); /* a second tab can start at the end */ state.left = todo.length; if (!todo.length) return;
  const w = new Worker(new URL('../src/voice-worker.js', import.meta.url), { type: 'module' }); w.onerror = e => (state.error = e.message);
  w.onmessage = async ({ data }) => {
    if (data.error) state.error = data.error; if (!data.pcm) return;
    const n = data.pcm.length, b = new DataView(new ArrayBuffer(44 + n * 2)), s = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
    s(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, data.rate, true); b.setUint32(28, data.rate * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); s(36, 'data'); b.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, data.pcm[i])) * 32767, true);
    await fetch(KEEP + data.key, { method: 'POST', body: b.buffer }); state.done++; if (!--state.left) w.terminate();
  };
  w.postMessage({ lines: todo.map(l => ({ id: l.id, key: l.file, dialog: true, text: l.text, voice: l.voice, speed: l.speed, sounds: l.sounds })) });
}

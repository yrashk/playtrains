// Watches the head camera's picture for hand signals. If it cannot run, head control carries on alone.
import { helper } from './helper.js';
import { HandSignals } from './hand-pose.js';
export function handCamera(video, onStop) {
  const signals = new HandSignals(); let worker, timer;
  signals.stop = () => { clearTimeout(timer); worker?.terminate(); worker = null; signals.reset(); };
  signals.start = () => {
    if (worker || !window.OffscreenCanvas || !window.createImageBitmap) return;
    const w = (worker = helper('hand-worker')); let previous = -1;
    const fail = e => { if (worker === w) { console.warn('Hand signals unavailable:', e); signals.stop(); worker = { terminate() {} }; } };
    const capture = async () => {
      if (worker !== w) return; if (video.readyState < 2 || previous === video.currentTime) { timer = setTimeout(capture, 50); return; }
      try { previous = video.currentTime; const f = await createImageBitmap(video); if (worker === w) w.postMessage(f, [f]); else f.close(); } catch (e) { fail(e); }
    };
    w.onerror = e => fail(e.message);
    w.onmessage = ({ data }) => { if (worker !== w) return; if (data.error) return fail(data.error); if (data.hands && signals.sample(data.hands, performance.now()) === 'stop') onStop(); timer = setTimeout(capture, data.ready ? 0 : data.hands.length ? 50 : 260); };
  };
  return signals;
}

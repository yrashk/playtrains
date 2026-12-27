import { KokoroTTS } from 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js';
// `urgent` lines go first. While on hold (she is telling us her name) nothing else runs, so her name never waits.
let tts, spoken, busy = false, hold = false; const urgent = [], later = [];
onmessage = ({ data }) => {
  if (data.hold !== undefined) hold = data.hold;
  if (data.lines) { if (data.first) urgent.splice(0, urgent.length, ...urgent.filter(l => l.id !== 'isit'), ...data.lines); else later.push(...data.lines); }
  void run();
};
const take = () => { if (urgent.length) return urgent.shift(); const i = later.findIndex(l => !hold || l.dialog); return i < 0 ? null : later.splice(i, 1)[0]; };
async function run() {
  if (busy) return; busy = true;
  try {
    tts ??= await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
      dtype: 'q8', device: 'wasm',
      progress_callback: p => { if (p.status === 'progress' && p.file?.endsWith('.onnx')) postMessage({ progress: p.progress / 100 }); },
    });
    const words = (spoken ??= tts.tokenizer); // the step between sounds and voice: some names need the right sounds put in
    for (let l; (l = take());) {
      tts.tokenizer = (t, o) => words((l.sounds ?? []).reduce((s, [wrong, right]) => s.replace(new RegExp(wrong, 'g'), right), t), o);
      const t0 = performance.now(), a = await tts.generate(l.text, { voice: l.voice, speed: l.speed }), pcm = new Float32Array(a.audio);
      postMessage({ id: l.id, key: l.key, pcm, rate: a.sampling_rate, ms: performance.now() - t0 }, [pcm.buffer]);
      await new Promise(r => setTimeout(r, l.dialog || urgent.length || hold ? 0 : 1200)); // let a newer name in, and rest between lines nobody is waiting for
    }
  } catch (e) { postMessage({ error: String(e?.message ?? e) }); }
  busy = false;
}

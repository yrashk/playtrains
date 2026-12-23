// Whisper base (Apache-2.0) turns a short recording into text on this device.
import { pipeline } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';
const parts = {};
const model = pipeline('automatic-speech-recognition', 'onnx-community/whisper-base', {
  dtype: 'q8', device: 'wasm',
  progress_callback: p => { if (p.status === 'progress' && p.file?.endsWith('.onnx')) { parts[p.file] = p.loaded; postMessage({ progress: Math.min(1, Object.values(parts).reduce((a, b) => a + b, 0) / 77e6) }); } },
});
// The first run is slow, so spend it on silence
const ready = model.then(async m => { await m(new Float32Array(16000), { language: 'en', task: 'transcribe', max_new_tokens: 2 }); return m; });
ready.then(() => postMessage({ ready: true }), e => postMessage({ error: String(e?.message ?? e) }));
onmessage = async ({ data: { pcm, max } }) => {
  try { const r = await (await ready)(pcm, { language: 'en', task: 'transcribe', max_new_tokens: max }); postMessage({ text: r.text }); }
  catch (e) { postMessage({ error: String(e?.message ?? e) }); }
};

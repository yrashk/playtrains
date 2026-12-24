// The microphone without the game in it: see echo-worklet.js. The microphone runs through the game's own sound engine, so both keep the same time.
import { helperUrl } from './helper.js';
import { initAudio, engine, useMic } from './audio.js';
const ready = new WeakMap(), prepare = ctx => { if (!ready.has(ctx)) { const p = ctx.audioWorklet.addModule(helperUrl('echo-worklet')); p.catch(() => ready.delete(ctx)); ready.set(ctx, p); } return ready.get(ctx); };
/** Open the microphone. hear({ pcm, raw }) gets about 30 blocks a second: her voice, and how loud everything was before. */
export async function openEar(hear, onEnd = () => {}) {
  const letGo = useMic(); let stream, undo = () => {}, over = false, n = 0, any = false;
  const ear = { rate: 16000, stop() { if (over) return; over = true; undo(); stream?.getTracks().forEach(t => t.stop()); letGo(); } };
  const connect = async apart => { // apart: in a sound engine of its own, for browsers that cannot mix the two
    const { ctx: game, out } = engine(), ctx = apart ? new (window.AudioContext || window.webkitAudioContext)() : game; let own = out, link;
    try {
      if (apart) { link = game.createMediaStreamDestination(); out.connect(link); own = ctx.createMediaStreamSource(link.stream); }
      const mic = ctx.createMediaStreamSource(stream); await prepare(ctx); const k = Math.max(1, Math.round(ctx.sampleRate / 16000)), node = new AudioWorkletNode(ctx, 'echo', { numberOfInputs: 2, numberOfOutputs: 0, channelCount: 1, channelCountMode: 'explicit', processorOptions: { k } });
      undo = () => { undo = () => {}; node.port.onmessage = null; mic.disconnect(); own.disconnect(node); if (link) out.disconnect(link); if (apart) void ctx.close(); }; if (over) { mic.connect(node, 0, 0); own.connect(node, 0, 1); return undo(); }
      ear.rate = ctx.sampleRate / k; mic.connect(node, 0, 0); own.connect(node, 0, 1);
      node.port.onmessage = ({ data }) => { if (over) return; any ||= data.raw > 0; if (++n === 45 && !any && !apart) { undo(); connect(true).catch(e => { console.warn('Microphone:', e); ear.stop(); onEnd(); }); return; } hear(data); };
    } catch (e) { if (apart) { if (link) out.disconnect(link); void ctx.close(); throw e; } console.warn('Listening apart from the game:', e); await connect(true); }
  };
  try {
    initAudio(); // no automatic volume: it would blow up what is left of the music whenever she is quiet
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false } }); stream.getAudioTracks()[0].onended = () => { if (!over) { ear.stop(); onEnd(); } };
    await connect(false); return ear;
  } catch (e) { ear.stop(); throw e; }
}
/** Blocks → one recording for the listener: 16 kHz, at a good level. */
export async function forWhisper(parts, rate) {
  const n = parts.reduce((s, p) => s + p.length, 0), off = new OfflineAudioContext(1, Math.ceil(n * 16000 / rate), 16000), b = off.createBuffer(1, n, rate), x = b.getChannelData(0); let i = 0, top = 0; for (const p of parts) { x.set(p, i); i += p.length; } for (const v of x) top = Math.max(top, Math.abs(v)); const k = Math.min(20, 0.6 / (top + 1e-6)); for (let j = 0; j < n; j++) x[j] *= k;
  const s = off.createBufferSource(); s.buffer = b; s.connect(off.destination); s.start(); return (await off.startRendering()).getChannelData(0).slice();
}

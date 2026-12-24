// Camera lifecycle, shared with another project of ours: one frame in
// flight, worker first with an on-page fallback, a watchdog, and the camera is
// released whenever the page is hidden or head control is turned off.
import { helper } from './helper.js';
import { HeadLook } from './head-pose.js';

export function headCamera(onStatus) {
  const look = new HeadLook(), video = document.createElement('video');
  video.playsInline = video.muted = true; video.className = 'headFeed'; video.setAttribute('aria-hidden', 'true');
  let worker, local, stream, session = 0, timer, watchdog, paused = false;
  look.active = false; look.video = video;

  function stop(status = 'off', pause = false) {
    session++; look.active = false; paused = pause; clearTimeout(timer); clearTimeout(watchdog);
    stream?.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; video.remove();
    worker?.terminate(); worker = null; local?.close(); local = null;
    const neutral = look.neutral; look.reset(); if (pause) look.neutral = neutral;
    onStatus(status);
  }
  async function start() {
    if (!navigator.mediaDevices?.getUserMedia || !isSecureContext) return stop('error');
    paused = false; const id = ++session; look.active = true; onStatus('starting');
    const fail = () => { if (id === session) stop('error'); };
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 360 } }, audio: false });
      if (id !== session) return media.getTracks().forEach(t => t.stop());
      stream = media; media.getVideoTracks()[0].onended = fail; watchdog = setTimeout(fail, 45000);
      document.body.append(video); video.srcObject = media; await video.play(); if (id !== session) return;
      let previous = -1;
      const schedule = d => { clearTimeout(watchdog); watchdog = setTimeout(fail, Number.isFinite(look.last) ? 4000 : 20000); timer = setTimeout(capture, d); };
      const received = v => { look.sample(v, performance.now()); onStatus(v ? 'tracking' : look.neutral ? 'lost' : 'searching'); schedule(local ? 100 : 66); };
      async function onPage() {
        if (id !== session) return; worker?.terminate(); worker = null;
        try { const { createDetector } = await import('./head-detector.js'), t = await createDetector(document.createElement('canvas')); if (id !== session) return t.close(); local = t; schedule(0); } catch (e) { console.warn(e); fail(); }
      }
      async function capture() {
        if (id !== session) return;
        if (video.readyState < 2 || previous === video.currentTime) { timer = setTimeout(capture, 50); return; }
        try {
          previous = video.currentTime; if (local) return received(local.detect(video));
          const frame = await createImageBitmap(video); if (id !== session || !worker) return frame.close();
          worker.postMessage(frame, [frame]);
        } catch { if (local) fail(); else void onPage(); }
      }
      if (!window.OffscreenCanvas || !window.createImageBitmap) return void onPage();
      const w = (worker = helper('head-worker'));
      w.onerror = () => { if (worker === w) void onPage(); };
      w.onmessage = ({ data }) => {
        if (id !== session || worker !== w) return;
        if (data.error) return void onPage();
        if (data.ready) schedule(0); else received(data.pose);
      };
    } catch (e) { if (id === session) stop(e?.name === 'NotAllowedError' ? 'denied' : 'error'); }
  }
  look.toggle = () => (look.active || paused ? stop() : void start());
  look.center = () => look.reset();
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (look.active) stop('paused', true); } else if (paused) void start(); });
  addEventListener('pagehide', () => stop());
  return look;
}

// A classic worker on purpose: MediaPipe's loader needs importScripts.
let detector;
import('./head-detector.js' + location.search).then(async m => { detector = await m.createDetector(new OffscreenCanvas(1, 1)); postMessage({ ready: true }); })
  .catch(e => postMessage({ error: String(e) }));
onmessage = ({ data }) => { try { postMessage({ pose: detector.detect(data) }); } catch (e) { postMessage({ error: String(e) }); } finally { data.close(); } };

let detector;
import('./hand-detector.js' + location.search).then(async m => { detector = await m.createDetector(new OffscreenCanvas(1, 1)); postMessage({ ready: true }); }).catch(e => postMessage({ error: String(e) }));
onmessage = ({ data }) => { try { postMessage({ hands: detector.detect(data) }); } catch (e) { postMessage({ error: String(e) }); } finally { data.close(); } };

// The MediaPipe hand model, loaded from Google's CDN with head control.
const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
export async function createDetector(canvas) {
  const { HandLandmarker, FilesetResolver } = await import(CDN + '/vision_bundle.mjs');
  const tracker = await HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(CDN + '/wasm'), { baseOptions: { modelAssetPath: MODEL, delegate: 'CPU' }, canvas, runningMode: 'VIDEO', numHands: 2 });
  return { detect: frame => tracker.detectForVideo(frame, performance.now()).landmarks.map(l => l.map(p => ({ x: 1 - p.x, y: p.y }))), close: () => tracker.close() };
}

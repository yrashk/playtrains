// MediaPipe Face Landmarker, loaded from CDNs only when head control is turned on.
// Video frames are analysed on this device and never sent anywhere.
const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

export async function createDetector(canvas) {
  const { FaceLandmarker, FilesetResolver } = await import(CDN + '/vision_bundle.mjs');
  const { pose } = await import('./head-pose.js' + (self.document ? '' : location.search));
  const tracker = await FaceLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(CDN + '/wasm'), {
    baseOptions: { modelAssetPath: MODEL, delegate: 'CPU' }, canvas, runningMode: 'VIDEO', numFaces: 1,
    outputFaceBlendshapes: true, outputFacialTransformationMatrixes: true,
  });
  return {
    detect(frame) { const r = tracker.detectForVideo(frame, performance.now()); return pose(r.facialTransformationMatrixes[0]?.data, r.faceBlendshapes[0]?.categories); },
    close: () => tracker.close(),
  };
}

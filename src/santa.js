// Santa, his sleigh, the present and the golden bell.
import * as THREE from 'three';
import { Kit, box, ball, cyl, cone, torus, glow, glowMat } from './kit.js';
import { ANIMALS } from './animals.js';
const RX = [Math.PI / 2, 0, 0], RED = '#d42a40', WHITE = '#fffdf6', GOLD = '#ffd34e', WOOL = { pbr: [0.95, 0, 0.35] };

export function makeSanta() {
  const g = new THREE.Group(), b = new Kit(), h = new Kit(); b.furs = h.furs = new Set([WHITE]);
  b.pair(cyl(0.2, 0.22, 0.7), RED, 0.24, 0.62, 0, WOOL).pair(ball(0.24), '#26233a', 0.25, 0.2, 0.08, { s: [0.9, 0.75, 1.35], pbr: [0.25, 0, 0.1] }).pair(torus(0.21, 0.07), WHITE, 0.24, 0.48, 0, { r: RX })
    .add(ball(0.68, 30), RED, 0, 1.35, 0, { s: [1, 1.05, 0.92], ...WOOL }).add(torus(0.62, 0.09, 10, 36), WHITE, 0, 0.88, 0, { r: RX, s: [1, 0.94, 1] })
    .add(torus(0.655, 0.065, 8, 40), '#26233a', 0, 1.22, 0, { r: RX, s: [1, 0.93, 1.5], pbr: [0.3, 0, 0.1] }).add(box(0.3, 0.24, 0.06, 0.03), GOLD, 0, 1.22, 0.63).add(box(0.18, 0.13, 0.07, 0.02), '#26233a', 0, 1.22, 0.635);
  for (const y of [1.5, 1.7]) b.add(ball(0.05, 12), GOLD, 0, y, 0.62 - (y - 1.5) * 0.35);
  b.add(ball(0.09), WHITE, 0, 1.03, 0.56, { s: [1, 3.2, 0.7] });
  h.add(ball(0.4, 28), '#ffd5b8', 0, 0.32, 0).pair(ball(0.1), '#ff9f92', 0.2, 0.24, 0.29, { s: [1, 0.8, 0.6] }).add(ball(0.085), '#ff8f80', 0, 0.27, 0.41)
    .pair(ball(0.05, 14), '#1d1426', 0.14, 0.39, 0.35, { pbr: [0.08, 0, 0] }).pair(ball(0.017, 8), '#ffffff', 0.125, 0.41, 0.395, { pbr: [0.3, 0, 1.5] })
    .pair(ball(0.07), WHITE, 0.14, 0.5, 0.33, { s: [1.3, 0.45, 0.6] }).pair(ball(0.12), WHITE, 0.1, 0.19, 0.39, { s: [1.35, 0.6, 0.6], r: [0, 0, -0.35] })
    .add(ball(0.36, 24), WHITE, 0, 0.02, 0.16, { s: [1.05, 1.15, 0.75] }).add(ball(0.2), WHITE, 0, -0.32, 0.24, { s: [1, 1.2, 0.7] }).pair(ball(0.17), WHITE, 0.34, 0.2, 0.02, { s: [0.6, 1.3, 0.8] })
    .add(cone(0.38, 0.55, 28), RED, 0, 0.82, -0.02, WOOL).add(cone(0.19, 0.5, 20), RED, 0.14, 1.12, -0.05, { r: [0, 0, -1.1], ...WOOL }).add(torus(0.36, 0.1, 10, 32), WHITE, 0, 0.56, 0, { r: RX }).add(ball(0.12), WHITE, 0.4, 1.12, -0.05);
  const body = b.mesh(), head = h.mesh(); head.position.y = 1.95; body.add(b.fur(0.05)); head.add(h.fur(0.06));
  const arms = [1, -1].map(s => { const k = new Kit(); k.furs = new Set([WHITE]); k.add(ball(0.19), RED, 0, -0.28, 0, { s: [0.9, 1.9, 0.9], ...WOOL }).add(torus(0.14, 0.055), WHITE, 0, -0.55, 0, { r: RX }).add(ball(0.15), '#2c6b4f', 0, -0.68, 0, WOOL); const m = k.mesh(); m.add(k.fur(0.04)); m.position.set(s * 0.58, 1.72, 0); g.add(m); return m; });
  g.add(body, head); g.userData = { tap: 'santa', head, arms, body }; return g;
}
export function animateSanta(s, t, wave) {
  const { head, arms, body } = s.userData; body.scale.set(1 + Math.sin(t * 3) * 0.012, 1, 1 + Math.sin(t * 3) * 0.015); head.rotation.z = Math.sin(t * 1.4) * 0.07;
  arms[0].rotation.z = 0.35 + wave * (2.1 + Math.sin(t * 8) * 0.3); arms[1].rotation.z = -0.35;
}

export function makeSleigh() {
  const g = new THREE.Group(), k = new Kit(), side = new THREE.Shape();
  side.moveTo(-1.7, 0.1); side.bezierCurveTo(-0.8, -0.1, 0.8, -0.1, 1.4, 0.15); side.bezierCurveTo(2.1, 0.45, 1.9, 1.3, 1.45, 1.2); side.bezierCurveTo(1.6, 0.8, 1.2, 0.7, 0.8, 0.75); side.bezierCurveTo(0.1, 0.8, -0.3, 0.85, -0.8, 1.35); side.bezierCurveTo(-1.1, 1.75, -1.9, 1.9, -2.0, 1.5); side.bezierCurveTo(-1.6, 1.4, -1.9, 0.5, -1.7, 0.1);
  for (const x of [-0.85, 0.75]) { const e = new THREE.ExtrudeGeometry(side, { depth: 0.1, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 14 }); e.rotateY(-Math.PI / 2); k.add(e, RED, x + 0.1, 0.35, 0, { pbr: [0.2, 0.1, 0.1] }); }
  k.add(box(1.6, 0.1, 3), '#8f1c2e', 0, 0.42, 0).add(box(1.6, 1.2, 0.12), RED, 0, 1.15, -1.45, { r: [-0.25, 0, 0] }).add(box(1.6, 0.75, 0.12), RED, 0, 0.8, 1.4, { r: [0.25, 0, 0] }).add(box(1.5, 0.32, 0.75, 0.12), '#7a4532', 0, 0.75, -0.1);
  const run = new THREE.CatmullRomCurve3([[-1.9, 0], [0, 0], [1.6, 0], [2.3, 0.3], [2.45, 0.85], [2.1, 1.1], [1.9, 0.85]].map(([z, y]) => new THREE.Vector3(0, y, z))), tube = new THREE.TubeGeometry(run, 40, 0.06, 8);
  for (const x of [-0.8, 0.8]) { k.add(tube, GOLD, x, 0.03, 0); for (const z of [-1.2, 0, 1.2]) k.add(cyl(0.04, 0.04, 0.42, 10), GOLD, x, 0.22, z); for (let i = 0; i < 9; i++) k.add(ball(0.05, 10), GOLD, x * 1.14, 0.75 + Math.abs(i - 4) * 0.02, -1.3 + i * 0.3); }
  // sack brimming with toys
  k.add(ball(0.72, 26), '#a8683f', 0, 1.25, -0.95, { s: [1, 0.95, 0.75], pbr: [0.95, 0, 0.2] }).add(torus(0.4, 0.09), '#8a5231', 0, 1.8, -0.95, { r: RX });
  [['#3f7de0', -0.2, 2.02, -0.9, 0.3], ['#2fa36b', 0.17, 2.0, -1.1, 0.33], ['#ffb52e', 0.1, 2.08, -0.75, 0.24]].forEach(([c, x, y, z, s]) => k.add(box(s, s, s, 0.03), c, x, y, z, { r: [0.2, x * 3, 0.2] }).add(box(s * 1.04, s * 1.04, s * 0.2, 0.01), '#ffffff', x, y, z, { r: [0.2, x * 3, 0.2] }));
  for (let i = 0; i < 6; i++) k.add(cyl(0.03, 0.03, 0.08, 8), i % 2 ? '#ffffff' : RED, -0.32, 2.0 + i * 0.08, -1.1);
  g.add(k.mesh());
  const deer = []; for (let i = 0; i < 4; i++) { const r = ANIMALS.reindeer(false), z = 4 + (i >> 1) * 2.2, x = i % 2 ? 0.8 : -0.8; r.position.set(x, 0, z); g.add(r); deer.push(r); }
  const rein = new Kit(); for (const x of [-0.8, 0.8]) rein.add(cyl(0.02, 0.02, 4.2, 6), '#7a4532', x * 1.05, 0.95, 4.1, { r: RX }); for (const z of [4, 6.2]) rein.add(cyl(0.025, 0.025, 1.7, 8), GOLD, 0, 0.98, z - 0.4, { r: [0, 0, Math.PI / 2] }); g.add(rein.mesh());
  const nose = glow('#ff3344', 1.2, 0.8); nose.position.set(-0.8, 1.35, 6.9); const halo = glow('#ffdf9a', 14, 0.25); g.add(nose, halo); g.userData = { deer, halo }; return g;
}

export function makeGift() {
  const g = new THREE.Group(), k = new Kit().add(box(1.3, 1, 1.3, 0.05), '#2f7ae5', 0, 0.5).add(box(1.33, 1.01, 0.26, 0.02), GOLD, 0, 0.5).add(box(0.26, 1.01, 1.33, 0.02), GOLD, 0, 0.5);
  for (let i = 0; i < 14; i++) for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = ((i * 0.618) % 1 - 0.5) * 1.05, y = 0.12 + (i * 0.37) % 0.78; if (Math.abs(u) > 0.18) k.add(ball(0.035, 6), '#ffffff', x * 0.655 + (x ? 0 : u), y, z * 0.655 + (z ? 0 : u)); }
  const lid = new THREE.Group(), l = new Kit().add(box(1.42, 0.28, 1.42, 0.05), '#3f8cf5', 0, 0).add(box(1.45, 0.29, 0.28, 0.02), GOLD, 0, 0).add(box(0.28, 0.29, 1.45, 0.02), GOLD, 0, 0).add(ball(0.12), GOLD, 0, 0.24, 0);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; l.add(new THREE.TorusGeometry(0.2, 0.055, 8, 20), GOLD, Math.cos(a) * 0.22, 0.31, Math.sin(a) * 0.22, { r: [0, -a, 0.35], s: [1, 0.7, 1.6] }); }
  lid.add(l.mesh()); lid.position.y = 1.06; g.add(k.mesh(), lid); g.userData = { tap: 'gift', lid }; return g;
}
export function makeBell() {
  const pts = [[0, 0.62], [0.1, 0.61], [0.18, 0.54], [0.21, 0.4], [0.235, 0.24], [0.29, 0.1], [0.36, 0.02], [0.35, 0], [0.27, 0.06], [0.2, 0.24], [0.17, 0.42], [0, 0.52]].map(p => new THREE.Vector2(...p)), g = new THREE.Group();
  const lathe = new THREE.LatheGeometry(pts, 40); lathe.deleteAttribute('uv');
  const k = new Kit().add(lathe, GOLD, 0, -0.62, 0, { pbr: [0.12, 1, 0.1] }).add(torus(0.215, 0.018, 8, 36), '#fff0a8', 0, -0.26, 0, { r: RX, pbr: [0.1, 1, 0.2] }).add(ball(0.075), '#b98a2a', 0, -0.62, 0, { pbr: [0.3, 1, 0] }).add(torus(0.06, 0.02), GOLD, 0, 0.05, 0);
  k.pair(ball(0.09), '#e33b4e', 0.08, 0.06, 0.05, { s: [1.5, 0.8, 0.6], r: [0, 0, 0.4] }); g.add(k.mesh()); return g;
}

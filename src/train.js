// Jingle and the wagons.
import * as THREE from 'three';
import { fir, Kit, box, ball, cyl, cone, torus, glow, glowMat, makeSolid } from './kit.js';

const RX = [Math.PI / 2, 0, 0], RZ = [0, 0, Math.PI / 2];
const WAGON = ['#2fa36b', '#3f7de0', '#ffb52e', '#a565d8', '#ff7f9c'];
import { makeBell } from './santa.js';
export const PAINTS = ['#e33b4e', '#2f7ae5', '#2fa36b', '#8f55d9', '#ff7eb6', '#ffb52e'];
export const LEN = { loco: 5.6, wagon: 4.1 };

export function wheel(r, spokes, hub = '#e33b4e') {
  const k = new Kit().add(cyl(r, r, 0.2, 40), '#ffd98a', 0, 0, 0, { r: RZ }).add(cyl(r * 0.8, r * 0.8, 0.22, 40), '#3b3560', 0, 0, 0, { r: RZ });
  for (let i = 0; i < spokes; i++) k.add(box(0.26, r * 1.6, 0.11, 0.03), '#ffd98a', 0, 0, 0, { r: [i * Math.PI / spokes, 0, 0] });
  return k.add(cyl(r * 0.24, r * 0.24, 0.32, 12), hub, 0, 0, 0, { r: RZ }).mesh();
}

/** The little gingerbread engineer. There is only one, and they change trains with her. */
export function engineer() {
  const driver = new THREE.Group();
  driver.add(new Kit().add(ball(0.4), '#c17a43', 0, 0.75).add(ball(0.32), '#c17a43', 0, 0.25).pair(ball(0.05, 8), '#1d1a2b', 0.14, 0.82, 0.36).add(torus(0.13, 0.025, 6, 14), '#ffffff', 0, 0.68, 0.36)
    .add(ball(0.06, 6), '#e33b4e', 0, 0.35, 0.31).add(cyl(0.34, 0.36, 0.2), '#2f7ae5', 0, 1.08).add(box(0.5, 0.06, 0.3, 0.03), '#1f56a8', 0, 1.0, 0.3).mesh());
  return driver;
}
export function feathers(body) {
  return [1, -1].map(s => { const g = new THREE.Group(), w = new Kit(); for (let row = 0; row < 3; row++) for (let i = 0; i < 8 - row; i++) w.add(ball(0.3, 14), ['#ffffff', '#ffe9b8', '#ffd98a'][row], s * (0.5 + i * 0.42), 0.1 + row * 0.1 + i * 0.05, 0.1 - row * 0.3 - i * 0.07, { s: [0.75, 0.16, 2.4 - row * 0.55 - i * 0.12], r: [0, s * (0.1 + i * 0.09), 0], pbr: [0.7, 0, 0.35] }); w.add(ball(0.22, 14), '#ffd34e', s * 0.3, 0.12, 0.2); g.add(w.mesh()); g.position.set(s * 0.85, 2.25, 0.35); g.visible = false; body.add(g); return g; });
}
// One headlight, carried by whichever train she drives
const spot = new THREE.SpotLight('#ffe6b0', 130, 34, 0.5, 0.7, 1.4); spot.position.set(0, 2.9, 2.8); spot.target.position.set(0, 0, 16);

function loco() {
  const g = new THREE.Group(), k = new Kit(), w = new Kit(), p = new Kit();
  // Painted parts are white and tinted by their own material, so she can recolour them
  p.add(cyl(0.86, 0.86, 2.9, 48), '#fff', 0, 1.95, 0.85, { r: RX, pbr: [0.2, 0.15, 0.1] }).add(box(2, 0.35, 5, 0.1), '#fff', 0, 0.95, 0.05, { pbr: [0.25, 0.1, 0.1] });
  const paint = makeSolid();
  const shell = new Kit().add(box(1.95, 1.35, 1.7, 0.12), '#fff', 0, 1.7, -1.45, { pbr: [0.2, 0.15, 0.1] }).mesh(paint);
  for (const z of [-0.3, 0.65, 1.6]) k.add(torus(0.87, 0.07, 8, 28), '#ffe3a3', 0, 1.95, z);
  k.add(cyl(0.9, 0.9, 0.45, 28), '#3b3560', 0, 1.95, 2.4, { r: RX }).add(torus(0.62, 0.17, 10, 26), '#2f8f5b', 0, 1.95, 2.68);
  for (let i = 0; i < 8; i++) k.add(ball(0.08, 8), '#ff4058', Math.cos(i * 0.785) * 0.62, 1.95 + Math.sin(i * 0.785) * 0.62, 2.84);
  k.pair(ball(0.17, 10), '#e33b4e', 0.18, 1.32, 2.86, { s: [1.3, 0.8, 0.6], r: [0, 0, 0.4] }).add(ball(0.1, 8), '#ff6b7d', 0, 1.32, 2.94)
    // candy-striped chimney
    .add(cyl(0.3, 0.26, 0.3), '#ffffff', 0, 2.95, 1.95).add(cyl(0.33, 0.3, 0.25), '#e33b4e', 0, 3.2, 1.95).add(cyl(0.38, 0.33, 0.25), '#ffffff', 0, 3.45, 1.95).add(cyl(0.5, 0.38, 0.25), '#e33b4e', 0, 3.7, 1.95).add(torus(0.46, 0.09), '#ffffff', 0, 3.84, 1.95, { r: RX })
    .add(ball(0.4), '#ffd34e', 0, 2.8, 0.15).add(cyl(0.05, 0.05, 0.5, 6), '#3b3560', 0, 2.95, 1.05).add(cone(0.24, 0.36, 20), '#ffd34e', 0, 3.02, 1.05).add(ball(0.08, 6), '#a87a1c', 0, 2.82, 1.05)
    // cab pillars and snowy roof
    .add(box(2.4, 0.2, 2.3, 0.1), '#3b3560', 0, 3.5, -1.45).add(box(2.3, 0.26, 2.2, 0.13), '#ffffff', 0, 3.68, -1.45);
  for (const x of [-0.87, 0.87]) for (const z of [-0.7, -2.2]) k.add(box(0.16, 1.3, 0.16, 0.03), '#ffe3a3', x, 2.85, z);
  k.add(box(2.1, 0.3, 0.25), '#e33b4e', 0, 0.85, 2.75);
  for (let i = -3; i <= 3; i++) k.add(box(0.12, 0.8, 0.12, 0.03), '#ffe3a3', i * 0.28, 0.5, 2.95 - Math.abs(i) * 0.07, { r: [-0.45, 0, 0] });
  k.add(cyl(0.26, 0.3, 0.35), '#ffd34e', 0, 2.92, 2.42, { r: RX }); w.add(ball(0.22, 14), '#fff6cf', 0, 2.92, 2.58, { s: [1, 1, 0.5] });
  // Fine detail: rivets, handrails, pipes, plates, buffers, snow
  for (const z of [2.12, -0.42]) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; k.add(ball(0.035, 6), '#ffe3a3', Math.cos(a) * 0.89, 1.95 + Math.sin(a) * 0.89, z); }
  k.pair(cyl(0.035, 0.035, 2.9, 8), '#ffe3a3', 0.93, 2.3, 0.85, { r: RX }).pair(cyl(0.06, 0.06, 2.2, 10), '#ffe3a3', 0.86, 1.42, 0.9, { r: RX });
  for (const z of [-0.4, 0.8, 2]) k.pair(ball(0.06, 8), '#ffe3a3', 0.92, 2.3, z);
  k.pair(cyl(0.17, 0.17, 0.12), '#ffe3a3', 0.62, 0.95, 2.98, { r: RX }).pair(cyl(0.3, 0.3, 0.9), '#ffe3a3', 1.0, 0.95, 1.95, { r: RX }).pair(cyl(0.32, 0.32, 0.1), '#3b3560', 1.0, 0.95, 2.42, { r: RX });
  k.pair(box(0.05, 0.62, 0.92, 0.02), '#ffe3a3', 0.99, 1.78, -1.45).pair(box(0.06, 0.52, 0.82, 0.02), '#3b2036', 0.995, 1.78, -1.45);
  for (const x of [-1.03, 1.03]) k.add(new THREE.TorusGeometry(0.13, 0.035, 8, 18, Math.PI * 1.1), '#ffd34e', x, 1.72, -1.45, { r: [0, Math.PI / 2, Math.PI * 0.95] }).add(box(0.05, 0.4, 0.06, 0.02), '#ffd34e', x, 1.86, -1.58);
  k.add(torus(0.42, 0.04, 8, 32), '#ffe3a3', 0, 1.95, 2.64).add(ball(0.09, 12), '#ffd34e', 0, 1.95, 2.66).add(ball(0.9, 24), '#ffffff', 0, 3.72, -1.45, { s: [1.18, 0.22, 1.12] });
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) k.add(cone(0.035, 0.14 + (i * 7 % 5) * 0.05, 6), '#d6edff', s * 1.12, 3.34, -2.4 + i * 0.24, { r: [Math.PI, 0, 0], pbr: [0.08, 0, 0.7] });
  const body = new THREE.Group(); body.add(shell, p.mesh(paint), k.mesh(), w.mesh(glowMat)); g.add(body);
  const hl = glow('#ffe9a8', 3.5, 0.75); hl.position.set(0, 2.92, 2.8); body.add(hl);

  // A little gingerbread driver waves from the cab
  const driver = engineer();
  driver.position.set(0, 2.1, -1.4); body.add(driver);

  // Inside of the cab, only drawn when she sits in it. +x is her left, and she looks towards +z.
  const cabin = new THREE.Group(), c = new Kit(), cg = new Kit(), OAK = '#a5683f', WALNUT = '#6b4029', LIGHT = '#c98f5c', GREEN = '#24584a', B = '#ffe3a3', COPPER = { pbr: [0.28, 0.9, 0] };
  // floor, walls and ceiling, all planked
  for (let k = 0; k < 9; k++) c.add(box(0.2, 0.06, 1.75, 0.015), k % 2 ? WALNUT : '#784a30', -0.84 + k * 0.21, 1.1, -1.45).add(box(0.225, 0.05, 2.1, 0.015), k % 2 ? '#83523a' : '#8f5b40', -0.92 + k * 0.23, 3.38, -1.45);
  for (const s of [-1, 1]) { for (let k = 0; k < 8; k++) c.add(box(0.05, 1.28, 0.2, 0.015), k % 2 ? OAK : LIGHT, s * 0.93, 1.75, -2.2 + k * 0.21); c.add(box(0.16, 0.08, 1.75, 0.03), WALNUT, s * 0.93, 2.42, -1.45).add(cyl(0.028, 0.028, 1.6, 12), B, s * 0.93, 2.53, -1.45, { r: RX }); for (const z of [-2.15, -0.8]) c.add(cyl(0.02, 0.02, 0.1, 8), B, s * 0.93, 2.48, z); }
  for (const z of [-0.75, -1.45, -2.15]) c.add(box(1.95, 0.1, 0.09, 0.025), WALNUT, 0, 3.32, z);
  // front board, dashboard, windows
  for (let k = 0; k < 9; k++) c.add(box(0.21, 1.25, 0.06, 0.015), k % 2 ? OAK : LIGHT, -0.84 + k * 0.21, 1.75, -1.1);
  c.add(box(1.92, 0.08, 0.56, 0.03), WALNUT, 0, 2.42, -0.88).add(cyl(0.035, 0.035, 1.9, 12), B, 0, 2.42, -1.17, { r: RZ })
    .add(box(1.94, 0.13, 0.12, 0.03), OAK, 0, 3.3, -0.64).add(box(1.94, 0.07, 0.1, 0.02), OAK, 0, 2.5, -0.64);
  for (const x of [-0.92, 0.1, 0.92]) c.add(box(0.11, 0.85, 0.12, 0.03), OAK, x, 2.9, -0.64).add(box(0.14, 0.05, 0.15, 0.02), B, x, 2.54, -0.65).add(box(0.14, 0.05, 0.15, 0.02), B, x, 3.22, -0.65);
  for (const x of [-0.41, 0.51]) c.add(box(0.03, 0.8, 0.04, 0.01), LIGHT, x, 2.88, -0.62);
  // red curtains gathered at the edges of her window
  for (const [x, s] of [[0.82, 1], [0.2, -1]]) for (let k = 0; k < 4; k++) c.add(cyl(0.028, 0.042, 0.62, 10), k % 2 ? '#c42b3f' : '#e33b4e', x - s * k * 0.036, 2.98, -0.72 - (k % 2) * 0.015, { r: [0, 0, s * k * 0.05], pbr: [0.95, 0, 0.3] });
  c.add(cyl(0.016, 0.016, 0.8, 10), B, 0.51, 3.24, -0.74, { r: RZ });
  // enamel instrument panel with rivets and trim
  c.add(box(0.94, 0.56, 0.08, 0.04), GREEN, -0.42, 2.74, -0.86, { pbr: [0.2, 0.1, 0.1] });
  for (const y of [2.47, 3.01]) c.add(box(0.96, 0.022, 0.09, 0.01), B, -0.42, y, -0.865); for (const x of [-0.89, 0.05]) c.add(box(0.022, 0.56, 0.09, 0.01), B, x, 2.74, -0.865);
  for (let k = 0; k < 7; k++) for (const y of [2.5, 2.98]) c.add(ball(0.012, 8), B, -0.85 + k * 0.143, y, -0.91);
  const needle = (x, y, r) => {
    c.add(torus(r, 0.022, 10, 36), B, x, y, -0.92).add(cyl(r, r, 0.03, 36), '#fff6e3', x, y, -0.915, { r: RX, pbr: [0.5, 0, 0.1] });
    const face = new THREE.Group(); face.position.set(x, y, -0.938); face.rotation.y = Math.PI; const marks = new Kit();
    for (let k = 0; k <= 12; k++) { const q = -2.2 + k * 4.4 / 12, big = k % 3 === 0; marks.add(box(big ? 0.012 : 0.006, big ? r * 0.24 : r * 0.13, 0.006, 0.002), k > 9 ? '#e33b4e' : '#3b3560', Math.sin(q) * r * 0.76, Math.cos(q) * r * 0.76, 0, { r: [0, 0, -q] }); }
    const n = new Kit().add(box(0.014, r * 0.78, 0.008, 0.003), '#e33b4e', 0, r * 0.28, 0.012).add(cyl(r * 0.12, r * 0.12, 0.02, 16), '#ffd34e', 0, 0, 0.014, { r: RX }).mesh(); face.add(marks.mesh(), n); cabin.add(face); return n;
  };
  const speedo = needle(-0.14, 2.76, 0.155), steam = needle(-0.47, 2.8, 0.115), water = needle(-0.74, 2.8, 0.09);
  cg.add(ball(0.022, 10), '#5fe08a', -0.38, 2.58, -0.915).add(ball(0.022, 10), '#ffd34d', -0.47, 2.58, -0.915).add(ball(0.022, 10), '#ff5470', -0.56, 2.58, -0.915);
  // copper pipes and red valve wheels
  for (const [x, y] of [[-0.3, 3.18], [-0.62, 3.18], [-0.8, 3.18]]) c.add(cyl(0.024, 0.024, 0.34, 12), '#d9824f', x, y, -0.84, COPPER).add(cyl(0.036, 0.036, 0.04, 12), B, x, 3.04, -0.84);
  c.add(cyl(0.024, 0.024, 0.52, 12), '#d9824f', -0.55, 3.13, -0.88, { r: RZ, ...COPPER });
  for (const x of [-0.46, -0.72]) { c.add(torus(0.06, 0.013, 8, 22), '#e33b4e', x, 3.13, -0.96).add(cyl(0.012, 0.012, 0.08, 8), B, x, 3.13, -0.93, { r: RX }); for (let k = 0; k < 3; k++) c.add(box(0.11, 0.012, 0.012, 0.004), '#e33b4e', x, 3.13, -0.96, { r: [0, 0, k * 1.047] }); }
  // firebox with a glowing grate
  c.add(cyl(0.25, 0.25, 0.07, 36), '#39364f', -0.3, 2.06, -1.14, { r: RX, pbr: [0.5, 0.5, 0] }).add(torus(0.25, 0.024, 10, 40), B, -0.3, 2.06, -1.18).add(box(0.05, 0.14, 0.06, 0.02), B, -0.57, 2.06, -1.17).add(cyl(0.02, 0.02, 0.16, 10), B, -0.08, 2.06, -1.21);
  for (let k = -2; k <= 2; k++) c.add(box(0.022, 0.32 - Math.abs(k) * 0.035, 0.03, 0.008), '#26233a', -0.3 + k * 0.066, 2.06, -1.195);
  const fire = new THREE.Mesh(new THREE.CircleGeometry(0.19, 32), new THREE.MeshBasicMaterial({ color: '#ff7a1f' })); fire.position.set(-0.3, 2.06, -1.182); fire.rotation.y = Math.PI; const fireGlow = glow('#ff8a35', 1.1, 0.35); fireGlow.position.set(-0.3, 2.08, -1.3); cabin.add(fire, fireGlow);
  // things on the dashboard: cocoa with a candy cane, a gingerbread jar, a tiny tree, a present
  c.add(cyl(0.062, 0.05, 0.12, 24), '#e33b4e', 0.34, 2.52, -0.98, { pbr: [0.2, 0, 0.1] }).add(new THREE.TorusGeometry(0.036, 0.011, 8, 16), '#e33b4e', 0.41, 2.52, -0.98).add(cyl(0.053, 0.053, 0.01, 20), '#5b3222', 0.34, 2.578, -0.98);
  for (const [x, z] of [[0.325, -0.99], [0.36, -0.97], [0.335, -0.955]]) c.add(box(0.03, 0.022, 0.03, 0.008), '#ffffff', x, 2.592, z);
  for (let k = 0; k < 6; k++) c.add(cyl(0.011, 0.011, 0.026, 8), k % 2 ? '#ffffff' : '#e33b4e', 0.31, 2.57 + k * 0.026, -1.0);
  c.raw(fir({ tiers: 4, R: 0.085, H: 0.24, y0: 2.5, seg: 12, frost: 0.4 }).geo.translate(0.62, 0, -0.93)).add(cyl(0.035, 0.028, 0.05, 14), '#b0573a', 0.62, 2.485, -0.93).add(ball(0.016, 8), '#ffd34e', 0.62, 2.75, -0.93);
  c.add(box(0.1, 0.09, 0.1, 0.012), '#3f7de0', 0.47, 2.505, -0.78).add(box(0.104, 0.094, 0.022, 0.004), '#ffd34d', 0.47, 2.505, -0.78);
  // lantern, stockings, frame and fairy lights
  const lamp = new THREE.Group(); lamp.position.set(0.52, 3.3, -1.1); const lampGlow = glow('#ffc46b', 0.7, 0.4); lampGlow.position.y = -0.22;
  lamp.add(new Kit().add(cyl(0.007, 0.007, 0.13, 6), B, 0, -0.06).add(cone(0.065, 0.055, 16), B, 0, -0.15).add(cyl(0.06, 0.06, 0.02, 16), B, 0, -0.29).pair(cyl(0.005, 0.005, 0.12, 6), B, 0.05, -0.23, 0).mesh(), new Kit().add(ball(0.036, 14), '#ffc25a', 0, -0.23, 0, { s: [1, 1.3, 1] }).mesh(glowMat), lampGlow); cabin.add(lamp);
  [['#e33b4e', -0.95], ['#2fa36b', -1.15], ['#3f7de0', -1.35]].forEach(([col, z]) => { for (const s of [-1]) c.add(box(0.05, 0.2, 0.09, 0.03), col, s * 0.88, 3.08, z, { pbr: [0.95, 0, 0.3] }).add(box(0.05, 0.08, 0.15, 0.035), col, s * 0.88, 2.98, z + 0.03, { pbr: [0.95, 0, 0.3] }).add(box(0.06, 0.05, 0.1, 0.02), '#ffffff', s * 0.88, 3.18, z, { pbr: [0.95, 0, 0.3] }); });
  for (const s of [-1, 1]) c.add(cyl(0.01, 0.01, 1.2, 8), B, s * 0.88, 3.23, -1.45, { r: RX });
  for (let k = 0; k <= 16; k++) cg.add(ball(0.018, 10), ['#ff5470', '#ffd34d', '#5fe08a', '#5cb8ff', '#ff9df0'][k % 5], (k / 16 - 0.5) * 1.8, 3.2 - Math.sin(k / 16 * Math.PI * 4) ** 2 * 0.045, -0.73);
  // frost creeping in from the corners of the glass
  const fc = document.createElement('canvas'); fc.width = fc.height = 256; const fx = fc.getContext('2d'); fx.strokeStyle = 'rgba(255,255,255,.5)';
  for (const [x, y, q] of [[0, 0, 0.78], [256, 0, 2.36], [0, 256, -0.78], [256, 256, -2.36]]) { const gr = fx.createRadialGradient(x, y, 0, x, y, 105); gr.addColorStop(0, 'rgba(240,248,255,.75)'); gr.addColorStop(1, 'rgba(240,248,255,0)'); fx.fillStyle = gr; fx.fillRect(0, 0, 256, 256); for (let k = 0; k < 9; k++) { const an = q + (k - 4) * 0.17, len = 60 + (k * 37) % 55; fx.lineWidth = 1.2; fx.beginPath(); fx.moveTo(x, y); fx.lineTo(x + Math.cos(an) * len, y + Math.sin(an) * len); for (let m = 1; m < 6; m++) { const px = x + Math.cos(an) * len * m / 6, py = y + Math.sin(an) * len * m / 6; for (const w of [-0.9, 0.9]) { fx.moveTo(px, py); fx.lineTo(px + Math.cos(an + w) * 11, py + Math.sin(an + w) * 11); } } fx.stroke(); } }
  const frost = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(fc), transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.85 });
  for (const x of [0.51, -0.41]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.72), frost); m.position.set(x, 2.89, -0.6); m.userData.noAO = true; cabin.add(m); }
  // lever and whistle cord follow hers
  c.add(box(0.12, 0.05, 0.3, 0.02), B, 0.8, 2.47, -0.95).add(box(0.022, 0.052, 0.24, 0.005), '#26233a', 0.8, 2.475, -0.95);
  const handle = new Kit().add(cyl(0.016, 0.02, 0.3, 12), B, 0, 0.15).add(ball(0.05, 20), '#e33b4e', 0, 0.32, 0, { pbr: [0.12, 0, 0.1] }).mesh(); handle.position.set(0.8, 2.47, -0.95);
  const cord = new Kit().add(cyl(0.008, 0.008, 0.3, 8), '#f1e3c4', 0, -0.15).add(ball(0.032), '#ffd34e', 0, -0.32).add(cone(0.028, 0.08, 12), '#e33b4e', 0, -0.38, 0, { pbr: [0.95, 0, 0.3] }).mesh(); cord.position.set(0.16, 3.32, -1.15);
  const room = c.mesh(undefined, false); room.receiveShadow = true; cabin.add(room, cg.mesh(glowMat), handle, cord); cabin.visible = false; body.add(cabin);

  // Wings for flying: three rows of soft feathers each side
  const wings = feathers(body);

  // Santa's golden bell hangs here once she has it
  const bell = makeBell(), bellStand = new THREE.Group(); bellStand.add(new Kit().pair(cyl(0.035, 0.045, 0.85, 10), '#ffe3a3', 0.42, 3.05, 0).add(cyl(0.035, 0.035, 0.9, 10), '#ffe3a3', 0, 3.47, 0, { r: RZ }).mesh(), bell); bell.position.y = 3.42; bellStand.position.z = 1.08; bellStand.visible = false; body.add(bellStand);

  const wheels = [];
  for (const [z, r] of [[-1.5, 0.62], [-0.05, 0.62], [1.4, 0.62], [2.35, 0.36]]) for (const x of [-0.82, 0.82]) { const m = wheel(r, r > 0.5 ? 4 : 3); m.position.set(x, r + 0.34, z); m.userData.r = r; g.add(m); wheels.push(m); }
  const rods = [-1, 1].map(s => { const m = new Kit().add(box(0.1, 0.16, 3.2, 0.04), '#ffe3a3').mesh(); m.position.x = s * 1.02; g.add(m); return m; });
  g.userData.tap = 'loco';
  return { group: g, body, wheels, rods, paint, driver, bell, bellStand, wings, cabin, shell, speedo, steam, water, handle, cord, lamp, fire, fireGlow, bogie: 1.5, chimney: new THREE.Vector3(0, 4, 1.95) };
}

function wagon(i) {
  const c = WAGON[i], g = new THREE.Group(), body = new THREE.Group(), k = new Kit(), w = new Kit();
  k.add(box(1.95, 0.3, 3.3), '#3b3560', 0, 0.95).add(box(1.95, 0.75, 0.16), c, 0, 1.4, 1.57).add(box(1.95, 0.75, 0.16), c, 0, 1.4, -1.57)
    .pair(box(0.16, 0.75, 3.3), c, 0.92, 1.4, 0).pair(box(0.24, 0.13, 3.45, 0.06), '#ffffff', 0.92, 1.82, 0)
    .add(box(1.95, 0.13, 0.24, 0.06), '#ffffff', 0, 1.82, 1.6).add(box(1.95, 0.13, 0.24, 0.06), '#ffffff', 0, 1.82, -1.6).add(cyl(0.08, 0.08, 1.1, 8), '#3b3560', 0, 0.85, 2, { r: RX });
  for (const s of [-1, 1]) { k.add(cone(0.38, 0.5, 5), '#ffe08a', s * 0.99, 1.42, 0, { s: [0.15, 1, 1] }); for (let j = 0; j < 7; j++) w.add(ball(0.085, 6), ['#ff5470', '#ffd34d', '#5fe08a', '#5cb8ff'][(j + i) % 4], s * 1.05, 1.72 - Math.sin(j / 6 * Math.PI) * 0.2, (j / 6 - 0.5) * 3); }
  for (const s of [-1, 1]) { for (let j = 0; j < 7; j++) k.add(box(0.03, 0.6, 0.03, 0.01), '#fff4e2', s * 1.01, 1.38, -1.5 + j * 0.5); for (const z of [-1.62, 1.62]) k.add(cyl(0.09, 0.09, 0.95, 12), '#ffd98a', s * 0.93, 1.42, z).add(ball(0.12, 12), '#ffd98a', s * 0.93, 1.96, z); }
  k.add(box(1.7, 0.1, 3, 0.04), '#b98556', 0, 1.12).pair(cyl(0.07, 0.07, 0.35), '#3b3560', 0.6, 0.95, 1.75, { r: RX });
  // a present rides along until and after the friend hops in
  const pc = WAGON[(i + 2) % 5]; k.add(box(0.7, 0.7, 0.7, 0.06), pc, 0.45, 1.45, -1).add(box(0.73, 0.73, 0.14, 0.02), '#ffffff', 0.45, 1.45, -1).add(ball(0.14, 8), '#ffffff', 0.45, 1.86, -1, { s: [1.6, 0.8, 0.8] });
  body.add(k.mesh(), w.mesh(glowMat)); g.add(body);
  const seat = new THREE.Group(); seat.position.set(0, 1.1, 0.3); body.add(seat);
  const wheels = [];
  for (const z of [-1, 1]) for (const x of [-0.72, 0.72]) { const m = wheel(0.4, 3); m.position.set(x, 0.74, z); m.userData.r = 0.4; g.add(m); wheels.push(m); }
  return { group: g, body, seat, wheels, bogie: 1 };
}

export class Train {
  constructor(scene, path, color, engine = loco, car = wagon) {
    this.path = path; this.loco = engine(); this.wagons = WAGON.map((_, i) => car(i)); this.cars = [this.loco, ...this.wagons];
    this.length = LEN.loco + LEN.wagon * 5; this.speed = 0; this.travel = 0; this.setPaint(color);
    for (const c of this.cars) scene.add(c.group);
    this.place(0);
  }
  /** Hers to drive: the engineer climbs in and the headlight comes on. */
  mine(on) { this.loco.driver.visible = on; if (on) this.loco.group.add(spot, spot.target); }
  show(on) { if (this.shown === on) return; this.shown = on; for (const c of this.cars) c.group.visible = on; }
  setPaint(c) { this.loco.paint.color.set(c); if (this.loco.shine) this.loco.paint.emissive.set(c).multiplyScalar(this.loco.shine); }
  /** Sit in the cab: the driver shuffles over to make room. */
  setInside(on) {
    const l = this.loco; l.cabin.visible = on; l.shell.visible = !on; l.driver.position.set(on ? 0.17 : 0, on ? 2.47 : 2.1, on ? -0.93 : -1.4); l.driver.rotation.y = on ? 2.6 : 0; l.driver.scale.setScalar(on ? 0.3 : 1); this.inside = on;
  }
  move(dt) { const ds = this.speed * dt; this.path.d += ds; this.travel += ds; this.place(performance.now() / 1000); }
  place(t) {
    const way = this.route ?? this.path; way.update(2, this.length + 6);
    this.loco.wings.forEach((w, i) => { const k = this.route ? Math.min(1, this.route.t * 1.5) * (this.route.landed ? Math.max(0, 1 - (this.route.shut = (this.route.shut ?? 0) + 0.03)) : 1) : 0; w.visible = k > 0.02; w.scale.setScalar(k || 0.01); w.rotation.z = (i ? -1 : 1) * (0.25 + Math.sin(t * 6) * 0.42); });
    const a = new THREE.Vector3(), b = new THREE.Vector3(), v = Math.abs(this.speed);
    let d = way.d;
    this.cars.forEach((c, i) => {
      if (i) d -= i === 1 ? 4.75 : LEN.wagon;
      way.at(d - c.bogie, b); if (this.route && !i) way.at(d, a).multiplyScalar(2).sub(b); else way.at(d + c.bogie, a); // nothing lies ahead of a flying engine
      way.up(d, c.group.up); if (this.carry && !this.route) { a.applyMatrix4(this.carry); b.applyMatrix4(this.carry); c.group.up.transformDirection(this.carry); } c.group.position.lerpVectors(a, b, 0.5); c.group.lookAt(a);
      c.body.position.y = Math.sin(this.travel * 2.4 + i * 1.7) * 0.025 * Math.min(1, v / 3); if (this.bounce) c.body.position.y += Math.abs(Math.sin(this.travel * 0.24 - i * 0.7)) * 0.3 * Math.min(1, v / 4); // so light that she bobs on her springs
      c.body.rotation.z = Math.sin(this.travel * 0.9 + i) * 0.014 * Math.min(1, v / 3);
      for (const w of c.wheels) w.rotation.x = this.travel / w.userData.r;
    });
    const ph = this.travel / 0.62;
    for (const r of this.loco.rods) { r.position.y = 0.96 - Math.sin(ph) * 0.3; r.position.z = Math.cos(ph) * 0.3 - 0.05; }
    const l = this.loco; l.fanBlades?.forEach(f => (f.rotation.z = t * 14)); if (l.drill) l.drill.userData.turn.rotation.y = this.bore = (this.bore ?? 0) + Math.min(0.5, 0.02 + Math.abs(this.speed) * 0.012 + (this.digs ?? 0) * 0.3); l.driver.rotation.y = this.inside ? 1.9 + Math.sin(t * 0.6) * 0.7 : Math.sin(t * 0.8) * 0.5;
    l.speedo.rotation.z = 2.2 - Math.min(1, v / 11) * 4 + Math.sin(t * 23) * 0.03 * Math.min(1, v); l.steam.rotation.z = Math.sin(t * 0.7) * 0.35 - 0.3 + (this.whistling ? 0.9 : 0);
    this.ring = Math.max(0, (this.ring ?? 0) - 0.012); if (this.whistling) this.ring = 1; l.bell.rotation.x = Math.sin(t * 11) * 0.75 * this.ring + Math.sin(this.travel * 1.2) * 0.05 * Math.min(1, v);
    l.water.rotation.z = 0.5 + Math.sin(t * 0.4) * 0.25; l.lamp.rotation.z = Math.sin(t * 2.3) * 0.05 * (0.4 + v / 5); l.lamp.rotation.x = Math.sin(t * 1.7) * 0.05 * (0.4 + v / 5);
    const f = 1 + Math.sin(t * 13) * 0.12 + Math.sin(t * 7.3) * 0.16; l.fire.material.color.setRGB(1.15 * f, 0.3 * f * f, 0.03); l.fireGlow.material.opacity = 0.14 * f;
    l.handle.rotation.x += ((this.notch ?? 0) * 0.27 - 0.1 - l.handle.rotation.x) * 0.2; l.cord.rotation.z = Math.sin(t * 2.1) * 0.07 * Math.min(1, 0.3 + v / 5); l.cord.position.y += ((this.whistling ? 3.26 : 3.36) - l.cord.position.y) * 0.35;
  }
}

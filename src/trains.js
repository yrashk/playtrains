// The trains of the other lands. All of them answer to the same controls as Jingle.
import * as THREE from 'three';
import { Kit, box, ball, cyl, cone, torus, prism, glow, glowMat, makeSolid } from './kit.js';
import { wheel as plainWheel, feathers, engineer } from './train.js';
import { makeBell } from './santa.js';
const RX = [Math.PI / 2, 0, 0], RZ = [0, 0, Math.PI / 2], B = '#ffe3a3';

export const STYLES = {
  mali: { paints: ['#ffb52e', '#ff7a2e', '#e33b4e', '#2fa36b', '#ff7eb6', '#2f9ad5'], nose: 'hood', trim: '#e8552b', dark: '#5b2f22', roof: '#c8472f', wall: '#d9a05c', wall2: '#e9b876', dash: '#7a3b20', panel: '#2f7d5b', cars: ['#ffb52e', '#e8552b', '#2f8f5b', '#ffcf4a', '#d94f70'], rail: '#ffd34e', garland: ['#ffb52e', '#fff6e3', '#e33b4e'], fans: true, lights: ['#ffb648', '#ff7a4a', '#ffd76a'] },
  long: { paints: ['#f4f6fb', '#e33b4e', '#ffd34e', '#2f7ae5', '#2fa36b', '#ff7eb6'], nose: 'bullet', trim: '#d92b2b', dark: '#33384f', roof: '#d92b2b', wall: '#e8e4da', wall2: '#f6f3ea', dash: '#3a3f5c', panel: '#8f1f24', cars: ['#f4f6fb', '#e8ecf5', '#f4f6fb', '#e8ecf5', '#f4f6fb'], rail: '#d92b2b', garland: null, lights: ['#ff4a3c', '#ffd34d', '#ff7a4a'] },
  cedar: { paints: ['#2f7a55', '#8a5636', '#2f7ae5', '#e07a2c', '#6b8f3a', '#7a5fc0'], nose: 'hood', trim: '#e9dcc0', dark: '#2f2a26', roof: '#1f5540', wall: '#a56a3f', wall2: '#b87a4d', dash: '#5b3a26', panel: '#24584a', cars: ['#2f7a55', '#a5683f', '#3a8a8f', '#8a5636', '#4f8f45'], rail: '#e9dcc0', garland: ['#2f7347', '#4f9a52', '#e33b4e'], lights: ['#ffd98a', '#9fe0c0', '#ffb95a'] },
  sunny: { paints: ['#d7dde6', '#ff8a2e', '#ffd34e', '#36b3c9', '#ff6b81', '#7a5fc0'], nose: 'bullet', trim: '#ff8a2e', dark: '#3b3f52', roof: '#ff8a2e', wall: '#f2d9ae', wall2: '#ffe6bf', dash: '#36808f', panel: '#1f5f73', cars: ['#d7dde6', '#ffb24d', '#d7dde6', '#ffb24d', '#d7dde6'], rail: '#ff8a2e', garland: null, lights: ['#ffb95a', '#ff8fb0', '#7fe0e8'] },
  sonia: { paints: ['#2f6fd6', '#ffd34e', '#e33b4e', '#2fa36b', '#ff8a2e', '#8f55d9'], nose: 'hood', trim: '#ffd34e', dark: '#24304f', roof: '#ffd34e', wall: '#e8c98a', wall2: '#f5dca6', dash: '#7a4a2c', panel: '#2453a8', cars: ['#ffd34e', '#2f6fd6', '#ffd34e', '#2f6fd6', '#ffd34e'], rail: '#ffffff', garland: ['#ffd34e', '#7a4a2c', '#ffc12e'], lights: ['#ffd34d', '#7fb8ff', '#ffe9a0'] },
  sakura: { paints: ['#fbfcff', '#ff9ac0', '#3fa9a5', '#e2452a', '#5b6fd6', '#ffd34e'], nose: 'bullet', trim: '#ff7eb6', dark: '#33384f', roof: '#ff9ac0', wall: '#e8d5b0', wall2: '#f6ead0', dash: '#4a4f6a', panel: '#2f7f7b', cars: ['#fbfcff', '#ffd3e2', '#fbfcff', '#ffd3e2', '#fbfcff'], rail: '#3fa9a5', garland: null, lights: ['#ff9ac0', '#fff0c8', '#ffc4dc'] },
  luna: { paints: ['#e4e8f0', '#ffd98a', '#8fb8ff', '#ff9ac0', '#8fe0c0', '#b79cff'], nose: 'bullet', trim: '#f2b632', dark: '#2b2f4a', roof: '#f2b632', wall: '#dfe4f0', wall2: '#f4f6fc', dash: '#3a4068', panel: '#23305f', cars: ['#e4e8f0', '#cfd6e6', '#e4e8f0', '#cfd6e6', '#e4e8f0'], rail: '#f2b632', garland: null, lights: ['#9fd4ff', '#fff6d0', '#ffd34e'], wires: true },
  fjell: { paints: ['#c8342c', '#2f6fb0', '#e9b23a', '#2f8f6b', '#8a4a9f', '#3b4560'], nose: 'hood', trim: '#ffffff', dark: '#2a2f45', roof: '#f1f4fa', wall: '#c9a27a', wall2: '#dcb88f', dash: '#5b3f30', panel: '#24427a', cars: ['#c8342c', '#c8342c', '#c8342c', '#c8342c', '#c8342c'], rail: '#ffffff', garland: null, lights: ['#ffe6b0', '#9fd4ff', '#ff8a7a'] },
};

/** A springy wheel woven from wire, with metal treads, as on the car that people drove on the real Moon. */
function wireWheel(r, spokes, hub) {
  const k = new Kit(), o = { pbr: [0.35, 0.75, 0.15] }; for (const x of [-0.13, 0.13]) k.add(torus(r * 0.86, r * 0.09, 8, 30), '#cdd5e6', x, 0, 0, { r: [0, Math.PI / 2, 0], ...o });
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { const a = i * Math.PI / 6; k.add(cyl(0.018, 0.018, 0.4, 5), '#eef2fb', 0, Math.cos(a) * r * 0.93, Math.sin(a) * r * 0.93, { r: [a, s * 0.7, Math.PI / 2], ...o }); }
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; k.add(box(0.3, r * 0.16, r * 0.3, 0.02), i % 2 ? '#aeb6cc' : '#8f98b4', 0, Math.cos(a) * r * 0.97, Math.sin(a) * r * 0.97, { r: [a, 0, 0] }).add(box(0.05, r * 0.8, 0.035, 0.01), '#f2b632', 0, Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, { r: [a, 0, 0] }); }
  return k.add(cyl(r * 0.26, r * 0.26, 0.34, 14), hub, 0, 0, 0, { r: RZ }).mesh();
}
export function engineOf(name) {
  const S = STYLES[name], wheel = S.wires ? wireWheel : plainWheel, g = new THREE.Group(), body = new THREE.Group(), k = new Kit(), w = new Kit(), p = new Kit(), paint = makeSolid(), gloss = { pbr: [0.2, 0.1, 0.12] }; g.add(body);
  p.add(box(2, 0.42, 5.2, 0.1), '#fff', 0, 0.95, 0.05, gloss);
  if (S.nose === 'hood') { // a long rounded hood with grilles, stripes and a big friendly lamp
    p.add(box(1.72, 1.45, 3.5, 0.32), '#fff', 0, 1.88, 1.05, gloss).add(cyl(0.72, 0.72, 0.5, 40), '#fff', 0, 1.95, 2.78, { r: RX, ...gloss });
    k.add(box(1.76, 0.2, 3.3, 0.04), S.trim, 0, 1.62, 1.02).add(torus(0.6, 0.08, 10, 40), S.trim, 0, 1.95, 3.04).add(cyl(0.5, 0.5, 0.08, 32), S.dark, 0, 1.95, 3.03, { r: RX });
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) k.add(box(0.05, 0.62, 0.1, 0.02), S.dark, s * 0.875, 2.12, -0.1 + i * 0.22);
    for (let i = 0; i < 4; i++) k.add(cyl(0.3, 0.3, 0.1, 24), S.dark, 0, 2.63, 0.1 + i * 0.68).add(torus(0.3, 0.04, 8, 24), B, 0, 2.67, 0.1 + i * 0.68, { r: RX });
    k.add(cyl(0.13, 0.16, 0.5, 14), S.dark, 0.38, 2.8, -0.35).add(cyl(0.18, 0.13, 0.12, 14), B, 0.38, 3.08, -0.35); w.add(ball(0.34, 20), '#fff6cf', 0, 1.95, 3.06, { s: [1, 1, 0.4] });
  } else { // a long smooth nose, low at the front
    for (let i = 0; i < 16; i++) { const t = i / 15, r = Math.sqrt(1 - (t * 0.97) ** 2.4), L = 3.6 / 15; p.add(box(1.86 * (0.35 + 0.65 * r), 1.5 * (0.3 + 0.7 * r), L + 0.16, 0.2), '#fff', 0, 1.18 + 0.75 * (0.3 + 0.7 * r) - 0.1, -0.35 + t * 3.5, gloss); }
    k.pair(box(0.05, 0.2, 3.1, 0.02), S.trim, 0.93, 1.55, 0.55).pair(box(0.05, 0.08, 3.1, 0.02), B, 0.935, 1.36, 0.55); for (const s of [-1, 1]) w.add(ball(0.16, 14), '#fff6cf', s * 0.42, 1.5, 2.86, { s: [1.3, 0.6, 0.5], r: [-0.4, s * 0.3, 0] });
    k.add(box(0.5, 0.06, 1.5, 0.03), S.dark, 0, 2.6, 0.4, { r: [0.12, 0, 0] });
  }
  k.add(box(2.1, 0.3, 0.25, 0.08), S.trim, 0, 0.85, 2.8); for (let i = -3; i <= 3; i++) k.add(box(0.13, 0.7, 0.12, 0.03), i % 2 ? S.trim : B, i * 0.28, 0.5, 2.98 - Math.abs(i) * 0.07, { r: [-0.45, 0, 0] });
  k.pair(cyl(0.17, 0.17, 0.14), B, 0.62, 0.98, 3.02, { r: RX }).pair(cyl(0.03, 0.03, 3.2, 8), B, 0.97, 1.3, 0.9, { r: RX }); for (let i = 0; i < 13; i++) k.pair(ball(0.035, 6), B, 1.01, 0.98, -2.3 + i * 0.38);
  // cab roof and posts, the same size as Jingle's so the view from inside matches
  if (name === 'mali') k.add(prism(2.7, 0.62, 2.5), S.roof, 0, 3.42, -1.45).add(prism(1.8, 0.62, 1.9), '#2f8f5b', 0, 3.78, -1.45).pair(cone(0.08, 0.6, 8), '#ffd34e', 1.3, 3.72, -0.2, { r: [0, 0, -0.5] }).pair(cone(0.08, 0.6, 8), '#ffd34e', 1.3, 3.72, -2.7, { r: [0, 0, -0.5] }).add(cone(0.09, 0.8, 8), '#ffd34e', 0, 4.65, -0.55).add(cone(0.09, 0.8, 8), '#ffd34e', 0, 4.65, -2.35).add(box(2.72, 0.1, 2.52, 0.03), '#ffd34e', 0, 3.42, -1.45);
  else k.add(box(2.3, 0.3, 2.3, 0.14), S.roof, 0, 3.52, -1.45, gloss).add(box(2.4, 0.1, 2.36, 0.04), S.trim, 0, 3.4, -1.45);
  for (const x of [-0.87, 0.87]) for (const z of [-0.7, -2.2]) k.add(box(0.16, 1.3, 0.16, 0.03), S.trim, x, 2.85, z);
  const shell = new Kit().add(box(1.95, 1.35, 1.7, 0.12), '#fff', 0, 1.7, -1.45, gloss).mesh(paint);
  k.pair(box(0.05, 0.62, 0.92, 0.02), B, 0.99, 1.78, -1.45).pair(box(0.06, 0.52, 0.82, 0.02), S.dark, 0.995, 1.78, -1.45);
  for (let i = 0; i <= 12; i++) w.add(ball(0.065, 8), S.lights[i % 3], (i / 12 - 0.5) * 2.2, 3.32 - Math.sin(i / 12 * Math.PI * 3) ** 2 * 0.1, -0.24);
  if (S.garland) { for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, y = 1.95 + Math.sin(a) * 0.86; k.add(ball(0.12, 10), S.garland[i % 2], Math.cos(a) * 0.78, y, 3.02 - (Math.sin(a) > 0 ? 0 : 0.02), { pbr: [0.95, 0, 0.35] }); } for (let i = 0; i < 7; i++) k.add(ball(0.11 - i * 0.004, 10), i > 4 ? S.garland[2] : S.garland[i % 2], 0, 1.08 - i * 0.13, 3.1, { pbr: [0.95, 0, 0.35] }); }
  if (name === 'long') for (const s of [-1, 1]) k.add(cone(0.07, 1.1, 8), '#ffd34e', s * 0.55, 2.7, 0.9, { r: [-0.9, 0, -s * 0.35] }).add(ball(0.09, 12), '#1d1426', s * 0.48, 1.88, 2.42); // a hint of a dragon
  if (name === 'luna') { // a dish to talk to the Earth, sun panels, and golden foil
    for (const s of [-1, 1]) { k.add(box(0.95, 0.05, 1.7, 0.02), '#24407f', s * 1.45, 3.78, -1.45, { r: [0, 0, s * 0.22], pbr: [0.15, 0.4, 0.2] }).add(cyl(0.03, 0.03, 0.5, 8), B, s * 1, 3.66, -1.45, { r: [0, 0, 1.57] }); for (let i = 0; i < 4; i++) k.add(box(0.97, 0.06, 0.03, 0.005), '#cdd5e6', s * 1.45, 3.785, -2.1 + i * 0.44, { r: [0, 0, s * 0.22] }); }
    k.add(new THREE.SphereGeometry(0.55, 24, 10, 0, 6.283, 0, 1.05), '#f4f6fc', 0, 4.35, -1.1, { r: [-2.2, 0, 0] }).add(cyl(0.04, 0.05, 0.75, 8), B, 0, 3.98, -1.45).add(cyl(0.02, 0.02, 0.5, 6), B, 0, 4.4, -1.2, { r: [0.94, 0, 0] }); w.add(ball(0.07, 10), '#ff6a5a', 0, 4.57, -0.98);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.add(box(0.05, 0.32, 0.4, 0.02), i % 2 ? '#e8a820' : '#ffd35a', s * 0.95, 1.12, -1.2 + i * 0.44, { pbr: [0.25, 0.8, 0.2] });
  }
  if (name === 'fjell') k.add(box(1.5, 0.75, 0.1, 0.03), '#ffffff', 0, 0.62, 3.2, { r: [-0.3, 0, 0] });
  if (name === 'cedar') for (let i = 0; i < 3; i++) k.add(cyl(0.16, 0.16, 1.2, 12), '#8a5636', -0.3 + i * 0.3, 2.86, -0.02 - (i === 1 ? 0 : 0), { r: RX }).add(cyl(0.13, 0.13, 1.22, 12), '#d9a873', -0.3 + i * 0.3, 2.86, -0.02, { r: RX });
  body.add(shell, p.mesh(paint), k.mesh(), w.mesh(glowMat)); const hl = glow('#ffe9a8', 3.2, 0.6); hl.position.set(0, S.nose === 'hood' ? 1.95 : 1.5, 3.25); body.add(hl);
  const driver = engineer(); driver.position.set(0, 2.1, -1.4); body.add(driver);

  // Inside the cab: planked walls, a dashboard with dials, and whatever this land hangs up
  const cabin = new THREE.Group(), c = new Kit(), cg = new Kit();
  for (let i = 0; i < 9; i++) c.add(box(0.2, 0.06, 1.75, 0.015), i % 2 ? S.dash : S.dark, -0.84 + i * 0.21, 1.1, -1.45).add(box(0.225, 0.05, 2.1, 0.015), i % 2 ? S.wall : S.wall2, -0.92 + i * 0.23, 3.38, -1.45).add(box(0.21, 1.25, 0.06, 0.015), i % 2 ? S.wall : S.wall2, -0.84 + i * 0.21, 1.75, -1.1);
  for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) c.add(box(0.05, 1.28, 0.2, 0.015), i % 2 ? S.wall : S.wall2, s * 0.93, 1.75, -2.2 + i * 0.21); c.add(box(0.16, 0.08, 1.75, 0.03), S.dash, s * 0.93, 2.42, -1.45).add(cyl(0.028, 0.028, 1.6, 12), B, s * 0.93, 2.53, -1.45, { r: RX }); }
  c.add(box(1.92, 0.08, 0.56, 0.03), S.dash, 0, 2.42, -0.88).add(cyl(0.035, 0.035, 1.9, 12), B, 0, 2.42, -1.17, { r: RZ }).add(box(1.94, 0.13, 0.12, 0.03), S.wall, 0, 3.3, -0.64).add(box(1.94, 0.07, 0.1, 0.02), S.wall, 0, 2.5, -0.64); for (const x of [-0.92, 0.1, 0.92]) c.add(box(0.1, 0.85, 0.12, 0.03), S.wall2, x, 2.9, -0.64);
  c.add(box(0.94, 0.56, 0.08, 0.04), S.panel, -0.42, 2.74, -0.86, { pbr: [0.2, 0.1, 0.1] }); for (const y of [2.47, 3.01]) c.add(box(0.96, 0.022, 0.09, 0.01), B, -0.42, y, -0.865); for (const x of [-0.89, 0.05]) c.add(box(0.022, 0.56, 0.09, 0.01), B, x, 2.74, -0.865);
  const dial = (x, y, r) => { c.add(torus(r, 0.022, 10, 36), B, x, y, -0.92).add(cyl(r, r, 0.03, 36), '#fff6e3', x, y, -0.915, { r: RX, pbr: [0.5, 0, 0.1] }); const f = new THREE.Group(); f.position.set(x, y, -0.938); f.rotation.y = Math.PI; const m = new Kit(); for (let i = 0; i <= 10; i++) { const q = -2.2 + i * 0.44; m.add(box(0.01, r * 0.2, 0.006, 0.002), i > 7 ? S.trim : S.dark, Math.sin(q) * r * 0.76, Math.cos(q) * r * 0.76, 0, { r: [0, 0, -q] }); } const n = new Kit().add(box(0.014, r * 0.78, 0.008, 0.003), '#e33b4e', 0, r * 0.28, 0.012).add(cyl(r * 0.12, r * 0.12, 0.02, 16), '#ffd34e', 0, 0, 0.014, { r: RX }).mesh(); f.add(m.mesh(), n); cabin.add(f); return n; };
  const speedo = dial(-0.14, 2.76, 0.155), steam = dial(-0.47, 2.8, 0.115), water = dial(-0.74, 2.8, 0.09); ['#5fe08a', '#ffd34d', '#ff5470'].forEach((q, i) => cg.add(ball(0.022, 10), q, -0.38 - i * 0.09, 2.58, -0.915));
  for (let i = 0; i < 4; i++) c.add(box(0.07, 0.05, 0.07, 0.015), ['#e33b4e', '#2fa36b', '#3f7de0', '#ffb52e'][i], -0.75 + i * 0.13, 2.49, -1.0);
  const fanBlades = []; if (S.fans) for (const x of [-0.55, 0.62]) { c.add(cyl(0.02, 0.02, 0.2, 8), B, x, 3.24, -1.05).add(torus(0.13, 0.008, 6, 26), B, x, 3.1, -1.05).add(torus(0.07, 0.006, 6, 20), B, x, 3.1, -1.07); const b = new Kit(); for (let i = 0; i < 4; i++) b.add(box(0.1, 0.045, 0.01, 0.004), '#fff6e3', Math.cos(i * 1.571) * 0.06, Math.sin(i * 1.571) * 0.06, 0, { r: [0.3, 0, i * 1.571] }); const m = b.mesh(); m.position.set(x, 3.1, -1.05); cabin.add(m); fanBlades.push(m); }
  const hang = new Kit(); if (S.garland) for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) hang.add(ball(0.028, 8), i > 6 ? S.garland[2] : S.garland[(i + j) % 2], 0, -0.12 - i * 0.045, j * 0.05 - 0.02, { pbr: [0.95, 0, 0.35] }); else hang.add(cyl(0.006, 0.006, 0.2, 6), B, 0, -0.1).add(ball(0.055, 14), S.trim, 0, -0.26, 0, { s: [1, 1.15, 1] }).add(cone(0.025, 0.1, 8), '#ffd34e', 0, -0.38); const lamp = hang.mesh(); lamp.position.set(0.52, 3.32, -1.05);
  const extras = { luna: () => c.add(ball(0.085, 18), '#3f8fe0', 0.38, 2.56, -0.95, { pbr: [0.2, 0, 0.3] }).add(ball(0.04, 8), '#5fb36a', 0.36, 2.6, -1.01, { s: [1, 1.2, 0.6] }).add(ball(0.035, 8), '#5fb36a', 0.43, 2.54, -1.01, { s: [1, 0.8, 0.5] }).add(cyl(0.05, 0.06, 0.03, 14), B, 0.38, 2.47, -0.95).add(ball(0.04, 12), '#c9cdd8', 0.6, 2.51, -0.93), mali: () => { c.add(cyl(0.09, 0.07, 0.13, 16), '#7a5a35', 0.36, 2.52, -0.95).add(ball(0.095, 14), '#6b4a2c', 0.36, 2.56, -0.95).add(cyl(0.006, 0.006, 0.2, 6), '#ffffff', 0.38, 2.7, -0.95, { r: [0, 0, 0.3] }); for (let i = 0; i < 3; i++) c.add(ball(0.05, 12), '#ffb52e', 0.62 + (i % 2) * 0.07, 2.49 + (i === 2 ? 0.05 : 0), -0.93 + i * 0.03, { s: [0.8, 1, 1.25] }); }, long: () => { c.add(cyl(0.05, 0.035, 0.07, 20), '#f4f6fb', 0.36, 2.5, -0.95).add(ball(0.08, 16), '#d92b2b', 0.6, 2.53, -0.93).add(torus(0.05, 0.01, 6, 16), '#d92b2b', 0.71, 2.54, -0.93); }, cedar: () => { c.add(cyl(0.05, 0.05, 0.11, 16), '#e9dcc0', 0.36, 2.52, -0.95); for (let i = 0; i < 4; i++) c.add(cone(0.05 - i * 0.008, 0.05, 8), '#8a5636', 0.6, 2.5 + i * 0.03, -0.93); }, sunny: () => c.add(ball(0.07, 14), '#ff8a2e', 0.36, 2.53, -0.95).add(ball(0.07, 14), '#ff8a2e', 0.5, 2.53, -0.93).add(cyl(0.05, 0.04, 0.1, 16), '#7fe0e8', 0.66, 2.51, -0.93), sonia: () => { for (let i = 0; i < 10; i++) c.add(ball(0.03, 8), '#ffd34e', 0.45 + Math.cos(i * 0.628) * 0.07, 2.72 + Math.sin(i * 0.628) * 0.07, -0.95, { s: [1, 1, 0.5] }); c.add(cyl(0.045, 0.045, 0.03, 16), '#5b3222', 0.45, 2.72, -0.96, { r: RX }).add(cyl(0.01, 0.01, 0.24, 6), '#3f8f45', 0.45, 2.58, -0.94).add(cyl(0.04, 0.05, 0.1, 14), '#2f6fd6', 0.45, 2.5, -0.94).add(ball(0.055, 16), '#e33b4e', 0.68, 2.52, -0.93, { s: [1, 1.3, 1] }); }, sakura: () => c.add(cyl(0.055, 0.045, 0.1, 18), '#3f7f6b', 0.36, 2.51, -0.95).add(ball(0.085, 16), '#e2452a', 0.62, 2.54, -0.93).add(ball(0.06, 14), '#fff0dc', 0.62, 2.56, -0.985, { s: [1, 0.85, 0.6] }), fjell: () => c.add(cyl(0.05, 0.05, 0.11, 16), '#c8342c', 0.36, 2.52, -0.95).add(box(0.16, 0.08, 0.1, 0.02), '#c9853f', 0.6, 2.5, -0.93) }; extras[name]?.();
  const sh = new Kit(); // the lever and the horn button
  c.add(box(0.12, 0.05, 0.3, 0.02), B, 0.8, 2.47, -0.95); const handle = new Kit().add(cyl(0.016, 0.02, 0.3, 12), B, 0, 0.15).add(ball(0.05, 20), S.trim, 0, 0.32, 0, { pbr: [0.12, 0, 0.1] }).mesh(); handle.position.set(0.8, 2.47, -0.95);
  const cord = sh.add(cyl(0.008, 0.008, 0.3, 8), '#f1e3c4', 0, -0.15).add(ball(0.032), '#ffd34e', 0, -0.32).add(cone(0.028, 0.08, 12), S.trim, 0, -0.38).mesh(); cord.position.set(0.16, 3.32, -1.15);
  for (let i = 0; i <= 16; i++) cg.add(ball(0.018, 10), S.lights[i % 3], (i / 16 - 0.5) * 1.8, 3.2 - Math.sin(i / 16 * Math.PI * 4) ** 2 * 0.045, -0.73);
  const room = c.mesh(undefined, false); room.receiveShadow = true; cabin.add(room, cg.mesh(glowMat), lamp, handle, cord); cabin.visible = false; body.add(cabin);

  const wings = feathers(body), bell = makeBell(), bellStand = new THREE.Group(); bellStand.visible = false; body.add(bellStand); bellStand.add(bell);
  const wheels = []; for (const z of [-1.7, -0.75, 1.05, 2]) for (const x of [-0.82, 0.82]) { const m = wheel(0.42, 4, S.trim); m.position.set(x, 0.76, z); m.userData.r = 0.42; g.add(m); wheels.push(m); }
  const fire = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial()), fireGlow = glow('#ff8a35', 0.01, 0); g.userData.tap = 'loco';
  return { group: g, body, wheels, rods: [], paint, driver, bell, bellStand, wings, cabin, shell, beam: hl, speedo, steam, water, handle, cord, lamp, fire, fireGlow, fanBlades, bogie: 1.5, chimney: new THREE.Vector3(0.38, 3.2, -0.35), diesel: true };
}

/** An open carriage with benches, windows without glass, and a frame of flowers or lights. */
export function carriageOf(name, i) {
  const S = STYLES[name], wheel = S.wires ? wireWheel : plainWheel, c = S.cars[i], g = new THREE.Group(), body = new THREE.Group(), k = new Kit(), w = new Kit(), sleek = S.nose === 'bullet';
  k.add(box(1.95, 0.3, 3.5), S.dark, 0, 0.95).add(box(1.95, 0.75, 0.14), c, 0, 1.4, 1.66).add(box(1.95, 0.75, 0.14), c, 0, 1.4, -1.66).pair(box(0.14, 0.75, 3.4), c, 0.92, 1.4, 0, { pbr: [0.22, 0.05, 0.12] }).pair(box(0.05, 0.16, 3.42, 0.02), S.trim, 1.0, 1.36, 0).pair(box(0.05, 0.05, 3.42, 0.02), B, 1.0, 1.22, 0).pair(box(0.2, 0.1, 3.55, 0.04), S.rail, 0.93, 1.8, 0).add(cyl(0.08, 0.08, 1.1, 8), S.dark, 0, 0.85, 2, { r: RX });
  k.add(box(1.7, 0.1, 3.1, 0.04), S.wall, 0, 1.12); for (let j = 0; j < 4; j++) k.add(box(1.5, 0.05, 0.1, 0.02), S.wall2, 0, 1.38, -1.35 + j * 0.13); k.add(box(1.5, 0.32, 0.05, 0.02), S.wall2, 0, 1.6, -1.5);
  if (!sleek) { for (const x of [-0.93, 0.93]) for (const z of [-1.6, 1.6]) k.add(cyl(0.05, 0.05, 1.35, 10), S.trim, x, 2.45, z); for (const z of [-1.6, 1.6]) { k.add(new THREE.TorusGeometry(0.93, 0.05, 8, 24, Math.PI), S.trim, 0, 3.1, z, { s: [1, 0.45, 1] }); for (let j = 0; j <= 12; j++) { const a = Math.PI * j / 12, q = [Math.cos(a) * 0.95, 3.12 + Math.sin(a) * 0.44, z]; S.garland ? k.add(ball(0.1, 8), S.garland[j % 3 === 2 ? 2 : j % 2], ...q, { pbr: [0.95, 0, 0.35] }) : w.add(ball(0.06, 8), S.lights[j % 3], ...q); } } for (const x of [-0.93, 0.93]) k.add(cyl(0.035, 0.035, 3.2, 8), S.trim, x, 3.1, 0, { r: RX }); }
  else k.pair(box(0.1, 0.7, 0.5, 0.04), c, 0.93, 2.1, -1.35, { r: [-0.35, 0, 0] });
  for (const s of [-1, 1]) for (let j = 0; j < 7; j++) w.add(ball(0.07, 6), S.lights[(j + i) % 3], s * 1.05, 1.7 - Math.sin(j / 6 * Math.PI) * 0.16, (j / 6 - 0.5) * 3.1);
  body.add(k.mesh(), w.mesh(glowMat)); g.add(body); const seat = new THREE.Group(); seat.position.set(0, 1.1, 0.3); body.add(seat);
  const wheels = []; for (const z of [-1, 1]) for (const x of [-0.72, 0.72]) { const m = wheel(0.4, 3, S.trim); m.position.set(x, 0.74, z); m.userData.r = 0.4; g.add(m); wheels.push(m); }
  return { group: g, body, seat, wheels, bogie: 1 };
}

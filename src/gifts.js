// Santa's presents. Each one goes to live on Jingle: [how to make it, where it sits, its size there, the line spoken].
import * as THREE from 'three';
import { Kit, box, ball, cyl, cone, torus, glow, glowMat } from './kit.js';
import { makeBell } from './santa.js';
const RX = [Math.PI / 2, 0, 0], G = (...parts) => { const g = new THREE.Group(); g.add(...parts); return g; };
const halo = (c, s, y = 0) => { const l = glow(c, s, 0.45); l.position.y = y; return l; };
export const GIFTS = {
  bell: { at: [0, 3.42, 1.08], size: 1, line: 'bell', make: makeBell },
  teddy: { at: [0, 4.32, -0.75], size: 1, line: 'g_teddy', make: () => {
    const F = '#b9763f', L = '#e8bd86', k = new Kit().add(ball(0.3, 20), F, 0, 0.3, 0, { s: [1, 1.05, 0.9] }).add(ball(0.19, 16), L, 0, 0.3, 0.13, { s: [1, 1.1, 0.8] }).add(ball(0.25, 20), F, 0, 0.75, 0).add(ball(0.11, 14), L, 0, 0.7, 0.19).add(ball(0.04, 10), '#3a2418', 0, 0.74, 0.29);
    k.pair(ball(0.1, 14), F, 0.19, 0.95, 0).pair(ball(0.06, 10), L, 0.19, 0.95, 0.06).pair(ball(0.035, 10), '#1c1420', 0.09, 0.81, 0.215).pair(ball(0.12, 14), F, 0.3, 0.42, 0.08, { s: [1.3, 0.8, 0.8] }).pair(ball(0.13, 14), F, 0.18, 0.1, 0.24, { s: [0.9, 0.9, 1.4] }).pair(ball(0.08, 12), L, 0.18, 0.1, 0.4, { s: [1, 1, 0.4] });
    k.pair(ball(0.09, 12), '#e33b4e', 0.09, 0.55, 0.2, { s: [1.3, 0.8, 0.5] }).add(ball(0.045, 10), '#e33b4e', 0, 0.55, 0.23); return G(k.mesh()); } },
  star: { at: [-0.62, 5.0, -2.2], size: 1, line: 'g_star', make: () => {
    const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 0.2 : 0.46; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
    const e = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 2 }); e.translate(0, 0, -0.06); return G(new Kit().add(e, '#ffd86a', 0, 0, 0).mesh(glowMat), new Kit().add(cyl(0.025, 0.025, 0.7, 8), '#ffe3a3', 0, -0.62, 0).mesh(), halo('#ffd76a', 3.2)); } },
  box: { at: [0, 3.1, 0.25], size: 1, line: 'g_box', tune: true, make: () => {
    const k = new Kit().add(box(0.62, 0.34, 0.46, 0.05), '#7b4fc4', 0, 0.17, 0).add(box(0.66, 0.05, 0.5, 0.02), '#ffd34d', 0, 0.35, 0).add(cyl(0.19, 0.21, 0.05, 24), '#ffe9f2', 0, 0.4, 0).add(cone(0.15, 0.24, 20), '#ff8fc0', 0, 0.56, 0).add(ball(0.06, 14), '#ffd9b8', 0, 0.72, 0).add(ball(0.05, 12), '#6b3f22', 0, 0.78, -0.01).add(cyl(0.02, 0.02, 0.2, 8), '#ffd34d', 0.38, 0.2, 0, { r: [0, 0, Math.PI / 2] }).add(ball(0.05, 10), '#e33b4e', 0.48, 0.28, 0);
    k.pair(cyl(0.014, 0.014, 0.2, 6), '#ffd9b8', 0.08, 0.76, 0, { r: [0, 0, -0.6] }); return G(k.mesh()); } },
  globe: { at: [0, 1.72, 3.05], size: 1, line: 'g_globe', make: () => {
    const k = new Kit().add(cyl(0.24, 0.3, 0.16, 26), '#8a4b2c', 0, 0.08).add(torus(0.25, 0.025, 8, 28), '#ffd34d', 0, 0.16, 0, { r: RX }).add(ball(0.24, 18), '#ffffff', 0, 0.2, 0, { s: [1, 0.35, 1] }).add(cone(0.12, 0.3, 14), '#2f8f5d', 0.06, 0.42, 0).add(cone(0.09, 0.2, 14), '#3aa76d', 0.06, 0.55, 0).add(box(0.13, 0.12, 0.12, 0.01), '#e33b4e', -0.12, 0.33, 0.05).add(cone(0.11, 0.1, 4), '#ffffff', -0.12, 0.44, 0.05, { r: [0, Math.PI / 4, 0] });
    const glass = new THREE.Mesh(new THREE.SphereGeometry(0.33, 28, 18), new THREE.MeshPhysicalMaterial({ color: '#dff1ff', transparent: true, opacity: 0.22, roughness: 0.02, envMapIntensity: 3, depthWrite: false })); glass.position.y = 0.43; glass.userData.noAO = true;
    const n = 60, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.27 * Math.sqrt((i * 0.618) % 1); p.set([Math.cos(a) * r, 0.22 + ((i * 0.37) % 1) * 0.4, Math.sin(a) * r], i * 3); }
    const flakes = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(p, 3)), new THREE.PointsMaterial({ color: '#fff', size: 0.035 })); const g = G(k.mesh(), flakes, glass); g.userData.spin = flakes; return g; } },
  birds: { at: [0, 4.3, -2.35], size: 1, line: 'g_birds', make: () => {
    const k = new Kit().add(box(0.5, 0.5, 0.4, 0.04), '#4ba3e3', 0, 0.3, 0).add(box(0.44, 0.05, 0.6, 0.02), '#fff6e3', 0.17, 0.62, 0, { r: [0, 0, -0.72] }).add(box(0.44, 0.05, 0.6, 0.02), '#fff6e3', -0.17, 0.62, 0, { r: [0, 0, 0.72] }).add(cyl(0.11, 0.11, 0.03, 20), '#2a2340', 0, 0.36, 0.2, { r: RX }).add(ball(0.13, 16), '#ffcf3d', 0, 0.36, 0.28, { s: [1, 0.95, 1.2] }).add(cone(0.05, 0.12, 8), '#ff8a3c', 0, 0.36, 0.48, { r: RX }).pair(ball(0.022, 8), '#1c1420', 0.07, 0.42, 0.37); return G(k.mesh()); } },
  balloons: { at: [0.62, 4.2, -2.2], size: 1, line: 'g_balloons', make: () => {
    const k = new Kit(), B = ['#ff5a6e', '#ffd34d', '#57c785', '#5aa6ff', '#c58bff']; B.forEach((c, i) => { const a = i * 1.257, x = Math.cos(a) * 0.38, z = Math.sin(a) * 0.38, y = 1.55 + (i % 2) * 0.34; k.add(ball(0.3, 20), c, x, y, z, { s: [0.92, 1.12, 0.92], pbr: [0.18, 0, 0.25] }).add(cone(0.05, 0.08, 8), c, x, y - 0.36, z); const l = Math.hypot(x, y - 0.4, z); k.add(cyl(0.008, 0.008, l, 5), '#fff6e3', x / 2, (y - 0.4) / 2, z / 2, { r: [Math.asin(z / l), 0, -Math.asin(x / l)] }); }); return G(k.mesh()); } },
  hat: { at: [0, 4.55, 2.02], size: 1, line: 'g_hat', make: () => {
    const k = new Kit().add(cone(0.42, 0.95, 28), '#e33b4e', 0, 0.45, 0, { r: [0.12, 0, 0.1] }).add(torus(0.4, 0.11, 12, 30), '#ffffff', 0, 0.02, 0, { r: RX, pbr: [1, 0, 0] }).add(ball(0.14, 16), '#ffffff', -0.09, 0.95, 0.05, { pbr: [1, 0, 0] }); return G(k.mesh()); } },
};
/** The next surprise: the bell first, then anything she does not have yet, then any of them again. */
export function nextGift(had) { if (!had.includes('bell')) return 'bell'; const left = Object.keys(GIFTS).filter(g => !had.includes(g)), from = left.length ? left : Object.keys(GIFTS); return from[Math.floor(Math.random() * from.length)]; }

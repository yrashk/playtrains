// Vancouver Island: giant cedars, a salmon river, a harbour with floating homes, a lighthouse, a trestle and a hill for northern lights.
import * as THREE from 'three';
import { Kit, box, ball, cyl, cone, torus, prism, glow, glowMat, fir, boughs, rand, smooth } from './kit.js';
import { segs, along, cutBy, nearBase, Path } from './track.js';
import { REGIONS } from './terrain.js';
import { paintGround, planted, scatter, broadTree, halt, posts, water, aimed } from './scenery.js';
import { V, slab, groundOf, lineDistance, pictureSign, garland, island, on, folk as person } from './land-kit.js';
import { whale, leap, paperCrane } from './voyages.js';
import { sign, bench } from './world.js';

const { vX, v0, v2, v3, v4, v5, vU, vC, vCa, vJ, vY } = segs, ring = Object.values(segs).filter(s => s.name[0] === 'v'), { v2a, v3a } = segs;
const WAY2 = [v2a, v2].filter(Boolean), WAY3 = [v3a, v3].filter(Boolean);
const AREA = { x0: -556, x1: -236, z0: 326, z1: 625 }, HILL = { x: -346, z: 420 }, BAY = { x: -306, z: 336 };
const low = along(ring, p => p.y < 2.9 && p.x > -457), up = along([vU].filter(Boolean), p => p.y > 11), line = [...low, ...up], cut = cutBy(ring.filter(s => s !== vX), 13);
const RIVER = [[-334, 520], [-352, 500], [-366, 482], [-371, 466], [-384, 450], [-404, 434], [-408, 414], [-401, 396], [-399, 381], [-401, 358], [-404, 338]], river = lineDistance(RIVER);
const hills = (x, z) => {
  let h = 1.6 + 0.9 * Math.sin(x * 0.07 + 1) * Math.cos(z * 0.08) + 0.35 * Math.sin(x * 0.2 + z * 0.17);
  h += 11.4 * Math.exp(-(((x - HILL.x) / 34) ** 2 + ((z - HILL.z) / 15) ** 2)) * smooth(-400, -385, x);
  h += smooth(536, 580, z) * smooth(-262, -300, x) * smooth(-446, -400, x) * smooth(620, 590, z) * (34 + 8 * Math.sin(x * 0.09) + 7 * Math.sin(z * 0.13 + x * 0.05));
  h += smooth(476, 500, z) * smooth(540, 516, z) * -0.6; // a hollow under the trestle
  const s = Math.max(smooth(-454, -462, x + 3 * Math.sin(z * 0.08)), smooth(-250, -240, x + 3 * Math.sin(z * 0.09)), smooth(357, 350, z + 1.5 * Math.sin(x * 0.12)), smooth(612, 620, z)); return h + (-3.2 - h) * s;
};
export const ground = (() => { const g = groundOf(line, hills, { cut, pads: [{ x: -290, z: 424, r: 9, y: 1.1 }] }); return (x, z) => { let y = g(x, z); if (z < 356 && x > -442) y = Math.min(y, -1 - (356 - z) * 0.3); const d = river(x, z), w = 3.4 + 0.8 * Math.sin(z * 0.2); return y - (y + 1.7) * smooth(w + 3.2, w - 1.4, d); }; })();
REGIONS.push({ x0: -562, x1: -236, z0: 326, z1: 625, floor(x, z) { let h = z < 350 || x < -468 ? 14 : Math.max(ground(x, z), 0) + 7; if (z > 350 && river(x, z) > 5 && z < 560) h = Math.max(h, 26); if (Math.hypot(x + 446, z - 350) < 12) h = Math.max(h, 24); if (Math.abs(z - 612) < 12) h = Math.max(h, 24); return h; } });

/** A cedar hundreds of years old: a fluted trunk like a tower, and long drooping branches. */
export function giant(v, { H = 25 + v * 3, from = 8, bark = '#9a5f42', greens = ['#3a7a50', '#2f6b4a', '#4a8450'] } = {}) {
  const g = new THREE.CylinderGeometry(0.35, 1.75, H, 26, 26), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), t = (y + H / 2) / H, w = 1 + (0.13 * Math.abs(Math.sin(a * 5 + v)) + 0.05 * Math.sin(a * 13 + y)) * (1 - t * 0.6) + 0.75 * Math.exp(-t * 16) * (0.6 + 0.4 * Math.sin(a * 5 + v)); p.setXYZ(i, x * w, y, z * w); } g.computeVertexNormals();
  const o = { tiers: 9, R: 4.3, H: H - from + 1, y0: from, seg: 16, frost: 0, green: greens[v] }; return new Kit().add(g, bark, 0, H / 2 - 0.3, 0, { pbr: [0.95, 0, 0.06] }).raw(fir({ ...o, R: 3.4 }).geo).raw(boughs({ ...o, per: 11, lobes: 3 })).geometry();
}
function* build(scene, tappable) {
  const k = new Kit(), w = new Kit(), moss = new THREE.Color('#5f9a4e'), fern = new THREE.Color('#3f7a48'), earth = new THREE.Color('#8a6a4c'), sand = new THREE.Color('#b9ab90'), rock = new THREE.Color('#8e918f'), snow = new THREE.Color('#f7faff'), near = (x, z) => nearBase(x, z, line).dist, rails = along(ring), free = (x, z) => nearBase(x, z, rails).dist;
  scene.add(yield* paintGround(-470, -236, 326, 625, 2, ground, (x, z, y, u, c) => { const n = 0.5 + 0.5 * Math.sin(x * 0.29 + Math.sin(z * 0.24) * 2) * Math.sin(z * 0.26); c.copy(moss).lerp(fern, n); c.lerp(earth, smooth(3.4, 1.8, near(x, z)) * 0.8 + smooth(7, 4.5, river(x, z)) * 0.4); c.lerp(sand, smooth(0.6, 0, y)); c.lerp(rock, smooth(0.8, 0.6, u) * 0.85); c.lerp(snow, smooth(24, 30, y + 3 * n)); }));
  const sea = water(620, 330); sea.position.set(-452, -0.6, 490); yield* sea.shoreline((x, z) => -0.6 - ground(x, z)); scene.add(sea);

  yield;
  // --- The quay: the ferry's side opens onto it
  const f = vX.frame(vX.nearest(-352, 358)), quay = halt({ ...f, side: f.side.clone().negate(), angle: f.angle + Math.PI }, 34, { top: '#b58a5a', top2: '#a5794c', edge: '#ffd34e', base: '#7a5a40', post: '#2f7a55', lamp: '#ffd98a' }); scene.add(quay);
  for (const x of [-366, -343]) k.add(slab(3, 0.1, 1.7), '#c98f5c', x, 2.2, 352.9); { const b = sign('Cedar Harbour', 4.4); b.position.set(-352, 5, 353.9); scene.add(b); k.add(cyl(0.08, 0.1, 3, 10), '#5b4038', -354, 3.7, 353.8).add(cyl(0.08, 0.1, 3, 10), '#5b4038', -350, 3.7, 353.8); }
  for (let i = 0; i < 9; i++) for (const z of [343, 353.4]) k.add(cyl(0.3, 0.34, 6, 10), '#6b4a34', -376 + i * 6, -0.6, z < 350 ? 341.6 : z, { pbr: [0.95, 0, 0] });

  yield;
  // --- Floating homes on rafts, each its own colour
  yield; const homes = [[-288, 346, '#e8573f'], [-279, 341, '#ffc23d'], [-296, 339, '#3f9ad0'], [-270, 349, '#4fa86a'], [-268, 337, '#e87aa8'], [-287, 332, '#8a6fc8']].map(([x, z, c], i) => { const q = new Kit(), l = new Kit(); for (let j = 0; j < 6; j++) q.add(cyl(0.32, 0.32, 7, 10), '#8a6448', -2.6 + j * 1.05, -0.05, 0, { r: [Math.PI / 2, 0, 0] }); q.add(slab(6.3, 0.12, 7), '#c39a68', 0, 0.3, 0).add(box(4.2, 2.6, 4.4, 0.06), c, 0, 1.65, -0.6); for (let j = 0; j < 9; j++) q.add(slab(4.26, 0.04, 4.46), '#fff6e3', 0, 0.62 + j * 0.27, -0.6); q.add(box(4.1, 2.5, 4.35, 0.04), c, 0, 1.65, -0.6).add(prism(5, 1.7, 5.4), ['#4a5a66', '#7a4436'][i % 2], 0, 2.9, -0.6).add(box(1, 1.9, 0.1, 0.04), '#fff6e3', -1, 1.35, 1.62).add(box(0.8, 1.7, 0.12, 0.04), '#2f5f7a', -1, 1.3, 1.65).add(cyl(0.16, 0.2, 1.4, 10), '#7a7f8a', 1.3, 4.1, -1); l.add(box(1.1, 0.9, 0.08, 0.03), '#ffd98a', 0.9, 1.75, 1.62); for (const s of [-1, 1]) l.add(box(0.08, 0.9, 1.1, 0.03), '#ffd98a', s * 2.1, 1.75, -0.6); for (let j = 0; j < 4; j++) q.add(ball(0.22, 8), ['#ff7a9a', '#ffd34d', '#ff9a4a', '#ffffff'][j], 0.45 + j * 0.3, 1.18, 1.75); q.add(slab(1.4, 0.24, 0.3), '#8a5636', 0.9, 1, 1.75); person(q, 1.9, 0.35, 2.6, ['#3f7de0', '#e33b4e', '#2fa36b'][i % 3], 0.5); const g = new THREE.Group(); g.add(q.mesh(), l.mesh(glowMat)); g.position.set(x, -0.55, z); g.rotation.y = 0.2 + i * 0.25; scene.add(g); return g; });
  for (const [ax, az, bx, bz] of [[-283, 356, -281, 336], [-290, 340, -270, 343]]) { const L = Math.hypot(bx - ax, bz - az), n = Math.round(L), r = Math.atan2(bx - ax, bz - az); for (let i = 0; i < n; i++) k.add(slab(1.7, 0.1, 0.85), i % 2 ? '#a5794c' : '#b58a5a', ax + (bx - ax) * (i + 0.5) / n, 0.05, az + (bz - az) * (i + 0.5) / n, { r: [0, r, 0] }); }

  yield;
  // --- The lighthouse on its rock
  const LH = V(-446, 0, 349); k.add(ball(7, 18), '#8e918f', LH.x, -1.5, LH.z, { s: [1.2, 0.55, 1], pbr: [0.95, 0, 0] }).add(ball(4, 14), '#7f8583', LH.x + 6, -1, LH.z + 3, { s: [1.2, 0.5, 1], pbr: [0.95, 0, 0] }); for (let i = 0; i < 8; i++) { const r = 2.1 - i * 0.13; k.add(cyl(r - 0.13, r, 1.7, 32), i % 2 ? '#e33b4e' : '#fbfaf5', LH.x, 3 + i * 1.7, LH.z, { pbr: [0.4, 0, 0.1] }); } k.add(cyl(1.75, 1.5, 0.3, 32), '#33384f', LH.x, 16, LH.z).add(torus(1.7, 0.05, 6, 32), '#fbfaf5', LH.x, 16.9, LH.z, { r: [Math.PI / 2, 0, 0] }).add(cone(1.3, 1.3, 24), '#e33b4e', LH.x, 19, LH.z).add(ball(0.2, 10), '#ffd34e', LH.x, 19.75, LH.z); for (let i = 0; i < 12; i++) k.add(cyl(0.04, 0.04, 0.9, 6), '#fbfaf5', LH.x + Math.cos(i * 0.524) * 1.7, 16.5, LH.z + Math.sin(i * 0.524) * 1.7); w.add(cyl(0.85, 0.85, 1.9, 24), '#fff0b8', LH.x, 17.3, LH.z);
  const lampBeam = new THREE.Group(); for (const s of [1, -1]) { const g = new THREE.CylinderGeometry(0.4, 4.2, 40, 24, 1, true); g.translate(0, -20, 0); g.rotateX(-s * Math.PI / 2); lampBeam.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#fff2c0', transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }))); } lampBeam.children.forEach(m => { m.userData.noAO = true; m.raycast = () => {}; }); lampBeam.position.set(LH.x, 17.3, LH.z); scene.add(lampBeam);
  k.add(box(4, 2.4, 3.2, 0.05), '#fbfaf5', LH.x + 5.6, 2.2, LH.z + 2.6).add(prism(4.6, 1.5, 3.8), '#c8412f', LH.x + 5.6, 3.4, LH.z + 2.6); w.add(box(0.8, 0.8, 0.06, 0.02), '#ffd98a', LH.x + 6.5, 2.4, LH.z + 4.22);

  yield;
  // --- The forest
  const open = (x, z) => ground(x, z) > 0.5 && river(x, z) > 7 && Math.hypot(x + 290, z - 424) > 10 && !(z < 372 && x > -385), G = [];
  for (const [x, z] of scatter(74, -452, -250, 368, 560, 9, (x, z) => open(x, z) && free(x, z) > 7.5 && free(x, z) < 34 && !(Math.abs(z - 420) < 16 && x > -384 && x < -312))) G.push([x, ground(x, z) - 0.4, z, rand(0.8, 1.12), rand(6.28)]); for (let v = 0; v < 3; v++) planted(scene, giant(v), G.filter((_, i) => i % 3 === v), { tile: 60 });
  const plant = (n, gap, keep, lo, hi, z1 = 612) => scatter(n, -458, -242, 360, z1, gap, (x, z) => open(x, z) && free(x, z) > keep && ground(x, z) < 27 && !G.some(g => Math.hypot(g[0] - x, g[2] - z) < 3.4)).map(([x, z]) => [x, ground(x, z) - 0.15, z, rand(lo, hi), rand(6.3)]);
  yield; for (const [c, n] of [['#2f7050', 260], ['#3f8456', 200]]) { yield; planted(scene, new Kit().raw(fir({ tiers: 6, R: 1.9, H: 7, y0: 0.8, seg: 14, frost: 0, green: c }).geo).add(cyl(0.16, 0.24, 1.6, 8), '#7a5038', 0, 0.6, 0).geometry(), plant(n, 4.2, 5, 0.7, 1.5), { tile: 60 }); }
  planted(scene, broadTree({ H: 3.6, R: 1.8, leaf: '#d9562f', hi: '#ffb03a', trunk: '#7a5038' }), plant(54, 6, 5.5, 0.7, 1.2, 540)); // maples
  yield; { const q = new Kit(); for (let i = 0; i < 9; i++) { const a = i * 0.7; q.add(cone(0.13, 1.25, 4), i % 2 ? '#5fae4a' : '#4a9445', Math.cos(a) * 0.42, 0.36, Math.sin(a) * 0.42, { r: [Math.sin(a) * 1.05, 0, -Math.cos(a) * 1.05], s: [1, 1, 0.3] }); } planted(scene, q.geometry(), plant(420, 1.8, 2.8, 0.7, 1.4, 545), { shadow: false }); const m = new Kit().add(cyl(0.06, 0.08, 0.35, 8), '#fff6e3', 0, 0.17).add(ball(0.24, 10, 6), '#e33b4e', 0, 0.34, 0, { s: [1, 0.6, 1] }); for (let i = 0; i < 5; i++) m.add(ball(0.04, 6), '#ffffff', Math.cos(i * 1.3) * 0.15, 0.45, Math.sin(i * 1.3) * 0.15); planted(scene, m.geometry(), plant(80, 4, 3, 0.8, 1.6, 540), { shadow: false }); }

  yield;
  // --- Bridges over the river, and the high trestle
  yield; const floor = (x, z) => ground(x, z); for (const s of ring) { const spans = []; for (let d = 0; d < s.length; d += 1) { const p = s.at(d, V()); if (p.y - ground(p.x, p.z) > 1.1) { const l = spans.at(-1); l && d - l[1] < 1.6 ? (l[1] = d) : spans.push([d, d]); } } for (const [a, b] of spans) if (b - a > 2) scene.add(posts(s, Math.max(0, a - 0.5), Math.min(s.length, b + 1), floor, { color: '#8a5f42', cap: '#6b4630', gap: 3.2, thick: 0.2, arches: true }).mesh()); }
  for (const s of [...WAY3, vCa, vC, vJ]) for (let d = 4; d < s.length - 4; d += 3.2) { const q = s.frame(d), y = ground(q.pos.x, q.pos.z), h = q.pos.y - y; if (h < 3 || (s === vJ && (q.pos.x < -448 || y < -0.5))) continue; for (let i = 0; i < Math.floor(h / 2.4); i++) k.add(slab(2.9, 0.16, 0.16), '#7a5038', q.pos.x, y + 0.8 + i * 2.4, q.pos.z, { r: [0, q.angle, 0] }); for (const o of [-1, 1]) k.add(slab(0.15, h, 0.15), '#a5744e', q.pos.x + q.side.x * o * 1.5, y + h / 2 - 0.3, q.pos.z + q.side.z * o * 1.5, { r: [0, q.angle, o * 0.16] }); }

  yield;
  // --- Salmon climbing the river
  const falls = [[-371, 466], [-384, 450], [-399, 386]], fish = new Kit().add(ball(0.42, 14), '#e8503a', 0, 0, 0, { s: [0.42, 0.62, 1.5], pbr: [0.3, 0.1, 0.2] }).add(ball(0.24, 12), '#4f7a4a', 0, 0, 0.55, { s: [0.62, 0.85, 1] }).add(cone(0.3, 0.45, 4), '#c8412f', 0, 0, -0.75, { r: [Math.PI / 2, 0, 0], s: [0.25, 1, 1] }).pair(ball(0.05, 6), '#1d1426', 0.13, 0.08, 0.66).geometry(), school = new THREE.InstancedMesh(fish, k.mesh ? new Kit().add(ball(0.1), '#fff').mesh().material : undefined, 18), fo = new THREE.Object3D(); school.frustumCulled = false; school.castShadow = true; scene.add(school);
  for (const [x, z] of falls) for (let i = 0; i < 9; i++) k.add(ball(rand(0.4, 1), 9), i % 2 ? '#8e918f' : '#a3a6a2', x + rand(-5, 5), -0.7, z + rand(-3, 3), { s: [1.2, 0.6, 1], pbr: [0.9, 0, 0.05] });

  yield;
  // --- A slice of an old cedar: every ring is one year
  const way = on(WAY2, -338, 462), stump = way.pos.clone().addScaledVector(way.side, 5.6); pictureSign(scene, stump.x, ground(stump.x, stump.z), stump.z, way.angle + Math.PI - 0.4, (t, W, H) => { t.fillStyle = '#5f9a4e'; t.fillRect(0, 0, W, H); t.fillStyle = '#7a4a30'; t.beginPath(); t.arc(W / 2, H / 2, W * 0.48, 0, 7); t.fill(); for (let i = 0; i < 9; i++) { t.fillStyle = i % 2 ? '#c98f5c' : '#f0cf9a'; t.beginPath(); for (let a = 0; a <= 60; a++) { const q = a / 60 * 6.283, r = W * (0.44 - i * 0.047) * (1 + 0.025 * Math.sin(q * 3 + 1) + 0.015 * Math.sin(q * 7)); t.lineTo(W / 2 + Math.cos(q) * r, H / 2 + Math.sin(q) * r); } t.fill(); } t.fillStyle = '#e33b4e'; t.beginPath(); t.arc(W / 2, H / 2, 9, 0, 7); t.fill(); }, { w: 3.6, h: 3.6, frame: '#7a4a30' });

  yield;
  // --- The village by the station: log cabins and a carved welcome of plain boards
  for (const [x, z, r] of [[-288, 416, 0.9], [-293, 429, 1.6], [-284, 434, 2]]) { const q = new Kit(), l = new Kit(); for (let i = 0; i < 9; i++) { for (const s of [-1, 1]) q.add(cyl(0.2, 0.2, 5.4, 10), i % 2 ? '#a5683f' : '#94593a', 0, 0.3 + i * 0.34, s * 1.9, { r: [0, 0, Math.PI / 2] }).add(cyl(0.2, 0.2, 4.6, 10), i % 2 ? '#94593a' : '#a5683f', s * 2.3, 0.46 + i * 0.34, 0, { r: [Math.PI / 2, 0, 0] }); } q.add(prism(6.2, 2, 5.2), '#2f6b4f', 0, 3.4, 0).add(box(1.1, 2, 0.2, 0.05), '#5b3a26', -0.8, 1.2, 2.1).add(box(0.9, 3, 0.9, 0.1), '#8e918f', 1.6, 4.4, -0.6); l.add(box(1.1, 0.9, 0.1, 0.03), '#ffd98a', 1.1, 1.8, 2.12); for (const s of [-1, 1]) q.add(slab(0.1, 1.1, 0.14), '#fff6e3', 1.1 + s * 0.6, 1.8, 2.15); k.raw(q.geometry().rotateY(r).translate(x, ground(x, z) - 0.1, z)); w.raw(l.geometry().rotateY(r).translate(x, ground(x, z) - 0.1, z)); }
  garland(k, w, V(-292, 5, 414), V(-282, 5, 436), 12, 0.8, (p, i) => w.add(ball(0.16, 8), ['#ffd98a', '#9fe0c0', '#ffb95a'][i % 3], p.x, p.y, p.z)); [[-280, 419, '#e07a2c'], [-282, 427, '#2f7ae5']].forEach(([x, z, c], i) => person(k, x, ground(x, z), z, c, 1.4 + i));

  yield;
  // --- The lookout hill: a wide deck, telescopes, and the way into the sky
  if (vU) { const q = vU.frame(vU.nearest(-346, 420)); scene.add(halt(q, 36, { top: '#b58a5a', top2: '#a5794c', post: '#2f7a55', lamp: '#9fe0c0', base: '#7a5a40' })); for (const x of [-360, -346, -334]) { const y = 12.6; k.add(cyl(0.05, 0.3, 1.2, 8), '#33384f', x, y + 0.5, 416.6).add(cyl(0.16, 0.24, 1.3, 16), '#ffd34e', x, y + 1.35, 416.4, { r: [-1, 0, 0] }); } }

  yield;
  // --- Platforms and friends
  const look = { top: '#b58a5a', top2: '#a5794c', edge: '#ffd34e', base: '#7a5a40', post: '#2f7a55', lamp: '#ffd98a' };
  const stops = [['blackbear', WAY2, -388, 465], ['raccoon', WAY2, -318, 460], ['eagle', WAY3, -350, 532], ['orca', WAY3, -277, 480], ['otter', [v5], -414, 382]].map(([name, list, x, z]) => { const q = on(list, x, z); scene.add(halt(q, 7, look)); return { name, seg: q.seg, s: q.s, pos: q.pos.clone().addScaledVector(q.side, 3).setY(q.pos.y + 0.62), angle: q.angle - Math.PI / 2 }; });
  { const p = stops[2].pos, n = new Kit(); for (const [x, z] of [[-343, 527]]) for (let i = 0; i < 26; i++) { const a = i * 0.9; n.add(cyl(0.06, 0.06, 2.2, 5), i % 2 ? '#8a6448' : '#a5794c', x + Math.cos(a) * 1.1, p.y + 0.3 + (i % 4) * 0.13, z + Math.sin(a) * 1.1, { r: [Math.PI / 2, 0, a + 0.3] }); } n.add(cyl(0.3, 0.6, p.y, 12), '#9a5f42', -343, p.y / 2 - 0.2, 527).add(ball(0.35, 12), '#fbfaf5', -343.3, p.y + 0.8, 527, { s: [0.8, 1.05, 0.8] }).add(ball(0.35, 12), '#fbfaf5', -342.6, p.y + 0.8, 526.8, { s: [0.8, 1.05, 0.8] }); k.raw(n.geometry()); }
  const ss = v4.nearest(-270, 420), sf = v4.frame(ss), station = { seg: v4, s: ss, pos: sf.pos.clone() };
  scene.add(halt(sf, 15, { ...look, roof: (a, b, len) => { for (const z of [-6, -2, 2, 6]) a.add(cyl(0.14, 0.17, 3, 10), '#94593a', 1, 2.1, z).add(cyl(0.1, 0.1, 2.6, 8), '#94593a', 0.2, 3.2, z, { r: [0, 0, 1.1] }); for (let i = 0; i < 16; i++) a.add(slab(3.9, 0.12, 0.98), i % 2 ? '#2f6b4f' : '#38795a', 0.1, 3.7, -len / 2 + 0.5 + i * 0.94, { r: [0, 0, -0.16] }); for (let i = 0; i <= 24; i++) b.add(ball(0.09, 6), ['#ffd98a', '#9fe0c0', '#ffb95a'][i % 3], -1.6, 3.85 - Math.abs(Math.sin(i / 24 * 12.566)) * 0.3, -len / 2 + i * len / 24); } })); { const b = sign('Cedar Village', 3.2); b.position.copy(sf.pos).addScaledVector(sf.side, 1.9).setY(4.6); b.rotation.y = sf.angle - Math.PI / 2; scene.add(b); }

  yield;
  // --- Otters floating on their backs, hand in hand, wrapped in kelp
  const otters = [[-424, 340], [-416, 344], [-392, 337]].map(([x, z], i) => { const q = new Kit(); for (const s of [-0.62, 0.62]) { q.add(ball(0.5, 18), '#7a5038', s, 0, 0, { s: [0.9, 0.62, 1.9] }).add(ball(0.4, 16), '#b98a63', s, 0.12, -0.05, { s: [0.8, 0.6, 1.7] }).add(ball(0.4, 18), '#c9a27c', s, 0.2, 1).add(ball(0.17, 12), '#fff0dd', s, 0.42, 1.28).add(ball(0.07, 8), '#1d1426', s, 0.5, 1.42); for (const e of [-1, 1]) q.add(ball(0.06, 8), '#1d1426', s + e * 0.16, 0.52, 1.18).add(ball(0.1, 8), '#7a5038', s + e * 0.34, 0.26, 1.05).add(ball(0.15, 10), '#5b3a28', s + e * 0.2, 0.28, -0.95, { s: [0.8, 0.5, 1.5] }); } q.add(cyl(0.09, 0.09, 0.8, 8), '#7a5038', 0, 0.3, 0.35, { r: [0, 0, Math.PI / 2] }); for (let j = 0; j < 9; j++) q.add(ball(0.5, 8), j % 2 ? '#7a8a3a' : '#96a64a', Math.cos(j * 1.4) * (1.7 + j * 0.12), -0.12, Math.sin(j * 1.4) * (1.9 + j * 0.1), { s: [1.4, 0.1, 0.35], r: [0, j, 0] }); const m = q.mesh(); m.position.set(x, -0.5, z); m.rotation.y = i * 1.3; scene.add(m); return m; });
  yield;
  // --- Orcas: a family that lives together all its life
  yield; const family = [[10, 0], [8, 1], [9, 2], [5, 3], [7, 4]].map(([L, i]) => { const m = whale('#1f2536', '#f7f9ff', L), e = new Kit().pair(ball(L * 0.045, 12), '#ffffff', L * 0.125, L * 0.05, L * 0.3, { s: [0.5, 0.7, 1.6] }).add(cone(L * 0.06, L * 0.2, 10), '#1f2536', 0, L * 0.2, -L * 0.04, { r: [-0.35, 0, 0], s: [0.3, 1, 1] }).mesh(); m.add(e); scene.add(m); m.visible = false; return { m, i, L }; });
  yield;
  // --- Crane Pier: a bridge out into the ocean, to the place where the paper cranes land
  { const far = vJ.nearest(-450, 606), near_ = (() => { for (let d = far; d < vJ.length; d++) { const p = vJ.frame(d).pos; if (p.x > -460 && p.z < 500 && ground(p.x, p.z) > p.y - 1.4) return d; } return vJ.length - 2; })(); scene.add(posts(vJ, far, near_, ground, { color: '#8a5a3c', cap: '#6f4630', gap: 6, thick: 0.42, arches: true }).mesh(), posts(vY, 0.5, vY.length - 0.5, ground, { color: '#8a5a3c', cap: '#6f4630', gap: 6, thick: 0.42, arches: true }).mesh()); for (let d = far; d < near_; d += 3) { const f = vJ.frame(d), g = vJ.frame(d + 3); if (f.pos.z > 602 && f.pos.x < -472 && f.pos.x > -528) continue; for (const o of [-1.8, 1.8]) { const A = f.pos.clone().addScaledVector(f.side, o), B = g.pos.clone().addScaledVector(g.side, o); k.add(slab(0.14, 1, 0.14), '#a5744e', A.x, A.y + 0.3, A.z).add(slab(0.11, 0.12, A.distanceTo(B) + 0.05), '#c98f5c', (A.x + B.x) / 2, (A.y + B.y) / 2 + 0.8, (A.z + B.z) / 2, { r: aimed(A, B) }); } }
    const COL = ['#ff7eb6', '#ffd34e', '#5cb8ff', '#7fd88a', '#ffffff', '#c79cff', '#ff8a5a']; island(scene, vJ.frame(vJ.nearest(-518, 606)), vY.frame(vY.nearest(-507, 615)), { name: 'Crane Pier', len: 50, top: '#b58a5a', top2: '#a5794c', edge: '#ffd98a', base: '#6f4630', roofed: (a, b, W, L) => { for (let i = 0; i < 6; i++) { const z = -L / 2 + 5 + i * 8; for (const x of [-W * 0.32, W * 0.32]) a.add(cyl(0.13, 0.16, 3.2, 10), '#8a5636', x, 2.2, z); a.add(slab(W * 0.75, 0.16, 0.2), '#8a5636', 0, 3.8, z); for (let j = 0; j < 3; j++) for (let q = 0; q < 3; q++) a.raw(paperCrane(COL[(i * 3 + j * 2 + q) % 7]).scale(0.36, 0.36, 0.36).rotateY(i + j * 2 + q).translate((j - 1) * 1.1, 3.4 - q * 0.42, z)); } a.add(prism(W * 0.55, 0.7, L - 6), '#1f5540', 0, 3.9, 0); for (let i = 0; i <= 30; i++) for (const s of [-1, 1]) b.add(ball(0.09, 6), i % 2 ? '#ffd98a' : '#ffb3d1', s * W * 0.32, 3.7, -L / 2 + 5 + i * 1.33); } }); }

  yield; scene.add(k.mesh(), w.mesh(glowMat)); void tappable; void bench; void glow;
  return {
    stops, station, party: 0,
    update(t, dt, path, spark) {
      sea.material.uniforms.t.value = t; lampBeam.rotation.y = t * 0.55; homes.forEach((h, i) => { h.position.y = -0.55 + Math.sin(t * 0.9 + i) * 0.05; h.rotation.z = Math.sin(t * 0.7 + i) * 0.012; }); otters.forEach((o, i) => { o.position.y = -0.5 + Math.sin(t * 1.1 + i) * 0.06; o.rotation.z = Math.sin(t * 0.8 + i) * 0.05; });
      for (let i = 0; i < 18; i++) { const [x, z] = falls[i % 3], a = RIVER.findIndex(q => Math.hypot(q[0] - x, q[1] - z) < 8), r = a > 0 ? Math.atan2(RIVER[a - 1][0] - RIVER[a][0], RIVER[a - 1][1] - RIVER[a][1]) : 0, p = ((t * 0.42 + i * 0.37) % 2.2) / 0.9; if (p > 1) fo.position.set(0, -50, 0); else { fo.position.set(x + Math.sin(r) * (p - 0.5) * 3.4 + Math.cos(r) * ((i % 5) - 2) * 0.9, -1.1 + Math.sin(p * Math.PI) * 2.5, z + Math.cos(r) * (p - 0.5) * 3.4 - Math.sin(r) * ((i % 5) - 2) * 0.9); fo.rotation.set(-Math.cos(p * Math.PI) * 0.9, r, 0, 'YXZ'); } fo.updateMatrix(); school.setMatrixAt(i, fo.matrix); } school.instanceMatrix.needsUpdate = true;
      if (this.party > 0) this.party += dt; const on = this.party > 0; family.forEach(({ m, i, L }) => { const T = on ? 3.6 : 15, q = ((t + i * (on ? 0.72 : 0.7)) % T) / 2.2, a = i * 1.25 + Math.floor((t + i) / T) * 0.9, was = m.visible; if (leap(m, BAY.x + Math.cos(a) * 9, BAY.z - 4 + Math.sin(a) * 5, a * 0.5 + 1.2, q, L * 1.3, L * 0.45) !== was) spark(V(m.position.x, 0, m.position.z), 40, ['#ffffff', '#bfe6f5'], 6, 1.2, 7); });
    },
    lights() { return this.party > 0 ? 1 : 0; },
  };
}
const sw = vX.nearest(-364, 358);
export const canada = {
  title: ['Cedar', 'the forest train from Vancouver Island'], who: 'cedar', names: ['blackbear', 'otter', 'orca', 'raccoon', 'eagle'], rails: 'v', gravel: '#96908a', area: AREA, map: '-562 322 336 312', icon: '🐋', goal: 'To Cedar Village!', beam: V(BAY.x, 0, BAY.z), view: Math.PI, look: 4,
  light: { sky: '#cfe4ee', low: '#8fa884', hemi: 1.35, sun: '#ffeccb', power: 2.6, fog: '#c3d8da', near: 45, far: 270 }, sky: [[0.93, 0.93, 0.9], [0.74, 0.87, 0.91], [0.42, 0.66, 0.82], [0.2, 0.44, 0.7]],
  swaps: [{ from: 'thai', seg: segs.K7, s: segs.K7.nearest(-343, 90), to: 'canada', voyage: 'ferry' }, { seg: vX, s: sw, to: 'thai', voyage: 'ferry', yaw: -0.7 }],
  shots: [['v2', [-396, 9, 474], [-370, 1, 464]], ['v3', [-376, 17, 556], [-350, 8, 530]], ['v2a', [-446, 9, 436], [-430, 1, 450]], ['v3a', [-420, 13, 480], [-440, 3, 474]], ['v5', [-300, 10, 398], [-330, 1, 378]], ['vX', [-318, 14, 378], [-346, 2, 350]], ['vU', [-318, 24, 438], [-350, 12, 418]], ['vC', [-262, 22, 540], [-246, 5, 520]], ['vCa', [-372, 17, 552], [-402, 7, 556]], ['vJ', [-500, 18, 578], [-520, 6, 606]]],
  cues: [['first', 'v0', 4, 0, 10, 1], ['salmon', on(WAY2, -376, 466).seg.name, on(WAY2, -376, 466).s, -16, -4], ['rings', on(WAY2, -338, 462).seg.name, on(WAY2, -338, 462).s, -16, -4], ['trestle', on(WAY3, -430, 502).seg.name, on(WAY3, -430, 502).s, -4, 10], ['light', 'v5', v5.nearest(-395, 381), -10, 4], ['homes', 'v5', v5.nearest(-300, 382), -8, 4]],
  start: () => new Path(vX, sw), build,
};

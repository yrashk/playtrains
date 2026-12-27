// China: a station above the clouds, a bamboo wood, tea hills, a lantern town, a lake among stone peaks and the Great Wall.
import * as THREE from 'three';
import { Kit, box, ball, cyl, cone, torus, glow, glowMat, solidMat, rand, smooth } from './kit.js';
import { segs, along, cutBy, nearBase, Path } from './track.js';
import { REGIONS } from './terrain.js';
import { person } from './thai.js';
import { paintGround, planted, scatter, broadTree, tower, halt, posts, water, leafMat, aimed } from './scenery.js';
import { V, slab, groundOf, lineDistance, hallRoof, lantern, island, cloudSea, pictureSign, garland, risers } from './land-kit.js';

const { cX, c0, c2, c3a, c3, c4, c5, cJ, K6 } = segs, WALLS = [c3a, c3], GOLD = '#ffd34e', RED = '#d92b2b', gold = { pbr: [0.25, 0.85, 0.1] };
const AREA = { x0: -495, x1: -200, z0: -545, z1: -262 }, TOWN = { x: -376, z: -402, r: 17, y: 0.9 }, TEA = { x: -330, z: -480 }, LAKE = { x: -322, z: -388 }, GROVE = { x: -318, z: -441 };
const line = along([cX, c0, c2, c3a, c3, c4, c5], p => p.y < 17 && (p.z < -345 || p.y < 2)).concat(along([cJ], p => p.x > -466)), cut = cutBy([cX], 34), far = cutBy([c3a, c3, cJ], 40);
const lake = (x, z) => smooth(1, 0.72, Math.hypot((x - LAKE.x) / 33, (z - LAKE.z) / (19 + 3 * Math.sin(x * 0.2)))) * smooth(4, 8, nearBase(x, z, line).dist);
const hills = (x, z) => {
  let h = 1.2 + 0.8 * Math.sin(x * 0.08) * Math.cos(z * 0.09) + 0.3 * Math.sin(x * 0.23 + z * 0.19);
  h += smooth(-470, -500, z) * (13 + 3 * Math.sin(x * 0.07) + 2 * Math.sin(x * 0.17 + z * 0.1)) + smooth(-246, -222, x) * 14 + smooth(-425, -455, x) * 12;
  const t = Math.hypot((x - TEA.x) / 1.7, z - TEA.z), dome = 13 * smooth(23, 2, t); if (dome > 0.4) { const n = dome / 1.55, f = Math.floor(n); h = Math.max(h, (f + smooth(0.62, 1, n - f)) * 1.55); } // tea terraces, cut like steps
  h -= (h + 2.4) * lake(x, z); return h + (-3.6 - h) * Math.max(smooth(-457, -467, x + 2 * Math.sin(z * 0.09)), smooth(-538, -545, z)); // the sea in the west and north
};
export const ground = (() => { const g = groundOf(line, hills, { pads: [TOWN], cut }); return (x, z) => Math.min(g(x, z), z < -470 ? far(x, z) + 0.6 : 1e9); })();
const PEAKS = [[-398, -292, 9, 78], [-366, -278, 10, 70], [-322, -268, 11, 88], [-284, -284, 9, 64], [-452, -268, 12, 86], [-222, -262, 12, 74], [-214, -318, 11, 60], [-402, -232, 10, 82], [-408, -196, 11, 74], [-346, -196, 9, 58], [-318, -176, 11, 66], [-296, -196, 8, 56], [-238, -206, 11, 78], [-242, -160, 9, 60], [-338, -250, 8, 57], [-300, -252, 9, 58], [-398, -150, 10, 58], [-330, -148, 9, 50], [-444, -330, 9, 52], [-296, -390, 4.6, 19], [-344, -394, 4, 16], [-331, -376, 5, 23], [-305, -372, 3.6, 14], [-352, -379, 3.4, 13]];
const safe = PEAKS.filter(([x, z, r]) => [cX, K6].every(s => s.pts.every(p => Math.hypot(p.x - x, p.z - z) > r + 4.5)));
REGIONS.push({ x0: AREA.x0, x1: AREA.x1, z0: AREA.z0, z1: -142, floor(x, z) { let h = z < -250 ? ground(x, z) + 7 : 8; for (const [a, b, r, top] of safe) if (Math.hypot(x - a, z - b) < r + 6) h = Math.max(h, top * 1.1 + 5); if (Math.abs(z + 230) < 13 && x > -362 && x < -280) h = Math.max(h, 74); if (Math.hypot(x - TOWN.x, z - TOWN.z) < 20) h = Math.max(h, 26); if (Math.abs(z + 495) < 14) h = Math.max(h, 30); return h; } });
const sa = K6.nearest(-306, -225), sb = cX.nearest(-306, -234);

function* build(scene, tappable) {
  const k = new Kit(), w = new Kit(), jade = new THREE.Color('#7fae5a'), deep = new THREE.Color('#4f8a4a'), path = new THREE.Color('#c9b28c'), rock = new THREE.Color('#9c9a94'), silt = new THREE.Color('#6fa59a'), tea = new THREE.Color('#a9c26a');
  scene.add(yield* paintGround(-470, -200, -545, -262, 2, ground, (x, z, y, up, c) => { const n = 0.5 + 0.5 * Math.sin(x * 0.27 + Math.sin(z * 0.21) * 2) * Math.sin(z * 0.24); c.copy(jade).lerp(deep, n); if (Math.hypot((x - TEA.x) / 1.7, z - TEA.z) < 23) c.lerp(tea, 0.6); c.lerp(path, smooth(3.6, 1.8, nearBase(x, z, line).dist) * 0.85 + smooth(TOWN.r + 1, TOWN.r - 4, Math.hypot(x - TOWN.x, z - TOWN.z)) * 0.8); c.lerp(rock, smooth(0.8, 0.62, up) * 0.7); if (y < -0.5) c.lerp(silt, 0.8); }));
  const pond = water(92, 60, { deep: '#2f8f86', shallow: '#8fd8c2' }); pond.position.set(LAKE.x, -0.25, LAKE.z); yield* pond.shoreline((x, z) => -0.25 - ground(x, z)); scene.add(pond);
  const sea = water(240, 420, { deep: '#1f6fae', shallow: '#7fd4dc' }); sea.position.set(-572, -0.75, -440); yield* sea.shoreline((x, z) => -0.75 - ground(x, z)); scene.add(sea);
  const north = water(330, 110, { deep: '#1f6fae', shallow: '#7fd4dc' }); north.position.set(-287, -0.75, -597); yield* north.shoreline((x, z) => -0.75 - ground(x, z)); scene.add(north);
  { const e = cJ.nearest(-470, -419); let a = 0; while (cJ.frame(a).pos.y - ground(cJ.frame(a).pos.x, cJ.frame(a).pos.z) < 1.3 && a < e) a++; scene.add(posts(cJ, a, e + 12, ground, { color: '#c9c2b4', cap: '#a89f8e', gap: 7, thick: 0.4, arches: true }).mesh()); }

  yield;
  // --- The bridge in the sky, the peaks and the sea of clouds
  const floor = (x, z) => (z > -262 ? (z > -140 ? 6 : 0) : ground(x, z));
  scene.add(posts(cX, 50, cX.length - 22, floor, { color: '#c9c2b4', cap: '#a89f8e', gap: 16, thick: 0.55, arches: true }).mesh(), posts(K6, 30, K6.length - 30, floor, { color: '#c9c2b4', cap: '#a89f8e', gap: 16, thick: 0.55, arches: true }).mesh());
  for (const s of [cX, K6]) { const a = s === cX ? 50 : 40, z = s === cX ? 30 : 40; /* the rails leave the ground here, well after the switch */ for (let d = a; d < s.length - z; d += 6) { const f = s.frame(d); if (Math.abs(f.pos.z + 229.5) < 7 && f.pos.x > -346 && f.pos.x < -290) continue; for (const q of [-1.75, 1.75]) k.add(slab(0.12, 1, 0.12), RED, f.pos.x + f.side.x * q, f.pos.y + 0.35, f.pos.z + f.side.z * q); if (Math.round(d / 6) % 3 === 0) w.add(ball(0.17, 8), '#ff6a3c', f.pos.x + f.side.x * 1.75, f.pos.y + 1, f.pos.z + f.side.z * 1.75); }
    for (let d = a; d < s.length - z - 3; d += 3) { const f = s.frame(d), g = s.frame(d + 3), L = f.pos.distanceTo(g.pos); if (Math.abs(f.pos.z + 229.5) < 7 && f.pos.x > -347 && f.pos.x < -290) continue; for (const q of [-1.75, 1.75]) k.add(slab(0.09, 0.09, L + 0.05), RED, (f.pos.x + g.pos.x + (f.side.x + g.side.x) * q) / 2, (f.pos.y + g.pos.y) / 2 + 0.85, (f.pos.z + g.pos.z + (f.side.z + g.side.z) * q) / 2, { r: aimed(f.pos, g.pos) }); } }
  const P = safe.map(([x, z, r, h], i) => { const y = z > -262 ? -2 : Math.min(ground(x, z), 0) - 2; return [x, y, z, [r / 8, h / 30, r / 8], i * 1.7]; }); for (let v = 0; v < 3; v++) planted(scene, tower(8, 30, { wob: v * 2.3, rock: '#a9a79f', green: '#5d9a55', green2: '#3b7a50' }), P.filter((_, i) => i % 3 === v), { tile: 400 });
  { const pine = broadTree({ H: 2.6, R: 1.5, leaf: '#2f6f4f', hi: '#6fae6a', flat: 0.4, puffs: 5 }); planted(scene, pine, safe.filter(q => q[2] > 7).flatMap(([x, z, r, h]) => { const y = (z > -262 ? -2 : -2) + h + r * 0.3; return [0, 1, 2].map(i => [x + Math.cos(i * 2.2) * r * 0.32, y - 0.6, z + Math.sin(i * 2.2) * r * 0.32, rand(0.9, 1.5), rand(6)]); }), { tile: 400 }); }
  const sky = [cX, K6], clear = (x, z) => sky.every(s => { for (let i = 0; i < s.pts.length; i += 6) { const p = s.pts[i]; if (p.y > 26 && p.y < 47 && Math.hypot(p.x - x, p.z - z) < 13) return false; } return true; });
  cloudSea(scene, -468, -204, -318, -168, 35, clear, { n: 230 });

  yield;
  // --- The station above the clouds
  const fa = K6.frame(sa), fb = cX.frame(sb);
  yield; island(scene, fa, fb, { name: 'Cloud Station', len: 36, top: '#e3dccb', top2: '#cfc6b2', roofed: (a, b, W, L) => {
    for (const [z, d] of [[-L / 2 + 8, 12]]) { for (const x of [-2, 2]) for (const q of [-5, 0, 5]) a.add(cyl(0.16, 0.18, 3.4, 14), RED, x, 2.3, z + q).add(box(0.5, 0.2, 0.5, 0.05), GOLD, x, 3.95, z + q); hallRoof(a, 0, 4.1, z, W + 1.6, d + 2, 2.1, '#2f7d6b', { lift: 1 }); hallRoof(a, 0, 6, z, W * 0.6, d * 0.55, 1.5, '#2f7d6b', { lift: 0.8 }); for (const x of [-2, 2]) for (const q of [-2.5, 2.5]) lantern(a, b, x, 3.35, z + q, 1.1); }
    for (const q of [-1, 6, 13]) { a.add(cyl(0.08, 0.1, 2.6, 10), RED, 0, 1.9, q); lantern(a, b, 0.45, 2.8, q, 0.9); lantern(a, b, -0.45, 2.8, q, 0.9); a.add(slab(1.2, 0.08, 0.08), RED, 0, 3.15, q); }
    a.add(cyl(W * 0.55, 1.2, 9, 18), '#a9a79f', 0, -4.6, -6).add(cyl(W * 0.5, 1.2, 9, 18), '#a9a79f', 0, -4.6, 8); } });

  yield;
  // --- Bamboo: tall jointed canes with feathery tops
  const cane = tint => { const q = new Kit(), H = 7.4; for (let i = 0; i < 9; i++) q.add(cyl(0.085 - i * 0.006, 0.09 - i * 0.006, H / 9 - 0.03, 7), i % 2 ? tint : '#8fbf52', 0.012 * i * i, H / 9 * (i + 0.5), 0).add(cyl(0.105 - i * 0.006, 0.105 - i * 0.006, 0.05, 7), '#d9e59a', 0.012 * i * i, H / 9 * (i + 1), 0); for (let i = 0; i < 20; i++) { const a = i * 2.4, y = 2.6 + i * 0.26, L = 0.42 + (i % 3) * 0.1; q.add(ball(L, 5), i % 3 ? '#5fa045' : '#86c25a', 0.012 * (y / H * 9) ** 2 + Math.cos(a) * L * 0.85, y - 0.1, Math.sin(a) * L * 0.85, { s: [1, 0.07, 0.17], r: [0, -a, -0.5] }); } return q.geometry(); };
  const near = (x, z) => nearBase(x, z, line).dist, inTown = (x, z) => Math.hypot(x - TOWN.x, z - TOWN.z) < TOWN.r + 3, wet = (x, z) => ground(x, z) < 0.1;
  yield; const trackZ = x => { const q = c2.pts.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)); return q.z; }, canes = scatter(640, GROVE.x - 44, GROVE.x + 42, -468, -418, 1.35, (x, z) => (z > trackZ(x) ? near(x, z) > 4.2 && near(x, z) < 19 : near(x, z) > 15.5 && near(x, z) < 24) && !inTown(x, z) && !wet(x, z)).map(([x, z]) => [x, ground(x, z) - 0.1, z, rand(0.75, 1.35), rand(6)]); ['#6fa83f', '#7fb548'].forEach((c, i) => planted(scene, cane(c), canes.filter((_, j) => j % 2 === i), { tile: 24 }));

  yield;
  // --- Tea bushes along the steps
  const bush = new Kit().add(ball(0.55, 8), '#4f8f3c', 0, 0.3, 0, { s: [1.35, 0.8, 0.8] }).add(ball(0.4, 7), '#7fb548', 0.2, 0.48, 0.05, { s: [1.3, 0.6, 0.8] }), rows = []; for (let ring = 0; ring < 8; ring++) { const R = 4 + ring * 2.35; for (let i = 0; i < R * 5; i++) { const a = i / (R * 5) * 6.283, x = TEA.x + Math.cos(a) * R * 1.7, z = TEA.z + Math.sin(a) * R; if (near(x, z) > 4.5) rows.push([x, ground(x, z) - 0.05, z, rand(0.8, 1.05), -a + 1.57]); } } planted(scene, bush.geometry(), rows, { tile: 30 });
  [[-318, -472, RED], [-340, -474, '#3f7de0'], [-333, -491, '#e8a13c']].forEach(([x, z, c], i) => { person(k, x, ground(x, z), z, c, i * 2); });

  yield;
  // --- The Great Wall: it runs over the hills and the train passes through its gates
  const W = [[-203, -468], [-226, -478], [-258, -492], [-290, -501], [-318, -496], [-346, -503], [-374, -498], [-398, -497], [-424, -508], [-452, -506], [-468, -516]], stone = ['#b9ad98', '#aa9e8a', '#c4b9a4'];
  for (let i = 0; i < W.length - 1; i++) { const [ax, az] = W[i], [bx, bz] = W[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.round(L / 2.2), r = Math.atan2(bx - ax, bz - az); for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t; if (near(x, z) < 6.5) continue; const y = Math.max(ground(x, z), ground(x + 1.5, z + 1.5)); k.add(slab(3.6, 9, L / n + 0.06), stone[(i + j) % 3], x, y + 0.1, z, { r: [0, r, 0], pbr: [0.95, 0, 0] }).add(slab(2.7, 0.12, L / n + 0.06), '#d4c9b2', x, y + 4.63, z, { r: [0, r, 0] }); const sx = Math.cos(r) * 1.62, sz = -Math.sin(r) * 1.62; for (const q of [-1, 1]) { k.add(slab(0.4, 0.55, L / n + 0.06), stone[(j + 1) % 3], x + sx * q, y + 4.85, z + sz * q, { r: [0, r, 0] }).add(slab(0.42, 0.6, 0.9), stone[j % 3], x + sx * q, y + 5.4, z + sz * q, { r: [0, r, 0] }); } } }
  const fort = (x, y, z, r) => { const q = new Kit(); q.add(slab(6, 11, 6), stone[0], 0, 1.6, 0, { pbr: [0.95, 0, 0] }).add(slab(6.6, 0.3, 6.6), stone[1], 0, 7.2, 0); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) q.add(slab(0.7, 0.8, 0.4), stone[2], -2.75 + i * 1.1, 7.7, s * 3).add(slab(0.4, 0.8, 0.7), stone[2], s * 3, 7.7, -2.75 + i * 1.1); for (const s of [-1, 1]) for (const u of [-1.6, 0, 1.6]) { q.add(slab(0.7, 1.1, 0.08), '#5b4a3a', u, 5.4, s * 3.02).add(slab(0.08, 1.1, 0.7), '#5b4a3a', s * 3.02, 5.4, u); } q.add(box(3.4, 1.8, 3.4, 0.05), '#a3402c', 0, 8.2, 0); hallRoof(q, 0, 9.1, 0, 5, 5, 1.7, '#5b6a63', { lift: 0.6 }); k.raw(q.geometry().rotateY(r).translate(x, y, z)); };
  for (const i of [1, 3, 5, 8]) { const [x, z] = W[i], [ax, az] = W[i - 1]; if (near(x, z) > 8) fort(x, ground(x, z), z, Math.atan2(x - ax, z - az)); }
  const away = lineDistance(W), gates = []; for (const s of WALLS) { let best = null; const d = i => away(s.pts[i].x, s.pts[i].z); for (let i = 1; i < s.pts.length - 1; i++) if (d(i) < 2 && d(i) <= d(i - 1) && d(i) <= d(i + 1) && (!best || i - best > 40)) { best = i; gates.push(s.frame(i * s.step)); } }
  for (const f of gates) { const q = new Kit(); for (const x of [-1, 1]) q.add(slab(3.2, 13, 5.4), stone[0], x * 4.3, 1.4, 0, { pbr: [0.95, 0, 0] }); for (let i = 0; i < 9; i++) { const a = Math.PI * (i + 0.5) / 9; q.add(slab(1.15, 0.9, 5.5), stone[i % 3], Math.cos(a) * 3.05, 4.2 + Math.sin(a) * 2.5, 0, { r: [0, 0, a - Math.PI / 2] }); } q.add(slab(11.8, 1.6, 5.4), stone[1], 0, 7.9, 0); for (let i = 0; i < 9; i++) for (const e of [-1, 1]) q.add(slab(0.8, 0.8, 0.4), stone[2], -5.2 + i * 1.3, 9.1, e * 2.5); q.add(box(7, 2, 3.2, 0.05), '#a3402c', 0, 9.7, 0); for (let i = 0; i < 5; i++) for (const e of [-1, 1]) q.add(cyl(0.13, 0.13, 2, 10), RED, -3.2 + i * 1.6, 9.7, e * 1.75); hallRoof(q, 0, 10.6, 0, 9.4, 5.2, 1.9, '#5b6a63', { lift: 0.8 }); hallRoof(q, 0, 12, 0, 6, 3.4, 1.5, '#5b6a63', { lift: 0.6 }); k.raw(q.geometry().rotateY(f.angle).translate(f.pos.x, f.pos.y, f.pos.z)); for (const x of [-1, 1]) { const p = f.pos.clone().addScaledVector(f.side, x * 2.4).addScaledVector(f.tan, -3.1); lantern(k, w, p.x, p.y + 4.3, p.z, 1.3); } }

  yield;
  // --- The lantern town
  yield; const T = TOWN, hs = [[-366, -414, 0.2], [-372, -389, 3], [-384, -391, 2.6], [-363, -400, -1.4], [-388, -416, 0.5], [-377, -418, 0.1]]; hs.forEach(([x, z, r], i) => { const q = new Kit(), y = 0.8, two = i % 2; q.add(slab(6.4, 0.5, 5.4), '#b9b2a4', 0, 0, 0).add(box(5, 2.8, 4, 0.05), '#f6ecd9', 0, 1.6, 0); for (const u of [-2.5, -0.85, 0.85, 2.5]) q.add(cyl(0.15, 0.16, 2.9, 12), RED, u, 1.65, 2.3); q.add(box(1.2, 2, 0.1, 0.03), '#8f1f24', 0, 1.3, 2.03).add(ball(0.07, 8), GOLD, -0.12, 1.3, 2.1).add(ball(0.07, 8), GOLD, 0.12, 1.3, 2.1); for (const s of [-1, 1]) for (let a = 0; a < 4; a++) q.add(slab(0.06, 1.1, 0.06), '#7a3b20', s * 1.65 - 0.45 + a * 0.3, 1.75, 2.06).add(slab(1, 0.06, 0.06), '#7a3b20', s * 1.65, 1.3 + a * 0.3, 2.06); hallRoof(q, 0, 3.1, 0, 7.2, 6.2, 1.8, two ? '#4a5a66' : '#2f7d6b', { lift: 0.9 }); if (two) { q.add(box(3.2, 1.5, 2.6, 0.05), '#f6ecd9', 0, 4.6, 0); hallRoof(q, 0, 5.3, 0, 4.8, 4.1, 1.5, '#4a5a66', { lift: 0.7 }); }
    k.raw(q.geometry().rotateY(r).translate(x, y, z)); const g = new Kit(); for (const s of [-1, 1]) g.add(box(1.1, 1, 0.05, 0.02), '#ffb35a', s * 1.65, 1.75, 2.0); w.raw(g.geometry().rotateY(r).translate(x, y, z)); for (const s of [-1, 1]) lantern(k, w, x + Math.cos(r) * s * 2.2 + Math.sin(r) * 2.9, y + 2.7, z - Math.sin(r) * s * 2.2 + Math.cos(r) * 2.9, 1); });
  yield; { const x = -371, z = -404; let y = 0.8; k.add(cyl(4.4, 4.8, 1, 8), '#d4c9b2', x, y + 0.4, z); y += 0.9; for (let i = 0; i < 6; i++) { const R = 2.7 - i * 0.3; k.add(cyl(R, R, 2.1, 8), i % 2 ? '#c8412f' : '#d8553a', x, y + 1, z); for (let a = 0; a < 8; a++) { const t = a * 0.785 + 0.39; w.add(box(R * 0.36, 0.9, 0.08, 0.02), '#ffb35a', x + Math.sin(t) * R * 0.925, y + 1.05, z + Math.cos(t) * R * 0.925, { r: [0, t, 0] }); } y += 2.05; hallRoof(k, x, y, z, R * 2 + 2.3, R * 2 + 2.3, 0.9, '#2f7d6b', { lift: 0.7, knob: i === 5 }); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) w.add(ball(0.13, 8), '#ffd76a', x + a * (R + 0.95), y + 0.25, z + b * (R + 0.95)); y += 0.45; } k.add(cone(0.14, 2.4, 10), GOLD, x, y + 1.6, z, gold); }
  for (const [ax, az, bx, bz, h] of [[-390, -394, -362, -412, 5.2], [-388, -410, -364, -394, 5.6], [-392, -404, -368, -390, 5]]) garland(k, w, V(ax, h, az), V(bx, h, bz), 12, 1.2, (p, i) => lantern(k, w, p.x, p.y - 0.3, p.z, 0.8, ['#ff4a34', '#ffb52e', '#ff4a34'][i % 3]));
  [[-380, -400, '#3f7de0'], [-383, -407, RED], [-376, -396, '#e8a13c'], [-366, -407, '#8f55d9']].forEach(([x, z, c], i) => person(k, x, 0.75, z, c, i * 1.7));

  yield;
  // --- Rafts, blossom trees and a round bridge
  const rafts = [[-335, -399, 0.5], [-312, -382, 2]].map(([x, z, r], i) => { const q = new Kit(); for (let a = 0; a < 8; a++) q.add(cyl(0.12, 0.12, 5 - Math.abs(a - 3.5) * 0.12, 8), a % 2 ? '#c9b05a' : '#b89a48', -0.85 + a * 0.24, 0.08, 0, { r: [Math.PI / 2, 0, 0] }); person(q, 0, 0.15, -1.4, i ? RED : '#3f7de0'); q.add(cyl(0.03, 0.03, 3.6, 6), '#8a5636', 0.4, 1.4, -1.3, { r: [0.3, 0, 0.2] }).add(ball(0.2, 10), '#23293f', 0.2, 0.42, 1.2, { s: [0.8, 1.3, 1] }).add(ball(0.12, 10), '#23293f', 0.2, 0.75, 1.3).add(cone(0.04, 0.25, 7), '#ffb63d', 0.2, 0.74, 1.5, { r: [1.57, 0, 0] }); const m = q.mesh(); m.position.set(x, -0.2, z); m.rotation.y = r; scene.add(m); return m; });
  for (let i = 0; i < 15; i++) { const a = Math.PI * (i + 0.5) / 15, x = -358 + Math.cos(a) * 6.2, y = Math.sin(a) * 3.4; k.add(slab(1.45, 0.45, 2.4), '#d4c9b2', x, y, -391, { r: [0, 0, a - Math.PI / 2] }); for (const s of [-1, 1]) k.add(slab(0.14, 0.9, 0.14), '#e8e0cf', x + Math.cos(a) * 0.5, y + 0.6, -391 + s * 1.1); }
  const free = gap => (x, z) => near(x, z) > gap && !inTown(x, z) && ground(x, z) > 0.35 && Math.hypot((x - TEA.x) / 1.7, z - TEA.z) > 23 && away(x, z) > 5 && !(z < -424 && z > -462 && x > GROVE.x - 44 && x < GROVE.x + 42) && !safe.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + 2);
  const plant = (n, gap, keep, lo, hi, z0 = -540, z1 = -268) => scatter(n, -462, -208, z0, z1, gap, free(keep)).map(([x, z]) => [x, ground(x, z) - 0.15, z, rand(lo, hi), rand(6.3)]);
  planted(scene, broadTree({ H: 3, R: 1.7, leaf: '#f29ab8', hi: '#ffe3ee', trunk: '#6b4636' }), [...plant(46, 5, 6, 0.8, 1.3, -450, -320), ...[[-392, -398], [-360, -406], [-369, -394], [-384, -402]].map(([x, z]) => [x, 0.7, z, 0.95, rand(6)])]);
  planted(scene, broadTree({ H: 4.4, R: 2, leaf: '#3f7a4a', hi: '#9fc46a', flat: 0.5 }), plant(150, 5, 6, 0.8, 1.5)); planted(scene, broadTree({ H: 3.4, R: 1.8, leaf: '#d9742f', hi: '#ffc84a' }), plant(60, 6, 6, 0.8, 1.4, -540, -470));
  { const f = new Kit().add(ball(0.32, 7), '#4f8f3c', 0, 0.2, 0); for (let i = 0; i < 7; i++) f.add(ball(0.1, 6), i % 2 ? '#ff9ac0' : '#fff0a8', Math.cos(i * 2.4) * 0.3, 0.3 + (i % 3) * 0.1, Math.sin(i * 2.4) * 0.3); planted(scene, f.geometry(), plant(150, 2.6, 3.8, 0.8, 1.5, -470, -320), { shadow: false }); }

  yield;
  // --- Words that are pictures: tree, wood, mountain
  const ink = (t, s, W, H, y = 0.72, z = 0.46) => { t.fillStyle = '#1d1426'; t.font = `900 ${W * z}px "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", sans-serif`; t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillText(s, W / 2, H * y); }, treeAt = (t, x, y, s) => { t.fillStyle = '#7a4a30'; t.fillRect(x - s * 0.07, y - s * 0.1, s * 0.14, s * 0.6); t.fillStyle = '#4f9a52'; for (const [a, b, q] of [[0, -0.32, 0.3], [-0.24, -0.1, 0.24], [0.24, -0.1, 0.24]]) { t.beginPath(); t.arc(x + a * s, y + b * s, q * s, 0, 7); t.fill(); } };
  const board = (seg, x, z, q, draw) => { const f = seg.frame(seg.nearest(x, z)), p = f.pos.clone().addScaledVector(f.side, q); pictureSign(scene, p.x, ground(p.x, p.z), p.z, f.angle + Math.PI + (q > 0 ? -0.35 : 0.35), draw, { w: 2.5, h: 3.2, frame: RED }); };
  board(c2, -284, -434, 5.2, (t, W, H) => { treeAt(t, W / 2, H * 0.24, W * 0.55); ink(t, '木', W, H); }); board(c2, -296, -440, 5.2, (t, W, H) => { treeAt(t, W * 0.32, H * 0.24, W * 0.5); treeAt(t, W * 0.68, H * 0.24, W * 0.5); ink(t, '林', W, H); });
  board(c5, -368, -344, 5.2, (t, W, H) => { t.fillStyle = '#7f9a8a'; t.beginPath(); t.moveTo(20, H * 0.45); t.lineTo(W * 0.25, H * 0.2); t.lineTo(W * 0.37, H * 0.32); t.lineTo(W * 0.52, H * 0.06); t.lineTo(W * 0.68, H * 0.32); t.lineTo(W * 0.8, H * 0.2); t.lineTo(W - 20, H * 0.45); t.fill(); ink(t, '山', W, H); });
  { const seg = c4; for (let i = 0; i < 5; i++) { const f = seg.frame(4 + i * 3.4), p = f.pos.clone().addScaledVector(f.side, -3.6); k.add(cyl(0.07, 0.09, 3.4, 10), RED, p.x, p.y + 1.6, p.z); lantern(k, w, p.x, p.y + 3.5, p.z, 1.7, ['#ff4a34', '#ffb52e', '#5fe08a', '#5cb8ff', '#ff7ab0'][i]); } } // five big lanterns to count

  yield;
  // --- Platforms, friends and the town station
  const look = { top: '#cfc6b2', top2: '#e3dccb', edge: GOLD, base: '#8f8a86', post: RED, lamp: '#ff6a3c' }, defs = [['panda', c2, c2.nearest(-322, -441)], ['dragon', c2, c2.nearest(-386, -456)], ['monkey', c3a, c3a.nearest(-300, -521)], ['tiger', c3, c3.nearest(-410, -464)], ['crane', c5, c5.nearest(-336, -342)]];
  const stops = defs.map(([name, seg, s]) => { const f = seg.frame(s); scene.add(halt(f, 7, look)); return { name, seg, s, pos: f.pos.clone().addScaledVector(f.side, 3).setY(f.pos.y + 0.62), angle: f.angle - Math.PI / 2 }; });
  const ss = c4.nearest(-403, -401), sf = c4.frame(ss), station = { seg: c4, s: ss, pos: sf.pos.clone() };
  scene.add(halt(sf, 15, { ...look, roof: (a, b, len) => { for (const z of [-6, -2, 2, 6]) for (const x of [-0.7, 1]) a.add(cyl(0.12, 0.13, 3, 12), RED, x, 2.1, z); hallRoof(a, 0.15, 3.6, 0, 4.4, len + 1, 1.7, '#2f7d6b', { lift: 0.8 }); hallRoof(a, 0.15, 5, 0, 2.6, len * 0.5, 1.2, '#2f7d6b', { lift: 0.6 }); for (let i = 0; i < 5; i++) lantern(a, b, -1.2, 3.1, -5.4 + i * 2.7, 0.9); } }));

  yield;
  // --- The dragon: a long body that swims through the air, wagon after wagon
  const DN = 44, dragon = new THREE.Group(), scale = new Kit().add(ball(0.95, 18), '#e0322c', 0, 0, 0, { s: [1, 1, 1.15] }).add(ball(0.86, 16), GOLD, 0, -0.2, 0.04, { s: [0.8, 0.95, 1.1] }).add(cone(0.34, 1, 6), '#ffb52e', 0, 1.05, -0.15, { r: [-0.6, 0, 0], s: [0.35, 1, 1] }), body = new THREE.InstancedMesh(scale.geometry(), solidMat, DN); body.frustumCulled = false; body.castShadow = true;
  const h = new Kit().add(ball(1.35, 26), '#e0322c', 0, 0, 0, { s: [1, 0.9, 1.1] }).add(box(1.7, 0.8, 1.7, 0.34), '#e0322c', 0, -0.12, 1.35).add(box(1.55, 0.34, 1.5, 0.16), '#c8231f', 0, -0.78, 1.15, { r: [0.2, 0, 0] }).add(box(1, 0.1, 1.3, 0.05), '#ff8a9a', 0, -0.58, 1.3, { r: [0.15, 0, 0] }).pair(ball(0.36, 18), '#ffffff', 0.62, 0.62, 0.86).pair(ball(0.2, 14), '#1d1426', 0.68, 0.66, 1.14, { pbr: [0.08, 0, 0] }).pair(ball(0.2, 12), GOLD, 0.5, 0.36, 2.12).pair(cone(0.18, 1.8, 10), GOLD, 0.6, 1.5, -0.35, { r: [-0.6, 0, -0.3], ...gold }).pair(cone(0.1, 0.7, 8), GOLD, 0.95, 1.65, -0.7, { r: [-1.1, 0, -0.7], ...gold });
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; h.add(cone(0.3, 1.3, 7), i % 2 ? '#ffb52e' : '#ff7a2e', Math.cos(a) * 1.25, Math.sin(a) * 1.15, -0.85, { r: [-1.2 * Math.sin(a) - 0.4, 0, -Math.cos(a) * 1.3 + (Math.sin(a) < 0 ? Math.PI * Math.sign(Math.cos(a)) * -0.55 : 0)] }); } for (const s of [-1, 1]) for (let i = 0; i < 9; i++) h.add(ball(0.09 - i * 0.006, 8), GOLD, s * (0.7 + i * 0.22), -0.1 + Math.sin(i * 0.7) * 0.25, 1.95 + i * 0.05); for (let i = 0; i < 6; i++) h.pair(cone(0.08, 0.26, 6), '#ffffff', 0.15 + (i % 3) * 0.24, -0.56, 2.1 - Math.floor(i / 3) * 0.35, { r: [Math.PI, 0, 0] });
  const head = h.mesh(); dragon.add(body, head); dragon.visible = false; scene.add(dragon); const pearl = glow('#fff2b0', 6, 1); dragon.add(pearl);
  const swim = (u, o) => { const a = u * 0.36; return o.set(TOWN.x + 6 + Math.sin(a) * (23 + 5 * Math.sin(a * 2.3)), 13 + 4.5 * Math.sin(u * 0.83) + 3 * Math.sin(a * 1.7), TOWN.z + Math.cos(a) * (18 + 4 * Math.cos(a * 1.9))); };
  const lamps = risers(scene, 170, new THREE.CylinderGeometry(0.5, 0.36, 0.95, 10), ['#ff5a34', '#ffb52e', '#ff7a4a'], V(TOWN.x, 1, TOWN.z), 42), o = new THREE.Object3D(), p = V(), q = V();
  yield; scene.add(k.mesh(), w.mesh(glowMat));
  return {
    stops, station, party: 0,
    update(t, dt, path, spark) {
      pond.material.uniforms.t.value = sea.material.uniforms.t.value = north.material.uniforms.t.value = t; rafts.forEach((m, i) => { m.position.y = -0.2 + Math.sin(t * 1.2 + i) * 0.04; m.position.x += Math.sin(t * 0.1 + i) * dt * 0.25; });
      dragon.visible = this.party > 0; if (this.party > 0) { this.party += dt; const u = this.party * 1.5; for (let i = 0; i < DN; i++) { swim(u - 0.9 - i * 0.145, p); swim(u - 0.8 - i * 0.145, q); o.position.copy(p); o.up.set(0, 1, 0); o.lookAt(q); const s = i < 3 ? 0.9 + i * 0.05 : 1.05 * (1 - (i / DN) ** 3 * 0.85); o.scale.setScalar(s); o.updateMatrix(); body.setMatrixAt(i, o.matrix); } body.instanceMatrix.needsUpdate = true; swim(u - 0.75, head.position); swim(u - 0.6, q); head.lookAt(q); swim(u + 0.35, pearl.position); if (Math.random() < dt * 30) spark(pearl.position, 2, ['#ffe9a8', '#ffffff', '#ff9d5a'], 2, 1.4, 1); }
      lamps(t, this.party);
    },
  };
}
export const china = {
  title: ['Long', 'the fast train from China'], who: 'long', names: ['panda', 'monkey', 'crane', 'tiger', 'dragon'], rails: 'c', gravel: '#a8a29a', area: AREA, map: '-502 -550 302 338', icon: '🐉', goal: 'To the lantern town!', beam: V(TOWN.x, 0, TOWN.z), view: Math.PI / 2,
  light: { sky: '#dcebf5', low: '#b8c79a', hemi: 1.3, sun: '#fff0d6', power: 2.8, fog: '#dbe7e6', near: 60, far: 300 }, sky: [[1, 0.93, 0.84], [0.8, 0.91, 0.93], [0.47, 0.72, 0.9], [0.24, 0.5, 0.82]],
  swaps: [{ from: 'thai', seg: K6, s: sa, to: 'china' }, { seg: cX, s: sb, to: 'thai', yaw: -0.62 }],
  shots: [['c2', [-286, 9, -424], [-312, 2, -441]], ['c3a', [-243, 24, -466], [-262, 14, -502]], ['c3', [-372, 26, -540], [-398, 7, -497]], ['c5', [-350, 12, -330], [-326, 2, -380]], ['cX', [-420, 66, -262], [-330, 60, -232]], ['K6', [-262, 70, -214], [-320, 59, -230]]],
  cues: [['clouds', 'cX', sb, 24, 60], ['bamboo', 'c2', c2.nearest(-300, -440), -6, 8], ['signs', 'c2', c2.nearest(-282, -432), -14, -2], ['tea', 'c2', c2.nearest(-345, -442), -4, 10], ['wall', 'c3a', gateAt(), -38, -14], ['count', 'c4', 6, -8, 4], ['friends', 'c0', 2, 0, 9]],
  start: () => new Path(cX, sb), build,
};
function gateAt() { return c3a.nearest(-255, -490); }

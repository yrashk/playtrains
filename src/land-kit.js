// Shared pieces for the lands beyond Thailand: ground around the rails, shared platforms, roofs, clouds, signs with pictures.
import * as THREE from 'three';
import { Kit, box, ball, cyl, cone, torus, glow, glowMat, solidMat, withPbr, rand, smooth } from './kit.js';
import { nearBase } from './track.js';
import { V, slab, aimed } from './scenery.js';
import { sign, bench } from './world.js';

/** Height of a far land: free shape h(x, z), flat pads, level beside the rails, cut back under raised lines. */
export function groundOf(line, h, { pads = [], cut, wide = 12 } = {}) {
  return (x, z) => { const t = nearBase(x, z, line); let y = h(x, z); for (const p of pads) y += ((p.y ?? 0) - y) * smooth(p.r + 7, p.r, Math.hypot(x - p.x, z - p.z)); const w = smooth(3, wide, t.dist); y = t.y * (1 - w) + y * w - 0.2 * (1 - w); return cut ? Math.min(y, cut(x, z)) : y; };
}
/** Distance to a broken line. */
export function lineDistance(pts) { return (x, z) => { let d = 1e9; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az, k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); d = Math.min(d, Math.hypot(x - ax - dx * k, z - az - dz * k)); } return d; }; }

/** The spot on one of several rails nearest to a place: its frame, with seg and s. */
export function on(list, x, z) { let best = null; for (const seg of list) { const s = seg.nearest(x, z), f = seg.frame(s), d = Math.hypot(f.pos.x - x, f.pos.z - z); if (!best || d < best.d) best = { ...f, seg, s, d }; } return best; }
let who = 0;
/** Little people of every kind: caps, buns, curls and long hair. `wear(k)` may add something of the place. */
export function folk(k, x, y, z, shirt, r = 0, wear) {
  const i = who++, skin = ['#f2c9a0', '#8a5a3c', '#d9a06b', '#f7d9bd', '#b87a4c'][i % 5], hair = ['#5b3a28', '#1f1a24', '#c98a3c', '#7a4a30', '#e0b050', '#a8482c'][(i * 5 + 1) % 6], q = new Kit().add(cyl(0.2, 0.3, 0.7, 12), shirt, 0, 0.35).add(ball(0.24, 14), skin, 0, 0.92).pair(ball(0.03, 6), '#1d1426', 0.09, 0.93, 0.22).pair(cyl(0.06, 0.06, 0.45, 8), shirt, 0.28, 0.5, 0.06, { r: [0, 0, 0.5] });
  if (wear) wear(q, i); else if (i % 4 === 0) q.add(ball(0.25, 12), '#3f7de0', 0, 0.99, -0.02, { s: [1, 0.75, 1] }).add(cyl(0.17, 0.17, 0.03, 14), '#3f7de0', 0, 1, 0.2); else if (i % 4 === 1) q.add(ball(0.26, 12), hair, 0, 0.98, -0.04, { s: [1, 0.85, 1] }).add(ball(0.12, 10), hair, 0, 1.22, -0.08); else if (i % 4 === 2) q.add(ball(0.26, 12), hair, 0, 0.98, -0.04, { s: [1, 0.85, 1] }).add(ball(0.2, 10), hair, 0, 0.78, -0.14, { s: [1.1, 1.3, 0.6] }); else for (let j = 0; j < 9; j++) q.add(ball(0.1, 8), hair, Math.cos(j * 0.7) * 0.17, 1.03 + (j % 2) * 0.07, Math.sin(j * 0.7) * 0.17 - 0.06);
  k.raw(q.geometry().rotateY(r).translate(x, y, z));
}
/** A roof whose corners sweep up, as on Chinese halls and pagodas. */
export function sweptRoof(w, d, h, lift = 0.5) {
  const n = 16, g = new THREE.PlaneGeometry(2, 2, n, n), p = g.attributes.position; g.rotateX(-Math.PI / 2);
  for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getZ(i), m = Math.max(Math.abs(u), Math.abs(v)), c = Math.min(Math.abs(u), Math.abs(v)) / Math.max(m, 1e-6); p.setXYZ(i, u * w / 2, h * (1 - m) ** 1.55 + lift * m ** 5 * c ** 4, v * d / 2); }
  g.computeVertexNormals(); return g;
}
/** The roof with its underside, ridges and a golden ball. */
export function hallRoof(k, x, y, z, w, d, h, col, { lift = 0.5, trim = '#ffd34e', knob = true, turn = 0 } = {}) {
  const q = new Kit(), o = { pbr: [0.35, 0.1, 0.12] }; q.add(sweptRoof(w, d, h, lift), col, 0, 0, 0, o); { const u = sweptRoof(w * 0.99, d * 0.99, h * 0.8, lift).toNonIndexed(), a = u.attributes.position; for (let i = 0; i < a.count; i += 3) { const t = [a.getX(i), a.getY(i), a.getZ(i)]; a.setXYZ(i, a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)); a.setXYZ(i + 1, ...t); } u.computeVertexNormals(); q.add(u, '#8f3a26', 0, -0.12, 0); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0; i < 7; i++) { const m = 0.3 + i * 0.115, y0 = h * (1 - m) ** 1.55 + lift * m ** 5; q.add(ball(0.09 * (w > 3 ? 1.2 : 0.8), 7), trim, sx * m * w / 2, y0 + 0.05, sz * m * d / 2); }
  for (const s of [-1, 1]) q.add(slab(w * 0.96, 0.1, 0.1), trim, 0, 0.02, s * d / 2 * 0.99).add(slab(0.1, 0.1, d * 0.96), trim, s * w / 2 * 0.99, 0.02, 0); if (knob) q.add(ball(0.16 + w * 0.015, 12), trim, 0, h + 0.1, 0).add(cone(0.08, 0.5, 8), trim, 0, h + 0.45, 0);
  k.raw(q.geometry().rotateY(turn).translate(x, y, z));
}
/** Red paper lantern. */
export function lantern(k, w, x, y, z, s = 1, col = '#ff4a34') { w.add(ball(0.3 * s, 14), col, x, y, z, { s: [1, 0.85, 1] }); k.add(cyl(0.14 * s, 0.14 * s, 0.08 * s, 10), '#ffd34e', x, y + 0.27 * s, z).add(cyl(0.14 * s, 0.14 * s, 0.08 * s, 10), '#ffd34e', x, y - 0.27 * s, z).add(cone(0.05 * s, 0.35 * s, 7), '#ffd34e', x, y - 0.5 * s, z, { r: [Math.PI, 0, 0] }); }

/**
 * An island platform between two lines, where the trains of two lands stand side by side.
 * a and b are the frames where the engines stop. Returns nothing: the walk is worked out from the trains.
 */
export function island(group, a, b, { name = 'Station', len = 30, top = '#d9d2c2', top2 = '#c8bfae', edge = '#ffd34e', base = '#8f8a86', roofed = () => {}, wide = 1.75, depth = 0.9 } = {}) {
  const k = new Kit(), w = new Kit(), g = new THREE.Group(), d = b.pos.clone().sub(a.pos); d.addScaledVector(a.tan, -d.dot(a.tan)); const W = Math.hypot(d.x, d.z) - wide * 2, c = a.pos.clone().addScaledVector(d, 0.5).addScaledVector(a.tan, -len / 2 + 7);
  k.add(slab(W, depth, len), base, 0, 0.6 - depth / 2, 0, { pbr: [0.95, 0, 0] }); const nx = Math.max(2, Math.round(W / 0.95)), nz = Math.round(len / 0.95); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.add(slab(W / nx - 0.03, 0.06, len / nz - 0.03), (i + j) % 2 ? top : top2, -W / 2 + (i + 0.5) * W / nx, 0.62, -len / 2 + (j + 0.5) * len / nz, { pbr: [0.5, 0, 0.1] }); k.pair(slab(0.16, 0.1, len), edge, W / 2 - 0.1, 0.66, 0);
  roofed(k, w, W, len, g); for (const z of [-len / 2 + 9.5, -2]) bench(k, 0, 0.65, z, Math.PI / 2);
  for (const r of [0, Math.PI]) { const s = sign(name, Math.min(3.6, W + 0.4)); s.position.set(0, 3.55, len / 2 - 5 + (r ? -0.05 : 0.05)); s.rotation.y = r; g.add(s); } k.pair(cyl(0.06, 0.08, 3.4, 10), '#5b4038', Math.min(1.6, W / 2 - 0.2), 2.2, len / 2 - 5);
  g.add(k.mesh(), w.mesh(glowMat)); g.position.copy(c); g.rotation.y = a.angle; group.add(g); return g;
}

/** A sea of clouds: heaps of soft white balls over a pale sheet. ok(x, z) keeps them away from the rails. */
export function cloudSea(group, x0, x1, z0, z1, y, ok, { n = 260, color = '#ffffff' } = {}) {
  const g = new THREE.SphereGeometry(1, 20, 13), m = new THREE.MeshStandardMaterial({ color, roughness: 1, emissive: '#c9d6e6', emissiveIntensity: 0.35, transparent: true, depthWrite: false }), L = []; let tries = 0;
  m.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a *= smoothstep(0.02, 0.75, abs(dot(normalize(vNormal), normalize(vViewPosition)))) * 0.92;\n#include <opaque_fragment>'); }; // edges melt away
  while (L.length < n * 7 && tries++ < n * 20) { const x = rand(x0, x1), z = rand(z0, z1); if (!ok(x, z)) continue; const s = rand(5, 11); for (let i = 0; i < 7; i++) { const e = i / 7; L.push([x + rand(-s, s) * 1.1, y + rand(-1.4, 0.4) + (1 - e) * 1.2, z + rand(-s, s) * 1.1, s * rand(0.35, 0.8)]); } }
  const q = new THREE.InstancedMesh(g, m, L.length), o = new THREE.Object3D(); L.forEach(([x, yy, z, s], i) => { o.position.set(x, yy, z); o.scale.set(s, s * 0.55, s); o.updateMatrix(); q.setMatrixAt(i, o.matrix); }); q.frustumCulled = false; q.userData.noAO = true; q.renderOrder = 1; group.add(q); return q;
}

/** A stone or board with a drawing made on a canvas. draw(ctx, size) paints it. */
export function pictureSign(group, x, y, z, turn, draw, { w = 2.4, h = 2.4, frame = '#8a5636', post = true, back = '#fff6e3' } = {}) {
  const c = document.createElement('canvas'), W = 384, H = Math.round(384 * h / w); c.width = W; c.height = H; const t = c.getContext('2d'); t.fillStyle = back; t.fillRect(0, 0, W, H); t.lineCap = t.lineJoin = 'round'; draw(t, W, H); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const g = new THREE.Group(), k = new Kit().add(box(w + 0.35, h + 0.35, 0.2, 0.08), frame, 0, 0, -0.12); if (post) k.pair(cyl(0.09, 0.12, 2.2, 10), frame, w * 0.4, -h / 2 - 0.9, -0.12); g.add(k.mesh()); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.2 })); g.add(p); g.position.set(x, y + h / 2 + (post ? 1.4 : 0.2), z); g.rotation.y = turn; group.add(g); return g;
}
/** A string of lights or lanterns that sags between two points. */
export function garland(k, w, a, b, n, sag, make) { for (let i = 0; i <= n; i++) { const t = i / n, p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * sag; make(p, i); if (i < n) { const q = a.clone().lerp(b, (i + 1) / n); q.y -= Math.sin((i + 1) / n * Math.PI) * sag; const m = p.clone().add(q).multiplyScalar(0.5), L = p.distanceTo(q); k.add(slab(0.03, 0.03, L), '#5b4038', m.x, m.y, m.z, { r: aimed(p, q) }); } } }
/** Lights that rise into the sky and drift: paper lanterns, petals, sparks. */
export function risers(group, n, geo, colors, centre, spread, { speed = [1.3, 2.4], size = [0.8, 1.5], life = 40, bright = 1.8 } = {}) {
  const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial(), n), o = new THREE.Object3D(), c = new THREE.Color(), S = Array.from({ length: n }, (_, i) => ({ x: rand(-1, 1), z: rand(-1, 1), d: i < n / 6 ? rand(5) : rand(4, life * 0.8), v: rand(...speed), s: rand(...size) })); S.forEach((_, i) => m.setColorAt(i, c.set(colors[i % colors.length]).multiplyScalar(bright))); m.frustumCulled = false; m.visible = false; m.userData.noAO = true; group.add(m);
  return (t, at) => { m.visible = at > 0; if (!m.visible) return; S.forEach((q, i) => { const a = at - q.d; if (a < 0) { o.scale.setScalar(0.001); o.position.set(0, -50, 0); } else { const T = a % life; o.position.set(centre.x + q.x * spread + Math.sin(t * 0.3 + i) * 2.2, centre.y + 1 + T * q.v, centre.z + q.z * spread + Math.cos(t * 0.26 + i) * 2.2); o.scale.setScalar(q.s * smooth(0, 1.5, T) * smooth(life, life - 6, T)); } o.rotation.set(0, i, Math.sin(t * 0.7 + i) * 0.1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; };
}
export { V, slab, withPbr, solidMat, torus, glow };

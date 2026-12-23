// The great mountain between the lands: two lit tunnels and a big station deep inside.
import * as THREE from 'three';
import { Kit, box, ball, cyl, cone, torus, prism, glow, glowMat, solidMat, withPbr, rand, smooth } from './kit.js';
import { segs, sweep } from './track.js';
import { ridge } from './terrain.js';
import { sign, bench } from './world.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), slab = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const { T, K1 } = segs, W = 6.6, H = 9.6;
/** Where each line goes under the mountain and comes out, and where it stands at the platform. */
const crossing = (seg, x, from, to) => { for (let s = from; s < to; s += 0.5) if ((seg.at(s, V()).x - x) * (seg.at(s + 0.5, V()).x - x) <= 0) return s; };
const tm = T.nearest(-186.5, -5), km = K1.nearest(-193.5, -5);
export const T_IN = crossing(T, -105, 0, tm), T_OUT = crossing(T, -105, tm, T.length), K_IN = crossing(K1, -261, 0, km) ?? 7, K_OUT = crossing(K1, -261, km, K1.length);
export const HALL = { x: -190, z: 5, rx: 37, rz: 49, h: 33 };
export const STOPS = { jingle: { seg: T, s: tm }, mali: { seg: K1, s: km } };
const inHall = (p, k = 1) => Math.hypot((p.x - HALL.x) / HALL.rx, (p.z - HALL.z) / HALL.rz, Math.max(0, p.y) / HALL.h) < k;

const arch = (w, h, n = 14) => { const a = [[-w, -0.3]]; for (let i = 0; i <= n; i++) { const t = Math.PI * (1 - i / n), c = Math.cos(t), s = Math.sin(t); a.push([Math.sign(c) * Math.abs(c) ** 0.8 * w, 1.6 + s ** 0.85 * (h - 1.6)]); } a.push([w, -0.3]); return a; };
const hash = (x, y, z) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); };
const lump = p => 0.5 * (Math.sin(p.x * 0.7 + p.z * 0.4) * Math.sin(p.y * 0.9 + p.x * 0.3) + Math.sin(p.z * 0.8 - p.y * 0.5)) + (hash(Math.round(p.x * 5), Math.round(p.y * 5), Math.round(p.z * 5)) - 0.5) * 0.7;

/** Rock whose light is painted in once, so a hundred lanterns cost nothing to draw. */
function litRock(P, colorAt, lamps, ambient = 0.3) {
  const n = P.length / 9, C = new Float32Array(P.length), a = V(), b = V(), c = V(), nor = V(), mid = V(), p = V(), d = V(), col = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const v = [a, b, c].map((q, j) => q.fromArray(P, i * 9 + j * 3)); mid.copy(a).add(b).add(c).divideScalar(3); nor.crossVectors(d.subVectors(b, a), p.subVectors(c, a)).normalize();
    const near = lamps.filter(l => l.p.distanceToSquared(mid) < l.r * l.r * 9); colorAt(mid, col); const grain = 0.86 + 0.28 * hash(mid.x, mid.y, mid.z);
    v.forEach((q, j) => { let R = ambient, G = ambient, B = ambient; for (const l of near) { d.subVectors(l.p, q); const k = d.length(), f = (0.3 + 0.7 * Math.abs(d.dot(nor)) / (k + 0.01)) * l.k / (1 + (k / l.r) ** 2 * 3); R += l.c.r * f; G += l.c.g * f; B += l.c.b * f; } C.set([Math.min(2, col.r * R * grain), Math.min(2, col.g * G * grain), Math.min(2, col.b * B * grain)], i * 9 + j * 3); });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
}
/** Keep the triangles of a geometry whose middle passes the test. */
function pick(g, ok, bend) {
  const s = (g.index ? g.toNonIndexed() : g).attributes.position.array, P = [], m = V(), q = V();
  for (let i = 0; i < s.length; i += 9) { m.set((s[i] + s[i + 3] + s[i + 6]) / 3, (s[i + 1] + s[i + 4] + s[i + 7]) / 3, (s[i + 2] + s[i + 5] + s[i + 8]) / 3); if (!ok(m)) continue; for (let j = 0; j < 9; j += 3) { q.set(s[i + j], s[i + j + 1], s[i + j + 2]); bend?.(q); P.push(q.x, q.y, q.z); } }
  return P;
}
/** Sideways distance from a line, and how far along it. */
function beside(seg, from, to) { const pts = []; for (let s = from; s <= to; s += 1) pts.push([s, seg.at(s, V())]); return (x, z) => { let d = 1e9, at = 0; for (const [s, p] of pts) { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < d) { d = q; at = s; } } return [Math.sqrt(d), at]; }; }

export const fallMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; vec3 p=position; p.z+=.25*sin(u.x*9.); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
  fragmentShader: `varying vec2 u; uniform float t; float n(vec2 p){ return sin(p.x+sin(p.y*1.3))*sin(p.y+sin(p.x*1.7)); }
    void main(){ float a=n(vec2(u.x*34.,u.y*7.+t*9.))*.5+n(vec2(u.x*71.,u.y*15.+t*14.))*.35+.5; float e=smoothstep(0.,.16,u.x)*smoothstep(1.,.84,u.x);
      vec3 c=mix(vec3(.12,.42,.85),vec3(.85,1.,1.),smoothstep(.35,1.05,a)+smoothstep(.16,0.,u.y)*.6); gl_FragColor=vec4(c*1.15,e*(.55+.4*a));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
function waterfall(group, at, turn, w, h, lamps) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 12, 1), fallMat); m.position.copy(at).setY(at.y + h / 2); m.rotation.y = turn; m.userData.noAO = true; group.add(m);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(w * 0.7, 32), new THREE.MeshStandardMaterial({ color: '#4fb7e8', roughness: 0.08, emissive: '#1b6fae', emissiveIntensity: 0.6 })); pool.rotation.x = -Math.PI / 2; pool.scale.y = 0.62; const out = V(Math.sin(turn), 0, Math.cos(turn)); pool.position.copy(at).addScaledVector(out, 0.7).setY(at.y + 0.12); group.add(pool);
  const k = new Kit(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; k.add(ball(rand(0.35, 0.75), 7), ['#6b6390', '#7f77a6', '#59527c'][i % 3], pool.position.x + Math.cos(a) * w * 0.72, at.y + 0.1, pool.position.z + Math.sin(a) * w * 0.6, { s: [1, 0.7, 1] }); } group.add(k.mesh());
  const g = glow('#a9e6ff', w * 1.6, 0.4); g.position.copy(pool.position).setY(at.y + 1); group.add(g); lamps.push({ p: V(pool.position.x, at.y + 3, pool.position.z), c: new THREE.Color('#7fd0ff'), k: 1.5, r: 9 });
}

export function buildMountain(root, scene) {
  // --- Outside: a ridge of rock, snowy towards Jingle's land and green towards Mali's
  const roadT = beside(T, T_IN - 8, T.length), roadIn = beside(T, 0, T.length), roadK = beside(K1, 0, K1.length);
  const g = new THREE.PlaneGeometry(162, 306, 108, 204); g.rotateX(-Math.PI / 2); g.translate(-183, 0, 5); const gp = g.attributes.position; for (let i = 0; i < gp.count; i++) gp.setY(i, ridge(gp.getX(i), gp.getZ(i)));
  const shell = new THREE.BufferGeometry(); shell.setAttribute('position', new THREE.Float32BufferAttribute(pick(g, m => { if (m.y <= -3) return false; if (m.x < -122 && m.x > -244) return true; const d = Math.min(roadIn(m.x, m.z)[0], roadK(m.x, m.z)[0]); return !(d < 8.4 && m.y < 1.2 + 10.6 * Math.sqrt(1 - (d / 8.4) ** 2)); }), 3));
  // shared normals from the slope itself
  const sp = shell.attributes.position, N = [], C = [], n = V(), c = new THREE.Color(), snow = new THREE.Color('#fbfcff'), rock = new THREE.Color('#77719f'), warm = new THREE.Color('#9a8f86'), green = new THREE.Color('#4f8f4a'), leaf = new THREE.Color('#2f7347');
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i), e = 0.8; n.set(ridge(x - e, z) - ridge(x + e, z), 2 * e, ridge(x, z - e) - ridge(x, z + e)).normalize(); N.push(n.x, n.y, n.z);
    const west = smooth(-176, -200, x + 5 * Math.sin(z * 0.2)), wob = 0.09 * Math.sin(x * 0.9 + z * 0.7), a = snow.clone().lerp(rock, 1 - smooth(0.5, 0.72, n.y + y * 0.004 + wob)), b = green.clone().lerp(leaf, 0.5 + 0.5 * Math.sin(x * 0.55 + 2 * Math.sin(z * 0.31)) * Math.sin(z * 0.47 + Math.sin(x * 0.23) * 2)).lerp(warm, 1 - smooth(0.42, 0.62, n.y + wob)); b.lerp(snow, smooth(44, 52, y) * 0.8); c.copy(a).lerp(b, west); C.push(c.r, c.g, c.b);
  }
  shell.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); shell.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); withPbr(shell, 0.9, 0, 0.08);
  const sm = new THREE.Mesh(shell, solidMat); sm.receiveShadow = true; sm.name = 'ridge'; root.add(sm);

  // Stone gateways, icy on one side and gold on the other
  const gate = new Kit(), gateGlow = new Kit(), darks = [];
  for (const [seg, s, out, thai] of [[T, T_IN, -1], [T, T_OUT, 1], [K1, K_IN, -1, 1], [K1, K_OUT, 1, 1]]) {
    const f = seg.frame(s), o = new THREE.Object3D(); o.position.copy(f.pos); o.rotation.y = f.angle + (out < 0 ? Math.PI : 0); o.updateMatrix(); const put = (kit, geo, col, x, y, z, opt) => kit.add(new Kit().add(geo, col, x, y, z, opt).geometry().applyMatrix4(o.matrix), col, 0, 0, 0, opt?.pbr && { pbr: opt.pbr });
    gate.add(sweep(seg, arch(W + 2.6, H + 2.8), out < 0 ? s - 0.5 : s - 9, out < 0 ? s + 9 : s + 0.5), thai ? '#b79a78' : '#8f88b8', 0, 0, 0, { pbr: [0.9, 0, 0.1] });
    const ring = new THREE.Shape(arch(W + 2.6, H + 2.8).map(a => new THREE.Vector2(...a))); ring.holes.push(new THREE.Path(arch(W, H).map(a => new THREE.Vector2(...a)))); put(gate, new THREE.ShapeGeometry(ring), thai ? '#c9ac86' : '#a59ecb', 0, 0, 0.5, { pbr: [0.9, 0, 0.1] });
    const A = arch(W + 1.3, H + 1.4, 17); for (let i = 1; i < A.length - 1; i++) { const [x, y] = A[i], q = A[i + 1], r = A[i - 1]; put(gate, box(1.45, 2.3, 0.9, 0.18), thai ? ['#d8bd94', '#c4a67c', '#e0c9a4'][i % 3] : ['#c4bde2', '#aaa3cf', '#dcd8f0'][i % 3], x, y, 0.6, { r: [0, 0, Math.atan2(q[1] - r[1], q[0] - r[0])], pbr: [0.85, 0, 0.12] }); }
    const Bn = arch(W - 0.1, H - 0.1, 26); Bn.forEach(([x, y], i) => i && i < 27 && put(gateGlow, ball(0.2, 8), thai ? (i % 2 ? '#ffb648' : '#ff8a3c') : ['#8fe0ff', '#ffffff', '#b99cff'][i % 3], x, y, 1.1));
    if (thai) { put(gate, new THREE.ConeGeometry(1.1, 4.2, 8), '#ffd34e', 0, H + 4.6, 0.6); put(gate, cyl(1.5, 1.9, 0.8, 8), '#ffd34e', 0, H + 2.4, 0.6); for (const q of [-1, 1]) { put(gate, new THREE.ConeGeometry(0.6, 2.6, 8), '#ffd34e', q * (W + 1.6), H + 0.8, 0.6); put(gate, cyl(0.7, 0.9, 0.5, 8), '#ffd34e', q * (W + 1.6), H - 0.6, 0.6); } }
    else for (let i = 0; i < 15; i++) put(gate, cone(0.14, rand(0.6, 1.7), 6), '#d6edff', -5.2 + i * 0.75, H + 0.2 - Math.abs(i - 7) ** 2 * 0.06, 1, { r: [Math.PI, 0, 0], pbr: [0.08, 0, 0.8] });
    const dark = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(arch(W, H).map(a => new THREE.Vector2(...a)))), new THREE.MeshBasicMaterial({ color: thai ? '#4a2c1e' : '#2a2750' })); const q = seg.frame(s - out * 6); dark.position.copy(q.pos); dark.rotation.y = o.rotation.y; root.add(dark); darks.push(dark);
  }
  root.add(gate.mesh(), gateGlow.mesh(glowMat));

  // --- Inside
  const lamps = [], lamp = (p, col, k = 1, r = 6) => lamps.push({ p, c: new THREE.Color(col), k, r });
  const solid = new Kit(), shine = new Kit(), soft = (p, col, size, o) => { const q = glow(col, size, o); q.position.copy(p); scene.add(q); };
  const bends = p => { if (p.y > 0.6) { const k = lump(p) * Math.min(1, p.y / 3); p.y += k * 0.8; p.x += k * 0.55; p.z -= k * 0.55; } };
  // Each stretch of tunnel: its line, from the gate to the hall, and its look by distance from the gate (0..1)
  const edge = (seg, from, dir) => { let s = from; while (!inHall(seg.at(s, V()).setY(0), 0.97)) s += dir * 0.5; return s; };
  const runs = [[T, T_IN, edge(T, T_IN, 1)], [T, T_OUT, edge(T, T_OUT, -1)], [K1, K_IN, edge(K1, K_IN, 1)], [K1, K_OUT, edge(K1, K_OUT, -1)]].map(([seg, a, b], i) => ({ seg, a, b, thai: i > 1, dir: Math.sign(b - a), len: Math.abs(b - a), near: beside(seg, Math.min(a, b) - 2, Math.max(a, b) + 2) }));
  const ICE = ['#8fdcff', '#c9f1ff', '#7fa8ff'], GEM = ['#ff7ad9', '#a77bff', '#5fe0d0', '#ffd34d', '#ff6b81', '#6fb7ff'], LAN = ['#ff8a3c', '#ffb648', '#ff5f4a', '#ffd76a', '#ff8fb0'];
  const beads = [], cryst = [], lanterns = [], leaves = [];
  runs.forEach((run, ri) => {
    const { seg, a, dir, len, thai } = run;
    for (let d = 3, i = 0; d < len; d += 1.25, i++) { // strings of little lights along both walls
      const f = seg.frame(a + dir * d); for (const q of [-1, 1]) beads.push([f.pos.clone().addScaledVector(f.side, q * (W - 0.75)).setY(4.7 - Math.sin((i % 6) / 6 * Math.PI) * 0.8), thai ? LAN[i % 2] : d < len * 0.5 ? ICE[i % 3] : GEM[i % 6]]);
    }
    for (let d = 5, i = 0; d < len - 2; d += thai ? 6.5 : 7.5, i++) {
      const f = seg.frame(a + dir * d), k = d / len, sd = i % 2 ? 1 : -1, wall = f.pos.clone().addScaledVector(f.side, sd * (W - 1));
      if (thai) { lamp(f.pos.clone().setY(6.4), LAN[i % 5], 1.5, 6); soft(f.pos.clone().setY(6.4), LAN[i % 5], 7, 0.26); for (const q of [-2.6, 0, 2.6]) lanterns.push([f.pos.clone().addScaledVector(f.side, q).setY(q ? 6.9 + (i % 3) * 0.3 : 7.5), LAN[(i + q + 10 | 0) % 5], q ? 0.8 : 1.15]); }
      else if (k < 0.48) { lamp(wall.clone().setY(2.6), ICE[i % 3], 1.7, 6.5); soft(wall.clone().setY(2.2), ICE[i % 3], 8, 0.3); for (let j = 0; j < 9; j++) cryst.push([wall.clone().add(V(rand(-1.5, 1.5), 0, rand(-1.5, 1.5))), rand(0.8, 3.4), ICE[j % 3], sd, f]); }
      else { const col = GEM[i % 6]; lamp(wall.clone().setY(3), col, 1.9, 6.5); soft(wall.clone().setY(3), col, 8, 0.3); for (let j = 0; j < 10; j++) { const up = rand(0.15, 1.2), p = f.pos.clone().addScaledVector(f.side, sd * Math.cos(up) * (W - 0.5)).setY(1.6 + Math.sin(up) * (H - 2.4)).addScaledVector(f.tan, rand(-2.4, 2.4)); cryst.push([p, 0, j % 3 ? col : GEM[j % 6]]); } }
      if (thai) for (let j = 0; j < 5; j++) { const up = rand(0.5, 2.6), L = rand(1.2, 3.4), p = f.pos.clone().addScaledVector(f.side, Math.cos(up) * (W - 0.6)).setY(1.6 + Math.sin(up) * (H - 2.2)).addScaledVector(f.tan, rand(-3, 3)); solid.add(new THREE.CylinderGeometry(0.035, 0.035, L, 4), '#3f7a3a', p.x, p.y - L / 2, p.z); for (let q = 0.2; q < L; q += 0.34) leaves.push([p.x, p.y - q, p.z, q]); }
    }
    // a waterfall in the gem tunnels
    if (!thai) { const f = seg.frame(a + dir * len * 0.62), sd = ri ? 1 : -1, p = f.pos.clone().addScaledVector(f.side, sd * (W - 1.1)); waterfall(scene, p, Math.atan2(-f.side.x * sd, -f.side.z * sd), 4.4, 7.2, lamps); }
  });

  // The hall: lights first, then the rock they shine on
  const hall = (x, y, z) => V(HALL.x + x, y, HALL.z + z);
  for (let i = 0; i < 14; i++) { const t = i / 14 * 6.283 + 0.2, x = Math.cos(t) * (HALL.rx - 5), z = Math.sin(t) * (HALL.rz - 6), p = hall(x, 2.5, z), col = x > 0 ? [ICE[i % 3], GEM[i % 6]][i % 2] : [LAN[i % 5], '#7fe08a'][i % 2]; if (runs.some(r => r.near(p.x, p.z)[0] < 8) || Math.abs(p.x + 188) < 9) continue; lamp(p, col, 1.8, 10); soft(p, col, 12, 0.26); for (let j = 0; j < 12; j++) cryst.push([p.clone().add(V(rand(-2.6, 2.6), -2.6, rand(-2.6, 2.6))), rand(1, 5.5), j % 3 ? col : ICE[j % 3], 0]); }
  for (const [x, z] of [[4, -13], [-4, -13], [11, 2], [-11, 2], [11, 18], [-11, 18]]) lamp(hall(x, 9, z), '#ffcf8a', 1.2, 13);
  lamp(hall(0, 19, 6), '#ffd9a0', 2.4, 17);
  waterfall(scene, hall(HALL.rx - 4.4, 0, 3), -Math.PI / 2, 9, 20, lamps);
  const dome = new THREE.SphereGeometry(1, 96, 30, 0, Math.PI * 2, 0, Math.PI / 2 + 0.02); dome.scale(HALL.rx, HALL.h, HALL.rz); dome.translate(HALL.x, 0, HALL.z);
  const blocked = m => runs.some(r => { const [d, s] = r.near(m.x, m.z); return d < W - 0.7 && m.y < 1.6 + Math.sqrt(Math.max(0, 1 - (d / W) ** 2)) * (H - 2.2) && Math.abs(s - r.b) < 26; });
  const domeColor = (p, c) => c.set(p.x > HALL.x ? '#6d72b5' : '#7a8f78').lerp(new THREE.Color('#5d4f94'), smooth(4, 24, p.y));
  scene.add(litRock(pick(dome, m => !blocked(m), p => { const k = lump(p) * 1.5 * Math.min(1, p.y / 3); p.x += k * 0.8; p.z += k * 0.8; p.y += k * 0.5; }), domeColor, lamps, 0.42));
  const floor = new THREE.PlaneGeometry(HALL.rx * 2 + 4, HALL.rz * 2 + 4, 52, 68); floor.rotateX(-Math.PI / 2); floor.translate(HALL.x, -0.22, HALL.z); scene.add(litRock(pick(floor, m => inHall(m, 1.02)), (p, c) => c.set('#8d83ad').multiplyScalar(0.8 + 0.25 * hash(Math.round(p.x / 2), 0, Math.round(p.z / 2))), lamps, 0.4));
  runs.forEach((run, i) => {
    const { seg, a, b, thai, near } = run, lo = Math.min(a, b) - (run.dir < 0 ? 3 : 0), hi = Math.max(a, b) + (run.dir > 0 ? 3 : 0), twin = runs[i < 2 ? (i ? 3 : 2) : i - 2], prof = [...arch(W, H), [W * 0.5, -0.24], [0, -0.24], [-W * 0.5, -0.24], [-W, -0.3]];
    const color = (p, c) => { const [, s] = near(p.x, p.z), k = Math.abs(s - a) / run.len; if (p.y < 0) return c.set(thai ? '#a58468' : '#8f8ab8'); if (thai) return c.set('#a77a5c').lerp(new THREE.Color('#5f8f52'), hash(Math.round(p.x), Math.round(p.y), Math.round(p.z)) > 0.55 ? 0.7 : 0.1); return c.set('#9fc4ee').lerp(new THREE.Color('#7f63bd'), smooth(0.36, 0.6, k)); };
    scene.add(litRock(pick(sweep(seg, prof, lo, hi), m => !inHall(m, 0.95) && !(twin.near(m.x, m.z)[0] < W - 1.4 && m.y > 0.2 && m.y < H - 1.5 && Math.min(...[twin.b].map(q => V(m.x, 0, m.z).distanceTo(twin.seg.at(q, V())))) < 24), bends), color, lamps, 0.34));
  });

  // Instanced sparkle
  const o = new THREE.Object3D(), col = new THREE.Color(), many = (geo, mat, list, set) => { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((q, i) => { o.rotation.set(0, 0, 0); o.scale.setScalar(1); set(q, i); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (typeof q[1] === 'string' || typeof q[2] === 'string') m.setColorAt(i, col.set(typeof q[1] === 'string' ? q[1] : q[2])); }); m.computeBoundingSphere(); m.raycast = () => {}; scene.add(m); return m; };
  const bright = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.2, 2.2) }), gemMat = new THREE.MeshStandardMaterial({ roughness: 0.12, metalness: 0.1, flatShading: true, emissive: '#ffffff', emissiveIntensity: 0.12, envMapIntensity: 2.2 });
  gemMat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = diffuseColor.rgb * .55 + pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.) * diffuseColor.rgb;'); };
  many(new THREE.SphereGeometry(0.13, 8, 6), bright, beads, q => o.position.copy(q[0]));
  const ck = new THREE.CylinderGeometry(0.42, 0.55, 0.8, 6).toNonIndexed(); { const tip = new THREE.ConeGeometry(0.42, 0.42, 6).toNonIndexed(); tip.translate(0, 0.61, 0); const P = [...ck.attributes.position.array, ...tip.attributes.position.array]; ck.dispose(); var crystal = new THREE.BufferGeometry(); crystal.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); crystal.translate(0, 0.4, 0); crystal.computeVertexNormals(); }
  many(crystal, gemMat, cryst.filter(q => q[1]), (q, i) => { o.position.copy(q[0]).setY(-0.3); o.scale.set(0.35 + q[1] * 0.14, q[1], 0.35 + q[1] * 0.14); o.rotation.set((i * 7 % 11 - 5) * 0.07, i, (i * 5 % 11 - 5) * 0.07); });
  many(new THREE.OctahedronGeometry(0.42), gemMat, cryst.filter(q => !q[1]), (q, i) => { o.position.copy(q[0]); o.scale.setScalar(0.55 + (i * 7 % 10) * 0.09); o.rotation.set(i, i * 2, 0); });
  many(new THREE.SphereGeometry(0.62, 14, 10).scale(1, 0.82, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.5, 1.5) }), lanterns, q => { o.position.copy(q[0]); o.scale.setScalar(q[2]); });
  for (const [p, , s] of lanterns) { solid.add(new THREE.CylinderGeometry(0.2 * s, 0.2 * s, 0.1, 8), '#7a3b20', p.x, p.y + 0.52 * s, p.z).add(new THREE.CylinderGeometry(0.2 * s, 0.2 * s, 0.1, 8), '#7a3b20', p.x, p.y - 0.52 * s, p.z).add(new THREE.CylinderGeometry(0.015, 0.015, 2.4, 4), '#3b2a2a', p.x, p.y + 1.7 * s, p.z).add(new THREE.CylinderGeometry(0.03, 0.07, 0.5, 5), '#ffd34e', p.x, p.y - 0.82 * s, p.z); }
  many(new THREE.SphereGeometry(0.2, 5, 4).scale(1, 0.35, 0.6), new THREE.MeshStandardMaterial({ color: '#5fae54', roughness: 0.7 }), leaves, (q, i) => { o.position.set(q[0] + Math.sin(i * 2.4) * 0.13, q[1], q[2] + Math.cos(i * 2.4) * 0.13); o.rotation.set(0.5, i * 2.4, 0); });
  const twinkle = []; for (let i = 0; i < 520; i++) { const y = rand(0.3, 0.99), t = rand(6.283), k = Math.sqrt(1 - y * y) * 0.95; twinkle.push([hall(Math.cos(t) * k * HALL.rx, y * HALL.h * 0.95, Math.sin(t) * k * HALL.rz), ['#ffffff', '#bfe6ff', '#ffe6a8', '#ffc4ee'][i % 4]]); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(twinkle.flatMap(q => q[0].toArray()), 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(twinkle.flatMap(q => col.set(q[1]).toArray()), 3));
  const starry = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.9, map: glow('#fff', 1).material.map, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); starry.raycast = () => {}; scene.add(starry);

  const station = buildStation(scene, solid, shine, soft);
  scene.add(solid.mesh(), shine.mesh(glowMat));
  scene.traverse(q => { if (q.isMesh && q.material.isMeshBasicMaterial) q.castShadow = false; });
  return { darks, station, update(t) { fallMat.uniforms.t.value = t; starry.material.opacity = 0.75 + 0.25 * Math.sin(t * 1.7); station.update(t); } };
}

function buildStation(scene, k, w, soft) {
  const B = '#ffd34e', P1 = -181.6, P2 = -198.4;
  const roofed = (cx, thai) => {
    const s = thai ? -1 : 1, near = cx - s * 3.1, back = cx + s * 2.7; // `near` is the edge beside the train
    k.add(slab(6.2, 0.9, 49), thai ? '#8a6b52' : '#8c84a8', cx, 0.2, 6, { pbr: [0.95, 0, 0] });
    for (let i = 0; i < 6; i++) for (let j = 0; j < 49; j++) k.add(slab(0.98, 0.06, 0.96), thai ? ((i + j) % 2 ? '#c9683f' : '#dc8450') : (i + j) % 2 ? '#d9d3ee' : '#a9a1cc', cx - 2.5 + i, 0.67, -18 + j, { pbr: [0.45, 0, 0.1] });
    for (let j = 0; j < 49; j++) k.add(slab(0.24, 0.12, 1), thai ? (j % 2 ? B : '#2f8f5b') : j % 2 ? '#ffffff' : '#e02f48', near + s * 0.1, 0.69, -18 + j);
    for (let j = 0; j < 7; j++) { const z = -9 + j * 6; if (z > 5) continue; k.add(cyl(0.06, 0.09, 3.6, 10), thai ? '#7a3b20' : '#2d294d', back, 2.4, z).add(ball(0.12, 10), B, back, 4.3, z); w.add(ball(0.32, 14), thai ? '#ff9a3c' : '#ffb95a', back, 4.75, z, { s: [1, 1.15, 1] }); soft(V(back, 4.75, z), thai ? '#ff9a3c' : '#ffb95a', 5, 0.35); }
    // a long roof over the café or the fruit market
    const z0 = 7, z1 = 29; for (let z = z0; z <= z1; z += 5.5) for (const x of [back, near + s * 1.5]) k.add(cyl(0.12, 0.15, 4.6, 12), thai ? '#a3402c' : '#ffffff', x, 2.95, z).add(cyl(0.2, 0.24, 0.35, 12), B, x, 0.9, z).add(cyl(0.22, 0.14, 0.3, 12), B, x, 5.15, z);
    if (thai) {
      for (let n = 0; n < 3; n++) { const L = 25 - n * 6, W0 = 7 - n * 1.5, y = 5.3 + n * 1.35; k.add(prism(W0, 2 - n * 0.2, L), ['#c8472f', '#2f8f5b', '#e07a2c'][n], cx, y, 18, { pbr: [0.35, 0.1, 0.1] }).add(slab(W0 + 0.25, 0.12, L + 0.2), B, cx, y, 18); for (const e of [-1, 1]) { const z = 18 + e * (L / 2 + 0.06); for (const q of [-1, 1]) { k.add(slab(0.18, Math.hypot(W0 / 2, 2 - n * 0.2) + 0.2, 0.18), B, cx + q * W0 / 4, y + 1 - n * 0.1, z, { r: [0, 0, q * Math.atan2(W0 / 2, 2 - n * 0.2)] }).add(cone(0.12, 0.9, 8), B, cx + q * (W0 / 2 + 0.15), y + 0.35, z, { r: [0, 0, -q * 0.7] }); } k.add(cone(0.14, 1.5, 8), B, cx, y + 2.6 - n * 0.2, z + e * 0.25, { r: [e * 0.35, 0, 0] }); } }
    } else {
      for (let i = 0; i < 25; i++) k.add(slab(6.8, 0.14, 1), i % 2 ? '#ffffff' : '#e02f48', cx, 5.55, 6 + i, { r: [0, 0, 0.1], pbr: [0.8, 0, 0.1] }).add(cyl(0.5, 0.5, 0.1, 16), i % 2 ? '#ffffff' : '#e02f48', near + s * 0.0, 5.2, 6 + i, { r: [0, 0, Math.PI / 2] });
      for (const z of [6, 30]) k.add(slab(7, 0.24, 0.3), B, cx, 5.6, z, { r: [0, 0, 0.1] });
    }
    for (let j = 0; j <= 44; j++) w.add(new THREE.SphereGeometry(0.1, 6, 5), (thai ? ['#ffb648', '#ff7a4a', '#ffd76a'] : ['#ff5470', '#ffd34d', '#5fe08a', '#5cb8ff'])[j % (thai ? 3 : 4)], near + s * 0.3, 4.9 - Math.abs(Math.sin(j / 44 * Math.PI * 4)) * 0.45, 7 + j / 2);
    for (const z of [9.7, 15.2, 20.7, 26.2]) { w.add(ball(0.24, 12), '#ffc878', cx, 4.7, z); k.add(cyl(0.02, 0.02, 0.7, 6), '#2d294d', cx, 5.2, z); soft(V(cx, 4.6, z), '#ffc070', 5, 0.3); }
  };
  roofed(P1, false); roofed(P2, true);
  // Café on platform 1: counter, cups, cakes, three round tables with stools
  k.add(box(1.2, 1.2, 6.4, 0.08), '#7a4532', P1 + 2, 1.3, 24).add(box(1.5, 0.12, 6.7, 0.05), '#fff0d8', P1 + 2, 1.95, 24); for (let i = 0; i < 9; i++) k.add(cyl(0.11, 0.09, 0.2, 14), i % 2 ? '#e33b4e' : '#fff6e3', P1 + 1.7, 2.12, 21.4 + i * 0.6).add(ball(0.17, 10), ['#c17a43', '#ff9ac0', '#8a5231'][i % 3], P1 + 2.25, 2.1, 21.6 + i * 0.6, { s: [1, 0.7, 1] });
  const seats = []; for (const z of [10.4, 14.4, 18.4]) { k.add(cyl(0.75, 0.75, 0.09, 28), '#fff0d8', P1 + 0.9, 1.55, z).add(cyl(0.08, 0.1, 0.85, 10), '#7a4532', P1 + 0.9, 1.12, z).add(cyl(0.4, 0.45, 0.07, 18), '#7a4532', P1 + 0.9, 0.73, z); for (const q of [-1, 1]) { k.add(cyl(0.12, 0.09, 0.2, 14), q > 0 ? '#2fa36b' : '#e33b4e', P1 + 0.7, 1.7, z + q * 0.36).add(cyl(0.095, 0.095, 0.02, 12), '#5b3222', P1 + 0.7, 1.8, z + q * 0.36).add(cyl(0.38, 0.32, 0.22, 18), '#e33b4e', P1 + 0.5, 0.85, z + q * 1.35); seats.push(V(P1 + 0.5, 0.96, z + q * 1.35)); } }
  // Fruit and flower market on platform 2
  const FRUIT = ['#ffb52e', '#e33b4e', '#8fc93a', '#ff8a3c', '#a565d8']; for (let n = 0; n < 3; n++) { const z = 11.5 + n * 6.4, x = P2 - 1.7; k.add(box(1.5, 0.9, 4.6, 0.05), '#a5683f', x, 1.15, z); for (let c = 0; c < 4; c++) { const zz = z - 1.65 + c * 1.1; k.add(box(1.3, 0.14, 1, 0.03), '#d9a873', x, 1.68, zz); for (let i = 0; i < 9; i++) k.add(ball(0.17, 9), FRUIT[(c + n) % 5], x - 0.38 + (i % 3) * 0.38, 1.84 + (i === 4 ? 0.12 : 0), zz - 0.3 + Math.floor(i / 3) * 0.3); } for (let c = 0; c < 6; c++) for (let i = 0; i < 7; i++) k.add(ball(0.09, 6), i > 5 ? '#e33b4e' : c % 2 ? '#fff6e3' : '#ffb52e', x + 0.95, 2.9 - i * 0.16, z - 1.8 + c * 0.72); k.add(cyl(0.03, 0.03, 4.6, 6), '#7a3b20', x + 0.95, 3, z, { r: [Math.PI / 2, 0, 0] }); }
  bench(k, P1 + 1.9, 0.72, -2, -Math.PI / 2); bench(k, P2 - 1.9, 0.72, -2, Math.PI / 2); bench(k, P2 - 1.9, 0.72, 2.6, Math.PI / 2); bench(k, P1 + 1.9, 0.72, 2.6, -Math.PI / 2);
  // The footbridge, with stairs down to both platforms
  const Y = 6.7, Z = -13.4, IRON = '#24584a'; k.add(box(23.4, 0.3, 3.2, 0.06), '#a5683f', -190, Y - 0.2, Z); for (let i = 0; i < 38; i++) k.add(slab(0.56, 0.06, 3), i % 2 ? '#b98556' : '#a5744a', -201.3 + i * 0.61, Y - 0.02, Z);
  for (const z of [Z - 1.6, Z + 1.6]) { for (let i = 0; i <= 24; i++) { const x = -201.6 + i * 0.967; if (z > Z && (Math.abs(x - P1 - 0.9) < 1.3 || Math.abs(x - P2 + 0.9) < 1.3)) continue; k.add(cyl(0.045, 0.045, 1.05, 6), IRON, x, Y + 0.5, z).add(ball(0.08, 8), B, x, Y + 1.08, z); } if (z < Z) k.add(cyl(0.06, 0.06, 23.2, 8), B, -190, Y + 1, z, { r: [0, 0, Math.PI / 2] }); else k.add(cyl(0.06, 0.06, 15.8, 8), B, -190, Y + 1, z, { r: [0, 0, Math.PI / 2] }); k.add(new THREE.TorusGeometry(9, 0.16, 8, 40, Math.PI * 0.62), IRON, -190, Y - 5.4, z, { r: [0, 0, Math.PI * 0.19], s: [1, 0.5, 1] }); }
  for (const x of [P1 + 2.4, P2 - 2.4, P1 - 1.6, P2 + 1.6]) k.add(cyl(0.2, 0.26, 6.2, 12), IRON, x, 3.6, Z).add(cyl(0.34, 0.4, 0.4, 12), B, x, 0.9, Z);
  for (const [x, col] of [[P1 + 0.9, '#e02f48'], [P2 - 0.9, '#2f8f5b']]) { const n = 17, z0 = 0.4, z1 = Z + 1.7; for (let i = 0; i < n; i++) { const q = (i + 1) / n; k.add(slab(2.1, 0.14, 0.78), i % 2 ? '#d9cfe8' : col, x, 0.7 + (Y - 0.7) * q, z0 + (z1 - z0) * q); } const len = Math.hypot(z1 - z0, Y - 0.7), t = Math.atan2(Y - 0.7, z0 - z1); for (const s of [-1.1, 1.1]) { k.add(slab(0.12, 0.5, len), IRON, x + s, (Y + 0.7) / 2, (z0 + z1) / 2, { r: [t, 0, 0] }).add(slab(0.1, 0.1, len), B, x + s, (Y + 0.7) / 2 + 1.05, (z0 + z1) / 2, { r: [t, 0, 0] }); for (let i = 0; i <= 6; i++) k.add(cyl(0.04, 0.04, 1.1, 6), IRON, x + s, 1.2 + (Y - 0.7) * i / 6, z0 + (z1 - z0) * i / 6); } }
  // The big clock on its arch, which shows the real time
  const cy = Y + 5.2; k.add(new THREE.TorusGeometry(3.4, 0.22, 10, 40, Math.PI), IRON, -190, Y + 0.6, Z, { s: [1, 1.05, 1] }).add(cyl(2.35, 2.35, 0.9, 48), '#7a4532', -190, cy, Z, { r: [Math.PI / 2, 0, 0] }).add(cone(0.5, 1.6, 8), B, -190, cy + 3, Z).pair(ball(0.28), B, 0, 0, 0); k.parts.splice(-2); for (const s of [-1, 1]) { k.add(torus(2.3, 0.2, 12, 56), B, -190, cy, Z + s * 0.46); w.add(cyl(2.15, 2.15, 0.06, 48), '#8a7446', -190, cy, Z + s * 0.45, { r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.add(slab(0.12, i % 3 ? 0.24 : 0.46, 0.05), '#2d294d', -190 + Math.sin(a) * 1.75, cy + Math.cos(a) * 1.75, Z + s * 0.51, { r: [0, 0, -a] }); } }
  soft(V(-190, cy, Z + 1.5), '#ffe0a0', 9, 0.25);
  const hands = []; for (const s of [-1, 1]) for (const [len, th, kind] of [[1.1, 0.17, 'h'], [1.65, 0.11, 'm']]) { const m = new Kit().add(slab(th, len, 0.05), '#e02f48', 0, len / 2 - 0.15, 0).mesh(); m.position.set(-190, cy, Z + s * (kind === 'h' ? 0.56 : 0.62)); scene.add(m); hands.push([m, s, kind]); }
  const name = sign('Mountain Station', 7); name.position.set(-190, Y - 1, Z + 1.75); scene.add(name); const n1 = sign('1  Snow Land', 3.4), n2 = sign('2  Thailand', 3.4); n1.position.set(P1 + 0.2, 4.35, 6.6); n2.position.set(P2 - 0.2, 4.35, 6.6); for (const n of [name, n1, n2]) { const b = n.clone(); b.rotation.y = Math.PI; b.position.z -= n === name ? 3.5 : 0.1; scene.add(n, b); n.position.z += 0.02; }
  // A ring of lanterns hangs from the middle of the dome
  k.add(torus(5, 0.16, 8, 56), B, -190, 17.5, 11, { r: [Math.PI / 2, 0, 0] }).add(torus(2.8, 0.12, 8, 40), B, -190, 19.6, 11, { r: [Math.PI / 2, 0, 0] }).add(cyl(0.07, 0.07, 13, 6), '#2d294d', -190, 25, 11); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = i % 2 ? 5 : 2.8, y = i % 2 ? 16.9 : 19; w.add(ball(0.45, 12), ['#ffd08a', '#ff9a5a', '#ffe6b0', '#ffb0c0'][i % 4], -190 + Math.cos(a) * r, y, 11 + Math.sin(a) * r, { s: [1, 1.25, 1] }); k.add(cyl(0.03, 0.03, 2.4, 4), B, -190 + Math.cos(a) * r * 0.75, 20.6, 11 + Math.sin(a) * r * 0.75, { r: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9] }); } soft(V(-190, 18, 11), '#ffcf90', 24, 0.35);
  // The engineer's way from one engine to the other
  const walk = [V(-184.6, 1.9, -7.2), V(-183, 0.75, -5.5), V(-180.7, 0.75, 1), V(-180.7, Y + 0.05, Z + 1.7), V(-181, Y + 0.05, Z), V(-199, Y + 0.05, Z), V(-199.3, Y + 0.05, Z + 1.7), V(-199.3, 0.75, 1), V(-197, 0.75, -5.5), V(-195.4, 1.9, -7.2)];
  return { seats, walk, update() { const d = new Date(), m = d.getMinutes() + d.getSeconds() / 60; for (const [h, s, kind] of hands) h.rotation.z = -s * (kind === 'h' ? (d.getHours() % 12 + m / 60) / 12 : m / 60) * Math.PI * 2; } };
}

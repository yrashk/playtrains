// The railway: segments joined into a loop with two switches.
import * as THREE from 'three';
import { Kit, box, cyl, ball, solidMat, glow } from './kit.js';

const UP = new THREE.Vector3(0, 1, 0);
const v = (x, y, z) => new THREE.Vector3(x, y, z);

/** Smooth curve through points, with given directions at both ends. */
function curve(points, dirA, dirB) {
  const n = points.length, L = [], raw = [];
  for (let i = 0; i < n - 1; i++) L.push(points[i].distanceTo(points[i + 1]));
  const dir = points.map((p, i) => {
    if (i === 0) return dirA.clone().normalize();
    if (i === n - 1) return dirB.clone().normalize();
    const a = p.clone().sub(points[i - 1]).divideScalar(L[i - 1]);
    return a.add(points[i + 1].clone().sub(p).divideScalar(L[i])).normalize();
  });
  for (let i = 0; i < n - 1; i++) for (let k = i ? 1 : 0; k <= 40; k++) {
    const t = k / 40, t2 = t * t, t3 = t2 * t;
    raw.push(v(0, 0, 0)
      .addScaledVector(points[i], 2 * t3 - 3 * t2 + 1).addScaledVector(dir[i], (t3 - 2 * t2 + t) * L[i])
      .addScaledVector(points[i + 1], -2 * t3 + 3 * t2).addScaledVector(dir[i + 1], (t3 - t2) * L[i]));
  }
  return raw;
}

class Segment {
  constructor(name, points, dirA, dirB, raw = curve(points, dirA, dirB)) {
    this.name = name;
    const cum = [0];
    for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + raw[i].distanceTo(raw[i - 1]));
    this.length = cum.at(-1);
    this.count = Math.round(this.length / 0.5);
    this.step = this.length / this.count;
    this.pts = [];
    for (let i = 0, j = 0; i <= this.count; i++) {
      const s = Math.min(i * this.step, this.length);
      while (j < raw.length - 2 && cum[j + 1] < s) j++;
      this.pts.push(raw[j].clone().lerp(raw[j + 1], (s - cum[j]) / (cum[j + 1] - cum[j])));
    }
    this.tan = this.pts.map((p, i) => i === 0 ? dirA.clone().normalize() : i === this.count ? dirB.clone().normalize()
      : this.pts[i + 1].clone().sub(this.pts[i - 1]).normalize());
  }
  at(s, pos, tan) {
    const f = Math.min(this.count - 1e-6, Math.max(0, s / this.step)), i = Math.floor(f);
    pos.lerpVectors(this.pts[i], this.pts[i + 1], f - i);
    if (tan) tan.lerpVectors(this.tan[i], this.tan[i + 1], f - i).normalize();
    return pos;
  }
  /** Which way is up here (the mountain line banks and loops), and the way the train is heading over the ground. */
  up(s, out) { if (!this.ups) return out.copy(UP); const f = Math.min(this.count - 1e-6, Math.max(0, s / this.step)), i = Math.floor(f); return out.lerpVectors(this.ups[i], this.ups[i + 1], f - i).normalize(); }
  head(s, out) { if (this.loop && s > this.loop[0] && s < this.loop[1]) return out.copy(this.loopHead); this.at(s, v(), out); out.y = 0; return out.normalize(); }
  frame(s) {
    const pos = v(), tan = v(), up = this.up(s, v()), flat = this.head(s, v()); this.at(s, pos, tan);
    // `side` points to the inside of the loop
    return { pos, tan, up, side: v().crossVectors(this.ups ? up : UP, this.ups ? tan : flat).normalize(), angle: Math.atan2(flat.x, flat.z) };
  }
  nearest(x, z) {
    let best = 0, bd = 1e9;
    this.pts.forEach((p, i) => { const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; best = i; } });
    return best * this.step;
  }
}

// --- Map -------------------------------------------------------------------
const N1 = v(34, 0, 37), d1 = v(0.97, 0, -0.25);
const N2 = v(42, 1, -24), d2 = v(-0.84, 0.04, -0.54);
const N3 = v(-8, 2, -44), d3 = v(-1, 0, 0);
const N4 = v(-48, 0, 16), d4 = v(0.6, 0, 0.8);

// Where the mountain line leaves the pond and comes back in by the forest
const Q = v(75, 0.2, -7), dq = v(-0.646, 0, -0.763), R = v(-77, 2, -12), dr = v(0.137, -0.06, 0.99);

/** Climb, summit, big drop, a loop, hills and a dive into the forest. */
function mountainLine() {
  const enter = v(30, 4.6, -69), west = v(-1, 0, 0), rad = 9, shift = -4.8;
  const raw = curve([Q, v(70, 2, -21), v(75, 6.5, -36), v(88, 14, -48), v(99, 24, -61), v(98, 34, -76), v(84, 39, -86), v(68, 31, -83), v(55, 13, -75), v(43, 5, -69.5), enter], dq, west), i0 = raw.length;
  const flag = raw.map(() => null);
  for (let i = 1; i <= 90; i++) { const a = i / 90 * Math.PI * 2, k = i / 90; raw.push(enter.clone().addScaledVector(west, Math.sin(a) * rad).add(v(0, (1 - Math.cos(a)) * rad, shift * k * k * (3 - 2 * k)))); flag.push(v(Math.sin(a), Math.cos(a), 0)); }
  const out = enter.clone().add(v(0, 0, shift)), tail = curve([out, v(15, 10, -76), v(-3, 21, -83), v(-20, 28, -88), v(-38, 22, -82), v(-51, 12, -71), v(-60, 12.5, -60), v(-68, 8, -50), v(-79, 9, -41), v(-83, 4, -27), R], west, dr).slice(1);
  raw.push(...tail); tail.forEach(() => flag.push(null));
  const m = new Segment('M', null, dq, dr, raw), len = [0]; for (let i = 1; i < raw.length; i++) len.push(len[i - 1] + raw[i].distanceTo(raw[i - 1]));
  m.loop = [len[i0 - 1], len[i0 + 89]]; m.loopHead = west;
  // Bank into the curves, level out for the ends and the loop
  const lean = m.pts.map((_, i) => { const a = m.tan[Math.max(0, i - 4)], b = m.tan[Math.min(m.count, i + 4)], k = b.clone().sub(a).divideScalar(8 * m.step); k.y = 0; return k.length() > 0.09 ? k.setLength(0.09) : k; });
  let j = 0; m.ups = m.pts.map((_, i) => {
    const s = i * m.step; if (s > m.loop[0] && s < m.loop[1]) { while (len[j + 1] < s) j++; const a = flag[j] ?? UP, b = flag[j + 1] ?? UP; return a.clone().lerp(b, (s - len[j]) / (len[j + 1] - len[j])).normalize(); }
    const k = v(); let n = 0; for (let q = -14; q <= 14; q++) if (lean[i + q]) { k.add(lean[i + q]); n++; }
    const room = Math.min(s, m.length - s, Math.abs(s - m.loop[0]), Math.abs(s - m.loop[1])) / 14;
    return v(0, 1, 0).addScaledVector(k, 9 / n * Math.min(1, room)).normalize();
  });
  return m;
}

export const segs = {
  A: new Segment('A', [N4, v(-36, 0, 30), v(-18, 0, 40), v(0, 0, 42), v(18, 0, 41.5), N1], d4, d1),
  B0: new Segment('B0', [N1, v(47, 0, 27), v(55, 0, 8), v(53, 0.5, -10), N2], d1, d2),
  B1: new Segment('B1', [N1, v(54, 0, 34), v(72, 0, 24), v(80, 0, 6), Q], d1, dq),
  B2: new Segment('B2', [Q, v(60, 0.6, -16), N2], dq, d2),
  C: new Segment('C', [N2, v(24, 2, -37), v(8, 2, -43), N3], d2, d3),
  D0: new Segment('D0', [N3, v(-28, 1.9, -39), v(-43, 1.2, -24), v(-52, 0.5, -4), N4], d3, d4),
  D1: new Segment('D1', [N3, v(-30, 2.4, -46), v(-54, 3, -45), v(-72, 3, -31), R], d3, dr),
  D2: new Segment('D2', [R, v(-67, 0.7, 5), N4], dr, d4),
  M: mountainLine(),
};
/** state 0 = inner route (left), 1 = outer route (right) */
export const switches = [
  { from: segs.A, options: [segs.B0, segs.B1], state: 0 },
  { from: segs.C, options: [segs.D0, segs.D1], state: 0 },
  { from: segs.B1, options: [segs.B2, segs.M], state: 0 },
];
const pick = sw => sw.options[sw.state];
const { A, B0, B1, B2, C, D0, D1, D2, M } = segs;
A.next = () => pick(switches[0]); C.next = () => pick(switches[1]); B1.next = () => pick(switches[2]);
B0.next = B2.next = () => C; D0.next = D2.next = () => A; D1.next = M.next = () => D2;
B0.prev = B1.prev = () => A; D0.prev = D1.prev = () => C; B2.prev = M.prev = () => B1; D2.prev = () => (switches[2].state ? M : D1);
C.prev = () => (switches[0].state ? B2 : B0); A.prev = () => (switches[1].state ? D2 : D0);

/** The rails the train is standing on; grows ahead and behind as it moves. */
export class Path {
  constructor(seg, s) { this.list = [{ seg, start: 0 }]; this.d = s; }
  update(front, back) {
    const l = this.list, lo = this.d - back, hi = this.d + front;
    while (l.length > 1 && l.at(-1).start > hi) l.pop();
    while (l.length > 1 && l[1].start < lo) l.shift();
    while (l.at(-1).start + l.at(-1).seg.length < hi) l.push({ seg: l.at(-1).seg.next(), start: l.at(-1).start + l.at(-1).seg.length });
    while (l[0].start > lo) { const seg = l[0].seg.prev(); l.unshift({ seg, start: l[0].start - seg.length }); }
  }
  locate(d) { let e = this.list[0]; for (const k of this.list) if (k.start <= d) e = k; return e; }
  at(d, pos, tan) { const e = this.locate(d); return e.seg.at(d - e.start, pos, tan); }
  up(d, out) { const e = this.locate(d); return e.seg.up(d - e.start, out); }
  head(d, out) { const e = this.locate(d); return e.seg.head(d - e.start, out); }
  /** Distance from the head to a point on a segment, if the train is on or near it. */
  offsetTo(seg, s) { const e = this.list.findLast(k => k.seg === seg); return e ? this.d - (e.start + s) : null; }
  nextSwitch() {
    const e = this.locate(this.d); let dist = e.start + e.seg.length - this.d, seg = e.seg;
    for (let i = 0; i < 3; i++) {
      const sw = switches.find(k => k.from === seg);
      if (sw) return { sw, dist };
      seg = seg.next(); dist += seg.length;
    }
  }
}

/** Pull a cross-section along the track. Profile runs left to right for upward faces. */
export function sweep(seg, profile, from = 0, to = seg.length) {
  const n = Math.max(1, Math.ceil((to - from) / 0.6)), m = profile.length, P = [], I = [];
  for (let i = 0; i <= n; i++) {
    const f = seg.frame(from + (to - from) * i / n);
    for (const [x, y] of profile) P.push(f.pos.x + f.side.x * x + f.up.x * y, f.pos.y + f.side.y * x + f.up.y * y, f.pos.z + f.side.z * x + f.up.z * y);
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) {
    const a = i * m + j, b = a + 1, c = a + m, d = c + 1;
    I.push(a, c, b, b, c, d);
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  g = g.toNonIndexed(); g.computeVertexNormals();
  return g;
}

const samples = Object.values(segs).filter(s => s !== segs.M).flatMap(s => s.pts.filter((_, i) => i % 3 === 0)), high = segs.M.pts.filter((_, i) => i % 3 === 0);
/** The village line, which the snow follows. */
export function nearBase(x, z) {
  let d = 1e9, w = 0, y = 0;
  for (const p of samples) {
    const q = (p.x - x) ** 2 + (p.z - z) ** 2, k = 1 / (q * q + 0.01);
    if (q < d) d = q; w += k; y += p.y * k;
  }
  return { dist: Math.sqrt(d), y: y / w };
}
export function nearTrack(x, z) { const t = nearBase(x, z); let d = t.dist ** 2; for (const p of high) d = Math.min(d, (p.x - x) ** 2 + (p.z - z) ** 2); t.dist = Math.sqrt(d); return t; }
/** The mountain line stands on trestles; hills that would swallow it are cut back. */
export function cutting(x, z) { let h = 1e9; for (const p of high) { const d = Math.hypot(p.x - x, p.z - z); if (d < 30) h = Math.min(h, p.y - 0.9 + Math.max(0, d - 3.2) * 1.3); } return h; }

export function buildTrack(scene, tappable) {
  const bed = new Kit(), rails = new Kit(), at = [];
  for (const s of Object.values(segs)) {
    if (s === segs.M) { // a candy-cane beam instead of gravel
      const n = Math.round(s.length / 1.3); for (let i = 0; i < n; i++) bed.add(sweep(s, [[-0.32, -0.1], [-0.32, 0.12], [0.32, 0.12], [0.32, -0.1], [0, -0.5], [-0.32, -0.1]], i * s.length / n, (i + 1) * s.length / n), i % 2 ? '#fffaf2' : '#e02f48', 0, 0, 0, { pbr: [0.25, 0, 0.1] });
    } else bed.add(sweep(s, [[-1.5, -0.25], [-1.1, 0.1], [1.1, 0.1], [1.5, -0.25]]), '#8d8aa6');
    for (const x of [-0.6, 0.6]) rails.add(sweep(s, [[x - 0.07, 0.15], [x - 0.07, 0.36], [x + 0.07, 0.36], [x + 0.07, 0.15]]), '#c9cede');
    const n = Math.round(s.length / 1.05);
    for (let i = 0; i < n; i++) at.push(s.frame((i + 0.5) * s.length / n));
  }
  const bm = bed.mesh(); bm.castShadow = false; scene.add(bm);
  const rm = rails.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.5 })); rm.castShadow = false; scene.add(rm);
  const ties = new THREE.InstancedMesh(box(2, 0.16, 0.42, 0.05), new THREE.MeshStandardMaterial({ color: '#7a4b33', roughness: 0.8 }), at.length);
  const o = new THREE.Object3D();
  at.forEach((f, i) => { o.position.copy(f.pos).addScaledVector(f.up, 0.12); o.up.copy(f.up); o.lookAt(o.position.clone().add(f.tan)); o.updateMatrix(); ties.setMatrixAt(i, o.matrix); });
  ties.receiveShadow = true; scene.add(ties);

  // Golden arrows on the chosen route, and a lever post she can tap
  const shape = new THREE.Shape([[0, 0.55], [0.65, -0.15], [0.65, -0.5], [0, 0.15], [-0.65, -0.5], [-0.65, -0.15]].map(p => new THREE.Vector2(...p)));
  const chev = new THREE.ShapeGeometry(shape); chev.rotateX(-Math.PI / 2); chev.rotateY(Math.PI);
  for (const sw of switches) {
    sw.arrows = sw.options.map(seg => {
      const m = new THREE.InstancedMesh(chev, new THREE.MeshBasicMaterial({ color: '#ffd34d' }), 9);
      for (let i = 0; i < 9; i++) { const f = seg.frame(2 + i * 2); o.position.copy(f.pos); o.position.y += 0.4; o.up.copy(UP); o.rotation.set(0, f.angle, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
      m.frustumCulled = false; scene.add(m); return m;
    });
    const f = sw.from.frame(sw.from.length - 1), g = new THREE.Group();
    g.position.copy(f.pos).addScaledVector(f.side, 3.4); g.rotation.y = f.angle;
    g.add(new Kit().add(cyl(0.55, 0.7, 0.3), '#5b5f86', 0, 0.1).add(cyl(0.12, 0.12, 3), '#f4f1ff', 0, 1.6).add(ball(0.2), '#e33b4e', 0, 3.1).mesh());
    const arrow = new Kit().add(box(0.5, 0.5, 1.4), '#ffc933', 0, 0, 0).add(new THREE.ConeGeometry(0.62, 0.9, 4), '#ffc933', 0, 0, 1.05, { r: [Math.PI / 2, Math.PI / 4, 0] }).mesh();
    arrow.position.y = 2.6; g.add(arrow); sw.arrow = arrow;
    const l = glow('#ffc933', 4, 0.5); l.position.y = 2.6; g.add(l);
    sw.post = g; scene.add(g); tappable.push(g);
  }
}

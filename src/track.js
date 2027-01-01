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
const F1 = v(58, 0, 32), dF = v(0.94, 0, -0.34); // where the way to the reindeer leaves
const G1 = v(94, 0, 53), dG = v(0.3, 0, 0.95), G2 = v(12.5, 0, 69), south = v(0, 0, -1); // where the way to the Moonport leaves it, and joins it again
const N2 = v(42, 1, -24), d2 = v(-0.84, 0.04, -0.54);
const N3 = v(-8, 2, -44), d3 = v(-1, 0, 0);
const N4 = v(-48, 0, 16), d4 = v(0.6, 0, 0.8);

// Where the mountain line leaves the pond and comes back in by the forest
const Q = v(75, 0.2, -7), dq = v(-0.646, 0, -0.763), R = v(-77, 2, -12), dr = v(0.137, -0.06, 0.99);

/** A line with a loop in it: `before` leads up to `enter`, `after` leads on from the other side of the loop, which is `shift` beside it. */
function coaster(name, from, dirA, before, enter, heading, rad, shift, after, to, dirB) {
  const raw = curve([from, ...before, enter], dirA, heading), i0 = raw.length;
  const flag = raw.map(() => null);
  for (let i = 1; i <= 90; i++) { const a = i / 90 * Math.PI * 2, k = i / 90; raw.push(enter.clone().addScaledVector(heading, Math.sin(a) * rad).add(v(0, (1 - Math.cos(a)) * rad, 0)).addScaledVector(shift, k * k * (3 - 2 * k))); flag.push(v(-heading.x * Math.sin(a), Math.cos(a), -heading.z * Math.sin(a))); }
  const tail = curve([enter.clone().add(shift), ...after, to], heading, dirB).slice(1);
  raw.push(...tail); tail.forEach(() => flag.push(null));
  const m = new Segment(name, null, dirA, dirB, raw), len = [0]; for (let i = 1; i < raw.length; i++) len.push(len[i - 1] + raw[i].distanceTo(raw[i - 1]));
  m.loop = [len[i0 - 1], len[i0 + 89]]; m.loopHead = heading;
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
/** Climb, summit, big drop, a loop, hills and a dive into the forest. */
const mountainLine = () => coaster('M', Q, dq, [v(70, 2, -21), v(75, 6.5, -36), v(88, 14, -48), v(99, 24, -61), v(98, 34, -76), v(84, 39, -86), v(68, 31, -83), v(55, 13, -75), v(43, 5, -69.5)], v(30, 4.6, -69), v(-1, 0, 0), 9, v(0, 0, -4.8), [v(15, 10, -76), v(-3, 21, -83), v(-20, 28, -88), v(-38, 22, -82), v(-51, 12, -71), v(-60, 12.5, -60), v(-68, 8, -50), v(-79, 9, -41), v(-83, 4, -27)], R, dr);

// Just before the village the line splits: left to the big tree, right to the tunnel under the great mountain
const P1 = v(-36, 0, 30), dp = v(0.775, 0, 0.632);
// Thailand: J1 out of the mountain, S2 fields or sea, J2 both meet at the river, S1 round again or home through the mountain
const J1 = v(-296, 0, -38), S2 = v(-314, 0.3, -41), J2 = v(-346, 0.3, 51), S1 = v(-296, 0, 47), west = v(-1, 0, 0), east = v(1, 0, 0), dS2 = v(-1, 0, -0.12), V3 = v(-353, 3.9, -57.6), dV3 = v(-26, 5.4, -14), V2 = v(-411, 1.2, 37), dV2 = v(0.62, 0, 0.78);
/** Lands whose rails are laid. */
const OPEN = new Set(['china', 'canada', 'california', 'ukraine', 'norway', 'snow', 'japan', 'moon', 'garden', 'core']);

export const segs = {
  A: new Segment('A', [P1, v(-18, 0, 40), v(0, 0, 42), v(18, 0, 41.5), N1], dp, d1),
  B0: new Segment('B0', [N1, v(47, 0, 27), v(55, 0, 8), v(53, 0.5, -10), N2], d1, d2),
  B1: new Segment('B1', [N1, v(46, 0, 35.4), F1], d1, dF), B1b: new Segment('B1b', [F1, v(72, 0, 24), v(80, 0, 6), Q], dF, dq),
  // The reindeer station: a loop south of the village, and beside it the rails where Fjell comes down from the stars
  E0: new Segment('E0', [F1, v(70, 0, 30.6), v(82, 0, 35), G1], dF, dG),
  E: new Segment('E', [G1, v(95, 0, 64), v(92, 0, 76), v(85, 0, 85), v(76, 0, 89.6), v(70, 0, 90), v(34, 0, 90), v(28, 0, 89.8), v(20, 0, 87), v(14, 0, 79), G2], dG, south),
  E1: new Segment('E1', [G2, v(13.5, 0, 58), v(18.5, 0, 48), v(26, 0, 40.5), N1], south, d1),
  // The Moonport: past the launch pad in the snowy valley, and beside the platform the rails where Luna comes out of the rocket
  V: new Segment('V', [G1, v(99, 0.2, 62.5), v(108.5, 0.9, 70), v(119.5, 1.5, 77), v(125, 1.6, 88), v(121, 1.6, 99), v(111, 1.6, 104), v(104, 1.6, 104), v(76, 1.6, 104), v(66, 1.5, 104.2), v(50, 0.8, 105), v(34, 0.2, 104), v(20, 0, 99.5), v(11, 0, 91), v(8.6, 0, 80), G2], dG, south),
  VY: new Segment('VY', [v(113, 1.6, 111), v(104, 1.6, 111), v(76, 1.6, 111), v(68, 1.6, 111)], v(-1, 0, 0), v(-1, 0, 0)),
  EY: new Segment('EY', [v(28, 0, 81), v(40, 0, 81), v(66, 0, 81), v(78, 0, 81)], v(1, 0, 0), v(1, 0, 0)),
  B2: new Segment('B2', [Q, v(60, 0.6, -16), N2], dq, d2),
  C: new Segment('C', [N2, v(24, 2, -37), v(8, 2, -43), N3], d2, d3),
  D0: new Segment('D0', [N3, v(-28, 1.9, -39), v(-43, 1.2, -24), v(-52, 0.5, -4), N4], d3, d4),
  D1: new Segment('D1', [N3, v(-30, 2.4, -46), v(-54, 3, -45), v(-72, 3, -31), R], d3, dr),
  D2: new Segment('D2', [R, v(-67, 0.7, 5), N4], dr, d4),
  M: mountainLine(),
  A0: new Segment('A0', [N4, P1], d4, dp),
  // Snow land, tunnel, platform 1 inside the mountain, tunnel, and back to the forest
  T: new Segment('T', [P1, v(-30.9, 0, 39.4), v(-34, 0, 49.7), v(-43.5, 0, 54.8), v(-62, 0, 52), v(-85, 0, 47), v(-108, 0, 46), v(-132, 0, 50), v(-156, 0, 57), v(-173, 0, 56), v(-184, 0, 46), v(-186.5, 0, 32), v(-186.5, 0, 28), v(-186.5, 0, -22), v(-186.5, 0, -26),
    v(-183, 0, -38), v(-172, 0, -47), v(-155, 0, -49), v(-132, 0, -42), v(-108, 0, -36), v(-97, 0.4, -34), v(-89.5, 1.1, -27.5), R], dp, dr),
  // Thailand: K1 through the mountain by platform 2, K0 and K4 shared, K2 fields and market, K3 the sea, K5 round the rice fields
  K1: new Segment('K1', [S1, v(-278, 0, 46), v(-261, 0, 46), v(-240, 0, 49), v(-222, 0, 57), v(-207, 0, 56), v(-196, 0, 46), v(-193.5, 0, 32), v(-193.5, 0, 28), v(-193.5, 0, -22), v(-193.5, 0, -26), v(-197, 0, -38), v(-208, 0, -47), v(-225, 0, -49), v(-245, 0, -42), v(-261, 0, -37), v(-278, 0, -37), J1], east, west),
  K0: new Segment('K0', [J1, S2], west, dS2),
  K2: new Segment('K2', [S2, v(-335, 0.7, -36), v(-350, 1, -22), v(-355, 1, -8), v(-355, 1, 10), v(-355, 0.8, 24), v(-359, 0.5, 38), v(-356, 0.4, 48), J2], dS2, east),
  K3a: new Segment('K3a', [S2, v(-340, 1.6, -50), V3], dS2, dV3),
  // K6 climbs a high bridge to the station above the clouds, where China's train waits, and comes down again
  K6: new Segment('K6', [V3, v(-368, 8.5, -70), v(-378, 15, -88), v(-380, 23, -108), v(-376, 32, -130), v(-372, 41, -152), v(-374, 50, -176), v(-372, 56, -198), v(-362, 59.5, -216), v(-345, 60, -225), v(-340, 60, -225), v(-300, 60, -225), v(-293, 60, -225), v(-275, 59, -218), v(-264, 55, -200), v(-262, 46, -175), v(-266, 36, -150), v(-270, 27, -125), v(-270, 18, -100), v(-272, 9, -75), v(-279, 2.5, -53), J1], dV3, west),
  K3: new Segment('K3', [V3, v(-366, 7, -64), v(-392, 14, -69), v(-415, 19, -57), v(-427, 13, -34), v(-430, 4.5, -12), v(-428, 1.2, 8), v(-421, 1.2, 25), V2], dV3, dV2),
  K3b: new Segment('K3b', [V2, v(-400, 1.2, 46.5), v(-382, 1.1, 53), v(-364, 0.6, 53), J2], dV2, east),
  // K7 runs out on a pier and straight through the ferry, then home past the river mouth
  K7: new Segment('K7', [V2, v(-404.5, 1.3, 48), v(-401, 1.5, 62), v(-397, 1.6, 75), v(-389.5, 1.6, 85.5), v(-380, 1.6, 90), v(-374, 1.6, 90), v(-338, 1.6, 90), v(-332, 1.6, 90), v(-322, 1.5, 86), v(-313, 1.2, 77.5), v(-308.6, 0.7, 67), v(-307, 0.4, 58), v(-303.8, 0.15, 50.4), S1], dV2, east),
  K4: new Segment('K4', [J2, v(-322, 0.2, 50), S1], east, east),
  K5: new Segment('K5', [S1, v(-279, 0, 36), v(-271, 0, 14), v(-271, 0, -8), v(-279, 0, -29), J1], east, west),
};
/** state 0 = left, 1 = right. `cross` names the land one of the ways leads to, `out` says which way that is, `say` what to call out. */
export const switches = [
  { from: segs.A, options: [segs.B0, segs.B1], state: 0 },
  { from: segs.C, options: [segs.D0, segs.D1], state: 0 },
  { from: segs.B1b, options: [segs.B2, segs.M], state: 0 },
  { from: segs.A0, options: [segs.A, segs.T], state: 0, cross: 'thai', out: 1, say: 'tunnel' },
  { from: segs.K0, options: [segs.K2, segs.K3a], state: 0, land: 'thai', say: 'sea' },
  { from: segs.K4, options: [segs.K5, segs.K1], state: 0, land: 'thai', cross: 'snow', out: 1 },
  { from: segs.K3a, options: [segs.K3, segs.K6], state: 0, land: 'thai', cross: 'china', out: 1, say: 'bridge' },
  { from: segs.K3, options: [segs.K3b, segs.K7], state: 0, land: 'thai', cross: 'canada', out: 1, say: 'ferry' },
  { from: segs.B1, options: [segs.B1b, segs.E0], state: 0, cross: 'norway', out: 1, say: 'pole' },
  { from: segs.E0, options: [segs.V, segs.E], state: 1, cross: 'moon', out: 0, say: 'moonport' },
];
{ const k = segs.K7; k.gap = [k.nearest(-379.6, 90), k.nearest(-332.4, 90)]; } // here the rails belong to the ship
const pick = sw => sw.options[sw.state];
const { A, B0, B1, B1b, E0, E, E1, EY, V, VY, B2, C, D0, D1, D2, M, A0, T, K0, K1, K2, K3, K3a, K3b, K4, K5, K6, K7 } = segs;
// Where lines join, `came` remembers which one the train used, so backing up retraces it
A.next = () => pick(switches[0]); C.next = () => pick(switches[1]); B1.next = () => pick(switches[8]); B1b.next = () => pick(switches[2]); E1.next = () => pick(switches[0]); E0.next = () => pick(switches[9]); E.next = V.next = () => E1; EY.next = EY.prev = () => EY; VY.next = VY.prev = () => VY;
B0.next = B2.next = () => C; D0.next = D2.next = () => A0; A0.next = () => pick(switches[3]); D1.next = M.next = T.next = () => D2; K1.next = K5.next = K6.next = () => K0; K3a.next = () => pick(switches[6]); K3a.prev = () => K0; K6.prev = () => K3a; K0.next = () => pick(switches[4]); K2.next = K3b.next = () => K4; K3.next = () => pick(switches[7]); K7.next = () => K5; K4.next = () => pick(switches[5]);
B0.prev = () => B0.came ?? A; B1.prev = () => B1.came ?? A; B1b.prev = E0.prev = () => B1; E.prev = V.prev = () => E0; E1.prev = () => E1.came ?? E; D0.prev = D1.prev = () => C; B2.prev = M.prev = () => B1b; D2.prev = () => D2.came ?? (switches[2].state ? M : D1);
C.prev = () => C.came ?? (switches[0].state ? B2 : B0); A0.prev = () => A0.came ?? (switches[1].state ? D2 : D0); A.prev = T.prev = () => A0; K1.prev = () => K4; K5.prev = () => K5.came ?? K4; K0.prev = () => K0.came ?? (switches[5].state ? K1 : K5); K2.prev = () => K0; K3.prev = () => K3a; K3b.prev = K7.prev = () => K3; K4.prev = () => K4.came ?? (switches[4].state ? K3b : K2);

for (const s of [A0, K0, K4, C, B1]) s.short = true; // the next choice waits a little after these begin
/**
 * A far land is a ring like Thailand's: X comes in from the neighbour past the shared platform, 0 and 4 are shared,
 * 2 and 3 are the two ways round, 5 closes the ring. A lane may fork towards one more land, and that way may fork once more (`fork`).
 */
function ring(p, land, N, L, forks = {}) {
  const S = (n, a, mid, b) => (segs[p + n] = L.loop?.[n] ? coaster(p + n, a[0], a[1], mid.map(q => v(...q)), ...L.loop[n], b[0], b[1]) : new Segment(p + n, [a[0], ...mid.map(q => v(...q)), b[0]], a[1], b[1]));
  const sw = o => { const q = { state: 0, land, ...o }; if (q.out === 0) q.state = 1; switches.push(q); return q; };
  const x = S('X', N.S1, L.X, N.J1), c0 = S('0', N.J1, L[0] ?? [], N.S2), c4 = S('4', N.J2, L[4] ?? [], N.S1), c5 = S('5', N.S1, L[5], N.J1); c0.short = c4.short = true;
  // the way to another land and home again, with one more fork on it when `fork` says so
  const last = (f, at) => { const o = S(f.name.slice(p.length), at, f.line, N[f.end ?? 'J1']); o.next = () => ({ J1: c0, J2: c4, S1: c5 })[f.end ?? 'J1']; return o; };
  const away = f => { const g = f.fork; if (!g) return last(f, f.at); const h = S(f.name.slice(p.length) + 'a', f.at, g.pre, g.at), s = last(f, g.at), o = last(g, g.at), q = sw({ from: h, options: g.out ? [s, o] : [o, s], cross: g.to, out: g.out, say: g.say }); h.next = () => pick(q); s.prev = o.prev = () => h; return h; };
  const lane = n => {
    let f = forks[n]; if (f && !OPEN.has(f.to)) { L[n] = [...f.pre, [f.at[0].x, f.at[0].y, f.at[0].z], ...L[n]]; f = null; } if (!f) { const s = S(n, N.S2, L[n], N.J2); s.prev = () => c0; s.next = () => c4; return [s, s]; }
    const a = S(n + 'a', N.S2, f.pre, f.at), s = S(n, f.at, L[n], N.J2), o = away(f), q = sw({ from: a, options: f.out ? [s, o] : [o, s], cross: f.to, out: f.out, say: f.say });
    a.prev = () => c0; a.next = () => pick(q); s.prev = o.prev = () => a; s.next = () => c4; return [a, s];
  };
  const [a2, e2] = lane(2), [a3, e3] = lane(3), q0 = sw({ from: c0, options: L.mirror ? [a3, a2] : [a2, a3], say: L.say }), q4 = sw({ from: c4, options: L.out === 0 ? [x, c5] : [c5, x], cross: L.from, out: L.out ?? 1, say: L.back });
  c0.next = () => pick(q0); c4.next = () => pick(q4); x.next = c5.next = () => c0; x.prev = () => c4; c5.prev = () => c5.came ?? c4; c0.prev = () => c0.came ?? c5; c4.prev = () => c4.came ?? e2; void e3;
}
// China: down from the clouds, round by the bamboo or along the Great Wall, past the lantern town and up again
ring('c', 'china', { J1: [v(-262, 1, -388), v(-0.15, 0, -1)], S2: [v(-265, 1, -408), v(-0.1, 0, -1)], J2: [v(-408, 1, -430), v(0.05, 0, 1)], S1: [v(-400, 0.6, -385), v(0.05, 0, 1)] }, {
  X: [[-401.6, 0.6, -371], [-408.5, 1.3, -356], [-419.5, 6.5, -341], [-431, 15, -324], [-438, 25, -300], [-431, 35.5, -274], [-408, 49, -252], [-385, 56, -240], [-362, 59.6, -235], [-346, 60, -234], [-340, 60, -234], [-300, 60, -234], [-293, 60, -234], [-270, 57.5, -241], [-252, 48, -262], [-243, 37, -292], [-244, 24, -325], [-251, 10, -358]],
  2: [[-272, 1, -426], [-290, 1.2, -438], [-314, 1.5, -441], [-338, 1.2, -441], [-364, 1, -448], [-387, 1, -456], [-402, 1, -448]],
  3: [[-350, 12.6, -521], [-380, 6, -508], [-402, 2.5, -488], [-410, 1, -462]],
  5: [[-394, 0.6, -362], [-377, 1, -347], [-350, 1, -341], [-320, 1, -343], [-292, 1, -350], [-271, 1, -367]], from: 'thai', back: 'back', say: 'wallway',
}, { // on from the Great Wall to the sea, and the pier where the train from Japan waits
  3: { name: 'cJ', to: 'japan', out: 1, say: 'sunrise', end: 'S1', pre: [[-262, 2, -428], [-252, 6, -450], [-250, 11, -475], [-262, 15, -500], [-288, 16.5, -518]], at: [v(-320, 16, -524), v(-1, -0.03, 0)], line: [[-336, 15.6, -526], [-360, 13.6, -531], [-390, 10.8, -535], [-420, 8.4, -536], [-448, 6.2, -532], [-472, 4.6, -521], [-487, 4, -505], [-491, 4, -492], [-491, 4, -484], [-491, 4, -450], [-491, 4, -442], [-485, 3.7, -428], [-470, 3.1, -419], [-448, 2.2, -418], [-426, 1.3, -415], [-409, 0.8, -404]] },
});

// Vancouver Island: west along the harbour where the ferry docks, down the coast, home through the cedars or over the high trestle
ring('v', 'canada', { J1: [v(-439, 1, 406), v(0, 0, 1)], S2: [v(-437, 1, 430), v(0.1, 0, 1)], J2: [v(-268, 1, 440), v(0, 0, -1)], S1: [v(-272, 0.8, 402), v(-0.05, 0, -1)] }, {
  X: [[-274, 1.1, 386], [-282, 1.5, 371], [-297, 1.6, 361], [-314, 1.6, 358], [-320, 1.6, 358], [-384, 1.6, 358], [-390, 1.6, 358], [-410, 1.5, 361], [-427, 1.3, 371], [-437, 1, 387]],
  2: [[-400, 1.5, 464], [-375, 1.5, 466], [-350, 1.5, 463], [-325, 1.5, 460], [-300, 1.4, 458.5], [-284, 1.2, 456], [-272.8, 1.1, 451.2]],
  3: [[-380, 9, 531], [-352, 9, 532], [-325, 8, 525], [-303, 6, 511], [-286, 4, 493], [-274, 2.2, 474], [-268.5, 1.3, 457]],
  5: [[-278, 1, 389], [-293, 1.2, 382], [-320, 1.6, 381], [-352, 1.6, 383], [-384, 1.4, 381], [-410, 1.2, 381], [-429, 1.1, 388]], from: 'thai', back: 'back', say: 'wallway',
}, {
  2: { name: 'vU', to: 'ukraine', out: 0, say: 'aurora', end: 'S1', pre: [[-432, 1.2, 445]], at: [v(-419, 1.4, 457), v(0.9, 0, 0.42)], line: [[-406, 2.6, 458], [-396, 5, 450], [-390, 7.5, 438], [-383, 10, 427], [-373, 11.7, 421], [-366, 12, 420], [-326, 12, 420], [-318, 11.8, 420], [-300, 9, 419], [-284, 5, 414.5], [-275, 2, 408.5]] },
  3: { name: 'vC', to: 'california', out: 1, say: 'coast', end: 'J2', pre: [[-439, 1.8, 450], [-441, 3.4, 472], [-436, 5.4, 494], [-423, 7.4, 512]], at: [v(-403, 8.6, 524), v(0.87, 0, 0.5)], fork: { // straight out over the ocean to the pier where the paper cranes land
    name: 'vJ', to: 'japan', out: 1, say: 'pacific', pre: [[-392, 9, 533], [-388, 9.5, 549], [-391, 10, 568]], at: [v(-394, 10, 586), v(0, 0, 1)], line: [[-398, 9.8, 598], [-409, 9.2, 606], [-426, 8.2, 609], [-448, 6.9, 608], [-466, 6.1, 606.4], [-474, 6, 606], [-482, 6, 606], [-524, 6, 606], [-532, 6, 605], [-545, 5.7, 595], [-551, 5.2, 577], [-552, 4.6, 550], [-549, 4, 520], [-542, 3.4, 490], [-531, 2.9, 462], [-516, 2.4, 434], [-500, 2, 410], [-482, 1.7, 391], [-463, 1.3, 383], [-447, 1.1, 388]] },
    line: [[-392.5, 10, 600], [-385.5, 10, 608.5], [-374, 10, 612], [-368, 10, 612], [-328, 10, 612], [-320, 10, 612], [-300, 9.8, 610], [-277, 9, 602], [-258, 8, 586], [-248, 6.8, 562], [-245, 5.5, 535], [-247, 4, 508], [-253, 2.6, 482], [-262, 1.5, 460]] },
});

// California: along the sea cliffs under the redwoods, over the red bridge, past the pier, through poppies or the desert
ring('s', 'california', { J1: [v(-437, 1.6, 804), v(0.03, 0, 1)], S2: [v(-436, 1.4, 826), v(0.05, 0, 1)], J2: [v(-260, 1, 838), v(0, 0, -1)], S1: [v(-262, 1, 800), v(0, 0, -1)] }, {
  X: [[-260, 2, 780], [-257, 4, 752], [-256, 6.4, 716], [-257, 8.6, 682], [-262, 9.7, 656], [-274, 10, 636], [-292, 10, 624.5], [-312, 10, 621], [-318, 10, 621], [-372, 10, 621], [-378, 10, 621], [-400, 11.2, 623], [-423, 13, 632], [-437, 14.3, 649], [-441, 14.8, 668], [-441, 15, 700], [-441, 14.8, 732], [-441, 11, 757], [-441, 5.4, 779]],
  2: [[-431, 1.4, 843], [-418, 1.5, 855.5], [-397, 1.6, 862], [-370, 1.6, 863], [-345, 1.6, 861], [-318, 1.5, 862], [-292, 1.4, 862], [-274, 1.2, 857], [-263.5, 1.1, 848.5]],
  3: [[-437, 2, 848], [-438, 4, 870], [-431, 7, 890], [-415, 9, 905], [-392, 10, 912], [-365, 9, 914], [-335, 8, 911], [-308, 6.4, 905], [-286, 5, 894], [-270, 3, 877], [-262, 1.7, 858]],
  5: [[-265.5, 1.2, 784], [-279, 1.4, 771], [-304, 1.6, 764.5], [-345, 1.8, 763], [-388, 1.8, 764], [-414, 1.7, 770], [-430.5, 1.6, 784]], from: 'canada', back: 'back', say: 'wallway',
});

// Ukraine: from the glass-roofed station past the fountains, home by the sunflowers or round the old towns
ring('u', 'ukraine', { J1: [v(-49, 1, 406), v(0, 0, 1)], S2: [v(-47, 1, 430), v(0.1, 0, 1)], J2: [v(122, 1, 440), v(0, 0, -1)], S1: [v(118, 0.8, 402), v(-0.05, 0, -1)] }, {
  X: [[116, 1.1, 386], [108, 1.5, 371], [93, 1.6, 361], [76, 1.6, 358], [70, 1.6, 358], [6, 1.6, 358], [0, 1.6, 358], [-20, 1.5, 361], [-37, 1.3, 371], [-47, 1, 387]],
  2: [[-42, 1.2, 445], [-29, 1.4, 457], [-10, 1.5, 464], [15, 1.5, 466], [40, 1.5, 463], [65, 1.5, 460], [90, 1.4, 458.5], [106, 1.2, 456], [117.2, 1.1, 451.2]],
  3: [[-2, 9, 530], [20, 9, 534], [38, 9, 532], [65, 8, 525], [87, 6, 511], [104, 4, 493], [116, 2.2, 474], [121.5, 1.3, 457]],
  5: [[112, 1, 389], [97, 1.2, 382], [70, 1.6, 381], [38, 1.6, 383], [6, 1.4, 381], [-20, 1.2, 381], [-39, 1.1, 388]], from: 'canada', back: 'back', say: 'wallway',
}, { 3: { name: 'uN', to: 'norway', out: 1, say: 'north', end: 'J2', pre: [[-49, 1.8, 450], [-51, 3.4, 472], [-46, 5.4, 494], [-33, 7.4, 512]], at: [v(-13, 8.6, 524), v(0.87, 0, 0.5)], line: [[-2, 8.6, 533], [2, 8, 549], [-2, 6.7, 570], [-4.5, 5.4, 587], [-2.5, 4.6, 600], [4.5, 4.1, 608.5], [16, 4, 612], [22, 4, 612], [62, 4, 612], [70, 4, 612], [90, 4.4, 610], [113, 5, 602], [132, 5.4, 586], [142, 5.2, 562], [145, 4.6, 535], [143, 3.6, 508], [137, 2.4, 482], [128, 1.4, 460]] } });
// Norway: down through a glass tunnel under the sea, up into the fjord, past the harbour, the church, the glacier and the troll
ring('n', 'norway', { J1: [v(-47, 1.6, 804), v(0.03, 0, 1)], S2: [v(-46, 1.4, 826), v(0.05, 0, 1)], J2: [v(130, 1, 838), v(0, 0, -1)], S1: [v(128, 1, 800), v(0, 0, -1)] }, {
  X: [[130, 1.6, 780], [133, 2.6, 752], [134, 3.4, 716], [133, 3.8, 682], [128, 4, 656], [116, 4, 636], [98, 4, 624.5], [78, 4, 621], [72, 4, 621], [18, 4, 621], [12, 4, 621], [-9, 3.7, 623], [-31, 1.7, 632.5], [-46, -2.8, 649], [-51, -8.2, 668], [-51, -13.6, 690], [-51, -15, 704], [-51, -13.6, 720], [-51, -8.4, 742], [-51, -2.6, 764], [-49.5, 1, 785]],
  2: [[-15, 1.6, 859], [-4, 1.6, 862], [20, 1.6, 863], [45, 1.6, 861], [72, 1.5, 862], [98, 1.4, 862], [116, 1.2, 857], [126.5, 1.1, 848.5]],
  3: [[-47, 2, 848], [-48, 4.4, 870], [-41, 7.6, 890], [-25, 9.6, 905], [-2, 10.4, 912], [25, 10, 914], [55, 8.8, 911], [82, 6.8, 905], [104, 5, 894], [120, 3, 877], [128, 1.7, 858]],
  5: [[124.5, 1.2, 784], [111, 1.4, 771], [86, 1.6, 764.5], [45, 1.8, 763], [2, 1.8, 764], [-24, 1.7, 770], [-40.5, 1.6, 784]], from: 'ukraine', back: 'back', say: 'wallway',
}, { 2: { name: 'nS', to: 'snow', out: 0, say: 'sleigh', end: 'S1', pre: [[-41, 1.4, 843]], at: [v(-28, 1.5, 853), v(0.9, 0, 0.42)], line: [[-15, 2, 854], [-5, 3, 849], [3, 4, 842], [12, 4.8, 837.4], [20, 5, 836], [26, 5, 836], [66, 5, 836], [72, 5, 836], [90, 4.4, 832.5], [106, 3.2, 825], [118.5, 1.9, 815], [126, 1.2, 807]] } });
// Japan: from the pier over the snowy north and Tohoku, then through Tokyo, under Mount Fuji, or by Kyoto, Nara and Osaka
ring('j', 'japan', { J1: [v(-775, 1, -395), v(0, 0, 1)], S2: [v(-773, 1, -368), v(0.1, 0, 1)], J2: [v(-558, 1, -345), v(0, 0, -1)], S1: [v(-562, 1, -392), v(-0.03, 0, -1)] }, {
  X: [[-558.5, 1.4, -409], [-546, 2.2, -423], [-527, 3.1, -430], [-511, 3.7, -435], [-502, 4, -446], [-500, 4, -457], [-500, 4, -464], [-500, 4, -496], [-501, 4, -504], [-508, 4.2, -519], [-523, 4.6, -531], [-546, 5, -537], [-580, 5, -538], [-620, 5, -536], [-660, 5, -534], [-700, 5, -533], [-735, 5, -531], [-756, 5, -529], [-771, 5, -519], [-776, 5, -504], [-770, 4.8, -489], [-755, 4.5, -480], [-735, 4, -478.5], [-700, 3.5, -479], [-668, 3.2, -478], [-654, 3.1, -473.5], [-648, 3, -462.5], [-654, 2.9, -451.5], [-668, 2.8, -447], [-700, 2.5, -447], [-735, 2, -447.5], [-757, 1.7, -443], [-771, 1.4, -430], [-776, 1.2, -413]],
  2: [[-764, 1.2, -335], [-748, 1.4, -313], [-725, 1.5, -300], [-700, 1.6, -295], [-670, 1.6, -294], [-640, 1.6, -295], [-612, 1.5, -299], [-588, 1.3, -306], [-570, 1.1, -317], [-560, 1, -331]],
  3: [[-715, 6, -183], [-690, 6, -178], [-660, 6, -176], [-630, 5.6, -179], [-604, 4.8, -189], [-585, 4, -207], [-575, 3.2, -231], [-568, 2.4, -262], [-562, 1.7, -295], [-558.5, 1.1, -326]],
  5: [[-566, 1.2, -409], [-581, 1.5, -421], [-604, 2, -426], [-635, 2.2, -423], [-665, 2.2, -417], [-695, 2.1, -417], [-725, 1.8, -424], [-750, 1.4, -424], [-768, 1.1, -412]], from: 'china', back: 'back', say: 'wallway',
}, { 3: { name: 'jV', to: 'canada', out: 1, say: 'cranes', end: 'J2', pre: [[-776, 1.8, -340], [-781, 2.8, -310], [-782, 3.8, -280], [-778, 4.8, -250], [-768, 5.6, -223], [-755, 6, -205]], at: [v(-738, 6, -192), v(0.87, 0, 0.5)], line: [[-728, 6, -183], [-722.5, 6, -167], [-725, 6, -147], [-727, 6, -130], [-722, 6, -114], [-711, 6, -105], [-699, 6, -102], [-691, 6, -102], [-648, 6, -102], [-640, 6, -102], [-617, 6, -104.5], [-592, 6, -113], [-570, 5.6, -128], [-555, 5, -150], [-548, 4.3, -180], [-547, 3.5, -212], [-547, 2.7, -246], [-549, 1.9, -282], [-554, 1.3, -313]] } });
// The Moon: from the landing pad by the Sea of Tranquility, past the base, over the great crater or through the dark one
ring('m', 'moon', { J1: [v(413, 1, -456), v(0.03, 0, 1)], S2: [v(414, 1.2, -434), v(0.05, 0, 1)], J2: [v(590, 1, -422), v(0, 0, -1)], S1: [v(588, 1, -460), v(0, 0, -1)] }, {
  X: [[589.5, 1.2, -480], [592, 1.5, -508], [593, 1.8, -544], [591, 2, -573], [584, 2, -597], [571, 2, -614.5], [555, 2, -627], [539, 2, -635], [526, 2, -638.6], [516, 2, -639], [474, 2, -639], [452, 1.9, -637], [430, 1.8, -628], [415, 1.6, -611], [409, 1.5, -590], [408, 1.4, -560], [409, 1.2, -525], [411, 1.1, -490], [412.5, 1, -470]],
  2: [[446, 0.6, -401], [462, -0.8, -398.5], [480, -2.6, -397.5], [496, -3.2, -397], [514, -3.2, -397], [530, -2.4, -397.5], [548, -0.6, -398.5], [563, 0.5, -400.5], [577, 0.9, -404.5], [586.5, 1, -412]],
  3: [[413.5, 1.6, -412], [411, 2, -392], [413, 2.2, -374], [424, 2.4, -358], [440, 3, -349.5], [456, 6, -346.5], [466, 9.6, -346], [486, 16.5, -346], [506, 9.6, -346.5], [516, 6, -347.5], [532, 3, -351], [552, 2, -358.5], [570, 1.6, -370], [582, 1.3, -385], [588.5, 1.1, -404]],
  5: [[584.5, 1, -476], [571, 1.1, -489], [546, 1.2, -495.5], [505, 1.2, -497], [462, 1.2, -496], [436, 1.1, -490], [419.5, 1, -476]], from: 'snow', back: 'back', say: 'wallway',
}, { // to the little launch pad between the sea and the base, where the flower bud stands
  2: { name: 'mG', to: 'garden', out: 0, say: 'gardenway', end: 'J2', pre: [[420.5, 1.1, -417]], at: [v(429.5, 1, -408), v(0.8, 0, 0.6)], line: [[440, 0.7, -403.6], [452, 0.5, -404.4], [463, 0.5, -409], [474, 0.7, -415], [484, 0.9, -418], [490, 1, -418], [526, 1, -418], [540, 1, -417], [560, 1, -412.5], [575, 1, -408.5], [586, 1, -411.5]] },
});
// The Garden Planet: down from the sky on the east side, round through the flowers or over the high vines, and right through the castle
{ const X = 1120, Z = -500, g = (...q) => q.map(([x, y, z]) => [x + X, y, z + Z]), at = (x, y, z) => v(x + X, y, z + Z);
  ring('g', 'garden', { J1: [at(10, 1.2, -56), v(-1, 0, 0)], S2: [at(-14, 1.2, -56), v(-1, 0, 0)], J2: [at(-42, 1.2, 0), v(1, 0, 0)], S1: [at(42, 1.2, 0), v(1, 0, 0)] }, {
    X: g([57, 1.3, 3.5], [71, 1.5, 12], [85, 1.6, 17], [98, 1.6, 15], [106, 1.6, 6], [108, 1.6, -4], [108, 1.6, -10], [108, 1.6, -46], [105.5, 1.7, -60], [96, 1.9, -72], [79, 2, -79], [58, 1.8, -79.5], [39, 1.5, -73], [24, 1.3, -61.5]),
    4: g([-24, 1.2, 0], [0, 1.2, 0], [24, 1.2, 0]),
    2: g([-32, 1.5, -54], [-48, 2.6, -46], [-58, 3.2, -33], [-63, 2.8, -18], [-59.5, 1.8, -6.5], [-52, 1.3, -1.2]),
    3: g([-33, 2.2, -59.5], [-54, 5.5, -67], [-76, 8.5, -64], [-94, 11, -50], [-102, 9, -30], [-103, 4.6, -10]),
    5: g([54, 1.3, -3], [64, 1.8, -12], [68, 2.2, -26], [62, 2, -42], [48, 1.5, -52], [30, 1.2, -56]), from: 'moon', back: 'back', say: 'wallway',
    loop: { 3: [at(-103, 2.6, 4), v(0, 0, 1), 8, v(4.8, 0, 0), g([-97, 3.4, 20], [-92, 6.5, 38], [-80, 9.5, 51], [-66, 10, 52], [-57, 8, 42], [-57.5, 5, 28], [-61, 3, 15], [-58, 1.8, 5], [-51, 1.3, 0.8]).map(q => v(...q))] },
  }); }
// The middle of the Earth: round the Crystal Cave by the camp of the first people, or outside through the ribs of a giant, and along the lava
{ const X = 1120, Z = 300, g = (...q) => q.map(([x, y, z]) => [x + X, y, z + Z]), at = (x, y, z) => v(x + X, y, z + Z);
  ring('e', 'core', { J1: [at(10, 1.2, -56), v(-1, 0, 0)], S2: [at(-14, 1.2, -56), v(-1, 0, 0)], J2: [at(-42, 1.2, 0), v(1, 0, 0)], S1: [at(42, 1.2, 0), v(1, 0, 0)] }, {
    X: g([57, 1.3, 3.5], [71, 1.5, 12], [85, 1.6, 17], [98, 1.6, 15], [106, 1.6, 6], [108, 1.6, -4], [108, 1.6, -10], [108, 1.6, -46], [105.5, 1.7, -60], [96, 1.9, -72], [79, 2, -79], [58, 1.8, -79.5], [39, 1.5, -73], [24, 1.3, -61.5]),
    4: g([-24, 1.2, 0], [0, 1.2, 0], [24, 1.2, 0]),
    2: g([-32, 1.3, -54], [-48, 1.6, -46], [-58, 1.9, -33], [-63, 1.9, -18], [-59.5, 1.6, -6.5], [-52, 1.3, -1.2]),
    3: g([-33, 1.8, -59.5], [-54, 3, -67], [-76, 3.6, -66], [-95, 3.4, -54], [-105, 3, -34], [-107, 3.4, -12], [-104, 5.5, 8], [-99, 7.6, 24], [-91, 9.3, 39], [-79, 10, 50], [-66, 9.6, 51], [-57, 7.8, 42], [-56.5, 5, 28], [-60, 3, 15], [-58, 1.8, 5], [-51, 1.3, 0.8]),
    5: g([54, 1.3, -3], [64, 1.5, -12], [68, 1.7, -26], [62, 1.7, -42], [48, 1.5, -52], [30, 1.2, -56]), from: 'snow', back: 'back', say: 'wallway',
  }); }
segs.DY = new Segment('DY', [v(-56, 0, 60), v(-62, 0, 59.2), v(-93, 0, 55), v(-100, 0, 54.1)], v(-0.991, 0, -0.134), v(-0.991, 0, -0.134)); segs.DY.next = segs.DY.prev = () => segs.DY; // beside the Christmas tunnel, where the drill train goes down
segs.mY = new Segment('mY', [v(478, 1, -425), v(490, 1, -425), v(516, 1, -425), v(528.5, 1, -425)], v(1, 0, 0), v(1, 0, 0)); segs.mY.next = segs.mY.prev = () => segs.mY; // where the flower bud pulls the garden train up
{ const k = segs.m3; k.gap = [k.nearest(466, -346), k.nearest(506, -346.5)]; } // here the train floats
segs.vY = new Segment('vY', [v(-542, 6, 615), v(-530, 6, 615), v(-486, 6, 615), v(-476, 6, 615)], v(1, 0, 0), v(1, 0, 0)); segs.vY.next = segs.vY.prev = () => segs.vY; // where the paper cranes set Sakura down
segs.uY = new Segment('uY', [v(8, 1.6, 349), v(20, 1.6, 349), v(56, 1.6, 349), v(66, 1.6, 349)], v(1, 0, 0), v(1, 0, 0)); segs.uY.next = segs.uY.prev = () => segs.uY; // where Cedar comes down from the sky

/** The rails the train is standing on; grows ahead and behind as it moves. */
export class Path {
  constructor(seg, s) { this.list = [{ seg, start: 0 }]; this.d = s; }
  update(front, back) {
    const l = this.list, lo = this.d - back, hi = this.d + front;
    while (l.length > 1 && l.at(-1).start > hi) l.pop();
    while (l.length > 1 && l[1].start < lo) l.shift();
    while (l.at(-1).start + l.at(-1).seg.length < hi) { const last = l.at(-1), seg = last.seg.next(); seg.came = last.seg; l.push({ seg, start: last.start + last.seg.length }); }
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

const thin = s => s.pts.filter((_, i) => i % 3 === 0), SNOW = Object.values(segs).filter(s => ['A', 'B0', 'B1', 'B1b', 'E0', 'E', 'E1', 'EY', 'V', 'B2', 'C', 'D0', 'D1', 'D2', 'A0', 'T', 'DY'].includes(s.name)), THAI = [K0, K1, K2, K3a, K3, K3b, K7, K4, K5];
const samples = SNOW.flatMap(thin).filter(p => p.x > -116), warm = THAI.flatMap(thin).filter(p => p.x < -250 && p.y < 2.6 && p.x > -376 && p.z < 59), high = segs.M.pts.filter((_, i) => i % 3 === 0);
/** The village line, which the snow follows. */
export const nearThai = (x, z) => nearBase(x, z, warm);
export function nearBase(x, z, line = samples) {
  let d = 1e9, w = 0, y = 0;
  for (const p of line) {
    const q = (p.x - x) ** 2 + (p.z - z) ** 2, k = 1 / (q * q + 0.01);
    if (q < d) d = q; w += k; y += p.y * k;
  }
  return { dist: Math.sqrt(d), y: y / w };
}
export function nearTrack(x, z) { const t = nearBase(x, z); let d = t.dist ** 2; for (const p of high) d = Math.min(d, (p.x - x) ** 2 + (p.z - z) ** 2); t.dist = Math.sqrt(d); return t; }
/** The mountain line stands on trestles; hills that would swallow it are cut back. */
export function cutting(x, z) { let h = 1e9; for (const p of high) { const d = Math.hypot(p.x - x, p.z - z); if (d < 30) h = Math.min(h, p.y - 0.9 + Math.max(0, d - 3.2) * 1.3); } return h; }

/** One continuous world: every rail is always there, whichever train she drives. Only the lever posts belong to a land. */
export function buildTrack(scene, west, both, tappable) { lay(both, SNOW.concat(M).filter(s => s !== T)); lay(both, [T], true); lay(both, [VY], true, '#a9a6bd'); lay(both, [K1], true, '#a79a92'); lay(both, THAI.filter(s => s !== K1).concat(K6), true, '#b8a081'); points(scene, tappable, switches.filter(s => !s.land)); points(west, tappable, switches.filter(s => s.land === 'thai')); }
/** Rails and lever posts of a land that is built later. */
export function buildRails(root, group, tappable, p, land, gravel) { lay(root, Object.values(segs).filter(s => s.name[0] === p), true, gravel); points(group, tappable, switches.filter(s => s.land === land)); }
/** Lowest ground beside a raised line, so hills are cut back around it. */
export function cutBy(list, top = 1e9) { const pts = list.flatMap(thin).filter(p => p.y < top); return (x, z) => { let h = 1e9; for (const p of pts) { const d = Math.hypot(p.x - x, p.z - z); if (d < 30) h = Math.min(h, p.y - 0.9 + Math.max(0, d - 3.4) * 1.3); } return h; }; }
/** Samples of some rails, for nearBase. */
export const along = (list, ok = () => true) => list.flatMap(thin).filter(ok);
/** Living rails: a braid of thick vines, two smooth green runners on top, tendrils across, leaves and small pink flowers. */
function layVines(scene, list) {
  const k = new Kit(), ties = [], leaves = [], buds = [], G = ['#5f9e3a', '#7fbf45', '#4a8a3c'];
  const strand = (seg, from, r, n) => { const N = Math.ceil(seg.length / 0.75), P = [], I = [], c = v(), e = v(); for (let i = 0; i <= N; i++) { const s = seg.length * i / N, f = seg.frame(s), [x, y] = from(s); c.copy(f.pos).addScaledVector(f.side, x).addScaledVector(f.up, y); for (let j = 0; j < n; j++) { const a = j / n * 6.2832; e.copy(c).addScaledVector(f.side, Math.cos(a) * r).addScaledVector(f.up, Math.sin(a) * r); P.push(e.x, e.y, e.z); } if (i < N) for (let j = 0; j < n; j++) { const q = i * n + j, w = i * n + (j + 1) % n; I.push(q, q + n, w, w, q + n, w + n); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  for (const s of list) {
    for (let j = 0; j < 3; j++) k.add(strand(s, d => [Math.cos(d * 0.55 + j * 2.0944) * 0.5, -0.3 + Math.sin(d * 0.55 + j * 2.0944) * 0.26], 0.33, 7), G[j], 0, 0, 0, { pbr: [0.6, 0, 0.2] });
    for (const x of [-0.6, 0.6]) k.add(strand(s, () => [x, 0.22], 0.14, 6), '#c3e85a', 0, 0, 0, { pbr: [0.35, 0, 0.35] });
    for (let i = 0, n = Math.round(s.length / 1.05); i < n; i++) { const d = (i + 0.5) * s.length / n; ties.push(s.frame(d)); if (i % 2) leaves.push([s.frame(d), i % 4 > 1 ? 1 : -1, i]); if (i % 9 === 4) buds.push([s.frame(d), i % 2 ? 1 : -1]); }
  }
  const m = k.mesh(); scene.add(m); const o = new THREE.Object3D(), many = (geo, mat, L, set) => { const q = new THREE.InstancedMesh(geo, mat, L.length); L.forEach((e, i) => { set(e, i); o.updateMatrix(); q.setMatrixAt(i, o.matrix); }); q.receiveShadow = true; scene.add(q); return q; }, face = (f, side, up) => { o.up.copy(f.up); o.position.copy(f.pos).addScaledVector(f.up, up); o.lookAt(o.position.clone().add(f.tan)); o.position.addScaledVector(f.side, side); };
  many(new THREE.CapsuleGeometry(0.09, 1.7, 3, 6).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8fc653', roughness: 0.7 }), ties, f => { face(f, 0, 0.1); o.scale.set(1, 1, 1); });
  const leaf = new THREE.SphereGeometry(0.5, 8, 5); leaf.scale(1, 0.12, 0.5); leaf.translate(0.45, 0, 0); many(leaf, new THREE.MeshStandardMaterial({ color: '#79bf4a', roughness: 0.6 }), leaves, ([f, e, i]) => { face(f, e * 0.75, -0.1); o.rotateY(e > 0 ? 0.3 : Math.PI - 0.3); o.rotateZ(0.35 + (i % 3) * 0.15); o.scale.setScalar(0.8 + (i % 5) * 0.12); });
  const bloom = new Kit(); for (let i = 0; i < 5; i++) bloom.add(ball(0.13, 8), '#ff7eb6', Math.cos(i * 1.2566) * 0.17, 0, Math.sin(i * 1.2566) * 0.17, { s: [1, 0.5, 1] }); bloom.add(ball(0.09, 8), '#ffd34d', 0, 0.05, 0); many(bloom.geometry(), solidMat, buds, ([f, e]) => { face(f, e * 1.05, 0.2); o.scale.setScalar(1.5); });
}
function lay(scene, list, plain, gravel = '#8d8aa6') {
  if (gravel === 'vines') return layVines(scene, list);
  const bed = new Kit(), rails = new Kit(), at = [];
  for (const s of list) {
    const parts = s.gap ? [[0, s.gap[0]], [s.gap[1], s.length]] : [[0, s.length]];
    if (s === segs.M) { // a candy-cane beam instead of gravel
      const n = Math.round(s.length / 1.3); for (let i = 0; i < n; i++) bed.add(sweep(s, [[-0.32, -0.1], [-0.32, 0.12], [0.32, 0.12], [0.32, -0.1], [0, -0.5], [-0.32, -0.1]], i * s.length / n, (i + 1) * s.length / n), i % 2 ? '#fffaf2' : '#e02f48', 0, 0, 0, { pbr: [0.25, 0, 0.1] });
    } else for (const [a, b] of parts) bed.add(sweep(s, [[-1.5, -0.25], [-1.1, 0.1], [1.1, 0.1], [1.5, -0.25]], a, b), gravel);
    for (const x of [-0.6, 0.6]) for (const [a, b] of parts) rails.add(sweep(s, [[x - 0.07, 0.15], [x - 0.07, 0.36], [x + 0.07, 0.36], [x + 0.07, 0.15]], a, b), '#c9cede');
    const n = Math.round(s.length / 1.05);
    for (let i = 0; i < n; i++) { const q = (i + 0.5) * s.length / n; if (!s.gap || q < s.gap[0] || q > s.gap[1]) at.push(s.frame(q)); }
  }
  const bm = bed.mesh(); bm.castShadow = false; scene.add(bm);
  const rm = rails.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.5 })); rm.castShadow = false; scene.add(rm);
  const ties = new THREE.InstancedMesh(plain ? new THREE.BoxGeometry(2, 0.16, 0.42) : box(2, 0.16, 0.42, 0.05), new THREE.MeshStandardMaterial({ color: '#7a4b33', roughness: 0.8 }), at.length);
  const o = new THREE.Object3D();
  at.forEach((f, i) => { o.position.copy(f.pos).addScaledVector(f.up, 0.12); o.up.copy(f.up); o.lookAt(o.position.clone().add(f.tan)); o.updateMatrix(); ties.setMatrixAt(i, o.matrix); });
  ties.receiveShadow = true; scene.add(ties);
}
function points(scene, tappable, list) {
  const o = new THREE.Object3D();
  // Golden arrows on the chosen route, and a lever post she can tap
  const shape = new THREE.Shape([[0, 0.55], [0.65, -0.15], [0.65, -0.5], [0, 0.15], [-0.65, -0.5], [-0.65, -0.15]].map(p => new THREE.Vector2(...p)));
  const chev = new THREE.ShapeGeometry(shape); chev.rotateX(-Math.PI / 2); chev.rotateY(Math.PI);
  for (const sw of list) {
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

// A free flight: the engine draws a trail through the air and the wagons follow it,
// starting from the rails under the train and ending on the rails again.
import * as THREE from 'three';
import { Path, segs } from './track.js';
import { skyFloor } from './world.js';
import { smooth } from './kit.js';
const UP = new THREE.Vector3(0, 1, 0), v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const FREE = 50; // seconds before the glide home; take-off and landing make it about 60
// Where each land's flights may land (no tunnels, bridges or loops), and the middle of the land
export const HOMES = { snow: { x: 0, z: 0, on: ['A', 'B0', 'B1', 'D0', 'D1', 'D2'] }, thai: { x: -340, z: 0, on: ['K2', 'K4', 'K5', 'K0'] }, china: { x: -330, z: -430, on: ['c2', 'c5', 'c4', 'c0'] }, canada: { x: -350, z: 440, on: ['v2', 'v5', 'v4', 'v0'] }, california: { x: -350, z: 800, on: ['s2', 's5', 's4', 's0'] }, ukraine: { x: 40, z: 440, on: ['u2', 'u5', 'u4', 'u0'] }, norway: { x: 40, z: 800, on: ['n2', 'n5', 'n4', 'n0'] }, japan: { x: -665, z: -320, on: ['j2', 'j5', 'j4', 'j0'] }, moon: { x: 500, z: -455, on: ['m5', 'm4', 'm0'] }, garden: { x: 1120, z: -500, on: ['g5', 'g0', 'g2'] }, core: { x: 1120, z: 300, on: ['e2', 'e5', 'e4', 'e0'] } };
/** The nearest point of the airway: straight lines joining the lands. Flights are turned back gently when they stray from it. */
export const AIRWAYS = [['snow', 'thai'], ['thai', 'china'], ['thai', 'canada'], ['canada', 'california'], ['canada', 'ukraine'], ['ukraine', 'norway'], ['china', 'japan'], ['canada', 'japan'], ['moon', 'moon'], ['garden', 'garden'], ['core', 'core']]; // only a rocket leaves the Moon, only a flower leaves the Garden Planet, and only a drill leaves the middle of the Earth
function airway(p) { let best = null; for (const [a, b] of AIRWAYS) { const A = HOMES[a], B = HOMES[b], dx = B.x - A.x, dz = B.z - A.z, k = clamp(((p.x - A.x) * dx + (p.z - A.z) * dz) / (dx * dx + dz * dz || 1), 0, 1), x = A.x + dx * k, z = A.z + dz * k, d = Math.hypot(p.x - x, p.z - z); if (!best || d < best.d) best = { x, z, d }; } return best; }

export class Flight {
  constructor(path, length, speed, home = 'snow') {
    this.home = HOMES[home];
    this.length = length; this.trail = []; this.d = 0; this.t = 0; this.phase = 'free'; this.speed = Math.max(3, speed); this.rate = 0; this.pitch = 0; this.bank = 0;
    for (let b = length + 8; b >= 0; b -= 0.5) { const p = v(), u = v(); path.at(path.d - b, p); path.up(path.d - b, u); this.trail.push({ s: -b, p, u }); }
    this.pos = path.at(path.d, v(), (this.dir = v())); this.dir.normalize(); this.pitch = Math.asin(clamp(this.dir.y, -0.9, 0.9)); this.base = this.pos.y;
  }
  // The same questions a Path answers, so the train can ride either
  update() {}
  find(d) { const t = this.trail; let a = 0, b = t.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (t[m].s <= d) a = m; else b = m; } return [t[a], t[b], clamp((d - t[a].s) / (t[b].s - t[a].s || 1), 0, 2)]; }
  at(d, pos, tan) { const [a, b, k] = this.find(d); pos.lerpVectors(a.p, b.p, k); if (tan) tan.subVectors(b.p, a.p).normalize(); return pos; }
  up(d, out) { const [a, b, k] = this.find(d); return out.lerpVectors(a.u, b.u, Math.min(1, k)).normalize(); }
  head(d, out) { const [a, b] = this.find(d); out.subVectors(b.p, a.p).setY(0); return out.lengthSq() ? out.normalize() : out.set(0, 0, 1); }
  push(p, u) { const l = this.trail.at(-1), s = l.s + l.p.distanceTo(p); if (s - l.s < 0.02) return; this.trail.push({ s, p: p.clone(), u: u.clone() }); this.d = s; while (this.trail[1].s < this.d - this.length - 12) this.trail.shift(); }
  get left() { return Math.max(0, Math.ceil(60 - this.t)); }

  /** steer.x: right +, steer.y: up +, both -1..1; cruise in units a second. Returns the Path to go on with once every wagon is down. */
  step(dt, steer, cruise) {
    this.t += dt; if (this.homing) cruise = 27; this.speed += clamp(cruise - this.speed, -5 * dt, 7 * dt); const ds = this.speed * dt;
    if (this.phase === 'free') {
      const mid = airway(this.pos), flat = mid.d, rising = 1 - clamp(this.t / 3.5, 0, 1); let x = steer.x, y = steer.y;
      if (!x && !y) { x = 0.16 * Math.sin(this.t * 0.35 + 0.6); y = 0.12 * Math.sin(this.t * 0.8); } // a gentle wander when nobody steers
      if (this.homing) { // the minute is up and home is far: the train knows the way
        const dx = this.home.x - this.pos.x, dz = this.home.z - this.pos.z, l = Math.hypot(dx, dz), a = (this.dir.z * dx - this.dir.x * dz) / l, on = (this.dir.x * dx + this.dir.z * dz) / l; x = clamp((on < 0 ? Math.sign(a) || 1 : a) * -1.6, -1, 1); y = clamp((46 - this.pos.y) / 20, -0.6, 0.8); if (l < 84) { this.homing = false; this.glide(); return null; }
      } else if (flat > 88) { const dx = mid.x - this.pos.x, dz = mid.z - this.pos.z, cross = this.dir.z * dx - this.dir.x * dz, ahead = (this.dir.x * dx + this.dir.z * dz) / flat, k = clamp((flat - 88) / 25, 0, 1); if (ahead < 0.75) x = x * (1 - k) + (cross > 0 ? -1 : 1) * k; }
      x *= 1 - rising * 0.8; this.rate += (x * 0.85 - this.rate) * Math.min(1, dt * 2.4);
      let want = y * 0.62 + rising * 0.5, floor = 0; for (const a of [0, 8, 18, 30]) floor = Math.max(floor, skyFloor(this.pos.x + this.dir.x * a, this.pos.z + this.dir.z * a) - a * 0.35);
      const room = this.pos.y - floor; if (room < 9) want = Math.max(want, 0.62 * (1 - room / 9)); const top = Math.max(62, floor + 14); if (this.pos.y > top) want = Math.min(want, -(this.pos.y - top) / 25);
      this.pitch += (clamp(want, -0.55, 0.65) - this.pitch) * Math.min(1, dt * 2);
      const yaw = Math.atan2(this.dir.x, this.dir.z) - this.rate * dt; this.dir.set(Math.sin(yaw) * Math.cos(this.pitch), Math.sin(this.pitch), Math.cos(yaw) * Math.cos(this.pitch));
      this.pos.addScaledVector(this.dir, ds); const hard = skyFloor(this.pos.x, this.pos.z) - 2; if (this.t > 3 && this.pos.y < hard) this.pos.y += Math.min(hard - this.pos.y, 14 * dt);
      this.bank += (this.rate * 0.75 - this.bank) * Math.min(1, dt * 3); this.push(this.pos, this.lean());
      if (this.t > FREE && !this.homing) this.glide();
      return null;
    }
    // Along the glide path, then on along the rails until the last wagon is down
    this.along += ds; const g = this.glideTo;
    while (this.next < g.length && g[this.next].s <= this.along) { this.push(g[this.next].p, g[this.next].u); this.next++; }
    if (this.next < g.length) { const a = this.trail.at(-1), b = g[this.next]; this.d = a.s + clamp(this.along - (g[this.next - 1]?.s ?? 0), 0, b.s); }
    if (this.phase === 'land' && this.along >= this.touch) { this.phase = 'roll'; this.landed = true; }
    if (this.along < this.touch + this.length + 9) return null;
    this.rails.d = this.railsAt + this.along - this.touch; return this.rails;
  }
  lean() { const right = v().crossVectors(this.dir, UP).normalize(); return v().crossVectors(right, this.dir).normalize().multiplyScalar(Math.cos(this.bank)).addScaledVector(right, Math.sin(this.bank)); }

  /** Choose a stretch of track that lies ahead and points our way, and draw a smooth curve down to it. */
  glide() {
    if (Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > 100) { this.homing = true; return; }
    let best = null; const flat = this.dir.clone().setY(0).normalize();
    for (const n of this.home.on) { const seg = segs[n]; for (let s = 6; s < seg.length - 6; s += 5) {
      const f = seg.frame(s), to = f.pos.clone().sub(this.pos).setY(0), l = to.length(); if (l < 45) continue; to.divideScalar(l);
      const drop = Math.max(0, this.pos.y - f.pos.y), cost = Math.abs(l - 75) * 0.5 + 45 * (1 - flat.dot(to)) + 60 * (1 - to.dot(f.tan)) + Math.max(0, drop * 1.6 - l) * 2;
      if (!best || cost < best.cost) best = { cost, seg, s, f, l };
    } }
    const a = this.pos.clone(), b = best.f.pos, m = best.l * 1.05, ta = this.dir.clone().multiplyScalar(m), tb = best.f.tan.clone().multiplyScalar(m), pts = [], u0 = this.lean();
    const n = Math.ceil(m * 2.6); let last = a, s = 0;
    for (let i = 1; i <= n; i++) {
      const t = i / n, t2 = t * t, t3 = t2 * t, p = v().addScaledVector(a, 2 * t3 - 3 * t2 + 1).addScaledVector(ta, t3 - 2 * t2 + t).addScaledVector(b, 3 * t2 - 2 * t3).addScaledVector(tb, t3 - t2);
      const k = clamp((1 - t) / 0.35, 0, 1), low = skyFloor(p.x, p.z) - 3; if (p.y < low) p.y += (low - p.y) * k * k * (3 - 2 * k);
      s += p.distanceTo(last); last = p; pts.push({ s, p });
    }
    // take the kinks out of the height, then lean into the turns
    for (let r = 0; r < 12; r++) for (let i = 1; i < n - 1; i++) pts[i].p.y = (pts[i - 1].p.y + 2 * pts[i].p.y + pts[i + 1].p.y) / 4;
    const h = i => { const x = pts[clamp(i - 3, 0, n - 1)].p, y = pts[clamp(i + 3, 0, n - 1)].p; return Math.atan2(y.x - x.x, y.z - x.z); };
    s = 0; last = a; pts.forEach((q, i) => {
      s += q.p.distanceTo(last); last = q.p; q.s = s; let turn = h(Math.min(n - 1, i + 3)) - h(Math.max(0, i - 3)); turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      const dir = pts[Math.min(n - 1, i + 1)].p.clone().sub(pts[Math.max(0, i - 1)].p).normalize(), right = v().crossVectors(dir, UP).normalize(), t = i / n, bank = clamp(-turn * 1.6, -0.7, 0.7) * clamp((1 - t) * 4, 0, 1);
      q.u = v().crossVectors(right, dir).multiplyScalar(Math.cos(bank)).addScaledVector(right, Math.sin(bank)); q.u.lerp(u0, clamp(1 - i / 25, 0, 1)).normalize();
    });
    this.touch = s; this.rails = new Path(best.seg, best.s); this.railsAt = best.s; this.rails.update(this.length + 30, 1);
    for (let d = 0.5; d < this.length + 24; d += 0.5) { const p = v(), u = v(); this.rails.at(best.s + d, p); this.rails.up(best.s + d, u); pts.push({ s: s + d, p, u }); }
    this.glideTo = pts; this.along = 0; this.next = 0; this.phase = 'land';
  }
}

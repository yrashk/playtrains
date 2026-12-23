// Head pose maths, shared with another project of ours (flight gestures
// removed). Movements are relative to a neutral pose, with dead zones,
// tremor-tolerant smoothing and a release when the face is lost.

// Column-major camera space, +Y up. The user's right is camera left.
export function pose(m, scores = []) {
  if (!m || m.length !== 16 || !m.every(Number.isFinite) || m[14] >= -1) return null;
  const score = name => scores.find(s => s.categoryName === name)?.score ?? 0;
  return {
    yaw: Math.atan2(-m[8], m[10]),
    pitch: Math.atan2(m[9], Math.hypot(m[8], m[10])),
    roll: Math.atan2(m[1], m[5]), // YXZ roll, independent of yaw
    x: m[12] / m[14], y: -m[13] / m[14], depth: -m[14],
    brow: score('browInnerUp'),
  };
}
const axis = (v, dead, full) => Math.sign(v) * Math.min(1, Math.max(0, (Math.abs(v) - dead) / (full - dead)));
// Hold through small tremors, then follow deliberate changes faster.
function smooth(prev, value, dt, tolerance = 0.012) {
  const change = value - prev, speed = 4 + Math.min(14, Math.abs(change) * 80);
  const step = value === 0 ? change : Math.sign(change) * Math.max(0, Math.abs(change) - tolerance);
  return prev + step * (1 - Math.exp(-dt * speed));
}

export class HeadLook {
  constructor() { this.yaw = this.pitch = this.roll = 0; this.reset(); }
  reset() { this.neutral = null; this.last = -Infinity; this.targetYaw = this.targetPitch = this.targetRoll = 0; this.release(); }
  release() { this.held = null; this.turn = { rate: 0, dir: 0, since: 0 }; this.depth = 0; this.brow = false; this.browReady = false; this.lean = { dir: 0, since: 0 }; this.tilt = { dir: 0, since: 0, fired: false }; this.notch = this.route = 0; }

  sample(value, now) {
    if (!value) return this.release();
    const base = (this.neutral ??= value), dt = Math.min(0.2, (now - this.last) / 1000); this.last = now;
    const vertical = value.pitch - base.pitch, roll = value.roll - base.roll;
    this.targetYaw = smooth(this.targetYaw, axis(value.yaw - base.yaw, 0.055, 0.58) * 1.12, dt, 0.032);
    this.targetPitch = smooth(this.targetPitch, axis(vertical + value.y - base.y, 0.05, 0.6) * 1.05, dt, 0.032);
    const gain = Math.min(1, Math.max(0, (Math.abs(roll) - 0.04) / 0.06));
    this.targetRoll = smooth(this.targetRoll, -roll * gain, dt, 0);

    // Looking is immediate, but holding a level turn keeps the view going round.
    // A head tilt adds apparent yaw, so it never spins the view.
    const spin = Math.abs(roll) < 0.14 ? axis(value.yaw - base.yaw, 0.32, 0.66) * 1.65 : 0, way = Math.sign(spin);
    if (way !== this.turn.dir) this.turn = { rate: 0, dir: way, since: now };
    if (way && now - this.turn.since >= 220) this.turn.rate = smooth(this.turn.rate, spin, dt, 0.04);

    // Raised eyebrows: whistle for as long as they stay up
    if (value.brow < 0.35) { this.browReady = true; this.brow = false; }
    if (this.browReady && value.brow > 0.72) this.brow = true;

    // Leaning steps the lever one notch, then again if the lean is held
    this.depth = smooth(this.depth, 1 - value.depth / base.depth, dt);
    const lean = this.lean.dir ? axis(this.depth, 0.07, 0.21) : axis(this.depth, 0.1, 0.21), dir = Math.sign(lean);
    // Her hand on the lever wins: this lean is ignored until she sits back, leans the other way or clearly further
    if (this.held && (dir !== this.held.dir || (this.depth - this.held.depth) * dir > 0.06)) { this.held = null; this.lean = { dir, since: now + 300 }; }
    if (this.held) this.lean = { dir, since: Infinity };
    else if (dir !== this.lean.dir) this.lean = { dir, since: now + 300 };
    else if (dir && now >= this.lean.since) { this.notch += dir; this.lean.since = now + 1100; }

    // A held sideways tilt picks a track, once per tilt
    const td = Math.abs(roll) > (this.tilt.dir ? 0.12 : 0.2) ? Math.sign(roll) : 0;
    if (td !== this.tilt.dir) this.tilt = { dir: td, since: now, fired: false };
    else if (td && !this.tilt.fired && now - this.tilt.since >= 220) { this.route = td; this.tilt.fired = true; }
  }
  /** The lever was moved by hand: let go of the current lean. */
  yield() { this.notch = 0; if (this.lean.dir) this.held = { dir: this.lean.dir, depth: this.depth }; }
  /** Lever steps (+/-) and route (-1 left, +1 right) since last asked. */
  take() { const r = { notch: this.notch, route: this.route }; this.notch = this.route = 0; return r; }

  update(now, dt) {
    const lost = now - this.last > 350; if (lost) this.release();
    const blend = 1 - Math.exp(-dt * (lost ? 7 : 13));
    for (const [k, t] of [['yaw', this.targetYaw], ['pitch', this.targetPitch], ['roll', this.targetRoll]]) {
      const goal = lost ? 0 : t; this[k] += (goal - this[k]) * blend; if (Math.abs(this[k] - goal) < 0.0005) this[k] = goal;
    }
    return !lost;
  }
}

// The other train crossing the sky ahead: a smooth line the wagons follow, clear of every hill.
import * as THREE from 'three';
import { skyFloor } from './world.js';
export class FlyPast {
  constructor(at, dir, trainLength) {
    const d = dir.clone().setY(0).normalize(), left = new THREE.Vector3(d.z, 0, -d.x), s = Math.random() < 0.5 ? 1 : -1, p = (a, b, y) => { const q = at.clone().addScaledVector(d, a).addScaledVector(left, b * s); q.y = Math.max(at.y + y, skyFloor(q.x, q.z) + 5); return q; };
    this.curve = new THREE.CatmullRomCurve3([p(95, 150, 62), p(85, 95, 42), p(66, 45, 24), p(55, 5, 17), p(62, -38, 22), p(88, -90, 40), p(125, -150, 66)]); this.curve.arcLengthDivisions = 400; this.run = this.curve.getLength(); this.length = this.run; this.d = trainLength + 8; this.t = 0; this.speed = 17;
  }
  update() {}
  at(d, pos, tan) { const u = Math.max(0, Math.min(1, d / this.run)); this.curve.getPointAt(u, pos); if (tan) this.curve.getTangentAt(u, tan); return pos; }
  up(d, out) { const u = Math.max(0.01, Math.min(0.97, d / this.run)), a = this.curve.getTangentAt(u), b = this.curve.getTangentAt(u + 0.03); return out.set((b.x - a.x) * 2.5, 1, (b.z - a.z) * 2.5).normalize(); }
  head(d, out) { this.curve.getTangentAt(Math.max(0, Math.min(1, d / this.run)), out); out.y = 0; return out.normalize(); }
}

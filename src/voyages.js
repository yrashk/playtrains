// Journeys that carry the whole train: a ferry across the ocean. The train stands on its own rails; `carry` moves it with the ship.
import * as THREE from 'three';
import { Kit, box, ball, cyl, cone, torus, glowMat, rand, smooth } from './kit.js';
import { V, slab, water } from './scenery.js';
import { sign } from './world.js';
import { cloudSea } from './land-kit.js';
import { makeSleigh, makeSanta, animateSanta } from './santa.js';

const ease = k => k * k * (3 - 2 * k), turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

/** A big ferry with rails on its deck. +z is the bow, y = 0 the foot of the rails. */
function ship() {
  const g = new THREE.Group(), k = new Kit(), w = new Kit(), HULL = '#2f7f8f', WHITE = '#fbfaf5', plan = (W, L) => { const s = new THREE.Shape(), r = W * 0.42; s.moveTo(-W / 2, -L / 2 + r); s.quadraticCurveTo(-W / 2 + 0.3, -L / 2, -W * 0.3, -L / 2); s.lineTo(W * 0.3, -L / 2); s.quadraticCurveTo(W / 2 - 0.3, -L / 2, W / 2, -L / 2 + r); s.lineTo(W / 2, L / 2 - r); s.quadraticCurveTo(W / 2 - 0.3, L / 2, W * 0.3, L / 2); s.lineTo(-W * 0.3, L / 2); s.quadraticCurveTo(-W / 2 + 0.3, L / 2, -W / 2, L / 2 - r); return s; };
  const layer = (W, L, h, y, c, o) => { const e = new THREE.ExtrudeGeometry(plan(W, L), { depth: h, bevelEnabled: false, curveSegments: 8 }); e.rotateX(-Math.PI / 2); k.add(e, c, 0, y, 0, o); };
  layer(8.6, 44.6, 1.5, -3.9, '#a3392f'); layer(9.4, 46.4, 1.5, -2.5, HULL, { pbr: [0.3, 0.1, 0.1] }); layer(9.7, 46.8, 0.3, -1.05, '#ffd34e'); layer(9.6, 46.6, 0.78, -0.78, WHITE, { pbr: [0.3, 0, 0.1] }); layer(9.2, 46.2, 0.06, 0, '#b58a5a');
  for (let i = 0; i < 44; i++) k.add(slab(9, 0.03, 0.05), '#8f6a40', 0, 0.075, -21.8 + i * 1.02);
  for (const x of [-0.6, 0.6]) k.add(slab(0.14, 0.21, 47), '#c9cede', x, 0.255, 0, { pbr: [0.3, 0.6, 0] }); for (let i = 0; i < 44; i++) k.add(slab(2, 0.12, 0.42), '#7a4b33', 0, 0.12, -22.5 + i * 1.047);
  // rails along the sides, open where people step ashore
  for (const s of [-1, 1]) for (let i = 0; i < 37; i++) { const z = -18 + i; if (s > 0 && Math.abs(z - 9) < 2.6) continue; k.add(slab(0.09, 1.1, 0.09), WHITE, s * 4.55, 0.6, z); if (i < 36 && !(s > 0 && Math.abs(z + 0.5 - 9) < 2.6)) for (const y of [0.45, 0.8, 1.15]) k.add(slab(0.07, 0.07, 1), y > 1 ? '#c98f5c' : WHITE, s * 4.55, y, z + 0.5); if (i % 6 === 3) k.add(torus(0.36, 0.11, 10, 22), '#ff6a3c', s * 4.64, 0.7, z, { r: [0, Math.PI / 2, 0] }); }
  // two deckhouses joined by the bridge, high enough for any train
  for (const s of [-1, 1]) { k.add(box(1.9, 5.9, 11, 0.25), WHITE, s * 3.45, 3, -5, { pbr: [0.35, 0, 0.1] }).add(slab(0.05, 0.28, 11.02), HULL, s * 4.42, 5.35, -5); for (let i = 0; i < 7; i++) for (const y of [1.9, 3.7]) w.add(cyl(0.34, 0.34, 0.06, 20), '#ffd98a', s * 4.41, y, -9.4 + i * 1.47, { r: [0, 0, Math.PI / 2] }); for (let i = 0; i < 7; i++) for (const y of [1.9, 3.7]) k.add(torus(0.36, 0.06, 8, 22), '#ffd34e', s * 4.42, y, -9.4 + i * 1.47, { r: [0, Math.PI / 2, 0] });
    k.add(cyl(0.62, 0.72, 3, 22), HULL, s * 3.3, 9.3, -8.2, { r: [-0.12, 0, 0] }).add(cyl(0.64, 0.64, 0.6, 22), '#ffd34e', s * 3.3, 10.2, -8.32, { r: [-0.12, 0, 0] }).add(cyl(0.6, 0.6, 0.3, 22), '#33384f', s * 3.3, 10.9, -8.4, { r: [-0.12, 0, 0] });
    k.add(ball(0.75, 18), '#ff8a3c', s * 4.9, 7.1, -8, { s: [0.7, 0.6, 2] }).add(ball(0.7, 18), WHITE, s * 4.9, 7.3, -8, { s: [0.68, 0.5, 1.9] }); }
  k.add(box(9.6, 0.4, 11.6, 0.12), WHITE, 0, 6.1, -5).add(box(7.6, 1.7, 5, 0.3), WHITE, 0, 7.1, -2.6, { pbr: [0.35, 0, 0.1] }).add(box(8.2, 0.22, 5.8, 0.1), HULL, 0, 8.05, -2.6); for (let i = 0; i < 8; i++) w.add(box(0.72, 0.75, 0.06, 0.03), '#bfeaf2', -3 + i * 0.86, 7.25, -0.08); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) w.add(box(0.06, 0.75, 0.8, 0.03), '#bfeaf2', s * 3.82, 7.25, -4.2 + i * 1.05);
  for (let i = 0; i < 22; i++) for (const s of [-1, 1]) k.add(slab(0.06, 0.7, 0.06), WHITE, s * 4.7, 6.6, -10.6 + i * 0.5); for (const s of [-1, 1]) k.add(slab(0.07, 0.07, 11), '#c98f5c', s * 4.7, 6.95, -5.3);
  k.add(cyl(0.07, 0.12, 5, 10), WHITE, 0, 10.6, -3).add(slab(2.4, 0.08, 0.08), WHITE, 0, 11.6, -3); const FLAGS = ['#e33b4e', '#ffd34d', '#2fa36b', '#3f7de0', '#ff9df0']; for (const e of [-1, 1]) for (let i = 1; i < 18; i++) { const t = i / 18, z = e > 0 ? -3 + t * 25 : -3 - t * 19, y = 13 - t * 11.6 - Math.sin(t * Math.PI) * 1.4; k.add(cone(0.28, 0.6, 3), FLAGS[i % 5], 0, y, z, { r: [Math.PI, 0, 0], s: [0.12, 1, 1] }); }
  for (let i = 0; i <= 40; i++) for (const s of [-1, 1]) w.add(ball(0.08, 6), i % 2 ? '#ffd98a' : '#fff6e3', s * 4.6, 1.35, -20 + i); const name = sign('Sea Star', 3.4); name.position.set(0, 6.95, 0.02); name.position.z = 0.75; g.add(name);
  g.add(k.mesh(), w.mesh(glowMat)); return g;
}
/** A great whale: back, flippers and tail, blowing a fountain. */
export function whale(col = '#4d6a8f', belly = '#dfe9f2', L = 9) {
  const g = new THREE.Group(), k = new Kit(), o = { pbr: [0.35, 0, 0.12] }; for (let i = 0; i < 14; i++) { const t = i / 13, r = L * 0.16 * Math.sin(Math.min(1, t * 1.7 + 0.24) * Math.PI * 0.5) * (1 - Math.max(0, t - 0.45) * 1.55); k.add(ball(Math.max(0.14, r), 20), col, 0, 0, L * (0.45 - t * 0.95), { s: [1, 0.92, 1.35], ...o }); if (t < 0.6) k.add(ball(r * 0.93, 18), belly, 0, -r * 0.2, L * (0.45 - t * 0.95), { s: [0.96, 0.88, 1.3], ...o }); }
  k.pair(ball(L * 0.16, 14), col, L * 0.17, -L * 0.07, L * 0.16, { s: [1.5, 0.14, 0.6], r: [0, 0.5, -0.4], ...o }).pair(ball(L * 0.14, 14), col, L * 0.12, 0.05, -L * 0.52, { s: [1.3, 0.13, 0.65], r: [0, 0.55, 0], ...o }).add(cone(L * 0.05, L * 0.12, 10), col, 0, L * 0.15, -L * 0.12, { r: [-0.6, 0, 0], s: [0.35, 1, 1.2], ...o }).pair(ball(L * 0.014, 12), '#1d1426', L * 0.142, -L * 0.005, L * 0.36, { pbr: [0.1, 0, 0] }).pair(ball(L * 0.005, 8), '#ffffff', L * 0.152, L * 0.004, L * 0.367);
  g.add(k.mesh()); return g;
}
/** Leap out of the water along `heading` and dive again. p runs 0..1; outside that it is hidden below. */
export function leap(o, x, z, heading, p, far, high, sea = -0.6) { const on = p > 0 && p < 1; o.visible = on; if (!on) return false; const s = Math.sin(p * Math.PI); o.position.set(x + Math.sin(heading) * far * (p - 0.5), sea - 2 + s * (high + 2), z + Math.cos(heading) * far * (p - 0.5)); o.rotation.set(-Math.cos(p * Math.PI) * 1.05, heading, 0, 'YXZ'); return true; }

/** A crane folded from one sheet of paper: body, neck, tail and two wings. `part`: 'body', 'right' or 'left' (one wing). Its beak points to +z. */
export function paperCrane(c, part) {
  const P = [], q = (...a) => P.push(...a.flat()), T = (a, b, d) => q(a, b, d);
  const top = [0, 0.34, 0], L = [-0.26, -0.18, 0], R = [0.26, -0.18, 0], F = [0, -0.08, 0.62], B = [0, -0.08, -0.62], keel = [0, -0.34, 0], neck = [0, 0.95, 1.12], beak = [0, 0.72, 1.5], tail = [0, 0.98, -1.35];
  if (!part || part === 'body') { for (const s of [L, R]) { T(top, s, F); T(top, s, B); T(keel, s, F); T(keel, s, B); T(s, neck, F); T(s, tail, B); } T(neck, beak, [0, 0.8, 1.02]); }
  const wing = s => { const a = [s * 0.06, 0.2, 0.5], b = [s * 0.06, 0.2, -0.5], m = [s * 1.15, 0.42, 0.06], e = [s * 2, 0.3, -0.2]; T(a, m, [s * 0.06, 0.24, 0]); T([s * 0.06, 0.24, 0], m, b); T(a, e, m); T(b, m, e); }; if (part !== 'body') { if (part !== 'left') wing(1); if (part !== 'right') wing(-1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...P, ...Array.from({ length: P.length / 9 }, (_, i) => [...P.slice(i * 9, i * 9 + 3), ...P.slice(i * 9 + 6, i * 9 + 9), ...P.slice(i * 9 + 3, i * 9 + 6)]).flat()], 3)); g.computeVertexNormals(); const col = new THREE.Color(c); return new Kit().add(g, '#' + col.getHexString()).geometry();
}

export class Ferry {
  constructor(scene) {
    this.rider = 'thai'; this.far = 'canada'; this.seconds = 34; this.lines = ['sail', 'whale']; this.k = 0;
    this.group = new THREE.Group(); this.ship = ship(); this.group.add(this.ship); scene.add(this.group);
    this.line = new THREE.CatmullRomCurve3([[-356, 90], [-355, 104], [-346, 135], [-326, 180], [-307, 230], [-298, 278], [-302, 315], [-319, 338], [-338, 346.5], [-352, 348]].map(([x, z]) => V(x, 1.6, z)), false, 'centripetal');
    this.sea = water(760, 420); this.sea.position.set(-340, -0.75, 240); this.sea.shore(() => 9); scene.add(this.sea);
    this.whales = [whale(), whale('#5b7a9c', '#e6eef5', 5.5)]; this.dolphins = [0, 1, 2, 3].map(() => whale('#7f9db8', '#f1f5fa', 2.6)); this.group.add(...this.whales, ...this.dolphins);
    { const n = 60, m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.7, 16, 8, 0, 6.283, 0, 1.7), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }), n), c = new THREE.Color(); this.jelly = m; this.spots = Array.from({ length: n }, (_, i) => { m.setColorAt(i, c.set(['#ff8ad0', '#8ad6ff', '#c79cff', '#9fffd8'][i % 4]).multiplyScalar(1.2)); const t = rand(0.5, 0.82), p = this.line.getPointAt(t); return { x: p.x + rand(-26, 26), z: p.z + rand(-10, 10), p: rand(6) }; }); m.userData.noAO = true; m.frustumCulled = false; m.renderOrder = 2; this.group.add(m); }
    this.a = new THREE.Matrix4(); this.set(0);
  }
  pose(k, rock = 0, t = 0) {
    const p = this.line.getPointAt(k), d = this.line.getTangentAt(k), yaw = turnTo(Math.PI / 2, Math.atan2(d.x, d.z), smooth(0.03, 0.2, k)); this.at = p; this.yaw = yaw;
    this.ship.position.set(p.x, p.y + rock * 0.16 * Math.sin(t * 1.1), p.z); this.ship.rotation.set(rock * 0.012 * Math.sin(t * 0.9), yaw, rock * 0.02 * Math.sin(t * 0.7)); this.ship.updateMatrix();
  }
  /** Lie still at one end. */
  set(end) { this.k = end; this.pose(end); if (!end) this.home = this.ship.matrix.clone().invert(); this.under = false; }
  /** Where the train on board is, or null while the ship lies at its own rails. */
  get carry() { return this.k === 0 && !this.under ? null : this.a.multiplyMatrices(this.ship.matrix, this.home); }
  sail(s, dir) { const q = Math.min(1, s / this.seconds), k = ease(dir > 0 ? q : 1 - q); this.q = q; this.under = q < 1; this.k = k; this.pose(k, smooth(0, 0.1, q) * smooth(1, 0.9, q), s); return q; }
  camera(eye, aim, s, tall) { const a = this.yaw + 2.35 + Math.sin(s * 0.09) * 0.85, d = 34 * Math.min(1.7, tall); aim.copy(this.at); aim.y += 3.5; eye.set(this.at.x + Math.sin(a) * d, 13 + 4 * Math.sin(s * 0.13), this.at.z + Math.cos(a) * d); return 1.5; }
  near(p) { return Math.hypot(p.x - this.at.x, p.z - this.at.z) < 260 || (p.z > 40 && p.z < 460 && p.x < -150); }
  /** Dolphins answer a tap or the whistle. */
  play() { this.hop = 0.001; }
  update(t, dt, near, spark) {
    this.group.visible = this.sea.visible = near; if (!near) return; this.sea.material.uniforms.t.value = t; const under = this.under;
    if (this.hop) { this.hop += dt; if (this.hop > 2.2) this.hop = 0; }
    this.dolphins.forEach((o, i) => { const q = this.hop ? this.hop / 1.4 - i * 0.12 : under ? ((t * 0.42 + i * 0.27) % 2.4) : -1, s = i % 2 ? 1 : -1, x = this.at.x + Math.cos(this.yaw) * s * (8 + i) + Math.sin(this.yaw) * (12 + i * 2), z = this.at.z - Math.sin(this.yaw) * s * (8 + i) + Math.cos(this.yaw) * (12 + i * 2); const was = o.visible; if (leap(o, x, z, this.yaw, under || this.hop ? q : -1, 7, 2.4) !== was) spark(V(o.position.x, -0.4, o.position.z), 14, ['#ffffff', '#cdeeff'], 3, 0.8, 6); });
    this.whales.forEach((o, i) => { const c = this.line.getPointAt(0.42 + i * 0.05), q = ((t + i * 1.3) % 9) / 3.4, was = o.visible; if (leap(o, c.x + (i ? 20 : 25), c.z, 0.35, under ? q : -1, i ? 9 : 13, i ? 3 : 4.6) !== was && under) { spark(V(o.position.x, 0, o.position.z), 60, ['#ffffff', '#bfe6f5'], 7, 1.3, 7); } });
    const m = this.jelly, e = new THREE.Object3D(); m.visible = under; if (under) { this.spots.forEach((q, i) => { const b = Math.sin(t * 1.8 + q.p); e.position.set(q.x + Math.sin(t * 0.3 + q.p) * 1.5, -0.68 + b * 0.08, q.z); e.scale.set(1 + b * 0.14, 0.75 - b * 0.16, 1 + b * 0.14); e.updateMatrix(); m.setMatrixAt(i, e.matrix); }); m.instanceMatrix.needsUpdate = true; }
  }
}

/** A road of northern lights between two hilltop stations: the train leaves the rails, flies, and lands on others. */
export class SkyRide {
  /** ways: the points in between, on the way back and on the way out. `deer`: Santa's team pulls the train. */
  constructor(scene, seg, s, stub, end, { rider, far, seconds, lines, ways, deer = false, cranes = false }) {
    Object.assign(this, { rider, far, seconds, lines, deer, cranes }); this.night = !cranes; this.k = 0; this.group = new THREE.Group(); this.group.visible = false; scene.add(this.group);
    const a = seg.frame(s).pos, b = stub.frame(end).pos; this.shift = new THREE.Matrix4().makeTranslation(b.x - a.x, b.y - a.y, b.z - a.z);
    const run = (from, mid, to) => { const P = [[from.x - 47, from.y, from.z], [from.x - 40, from.y, from.z], [from.x, from.y, from.z], [from.x + 9, from.y, from.z], ...mid, [to.x - 45, to.y + 0.6, to.z], [to.x - 38, to.y, to.z], [to.x, to.y, to.z], [to.x + 8, to.y, to.z]], c = new THREE.CatmullRomCurve3(P.map(p => V(...p)), false, 'centripetal'); c.arcLengthDivisions = 600; const L = c.getLength(), find = q => { let best = 0, d = 1e9; for (let i = 0; i <= 900; i++) { const e = c.getPointAt(i / 900).distanceTo(q); if (e < d) { d = e; best = i / 900; } } return best * L; }; return { c, L, d0: find(from), d1: find(to) }; };
    this.ways = [run(b, ways[0], a), run(a, ways[1], b)];
    if (deer) { this.team = makeSleigh(); this.santa = makeSanta(); this.santa.position.set(0, 0.35, 0.25); this.team.add(this.santa); this.team.traverse(q => { q.raycast = () => {}; }); this.group.add(this.team); const sea = new THREE.Mesh(new THREE.PlaneGeometry(1700, 1900).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#46508f' })); sea.position.set(-150, -3.5, 300); this.group.add(sea); cloudSea(this.group, -130, 150, 160, 215, 16, () => true, { n: 90, color: '#cfd4f2' }); }
    if (cranes) this.fold();
    this.glow = this.ways.map(w => { const n = 260, make = (low, wide, high) => { const P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const d = w.d0 + 6 + (w.d1 - w.d0 - 44) * i / n, p = w.c.getPointAt(d / w.L), t = w.c.getTangentAt(d / w.L), s = V(t.z, 0, -t.x).normalize(); for (const e of [0, 1]) { P.push(p.x + s.x * (e - 0.5) * wide, p.y + low + e * high, p.z + s.z * (e - 0.5) * wide); U.push(i / n, e); } if (i < n) { const q = i * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; };
      const mat = road => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: cranes ? THREE.NormalBlending : THREE.AdditiveBlending, uniforms: { t: { value: 0 }, at: { value: 0 }, dim: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 u; uniform float t,at,dim; vec3 hue(float h){ return .55+.45*cos(6.283*(h+vec3(0.,.33,.67))); } void main(){ float ends=smoothstep(0.,.05,u.x)*smoothstep(1.,.95,u.x);
        ${road ? 'vec3 c=' + (deer ? 'mix(vec3(1.,.72,.25),vec3(1.,.95,.8),.5+.5*sin(u.y*19.))' : 'hue(u.y*.8+.55)') + '*(.8+.35*sin(u.x*220.-t*5.)); float a=smoothstep(0.,.12,u.y)*smoothstep(1.,.88,u.y)*.85;' : 'float f=.5+.5*sin(u.x*70.+sin(u.x*31.+t*.8)*3.+t); vec3 c=mix(vec3(.2,1.,.65),vec3(.65,.35,1.),1.-u.y); float a=pow(clamp(u.y,0.,1.),1.6)*(.25+.75*f)*.55;'}
        ${cranes ? (road ? 'vec2 g=vec2(u.x*150.,u.y*3.); float s=mod(floor(g.x)+floor(g.y),2.),f=length(fract(g)-.5); vec3 p=mix(vec3(1.,.78,.87),vec3(1.,.95,.9),s); p=mix(p,vec3(1.,.55,.7),smoothstep(.3,.26,f)*s); gl_FragColor=vec4(p,ends*dim*.94*step(.03,u.y)*step(u.y,.97)); return;' : 'gl_FragColor=vec4(1.,.8,.88,ends*dim*pow(clamp(u.y,0.,1.),2.)*.16); return;') : ''}
        gl_FragColor=vec4(c*a*ends*dim*(.45+.8*smoothstep(.25,0.,abs(u.x-at))),1.); }` });
      const road = new THREE.Mesh(make(-0.1, 4.4, 0), mat(true)), veil = new THREE.Mesh(make(-15, 0.4, 14.8), mat(false)); for (const m of [road, veil]) { m.userData.noAO = true; m.frustumCulled = false; m.raycast = () => {}; m.renderOrder = 3; this.group.add(m); } return [road, veil]; });
    const self = this; this.route = { t: 0, d: 0, update() {}, at(d, out) { const w = self.way; return w.c.getPointAt(Math.max(0, Math.min(1, d / w.L)), out); }, up(d, out) { const w = self.way, a = w.c.getTangentAt(Math.max(0, Math.min(1, (d - 5) / w.L))), b = w.c.getTangentAt(Math.max(0, Math.min(1, (d + 5) / w.L))); return out.set((b.x - a.x) * 1.2, 1, (b.z - a.z) * 1.2).normalize(); } };
    this.at = V(); this.head = V();
  }
  /** A flock of paper cranes, and the ocean under it. */
  fold() {
    const n = (this.n = 46), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, emissive: '#ffffff', emissiveIntensity: 0.12 }), COL = ['#ff7eb6', '#ffd34e', '#5cb8ff', '#7fd88a', '#ffffff', '#c79cff', '#ff8a5a']; this.flock = ['body', 'right', 'left'].map(p => { const g = paperCrane('#ffffff', p), m = new THREE.InstancedMesh(g, mat, n); m.frustumCulled = false; m.raycast = () => {}; const c = new THREE.Color(); for (let i = 0; i < n; i++) m.setColorAt(i, c.set(COL[i % 7])); this.group.add(m); return m; });
    this.birds = Array.from({ length: n }, (_, i) => i < 8 ? { d: 9 - Math.floor(i / 2) * 8.6, x: (i % 2 ? 1 : -1) * 4.2, y: 1.3, s: 1.9, p: i } : { d: rand(-46, 26), x: (i % 2 ? 1 : -1) * rand(8, 22), y: rand(-7, 9), s: rand(0.9, 1.6), p: rand(6) });
    this.ocean = water(1500, 1500, { deep: '#1f8fb8', shallow: '#5fd6cf' }); this.ocean.position.set(-900, -1.8, 330); this.ocean.shore(() => 9); this.group.add(this.ocean); cloudSea(this.group, -900, -520, 0, 330, 14, (x, z) => Math.sin(x * 0.05) * Math.sin(z * 0.06) > 0.2, { n: 70 });
  }
  flap(t) {
    const w = this.way, e = (this.e ??= new THREE.Object3D()), o = (this.o ??= new THREE.Object3D()), p = V(), h = V(), m = new THREE.Matrix4(); if (e.children.length === 0) { e.rotation.order = 'YXZ'; e.add(o); }
    this.birds.forEach((b, i) => { const k = Math.max(0, Math.min(1, (this.route.d + b.d) / w.L)); w.c.getPointAt(k, p); w.c.getTangentAt(k, h); const yaw = Math.atan2(h.x, h.z), c = Math.cos(yaw), s = Math.sin(yaw), f = Math.sin(t * 3.2 + b.p); e.position.set(p.x + c * b.x, p.y + 1.4 + b.y - f * 0.2 + Math.sin(t * 0.7 + b.p) * (i < 8 ? 0.15 : 1), p.z - s * b.x); e.rotation.set(-Math.asin(h.y), yaw, 0); e.scale.setScalar(b.s * (0.02 + 0.98 * this.dim)); e.updateMatrix(); this.flock[0].setMatrixAt(i, e.matrix); for (const q of [1, 2]) { o.rotation.set(0, 0, (q === 1 ? 1 : -1) * (0.15 + f * 0.5)); o.updateMatrix(); this.flock[q].setMatrixAt(i, m.multiplyMatrices(e.matrix, o.matrix)); } }); for (const q of this.flock) q.instanceMatrix.needsUpdate = true; this.ocean.material.uniforms.t.value = t;
  }
  /** Just ahead of the engine, noses along the way. */
  drive(t) { const w = this.way, at = d => Math.max(0, Math.min(1, d / w.L)), p = this.team.position; w.c.getPointAt(at(this.route.d + 6.5), p); w.c.getTangentAt(at(this.route.d + 6.5), this.nose ??= V()); this.team.rotation.set(-Math.asin(this.nose.y), Math.atan2(this.nose.x, this.nose.z), 0, 'YXZ'); this.team.userData.deer.forEach((d, i) => { d.position.y = Math.abs(Math.sin(t * 7 + i * 1.3)) * 0.35; d.rotation.x = Math.sin(t * 7 + i * 1.3) * 0.12; }); animateSanta(this.santa, t, 0.5 + 0.5 * Math.sin(t * 0.9)); }
  set(end) { this.k = end; this.under = false; this.group.visible = false; }
  get carry() { return this.k ? this.shift : null; }
  sail(s, dir, train) {
    if (!this.under) { this.route.t = 0; this.route.landed = false; this.route.shut = 0; } const q = Math.min(1, s / this.seconds), w = (this.way = this.ways[dir]), k = ease(q), e = k; this.dir = dir; this.under = q < 1; this.k = dir; this.group.visible = this.under; this.dim = smooth(0, 0.08, q) * smooth(1, 0.94, q); this.along = e;
    const d = w.d0 + (w.d1 - w.d0) * e, r = this.route; train.travel += Math.abs(d - (this.last ?? d)); this.last = d; r.d = d; r.t = s; r.landed = q > 0.93; train.route = this.under ? r : null; if (!this.under) { train.speed = 0; this.last = undefined; } this.q = q; w.c.getPointAt(Math.min(1, d / w.L), this.at); w.c.getTangentAt(Math.min(1, d / w.L), this.head); return q;
  }
  camera(eye, aim, s, tall) { const yaw = Math.atan2(this.head.x, this.head.z), a = yaw + Math.PI + 0.75 + Math.sin(s * 0.16) * 0.95 * smooth(0.95, 0.6, this.q ?? 0), d = (this.deer ? 23 : 27) * Math.min(1.5, tall); aim.copy(this.at).addScaledVector(this.head, this.deer ? 5 : -7); aim.y += 1.5; eye.set(this.at.x + Math.sin(a) * d, this.at.y + 8 + 5 * Math.sin(s * 0.21), this.at.z + Math.cos(a) * d); return 2.2; }
  near() { return false; }
  play() { this.star = 1; }
  update(t, dt, near, spark) { if (!this.under) { this.group.visible = false; return; } if (this.team) this.drive(t); if (this.flock) this.flap(t); this.glow.forEach((g, i) => g.forEach(m => { m.visible = i === this.dir; const u = m.material.uniforms; u.t.value = t; u.at.value = this.along; u.dim.value = this.dim; })); if (Math.random() < dt * 24) spark(V(this.at.x + rand(-14, 14), this.at.y + rand(-4, 9), this.at.z + rand(-14, 14)), 1, ['#ffffff', '#9fffd8', '#d0b0ff', '#ffe9a8'], 0.5, 2.2, 0.2); if (this.star) { this.star = 0; spark(this.at.clone().addScaledVector(this.head, 6).setY(this.at.y + 5), 60, ['#ffffff', '#9fffd8', '#ffd34d', '#ff9df0'], 6, 1.6, 1); } }
}

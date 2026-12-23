// Things every land is built from: planted trees, platforms, painted ground, houses and water.
import * as THREE from 'three';
import { Kit, box, ball, cyl, cone, torus, prism, glow, glowMat, solidMat, airyMat, withPbr, rand, smooth } from './kit.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), slab = (w, h, d) => new THREE.BoxGeometry(w, h, d);

/** A piece of ground coloured by a function of place, height and steepness. */
/** Long work in small slices: `if (late()) yield;` gives the picture a turn. */
export const slices = (ms = 4) => { let t = performance.now(); return () => { const n = performance.now(); if (n - t < ms) return false; t = n; return true; }; };
/** Do sliced work in one go. */
export const atOnce = it => { for (;;) { const r = it.next(); if (r.done) return r.value; } };
export const paintedGround = (...a) => atOnce(paintGround(...a));
export function* paintGround(x0, x1, z0, z1, step, height, colorAt, rough = 0.92) {
  const nx = Math.round((x1 - x0) / step), nz = Math.round((z1 - z0) / step), g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position, C = new Float32Array(p.count * 3), c = new THREE.Color(); const late = slices(); for (let i = 0; i < p.count; i++) { p.setY(i, height(p.getX(i), p.getZ(i))); if (i % 32 === 0 && late()) yield; } g.computeVertexNormals(); yield; const n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { colorAt(p.getX(i), p.getZ(i), p.getY(i), n.getY(i), c); C.set([c.r, c.g, c.b], i * 3); if (i % 32 === 0 && late()) yield; }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); withPbr(g, rough, 0, 0.05); const m = new THREE.Mesh(g, solidMat); m.receiveShadow = true; return m;
}
/** Many copies of one shape; list items are [x, y, z, scale, turn, colour]. Split into tiles so unseen ones are skipped. */
export function planted(group, geo, list, { shadow = true, mat = airyMat, tile = 55 } = {}) {
  const tiles = new Map(); for (const q of list) { const k = Math.floor(q[0] / tile) + ',' + Math.floor(q[2] / tile); tiles.has(k) ? tiles.get(k).push(q) : tiles.set(k, [q]); }
  const o = new THREE.Object3D(), c = new THREE.Color();
  for (const t of tiles.values()) { const m = new THREE.InstancedMesh(geo, mat, t.length); t.forEach(([x, y, z, s = 1, r = 0, col], i) => { o.position.set(x, y, z); o.rotation.set(0, r, 0); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (col) m.setColorAt(i, c.set(col)); }); m.castShadow = shadow; m.receiveShadow = true; m.computeBoundingSphere(); m.raycast = () => {}; group.add(m); }
}
/** Random free places: ok(x, z) decides, gap keeps them apart. */
export function scatter(n, x0, x1, z0, z1, gap, ok) {
  const out = [], cell = new Map(), key = (x, z) => Math.floor(x / gap) + ',' + Math.floor(z / gap);
  for (let i = 0; i < n * 30 && out.length < n; i++) { const x = rand(x0, x1), z = rand(z0, z1); let bad = false; for (let a = -1; a <= 1 && !bad; a++) for (let b = -1; b <= 1 && !bad; b++) for (const q of cell.get(key(x + a * gap, z + b * gap)) ?? []) if (Math.hypot(q[0] - x, q[1] - z) < gap) bad = true; if (bad || !ok(x, z)) continue; out.push([x, z]); const k = key(x, z); cell.has(k) ? cell.get(k).push([x, z]) : cell.set(k, [[x, z]]); }
  return out;
}

/** A leaning palm with arching, feathered leaves. */
export function palm(H = 6, lean = 0.9, leaf = '#3f9a4a') {
  const k = new Kit(), at = t => [lean * t * t, H * t, 0]; for (let i = 0; i < 9; i++) { const a = at(i / 9), b = at((i + 1) / 9); k.add(cyl(0.13 - i * 0.004, 0.17 - i * 0.004, H / 9 + 0.05, 7), i % 2 ? '#a58560' : '#927350', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, { r: [0, 0, -Math.atan2(b[0] - a[0], b[1] - a[1])], pbr: [0.95, 0, 0] }); }
  const P = [], C = [], dark = new THREE.Color(leaf).multiplyScalar(0.62), light = new THREE.Color(leaf).lerp(new THREE.Color('#c8e46a'), 0.35);
  for (let f = 0; f < 11; f++) { const a = f / 11 * 6.283, L = 2.5 + (f % 3) * 0.3, up = f % 2 ? 0.7 : 0.25, q = (t, s) => { const r = L * t, y = H + up * Math.sin(t * 2.2) * 1.1 - t * t * 1.5 - Math.abs(s) * 0.22, w = s * 0.42 * Math.sin(Math.min(1, t * 1.15 + 0.1) * Math.PI) ** 0.6; return [lean + Math.cos(a) * r - Math.sin(a) * w, y, Math.sin(a) * r + Math.cos(a) * w]; };
    for (let i = 0; i < 11; i++) { const t0 = i / 11, t1 = (i + 1.7) / 11; for (const s of [-1, 1]) for (const tri of [[q(t0, 0), q(t1, 0), q((t0 + t1) / 2 + 0.1, s * 1.25)]]) for (const p of tri) { P.push(...p); const c = s > 0 ? light : dark; C.push(c.r, c.g, c.b); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); withPbr(g, 0.55, 0, 0.3); for (let i = 0; i < 3; i++) k.add(ball(0.17, 7), '#7a5a35', lean + Math.cos(i * 2.1) * 0.2, H - 0.15, Math.sin(i * 2.1) * 0.2); return k.raw(g).geometry();
}
export const leafMat = solidMat.clone(); leafMat.onBeforeCompile = solidMat.onBeforeCompile; leafMat.customProgramCacheKey = () => 'solidfalse'; leafMat.side = THREE.DoubleSide;
/** A broad tree made of lumpy clouds of leaves. */
export function broadTree({ H = 4, R = 1.8, leaf = '#3f8f45', trunk = '#7a5a40', puffs = 7, flat = 0.75, hi = '#a8d860' } = {}) {
  const k = new Kit().add(cyl(0.14 * R / 1.8, 0.28 * R / 1.8, H, 8), trunk, 0, H / 2, 0, { pbr: [0.95, 0, 0] }), base = new THREE.Color(leaf), top = new THREE.Color(hi);
  for (let i = 0; i < puffs; i++) { const a = i * 2.4, r = i ? R * 0.62 : 0, y = H + (i ? ((i * 5) % 7) / 7 * R * 0.7 - R * 0.15 : R * 0.45), g = new THREE.SphereGeometry(R * (i ? 0.62 : 0.85), 14, 10), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j), Y = p.getY(j), z = p.getZ(j), w = 1 + 0.13 * Math.sin(x * 5 + i) * Math.sin(Y * 6) + 0.1 * Math.sin(z * 7 + Y * 3); p.setXYZ(j, x * w, Y * w * flat, z * w); } g.computeVertexNormals(); k.add(g, '#' + base.clone().lerp(top, 0.12 + 0.4 * ((i * 3) % 5) / 5).getHexString(), Math.cos(a) * r, y, Math.sin(a) * r, { pbr: [0.9, 0, 0.18] }); }
  return k.geometry();
}
/** A rock tower with green on top and in the folds, like the limestone islands. */
export function tower(r, h, { rock = '#a7a096', green = '#4b8f47', green2 = '#2f7347', wob = 0 } = {}) {
  const g = new THREE.CylinderGeometry(r * 0.62, r, h, 40, 22), p = g.attributes.position; const cap = new THREE.SphereGeometry(r * 0.66, 40, 12, 0, 6.2832, 0, 1.5708);
  cap.scale(1, 0.55, 1); cap.translate(0, h / 2 - 0.1, 0); const bend = q => { for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), a = Math.atan2(z, x), w = 1 + 0.13 * Math.sin(a * 3 + wob) + 0.08 * Math.sin(a * 7 + y * 0.4 + wob) + 0.05 * Math.sin(y * 1.6 + a * 2) - 0.1 * Math.exp(-((y + h / 2 - 0.5) ** 2) / 2); q.setXYZ(i, x * w, y + 0.3 * Math.sin(a * 5 + wob), z * w); } }; bend(p); bend(cap.attributes.position); g.computeVertexNormals(); cap.computeVertexNormals();
  const out = new Kit().add(g, '#ffffff', 0, h / 2).add(cap, '#ffffff', 0, h / 2).geometry(); const n = out.attributes.normal, q = out.attributes.position, c = out.attributes.color, a = new THREE.Color(rock), b = new THREE.Color(green), d = new THREE.Color(green2), e = new THREE.Color(); for (let i = 0; i < q.count; i++) { const f = Math.sin(q.getX(i) * 1.7 + q.getY(i) * 0.9) * Math.sin(q.getZ(i) * 1.9 - q.getY(i) * 0.7); e.copy(a).multiplyScalar(0.85 + 0.15 * Math.sin(q.getY(i) * 2.1 + f)); if (n.getY(i) > 0.3 || f > 0.32) e.copy(f > 0.5 ? b : d); c.setXYZ(i, e.r, e.g, e.b); } withPbr(out, 0.92, 0, 0.08); return out;
}
/** A platform beside the rails, in the colours of the land. Returns its group; local -x is the train. */
export function halt(f, len, { top = '#c9683f', top2 = '#dc8450', edge = '#ffd34e', base = '#8a6b52', post = '#7a3b20', lamp = '#ffb648', roof, sign: board } = {}) {
  const g = new THREE.Group(), k = new Kit(), w = new Kit(), h = len / 2; k.add(slab(2.6, 0.7, len), base, 0, 0.3, 0, { pbr: [0.95, 0, 0] }); for (let i = 0; i < len; i++) for (let j = 0; j < 3; j++) k.add(slab(0.84, 0.06, 0.97), (i + j) % 2 ? top : top2, -0.86 + j * 0.86, 0.67, -h + 0.5 + i, { pbr: [0.5, 0, 0.1] }); k.add(slab(0.16, 0.1, len), edge, -1.24, 0.7, 0);
  for (const z of [-h + 0.5, h - 0.5]) { k.add(cyl(0.05, 0.08, 2.6, 10), post, 0.95, 1.9, z).add(ball(0.09, 10), '#ffd34e', 0.95, 3.2, z); w.add(ball(0.26, 12), lamp, 0.95, 3.45, z, { s: [1, 1.15, 1] }); const l = glow(lamp, 3, 0.3); l.position.set(0.95, 3.45, z); g.add(l); }
  for (let i = 0; i < 3; i++) k.add(slab(0.45, 0.06, 1.6), '#a5683f', 0.8, 1.15 + (i ? 0.12 + i * 0.16 : 0), -h + 1.9, { r: [0, 0, i ? 1.4 : 0] }); for (const z of [-h + 1.2, -h + 2.6]) k.add(slab(0.4, 0.45, 0.08), post, 0.8, 0.92, z);
  roof?.(k, w, len); if (board) { board.position.set(-0.2, 3.1, 0); board.rotation.y = -Math.PI / 2; g.add(board); }
  g.add(k.mesh(), w.mesh(glowMat)); g.position.copy(f.pos).addScaledVector(f.side, 3.1); g.position.y -= 0.1; g.rotation.y = f.angle; return g;
}
const aimer = new THREE.Object3D();
/** Turn for a part whose length runs along z, so that it points from a to b. */
export function aimed(a, b) { aimer.position.copy(a); aimer.up.set(0, 1, 0); aimer.lookAt(b); return [aimer.rotation.x, aimer.rotation.y, aimer.rotation.z]; }
/** Posts under a raised line, down to whatever is beneath. */
export function posts(seg, from, to, floor, { color = '#a5683f', cap = '#8a5636', gap = 6, thick = 0.22, min = 0.9, arches = false } = {}) {
  const k = new Kit(); for (let s = from; s < to; s += gap) { const f = seg.frame(s), y = floor(f.pos.x, f.pos.z) - 1, h = f.pos.y - y; if (h < min + 1) continue; for (const o of [-0.95, 0.95]) k.add(cyl(thick, thick * 1.2, h, 8), color, f.pos.x + f.side.x * o, y + h / 2 - 0.3, f.pos.z + f.side.z * o); k.add(slab(2.8, 0.35, 0.5), cap, f.pos.x, f.pos.y - 0.35, f.pos.z, { r: [0, f.angle, 0] }); }
  if (arches) for (let s = from; s < to - gap; s += gap) { const a = seg.frame(s), b = seg.frame(s + gap); k.add(slab(2.6, 0.3, a.pos.distanceTo(b.pos) + 0.3), cap, (a.pos.x + b.pos.x) / 2, (a.pos.y + b.pos.y) / 2 - 0.3, (a.pos.z + b.pos.z) / 2, { r: aimed(a.pos, b.pos) }); }
  return k;
}
/** Moving water, cheap enough for a whole sea. */
export function water(w, d, { deep = '#1f8fb8', shallow = '#5fd6cf', glint = '#ffffff', edge } = {}) {
  const m = new THREE.ShaderMaterial({ transparent: true, fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { t: { value: 0 }, a: { value: new THREE.Color(deep) }, b: { value: new THREE.Color(shallow) }, g: { value: new THREE.Color(glint) }, light: { value: 1 } }]),
    vertexShader: '#include <common>\n#include <fog_pars_vertex>\nattribute float shore; varying float vS; varying vec3 vP; void main(){ vS=shore; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vec4 mvPosition=viewMatrix*w; gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <common>\n#include <fog_pars_fragment>
      varying vec3 vP; varying float vS; uniform float t, light; uniform vec3 a,b,g; float n(vec2 p){ return sin(p.x+sin(p.y*1.3+t*.6))*sin(p.y+sin(p.x*1.1-t*.5)); }
      void main(){ vec2 p=vP.xz; float w=n(p*.55)+.6*n(p*1.3+3.)+.35*n(p*2.9), far=smoothstep(120.,20.,distance(cameraPosition,vP)); vec3 v=normalize(cameraPosition-vP); float fr=pow(1.-max(v.y,0.),4.);
        vec3 c=mix(a,b,clamp(vS+.1*w,0.,1.)); c=mix(c,vec3(.72,.9,.97),fr*.6); c+=g*smoothstep(.95,1.5,n(p*1.7+w)+.5*n(p*4.1+t)+.25*w)*.5*far; c+=g*smoothstep(.80,.97,vS+.07*sin(p.x*1.7+t)+.06*w)*.6; gl_FragColor=vec4(c*light,.94);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` });
  const g = new THREE.PlaneGeometry(w, d, 60, 60); g.rotateX(-Math.PI / 2); const o = new THREE.Mesh(g, m); o.userData.noAO = true; o.shoreline = function* (depth) { const p = g.attributes.position, S = new Float32Array(p.count), late = slices(); o.updateMatrixWorld(); for (let i = 0; i < p.count; i++) { S[i] = smooth(3.2, 0.1, depth(p.getX(i) + o.position.x, p.getZ(i) + o.position.z)); if (i % 32 === 0 && late()) yield; } g.setAttribute('shore', new THREE.BufferAttribute(S, 1)); return o; }; o.shore = depth => atOnce(o.shoreline(depth)); return o;
}
/** Golden light that marks something to look at. */
export function fact(group, pos) { const l = glow('#ffd34d', 5, 0.5); l.position.copy(pos); group.add(l); return l; }

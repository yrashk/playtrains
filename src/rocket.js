// The rocket between Christmas land and the Moon, and everything that hangs in the black sky: stars, Sun, Earth and Moon.
// The rocket lies on its cradle, Luna backs in through the open nose, it stands up, flies, stands down on the other side and lets her out.
import * as THREE from 'three';
import { Kit, box, ball, cyl, cone, torus, glow, glowMat, glowTexture, rand, smooth } from './kit.js';
import { V, slab, aimed } from './scenery.js';
import { SUN } from './world.js';
import { cloudSea } from './land-kit.js';

const ease = k => k * k * (3 - 2 * k), HALF = Math.PI / 2, RED = '#e8433a', WHITE = '#f7f8fc', GOLD = '#f2b632', AXIS = 1.95, R = 3, NOSE = 34.5, TIP = 45, SEAT = 30;
/** Where the Earth hangs, as seen from the Moon, and how far the eclipse has come (0 to 1). The Moon base plays with it. */
export const EARTH = { home: V(0.7, 0.4, -0.59).normalize(), at: V(0.7, 0.4, -0.59).normalize(), eclipse: 0, spin: 0 };

// --- The two worlds, painted by hand ------------------------------------------
const LANDS = [[-17, 21, -6, 35, 10, 37, 20, 32, 32, 31, 37, 20, 43, 12, 51, 11, 41, -2, 39, -15, 33, -26, 20, -35, 15, -27, 12, -16, 13, -5, 9, 4, -5, 5, -13, 9],
  [-9, 37, -9, 43, -2, 44, -5, 48, 3, 51, 8, 54, 10, 58, 5, 59, 6, 62, 15, 69, 28, 71, 40, 67, 60, 69, 80, 73, 105, 78, 140, 73, 170, 70, 180, 67, 165, 60, 160, 53, 155, 58, 140, 54, 133, 43, 128, 38, 126, 34, 122, 38, 121, 31, 115, 23, 108, 21, 107, 11, 101, 13, 103, 2, 98, 9, 95, 16, 90, 22, 82, 16, 78, 8, 73, 18, 67, 25, 57, 26, 59, 22, 52, 16, 43, 13, 35, 28, 36, 36, 28, 37, 24, 38, 20, 40, 13, 45, 18, 40, 15, 38, 8, 44, 0, 40, -2, 37],
  [-168, 66, -156, 71, -125, 70, -95, 72, -82, 68, -95, 60, -80, 52, -78, 60, -65, 60, -56, 52, -66, 45, -70, 42, -76, 35, -81, 31, -80, 25, -84, 30, -97, 28, -97, 20, -88, 21, -88, 16, -83, 10, -78, 8, -86, 12, -95, 16, -106, 22, -112, 29, -118, 34, -124, 41, -124, 49, -135, 58, -150, 60, -160, 56, -165, 61],
  [-55, 82, -20, 81, -22, 70, -43, 60, -53, 67, -68, 76], [-78, 8, -62, 10, -50, 1, -35, -6, -39, -15, -48, -26, -58, -36, -65, -42, -68, -54, -74, -50, -71, -30, -70, -18, -80, -5],
  [114, -22, 122, -17, 130, -12, 136, -12, 141, -11, 146, -19, 153, -27, 150, -37, 140, -38, 131, -31, 116, -35], [-180, -70, -60, -66, -40, -76, 0, -69, 60, -66, 130, -66, 180, -70, 180, -90, -180, -90],
  [-5, 50, 1, 52, -2, 57, -5, 58, -4, 54], [131, 32, 140, 36, 142, 44, 138, 38, 133, 35], [44, -25, 49, -14, 50, -17, 47, -25], [96, 5, 105, -5, 114, -8, 104, -5], [109, 1, 117, 6, 116, -3, 110, -2], [131, -1, 145, -5, 150, -10, 140, -8], [173, -41, 178, -38, 171, -44, 167, -46], [-24, 65, -14, 66, -18, 63]];
function canvasMap(paint, w = 1024, h = 512) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
const earthMap = () => canvasMap((c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H); for (const [k, q] of [[0, '#bfe4ff'], [0.16, '#2f86d8'], [0.5, '#1c62c4'], [0.84, '#2a78cf'], [1, '#d8efff']]) g.addColorStop(k, q); c.fillStyle = g; c.fillRect(0, 0, W, H);
  LANDS.forEach((L, n) => { c.beginPath(); for (let i = 0; i < L.length; i += 2) c.lineTo((L[i] + 180) / 360 * W, (90 - L[i + 1]) / 180 * H); c.closePath(); c.fillStyle = [3, 6].includes(n) ? '#ffffff' : '#58a95a'; c.strokeStyle = [3, 6].includes(n) ? '#e4f3ff' : '#8fd08a'; c.lineWidth = 4; c.lineJoin = 'round'; c.fill(); c.stroke(); });
  c.globalCompositeOperation = 'source-atop'; for (const [x, y, a, b, q] of [[10, 23, 26, 8, '#e6c884'], [45, 24, 12, 8, '#e6c884'], [90, 42, 16, 5, '#cfc08a'], [134, -25, 11, 7, '#dd9a5c'], [-112, 38, 7, 9, '#cdb27c'], [100, 64, 60, 5, '#3f8a5c'], [-100, 58, 26, 5, '#3f8a5c'], [22, -23, 6, 5, '#d8b878']]) { c.fillStyle = q; c.globalAlpha = 0.75; c.beginPath(); c.ellipse((x + 180) / 360 * W, (90 - y) / 180 * H, a / 360 * W, b / 180 * H, 0, 0, 7); c.fill(); }
  c.globalCompositeOperation = 'source-over'; c.fillStyle = '#ffffff'; for (let i = 0; i < 90; i++) { const x = rand(W), y = H * (0.5 + [-0.3, -0.04, 0.27][i % 3] + rand(-0.09, 0.09)); for (let j = 0; j < 9; j++) { c.globalAlpha = rand(0.12, 0.4); c.beginPath(); c.ellipse(x + (j - 4) * 9, y + Math.sin(j * 0.8 + i) * 5, rand(6, 17), rand(2, 5), 0.2, 0, 7); c.fill(); } }
});
const moonMap = () => canvasMap((c, W, H) => {
  c.fillStyle = '#c9cbd4'; c.fillRect(0, 0, W, H); c.fillStyle = '#8d909f'; for (const [x, y, a, b] of [[0.42, 0.33, 60, 44], [0.5, 0.36, 40, 36], [0.55, 0.45, 48, 34], [0.6, 0.42, 26, 28], [0.38, 0.52, 56, 60], [0.46, 0.62, 34, 24], [0.9, 0.5, 30, 20]]) for (let i = 0; i < 8; i++) { c.globalAlpha = 0.28; c.beginPath(); c.ellipse(x * W + rand(-24, 24), y * H + rand(-18, 18), a * rand(0.6, 1), b * rand(0.6, 1), rand(3), 0, 7); c.fill(); }
  for (let i = 0; i < 240; i++) { const x = rand(W), y = H * rand(0.06, 0.94), r = 2 + 15 * rand() ** 4; c.globalAlpha = 0.5; c.fillStyle = '#9b9eac'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#eef0f6'; c.lineWidth = Math.max(1, r * 0.2); c.beginPath(); c.arc(x, y, r, 2.6, 5.6); c.stroke(); if (r > 11) for (let j = 0; j < 12; j++) { c.globalAlpha = 0.25; c.beginPath(); c.moveTo(x, y); const a = j * 0.52 + i; c.lineTo(x + Math.cos(a) * r * 4, y + Math.sin(a) * r * 4); c.stroke(); } }
});
/** A round world: lit from one side, a soft bright rim of air, and a red one in an eclipse. */
function world(map, air) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 56, 36), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { map: { value: map }, sun: { value: V(0.3, 0.3, 1).normalize() }, ecl: { value: 0 }, dim: { value: 1 }, air: { value: new THREE.Color(air) } },
    vertexShader: 'varying vec2 u; varying vec3 n,w; void main(){ u=uv; n=normalize(mat3(modelMatrix)*normal); vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `varying vec2 u; varying vec3 n,w; uniform sampler2D map; uniform vec3 sun,air; uniform float ecl,dim; void main(){ vec3 N=normalize(n),v=normalize(cameraPosition-w); float l=smoothstep(-.25,.55,dot(N,sun)),f=pow(1.-max(dot(N,v),0.),3.);
      vec3 day=texture2D(map,u).rgb*(.08+1.05*l)+air*f*(.25+.9*l), dark=vec3(.012,.012,.03)+vec3(3.2,.5,.12)*pow(1.-max(dot(N,v),0.),4.); gl_FragColor=vec4(mix(day,dark,ecl),dim);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  m.userData.noAO = true; m.raycast = () => {}; m.frustumCulled = false; m.renderOrder = -2; return m;
}

// --- The rocket ----------------------------------------------------------------
/** The hull lies along +z: engines at z = 0, rails on its floor at y = 0, and a nose that swings open. */
function hull() {
  const g = new THREE.Group(), k = new Kit(), w = new Kit(), gloss = { pbr: [0.22, 0.05, 0.14] }, arc = (r, len, from, to, c, z, kit = k) => { const q = new THREE.CylinderGeometry(r, r, len, 40, 1, true, from, to); q.rotateX(HALF); kit.add(q, c, 0, AXIS, z, gloss); };
  // the lower half is a white tub, the upper half is glass; `arc` counts its angle from straight down
  arc(R, 31, -HALF, Math.PI, WHITE, 19); { const q = new THREE.CylinderGeometry(R - 0.1, R - 0.1, 31, 40, 1, true, -HALF, Math.PI).toNonIndexed(); q.rotateX(HALF); const a = q.attributes.position; for (let i = 0; i < a.count; i += 3) { const t = [a.getX(i), a.getY(i), a.getZ(i)]; a.setXYZ(i, a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)); a.setXYZ(i + 1, ...t); } q.computeVertexNormals(); k.add(q, '#dfe5f2', 0, AXIS, 19); }
  k.add(slab(4.6, 0.16, 31), '#aab2c8', 0, 0.02, 19); for (const x of [-0.6, 0.6]) k.add(slab(0.14, 0.2, 31), '#c9cede', x, 0.24, 19, { pbr: [0.3, 0.6, 0] }); for (let i = 0; i < 29; i++) k.add(slab(2, 0.08, 0.4), '#7a86a8', 0, 0.12, 4.5 + i * 1.04);
  for (let i = 0; i < 6; i++) k.add(torus(R, 0.13, 8, 48), i === 0 || i === 5 ? RED : GOLD, 0, AXIS, 3.6 + i * 6.16, { pbr: [0.3, 0.6, 0.1] }); for (const s of [-1, 1]) { k.add(slab(0.2, 0.34, 31), RED, s * R, AXIS, 19); for (let i = 0; i < 30; i++) w.add(ball(0.09, 8), i % 2 ? '#ffd98a' : '#9fd4ff', s * (R + 0.08), AXIS, 4.5 + i); }
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const a = s * 0.85; k.add(cyl(0.42, 0.42, 0.1, 24), GOLD, Math.sin(a) * R, AXIS - Math.cos(a) * R, 6 + i * 3.7, { r: [0, 0, a] }); w.add(cyl(0.32, 0.32, 0.13, 24), '#ffe6b0', Math.sin(a) * R, AXIS - Math.cos(a) * R, 6 + i * 3.7, { r: [0, 0, a] }); }
  // the tail: a red skirt, five engines and four fins to stand on
  k.add(cyl(R, R * 0.94, 3.6, 44), RED, 0, AXIS, 1.9, { r: [HALF, 0, 0], ...gloss }).add(cyl(R * 0.98, R * 0.98, 0.1, 44), '#dfe5f2', 0, AXIS, 3.65, { r: [HALF, 0, 0] }); const nozzle = (x, y, s) => k.add(cyl(0.45 * s, 0.95 * s, 1.5 * s, 26), '#4b5069', x, AXIS + y, -0.4, { r: [HALF, 0, 0], pbr: [0.35, 0.6, 0.1] }).add(torus(0.93 * s, 0.09, 8, 26), GOLD, x, AXIS + y, -0.4 - 0.75 * s); nozzle(0, 0, 1.15); for (let i = 0; i < 4; i++) { const a = i * HALF + 0.785; nozzle(Math.cos(a) * 1.75, Math.sin(a) * 1.75, 0.72); }
  for (let i = 0; i < 4; i++) { const a = i * HALF + 0.785, s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, 8.5); s.quadraticCurveTo(0.6, 5, 2.9, 1.6); s.lineTo(2.9, -1.9); s.lineTo(2, -1.9); s.quadraticCurveTo(1.6, 0, 0, 0); const q = new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }); q.translate(R - 0.15, 0, -0.12); q.rotateX(HALF); q.scale(1, 1, 1); q.rotateZ(a); k.add(q, RED, 0, AXIS, 0.3, gloss).add(ball(0.45, 16), GOLD, Math.cos(a) * (R + 2.35), AXIS + Math.sin(a) * (R + 2.35), -1.65, { s: [1, 1, 0.5] }); }
  g.add(k.mesh(), w.mesh(glowMat));
  const pane = new THREE.CylinderGeometry(R, R, 31, 40, 1, true, HALF, Math.PI); pane.rotateX(HALF); const glass = new THREE.Mesh(pane, new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.13, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false })); glass.position.set(0, AXIS, 19); glass.userData.noAO = true; glass.renderOrder = 4; g.add(glass);
  // the nose hangs on a hinge at the top
  const n = new Kit(), nose = new THREE.Group(), P = []; for (let i = 0; i <= 18; i++) { const t = i / 18; P.push(new THREE.Vector2(R * Math.sqrt(Math.max(0, 1 - t ** 1.9)) * (1 - t * 0.06) + 0.001, t * (TIP - NOSE - 1.2))); } const outer = new THREE.LatheGeometry(P, 44); outer.rotateX(HALF); n.add(outer, WHITE, 0, -R, 0, gloss); const inner = new THREE.LatheGeometry([...P].reverse().map(p => new THREE.Vector2(p.x * 0.96, p.y * 0.97)), 44); inner.rotateX(HALF); n.add(inner, '#ffd9b0', 0, -R, 0);
  n.add(torus(R, 0.16, 8, 48), RED, 0, -R, 0.05).add(torus(R * 0.86, 0.13, 8, 44), RED, 0, -R, 4.2).add(cone(0.42, 1.8, 18), RED, 0, -R, TIP - NOSE - 0.9, { r: [HALF, 0, 0] }).add(ball(0.28, 14), GOLD, 0, -R, TIP - NOSE).add(box(1.4, 0.5, 0.6, 0.1), GOLD, 0, 0.1, 0); const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.55 : 1.3, a = i * Math.PI / 5 + HALF; star.lineTo(Math.cos(a) * r, Math.sin(a) * r); } for (const s of [-1, 1]) n.add(new THREE.ExtrudeGeometry(star, { depth: 0.12, bevelEnabled: false }), GOLD, s * (R - 0.12), -R, 2.1, { r: [0, s * HALF, 0] });
  nose.add(n.mesh()); nose.position.set(0, AXIS + R, NOSE); g.add(nose);
  return { g, nose, glass };
}
/** Fire from the engines, white in the middle. */
function flames() {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color(2, 2, 2) }), k = new Kit(), at = [[0, 0, 1.2]]; for (let i = 0; i < 4; i++) at.push([Math.cos(i * HALF + 0.785) * 1.75, Math.sin(i * HALF + 0.785) * 1.75, 0.75]);
  for (const [x, y, s] of at) k.add(cone(0.85 * s, 11 * s, 18), '#ff6a1e', x, y, -5.5 * s, { r: [-HALF, 0, 0] }).add(cone(0.6 * s, 7.5 * s, 16), '#ffb52e', x, y, -3.8 * s, { r: [-HALF, 0, 0] }).add(cone(0.35 * s, 4.4 * s, 14), '#fff6d8', x, y, -2.2 * s, { r: [-HALF, 0, 0] }); const q = k.mesh(m); q.castShadow = q.receiveShadow = false; q.userData.noAO = true; q.raycast = () => {}; g.add(q); const l = glow('#ffb14a', 26, 0.9); l.position.z = -3; g.add(l); g.position.set(0, AXIS, -1.2); g.visible = false; return g;
}
/** Three striped parachutes over the nose. */
function parachutes() {
  const g = new THREE.Group(), k = new Kit(); for (let c = 0; c < 3; c++) { const a = c * 2.094 + 0.5, x = Math.cos(a) * 7.4, y = Math.sin(a) * 7.4, z = 19 + (c % 2); for (let i = 0; i < 12; i++) { const q = new THREE.SphereGeometry(6.6, 5, 9, i * 0.5236, 0.5236, 0, 1.25); q.rotateX(HALF); k.add(q, i % 2 ? '#ffffff' : ['#e8433a', '#3f7de0', '#f2a632'][c], x, y, z - 3); const b = i * 0.5236, p = V(x + Math.cos(b) * 6.26, y + Math.sin(b) * 6.26, z - 0.9), e = V(0, 0, 0.2); k.add(slab(0.04, 0.04, p.distanceTo(e)), '#eef1f8', (p.x + e.x) / 2, (p.y + e.y) / 2, (p.z + e.z) / 2, { r: aimed(p, e) }); } }
  const m = k.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8, emissive: '#ffffff', emissiveIntensity: 0.12 })); g.add(m); g.position.set(0, AXIS, TIP - 0.5); g.visible = false; return g;
}
/** Things that lie about on the floor, until nothing is heavy any more. */
function toys() {
  const T = [k => k.add(box(0.55, 0.55, 0.55, 0.06), RED, 0, 0.28, 0).add(slab(0.58, 0.58, 0.12), GOLD, 0, 0.28, 0).add(slab(0.12, 0.58, 0.58), GOLD, 0, 0.28, 0), k => k.add(ball(0.34, 18), '#3f7de0', 0, 0.34, 0).add(torus(0.34, 0.05, 6, 22), WHITE, 0, 0.34, 0), k => k.add(ball(0.26, 16), '#c98a4a', 0, 0.28, 0).add(ball(0.21, 16), '#c98a4a', 0, 0.68, 0).pair(ball(0.08, 10), '#c98a4a', 0.16, 0.85, 0).pair(ball(0.1, 10), '#c98a4a', 0.27, 0.32, 0.05).pair(ball(0.11, 10), '#a56a34', 0.14, 0.08, 0.14).add(ball(0.09, 10), '#f0d2a8', 0, 0.63, 0.17).pair(ball(0.028, 6), '#1d1426', 0.08, 0.73, 0.19), k => k.add(ball(0.24, 16), '#e2452a', 0, 0.24, 0).add(cyl(0.02, 0.02, 0.16, 6), '#7a5038', 0, 0.52, 0).add(ball(0.08, 8), '#5fae4a', 0.08, 0.52, 0, { s: [1.4, 0.4, 0.8] }), k => k.add(cyl(0.2, 0.16, 0.36, 18), WHITE, 0, 0.18, 0).add(torus(0.12, 0.035, 8, 16), WHITE, 0.24, 0.2, 0).add(cyl(0.17, 0.17, 0.02, 16), '#7a4a2c', 0, 0.355, 0)];
  return Array.from({ length: 12 }, (_, i) => { const k = new Kit(); T[i % 5](k); const m = k.mesh(), s = i % 2 ? 1 : -1; m.scale.setScalar(1.25); m.userData.rest = V(s * rand(1.45, 1.75), 0.12, 7 + i * 2.1); m.userData.up = V(s * rand(0.5, 1.7), rand(2.6, 4.1), 7 + i * 2.1 + rand(-1.5, 1.5)); m.userData.p = rand(6); return m; });
}

/** Concrete, cradle, tower and lights: what stands beside the rocket at both ends. `end` is one of the rocket's two places. */
export function launchPad(group, end, { side = -1, floor = 0, base = '#a9adbd', stripe = GOLD, tower = RED } = {}) {
  const g = new THREE.Group(), k = new Kit(), w = new Kit(), y0 = floor - end.pos.y; k.add(cyl(8.6, 9.2, 0.7, 48), base, 0, y0, -1, { pbr: [0.9, 0, 0.05] }).add(torus(7.6, 0.16, 6, 56), stripe, 0, y0 + 0.36, -1, { r: [HALF, 0, 0] }).add(torus(4.2, 0.12, 6, 48), stripe, 0, y0 + 0.36, -1, { r: [HALF, 0, 0] }).add(slab(8.4, 0.7, 42), base, 0, y0 - 0.06, 20, { pbr: [0.9, 0, 0.05] });
  for (let i = 0; i < 20; i++) for (const s of [-1, 1]) k.add(slab(0.5, 0.72, 1), i % 2 ? '#2b2f4a' : stripe, s * 4.1, y0, 1.2 + i * 2);
  for (const z of [9, 20, 31]) for (const s of [-1, 1]) k.add(cyl(0.3, 0.45, 1.5, 12), '#6b7290', s * 2.2, y0 + 0.9, z).add(torus(R + 0.3, 0.2, 8, 18, 0.62), tower, 0, AXIS, z, { r: [0, 0, s > 0 ? -1.35 : -HALF - 0.84] });
  const X = side * 7.6, H = 41, L = (a, b, t, c) => k.add(slab(t, t, a.distanceTo(b)), c, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, { r: aimed(a, b) }), P = (i, y) => V(X + [-1, 1, 1, -1][i % 4] * 1.4, y0 + y, -1 + [-1, -1, 1, 1][i % 4] * 1.4);
  for (let y = 0; y < H; y += 4.1) for (let i = 0; i < 4; i++) { L(P(i, y), P(i, y + 4.1), 0.3, tower); L(P(i, y + 4.1), P(i + 1, y + 4.1), 0.18, tower); L(P(i, y), P(i + 1, y + 4.1), 0.12, WHITE); if (i === 1) w.add(ball(0.17, 8), '#ffd98a', P(i, y + 4.1).x, P(i, y + 4.1).y, P(i, y).z - 0.2).add(ball(0.17, 8), '#ff8a5a', P(i + 2, y + 4.1).x, P(i + 2, y + 4.1).y, P(i + 2, y).z + 0.2); }
  k.add(slab(3.6, 0.3, 3.6), WHITE, X, y0 + H + 0.2, -1).add(cyl(0.08, 0.12, 5, 8), WHITE, X, y0 + H + 2.7, -1); w.add(ball(0.4, 12), '#ff4a3c', X, y0 + H + 5.4, -1); for (const y of [12, 24, 34]) k.add(slab(2.6, 0.24, 1.2), WHITE, X - side * 2.6, y0 + y, -1);
  for (const [x, z] of [[-side * 8, 8], [-side * 8, 30], [side * 6.4, 30]]) { k.add(cyl(0.12, 0.2, 6, 10), '#6b7290', x, y0 + 3, z).add(box(1.3, 0.8, 0.4, 0.08), '#3b4060', x, y0 + 6.1, z); w.add(box(1.1, 0.6, 0.1, 0.04), '#fff6d8', x, y0 + 6.1, z - 0.22); const l = glow('#fff0c0', 5, 0.35); l.position.set(x, y0 + 6.1, z - 0.4); g.add(l); }
  g.add(k.mesh(), w.mesh(glowMat)); g.position.copy(end.pos); g.rotation.y = end.yaw; group.add(g); return g;
}

const BOARD = 5, SHUT = 6.3, UP = 11, COUNT = [5.75, 11.5], CLIMB = 9, SPACE = 22, FALL = 10, DOWN = 4.6, OPEN = 1.3, OUT = 5, FROM = V(900, 330, 60), CLOUDS = 58;
/** The rocket's place beside a platform: where its engines are, which way it points, and how far away the platform is (u). */
export const place = (seg, s, u, moon) => { const f = seg.frame(s), pos = f.pos.clone().addScaledVector(f.tan, -u); return { u, pos, yaw: Math.atan2(f.tan.x, f.tan.z), floor: pos.y - 1.5, moon }; };
export class Rocket {
  /** home: where Luna's own rails begin on the Moon; far: her rails at the Moonport. Each [segment, s, how far the platform is from the tail]. */
  constructor(scene, camera, home, far) {
    this.rider = 'moon'; this.far = 'snow'; this.eye = camera; this.space = 0; this.free = 0; this.dir = 0; this.wait = 0; this.sounds = []; this.c = 0;
    this.ends = [place(...home, true), place(...far, false)];
    const a = home[0].frame(home[1]), b = far[0].frame(far[1]), pad = this.ends[1].pos, turn = this.ends[1].yaw - this.ends[0].yaw; this.shift = new THREE.Matrix4().makeTranslation(b.pos).multiply(new THREE.Matrix4().makeRotationY(turn)).multiply(new THREE.Matrix4().makeTranslation(-a.pos.x, -a.pos.y, -a.pos.z));
    const h = hull(); this.group = h.g; this.nose = h.nose; this.fire = flames(); this.chutes = parachutes(); this.toys = toys(); this.group.add(this.fire, this.chutes, ...this.toys); this.group.matrixAutoUpdate = false; scene.add(this.group); this.group.traverse(o => { o.raycast = () => {}; });
    // smoke at the launch, dust on the Moon
    const n = (this.puffs = 54); this.smoke = [new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffd9b8', emissiveIntensity: 0.3, roughness: 1 }), new THREE.MeshStandardMaterial({ color: '#a9abb8', roughness: 1 })].map(m => { const q = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), m, n); q.frustumCulled = false; q.visible = false; q.userData.noAO = true; q.raycast = () => {}; scene.add(q); return q; }); this.blow = Array.from({ length: n }, (_, i) => ({ a: i * 2.399, r: rand(4, 26), s: rand(1.6, 4.4), d: rand(0, 2.6), h: rand(0.2, 3) })); this.smokeT = 99;
    this.clouds = new THREE.Group(); this.clouds.visible = false; scene.add(this.clouds); cloudSea(this.clouds, pad.x - 110, pad.x + 90, pad.z - 100, pad.z + 90, CLOUDS, (x, z) => Math.hypot(x - pad.x, z - pad.z) > 7, { n: 46, color: '#e9e4f6' });
    // the black sky
    this.sky = new THREE.Group(); this.sky.visible = false; scene.add(this.sky); const add = (o, order) => { o.renderOrder = order; o.userData.noAO = true; o.raycast = () => {}; o.frustumCulled = false; this.sky.add(o); return o; };
    this.dome = add(new THREE.Mesh(new THREE.SphereGeometry(650, 32, 20), new THREE.MeshBasicMaterial({ color: '#03040c', side: THREE.BackSide, transparent: true, depthWrite: false, fog: false })), -6);
    this.stars = [[1500, 3.4, '#ffffff'], [420, 6, '#dfeaff'], [90, 11, '#fff0c8']].map(([m, size, color]) => { const P = []; for (let i = 0; i < m; i++) { const y = rand(-1, 1), a = rand(6.283), k = Math.sqrt(1 - y * y) * 620; P.push(Math.cos(a) * k, y * 620, Math.sin(a) * k); } if (size < 5) for (let i = 0; i < 1100; i++) { const a = rand(6.283), q = (rand() + rand() + rand() - 1.5) * 70; P.push(Math.cos(a) * 620, Math.sin(a) * 400 + q, Math.sin(a) * 470 + q * 0.6); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return add(new THREE.Points(g, new THREE.PointsMaterial({ map: glowTexture(), color, size, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })), -5); });
    this.sun = add(new THREE.Mesh(new THREE.SphereGeometry(13, 28, 18), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 8.4, 7), fog: false, transparent: true, depthWrite: false })), -4); this.glare = add(glow('#fff2cf', 150, 0.8), -4); this.glare.material.fog = false; this.corona = add(glow('#ff5a24', 190, 0), -3); this.corona.material.fog = false;
    this.earth = world(earthMap(), '#6fb8ff'); this.halo = add(glow('#5fa8ff', 1, 0.5), -3); this.halo.material.fog = false; this.luna = world(moonMap(), '#30323c'); this.sky.add(this.earth, this.luna); this.luna.visible = false;
    this.veil = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false })); this.veil.renderOrder = 50; this.veil.userData.noAO = true; this.veil.frustumCulled = false; this.veil.visible = false; this.veil.raycast = () => {}; scene.add(this.veil);
    this.m = new THREE.Matrix4(); this.at = V(); const self = this; this.route = { t: 0, d: 0, landed: true, update() {}, at: (d, out) => out.set(0, 0, d).applyMatrix4(self.m), up: (d, out) => out.set(0, 1, 0).transformDirection(self.m), head: (d, out) => out.set(0, 0, 1).transformDirection(self.m) };
    this.set(0);
  }
  /** T: when the engines light. The whole journey takes about a minute and a quarter. */
  get T() { return COUNT[this.dir ? 0 : 1] + UP - 1; }
  get seconds() { return this.T + CLIMB + SPACE + FALL + DOWN + OPEN + OUT; }
  get numbers() { const n = this.dir ? 5 : 10; return Array.from({ length: n }, (_, i) => [UP - 1 + i * 1.15, 'n' + (n - i)]); }
  /** What Luna says, and when. */
  get script() { const T = this.T, S = T + CLIMB, L = S + SPACE; return this.dir ? [[0.4, 'homego'], ...this.numbers, [T + 0.3, 'liftmoon'], [S + 1.5, 'bigger'], [S + 11, 'float2'], [L + 0.8, 'chutes'], [L + FALL + 0.6, 'snowland']] : [[0.4, 'aboard'], ...this.numbers, [T - 0.02, 'push'], [T + 0.4, 'liftoff'], [S + 1, 'float'], [S + 10, 'blueball'], [L - 1.5, 'softly'], [L + FALL + 0.8, 'moonland']]; }
  /** The number for the screen while everybody counts down. */
  get count() { const n = this.dir ? 5 : 10, L = COUNT[this.dir ? 0 : 1], c = this.c - (UP - 1); return !this.under || c < 0 || this.phase !== 'pad' ? '' : c >= L - 0.02 ? '🚀' : String(Math.ceil((L - c) / L * n)); }
  /** Lie on the cradle with an open nose. */
  set(end) { this.k = end; this.under = false; this.space = this.free = 0; this.door = 1; this.thrust = 0; this.pose(end, 0, 0); this.chutes.visible = this.fire.visible = this.veil.visible = this.clouds.visible = this.luna.visible = false; }
  get carry() { return this.k ? this.shift : null; }
  /** stand: 0 lying, 1 upright. high: metres above the pad. */
  pose(end, stand, high, sway = 0) {
    const e = this.ends[end], q = this.q1 ??= new THREE.Matrix4(), y = AXIS + (e.floor + 3 - e.pos.y - AXIS) * stand + high; this.m.makeTranslation(e.pos.x, e.pos.y + y, e.pos.z).multiply(q.makeRotationY(e.yaw)).multiply(q.makeRotationX(-HALF * stand + sway)).multiply(q.makeRotationZ(sway * 0.6)).multiply(q.makeTranslation(0, -AXIS, 0)); this.show();
  }
  show() { this.group.matrix.copy(this.m); this.group.matrixWorldNeedsUpdate = true; this.nose.rotation.x = -this.door * 1.85; this.at.set(0, AXIS, 18).applyMatrix4(this.m); }
  sail(s, dir, train) {
    if (!this.under) { this.under = true; this.dir = dir; this.hold = this.wait = this.go = this.c = 0; this.phase = 'pad'; this.last = s; this.said = 0; this.smokeT = 99; this.drive = undefined; }
    const step = Math.max(0, s - this.last), T = this.T, was = this.c ?? 0; this.last = s; let c = s - this.hold; if (step > 1.5) this.go = 1; // someone is in a hurry
    if (c > T && !this.go) { this.wait += step; this.hold += c - T; c = T; this.smokeT = Math.min(this.smokeT, 2.4); if (this.wait > (dir ? 1.2 : 5)) this.go = 1; } this.c = c;
    const from = dir ? 0 : 1, to = 1 - from, A = this.ends[from], B = this.ends[to], S = T + CLIMB, L = S + SPACE, G = L + FALL, E = G + DOWN, q = Math.min(1, c / this.seconds); this.q = q; this.k = c < S + SPACE / 2 ? from : to; this.thrust = 0; this.space = this.free = 0; this.phase = 'pad'; let veil = 0, d = SEAT; this.chutes.visible = false; this.clouds.visible = false;
    if (c < T + 1e-6) { d = A.u + (SEAT - A.u) * ease(Math.min(1, c / BOARD)); this.door = 1 - ease(smooth(BOARD, SHUT, c)); const up = ease(smooth(SHUT, UP, c)); this.thrust = c > T - 2.6 ? 0.12 + 0.1 * Math.sin(s * 30) : 0; this.pose(from, up, 0, this.wait || c > T - 2 ? Math.sin(s * 40) * 0.0015 : 0); if (c > T - 2.6 && this.smokeT > 50) this.smokeT = 0; this.space = A.moon ? 1 : 0; }
    else if (c < S) { const t = c - T, y = 1.05 * t * t + t * 0.5; this.phase = 'climb'; this.door = 0; this.thrust = 1; this.pose(from, 1, y, Math.sin(s * 34) * 0.002); if (A.moon) { this.space = 1; veil = -smooth(CLIMB - 0.7, CLIMB - 0.1, t); } else { this.space = smooth(CLOUDS - 6, CLOUDS + 14, y); veil = smooth(CLOUDS - 22, CLOUDS - 4, y); this.clouds.visible = true; } }
    else if (c < L) { this.phase = 'space'; this.space = 1; this.door = 0; this.glide((c - S) / SPACE, from, to, s); this.free = smooth(1.2, 4, c - S) * smooth(L - 1, L - 4, c); this.thrust = Math.max(0.6 * smooth(2.2, 0, c - S), 0.5 * smooth(L - 2.4, L - 1, c)); veil = A.moon ? -smooth(0.6, 0, c - S) : smooth(1.6, 0, c - S); veil = veil || (B.moon ? -smooth(L - 0.6, L, c) : smooth(L - 1.2, L, c)); }
    else if (c < G) { const k = (c - L) / FALL, y = 92 * (1 - k) ** (B.moon ? 2 : 1.25); this.phase = 'fall'; this.door = 0; if (B.moon) { this.space = 1; this.thrust = 0.35 + 0.4 * smooth(0.3, 0.9, k); if (y < 9 && this.smokeT > 50) this.smokeT = 0; this.pose(to, 1, y, Math.sin(s * 1.3) * 0.02 * (1 - k)); veil = -smooth(0.8, 0, c - L); } else { this.space = smooth(CLOUDS - 6, CLOUDS + 14, y); this.clouds.visible = true; this.chutes.visible = true; this.chutes.scale.setScalar(0.15 + 0.85 * smooth(0.02, 0.2, k)); this.pose(to, 1, y, Math.sin(s * 1.1) * 0.05 * smooth(1, 0.7, k)); veil = smooth(CLOUDS - 14, CLOUDS + 2, y); if (y < 4 && this.smokeT > 50) this.smokeT = 1.4; } }
    else { const t = c - G; this.phase = 'down'; this.pose(to, 1 - ease(smooth(0.5, DOWN, t)), 0); this.door = ease(smooth(DOWN, DOWN + OPEN, t)); d = SEAT + (B.u - SEAT) * ease(Math.min(1, Math.max(0, t - DOWN - OPEN * 0.7) / OUT)); this.space = B.moon ? 1 : 0; if (!B.moon && t < 2.2) { this.chutes.visible = true; const f = 1 - t / 2.2; this.chutes.scale.set(1 + (1 - f) * 0.3, 1 + (1 - f) * 0.3, Math.max(0.02, f)); } }
    const past = x => was < x && c >= x; if (c < BOARD && Math.floor(c / 0.7) !== Math.floor(was / 0.7)) this.sounds.push('beep'); if (past(BOARD) || past(E)) this.sounds.push('hatch'); if (past(T - 2.6)) this.sounds.push('blast'); if (past(L - 2) || B.moon && past(L + 3)) this.sounds.push('burn'); if (past(G)) this.sounds.push('thump');
    if (this.phase === 'climb' && this.smokeT > 50) this.smokeT = 0; const r = this.route; r.d = d; train.route = r; train.travel += this.drive === undefined ? 0 : d - this.drive; this.drive = d; this.rolling = c < BOARD && c > 0.2 ? -1 : c > E + OPEN && q < 1 ? 1 : 0; this.fog = veil; if (q >= 1) { this.set(to); train.route = null; } return q;
  }
  /** Between the worlds. One grows small behind us, the other grows big ahead. */
  glide(k, from, to, s) {
    const F = (this.F ??= V(1, 0.14, 0.1).normalize()), e = smooth(0, 1, k), M = this.m, up = V(0, Math.cos(0.35 * Math.sin(s * 0.22)), Math.sin(0.35 * Math.sin(s * 0.22))), x = V().crossVectors(up, F).normalize(); up.crossVectors(F, x); M.makeBasis(x, up, F).setPosition(FROM.x, FROM.y + Math.sin(s * 0.5) * 0.6, FROM.z); this.show();
    const big = m => (m ? 74 : 118), back = this.ends[from].moon ? this.luna : this.earth, front = back === this.luna ? this.earth : this.luna, mb = back === this.luna, d1 = 140 + 400 * e ** 0.8, d2 = 560 - 400 * e ** 1.8, r1 = big(mb) * (1 - 0.8 * e ** 0.7), r2 = big(!mb) * (0.12 + 0.88 * e ** 2.2);
    this.luna.visible = true; back.position.copy(FROM).addScaledVector(F, -d1).add(V(0, -26 * (1 - e), 0)); back.scale.setScalar(r1); front.position.copy(FROM).addScaledVector(F, d2).add(V(0, -20 * e, 0)); front.scale.setScalar(r2);
  }
  stand(eye, aim, x, y, z, ay, end) { const e = this.ends[end], c = Math.cos(e.yaw), s = Math.sin(e.yaw); eye.set(e.pos.x + x * c + z * s, e.floor + y, e.pos.z - x * s + z * c); aim.copy(this.at); aim.y += ay; }
  /** Where to look from. `tall` is above 1 on narrow screens. */
  camera(eye, aim, s, tall) {
    const end = this.k, sx = this.ends[end].moon ? 1 : -1, c = this.c, T = this.T, t = c - T, y = Math.max(0, this.at.y - this.ends[end].floor - 21), w = Math.min(this.phase === 'space' || this.ends[end].moon ? 1.7 : 1.15, tall); // the snow ends not far from the Moonport
    if (this.phase === 'space') { const k = (c - T - CLIMB) / SPACE, a = 0.5 + 2.15 * smooth(0.06, 0.94, k), D = 36 * w, F = this.F; eye.copy(this.at).add(V((F.x * Math.cos(a)) * D, 7 + 9 * Math.sin(k * 3.1), Math.sin(a) * D)); aim.copy(this.at); aim.y += 2.5 * Math.cos(a * 2); return 2.4; }
    if (this.phase === 'climb') { const k = smooth(0, 5, t); this.stand(eye, aim, sx * 34 * w, 3 + y * (0.25 + 0.75 * k) + 14 * k, -20 * w, 4, end); return 3.4; }
    if (this.phase === 'fall') { this.stand(eye, aim, sx * 36 * w, 5 + y * 0.8, -20 * w, 6, end); return 3; }
    if (this.phase === 'down') { const k = smooth(DOWN - 1, DOWN + 3, c - T - CLIMB - SPACE - FALL); this.stand(eye, aim, sx * (36 - 18 * k) * w, 5 + 4 * k, -20 * w * (1 - k) + (this.ends[end].u - 6) * k, -2 * k, end); if (k) aim.lerp(V(0, 0, this.route.d - 8 * k).applyMatrix4(this.m), k); return 2.2; }
    const k = smooth(SHUT - 1.5, UP - 1, c); this.stand(eye, aim, sx * (19 + 15 * k) * w, 8 - 4.5 * k, (this.ends[end].u - 14) * (1 - k) - 20 * k * w, 3 * k, end); if (k < 1) { const u = V(0, 1.5, this.route.d - 12).applyMatrix4(this.m); aim.lerp(u, 1 - k); } return 2.4;
  }
  near(p) { const e = this.ends[this.k]; return Math.hypot(p.x - e.pos.x, p.z - e.pos.z) < 330; }
  /** The lever, the whistle or a tap: lift off when the count is done; later the toys tumble. */
  play() { if (this.c >= this.T - 0.05) { this.go = 1; this.tumble = 1; } }
  /** Draw the black sky, k = 0 to 1. Called for every picture. */
  heavens(k, t) {
    const cam = this.eye, o = this.sky; this.veil.visible = this.under && Math.abs(this.fog ?? 0) > 0.01; if (this.veil.visible) { this.veil.position.set(0, 0, -1).applyQuaternion(cam.quaternion).add(cam.position); this.veil.quaternion.copy(cam.quaternion); this.veil.material.color.set(this.fog > 0 ? '#e6e3f2' : '#03040c'); this.veil.material.opacity = Math.abs(this.fog); }
    o.visible = k > 0.01; if (!o.visible) return; const p = cam.position, deep = this.deep > 0; for (const m of [this.earth, this.halo, this.sun, this.glare, this.corona]) m.visible = !deep; if (deep) { this.dome.position.copy(p); this.dome.material.opacity = 1; this.luna.visible = false; this.stars.forEach((q, i) => { q.position.copy(p); q.material.opacity = i ? 0.35 : 0.12; }); return; } const far = this.phase === 'space' && this.under, ecl = far ? 0 : EARTH.eclipse;
    this.dome.position.copy(p); this.dome.material.opacity = k; this.stars.forEach((q, i) => { q.position.copy(p); q.material.opacity = k * (i ? 0.85 + 0.15 * Math.sin(t * (1 + i)) : 0.9); }); this.sun.position.copy(p).addScaledVector(SUN, 560); this.glare.position.copy(this.sun.position); this.corona.position.copy(this.sun.position); this.sun.material.opacity = k; this.glare.material.opacity = 0.8 * k * (1 - ecl); this.corona.material.opacity = 0.75 * k * ecl;
    if (!far) { this.luna.visible = false; const moonside = this.ends[this.k].moon || !this.under; this.earth.visible = moonside; this.earth.position.copy(p).addScaledVector(EARTH.at, 540); this.earth.scale.setScalar(47); } else this.earth.visible = true;
    const e = this.earth; e.rotation.set(0.25, 2.2 + t * 0.012, 0.28); this.luna.rotation.y = 1.6; for (const m of [e, this.luna]) { m.material.uniforms.dim.value = k; m.material.uniforms.sun.value.copy(far ? V(-0.25, 0.55, 0.8).normalize() : V().copy(SUN).addScaledVector(EARTH.at, -0.9).normalize()); } e.material.uniforms.ecl.value = ecl; this.halo.visible = e.visible; this.halo.position.copy(e.position).addScaledVector(V().subVectors(e.position, p).normalize(), 6); this.halo.scale.setScalar(e.scale.x * 2.75); this.halo.material.opacity = 0.5 * k * (1 - ecl);
  }
  update(t, dt, near) {
    this.group.visible = near || this.under; const f = this.fire; f.visible = this.thrust > 0.01; if (f.visible) { const q = this.thrust * (0.85 + 0.15 * Math.sin(t * 47) + 0.1 * Math.sin(t * 29)); f.scale.set(0.8 + 0.2 * q, 0.8 + 0.2 * q, Math.max(0.05, q)); f.children[1].material.opacity = 0.8 * Math.min(1, q); }
    this.tumble = Math.max(0, (this.tumble ?? 0) - dt * 0.4); this.toys.forEach(m => { const { rest, up, p } = m.userData, k = this.free; m.position.lerpVectors(rest, up, k); m.position.y += k * Math.sin(t * 0.8 + p) * 0.35; m.position.x += k * Math.sin(t * 0.5 + p * 2) * 0.3; m.rotation.set(k * (t * 0.5 + p), k * (t * 0.4 + p) + p * (1 - k) + this.tumble * 6, k * Math.sin(t * 0.3 + p) * 2); });
    this.smokeT += dt; const moon = this.ends[this.k].moon, on = this.smokeT < 9; this.smoke.forEach((m, i) => (m.visible = on && !!i === moon)); if (!on) return; const m = this.smoke[moon ? 1 : 0], o = (this.o ??= new THREE.Object3D()), e = this.ends[this.k];
    this.blow.forEach((b, i) => { const a = this.smokeT - b.d * (moon ? 0.4 : 1), k = Math.max(0, a / (moon ? 2.6 : 5)), r = 3 + b.r * (1 - Math.exp(-Math.max(0, a) * (moon ? 1.6 : 0.8))), s = k <= 0 || k >= 1 ? 0.001 : b.s * (moon ? 0.22 : 1) * Math.sin(Math.min(1, k * 1.25) * Math.PI * 0.8) ** 0.7 * (k > 0.6 ? smooth(1, 0.6, k) : 1); o.position.set(e.pos.x + Math.cos(b.a) * r, e.floor + (moon ? 5 * b.h * k * (1 - k) + 0.2 : b.h * 0.6 + k * 2.4 + s * 0.3), e.pos.z + Math.sin(b.a) * r); o.scale.set(s, s * (moon ? 0.6 : 0.85), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true;
  }
}

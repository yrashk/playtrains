// Toy-building helpers: everything solid in the game is made from simple
// coloured shapes merged into one mesh, which keeps drawing cheap on tablets.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/** 1 when trees near the lens should dissolve (outside views), 0 when riding. */
export const nearFadeOn = { value: 14 };
/** Standard material whose roughness, metalness and soft rim come from the shapes themselves. */
export function makeSolid(params = {}, nearFade = false) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...params });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 pbr; varying vec3 vPbr; varying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPbr = pbr; vO = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vPbr; varying vec3 vO; float g1(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float gn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(g1(i),g1(i+vec3(1,0,0)),f.x),mix(g1(i+vec3(0,1,0)),g1(i+vec3(1,1,0)),f.x),f.y),mix(mix(g1(i+vec3(0,0,1)),g1(i+vec3(1,0,1)),f.x),mix(g1(i+vec3(0,1,1)),g1(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float grain = .5, far = length(vViewPosition); if (far < 32. && vPbr.x > .25) grain = mix(gn(vO*2.7)*.5 + gn(vO*vec3(9.,23.,9.))*.5, .5, smoothstep(20., 32., far)); // weathering and brush marks on matte surfaces
      diffuseColor.rgb *= 1. + (grain-.5)*.34*(1.-vPbr.y)*smoothstep(.25,.6,vPbr.x);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(vPbr.x + (grain-.5)*.25*step(.3, vPbr.x), .05, 1.);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vPbr.y;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat rim = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.); totalEmissiveRadiance += diffuseColor.rgb * rim * vPbr.z;');
    // Trees right in front of the lens dissolve instead of hiding the train
    if (nearFade) s.uniforms.fadeOn = nearFadeOn;
    if (nearFade) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float fadeOn;').replace('#include <color_fragment>', '#include <color_fragment>\nif (fadeOn > .5 && vViewPosition.z < fadeOn && smoothstep(fadeOn * .6, fadeOn, vViewPosition.z) < fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) + .004) discard;');
  };
  m.customProgramCacheKey = () => 'solid' + nearFade;
  return m;
}
export const solidMat = makeSolid(), airyMat = makeSolid({}, true);
// Brighter than white on purpose: the bloom pass turns the excess into glow
export const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(2.3, 2.3, 2.3) });
export function withPbr(g, r = 0.6, m = 0, rim = 0.12) {
  const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([r, m, rim], i * 3);
  g.setAttribute('pbr', new THREE.BufferAttribute(a, 3)); return g;
}
const BRASS = new Set(['#ffe3a3', '#ffd98a', '#ffd34e']);

// Fur: a dozen thin shells around the body, each keeping fewer strands
const furMats = new Map();
function furMat(len) {
  if (furMats.has(len)) return furMats.get(len);
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vSh; varying vec3 vP;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvSh = float(gl_InstanceID + 1) / 12.; vP = position; transformed += normal * vSh * ${len.toFixed(3)}; transformed.y -= vSh * vSh * ${(len * 0.5).toFixed(3)};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSh; varying vec3 vP;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 q = vP * 62.; q.y *= .75; vec3 id = floor(q); float h = fract(sin(dot(id, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        if (h < vSh * .92 || length(fract(q) - .5) > .85 - vSh * .45) discard;
        diffuseColor.rgb *= mix(.66, 1.12, vSh) * (.94 + .12 * h);`);
  };
  m.customProgramCacheKey = () => 'fur' + len; furMats.set(len, m); return m;
}

export const box = (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, Math.max(w, h, d) < 0.7 ? 1 : 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const ball = (r, n = 22) => new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7));
export const cyl = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n);
export const cone = (r, h, n = 12) => new THREE.ConeGeometry(r, h, n);
export const torus = (r, t, a = 8, b = 24) => new THREE.TorusGeometry(r, t, a, b);

/** Triangular prism, ridge along z. */
export function prism(w, h, d) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  return g;
}

export class Kit {
  constructor() { this.parts = []; }
  add(geo, color, x = 0, y = 0, z = 0, { r = [0, 0, 0], s = 1, pbr } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.clearGroups();
    const scale = Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s);
    g.applyMatrix4(new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), scale));
    const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    const furry = this.furs?.has(color);
    withPbr(g, ...(pbr ?? (BRASS.has(color) ? [0.26, 0.85, 0] : furry ? [0.95, 0, 0.35] : color === '#ffffff' ? [0.75, 0, 0.15] : [0.5, 0, 0.1])));
    this.parts.push(g); if (furry) (this.furParts ??= []).push(g);
    return this;
  }
  /** Add a finished geometry that already carries its own colours. */
  raw(g) { this.parts.push(g); return this; }
  fur(len) {
    const m = new THREE.InstancedMesh(mergeGeometries(this.furParts), furMat(len), 12), id = new THREE.Matrix4();
    for (let i = 0; i < 12; i++) m.setMatrixAt(i, id);
    m.receiveShadow = true; m.raycast = () => {}; m.userData.noAO = true; m.geometry.computeBoundingSphere(); m.boundingSphere = m.geometry.boundingSphere.clone(); m.boundingSphere.radius += 0.2; return m;
  }
  /** Same shape mirrored left and right. */
  pair(geo, color, x, y, z, o = {}) {
    const r = o.r ?? [0, 0, 0];
    this.add(geo, color, x, y, z, o);
    return this.add(geo, color, -x, y, z, { ...o, r: [r[0], -r[1], -r[2]] });
  }
  geometry() { return mergeGeometries(this.parts); }
  mesh(mat = solidMat, shadow = mat !== glowMat) {
    const m = new THREE.Mesh(this.geometry(), mat);
    m.castShadow = shadow; m.receiveShadow = shadow;
    return m;
  }
}

let seed = 20261225;
export function rand(a = 1, b) {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  const v = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return b === undefined ? v * a : a + v * (b - a);
}
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

let glowTex;
export function glowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), k = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  k.addColorStop(0, 'rgba(255,255,255,1)'); k.addColorStop(0.25, 'rgba(255,255,255,.55)'); k.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = k; g.fillRect(0, 0, 64, 64);
  return (glowTex = new THREE.CanvasTexture(c));
}
export function glow(color, size, opacity = 0.7) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, opacity, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.setScalar(size);
  s.raycast = () => {};
  return s;
}

/** A fir tree: drooping tiers of branches with frosted tips. Returns the geometry and the branch tips. */
export function fir({ tiers = 5, R = 1.6, H = 4.4, y0 = 0.7, seg = 14, frost = 1, green = '#1f6650' }) {
  const P = [], C = [], I = [], tips = [], dark = new THREE.Color(green).multiplyScalar(0.45), mid = new THREE.Color(green), snow = new THREE.Color('#f6faff'), c = new THREE.Color();
  for (let t = 0; t < tiers; t++) {
    const k = t / tiers, r = R * (1 - k) ** 0.85 + R * 0.08, yb = y0 + H * k * 0.93, yt = Math.min(y0 + H, yb + H / tiers * 1.75), base = P.length / 3, turn = t * 1.7;
    const rings = [[0.03, yt, 0.9], [0.5, yb + (yt - yb) * 0.4, 0.45], [1, yb, 1], [0.35, yb + r * 0.12, -1]];
    rings.forEach(([q, y, w], ri) => {
      for (let i = 0; i <= seg; i++) {
        const odd = i % 2, wob = 1 + 0.07 * Math.sin(i % seg * 5.1 + t * 2), a = turn + i / seg * Math.PI * 2, tip = ri === 2, rr = r * q * (tip ? (odd ? 0.74 : 1.04) * wob : ri === 1 ? (odd ? 0.93 : 1.05) : 1), yy = y + (tip ? (odd ? r * 0.1 : -r * 0.13) : 0);
        P.push(Math.cos(a) * rr, yy, Math.sin(a) * rr);
        if (w < 0) c.copy(dark); else { c.copy(mid).lerp(snow, Math.min(1, frost * (tip ? (odd ? 0.1 : 0.95) : ri === 1 ? (odd ? 0.25 : 0.7) : t === tiers - 1 ? 1 : 0.15))); }
        C.push(c.r, c.g, c.b); if (tip && !odd && i < seg) tips.push([Math.cos(a) * rr, yy, Math.sin(a) * rr, t]);
      }
    });
    for (let ri = 0; ri < 3; ri++) for (let i = 0; i < seg; i++) { const a = base + ri * (seg + 1) + i, b = a + 1, d = a + seg + 1, e = d + 1; I.push(a, b, d, b, e, d); }
  }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  g = g.toNonIndexed(); withPbr(g, 0.8, 0, 0.25); return { geo: g, tips };
}

/** Drooping, feathered boughs with snow lying along them. Laid over fir() with the same measurements. */
export function boughs({ tiers = 6, R = 1.6, H = 4.4, y0 = 0.7, per = 10, frost = 1, green = '#1f6650', lobes = 4 }) {
  const P = [], C = [], dark = new THREE.Color(green).multiplyScalar(0.6), mid = new THREE.Color(green), light = new THREE.Color(green).lerp(new THREE.Color('#7fd0a4'), 0.35), snow = new THREE.Color('#f6faff'), h = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const A = new THREE.Vector3(), B = new THREE.Vector3(), tri = (a, b, c, ca, cb, cc) => { A.subVectors(b, a); B.subVectors(c, a); if (A.cross(B).y < 0) { [b, c] = [c, b]; [cb, cc] = [cc, cb]; } for (const p of [a, b, c]) P.push(p.x, p.y, p.z); for (const q of [ca, cb, cc]) C.push(q.r, q.g, q.b); };
  for (let t = 0; t < tiers; t++) {
    const k = t / tiers, r = R * (1 - k) ** 0.85 + R * 0.1, y = y0 + H * (k * 0.93 + 0.1), n = Math.max(5, Math.round(per * (1 - k * 0.45)));
    for (let i = 0; i < n; i++) {
      const id = t * 31 + i, a = (i + (h(id) - 0.5) * 0.5) / n * Math.PI * 2 + t * 1.3, len = r * (0.92 + h(id + 5) * 0.26), wide = Math.min(r * 0.36, 2.5 * r / n), rise = H / tiers * (0.35 + h(id + 9) * 0.2), ca = Math.cos(a), sa = Math.sin(a);
      const at = (q, w, up = 0) => new THREE.Vector3(ca * len * q - sa * w, y + rise * (0.75 - q * q * 1.55) + Math.max(0, q - 0.8) * rise * 0.9 + up - Math.abs(w) * 0.45, sa * len * q + ca * w);
      for (let j = 0; j < lobes; j++) {
        const q0 = 0.15 + 0.85 * j / lobes, q1 = 0.15 + 0.85 * (j + 1) / lobes, w = wide * Math.sin(Math.PI * (0.25 + 0.68 * (j + 0.5) / lobes)), tip = j === lobes - 1 ? light : mid;
        for (const s of [-1, 1]) { const e = at(Math.min(1.02, q1 + 0.1), s * w * (0.85 + h(id * 7 + j + s) * 0.35)); tri(at(q0, 0, r * 0.03), at(q1, 0, r * 0.03), e, dark, mid, tip); tri(at(q0, 0, r * 0.02), at(q0 + 0.02, s * w * 0.62), at(q1, s * w * 0.2), dark, light, mid); }
        const sw = w * 0.42 * frost * (0.6 + h(id + j * 3) * 0.7); if (sw > 0.01 * r && j) for (const s of [-1, 1]) { tri(at(q0, 0, r * 0.085), at(q1, 0, r * 0.07), at(q0 + 0.04, s * sw, r * 0.035), snow, snow, snow); tri(at(q1, 0, r * 0.07), at(q1, s * sw * 0.7, r * 0.03), at(q0 + 0.04, s * sw, r * 0.035), snow, snow, snow); }
      }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); withPbr(g, 0.85, 0, 0.3); return g;
}

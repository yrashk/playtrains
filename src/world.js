// Snowy dusk world: land, sky, village, forest, pond, mountain.
import * as THREE from 'three';
import { Kit, box, ball, cyl, cone, torus, prism, glow, glowMat, glowTexture, solidMat, makeSolid, withPbr, fir, boughs, rand, smooth } from './kit.js';
import { segs, nearTrack, nearBase, cutting, sweep } from './track.js';
import { ANIMALS, makeYeti } from './animals.js';
import { regionAt, ridge, inside, thaiGround, THAI } from './terrain.js';

export const POND = { x: 67, z: 9, r: 8.5 };
const TREE = { x: 0, z: 25 };
const PEAK = { x: 17, z: -42, r: 16, h: 23 };
const FAIRY = ['#ff5470', '#ffd34d', '#5fe08a', '#5cb8ff', '#ff9df0'];

const houses = [
  [-25, 24, 0.7, '#e8745f'], [-19, 13, 0.3, '#f2c14e'], [-6, 7, 0.1, '#7fb7d9'], [9, 8, -0.2, '#e59fb5'], [21, 14, -0.5, '#8fc49a'],
  [28, 26, -0.9, '#f2a65a'], [-20, 61, 2.9, '#a48fd6'], [3, 66, 3.1, '#f2c14e'], [24, 61, 3.5, '#e8745f'],
  [45, 8, 1.2, '#8fc49a'], [43, -6, 1.4, '#e8745f'],
];
const pads = [[78, 88, 13], [58, 88, 13], [38, 88, 13], [18, 84, 11], [0, 83, 11], [-20, 82, 11], [-40, 82, 11], [-60, 83, 11]].map(([x, z, r]) => ({ x, z, r })).concat([{ ...TREE, r: 15 }, { ...POND, r: POND.r + 1.5 }, ...houses.map(([x, z]) => ({ x, z, r: 4 }))]);

export function ground(x, z) {
  const t = nearBase(x, z);
  let h = 1.2 + 1.5 * Math.sin(x * 0.07 + 1) * Math.cos(z * 0.06) + 0.7 * Math.sin(x * 0.13 + z * 0.11);
  const r = Math.hypot(x, z * 1.5);
  h += smooth(98, 150, r) * (1 - smooth(46, 64, z) * (1 - smooth(112, 140, z))) * (24 + 9 * Math.sin(x * 0.09) + 8 * Math.sin(z * 0.12 + x * 0.04));
  for (const p of pads) h *= smooth(p.r, p.r + 9, Math.hypot(x - p.x, z - p.z));
  const w = smooth(3, 13, t.dist);
  return Math.min(t.y * (1 - w) + h * w - 0.2 * (1 - w), cutting(x, z));
}

/** The lowest a flying train may go: over hills, the peak, the tree and the clock tower. */
export function skyFloor(x, z) {
  const peak = Math.hypot(x - PEAK.x, z - PEAK.z), tree = Math.hypot(x - TREE.x, z - TREE.z);
  const far = regionAt(x, z); if (far) return far.floor(x, z); if (Math.abs(z) > 200) return 8;
  if (x < -100) return Math.max(x < -250 ? thaiGround(x, z) + 7 : 0, x > -120 ? ground(x, z) + 6 : 0, ridge(x, z) + 6, x < -250 ? 7 : 0, THAI.roofs(x, z));
  return Math.max(ground(x, z) + 6, peak < PEAK.r + 6 ? PEAK.h * (1.35 - peak / (PEAK.r + 2)) + 4 : 0, tree < 14 ? 21 : 0, Math.hypot(x, z - 39) < 13 ? 15 : 0);
}
export const SUN = new THREE.Vector3(-46, 33, 34).normalize();
export const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sun: { value: SUN }, day: { value: 0 }, d0: { value: new THREE.Vector3(1, 0.9, 0.72) }, d1: { value: new THREE.Vector3(0.66, 0.88, 0.93) }, d2: { value: new THREE.Vector3(0.3, 0.62, 0.93) }, d3: { value: new THREE.Vector3(0.16, 0.42, 0.84) }, lights: { value: 0 }, time: { value: 0 } },
  vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 p; uniform vec3 sun, d0, d1, d2, d3; uniform float day, lights, time;
    float n(vec2 q){ return sin(q.x)*sin(q.y); }
    void main(){ vec3 d=normalize(p); float h=d.y;
      vec3 c=mix(vec3(1.,.66,.50),vec3(.80,.46,.66),smoothstep(-.02,.13,h)); c=mix(c,vec3(.36,.28,.62),smoothstep(.09,.3,h));
      c=mix(c,vec3(.13,.15,.42),smoothstep(.25,.55,h)); c=mix(c,vec3(.04,.06,.21),smoothstep(.5,.95,h));
      float s=max(0.,dot(normalize(vec3(d.x,h*1.6,d.z)),normalize(vec3(sun.x,.12,sun.z)))); c+=vec3(1.,.52,.22)*(pow(s,5.)*.22+pow(s,40.)*.35);
      float a=atan(d.z,d.x); float cl=n(vec2(a*7.,h*46.))+.6*n(vec2(a*17.+2.,h*90.+1.))+.35*n(vec2(a*37.,h*150.));
      c=mix(c,vec3(1.,.72,.66),smoothstep(.35,1.1,cl)*smoothstep(.03,.1,h)*smoothstep(.34,.14,h)*.5);
      if (day > 0.) { // a bright morning, in the colours of the land below
        vec3 b=mix(d0,d1,smoothstep(-.02,.16,h)); b=mix(b,d2,smoothstep(.1,.45,h)); b=mix(b,d3,smoothstep(.45,1.,h)); b+=vec3(1.,.85,.5)*(pow(s,6.)*.12+pow(s,60.)*.35);
        float w=n(vec2(a*5.+1.,h*17.))+.55*n(vec2(a*13.,h*37.+2.))+.3*n(vec2(a*29.,h*80.)); b=mix(b,vec3(1.,.99,.96),smoothstep(.25,1.05,w)*smoothstep(.03,.12,h)*smoothstep(.75,.25,h)*.85);
        c=mix(c,b,day); }
      if (lights > 0.) { // northern lights: hanging curtains that wander
        float g=0.; for (int i=0;i<3;i++){ float f=float(i), q=a*(2.2+f*.9)+time*(.05+.03*f)+f*2.1, base=.2+.1*f+.07*sin(q*1.7)+.04*sin(q*4.1+time*.3); float up=(h-base)/(.34-.05*f); if(up>0.) g+=exp(-up*3.2)*smoothstep(0.,.05,up)*(.55+.45*sin(q*9.+sin(q*23.)*.8))*(.7+.3*sin(time*.7+f)); }
        c+=mix(vec3(.12,1.,.55),vec3(.6,.3,1.),clamp((h-.25)*2.2,0.,1.))*g*lights*.75; }
      gl_FragColor=vec4(pow(c,vec3(2.2)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});

function sky(root) {
  const scene = new THREE.Group(); root.add(scene); // travels with the camera
  const dome = new THREE.Mesh(new THREE.SphereGeometry(420, 48, 32), skyMat); dome.userData.noAO = true;
  scene.add(dome);
  const n = 700, P = [];
  for (let i = 0; i < n; i++) { const a = rand(Math.PI * 2), y = rand(0.22, 1), k = Math.sqrt(1 - y * y); P.push(Math.cos(a) * k * 400, y * 400, Math.sin(a) * k * 400); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ map: glowTexture(), color: '#fff6dd', size: 5, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  scene.add(stars);
  const moon = new THREE.Mesh(ball(17, 32), new THREE.MeshBasicMaterial({ color: '#fff3d0', fog: false, transparent: true })); moon.position.set(-150, 165, -300); scene.add(moon);
  const mg = glow('#ffe6b0', 130, 0.45); mg.material.fog = false; mg.position.copy(moon.position); scene.add(mg);
  const aur = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, dim: { value: 1 } },
    vertexShader: 'uniform float t; varying vec2 u; void main(){ u=uv; vec3 q=position; q.xz*=1.+.06*sin(uv.x*26.+t*.25); q.y+=9.*sin(uv.x*14.+t*.2); gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }',
    fragmentShader: `uniform float t, dim; varying vec2 u; void main(){
      float r=.55+.25*sin(u.x*90.+t*.6)+.2*sin(u.x*190.-t*.9);
      float a=smoothstep(0.,.12,u.y)*pow(clamp(1.-u.y,0.,1.),1.7)*r*smoothstep(0.,.2,u.x)*smoothstep(1.,.8,u.x);
      gl_FragColor=vec4(mix(vec3(.08,1.,.45),vec3(.45,.15,1.),u.y*1.3)*1.2,a*.42*dim); }`,
  });
  for (const [r, y, s] of [[330, 110, 2.1], [300, 135, 2.6]]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 85, 120, 1, true, s, 2.1), aur); m.position.y = y; m.frustumCulled = false; m.userData.noAO = true; scene.add(m);
  }
  const auroras = scene.children.filter(o => o.material === aur);
  return { at(cam, t, day) { scene.position.set(cam.position.x, 0, cam.position.z); skyMat.uniforms.day.value = day; aur.uniforms.t.value = t; aur.uniforms.dim.value = 1 - day; const night = day < 0.98; for (const o of [stars, moon, mg, ...auroras]) o.visible = night; stars.material.opacity = (0.85 + 0.15 * Math.sin(t * 2)) * (1 - day); moon.material.opacity = 1 - day; mg.material.opacity = 0.45 * (1 - day); } };
}

function snowMat() {
  const m = new THREE.MeshStandardMaterial({ color: '#f3f6ff', roughness: 0.82 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; float hs(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*37.7); }
      float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
      float dr(vec2 p){ return vn(p*.35)*1.1+vn(p*vec2(1.1,.7))*.35+vn(p*4.)*.05; }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float e=.12, k=dr(vW.xz); vec3 g=vec3(k-dr(vW.xz+vec2(e,0.)),0.,k-dr(vW.xz+vec2(0.,e)))/e*.55; normal=normalize(normal+(viewMatrix*vec4(g,0.)).xyz); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec2 q=vW.xz*9., id=floor(q); float h=hs(id+7.), d=length(fract(q)-.5-(vec2(hs(id+3.),h)-.5)*.6), near=smoothstep(46.,8.,vViewPosition.z);
        vec3 vd=normalize(vViewPosition); float tw=pow(max(0.,sin(h*90.+dot(vd,vec3(31.,47.,23.)))),10.); totalEmissiveRadiance+=vec3(1.,.93,.85)*step(.86,h)*smoothstep(.16,.02,d)*tw*near*3.; }`);
  };
  return m;
}

function land(scene) {
  const g = new THREE.PlaneGeometry(330, 290, 236, 206); g.rotateX(-Math.PI / 2); g.translate(0, 0, 20);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i)));
  g.computeVertexNormals(); { const ix = g.index.array, keep = []; for (let i = 0; i < ix.length; i += 3) { const x = (p.getX(ix[i]) + p.getX(ix[i + 1]) + p.getX(ix[i + 2])) / 3, z = (p.getZ(ix[i]) + p.getZ(ix[i + 1]) + p.getZ(ix[i + 2])) / 3; if (inside(x, z) < 7) keep.push(ix[i], ix[i + 1], ix[i + 2]); } g.setIndex(keep); } // hollow under the great mountain
  const m = new THREE.Mesh(g, snowMat()); m.receiveShadow = true; m.name = 'land'; scene.add(m);

  const ice = new THREE.Mesh(new THREE.CircleGeometry(POND.r, 48), new THREE.MeshStandardMaterial({ color: '#a9def4', roughness: 0.1, metalness: 0.1, envMapIntensity: 1.8 }));
  ice.rotation.x = -Math.PI / 2; ice.position.set(POND.x, 0.1, POND.z); ice.receiveShadow = true; scene.add(ice);
  const rim = new Kit();
  for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2; rim.add(ball(rand(0.6, 1), 20), '#ffffff', POND.x + Math.cos(a) * POND.r, 0, POND.z + Math.sin(a) * POND.r, { s: [1, 0.55, 1] }); }
  scene.add(rim.mesh());
}

function mountain(scene) {
  const g = new THREE.ConeGeometry(PEAK.r, PEAK.h, 120, 46), p = g.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), f = (y + PEAK.h / 2) / PEAK.h, rid = q => 1 - Math.abs(Math.sin(q));
    const k = 0.84 + 0.22 * rid(a * 3.5 + 0.4 + Math.sin(y * 0.35) * 0.25) + 0.11 * rid(a * 8 + y * 0.28) + 0.05 * rid(a * 17 - y * 0.6);
    p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, y + (f < 0.97 ? 0.5 * Math.sin(a * 11 + y * 1.3) : 0));
  }
  g.computeVertexNormals();
  const ng = withPbr(g, 0.8, 0, 0.12), q = ng.attributes.position, nn = ng.attributes.normal, snow = new THREE.Color('#fbfcff'), rock = new THREE.Color('#6f6a96'), c = new THREE.Color();
  for (let i = 0; i < q.count; i++) { const f = (q.getY(i) + PEAK.h / 2) / PEAK.h; c.lerpColors(rock, snow, smooth(0.3, 0.5, nn.getY(i) + f * 0.42 + 0.06 * Math.sin(q.getX(i) * 3 + q.getZ(i) * 2.3))); col.push(c.r, c.g, c.b); }
  ng.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(ng, solidMat); m.position.set(PEAK.x, PEAK.h / 2 - 0.5, PEAK.z); m.castShadow = m.receiveShadow = true; scene.add(m);

  const seg = segs.C; let s0 = 0, s1 = 0;
  for (let s = 0; s < seg.length; s += 0.5) { const f = seg.frame(s).pos; if (Math.hypot(f.x - PEAK.x, f.z - PEAK.z) < PEAK.r + 1.2) { s0 ||= s; s1 = s; } }
  const arch = (w, h) => { const a = [[-w, 0]]; for (let i = 0; i <= 12; i++) { const t = Math.PI * (1 - i / 12); a.push([Math.cos(t) * w, h - w + Math.sin(t) * w]); } a.push([w, 0]); return a; };
  const inner = new THREE.Mesh(sweep(seg, arch(2.4, 6.3), s0, s1), new THREE.MeshStandardMaterial({ color: '#5a5686', side: THREE.BackSide, roughness: 1 })); scene.add(inner);
  const k = new Kit();
  k.add(sweep(seg, arch(3, 7), s0, s0 + 4), '#9a93bd').add(sweep(seg, arch(3, 7), s1 - 4, s1), '#9a93bd');
  const lights = new Kit(), darks = [];
  for (const [s, dir] of [[s0, -1], [s1, 1]]) {
    const f = seg.frame(s), o = new THREE.Object3D(); o.position.copy(f.pos); o.rotation.y = f.angle + (dir < 0 ? Math.PI : 0); o.updateMatrix();
    const ring = new THREE.Shape(arch(3.05, 7.05).map(a => new THREE.Vector2(...a))); ring.holes.push(new THREE.Path(arch(2.4, 6.3).map(a => new THREE.Vector2(...a))));
    const face = new THREE.ShapeGeometry(ring); face.applyMatrix4(o.matrix); k.add(face, '#b7b0d6');
    const dark = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(arch(2.4, 6.3).map(a => new THREE.Vector2(...a)))), new THREE.MeshBasicMaterial({ color: '#17152e' }));
    dark.position.copy(f.pos).addScaledVector(f.tan, -dir * 0.6); dark.rotation.y = o.rotation.y; scene.add(dark); darks.push(dark);
    for (let i = 0; i < 19; i++) { // cut stones round the mouth, a little snow on top
      const j = i - 9, up = Math.abs(j) > 6, t = Math.PI / 2 - j * Math.PI / 13, x = up ? Math.sign(j) * 2.78 : Math.cos(t) * 2.78, y = up ? 3.6 - (Math.abs(j) - 6) * 1.1 : 3.95 + Math.sin(t) * 2.78;
      const st = new THREE.Mesh(box(0.98, i % 2 ? 0.72 : 0.62, i % 2 ? 0.9 : 0.75, 0.12)); st.position.set(x, y, 0.05); st.rotation.z = up ? 0 : t; st.updateMatrix(); st.geometry.applyMatrix4(st.matrix).applyMatrix4(o.matrix); k.add(st.geometry, ['#b9b1d4', '#a49cc6', '#c8c1de'][i % 3], 0, 0, 0, { pbr: [0.9, 0, 0.1] });
    }
    for (let i = 0; i <= 10; i++) { const t = Math.PI * i / 10, v = new THREE.Vector3(Math.cos(t) * 3.05, 4 + Math.sin(t) * 3.05, 0.5).applyMatrix4(o.matrix); lights.add(ball(0.16, 8), FAIRY[i % 5], v.x, v.y, v.z); }
  }
  scene.add(k.mesh(), lights.mesh(glowMat));
  return { s0, s1, darks };
}

function forest(scene, stops) {
  const spots = [];
  for (let i = 0; i < 9000 && spots.length < 430; i++) {
    const x = rand(-125, 125), z = rand(-85, 85), wild = Math.hypot(x + 62, z + 22);
    if (rand() > (wild < 36 ? 1 : 0.2)) continue;
    if (nearTrack(x, z).dist < 5.2 || inside(x, z) > -4 || Math.hypot(x - PEAK.x, z - PEAK.z) < PEAK.r + 1) continue;
    if (pads.some(p => Math.hypot(x - p.x, z - p.z) < p.r + 1) || stops.some(s => s.distanceTo(new THREE.Vector3(x, s.y, z)) < 6)) continue;
    if (z > 72 && x > -75 && x < 34) continue; // the reindeer come in low here
    if (spots.some(s => Math.hypot(s[0] - x, s[1] - z) < 2.5)) continue;
    spots.push([x, z]);
  }
  const o = new THREE.Object3D(), c = new THREE.Color(), mat = makeSolid({ side: THREE.DoubleSide }, true), g = new THREE.Group();
  [{ tiers: 5, R: 1.65, H: 4.6, green: '#1f7356', frost: 0.62 }, { tiers: 6, R: 1.4, H: 5.4, seg: 12, green: '#2c8061', frost: 0.45 }, { tiers: 4, R: 1.5, H: 3.4, green: '#1c675a', frost: 0.85 }].forEach((opt, v) => {
    // Full boughs beside the line, simpler ones far away; only the cheap core casts shadows
    const near = p => nearTrack(p[0], p[1]).dist < 22, all = spots.filter((_, i) => i % 3 === v), core = new Kit().add(cyl(0.16, 0.26, 1.2, 8), '#5f3d2e', 0, 0.45).raw(fir({ ...opt, R: opt.R * 0.78, frost: 0.15 }).geo).geometry();
    for (const close of [true, false]) { const geo = new Kit().raw(boughs(close ? { ...opt, tiers: opt.tiers + 2 } : { ...opt, tiers: opt.tiers + 1, per: 8, lobes: 2 })).geometry();
    for (let part = 0; part < 8; part++) { // slices, so the ones behind the camera are skipped
    const mine = all.filter(p => near(p) === close && Math.min(7, Math.floor((Math.atan2(p[1], p[0]) / Math.PI + 1) * 4)) === part); if (!mine.length) continue;
    const m = new THREE.InstancedMesh(core, mat, mine.length), b = new THREE.InstancedMesh(geo, mat, mine.length); b.userData.noAO = true;
    mine.forEach(([x, z], i) => { o.position.set(x, ground(x, z) - 0.15, z); o.rotation.set(rand(-0.04, 0.04), rand(6.3), rand(-0.04, 0.04)); const s = rand(0.75, 1.5); o.scale.set(s, s * rand(0.9, 1.15), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHSL(rand(0.4, 0.6), 0.12, rand(0.82, 1))); b.setMatrixAt(i, o.matrix); b.setColorAt(i, c); });
    m.castShadow = m.receiveShadow = b.receiveShadow = true; m.name = b.name = 'trees'; g.add(m, b);
    } }
  });
  scene.add(g); return g;
}

function snowRoof(w, h, d, t = 0.38) {
  const s = new THREE.Shape([[-w / 2, 0], [0, h], [w / 2, 0], [w / 2 + 0.12, t * 0.75], [0, h + t * 1.25], [-w / 2 - 0.12, t * 0.75]].map(p => new THREE.Vector2(...p)));
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 0.3, bevelSize: 0.13, bevelThickness: 0.15, bevelSegments: 4 }); g.translate(0, 0, -d / 2 + 0.15); return g;
}
function house(color) {
  const g = new THREE.Group(), k = new Kit(), w = new Kit(), trim = '#fff4e2', wood = '#6b3f30', shade = '#' + new THREE.Color(color).multiplyScalar(0.72).getHexString();
  k.add(box(4.6, 3.4, 4, 0.1), color, 0, 1.6).add(prism(4.6, 2.35, 4), color, 0, 3.2).add(box(4.9, 0.6, 4.3, 0.12), '#9b93b5', 0, 0.15, 0, { pbr: [0.95, 0, 0] });
  for (let y = 0.75; y < 3.2; y += 0.42) k.add(box(4.68, 0.05, 4.08, 0.02), shade, 0, y); // clapboard lines
  for (const x of [-2.3, 2.3]) for (const z of [-2, 2]) k.add(box(0.22, 3.2, 0.22, 0.04), trim, x, 1.8, z);
  k.add(prism(5.5, 2.5, 4.7), '#7a4048', 0, 3.02).add(snowRoof(5.6, 2.55, 5), '#ffffff', 0, 3.12)
    .add(box(0.85, 2, 0.85), '#a8604f', 1.35, 4.9);
  for (let i = 0; i < 4; i++) k.add(box(0.89, 0.04, 0.89, 0.01), '#d9b8a8', 1.35, 4.5 + i * 0.36);
  k.add(box(1.05, 0.2, 1.05, 0.05), '#8a4c40', 1.35, 5.85).add(ball(0.55), '#ffffff', 1.35, 5.95, 0, { s: [1, 0.42, 1] });
  // door, step, wreath
  k.add(box(1.45, 2.35, 0.14, 0.05), trim, 0, 1.4, 2.02).add(box(1.12, 2.1, 0.2, 0.06), wood, 0, 1.35, 2.05).add(ball(0.08, 10), '#ffd34e', 0.38, 1.3, 2.2).add(box(1.9, 0.25, 1, 0.08), '#b7aecb', 0, 0.18, 2.6).add(box(1.95, 0.12, 1.02, 0.06), '#ffffff', 0, 0.33, 2.62)
    .add(torus(0.3, 0.11, 10, 24), '#22724a', 0, 1.8, 2.2).add(ball(0.08, 8), '#e33b4e', 0.1, 1.5, 2.3).add(ball(0.08, 8), '#e33b4e', -0.1, 1.5, 2.3);
  for (let i = 0; i < 7; i++) { const a = i * 0.9; k.add(ball(0.045, 6), '#ff4058', Math.cos(a) * 0.3, 1.8 + Math.sin(a) * 0.3, 2.31); }
  for (const [x, z, r] of [[1.5, 2, 0], [-1.5, 2, 0], [2.3, 0, Math.PI / 2], [-2.3, 0, -Math.PI / 2]]) {
    const c = Math.cos(r), n = Math.sin(r), at = (geo, col, dx, y, out, o) => k.add(geo, col, x + c * dx + n * out, y, z - n * dx + c * out, { r: [0, r, 0], ...o });
    at(box(1.1, 1.25, 0.12, 0.03), trim, 0, 1.95, 0.03);
    w.add(box(0.86, 1, 0.16, 0.02), '#d98228', x + n * 0.05, 1.95, z + c * 0.05, { r: [0, r, 0] });
    at(box(0.06, 1, 0.08, 0.01), trim, 0, 1.95, 0.13); at(box(0.86, 0.06, 0.08, 0.01), trim, 0, 1.95, 0.13);
    at(box(1.25, 0.14, 0.34, 0.06), '#ffffff', 0, 1.3, 0.16);
    if (!r) for (const s of [-1, 1]) at(box(0.24, 1.25, 0.09, 0.03), shade, s * 0.7, 1.95, 0.05);
  }
  w.add(new THREE.CircleGeometry(0.38, 24), '#d98228', 0, 4.15, 2.06); k.add(torus(0.4, 0.07, 8, 28), trim, 0, 4.15, 2.07);
  for (let i = 0; i <= 16; i++) { const t = i / 16 * 2 - 1; w.add(ball(0.085, 8), FAIRY[i % 5], t * 2.85, 3.12 + (1 - Math.abs(t)) * 2.55 - (i % 2 ? 0.07 : 0), 2.52); }
  for (let i = 0; i < 26; i++) for (const s of [-1, 1]) if (rand() > 0.3) { const h = rand(0.15, 0.55); k.add(cone(0.05, h, 6), '#d6edff', s * 2.84, 3.05 - h / 2, -2.3 + i * 0.185, { r: [Math.PI, 0, 0], pbr: [0.08, 0, 0.7] }); }
  for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, x = Math.cos(a), z = Math.sin(a); if (z > 0.75 && Math.abs(x) < 0.5) continue; const m = Math.max(Math.abs(x) / 2.5, Math.abs(z) / 2.2); k.add(ball(rand(0.4, 0.8), 12), '#ffffff', x / m, 0, z / m, { s: [1.2, 0.6, 1.2] }); }
  // porch, fence, letterbox, bushes with lights
  for (const x of [-1, 1]) k.add(cyl(0.06, 0.08, 2.3, 12), trim, x, 1.4, 3.05).add(cyl(0.1, 0.1, 0.08, 12), trim, x, 2.5, 3.05).add(ball(0.42, 14), '#1f7356', x * 1.62, 0.45, 2.75, { pbr: [0.9, 0, 0.2] }).add(ball(0.33, 14), '#ffffff', x * 1.62, 0.72, 2.75, { s: [1, 0.5, 1] });
  k.add(prism(2.7, 0.75, 1.4), '#7a4048', 0, 2.55, 2.7).add(snowRoof(2.8, 0.8, 1.55, 0.2), '#ffffff', 0, 2.62, 2.72);
  for (let i = 0; i < 12; i++) w.add(ball(0.05, 6), FAIRY[i % 5], (i % 2 ? 1 : -1) * 1.62 + Math.cos(i * 1.9) * 0.4, 0.42 + (i % 4) * 0.12, 2.75 + Math.sin(i * 1.9) * 0.4);
  for (let i = -8; i <= 8; i++) if (Math.abs(i) > 1) k.add(box(0.13, 0.72, 0.05, 0.02), trim, i * 0.36, 0.42, 4.1).add(cone(0.09, 0.13, 4), trim, i * 0.36, 0.84, 4.1, { r: [0, Math.PI / 4, 0] }).add(ball(0.08, 8), '#ffffff', i * 0.36, 0.89, 4.1, { s: [1, 0.5, 0.8] });
  for (const s of [-1, 1]) for (const y of [0.3, 0.62]) k.add(box(2.5, 0.07, 0.04, 0.015), trim, s * 1.8, y, 4.05);
  k.add(cyl(0.045, 0.045, 1, 8), wood, 0.85, 0.5, 4.35).add(box(0.24, 0.22, 0.42, 0.08), '#e02f48', 0.85, 1.1, 4.35).add(box(0.26, 0.07, 0.44, 0.03), '#ffffff', 0.85, 1.23, 4.35);
  const gl = glow("#ffb95e", 6, 0.18); gl.position.set(0, 2, 2.8);
  g.add(k.mesh(), w.mesh(glowMat), gl); g.userData.tap = 'house';
  return g;
}

function snowman() {
  const g = new THREE.Group();
  g.add(new Kit().add(ball(0.95), '#ffffff', 0, 0.75).add(ball(0.7), '#ffffff', 0, 1.95).add(ball(0.5), '#ffffff', 0, 2.9)
    .add(cone(0.1, 0.5, 8), '#ff8a33', 0, 2.9, 0.65, { r: [Math.PI / 2, 0, 0] }).pair(ball(0.07, 8), '#1d1a2b', 0.17, 3.05, 0.44)
    .add(ball(0.08, 8), '#1d1a2b', 0, 2.15, 0.67).add(ball(0.08, 8), '#1d1a2b', 0, 1.85, 0.69)
    .add(torus(0.48, 0.13), '#e33b4e', 0, 2.5, 0, { r: [Math.PI / 2, 0, 0] }).add(cyl(0.5, 0.5, 0.08), '#3b3560', 0, 3.3).add(cyl(0.34, 0.36, 0.55), '#3b3560', 0, 3.6)
    .pair(cyl(0.04, 0.06, 1.1, 6), '#6e4632', 1.05, 2.2, 0, { r: [0, 0, -1.1] }).mesh());
  g.userData.tap = 'snowman'; return g;
}

function bigTree(scene) {
  const g = new THREE.Group(), k = new Kit().add(cyl(0.8, 1.1, 2.6), '#5f3d2e', 0, 1), tiers = [];
  const T = 10, f = fir({ tiers: T, R: 5.7, H: 14.6, y0: 1.7, seg: 40, frost: 0.42, green: '#1d6b4c' }), bulbs = Array.from({ length: 5 }, () => new Kit());
  k.raw(f.geo).raw(boughs({ tiers: 13, R: 5.5, H: 14.6, y0: 1.9, per: 26, frost: 0.55, green: '#1d6b4c', lobes: 6 }));
  f.tips.forEach(([x, y, z, t], i) => {
    const b = bulbs[Math.min(4, t >> 1)], q = 1.0;
    b.add(ball(0.15, 10), FAIRY[(i + t) % 5], x * q, y + 0.12, z * q);
    if ((i + t) % 4 === 0) k.add(ball(0.3, 20), ['#e02f48', '#ffd34e', '#3f7de0', '#d9e2f5'][(i >> 2) % 4], x * 0.97, y - 0.28, z * 0.97, { pbr: [0.14, 0.65, 0.1] }).add(cyl(0.07, 0.07, 0.1, 8), '#ffe3a3', x * 0.97, y + 0.03, z * 0.97);
  });
  bulbs.forEach((b, t) => {
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, color: '#3a3a4a' }), l = glow(FAIRY[t], (6 - t) * 3.2, 0); l.position.y = 3.2 + t * 2.9; g.add(b.mesh(mat, false), l); tiers.push({ mat, glow: l });
  });
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 0.6 : 1.4; sh[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
  const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.35, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 2 }); sg.translate(0, 0, -0.17);
  const star = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: '#d8b04a', emissive: '#ffcf3d', emissiveIntensity: 0, roughness: 0.3 })); star.position.y = 17.2;
  const sgl = glow('#ffdf7a', 16, 0); sgl.position.y = 17.2;
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + 0.2, s = rand(0.9, 1.5), c = FAIRY[i % 5], x = Math.cos(a) * 5, z = Math.sin(a) * 5; k.add(box(s, s, s, 0.1), c, x, s / 2, z).add(box(s * 1.04, s * 1.04, s * 0.2, 0.03), '#ffffff', x, s / 2, z).add(box(s * 0.2, s * 1.04, s * 1.04, 0.03), '#ffffff', x, s / 2, z); }
  g.add(k.mesh(makeSolid({ side: THREE.DoubleSide })), star, sgl); g.position.set(TREE.x, 0, TREE.z); g.userData.tap = 'tree'; scene.add(g);
  const light = new THREE.PointLight('#ffc46b', 60, 45, 1.6); light.position.set(TREE.x, 7, TREE.z + 8); (scene.parent ?? scene).add(light); // never hidden with the snow: another number of lamps means preparing every surface again
  return { group: g, tiers, star, starGlow: sgl, light };
}

export function sign(text, wide) { // a long name gets a longer board, with letters of the same size
  const c = document.createElement('canvas'), x = c.getContext('2d'), FONT = '900 58px ui-rounded, "Arial Rounded MT Bold", system-ui'; x.font = FONT; const W = Math.max(512, Math.ceil(x.measureText(text).width) + 64); c.width = W; c.height = 112; x.fillStyle = '#24584a'; x.fillRect(0, 0, W, 112); x.strokeStyle = '#ffd98a'; x.lineWidth = 7; x.strokeRect(9, 9, W - 18, 94);
  x.fillStyle = '#fff6e3'; x.font = FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, 60); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(wide * W / 512, wide * 112 / 512), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25 }));
}
export function lampPost(k, w, g, x, y, z) {
  k.add(cyl(0.16, 0.2, 0.25, 12), '#2d294d', x, y + 0.12, z).add(cyl(0.05, 0.075, 2.9, 12), '#2d294d', x, y + 1.6, z).add(ball(0.09, 12), '#ffd34e', x, y + 0.95, z).add(cyl(0.16, 0.08, 0.1, 6), '#2d294d', x, y + 3.08, z).add(cone(0.26, 0.24, 6), '#2d294d', x, y + 3.62, z).add(cone(0.21, 0.13, 6), '#ffffff', x, y + 3.72, z).add(ball(0.05, 8), '#ffd34e', x, y + 3.8, z);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; k.add(cyl(0.012, 0.012, 0.4, 6), '#2d294d', x + Math.cos(a) * 0.16, y + 3.3, z + Math.sin(a) * 0.16); }
  k.add(torus(0.17, 0.05, 8, 20), '#22724a', x, y + 2.45, z + 0.09).add(ball(0.05, 8), '#e33b4e', x, y + 2.29, z + 0.15); w.add(ball(0.11, 14), '#ffb95a', x, y + 3.3, z, { s: [1, 1.4, 1] });
  const l = glow('#ffb35a', 3, 0.3); l.position.set(x, y + 3.3, z); g.add(l);
}
export function bench(k, x, y, z, r) {
  const o = new THREE.Object3D(); o.position.set(x, y, z); o.rotation.y = r; o.updateMatrix();
  const p = (geo, c, a, b, d, o2) => { const q = new THREE.Vector3(a, b, d).applyMatrix4(o.matrix); k.add(geo, c, q.x, q.y, q.z, { r: [0, r, 0], ...o2 }); };
  for (let i = 0; i < 3; i++) { p(box(1.5, 0.05, 0.13, 0.02), '#a5683f', 0, 0.45, -0.15 + i * 0.16); p(box(1.5, 0.11, 0.05, 0.02), '#a5683f', 0, 0.62 + i * 0.15, -0.26); }
  for (const s of [-0.62, 0.62]) { p(box(0.07, 0.45, 0.45, 0.02), '#2d294d', s, 0.22, 0); p(box(0.07, 0.6, 0.06, 0.02), '#2d294d', s, 0.72, -0.3); } p(box(1.4, 0.06, 0.3, 0.03), '#ffffff', 0, 0.5, 0.02);
}
function platform(f, len, village) {
  const g = new THREE.Group(), k = new Kit(), w = new Kit(), h = len / 2;
  k.add(box(2.6, 0.6, len, 0.05), '#8c84a8', 0, 0.3, 0, { pbr: [0.95, 0, 0] });
  for (let i = 0; i < len * 2; i++) for (const y of [0.14, 0.42]) k.add(box(0.07, 0.25, 0.46, 0.04), ['#a79fc2', '#958db2', '#b9b1d0'][(i * 7 + (y > 0.3 ? 1 : 0)) % 3], -1.31, y, -h + 0.25 + i * 0.5 + (y > 0.3 ? 0.1 : -0.1), { pbr: [0.95, 0, 0] });
  for (let i = 0; i < 12; i++) k.add(box(0.2, 0.09, len, 0.02), i % 2 ? '#b07a4d' : '#a36d43', -1.18 + i * 0.215, 0.68, 0);
  k.add(box(0.2, 0.1, len + 0.04, 0.03), '#ffe9b0', -1.25, 0.7, 0).add(box(1.3, 0.12, len - 0.4, 0.06), '#ffffff', 0.62, 0.74, 0); // swept edge, snow behind
  for (let i = 0; i < len * 3; i++) if (rand() > 0.3) { const d = rand(0.1, 0.35); k.add(cone(0.03, d, 6), '#d6edff', -1.33, 0.6 - d / 2, -h + 0.2 + i / 3, { r: [Math.PI, 0, 0], pbr: [0.08, 0, 0.7] }); }
  for (const z of [-h + 0.5, h - 0.5]) lampPost(k, w, g, 0.95, 0.7, z);
  for (let i = 0; i <= 22; i++) { const t = i / 22; w.add(ball(0.07, 8), FAIRY[i % 5], 0.95, 3.5 - Math.sin(t * Math.PI) * 0.7, (t - 0.5) * (len - 1)); }
  k.raw(fir({ tiers: 4, R: 0.42, H: 1.2, y0: 1.05, seg: 14, frost: 0.5 }).geo.translate(0.6, 0, h - 1.4)).add(cyl(0.24, 0.18, 0.36, 18), '#b0573a', 0.6, 0.92, h - 1.4);
  if (!village) { // a halt: little shelter bench, trunk and lantern
    bench(k, 0.8, 0.72, -h + 1.9, -Math.PI / 2); k.add(box(0.5, 0.34, 0.75, 0.05), '#7a4532', 0.75, 0.93, h - 2.5).add(box(0.53, 0.05, 0.78, 0.02), '#ffe3a3', 0.75, 0.98, h - 2.5).add(box(0.42, 0.24, 0.55, 0.04), '#3f7de0', 0.75, 1.23, h - 2.5);
  } else {
    const wall = '#d9604f', cream = '#fff0d8', B = '#ffe3a3';
    k.add(box(3.4, 3, 7, 0.08), wall, 3.4, 1.9, 0).add(box(3.6, 0.7, 7.2, 0.06), '#8c84a8', 3.4, 0.45, 0, { pbr: [0.95, 0, 0] }).add(box(3.55, 0.16, 7.15, 0.04), cream, 3.4, 3.35, 0).add(prism(4.2, 1.8, 7), wall, 3.4, 3.35).add(prism(4.6, 2, 7.6), '#6d3a44', 3.4, 3.38).add(snowRoof(4.7, 2.05, 7.8, 0.32), '#ffffff', 3.4, 3.46);
    for (let y = 0.95; y < 3.3; y += 0.2) for (const x of [1.695, 5.105]) for (let i = 0; i < 17; i++) if ((i * 7 + Math.round(y * 5) * 3) % 5 < 2) k.add(box(0.02, 0.15, 0.36, 0.008), (i + Math.round(y * 5)) % 2 ? '#c85143' : '#e87362', x, y, -3.3 + i * 0.41 + (Math.round(y * 5) % 2) * 0.12, { pbr: [0.9, 0, 0] });
    for (const x of [1.7, 5.1]) for (const z of [-3.5, 3.5]) for (let i = 0; i < 7; i++) k.add(box(0.34, 0.3, i % 2 ? 0.34 : 0.22, 0.04), cream, x, 0.95 + i * 0.36, z);
    const pane = (x, z, s) => { k.add(box(0.12, 1.5, 1.2, 0.03), cream, x, 2.15, z).add(cyl(0.6, 0.6, 0.12, 28), cream, x, 2.88, z, { r: [0, 0, Math.PI / 2] }); w.add(box(0.14, 1.4, 1, 0.02), '#d98228', x + s * 0.02, 2.15, z).add(cyl(0.5, 0.5, 0.14, 28), '#d98228', x + s * 0.02, 2.85, z, { r: [0, 0, Math.PI / 2] }); for (const o of [-0.17, 0.17]) k.add(box(0.05, 1.9, 0.045, 0.01), cream, x + s * 0.08, 2.35, z + o); for (const y of [1.8, 2.3, 2.85]) k.add(box(0.05, 0.045, 1.02, 0.01), cream, x + s * 0.08, y, z); k.add(box(0.36, 0.1, 1.35, 0.04), '#ffffff', x + s * 0.12, 1.4, z); };
    for (const z of [-2.35, 2.35]) { pane(1.68, z, -1); pane(5.12, z, 1); } pane(5.12, 0, 1);
    k.add(box(0.14, 2.3, 1.7, 0.03), cream, 1.66, 1.85, 0); for (const z of [-0.38, 0.38]) { k.add(box(0.14, 2.05, 0.7, 0.03), '#24584a', 1.62, 1.75, z).add(ball(0.05, 10), B, 1.53, 1.7, z * 0.3); w.add(box(0.15, 0.8, 0.46, 0.02), '#d98228', 1.61, 2.2, z); k.add(torus(0.17, 0.06, 8, 22), '#22724a', 1.52, 2.2, z, { r: [0, Math.PI / 2, 0] }); }
    // canopy with turned posts, brackets and lace
    k.add(box(2.35, 0.09, 7.6, 0.03), '#24584a', 0.75, 3.52, 0, { r: [0, 0, 0.12] }).add(box(2.4, 0.2, 7.7, 0.09), '#ffffff', 0.75, 3.66, 0, { r: [0, 0, 0.12] });
    for (const z of [-3.4, -1.15, 1.15, 3.4]) { k.add(cyl(0.055, 0.075, 2.6, 14), '#24584a', -0.2, 2.05, z).add(cyl(0.12, 0.14, 0.2, 14), B, -0.2, 0.83, z).add(ball(0.09, 12), B, -0.2, 2.7, z); for (const s of [-1, 1]) k.add(new THREE.TorusGeometry(0.42, 0.028, 8, 16, Math.PI / 2), '#24584a', -0.2, 2.9, z + s * 0.42, { r: [0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0] }); }
    for (let i = 0; i < 38; i++) { const z = -3.75 + i * 0.2; k.add(cyl(0.09, 0.09, 0.05, 12), cream, -0.42, 3.3, z, { r: [0, 0, Math.PI / 2] }).add(ball(0.03, 6), B, -0.42, 3.18, z); }
    // clock tower
    k.add(box(1.7, 3, 1.7, 0.06), wall, 3.7, 5.6, 0).add(box(1.95, 0.18, 1.95, 0.05), cream, 3.7, 5.35, 0).add(box(1.95, 0.18, 1.95, 0.05), cream, 3.7, 7.1, 0).add(new THREE.ConeGeometry(1.6, 1.9, 4), '#6d3a44', 3.7, 8.1, 0, { r: [0, Math.PI / 4, 0] }).add(new THREE.ConeGeometry(1.35, 1.55, 4), '#ffffff', 3.7, 8.42, 0, { r: [0, Math.PI / 4, 0] }).add(cyl(0.04, 0.04, 0.9, 8), B, 3.7, 9.4, 0).add(ball(0.11), B, 3.7, 9.3, 0).add(box(0.05, 0.24, 0.6, 0.02), B, 3.7, 9.75, 0);
    for (const [x, z, r] of [[-0.87, 0, -Math.PI / 2], [0.87, 0, Math.PI / 2], [0, 0.87, 0], [0, -0.87, Math.PI]]) { const o = new THREE.Object3D(); o.position.set(3.7 + x, 6.25, z); o.rotation.y = r; o.updateMatrix(); const p = (geo, c, a, b, d, rz = 0, kit = k) => { const q = new THREE.Vector3(a, b, d).applyMatrix4(o.matrix), m = geo.clone(); m.rotateZ(rz); m.rotateY(r); kit.add(m, c, q.x, q.y, q.z); };
      p(new THREE.TorusGeometry(0.6, 0.06, 10, 36), B, 0, 0, 0.02); p(new THREE.CircleGeometry(0.58, 32), '#a08a5a', 0, 0, 0.03, 0, w); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p(box(0.035, i % 3 ? 0.07 : 0.13, 0.02, 0.005), '#2d294d', Math.sin(a) * 0.48, Math.cos(a) * 0.48, 0.05, -a); } p(box(0.05, 0.4, 0.02, 0.01), '#2d294d', 0, 0.17, 0.06); p(box(0.05, 0.3, 0.02, 0.01), '#2d294d', 0.13, 0.02, 0.07, -1.4); }
    // life on the platform
    bench(k, 1.25, 0.72, -1.75, -Math.PI / 2); bench(k, 1.25, 0.72, 4.7, -Math.PI / 2);
    for (const [x, y, z, a, b, d, c] of [[0.9, 0.98, -4.6, 0.55, 0.5, 0.9, '#7a4532'], [0.9, 1.4, -4.6, 0.45, 0.34, 0.7, '#3f7de0'], [0.85, 0.93, -5.5, 0.45, 0.4, 0.5, '#2fa36b'], [0.95, 1.7, -4.55, 0.3, 0.24, 0.4, '#ffb52e']]) k.add(box(a, b, d, 0.05), c, x, y, z).add(box(a * 1.03, 0.045, d * 1.03, 0.01), B, x, y + b * 0.12, z).add(torus(0.07, 0.016, 6, 14), B, x, y + b / 2 + 0.03, z);
    for (const z of [5.7, 6.05]) k.add(cyl(0.14, 0.17, 0.45, 18), '#c9cede', 0.95, 0.97, z, { pbr: [0.35, 0.7, 0] }).add(cyl(0.08, 0.13, 0.12, 18), '#c9cede', 0.95, 1.25, z, { pbr: [0.35, 0.7, 0] }).add(cyl(0.1, 0.1, 0.05, 18), '#c9cede', 0.95, 1.33, z, { pbr: [0.35, 0.7, 0] });
    const s = sign('Jingle Village', 3); s.position.set(-0.47, 4.02, 0); s.rotation.y = -Math.PI / 2; g.add(s);
    k.add(box(0.7, 1.6, 0.7, 0.04), '#a8604f', 4.6, 5, 2.3).add(box(0.85, 0.16, 0.85, 0.04), '#7d4438', 4.6, 5.8, 2.3).add(ball(0.42), '#ffffff', 4.6, 5.87, 2.3, { s: [1, 0.4, 1] });
  }
  g.add(k.mesh(), w.mesh(glowMat));
  g.position.copy(f.pos).addScaledVector(f.side, 3.1); g.rotation.y = f.angle; g.position.y -= 0.1;
  return g;
}

/** Trestles, lights, the lookout and the golden stars of the mountain line. */
function mountainFun(scene) {
  const M = segs.M, k = new Kit(), w = new Kit(), Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), e = new THREE.Euler();
  const beam = (a, b, r, c) => { const d = b.clone().sub(a), l = d.length(); e.setFromQuaternion(q.setFromUnitVectors(Y, d.divideScalar(l))); k.add(cyl(r, r, l, 8), c, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, { r: [e.x, e.y, e.z], pbr: [0.8, 0, 0.1] }); };
  for (let s = 6; s < M.length - 4; s += 4.5) {
    if (s > M.loop[0] - 1 && s < M.loop[1] + 1) continue;
    const f = M.frame(s), g = ground(f.pos.x, f.pos.z), h = f.pos.y - g; if (h < 1.3) continue;
    const flat = new THREE.Vector3(Math.cos(f.angle), 0, -Math.sin(f.angle)), at = (o, y) => f.pos.clone().addScaledVector(flat, o * (0.85 + (f.pos.y - y) * 0.13)).setY(y), top = f.pos.y - 0.45;
    for (const o of [-1, 1]) { const foot = at(o, g); beam(at(o, top), foot.setY(ground(foot.x, foot.z) - 0.3), 0.13, '#8a5636'); k.add(ball(0.4, 8), '#ffffff', foot.x, foot.y + 0.3, foot.z, { s: [1.2, 0.5, 1.2] }); }
    beam(at(-1.35, top), at(1.35, top), 0.13, '#a5683f'); for (let y = top - 3.2, n = 0; y > g + 1; y -= 3.2, n++) { beam(at(-1, y), at(1, y), 0.09, '#a5683f'); beam(at(n % 2 ? -1 : 1, y), at(n % 2 ? 1 : -1, y + 3.2), 0.07, '#a5683f'); }
  }
  for (let s = 2, i = 0; s < M.length; s += 1.7, i++) { const f = M.frame(s), o = i % 2 ? 1.12 : -1.12; w.add(ball(0.1, 6), FAIRY[i % 5], f.pos.x + f.side.x * o + f.up.x * 0.12, f.pos.y + f.side.y * o + f.up.y * 0.12, f.pos.z + f.side.z * o + f.up.z * 0.12); }
  // striped towers hold the loop
  const c = M.frame(M.loop[0]).pos; for (const d of [-1, 1]) for (const z of [1.9, -6.7]) { const x = c.x + d * 11, Z = c.z + z, g = ground(x, Z), n = Math.round((c.y + 13 - g) / 0.7); for (let i = 0; i < n; i++) k.add(cyl(0.24, 0.24, 0.7, 14), i % 2 ? '#ffffff' : '#e02f48', x, g + 0.35 + i * 0.7, Z, { pbr: [0.2, 0, 0.1] }); w.add(ball(0.42, 14), '#ffd34d', x, g + n * 0.7 + 0.3, Z); if (z > 0) beam(new THREE.Vector3(x, c.y + 11, Z), new THREE.Vector3(x, c.y + 11, c.z - 6.7), 0.12, '#ffe3a3'); }
  // the summit lookout
  const s0 = M.nearest(84, -86), f = M.frame(s0), pos = f.pos.clone().add(new THREE.Vector3(Math.cos(f.angle), 0, -Math.sin(f.angle)).multiplyScalar(3.1)), o = new THREE.Group(), p = new Kit(), pw = new Kit(); o.position.copy(pos); o.rotation.y = f.angle;
  for (let i = 0; i < 9; i++) p.add(box(0.27, 0.14, 7, 0.03), i % 2 ? '#a5683f' : '#b87a4d', -1.1 + i * 0.28, 0.6, 0); p.add(box(1.5, 0.12, 6, 0.06), '#ffffff', 0.35, 0.68, 0);
  for (const x of [-0.9, 1]) for (const z of [-3, 3]) { const wp = new THREE.Vector3(x, 0, z).applyAxisAngle(Y, f.angle).add(pos), d = Math.max(0.6, pos.y + 0.6 - ground(wp.x, wp.z) + 0.4); p.add(cyl(0.12, 0.14, d, 10), '#8a5636', x, 0.6 - d / 2, z); }
  for (const z of [-3.2, -1.6, 0, 1.6, 3.2]) p.add(cyl(0.05, 0.05, 1, 8), '#6b4029', 1.2, 1.15, z); p.add(cyl(0.05, 0.05, 6.4, 8), '#6b4029', 1.2, 1.65, 0, { r: [Math.PI / 2, 0, 0] });
  p.add(cyl(0.06, 0.06, 4.6, 10), '#ffe3a3', 1, 2.9, -3.1).add(ball(0.14), '#ffe3a3', 1, 5.25, -3.1); for (let i = 0; i < 5; i++) p.add(box(0.05, 0.16, 1.5 - i * 0.28, 0.02), i % 2 ? '#ffffff' : '#e02f48', 1, 4.9 - i * 0.17, -2.3 - i * 0.14); lampPost(p, pw, o, 0.95, 0.66, 3); o.add(p.mesh(), pw.mesh(glowMat));
  scene.add(k.mesh(), w.mesh(glowMat), o);
  // twelve stars to catch
  const shape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 0.42 : 0.95; shape[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
  const sg = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }); sg.translate(0, 0, -0.11);
  const sm = new THREE.MeshStandardMaterial({ color: '#ffd34e', emissive: '#ffb020', emissiveIntensity: 0.9, roughness: 0.25, metalness: 0.4 }), stars = [0.07, 0.14, 0.21, 0.36, 0.4, 0.44].map(x => x * M.length).concat([0.25, 0.5, 0.75].map(x => M.loop[0] + (M.loop[1] - M.loop[0]) * x), [0.75, 0.86, 0.95].map(x => x * M.length)).sort((a, b) => a - b).map(s => { const f = M.frame(s), m = new THREE.Mesh(sg, sm), l = glow('#ffd34d', 3.4, 0.4); m.position.copy(f.pos).addScaledVector(f.up, 4.7); m.add(l); scene.add(m); return { s, mesh: m }; });
  return { seg: M, stars, star: new THREE.Mesh(sg, sm), stop: { seg: M, s: s0, pos: pos.clone().setY(pos.y + 0.72), angle: f.angle - Math.PI / 2 } };
}

/** Everything that makes the place lived in. */
function dressing(scene) {
  const k = new Kit(), w = new Kit(), g = new THREE.Group(), gy = (x, z) => ground(x, z);
  // cobbled square with candy-cane posts and garlands round the tree
  for (let r = 6.6; r < 9.8; r += 0.62) for (let i = 0, n = Math.round(r * 9.6); i < n; i++) { const a = i / n * 6.283 + r; if (rand() > 0.24) k.add(box(0.5, 0.12, 0.46, 0.05), ['#a29abd', '#8f87ad', '#b8b0cc'][Math.floor(rand(3))], TREE.x + Math.cos(a) * r, gy(TREE.x + Math.cos(a) * r, TREE.z + Math.sin(a) * r) + 0.02, TREE.z + Math.sin(a) * r, { r: [0, -a, 0], pbr: [0.85, 0, 0.05] }); }
  const N = 14; for (let i = 0; i < N; i++) {
    const a = i / N * 6.283 + 0.22, x = TREE.x + Math.cos(a) * 10.3, z = TREE.z + Math.sin(a) * 10.3, y = gy(x, z), open = i === 5 || i === 4; if (z > 34 || open) continue;
    for (let j = 0; j < 10; j++) k.add(cyl(0.09, 0.09, 0.16, 14), j % 2 ? '#ffffff' : '#e02f48', x, y + 0.08 + j * 0.16, z, { pbr: [0.18, 0, 0.1] });
    for (let j = 0; j <= 6; j++) { const t = Math.PI * j / 6; k.add(ball(0.095, 12), j % 2 ? '#ffffff' : '#e02f48', x - Math.sin(a) * (0.24 - Math.cos(t) * 0.24), y + 1.62 + Math.sin(t) * 0.24, z + Math.cos(a) * (0.24 - Math.cos(t) * 0.24), { pbr: [0.18, 0, 0.1] }); }
    k.add(ball(0.3, 12), '#ffffff', x, y, z, { s: [1.3, 0.5, 1.3] });
    const b = (i + 1) / N * 6.283 + 0.22; if (i + 1 === 4 || i + 1 === 5 || TREE.z + Math.sin(b) * 10.3 > 34) continue;
    for (let j = 0; j <= 16; j++) { const t = j / 16, q = a + (b - a) * t, X = TREE.x + Math.cos(q) * 10.3, Z = TREE.z + Math.sin(q) * 10.3, Y = gy(X, Z) + 1.35 - Math.sin(t * Math.PI) * 0.55; k.add(ball(0.09, 8), j % 2 ? '#1f7356' : '#2c8061', X, Y, Z); if (j % 3 === 1) w.add(ball(0.055, 8), FAIRY[j % 5], X, Y - 0.1, Z); }
  }
  // market stalls
  [[13.6, 24.5, -1.4, '#e02f48', 0], [11.6, 16.2, -0.85, '#2fa36b', 1], [-1.5, 13, 0.05, '#3f7de0', 2]].forEach(([x, z, r, col, kind]) => {
    const s = new THREE.Group(), q = new Kit(), l = new Kit(); s.position.set(x, gy(x, z), z); s.rotation.y = r;
    for (let i = 0; i < 9; i++) q.add(box(0.3, 0.95, 0.08, 0.02), i % 2 ? '#a5683f' : '#b87a4d', -1.2 + i * 0.3, 0.5, 0.7); q.add(box(2.9, 0.1, 1.5, 0.03), '#8a5636', 0, 1, 0.1);
    for (const a of [-1.3, 1.3]) for (const b of [-0.6, 0.75]) q.add(cyl(0.05, 0.05, 2.6, 10), '#6b4029', a, 1.3, b);
    for (let i = 0; i < 10; i++) { const c = i % 2 ? '#fff6e3' : col; q.add(box(0.3, 0.05, 1.9, 0.02), c, -1.35 + i * 0.3, 2.65, 0.1, { r: [0.22, 0, 0], pbr: [0.9, 0, 0.15] }).add(cyl(0.15, 0.15, 0.04, 14), c, -1.35 + i * 0.3, 2.4, 1.05, { r: [Math.PI / 2, 0, 0], pbr: [0.9, 0, 0.15] }); }
    q.add(box(3, 0.14, 1.5, 0.07), '#ffffff', 0, 2.8, -0.1, { r: [0.22, 0, 0] });
    if (kind === 0) for (let i = 0; i < 14; i++) { const a = -1.15 + (i % 7) * 0.38, b = i < 7 ? 0.45 : 0; q.add(cyl(0.12, 0.1, 0.1, 16), '#c17a43', a, 1.1, b).add(ball(0.12, 14), ['#ff9ac0', '#fff6e3', '#8a5231'][i % 3], a, 1.18, b, { s: [1, 0.6, 1] }).add(ball(0.03, 8), '#e02f48', a, 1.27, b); }
    if (kind === 1) for (let i = 0; i < 9; i++) q.add(ball(0.15, 18), ['#e02f48', '#ffd34e', '#3f7de0', '#d9e2f5'][i % 4], -1.1 + (i % 5) * 0.52, 1.2, i < 5 ? 0.45 : 0, { pbr: [0.12, 0.6, 0.1] });
    if (kind === 2) for (let i = 0; i < 5; i++) q.add(ball(0.17, 16), '#a8683f', -1 + i * 0.5, 1.2, 0.35, { pbr: [0.95, 0, 0.3] }).add(ball(0.13, 16), '#a8683f', -1 + i * 0.5, 1.45, 0.37, { pbr: [0.95, 0, 0.3] }).add(ball(0.05, 8), '#8a5231', -1.09 + i * 0.5, 1.56, 0.37).add(ball(0.05, 8), '#8a5231', -0.91 + i * 0.5, 1.56, 0.37).add(ball(0.05, 8), '#f1d5b2', -1 + i * 0.5, 1.42, 0.49);
    for (let i = 0; i <= 10; i++) l.add(ball(0.05, 8), FAIRY[i % 5], -1.4 + i * 0.28, 2.3 - (i % 2) * 0.05, 1.08); l.add(ball(0.08, 12), '#ffb95a', 0, 2.2, 0.2);
    s.add(q.mesh(), l.mesh(glowMat)); g.add(s);
  });
  for (const [x, z, r] of [[-8.7, 17, 0.9], [8.6, 31.4, -2.1], [9.5, 19.6, -1.1]]) bench(k, x, gy(x, z), z, r);
  for (const [x, z] of [[-11.2, 14.8], [10.4, 12], [16, 31], [51, 1], [38, 14]]) lampPost(k, w, g, x, gy(x, z), z);
  // fishing hut, sleds and a log pile by the pond
  { const x = 58.4, z = 1.8, y = gy(x, z); k.add(box(2.2, 2, 2, 0.05), '#a5683f', x, y + 0.9, z); for (let i = 0; i < 6; i++) k.add(cyl(0.13, 0.13, 2.4, 10), i % 2 ? '#8a5636' : '#9c6442', x, y + 0.3 + i * 0.29, z + 1.02, { r: [0, 0, Math.PI / 2] }); k.add(prism(2.6, 1.1, 2.5), '#6d3a44', x, y + 1.85, z).add(snowRoof(2.7, 1.15, 2.7, 0.25), '#ffffff', x, y + 1.92, z); w.add(box(0.7, 0.6, 0.1, 0.02), '#d98228', x + 0.4, y + 1.15, z + 1.13); }
  const pile = (x, z, r) => { const y = gy(x, z); for (let a = 0; a < 4; a++) for (let b = 0; b < 4 - a; b++) { const o = (b - (3 - a) / 2) * 0.36; k.add(cyl(0.17, 0.17, 1.3, 14), '#7a4a30', x + Math.cos(r) * o, y + 0.17 + a * 0.31, z - Math.sin(r) * o, { r: [Math.PI / 2, 0, -r] }); } k.add(ball(0.5, 14), '#ffffff', x, y + 1.25, z, { s: [0.8, 0.25, 1.2] }); };
  pile(-28.5, 20, 0.5); pile(24, 9.5, 0); pile(-62, -8, 0.8); pile(40, -13, 0.4); pile(-39, 1, 0.2);
  scene.add(k.mesh(), w.mesh(glowMat), g);
  // telegraph poles and wires along the line
  const poles = [], wire = [];
  for (const s of Object.values(segs)) { if (!/^[ABCD]/.test(s.name)) continue; let last = null; for (let d = 11; d < s.length - 11; d += 13) { const f = s.frame(d), p = f.pos.clone().addScaledVector(f.side, -4.1); if (nearTrack(p.x, p.z).dist < 3.6 || Math.hypot(p.x - PEAK.x, p.z - PEAK.z) < PEAK.r + 4) { last = null; continue; } p.y = gy(p.x, p.z) - 0.1; poles.push([p, f.angle]); if (last) for (const o of [-0.62, 0, 0.62]) { const a = last[0].clone().addScaledVector(last[1], o).setY(last[0].y + 5.2), b = p.clone().addScaledVector(f.side, o).setY(p.y + 5.2); for (let i = 0; i < 10; i++) for (const t of [i / 10, (i + 1) / 10]) { const q = a.clone().lerp(b, t); wire.push(q.x, q.y - Math.sin(t * Math.PI) * 0.5, q.z); } } last = [p, f.side]; } }
  const pk = new Kit().add(cyl(0.08, 0.12, 5.4, 10), '#6b4029', 0, 2.6).add(box(1.6, 0.11, 0.11, 0.02), '#6b4029', 0, 4.95).add(box(1.5, 0.06, 0.16, 0.03), '#ffffff', 0, 5.03).add(ball(0.13, 10), '#ffffff', 0, 5.3, 0, { s: [1, 0.6, 1] }).add(ball(0.4, 12), '#ffffff', 0, 0, 0, { s: [1.3, 0.5, 1.3] }); for (const x of [-0.62, 0, 0.62]) pk.add(cyl(0.045, 0.06, 0.16, 10), '#9fe0ef', x, 5.13, 0, { pbr: [0.1, 0, 0.4] });
  const pm = new THREE.InstancedMesh(pk.geometry(), solidMat, poles.length), o = new THREE.Object3D(); poles.forEach(([p, a], i) => { o.position.copy(p); o.rotation.set(0, a, 0); o.scale.setScalar(1); o.updateMatrix(); pm.setMatrixAt(i, o.matrix); }); pm.castShadow = true; pm.receiveShadow = true;
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wire, 3)); scene.add(pm, new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: '#3b3560', transparent: true, opacity: 0.55 })));
  // boulders, bushes and stumps scattered through the snow
  const rock = new THREE.IcosahedronGeometry(1, 3), rp = rock.attributes.position; for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i), q = 1 + 0.16 * Math.sin(x * 3.1 + y * 2) + 0.12 * Math.sin(z * 4.3 - x * 2) + 0.06 * Math.sin(y * 9 + z * 7); rp.setXYZ(i, x * q, y * q * 0.75, z * q); } rock.computeVertexNormals();
  const cap = rock.clone(), cp = cap.attributes.position; for (let i = 0; i < cp.count; i++) { const y = cp.getY(i); if (y < 0.18) cp.setY(i, Math.min(y, 0.1)); else cp.setY(i, y * 1.1 + 0.05); const s = y < 0.18 ? 0.85 : 1.03; cp.setX(i, cp.getX(i) * s); cp.setZ(i, cp.getZ(i) * s); } cap.computeVertexNormals();
  const bush = new Kit(); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.25 + (i % 3) * 0.16; bush.add(ball(0.32, 7), i % 2 ? '#1f7356' : '#2c8061', Math.cos(a) * r, 0.25 + (i % 4) * 0.1, Math.sin(a) * r, { pbr: [0.9, 0, 0.2] }).add(ball(0.24, 7), '#ffffff', Math.cos(a) * r, 0.42 + (i % 4) * 0.1, Math.sin(a) * r, { s: [1, 0.55, 1] }); for (let j = 0; j < 3; j++) bush.add(ball(0.035, 4), '#ff4058', Math.cos(a + j) * (r + 0.24), 0.3 + j * 0.09, Math.sin(a + j) * (r + 0.24)); }
  const stump = new Kit().add(cyl(0.36, 0.46, 0.6, 16), '#6b4029', 0, 0.25).add(cyl(0.33, 0.33, 0.03, 20), '#d9a873', 0, 0.56).add(torus(0.2, 0.012, 6, 20), '#a5683f', 0, 0.575, 0, { r: [Math.PI / 2, 0, 0] }).add(ball(0.26, 12), '#ffffff', 0.08, 0.57, 0.05, { s: [1, 0.35, 0.9] }).add(cyl(0.05, 0.06, 0.16, 8), '#fff0d8', 0.42, 0.2, 0.2).add(ball(0.11, 12), '#e02f48', 0.42, 0.3, 0.2, { s: [1, 0.6, 1] });
  const kinds = [[new Kit().add(rock, '#7d77a3', 0, 0, 0, { pbr: [0.95, 0, 0.05] }).add(cap, '#ffffff', 0, 0, 0).geometry(), 90, 0.35, 1.3], [bush.geometry(), 80, 0.8, 1.5], [stump.geometry(), 45, 0.8, 1.3]];
  for (const [geo, n, lo, hi] of kinds) { const m = new THREE.InstancedMesh(geo, solidMat, n); let i = 0; for (let tries = 0; i < n && tries < 4000; tries++) { const x = rand(-100, 100), z = rand(-66, 66); if (nearTrack(x, z).dist < 5.4 || Math.hypot(x - PEAK.x, z - PEAK.z) < PEAK.r + 1 || pads.some(p => Math.hypot(x - p.x, z - p.z) < p.r + 1.5)) continue; const s = rand(lo, hi); o.position.set(x, gy(x, z) - 0.08, z); o.rotation.set(0, rand(6.3), 0); o.scale.set(s, s * rand(0.8, 1.2), s); o.updateMatrix(); m.setMatrixAt(i++, o.matrix); } m.count = i; m.castShadow = m.receiveShadow = true; scene.add(m); }
}

export function buildWorld(root, scene, tappable) {
  const heavens = sky(root);
  land(scene);
  const tunnel = mountain(scene);
  // Platforms: one friend each, plus the village station
  const S = segs, defs = [['fox', S.B0, 0.5], ['penguin', S.B1b, S.B1b.nearest(76, 10) / S.B1b.length], ['bear', S.C, 0.13], ['owl', S.D0, 0.5], ['reindeer', S.D1, S.D1.nearest(-69, -30) / S.D1.length]];
  const stops = defs.map(([name, seg, k]) => {
    const s = seg.length * k, f = seg.frame(s), p = platform(f, 7, false); scene.add(p);
    return { name, seg, s, pos: f.pos.clone().addScaledVector(f.side, 3).setY(f.pos.y + 0.75), angle: f.angle - Math.PI / 2 };
  });
  const vs = S.A.nearest(0, 42), station = { seg: S.A, s: vs, pos: S.A.frame(vs).pos }; scene.add(platform(S.A.frame(vs), 14, true));

  { // The reindeer station, where Fjell comes down from the stars
    const k = new Kit(), w = new Kit(), z = 85.5, x = 57; k.add(box(34, 0.7, 5.4, 0.08), '#8c84a8', x, 0.35, z, { pbr: [0.95, 0, 0] }).add(box(34, 0.1, 5.4, 0.04), '#b07a4d', x, 0.72, z).add(box(33, 0.1, 1.9, 0.05), '#ffffff', x, 0.8, z); for (const s of [-1, 1]) k.add(box(34, 0.1, 0.22, 0.03), '#ffe9b0', x, 0.76, z + s * 2.62);
    for (let i = 0; i < 6; i++) { const q = x - 14 + i * 5.6; for (let j = 0; j < 7; j++) k.add(cyl(0.12, 0.12, 0.42, 12), j % 2 ? '#ffffff' : '#e02f48', q, 1 + j * 0.42, z); k.add(torus(0.4, 0.1, 10, 22), '#e02f48', q + 0.4, 3.9, z); w.add(ball(0.26, 16), '#ffd98a', q + 0.8, 3.75, z); }
    for (let i = 0; i < 5; i++) for (let j = 0; j <= 12; j++) { const t = j / 12; w.add(ball(0.09, 8), FAIRY[j % 5], x - 14 + (i + t) * 5.6, 4.15 - Math.sin(t * Math.PI) * 0.7, z); }
    for (const [q, r] of [[x - 5, 0.5], [x - 2.6, -0.6], [x + 8, 2.8]]) { const d = ANIMALS.reindeer(false); d.position.set(q, 0.8, z); d.rotation.y = r; scene.add(d); } scene.add(k.mesh(), w.mesh(glowMat)); const b = sign('Reindeer Station', 4.4), c = sign('Reindeer Station', 4.4); b.position.set(x, 4.9, z + 0.08); c.position.set(x, 4.9, z - 0.08); c.rotation.y = Math.PI; scene.add(b, c);
  }
  const trees = forest(scene, stops.map(s => s.pos)); tappable.push(trees);
  dressing(scene); const wild = mountainFun(scene);
  const smokers = [];
  for (const [x, z, r, c] of houses) {
    const h = house(c); h.position.set(x, ground(x, z), z); h.rotation.y = r; scene.add(h); tappable.push(h);
    smokers.push(new THREE.Vector3(1.3, 6.3, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), r).add(h.position));
  }
  for (const [x, z, r] of [[-19, 32.5, 0.5], [12, 33, -0.4], [59, 18, 0.8], [-36, -14, 1.2], [-45, 41, 2.6], [36, -10, 1]]) {
    const m = snowman(); m.position.set(x, ground(x, z), z); m.rotation.y = r; scene.add(m); tappable.push(m);
  }
  const tree = bigTree(scene); tappable.push(tree.group);
  const skaters = [0, 1, 2].map(() => { const p = ANIMALS.penguin(false); p.scale.setScalar(0.62); scene.add(p); p.userData.tap = 'skater'; tappable.push(p); return p; });
  const yeti = makeYeti(); yeti.position.set(PEAK.x - 1, 11.5, PEAK.z + 7.5); yeti.visible = false; scene.add(yeti);

  return {
    tunnel, stops, wild, station, tree, smokers, yeti, darks: tunnel.darks, yetiT: 0, lit: 0, finale: false,
    heavens,
    update(t, dt, cam) {
      skaters.forEach((p, i) => { const a = t * 0.5 + i * 2.1, r = 4 + i * 1.3; p.position.set(POND.x + Math.cos(a) * r, 0.12 + (p.userData.hop ?? 0), POND.z + Math.sin(a) * r); p.rotation.set(0, -a, Math.sin(t * 3 + i) * 0.16); });
      tree.tiers.forEach((q, i) => {
        const on = i < this.lit, tw = this.finale ? 0.75 + 0.45 * Math.sin(t * 7 + i * 1.6) : 0.95 + 0.15 * Math.sin(t * 3 + i);
        q.mat.color.setScalar(on ? tw * 2.6 : 0.3); q.glow.material.opacity = on ? 0.09 * tw : 0;
      });
      const s = this.finale ? 1 : 0; tree.star.material.emissiveIntensity += (s * 1.6 - tree.star.material.emissiveIntensity) * dt * 3;
      tree.starGlow.material.opacity = tree.star.material.emissiveIntensity * (0.26 + 0.06 * Math.sin(t * 4)); tree.star.rotation.y = this.finale ? t * 0.9 : 0;
      tree.light.intensity = 40 + this.lit * 9 + s * 45;
      if (this.yetiT > 0) { this.yetiT -= dt; const k = smooth(0, 0.6, this.yetiT) * smooth(7, 6.4, this.yetiT); yeti.visible = k > 0.01; yeti.scale.setScalar(3 * Math.max(k, 0.01)); }
    },
  };
}

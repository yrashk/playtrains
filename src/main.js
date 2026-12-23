import * as THREE from 'three';
import { nearFadeOn, glowTexture, ball, rand, glow, Kit, box, cyl, smooth } from './kit.js';
import { segs, switches, Path, buildTrack } from './track.js';
import { buildWorld, ground, POND, SUN, skyMat } from './world.js';
import { Train, PAINTS, LEN } from './train.js';
import { ANIMALS, animate } from './animals.js';
import * as audio from './audio.js';
import { sfx } from './audio.js';
import { nameTime, forget, loadVoices, say, hasLine, setName, whenReady } from './voice.js';
import { voiceCommands, findCommand } from './commands.js';
import { handCamera } from './hand-camera.js';
import { HandSignals } from './hand-pose.js';
import { findName, findAnswer, transcribe, prepareEar, closeEar, listen } from './name.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { makeSanta, animateSanta, makeSleigh, makeGift, makeBell } from './santa.js';
import { Flight } from './flight.js';
import { headCamera } from './head-camera.js';

const $ = s => document.querySelector(s), V = (x, y, z) => new THREE.Vector3(x, y, z);
const NAMES = ['fox', 'penguin', 'bear', 'owl', 'reindeer'], SPEEDS = { '-1': -3, 0: 0, 1: 4, 2: 7.5, 3: 11 }, LABEL = { '-1': 'Backwards', 0: 'Stop', 1: 'Slow', 2: 'Medium', 3: 'Fast' };
const save = { riders: [], done: false, name: '', asked: false, paint: PAINTS[0], ...(() => { try { return JSON.parse(localStorage.jingle ?? '{}'); } catch { return {}; } })() };
const store = () => { try { localStorage.jingle = JSON.stringify(save); } catch {} };

// --- Scene -----------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ canvas: $('#view'), antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; let shadowTick = 0;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#b99ac6', 60, 300);
const camera = new THREE.PerspectiveCamera(50, 1, 0.3, 700);
scene.add(new THREE.HemisphereLight('#a3b8ff', '#c9b4dc', 1.25));
const sun = new THREE.DirectionalLight('#ffd9a8', 2.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05;
Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 160 }); scene.add(sun, sun.target);

// Reflections of the evening sky on brass, paint and ice
{
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 20), skyMat));
  const l = new THREE.Mesh(ball(16), new THREE.MeshBasicMaterial({ color: new THREE.Color(14, 9, 5) })); l.position.copy(SUN).multiplyScalar(80); s.add(l);
  const g = new THREE.Mesh(new THREE.CircleGeometry(90, 32), new THREE.MeshBasicMaterial({ color: '#b9b2dd' })); g.rotation.x = -Math.PI / 2; g.position.y = -12; s.add(g);
  const p = new THREE.PMREMGenerator(renderer); scene.environment = p.fromScene(s, 0.02).texture; scene.environmentIntensity = 0.55; p.dispose();
}

const tappable = [];
buildTrack(scene, tappable); switches.forEach(s => (s.post.userData.tap = 'switch', s.post.userData.sw = s));
const world = buildWorld(scene, tappable);
const path = new Path(segs.A, world.station.s + 5), train = new Train(scene, path, save.paint);
tappable.push(train.loco.group);

// --- Particles -------------------------------------------------------------
class Sparks {
  constructor(n, size) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3).fill(-999); this.c = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.k = new Float32Array(n * 3); this.life = new Float32Array(n); this.max = new Float32Array(n).fill(1); this.g = new Float32Array(n);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.c, 3));
    this.m = new THREE.Points(g, new THREE.PointsMaterial({ size, map: glowTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); this.m.frustumCulled = false; this.m.raycast = () => {}; scene.add(this.m);
  }
  burst(at, count, colors, speed, life, gravity) {
    const c = new THREE.Color();
    for (let j = 0; j < count; j++) {
      const i = this.i = (this.i + 1) % this.n, y = Math.random() * 2 - 1, a = Math.random() * 6.283, r = Math.sqrt(1 - y * y), s = speed * (0.7 + Math.random() * 0.4);
      this.p.set([at.x, at.y, at.z], i * 3); this.v.set([Math.cos(a) * r * s, y * s, Math.sin(a) * r * s], i * 3); c.set(colors[j % colors.length]); this.k.set([c.r, c.g, c.b], i * 3);
      this.max[i] = this.life[i] = life * (0.7 + Math.random() * 0.5); this.g[i] = gravity;
    }
  }
  update(dt) {
    const d = Math.exp(-dt * 1.3);
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) continue; this.life[i] -= dt; this.v[i * 3 + 1] -= this.g[i] * dt; const f = Math.max(0, this.life[i] / this.max[i]);
      for (let k = 0; k < 3; k++) { const q = i * 3 + k; this.v[q] *= d; this.p[q] += this.v[q] * dt; this.c[q] = this.k[q] * f * 1.4; }
    }
    this.m.geometry.attributes.position.needsUpdate = this.m.geometry.attributes.color.needsUpdate = true;
  }
}
const sparks = new Sparks(900, 0.8), rockets = new Sparks(2600, 3.4);
const PARTY = ['#ff5470', '#ffd34d', '#5fe08a', '#5cb8ff', '#ff9df0', '#ffffff'];

// Soft smoke: round billboards lit from the sunset side
const PUFFS = 160, pg = new THREE.BufferGeometry(), pp = new Float32Array(PUFFS * 3).fill(-999), pd = new Float32Array(PUFFS * 3);
pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('d', new THREE.BufferAttribute(pd, 3));
const puffMesh = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 800 } },
  vertexShader: 'attribute vec3 d; varying vec3 v; uniform float h; void main(){ v=d; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=d.x*h/-p.z; }',
  fragmentShader: `varying vec3 v; float n(vec2 p){ return sin(p.x+sin(p.y*1.7))*sin(p.y+sin(p.x*1.3)); }
    void main(){ vec2 q=gl_PointCoord-.5; float r=length(q)+.05*n(q*11.+v.z*20.)+.025*n(q*23.+v.z*9.); float a=smoothstep(.46,.12,r)*v.y; if(a<.01) discard;
      vec3 c=mix(vec3(.62,.56,.86),vec3(1.,.90,.84),smoothstep(-.35,.3,-q.y-q.x*.6+.12*n(q*13.+v.z*7.))); gl_FragColor=vec4(pow(c,vec3(1.8)),a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
puffMesh.frustumCulled = false; puffMesh.raycast = () => {}; scene.add(puffMesh);
const puffs = Array.from({ length: PUFFS }, () => ({ t: 9, life: 1, p: V(0, -99, 0), v: V(0, 0, 0), s: 1, k: Math.random() })); let puffI = 0;
function puff(p, v, s, life) { const q = puffs[puffI = (puffI + 1) % PUFFS]; q.p.copy(p); q.v.copy(v); q.s = s; q.life = life; q.t = 0; }
function updatePuffs(dt) {
  puffs.forEach((q, i) => { q.t += dt; q.p.addScaledVector(q.v, dt); q.v.multiplyScalar(Math.exp(-dt * 0.8)); const k = Math.min(1, q.t / q.life); pp.set([q.p.x, q.p.y, q.p.z], i * 3); pd.set([k >= 1 ? 0 : q.s * (0.9 + k * 2.6), 0.75 * smooth(0, 0.12, k) * (1 - smooth(0.35, 1, k)), q.k], i * 3); });
  pg.attributes.position.needsUpdate = pg.attributes.d.needsUpdate = true;
}

const FLAKES = 1700, fp = new Float32Array(FLAKES * 3); for (let i = 0; i < FLAKES; i++) fp.set([rand(-45, 45), rand(-20, 25), rand(-45, 45)], i * 3);
const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
const flakes = new THREE.Points(fg, new THREE.PointsMaterial({ size: 0.34, map: glowTexture(), color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false })); flakes.frustumCulled = false; scene.add(flakes);
flakes.material.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\ngl_PointSize = min(gl_PointSize, 13.);'); };
function updateSnow(t, dt) {
  const c = camera.position, w = (v, o, r) => ((v - o + r) % (2 * r) + 2 * r) % (2 * r) + o - r;
  for (let i = 0; i < FLAKES; i++) { const k = i * 3; fp[k] = w(fp[k] + Math.sin(t + i) * dt * 0.8, c.x, 45); fp[k + 1] = w(fp[k + 1] - dt * (1.6 + i % 5 * 0.3), c.y, 24); fp[k + 2] = w(fp[k + 2] + dt * 0.5, c.z, 45); }
  fg.attributes.position.needsUpdate = true;
}

// Santa's sleigh, his landing place by the tree, and a shooting star
const santa = makeSleigh(), claus = makeSanta(), gift = makeGift(), LAND = V(-12.5, ground(-12.5, 22) + 0.1, 22), SPOT = V(-8.6, ground(-8.6, 33) + 0.05, 33), GIFT = V(-6.2, ground(-6.2, 34.3) + 0.05, 34.3), FACE = 0.12;
santa.scale.setScalar(1.35); santa.visible = false; gift.visible = false; claus.position.set(0, 0.35, 0.25); santa.add(claus); scene.add(santa, gift); tappable.push(claus, gift, santa); santa.userData.tap = 'santa';
const FLIGHT = new THREE.CatmullRomCurve3([V(-95, 62, 60), V(-20, 40, -10), V(48, 36, 5), V(38, 30, -34), V(2, 21, -40), V(-12.5, 10, -14), V(-12.5, 2.2, 10), LAND]);
function santaStays() { scene.attach(claus); claus.position.copy(SPOT); claus.rotation.set(0, FACE, 0); claus.scale.setScalar(1.35); santa.visible = true; santa.position.copy(LAND); santa.rotation.set(0, 0, 0); santa.userData.halo.visible = false; }
const star = glow('#fff2c0', 14, 1); star.visible = false; star.material.fog = false; scene.add(star); let starT = 0;

// When everyone is aboard, a beam of light and a bouncing arrow mark the village
const beam = new THREE.Mesh(new THREE.CylinderGeometry(5, 2.6, 120, 32, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 } },
  vertexShader: 'varying vec2 u; varying float e; void main(){ u=uv; vec4 p=modelViewMatrix*vec4(position,1.); e=abs(dot(normalize(normalMatrix*normal),normalize(p.xyz))); gl_Position=projectionMatrix*p; }',
  fragmentShader: 'varying vec2 u; varying float e; uniform float t; void main(){ float a=clamp(1.-u.y,0.,1.)*clamp(e,0.,1.)*(.5+.1*sin(t*3.)); gl_FragColor=vec4(1.,.78,.32,a); }' }));
beam.position.set(0, 60, 25); beam.visible = false; beam.userData.noAO = true; beam.raycast = () => {}; scene.add(beam);
const pointer = new Kit().add(new THREE.ConeGeometry(1.5, 2.2, 24), '#ffcf3d', 0, 0, 0, { r: [Math.PI, 0, 0] }).add(cyl(0.6, 0.6, 1.8), '#ffcf3d', 0, 1.9).mesh(); pointer.visible = false; scene.add(pointer);
const giftArrow = pointer.clone(); giftArrow.scale.setScalar(0.4); scene.add(giftArrow);

// --- Friends ---------------------------------------------------------------
const friends = NAMES.map((name, i) => {
  const stop = world.stops.find(s => s.name === name), mesh = ANIMALS[name](); mesh.userData.tap = 'friend'; mesh.userData.name = name;
  const beacon = glow('#ffd34d', 7, 0.5); beacon.position.set(0, 1.2, 0); mesh.add(beacon);
  scene.add(mesh); mesh.position.copy(stop.pos); mesh.rotation.y = stop.angle; mesh.scale.setScalar(1.15); tappable.push(mesh);
  return { name, stop, mesh, beacon, state: 'wait', t: 0, joy: 0, phase: i * 1.3 };
});
const F = n => friends.find(f => f.name === n);
function seat(f, i) { f.state = 'ride'; f.wagon = i; train.wagons[i].seat.add(f.mesh); f.mesh.position.set(0, 0, 0); f.mesh.rotation.set(0, 0, 0); f.beacon.visible = false; audio.layers.add(f.name); }
// Snowflake waits on the summit, and shares the last wagon once rescued
const bunny = { name: 'bunny', stop: world.wild.stop, mesh: ANIMALS.bunny(), state: 'wait', t: 0, joy: 0 }; bunny.mesh.scale.setScalar(1.15); bunny.mesh.position.copy(bunny.stop.pos); bunny.mesh.rotation.y = bunny.stop.angle; bunny.beacon = glow('#ffd34d', 7, 0.5); bunny.beacon.position.y = 1.2; bunny.mesh.add(bunny.beacon); bunny.mesh.userData.tap = 'bunny'; scene.add(bunny.mesh); tappable.push(bunny.mesh);
const badge = world.wild.star; badge.scale.setScalar(0.42); badge.position.set(0, 3.02, 2.35); train.loco.body.add(badge); badge.visible = !!save.star;
function seatBunny() { bunny.state = 'ride'; train.wagons.at(-1).seat.add(bunny.mesh); bunny.mesh.scale.setScalar(0.62); bunny.mesh.position.set(0.5, 0, -0.95); bunny.mesh.rotation.set(0, 0.3, 0); bunny.beacon.visible = false; }
if (save.bunny) seatBunny();
save.riders = save.riders.filter((n, i, a) => NAMES.includes(n) && a.indexOf(n) === i); save.riders.forEach((n, i) => seat(F(n), i)); world.lit = save.riders.length;

// --- Pictures for the buttons, taken from the real 3D world ------------------
function picture(sc, cam, w, h) { renderer.setPixelRatio(1); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); renderer.render(sc, cam); return renderer.domElement.toDataURL(); }
const pics = {};
{
  const c = new THREE.PerspectiveCamera(28, 1, 0.1, 600), s = new THREE.Scene(); s.add(new THREE.HemisphereLight('#ffffff', '#d8c4ff', 2.6)); const d = new THREE.DirectionalLight('#fff', 1.6); d.position.set(2, 4, 5); s.add(d);
  c.position.set(0.7, 1.75, 4.4); c.lookAt(0, 1.38, 0); renderer.setClearAlpha(0);
  for (const n of [...NAMES, 'bunny']) { const a = ANIMALS[n](); s.add(a); pics[n] = picture(s, c, 160, 160); s.remove(a); }
  const shot = (key, from, to) => { c.fov = 50; c.position.copy(from); c.lookAt(to); sun.position.copy(to).addScaledVector(SUN, 75); sun.target.position.copy(to); sun.target.updateMatrixWorld(); pics[key] = picture(scene, c, 320, 220); };
  world.update(0, 0, c); friends.forEach(f => (f.mesh.visible = false));
  shot('B0', V(62, 9, 26), V(47, 2, 4)); shot('B2', V(76, 9, -4), V(54, 1, -19)); shot('M', V(38, 11, -46), V(28, 13, -72)); shot('B1', V(POND.x + 3, 11, POND.z + 24), V(POND.x, 0, POND.z)); shot('D0', V(-40, 11, 8), V(-46, 3, -14)); shot('D1', V(-54, 13, -4), V(-73, 3, -28));
  friends.forEach(f => (f.mesh.visible = true));
}

// --- HUD -------------------------------------------------------------------
const slots = {}; for (const n of NAMES) { const d = document.createElement('div'); d.innerHTML = `<img alt="${n}" src="${pics[n]}">`; $('#friends').append(d); slots[n] = d; }
const treeSlot = document.createElement('div'); treeSlot.innerHTML = '<svg viewBox="0 0 24 24" aria-label="Christmas tree"><path d="M12 1l5 7h-2.5l4 5.5H16l4.5 6H14v3.5h-4V19.5H3.5l4.5-6H5.5l4-5.5H7z"/></svg>'; $('#friends').append(treeSlot);
function refresh() { for (const n of NAMES) slots[n].className = save.riders.includes(n) ? 'on' : ''; treeSlot.className = save.done ? 'on' : save.riders.length === 5 ? 'go' : ''; $('#again').hidden = !save.done; }
refresh();

let lever = 0;
const leverEl = $('#lever'), marks = [...leverEl.querySelectorAll('li')];
function setLever(v) {
  if (v === 0) { roll.on = false; roll.rest = 0; }
  if (flight) v = Math.max(1, v); v = Math.max(-1, Math.min(3, v)); if (v !== lever && playing) sfx.click(); lever = v;
  leverEl.querySelector('b').style.top = 10 + (3 - v) * 20 + '%'; marks.forEach((m, i) => m.classList.toggle('sel', 3 - i === v));
  leverEl.setAttribute('aria-valuenow', v); leverEl.setAttribute('aria-valuetext', LABEL[v]);
}
const leverAt = e => { const r = leverEl.querySelector('.slot').getBoundingClientRect(); setLever(3 - Math.max(0, Math.min(4, Math.floor((e.clientY - r.top) / r.height * 5)))); };
leverEl.onpointerdown = e => { leverEl.setPointerCapture(e.pointerId); leverAt(e); }; leverEl.onpointermove = e => { if (leverEl.hasPointerCapture(e.pointerId)) leverAt(e); };

let whistling = false, whistleT = [], whistleHead = false;
function whistle(on) {
  if (on === whistling || (on && !playing)) return; whistling = on; audio.whistle(on); if (on && save.bell) sfx.golden(); $('#whistle').classList.toggle('down', on); if (!on) return;
  const t = performance.now(); whistleT = [...whistleT.filter(x => t - x < 4500), t]; friends.forEach(f => (f.joy = 1));
  if (whistleT.length >= 3) { whistleT = []; shootingStar(); }
  const p = train.loco.group.position; if (Math.hypot(p.x - 17, p.z + 42) < 17 && world.yetiT <= 0) { world.yetiT = 7; say('yeti'); }
}
$('#whistle').onpointerdown = e => { $('#whistle').setPointerCapture(e.pointerId); whistle(true); }; $('#whistle').onpointerup = $('#whistle').onpointercancel = () => whistle(false);

const cards = [0, 1].map(i => { const b = document.createElement('button'); b.onclick = () => choose(i); $('#switch').append(b); return b; }); let upcoming = null;
/** Rails cannot move under a train: a choice made then waits until the last wagon is past. */
const locked = sw => !flight && path.list.some((e, i) => e.seg === sw.from && path.list[i + 1]);
function setSwitch(sw, i) { if (locked(sw)) { sw.wish = i; return; } sw.wish = undefined; if (sw.state !== i) { sw.state = i; playing && sfx.click(); } showSwitches(); }
function choose(i) { if (upcoming) setSwitch(upcoming, i); }
function showSwitches() {
  for (const sw of switches) { sw.arrows.forEach((a, i) => (a.visible = sw.state === i)); sw.arrow.rotation.y = sw.state ? -0.7 : 0.7; }
  if (upcoming) cards.forEach((b, i) => {
    const seg = upcoming.options[i], who = [...friends, bunny].find(f => f.state === 'wait' && f.stop.seg === seg);
    b.style.backgroundImage = `url(${pics[seg.name]})`; b.setAttribute('aria-pressed', upcoming.state === i); b.setAttribute('aria-label', (i ? 'Right' : 'Left') + (who ? ' to ' + who.name : '')); b.innerHTML = who ? `<img alt="" src="${pics[who.name]}">` : '';
  });
}
showSwitches();

const paints = $('#paints'); PAINTS.forEach((c, i) => { const b = document.createElement('button'); b.style.background = c; b.setAttribute('aria-label', 'Paint ' + (i + 1)); b.setAttribute('aria-pressed', c === save.paint); b.onclick = () => { save.paint = c; store(); train.setPaint(c); sfx.ding(); sparks.burst(train.loco.group.position.clone().setY(3), 40, [c, '#ffffff'], 5, 0.9, 3); [...paints.children].forEach(x => x.setAttribute('aria-pressed', x === b)); }; paints.append(b); });
$('#paint').onclick = () => { paints.hidden = !paints.hidden; $('#paint').setAttribute('aria-expanded', !paints.hidden); };
// Follow, on top of the cab, inside the cab, from the sky
const VIEWS = ['Following', 'On top', 'In the cabin', 'From the sky'];
let view = 0; $('#cam').onclick = () => setView(filming() ? view : (view + 1) % 4);
function setView(v) { if (filming()) cine.own = true; view = v; orbit.yaw = orbit.pitch = 0; train.setInside(view === 2); nearFadeOn.value = view === 1 || view === 2 ? 0 : 1; if (view === 2 || view === 3) snap = true; $('#cam').setAttribute('aria-label', 'Change view. Now: ' + VIEWS[view]); }
let muted = false; $('#sound').onclick = () => { muted = !muted; say.muted = muted; audio.setMuted(muted); $('#sound').setAttribute('aria-pressed', !muted); };
// Erase everything the game remembers, after an "Are you sure?" answered by tap or voice
const eraseBox = $('#erase'), askErase = () => { if (eraseBox.open) return; eraseBox.showModal(); setLever(0); say('erase', { now: true }); };
const eraseAll = async () => { talk.stop(); try { await forget(save.name); } catch {} try { localStorage.removeItem('jingle'); } catch {} location.reload(); };
$('#reset').onclick = askErase; $('#keep').onclick = () => eraseBox.close(); $('#sure').onclick = () => void eraseAll();
$('#again').onclick = () => { save.riders = []; save.done = false; store(); location.reload(); };
document.addEventListener('click', e => e.target.closest('button')?.blur());

let headSeen = false;
const look = headCamera(s => {
  const b = $('#head'); b.dataset.s = s; b.setAttribute('aria-pressed', !['off', 'error', 'denied'].includes(s)); $('#center').hidden = !['tracking', 'lost', 'searching'].includes(s);
  b.title = { off: 'Drive with your head', starting: 'Starting the camera…', searching: 'Look straight ahead', tracking: 'Head driving is on', lost: "I can't see your face", denied: 'Camera access was not allowed', error: 'Head tracking is unavailable', paused: 'Paused' }[s];
  if (['searching', 'tracking', 'lost'].includes(s)) hands.start(); else if (s !== 'starting') hands.stop();
  if (s === 'tracking' && !headSeen) { headSeen = true; say('head'); }
});
$('#head').onclick = () => look.toggle(); $('#center').onclick = () => { look.center(); orbit.yaw = orbit.pitch = 0; };
// Hand signals share the head camera: a still palm stops the train, waving blows the whistle
const hands = handCamera(look.video, () => { if (playing && lever !== 0) { setLever(0); told_you('✋'); } });
let toldT; function told_you(icon) { const e = $('#said'); e.textContent = icon; e.classList.add('up'); clearTimeout(toldT); toldT = setTimeout(() => e.classList.remove('up'), 900); }
const COMMANDS = {
  reset: ['🧹', askErase], stop: ['✋', () => setLever(0)], go: ['⬆️', () => setLever(Math.max(2, lever))], back: ['⬇️', () => setLever(-1)], faster: ['🚀', () => setLever(lever < 0 ? 1 : lever + 1)], slower: ['🐢', () => setLever(lever > 0 ? lever - 1 : 0)],
  follow: ['👁️', () => setView(0)], roof: ['🔝', () => setView(1)], cabin: ['🏠', () => setView(2)], above: ['☁️', () => setView(3)],
  fly: ['🪽', () => fly()], land: ['🛬', () => land()], mountain: ['⛰️', () => { setSwitch(switches[0], 1); setSwitch(switches[2], 1); }], left: ['👈', () => choose(0)], right: ['👉', () => choose(1)], tune: ['🎵', () => audio.nextSong()], whistle: ['🎺', () => { whistle(true); setTimeout(() => whistle(false), 900); }],
  puff: ['💨', () => { for (let i = 0; i < 9; i++) setTimeout(() => { sfx.chuff(0.9); puff(train.loco.group.localToWorld(train.loco.chimney.clone()), V(Math.random() * 2 - 1, 4.5 + Math.random() * 2, Math.random() * 2 - 1), 2.4, 2.6); }, (i % 3) * 90 + Math.floor(i / 3) * 420); }],
};
const command = c => { if (!playing || eraseBox.open) return; told_you(COMMANDS[c][0]); COMMANDS[c][1](); };
let talkTold = false;
const talk = voiceCommands({ onCommand: command, loud: () => whistling, line: () => (say.speaker ? say.line : ''),
  onVoice: on => audio.soften(on ? 0.2 : talk.active ? 0.6 : 1), onMiss: text => { const t = text.replace(/\[[^\]]*\]|\([^)]*\)/g, '').trim(); if (/[a-z]/i.test(t) && t.split(/\s+/).length < 5) told_you('👂 ' + t); }, onState: (s, p) => {
  const b = $('#talk'); b.dataset.s = s; b.setAttribute('aria-pressed', !['off', 'error', 'denied'].includes(s));
  b.title = { off: 'Talk to Jingle', starting: `Learning to listen… ${Math.round((p ?? 0) * 100)}%`, listening: 'Say: go, stop, faster, slower, back, whistle, poof poof, new song', thinking: 'Thinking…', denied: 'The microphone was not allowed', error: 'I can’t listen right now' }[s];
  if (s === 'listening' && !talkTold) { talkTold = true; say('talk'); }
} });
talk.answer = text => { if (!eraseBox.open) return false; const a = findAnswer(text); if (a?.yes) void eraseAll(); else if (a?.no) eraseBox.close(); return true; };
$('#talk').hidden = !navigator.mediaDevices?.getUserMedia || !isSecureContext; $('#talk').onclick = () => (talk.active ? talk.stop() : void talk.start());

const keys = { ArrowUp: () => setLever(lever + 1), w: () => setLever(lever + 1), ArrowDown: () => setLever(lever - 1), s: () => setLever(lever - 1), ArrowLeft: () => choose(0), a: () => choose(0), ArrowRight: () => choose(1), d: () => choose(1), c: () => $('#cam').click() };
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (!playing || e.target.matches('input')) return;
  if (eraseBox.open) return; if (e.key === 'f') { flight ? land() : fly(); return; } if (flight && e.key.startsWith('Arrow')) { held.add(e.key); e.preventDefault(); return; } if (cine && e.key === 'Enter' && !e.target.closest('button')) { skip(); e.preventDefault(); return; }
  if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); if (!e.repeat) whistle(true); return; }
  const k = keys[e.key]; if (k) { e.preventDefault(); if (!e.repeat) k(); }
});
addEventListener('keyup', e => { held.delete(e.key); if (e.key === ' ') whistle(false); }); addEventListener('blur', () => { whistle(false); held.clear(); });
$('#fly').onclick = () => (flight ? land() : fly());
document.addEventListener('visibilitychange', () => { whistle(false); audio.suspend(document.hidden); });

// --- Touching the world ------------------------------------------------------
const orbit = { yaw: 0, pitch: 0, zoom: 1 }, ptr = new Map(), ray = new THREE.Raycaster(), wob = new Map(); let moved = 0, pinch = 0;
const cv = $('#view');
cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) moved = 0; pinch = 0; };
cv.onpointermove = e => {
  const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
  if (ptr.size === 1) { if (moved > 8 && flight) { steer.x = Math.max(-1, Math.min(1, steer.x + dx * 0.008)); steer.y = Math.max(-1, Math.min(1, steer.y - dy * 0.008)); } else if (moved > 8) { orbit.yaw -= dx * 0.006; orbit.pitch = Math.max(view === 0 && !filming() ? -0.35 : -1.2, Math.min(0.8, orbit.pitch + dy * 0.004)); } }
  else { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) orbit.zoom = Math.max(0.5, Math.min(2, orbit.zoom * pinch / d)); pinch = d; }
};
cv.onpointerup = e => { steer.x = steer.y = 0; if (ptr.delete(e.pointerId) && moved < 9 && !ptr.size) { if (filming() && cine.stage === 'gift') skip(); else if (playing) tap(e.clientX, e.clientY); } }; cv.onpointercancel = e => ptr.delete(e.pointerId);
cv.onwheel = e => { e.preventDefault(); orbit.zoom = Math.max(0.5, Math.min(2, orbit.zoom * Math.exp(e.deltaY * 0.001))); }; cv.addEventListener('wheel', e => e.preventDefault(), { passive: false });
function wobble(o) { if (!wob.has(o)) wob.set(o, { t: 0, s: o.scale.x }); }
function tap(x, y) {
  ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camera); const h = ray.intersectObjects(tappable, true)[0]; if (!h) return;
  if (h.object.name === 'trees') { sfx.snow(); sparks.burst(h.point, 30, ['#ffffff', '#cfe0ff'], 2.5, 1.2, 4); return; }
  let o = h.object; while (o && !o.userData.tap) o = o.parent; if (!o) return; wobble(o);
  ({
    friend: () => { sfx[o.userData.name](); F(o.userData.name).joy = 1.5; if (!say.speaker) say(o.userData.name); },
    santa: () => { claus.scale.setScalar(1.35); sfx.reindeer(); if (!say.speaker) say('santa'); },
    gift: () => skip(), bunny: () => { bunny.joy = 1.5; sfx.boing(); },
    house: () => { sfx.bell(); sparks.burst(h.point, 24, ['#ff9ac0', '#ffd34d'], 3, 1.2, -1); }, snowman: () => sfx.boing(), skater: () => sfx.penguin(), loco: () => { whistle(true); setTimeout(() => whistle(false), 350); },
    tree: () => { sfx.ding(); sparks.burst(h.point, 40, PARTY, 5, 1.2, 3); }, switch: () => setSwitch(o.userData.sw, 1 - o.userData.sw.state),
  })[o.userData.tap]?.();
}
function shootingStar() { starT = 2.4; sfx.star(); say('star'); }

// --- Story -----------------------------------------------------------------
// During the finale the camera watches Santa until she drives off or changes the view; the controls always work.
const filming = () => !!cine && !cine.own;
let playing = false, time = 0, cine = null, chuff = 0, beepT = 0, fire = 0, smokeT = 0;
const told = {}; const once = (id, n = 1) => { if ((told[id] ?? 0) < n && hasLine(id)) { told[id] = (told[id] ?? 0) + 1; say(id); } };
$('#play').onclick = () => { if (playing) return; audio.initAudio(); if (!save.asked) askName(); else if (!save.ways) void askWays(); else begin(); };
function begin() { if (save.ways?.face && !look.active) look.toggle(); if (save.ways?.voice && !talk.active) void talk.start(); playing = true; audio.setBand(true); document.body.classList.remove('title', 'asking'); setLever(0); sfx.ding(); }

// --- Her name ----------------------------------------------------------------
const nameBox = $('#name'), mic = $('#mic'), typed = $('#typed'), heard = $('#heard'); let hearing = null, thenPlay = true, confirming = false, spoken = false;
function showWho() { $('#who').hidden = !save.name; $('#who span').textContent = save.name; }
function askName(play = true) {
  talk.stop(); thenPlay = play; confirming = spoken = false; document.body.classList.add('asking'); $('#title').hidden = true; nameBox.hidden = false; audio.setBand(false); nameTime(true); if (navigator.mediaDevices?.getUserMedia) prepareEar(() => {}); typed.value = save.name; typedChanged(); heard.textContent = 'Tap the microphone and say it';
  const greet = () => { say('ask', { now: true }); if (!mic.hidden) say('tapmic'); };
  mic.hidden = !navigator.mediaDevices?.getUserMedia; if (hasLine('ask')) greet(); else whenReady('ask', 20000).then(ok => { if (ok && !nameBox.hidden && !hearing && !typed.value) greet(); });
}
function closeName() { hearing?.abort(); hearing = null; nameTime(false); nameBox.hidden = true; if (thenPlay && !save.ways) { showWho(); return void askWays(); } closeEar(); $('#title').hidden = false; document.body.classList.remove('asking'); showWho(); if (thenPlay) begin(); }
/** Face? Voice? Tap an answer, or say it if the microphone was already used for the name. */
async function askWays() {
  const ways = {}, box = $('#ways'), note = $('#wayheard'); document.body.classList.add('asking'); $('#title').hidden = true; audio.setBand(false);
  for (const [way, line, icon, words] of [['face', 'askface', '😊', 'Drive with your face?'], ['voice', 'askvoice', '🎤', 'Drive with your voice?']]) {
    if (!navigator.mediaDevices?.getUserMedia) { ways[way] = false; continue; }
    $('#wayicon').textContent = icon; $('#wayask').textContent = words; note.textContent = ''; box.hidden = false; const stop = new AbortController();
    ways[way] = await new Promise(done => {
      const pick = yes => { stop.abort(); done(yes); }; $('#wayyes').onclick = () => pick(true); $('#wayno').onclick = () => pick(false);
      void (async () => {
        await whenReady(line, 15000); if (stop.signal.aborted) return; await say(line, { now: true });
        for (let i = 0; i < 3 && spoken && !stop.signal.aborted; i++) {
          try { note.textContent = 'Yes or no?'; const pcm = await listen(() => {}, stop.signal); if (!pcm || stop.signal.aborted) return; note.textContent = 'Thinking…'; const a = findAnswer(await transcribe(pcm)); if (stop.signal.aborted) return; if (a) return pick(!!a.yes); note.textContent = 'Say yes or no'; await say('yesno'); } catch { return; }
        }
      })();
    });
    say.stop();
  }
  box.hidden = true; save.ways = ways; store(); if (!ways.voice) closeEar(); $('#title').hidden = false; begin();
}
function typedChanged() { $('#hear').disabled = $('#yes').disabled = !typed.value.trim(); }
let typeT; typed.oninput = () => { hearing?.abort(); confirming = false; typedChanged(); clearTimeout(typeT); typeT = setTimeout(() => { const n = typed.value.trim(); if (n && !nameBox.hidden) void setName(n, false); }, 350); }; // get it ready while she types
let praised = false;
async function readBack(heardIt = false) {
  const n = typed.value.trim(); if (!n) return; $('#hear').disabled = true; await setName(n, false); if (!hasLine('isit')) { heard.textContent = n + '!'; if (heardIt) { say(praised ? 'isee' : 'lovely'); praised = true; } }
  const ok = await whenReady('isit'), same = () => !nameBox.hidden && typed.value.trim() === n; typedChanged(); if (!same()) return;
  confirming = true; heard.textContent = 'Is that right?'; if (ok) { void say('isit'); await say('right'); }
  // Once she has used the microphone, just wait for her answer
  if (spoken && same() && confirming && !hearing) void converse();
}
$('#hear').onclick = () => { hearing?.abort(); void readBack(); };
/** One spoken turn. Returns the words, or null when there is nothing to act on. */
async function hearWords(prompt, line) {
  const me = (hearing = new AbortController()); say.stop(); let load = 0, thinking = false;
  const status = () => { if (thinking) heard.textContent = load < 1 ? `Learning to listen… ${Math.round(load * 100)}%` : 'Thinking…'; };
  try {
    prepareEar(p => { load = p ?? 1; status(); }); heard.textContent = prompt; if (line) await say(line, { now: true }); // finish talking before listening
    if (!me.signal.aborted) mic.classList.add('on');
    const pcm = await listen(v => mic.style.setProperty('--v', v), me.signal, confirming ? 500 : 700); spoken = true; mic.style.setProperty('--v', 0); mic.classList.remove('on');
    if (me.signal.aborted) { heard.textContent = confirming ? 'Is that right?' : 'Tap the microphone and say it'; return null; }
    if (!pcm) { heard.textContent = confirming ? 'Tap ✓ if it’s right, or the microphone to answer' : 'I couldn’t hear you. Try again!'; say(confirming ? 'yesno' : 'unheard'); return null; }
    thinking = true; mic.disabled = true; status(); if (!confirming) say(load < 1 ? 'learning' : 'think'); const text = await transcribe(pcm); return nameBox.hidden || me.signal.aborted ? null : text;
  } catch (e) { heard.textContent = e?.name === 'NotAllowedError' ? 'The microphone is blocked. You can type it.' : 'I can’t listen right now. You can type it.'; if (!nameBox.hidden) say('typeit'); return null; }
  finally { thinking = false; if (hearing === me) hearing = null; mic.disabled = false; mic.classList.remove('on'); mic.style.setProperty('--v', 0); }
}
async function converse() {
  let unclear = 0;
  for (;;) {
    const text = await hearWords(!confirming ? 'I’m listening!' : unclear ? 'Say “yes” or “no”' : 'Yes or no?', !confirming ? 'listening' : unclear ? 'yesno' : null); if (text === null) return;
    let n = '';
    if (confirming) {
      const a = findAnswer(text);
      if (a?.yes) return acceptName();
      if (!a) { if (unclear++) { heard.textContent = 'Tap ✓ if it’s right, or the microphone to answer'; return; } continue; }
      confirming = false; n = a.name ?? '';
      if (!n) { typed.value = ''; typedChanged(); heard.textContent = 'Oops! Tell me again'; await say('again', { now: true }); if (nameBox.hidden || typed.value || hearing) return; continue; }
    } else n = findName(text);
    if (!n) { heard.textContent = 'I didn’t catch that. Try again!'; say('unclear'); return; }
    typed.value = n; typedChanged(); void readBack(true); return;
  }
}
mic.onclick = () => { if (hearing) hearing.abort(); else void converse(); };
function acceptName() { const n = typed.value.trim(); if (!n) return; save.name = n; save.asked = true; store(); say.stop(); void setName(n, true); closeName(); }
nameBox.querySelector('form').onsubmit = e => { e.preventDefault(); acceptName(); };
$('#later').onclick = () => { save.asked = true; store(); say.stop(); void setName(save.name, true); closeName(); };
$('#who').onclick = () => { audio.initAudio(); askName(false); }; showWho();

const tmp = V(0, 0, 0);
// Lines wait their turn, so each is checked again just before it is spoken
const fresh0 = () => !save.riders.length && !save.done, near = (a, b) => friends.some(f => { const o = f.state === 'wait' ? path.offsetTo(f.stop.seg, f.stop.s) : null; return o !== null && o > a && o < b; });
const FITS = {
  hello: () => fresh0() && lever === 0 && train.travel < 5, friends: () => fresh0() && !near(-45, 20), slow: () => lever > 0 && near(-45, -2), missed: () => near(12, 45), choose: () => !!upcoming,
  more: () => save.riders.length < 5, all: () => save.riders.length === 5 && !cine, village: () => { const o = path.offsetTo(world.station.seg, world.station.s); return !cine && o !== null && o > -60 && o < 0; }, missing: () => save.riders.length < 5,
  wild: () => onMountain() !== null, loop: () => onMountain() !== null, help: () => bunny.state === 'wait' && !cine, rolling: () => roll.on, fly: () => !!flight, soon: () => flySoon, head: () => look.active && !cine, talk: () => talk.active && !cine, santa: () => !!cine, gift: () => cine?.stage === 'gift',
};
const PATIENT = new Set(['more', 'all', 'santa', 'gift', 'help', 'missing']), GROUND = new Set(['friends', 'slow', 'missed', 'choose', 'village', 'missing', 'help', 'wild', 'loop']);
say.fits = (id, waited) => !FITS[id] || (FITS[id]() && !(flight && GROUND.has(id)) && (PATIENT.has(id) || waited < 7));
function story(dt) {
  if (FITS.hello() && story.t < 60) { once('hello'); if (told.hello && !save.riders.length) once('friends'); }
  story.t = (story.t ?? 0) + dt; let hint = false;
  for (const f of friends) {
    if (f.state === 'wait') {
      const off = path.offsetTo(f.stop.seg, f.stop.s);
      if (off !== null) {
        if (off > -36 && off < -5 && lever > 0) { once('slow', 2); }
        if (off > -13 && off < 15) hint = lever !== 0;
        if (off > -3.5 && off < 16) { f.joy = Math.max(f.joy, 0.7); f.beacon.material.color.set('#5fe08a'); f.near = true; if (Math.abs(train.speed) < 0.25 && lever === 0 && !friends.some(x => x.state === 'hop')) { f.state = 'hop'; f.t = 0; f.from = f.mesh.position.clone(); f.wagon = save.riders.length; sfx.hop(); sfx[f.name](); } }
        else { if (f.near && off >= 16) once('missed', 2); f.near = false; f.beacon.material.color.set('#ffd34d'); }
      } else f.near = false;
    } else if (f.state === 'hop') {
      f.t += dt / 1.1; const k = Math.min(1, f.t), w = train.wagons[f.wagon].seat; w.getWorldPosition(tmp);
      f.mesh.position.lerpVectors(f.from, tmp, k); f.mesh.position.y += Math.sin(k * Math.PI) * 4; f.mesh.rotation.y += dt * 5.7; f.joy = 1;
      if (k === 1) {
        seat(f, f.wagon); save.riders.push(f.name); store(); world.lit = save.riders.length; refresh(); sfx.ding(); sparks.burst(tmp, 70, PARTY, 7, 1.3, 5); f.joy = 4;
        say(f.name, { now: true }); if (save.riders.length === 5) say('all'); else if (save.riders.length === 2) say('more');
      }
    }
  }
  // Every stop at the tree brings Santa, once per visit
  const at = path.offsetTo(world.station.seg, world.station.s), here = at !== null && at > -12 && at < 26, all = save.riders.length === 5;
  if (!here) story.away = true; else if (cine?.own && story.away && lever === 0 && Math.abs(train.speed) < 0.25) { cine.own = story.away = false; orbit.yaw = orbit.pitch = 0; }
  else if (!cine && (story.away || (all && !save.done))) { hint = all && lever !== 0; if (lever === 0 && Math.abs(train.speed) < 0.25) { story.away = false; if (all) finale(); else if (!friends.some(f => f.state === 'hop')) say('missing'); } }
  if (all && story.away) { const o = path.offsetTo(world.station.seg, world.station.s); if (o !== null && o > -52 && o < -12 && lever > 0) once('village', 2); }
  story.hint = false; mountainStory(dt); leverEl.classList.toggle('hint', hint || story.hint);
  for (const sw of switches) if (sw.wish !== undefined && !locked(sw)) setSwitch(sw, sw.wish);
  // The cards leave just before the wheels reach the split, and the next pair waits until this split is well behind
  const n = path.nextSwitch(), at0 = path.locate(path.d), fresh = at0.seg !== segs.A && at0.seg !== segs.C && path.d - at0.start < 9, up = n && n.dist < 75 && n.dist > 4 && !locked(n.sw) && !fresh ? n.sw : null;
  if (up !== upcoming) { upcoming = up; $('#switch').classList.toggle('up', !!up); showSwitches(); } else if (up && story.count !== save.riders.length) showSwitches(); story.count = save.riders.length;
  if (up && n.dist < 55 && lever > 0 && !say.speaker) once('choose', 2);
}
// Where to next? The nearest waiting friend along the rails, then the village tree.
const mapEl = $('#map'), TREE_SVG = '<path d="M12 1l5 7h-2.5l4 5.5H16l4.5 6H14V23h-4v-3.5H3.5l4.5-6H5.5l4-5.5H7z"/>', line = pts => 'M' + pts.map(p => p.x.toFixed(1) + ' ' + p.z.toFixed(1)).join('L');
mapEl.innerHTML = `<svg viewBox="-96 -99 202 160">${Object.values(segs).map(s => `<path class="rail" d="${line(s.pts.filter((_, i) => i % 6 === 0 || i === s.count))}"/>`).join('')}<path class="way"/><g class="tree" data-n="tree"><g transform="translate(-13 7) scale(1.15)">${TREE_SVG}</g></g>${[...world.stops, { ...world.wild.stop, name: 'bunny' }].map(s => `<image data-n="${s.name}" href="${pics[s.name]}" x="${s.pos.x - 12}" y="${s.pos.z - 13}" width="24" height="24"/>`).join('')}<circle class="me" r="6"/></svg>`;
mapEl.onclick = () => mapEl.classList.toggle('big');
const mapWay = mapEl.querySelector('.way'), mapMe = mapEl.querySelector('.me'); let goalNow = null, guideT = 0;
function findGoal() {
  if (save.done && !story.away && bunny.state !== 'wait') return null;
  const here = path.locate(path.d), waiting = friends.filter(f => f.state === 'wait').map(f => ({ name: f.name, stop: f.stop })), goals = waiting.length ? waiting : save.riders.length === 5 ? [save.done && bunny.state === 'wait' ? { name: 'bunny', stop: bunny.stop } : { name: 'tree', stop: world.station }] : [];
  let best = null; const walk = (seg, start, chain, turns) => {
    if (chain.length > 9 || (best && start > best.dist)) return; chain = [...chain, seg];
    for (const g of goals) if (g.stop.seg === seg) { const d = start + g.stop.s; if (d > (g.name === 'tree' ? -26 : -16) && (!best || d < best.dist)) best = { ...g, dist: d, chain, turns }; }
    const sw = switches.find(k => k.from === seg); if (sw) [sw.state, 1 - sw.state].forEach(i => walk(sw.options[i], start + seg.length, chain, new Map([[sw, i], ...turns]))); else walk(seg.next(), start + seg.length, chain, turns);
  };
  walk(here.seg, here.start - path.d, [], new Map()); return best;
}
function guide() {
  const on = playing && !filming() && !flight;
  if (playing && time > guideT) {
    guideT = time + 0.2; goalNow = on ? findGoal() : null; const g = goalNow, p = train.loco.group.position; mapMe.setAttribute('cx', p.x); mapMe.setAttribute('cy', p.z);
    mapEl.querySelectorAll('[data-n]').forEach(e => { const n = e.dataset.n; e.classList.toggle('next', g?.name === n); e.style.display = n === 'tree' || (n === 'bunny' ? bunny.state === 'wait' && save.done : friends.find(f => f.name === n).state === 'wait') ? '' : 'none'; });
    if (g) { // golden dots from the train to the next stop
      const pts = []; let s = path.d - path.locate(path.d).start; for (const seg of g.chain) { const end = seg === g.chain.at(-1) ? g.stop.s : seg.length; for (let q = s; q < end; q += 3) pts.push(seg.at(q, new THREE.Vector3())); s = 0; } mapWay.setAttribute('d', pts.length > 1 ? line(pts) : '');
    } else mapWay.setAttribute('d', '');
    $('#guide').classList.toggle('up', !!g);
    if (g && guide.shown !== g.name) { guide.shown = g.name; $('#guide .pic').innerHTML = g.name === 'tree' ? `<svg viewBox="0 0 24 24">${TREE_SVG}</svg>` : `<img alt="" src="${pics[g.name]}">`; }
    if (g) { const near = g.dist < 14, text = g.name === 'tree' ? (near ? 'Stop here!' : 'To the big tree!') : near ? 'Stop here!' : 'Find the ' + g.name; if ($('#guide em').textContent !== text) $('#guide em').textContent = text; }
    // A star on the card that leads there, when the choice matters
    const turn = upcoming && g?.turns.get(upcoming); cards.forEach((b, i) => b.classList.toggle('best', !!g && g.name !== 'tree' && upcoming !== null && (g.name === 'bunny' || upcoming.options.includes(g.stop.seg)) && turn === i));
  }
  const g = on ? goalNow : null; beam.visible = pointer.visible = !!g; if (!g) return;
  const tree = g.name === 'tree', at = tree ? { x: 0, y: 0, z: 25 } : g.stop.pos, k = tree ? 1 : 0.36; beam.position.set(at.x, at.y + 60, at.z); beam.scale.set(k, 1, k); beam.material.uniforms.t.value = time;
  const s = tree ? world.station.pos : g.stop.pos; pointer.position.set(s.x, s.y + (tree ? 9 : 6) + Math.abs(Math.sin(time * 3)) * 1.6, s.z); pointer.scale.setScalar(tree ? 1 : 0.65); pointer.rotation.y = time * 1.5;
  camera.getWorldDirection(tmp); const dx = at.x - camera.position.x, dz = at.z - camera.position.z; $('#guide').style.setProperty('--a', Math.atan2(tmp.x * dz - tmp.z * dx, tmp.x * dx + tmp.z * dz) + 'rad');
}
/** The mountain line: gravity, stars to catch, and somebody to rescue. */
const wild = world.wild; let caught = new Set(), rode = false;
function onMountain() { const e = path.locate(path.d); return e.seg === wild.seg ? path.d - e.start : null; }
function mountainStory(dt) {
  const s = onMountain(), stars = $('#stars'), tail = path.offsetTo(wild.seg, wild.seg.length), on = s !== null; stars.classList.toggle('up', on);
  if (on && !rode) { rode = true; caught = new Set(); wild.stars.forEach(x => (x.mesh.visible = true)); told.loop = 0; if (train.speed > 0) say('wild'); } else if (!on && rode && (tail === null || tail > 40 || tail < -wild.seg.length)) rode = false;
  wild.stars.forEach((x, i) => { x.mesh.rotation.y = time * 2 + i; if (on && x.mesh.visible && Math.abs(s - x.s) < 1.6) { x.mesh.visible = false; caught.add(i); sfx.ding(); sparks.burst(x.mesh.position, 50, ['#ffe08a', '#ffffff', '#ffb52e'], 7, 1, 2); friends.forEach(f => (f.joy = 1.5));
    if (caught.size === wild.stars.length) { say('stars', { now: true }); sfx.star(); fire = 9; save.star = true; store(); badge.visible = true; } } });
  if (on) { const text = '⭐ ' + caught.size + ' / ' + wild.stars.length; if (stars.textContent !== text) stars.textContent = text; if (s > wild.seg.loop[0] + 14 && s < wild.seg.loop[1]) { once('loop'); friends.forEach(f => (f.joy = 1)); } }
  if (save.done && bunny.state === 'wait' && !cine && story.away) once('help');
  bunny.joy = Math.max(0, bunny.joy - dt); animate(bunny.mesh, time * (bunny.state === 'ride' ? 6.5 : 4), Math.min(1, bunny.joy + (say.speaker === 'bunny' ? 0.5 : 0)));
  if (bunny.state === 'wait') { const o = path.offsetTo(wild.seg, bunny.stop.s), near = o !== null && o > -5 && o < 17; bunny.beacon.material.color.set(near ? '#5fe08a' : '#ffd34d'); if (near) { bunny.joy = 0.7; story.hint = lever !== 0; if (lever === 0 && Math.abs(train.speed) < 0.25) { bunny.state = 'hop'; bunny.t = 0; bunny.from = bunny.mesh.position.clone(); sfx.hop(); } } }
  else if (bunny.state === 'hop') { bunny.t += dt / 1.3; const k = Math.min(1, bunny.t); train.wagons.at(-1).seat.getWorldPosition(tmp); bunny.mesh.position.lerpVectors(bunny.from, tmp, k); bunny.mesh.position.y += Math.sin(k * Math.PI) * 4; bunny.mesh.rotation.y += dt * 6; if (k === 1) { seatBunny(); save.bunny = true; store(); sfx.ding(); sparks.burst(tmp, 90, PARTY, 7, 1.3, 5); bunny.joy = 4; say('bunny', { now: true }); } }
}
// Flying: "fly", F or the wing button. Head, arrow keys or dragging steer.
let flight = null, flySoon = false; const steer = { x: 0, y: 0 }, held = new Set();
const boxedIn = () => { const e = path.locate(path.d), s = path.d - e.start, tail = path.offsetTo(segs.C, world.tunnel.s1); return (e.seg === segs.C && s > world.tunnel.s0 - 14 && s < world.tunnel.s1 + 3) || (tail !== null && tail > -2 && tail < 3) || (e.seg === wild.seg && s > wild.seg.loop[0] - 14 && s < wild.seg.loop[1] + 3); };
function fly() {
  if (!playing || flight || cine) return; if (friends.some(f => f.state === 'hop') || bunny.state === 'hop') return;
  if (boxedIn()) { if (!flySoon) say('soon', { now: true }); flySoon = true; if (lever < 1) setLever(2); return; }
  flySoon = false; flight = train.route = new Flight(path, train.length, Math.abs(train.speed)); steer.x = steer.y = 0; orbit.yaw = orbit.pitch = 0; if (lever < 1) setLever(2); document.body.classList.add('flying'); say('fly', { now: true }); sfx.star(); sparks.burst(train.loco.group.position, 90, ['#ffffff', '#ffe9a8', '#bfe3ff'], 7, 1.2, 4);
}
function land() { if (flight?.phase === 'free' && flight.t > 4) flight.glide(); }
function flightStep(dt) {
  const f = flight, key = (a, b) => (held.has(a) ? 1 : 0) - (held.has(b) ? 1 : 0), cl = x => Math.max(-1, Math.min(1, x));
  const x = cl(key('ArrowRight', 'ArrowLeft') + steer.x + look.yaw * 1.25), y = cl(key('ArrowUp', 'ArrowDown') + steer.y + look.pitch * 1.4);
  const before = f.d, down = f.landed, path2 = f.step(dt, { x: Math.abs(x) < 0.05 ? 0 : x, y: Math.abs(y) < 0.05 ? 0 : y }, f.phase === 'free' ? [7, 7, 12.5, 19][Math.max(0, lever)] : f.landed ? 9 : 13);
  train.travel += f.d - before; train.speed = f.speed; friends.forEach(q => (q.joy = Math.max(q.joy, 0.6)));
  const tail = train.wagons.at(-1).group.position; if (Math.random() < dt * 34) sparks.burst(tail, 2, ['#ffe9a8', '#ffffff', '#ff9df0', '#9fd4ff'], 1.6, 1.8, 0.8); if (Math.floor(f.t * 1.6) !== Math.floor((f.t - dt) * 1.6) && f.phase === 'free') sfx.reindeer();
  const text = '🕊️ ' + f.left; if ($('#stars').textContent !== text) $('#stars').textContent = text; $('#stars').classList.toggle('up', !f.landed);
  if (f.landed && !down) { sfx.snow(); sfx.ding(); sparks.burst(train.loco.group.position, 80, ['#ffffff', '#dfe9ff'], 6, 1.1, 5); say('landed', { now: true }); }
  if (path2) { path.list = path2.list; path.d = path2.d; train.route = flight = null; document.body.classList.remove('flying'); $('#stars').classList.remove('up'); story.away = true; if (lever < 1) setLever(1); }
  train.place(performance.now() / 1000);
}
/** How steeply the rails climb under the train, averaged from engine to last wagon. */
function slopeHere() { let y = 0; for (let i = 0; i < 6; i++) { path.at(path.d - i / 5 * train.length, pos, tan); y += tan.y; } return y / 6; }
/** Stopped on a climb: wait a moment, then roll back faster and faster until the track is level. Platforms hold the train. */
const roll = { on: false, rest: 0 }, PAUSE = 1.4;
const atPlatform = () => [...world.stops, bunny.stop].some(p => { const o = path.offsetTo(p.seg, p.s); return o !== null && o > -6 && o < 19; });
function rolling(dt) {
  if (lever !== 0 || cine || atPlatform()) { roll.on = false; roll.rest = 0; return false; }
  const s = onMountain(), l = wild.seg.loop; if (s !== null && s > l[0] - 6 && s < l[1] + 34) return false; // the loop looks after itself
  const slope = slopeHere();
  if (!roll.on) { roll.rest = Math.abs(train.speed) < 0.1 && slope > 0.045 ? roll.rest + dt : 0; if (roll.rest < PAUSE) return false; roll.on = true; if (slope > 0.12) say('rolling', { now: true }); }
  train.speed = Math.max(-19, train.speed - (slope * 11 - 0.35) * dt); if (train.speed >= 0) { train.speed = 0; roll.on = false; roll.rest = 0; }
  return true;
}
/** Speed the lever asks for, with hills added. The loop never lets go halfway. */
function targetSpeed() {
  const s = onMountain(), dir = Math.sign(SPEEDS[lever]) || 1, down = -slopeHere() * dir, hill = SPEEDS[lever] * (down > 0 ? Math.min(2.1, 1 + down * 2.4) : Math.max(0.65, 1 + down * 1.25));
  if (s === null) return hill; const l = wild.seg.loop, in_ = s > l[0] - 6 && s < l[1] + 34;
  const v = hill; return in_ && Math.abs(v) < 12 ? 12 * (lever < 0 || (lever === 0 && train.speed < 0) ? -1 : 1) : v;
}
function finale() {
  world.finale = true; cine = { t: 0, stage: 'fly', s: 0 }; fire = 40; santa.visible = true; if (claus.parent !== santa) { santa.add(claus); claus.position.set(0, 0.35, 0.25); claus.rotation.set(0, 0, 0); claus.scale.setScalar(1); } santa.userData.halo.visible = true;
  orbit.yaw = orbit.pitch = 0; friends.forEach(f => (f.joy = 60)); sfx.ding(); audio.restartMusic(); say('done', { now: true });
}
const to = stage => { cine.stage = stage; cine.s = 0; };
/** A tap or key during the finale: hurry Santa along, or open the present. */
function skip() {
  if (!cine) return; if (cine.stage === 'fly' && cine.t > 2) { cine.s = Math.max(cine.s, 11.2); return; }
  if (cine.stage === 'gift' && cine.s > 0.9) { to('open'); say('bell', { now: true }); sfx.golden(); sfx.ding(); sparks.burst(GIFT.clone().setY(GIFT.y + 1.6), 130, PARTY, 8, 1.6, 5); }
}
let prize = null;
function santaStory(dt) {
  santa.userData.deer.forEach((d, i) => animate(d, time * (cine?.stage === 'fly' ? 9 : 3) + i, 0)); animateSanta(claus, time, cine && cine.stage !== 'open' ? 1 : 0.5 + 0.5 * Math.sin(time * 0.7)); giftArrow.visible = false;
  if (!cine) return; const s = (cine.s += dt);
  if (cine.stage === 'fly') {
    const k = Math.min(1, s / 12), e = 1 - (1 - k) ** 1.7, p = FLIGHT.getPointAt(e), d = FLIGHT.getTangentAt(Math.min(0.995, e)); d.y *= smooth(1, 0.85, k); santa.position.copy(p); santa.lookAt(tmp.copy(p).add(d)); santa.rotateZ(Math.sin(time * 2) * 0.05 * (1 - k));
    if (Math.random() < dt * 40) sparks.burst(p, 2, ['#ffe9a8', '#ffffff'], 1.5, 1.6, 1.5); if (Math.floor(s * 2.5) !== Math.floor((s - dt) * 2.5)) sfx.reindeer();
    if (k === 1) { santa.position.copy(LAND); santa.rotation.set(0, 0, 0); sfx.snow(); sparks.burst(LAND, 80, ['#ffffff', '#dfe9ff'], 6, 1.2, 6); scene.attach(claus); cine.from = claus.position.clone(); to('hop'); sfx.hop(); }
  } else if (cine.stage === 'hop') {
    const k = Math.min(1, s / 1.3); claus.position.lerpVectors(cine.from, SPOT, k); claus.position.y += Math.sin(k * Math.PI) * 3; claus.rotation.y = FACE * k; claus.scale.setScalar(1.35);
    if (k === 1) { santaStays(); sfx.snow(); say('santa'); say('gift'); gift.visible = true; gift.scale.setScalar(1); gift.userData.lid.visible = true; gift.userData.lid.position.set(0, 1.06, 0); gift.userData.lid.rotation.set(0, 0, 0); to('gift'); }
  } else if (cine.stage === 'gift') {
    const k = Math.min(1, s / 0.8); gift.position.lerpVectors(tmp.copy(SPOT).setY(SPOT.y + 2), GIFT, k); gift.position.y += Math.sin(k * Math.PI) * 1.6; gift.rotation.y = k * 6.6; gift.scale.setScalar(k * (1 + Math.max(0, Math.sin(s * 5)) * 0.06));
    if (s > 1.2) { giftArrow.visible = true; giftArrow.position.copy(GIFT).setY(GIFT.y + 3 + Math.abs(Math.sin(s * 3)) * 0.6); giftArrow.rotation.y = s * 2; }
  } else {
    const lid = gift.userData.lid; lid.position.set(-s * 2.2, 1.06 + s * 7 - s * s * 6, -s * 1.5); lid.rotation.set(s * 5, 0, s * 4); lid.visible = lid.position.y > -0.5;
    if (!prize) { prize = makeBell(); prize.scale.setScalar(2.1); const l = glow('#ffd76a', 3.4, 0.5); l.position.y = -0.3; prize.add(l); scene.add(prize); }
    const home = train.loco.bellStand.localToWorld(V(0, 3.42, 0)), k = smooth(4, 6, s); prize.position.copy(GIFT); prize.position.y += 1 + smooth(0, 1.4, s) * 2.3; prize.position.lerp(home, k); prize.position.y += Math.sin(k * Math.PI) * 3; prize.scale.setScalar(2.1 - 1.1 * k); prize.rotation.set(Math.sin(s * 9) * 0.35, s * 2.2, 0); if (Math.random() < dt * 30) sparks.burst(prize.position, 1, ['#ffe08a', '#ffffff'], 1.6, 0.9, 1);
    if (s > 6.1) { scene.remove(prize); prize = null; gift.visible = false; save.done = save.bell = true; store(); refresh(); train.loco.bellStand.visible = true; train.ring = 1; sfx.golden(); sparks.burst(home, 60, ['#ffe08a', '#ffffff'], 5, 1.2, 3); cine = null; }
  }
}
if (save.done && !save.bell) save.done = false; // finished before Santa learned to land: let her meet him
if (save.done) santaStays(); train.loco.bellStand.visible = !!save.bell; world.finale = save.done;

// --- Every frame -------------------------------------------------------------
const eye = V(0, 0, 0), aim = V(0, 0, 0), wantEye = V(0, 0, 0), wantAim = V(0, 0, 0), pos = V(0, 0, 0), tan = V(0, 0, 0), side = V(0, 0, 0), UP = V(0, 1, 0); let snap = true;
function cameraWork(dt) {
  const way = flight ?? path; way.at(way.d - 2, pos, tan); way.head(way.d - 2, tan); side.crossVectors(UP, tan).normalize(); const tilt = playing && !filming() && (view === 1 || view === 2) ? train.loco.group.up : UP; camera.up.lerp(tilt, view === 2 ? 1 : Math.min(1, dt * 14)).normalize(); const tall = Math.max(1, 1.15 / camera.aspect);
  let rate = 4;
  if (!playing) { const a = 0.95 + Math.sin(time * 0.12) * 0.35; wantAim.set(4, 5.5, 34); wantEye.set(4 + Math.sin(a) * 30 * tall, 10, 40 + Math.cos(a) * 19 * tall); rate = 1.5; }
  else if (filming() && (cine.stage === 'fly' || cine.stage === 'hop')) { const a = -0.62 + cine.t * 0.03, q = smooth(5, 10, cine.stage === 'hop' ? 12 : cine.s); wantAim.set(-7 * q, 9 - 5 * q, 27); wantEye.set(Math.sin(a) * 42 * tall, 15 - q * 3, 30 + Math.cos(a) * (33 - q * 8) * tall); rate = 1.3; }
  else if (filming()) { const open = cine.stage === 'open' ? smooth(3.6, 5, cine.s) : 0; wantAim.set(-7.9, 2.3, 33.4).lerp(train.loco.group.position.clone().setY(2.5), open); wantEye.set(-9.6 + open * 10, 6.6 + open * 3, 33.5 + (12.5 + open * 7) * Math.min(1.5, tall)); rate = 2.4; }
  else if (view === 2) { const l = train.loco.body; l.localToWorld(wantEye.set(0.22, 2.98, -2.42)); l.localToWorld(wantAim.set(0.75, 1.6, 6)); wantAim.sub(wantEye).applyAxisAngle(tilt, orbit.yaw).add(wantEye); wantAim.addScaledVector(tilt, -orbit.pitch * 8); snap = true; }
  else if (view === 1) { train.loco.group.localToWorld(wantEye.set(0, 5.35, -3.1)); train.loco.group.localToWorld(wantAim.set(0, 2.9, 14)); wantAim.sub(wantEye).applyAxisAngle(tilt, orbit.yaw).add(wantEye); wantAim.addScaledVector(tilt, -orbit.pitch * 12); rate = 22; }
  else {
    const sky = view === 3, d = (sky ? 62 : flight ? 25 : 19) * orbit.zoom * tall, p = Math.min(1.45, Math.max(0.12, (sky ? 0.95 : 0.42) + orbit.pitch)), yaw = (flight ? 0.22 : sky ? 0.5 : 0.62) + orbit.yaw;
    wantAim.copy(pos).addScaledVector(tan, sky ? 0 : 1.5); wantAim.y += 2;
    wantEye.copy(wantAim).addScaledVector(tan, -Math.cos(yaw) * Math.cos(p) * d).addScaledVector(side, -Math.sin(yaw) * Math.cos(p) * d); wantEye.y += Math.sin(p) * d; wantEye.y = Math.max(wantEye.y, ground(wantEye.x, wantEye.z) + 2.5);
    if (sky) rate = 2.2;
  }
  const k = snap ? 1 : 1 - Math.exp(-dt * rate), ka = snap ? 1 : 1 - Math.exp(-dt * Math.max(rate, 6) * (filming() || !playing ? 0.25 : 1)); snap = false; eye.lerp(wantEye, k); aim.lerp(wantAim, ka);
  camera.position.copy(eye); camera.lookAt(aim); if (camera.fov !== lens()) { camera.fov = lens(); camera.updateProjectionMatrix(); }
  // Head look: turn and nod to look around, tilt rolls the horizon gently
  if (filming()) { camera.rotateOnWorldAxis(UP, orbit.yaw); camera.rotateX(-orbit.pitch * 0.9); }
  if (playing) { const part = flight ? 0.35 : 1; camera.rotateOnWorldAxis(tilt, -look.yaw * 0.9 * part); camera.rotateX(look.pitch * 0.8 * part); camera.rotateZ(look.roll * 0.4); }
}

function step(dt) {
  time += dt;
  if (playing) {
    const ms = performance.now();
    if (look.active && look.update(ms, dt)) {
      if (!flight) orbit.yaw -= look.turn.rate * dt; const g = look.take(); if (g.notch && !hands.palm) setLever(lever + Math.sign(g.notch)); if (g.route && !flight) choose(g.route > 0 ? 1 : 0);
      const blow = look.brow || hands.waving; if (blow !== whistleHead) whistle(whistleHead = blow);
    } else { if (!look.active) look.yaw = look.pitch = look.roll = 0; if (whistleHead) whistle(whistleHead = false); }
    if (flySoon && !boxedIn()) fly();
    if (!flight && !rolling(dt)) { const goal = targetSpeed(), rate = Math.abs(goal) < Math.abs(train.speed) || goal * train.speed < 0 ? 6.5 : onMountain() !== null ? 8 : 3.2, dv = goal - train.speed; train.speed += Math.sign(dv) * Math.min(Math.abs(dv), rate * dt); }
    train.notch = lever; train.whistling = whistling; if (train.inside !== (view === 2 && !filming())) train.setInside(view === 2 && !filming()); if (flight) flightStep(dt); else { train.move(dt); story(dt); } audio.setTempo(Math.min(1, Math.abs(train.speed) / 11));
    const v = Math.abs(train.speed);
    if (Math.floor(train.travel / 1.35) !== chuff) { chuff = Math.floor(train.travel / 1.35); sfx.chuff(v / 11); const c = train.loco.group.localToWorld(train.loco.chimney.clone()); puff(c, V(Math.random() - 0.5, 3.2, Math.random() - 0.5), 1.25, 1.8); }
    if (train.speed < -0.3 && (beepT -= dt) < 0) { beepT = 0.7; sfx.beep(); }
    if (whistling && Math.random() < dt * 25) puff(train.loco.group.localToWorld(V(0.3, 3.3, 0.15)), V((Math.random() - 0.5) * 3, 5, (Math.random() - 0.5) * 3), 0.8, 0.7);
    if (cine) { cine.t += dt; if (lever !== 0) cine.own = true; } if (document.body.classList.contains('show') !== filming()) document.body.classList.toggle('show', filming());
  }
  if ((smokeT -= dt) < 0) { smokeT = 0.45; const s = world.smokers[Math.floor(Math.random() * world.smokers.length)]; if (s.distanceTo(camera.position) < 90) puff(s, V(0.3, 1.1, 0.2), 1.1, 3.4); }
  friends.forEach(f => { f.joy = Math.max(0, f.joy - dt); const talk = say.speaker === f.name ? 0.5 : 0; animate(f.mesh, time * (f.state === 'ride' ? 6.5 : 4) + f.phase, Math.min(1, f.joy + talk)); if (f.state === 'wait') f.mesh.position.y = f.stop.pos.y + Math.abs(Math.sin(time * 5 + f.phase)) * 0.45 * Math.min(1, f.joy); f.beacon.material.opacity = 0.42 + 0.2 * Math.sin(time * 4); });
  for (const [o, w] of wob) { w.t += dt; const k = Math.sin(w.t * 22) * Math.exp(-w.t * 5) * 0.16; o.scale.set(w.s * (1 - k), w.s * (1 + k), w.s * (1 - k)); if (w.t > 1.1) { o.scale.setScalar(w.s); wob.delete(o); } }
  if (fire > 0) { fire -= dt; if (Math.random() < dt * 2.6) { rockets.burst(V((Math.random() - 0.5) * 70, 26 + Math.random() * 16, 5 - Math.random() * 25), 130, [PARTY[Math.floor(Math.random() * 6)], PARTY[Math.floor(Math.random() * 6)]], 15, 2, 4); sfx.boom(); } }
  santaStory(dt);
  if (starT > 0) { starT -= dt; const k = 1 - starT / 2.4; star.visible = starT > 0; camera.getWorldDirection(tmp).setY(0).normalize(); const r = V(-tmp.z, 0, tmp.x); star.position.copy(camera.position).addScaledVector(tmp, 90).addScaledVector(r, -50 + 100 * k); star.position.y += 46 - 22 * k; rockets.burst(star.position, 3, ['#fff2c0', '#9fd4ff'], 1.5, 0.9, 1); }
  sparks.update(dt); rockets.update(dt); updatePuffs(dt); cameraWork(dt); updateSnow(time, dt); world.update(time, dt, camera);
  guide();
  world.darks.forEach(d => (d.visible = filming() || !(view === 1 || view === 2)));
  const c = playing && (!filming() || cine.stage === 'open') ? train.loco.group.position : tmp.set(0, 0, 30); sun.target.position.set(Math.round(c.x / 4) * 4, Math.round(c.y / 4) * 4, Math.round(c.z / 4) * 4); sun.position.copy(sun.target.position).addScaledVector(SUN, 75);
}

// Finishing: contact shadows, glow, then a gentle colour grade. Quality steps
// down by itself if the device cannot keep up.
const touch = matchMedia('(pointer: coarse)').matches; let quality = touch ? 1.5 : 1.75, ratio = 1;
const sharp = () => Math.max(Math.min(1, devicePixelRatio), Math.min(devicePixelRatio, quality, Math.sqrt(2.6e6 / (innerWidth * innerHeight)))); // no more than 2.6 million pixels
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
const ao = new GTAOPass(scene, camera, 4, 4); ao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.4, thickness: 1, scale: 1.25, samples: 12 }); ao.blendIntensity = 0.85; ao.enabled = !touch;
const aoSize = ao.setSize.bind(ao); ao.setSize = (w, h) => aoSize(Math.ceil(w / 2), Math.ceil(h / 2)); // half resolution is plenty for soft shadows
{ // Glows, fur and sky must not cast contact shadows
  const hide = [];
  const name = '_overrideVisibility' in ao ? '_overrideVisibility' : 'overrideVisibility', back = name.replace('override', 'restore').replace('_O', '_o'), o1 = ao[name].bind(ao), o2 = ao[back].bind(ao);
  ao[name] = () => { o1(); hide.length = 0; scene.traverse(o => { if ((o.isSprite || o.userData.noAO) && o.visible) { o.visible = false; hide.push(o); } }); };
  ao[back] = () => { o2(); hide.forEach(o => (o.visible = true)); };
}
composer.addPass(ao);
// One invalid pixel would be smeared into a black square by the glow, so drop any here
composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 u; void main(){ vec3 c=texture2D(tDiffuse,u).rgb; bool ok=c.r>=0.&&c.g>=0.&&c.b>=0.&&c.r<1e4&&c.g<1e4&&c.b<1e4; gl_FragColor=vec4(ok?min(c,vec3(12.)):vec3(0.),1.); }' }));
const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.42, 0.55, 1.25); { const size = bloom.setSize.bind(bloom); bloom.setSize = (w, h) => size(w / 2, h / 2); } composer.addPass(bloom); composer.addPass(new OutputPass());
composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 u; void main(){ vec3 c=texture2D(tDiffuse,u).rgb; float l=dot(c,vec3(.3,.59,.11));
    c=mix(vec3(l),c,1.12); c=mix(c,c*c*(3.-2.*c),.22); c*=1.-.30*smoothstep(.45,.95,length((u-.5)*vec2(1.05,1.))); gl_FragColor=vec4(c,1.); }` }));
const lens = () => (camera.aspect < 0.8 ? 62 : view === 2 && !filming() ? 64 : 50);
function resize() {
  ratio = sharp();
  renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); composer.setPixelRatio(ratio); composer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.fov = lens(); camera.updateProjectionMatrix(); puffMesh.material.uniforms.h.value = innerHeight * ratio / (2 * Math.tan(camera.fov * Math.PI / 360));
}
addEventListener('resize', resize); resize();
// Full speed only while something is happening: 60 pictures a second when driving, 30 when
// parked or on the menus, 12 when another window is in front.
let last = performance.now(), slow = 0, touched = 0, front = document.hasFocus();
for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel']) addEventListener(e, () => (touched = performance.now()), { passive: true, capture: true });
addEventListener('focus', () => (front = true)); addEventListener('blur', () => (front = false));
const pace = now => { const moving = playing && (flight || cine || Math.abs(train.speed) > 0.1); return moving ? (front ? 60 : 30) : !front && !look.active ? 12 : now - touched < 1200 && playing ? 60 : 30; };
renderer.setAnimationLoop(now => {
  const fps = pace(now); if (now - last < 1000 / fps - 3) return;
  const raw = (now - last) / 1000; last = now; step(Math.min(raw, 0.1)); if (shadowTick++ % 2 === 0) renderer.shadowMap.needsUpdate = true; composer.render();
  if (fps === 60 && raw < 0.2) slow = raw > 0.024 ? slow + 1 : Math.max(0, slow - 2);
  if (slow > 75) { slow = 0; if (ao.enabled) ao.enabled = false; else if (ratio > 1) { quality = Math.max(1, ratio - 0.35); resize(); } }
});
if (!save.asked) setTimeout(() => { nameTime(true); if (navigator.mediaDevices?.getUserMedia) prepareEar(() => {}); }, 300); // get ready behind the title
$('#play').disabled = false; setLever(0);
loadVoices(save.name, (state, p) => {
  const v = $('#voices'); v.hidden = state === 'ready'; v.style.setProperty('--p', p * 100 + '%'); v.querySelector('span').textContent = state === 'failed' ? 'Voices could not load' : 'Teaching everyone to talk…'; if (state === 'failed') setTimeout(() => (v.hidden = true), 5000);
});
window.game = { roll, setView, locked, slopeHere, atPlatform, get view() { return view; }, get upcoming() { return upcoming; }, choose, fly, land, steer, pace, get flight() { return flight; }, bunny, wild, step, train, path, friends, world, setLever, setSwitch, switches, save, look, scene, camera, renderer, composer, ao, bloom, audio, claus, say, findName, findAnswer, setName, whenReady, hasLine, nameTime, findCommand, command, talk, hands, HandSignals, transcribe, prepareEar, get quality() { return { ao: ao.enabled, ratio }; }, get cine() { return cine; }, get lever() { return lever; } };

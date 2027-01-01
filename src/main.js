import * as THREE from 'three';
import { nearFadeOn, glowTexture, ball, rand, glow, Kit, box, cyl, smooth } from './kit.js';
import { segs, switches, Path, buildTrack, buildRails } from './track.js';
import { buildWorld, ground, POND, SUN, skyMat } from './world.js';
import { Train, PAINTS, LEN } from './train.js';
import { ANIMALS, animate } from './animals.js';
import * as audio from './audio.js';
import { sfx } from './audio.js';
import { LINES, voicesFor, nameTime, forget, loadVoices, say, hasLine, setName, whenReady } from './voice.js';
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
import { Flight, HOMES } from './flight.js';
import { engineOf, carriageOf, STYLES } from './trains.js';
import { buildMountain, STOPS, T_IN, T_OUT, K_IN, K_OUT } from './mountain.js';
import { buildThai } from './thai.js';
import { china } from './china.js';
import { canada } from './canada.js';
import { california } from './california.js';
import { ukraine } from './ukraine.js';
import { japan } from './japan.js';
import { moon, buildMoonport, HOME as MOON_HOME, PORT as MOON_PORT } from './moon.js';
import { Rocket, EARTH } from './rocket.js';
import { Bud } from './bud.js';
import { Drill } from './drill.js';
import { core, buildDrillPort, HOME as CORE_HOME, PORT as CORE_PORT, JINGLE as DRILL_STOP } from './core.js';
import { garden, HOME as GARDEN_HOME, PORT as GARDEN_PORT } from './garden.js';
import { norway } from './norway.js';
import { atOnce } from './scenery.js';
import { worldMap } from './world-map.js';
import { Ferry, SkyRide } from './voyages.js';
import { skyFloor } from './world.js';
import { ridge } from './terrain.js';
import { GIFTS, nextGift } from './gifts.js';
import { FlyPast } from './fly-past.js';
import { engineer } from './train.js';
import { headCamera } from './head-camera.js';
import { playtime, parentsPage } from './parents.js';
import { keyMap } from './key-map.js';
import { savedGames, adopt, renamed } from './games.js';

const $ = s => document.querySelector(s), V = (x, y, z) => new THREE.Vector3(x, y, z);
const SNOW_NAMES = ['fox', 'penguin', 'bear', 'owl', 'reindeer'], SPEEDS = { '-1': -3, 0: 0, 1: 4, 2: 7.5, 3: 11 }, LABEL = { '-1': 'Backwards', 0: 'Stop', 1: 'Slow', 2: 'Medium', 3: 'Fast' };
const save = { riders: [], done: false, thai: { riders: [], done: false }, china: { riders: [], done: false }, canada: { riders: [], done: false }, california: { riders: [], done: false }, ukraine: { riders: [], done: false }, norway: { riders: [], done: false }, japan: { riders: [], done: false }, moon: { riders: [], done: false }, garden: { riders: [], done: false }, core: { riders: [], done: false }, land: 'snow', gifts: [], name: '', asked: false, paint: PAINTS[0], ...(() => { try { return JSON.parse(localStorage.jingle ?? '{}'); } catch { return {}; } })() };
save.garden.riders = renamed(save.garden.riders); let wiped = false; const store = () => { if (wiped) return; try { localStorage.jingle = JSON.stringify(save); } catch {} };

// --- Scene -----------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ canvas: $('#view'), antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; let shadowTick = 0;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#b99ac6', 60, 300);
const camera = new THREE.PerspectiveCamera(50, 1, 0.3, 700);
const hemi = new THREE.HemisphereLight('#a3b8ff', '#c9b4dc', 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffd9a8', 2.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05;
Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 160 }); scene.add(sun, sun.target);

// Reflections of the evening sky on brass, paint and ice
{
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 20), skyMat)); s.children[0].material = skyMat;
  const l = new THREE.Mesh(ball(16), new THREE.MeshBasicMaterial({ color: new THREE.Color(14, 9, 5) })); l.position.copy(SUN).multiplyScalar(80); s.add(l);
  const g = new THREE.Mesh(new THREE.CircleGeometry(90, 32), new THREE.MeshBasicMaterial({ color: '#b9b2dd' })); g.rotation.x = -Math.PI / 2; g.position.y = -12; s.add(g);
  const p = new THREE.PMREMGenerator(renderer); var eveningSky = p.fromScene(s, 0.02).texture; skyMat.uniforms.day.value = 1; g.material.color.set('#b9c79a'); var morningSky = p.fromScene(s, 0.02).texture; skyMat.uniforms.day.value = 0; scene.environment = eveningSky; scene.environmentIntensity = 0.55; p.dispose();
}

const tappable = [], snowG = new THREE.Group(), caveG = new THREE.Group(), thaiG = new THREE.Group(); scene.add(snowG, caveG, thaiG);
buildTrack(snowG, thaiG, scene, tappable); switches.filter(s => s.post).forEach(s => (s.post.userData.tap = 'switch', s.post.userData.sw = s));
const world = buildWorld(scene, snowG, tappable), mountain = buildMountain(scene, caveG), thai = buildThai(thaiG, tappable);
/** Every land: its train, its friends, its rails, its light. `swaps` are the stations where the engineer changes trains. */
const lands = {
  snow: { title: ['Jingle', 'the Christmas train'], who: 'jingle', names: SNOW_NAMES, group: snowG, stops: world.stops, station: world.station, home: HOMES.snow, prog: save, paints: PAINTS, start: () => new Path(segs.A, world.station.s + 5), goal: 'To the big tree!', beam: V(0, 0, 25), swaps: [{ ...STOPS.jingle, to: 'thai' }] },
  thai: { title: ['Mali', 'the train from Thailand'], who: 'mali', names: ['elephant', 'gibbon', 'buffalo', 'hornbill', 'cat'], group: thaiG, stops: thai.stops, station: thai.station, home: HOMES.thai, prog: save.thai, paints: STYLES.mali.paints, start: () => new Path(STOPS.mali.seg, STOPS.mali.s), goal: 'To the river!', beam: V(thai.station.pos.x, 0, thai.station.pos.z + 14), swaps: [{ ...STOPS.mali, to: 'snow' }], place: thai, icon: '🏮' },
};
const FAR = { china, canada, california, ukraine, norway, japan, moon, garden, core }; // lands that are built when she comes near
for (const [id, f] of Object.entries(FAR)) { lands[id] = { ...f, id, far: true, prog: save[id], paints: STYLES[f.who].paints, home: HOMES[id], swaps: [] }; for (const q of f.swaps) lands[q.from ?? id].swaps.push(q); }
const raising = new Set(); // lands being built right now
const built = () => Object.values(lands).filter(l => l.train);
const giveTrain = (id, l, engine, cars = []) => { l.id = id; l.path = l.start(); l.train = id === 'snow' ? new Train(scene, l.path, save.paint) : new Train(scene, l.path, l.prog.paint ?? l.paints[0], () => engine ?? engineOf(l.who), i => cars[i] ?? carriageOf(l.who, i)); l.train.mine(false); l.train.show(false); l.train.loco.group.userData.land = id; tappable.push(l.train.loco.group); for (const w of l.train.wagons) { w.group.userData.tap = 'loco'; w.group.userData.land = id; } };
giveTrain('snow', lands.snow); giveTrain('thai', lands.thai);
const voyages = { ferry: new Ferry(scene), aurora: new SkyRide(scene, segs.vU, segs.vU.nearest(-333, 420), segs.uY, segs.uY.nearest(52, 349), { rider: 'canada', far: 'ukraine', seconds: 36, lines: ['lights', 'top'], ways: [[[95, 16, 352], [122, 40, 374], [108, 62, 404], [40, 74, 428], [-60, 78, 440], [-180, 72, 452], [-300, 52, 458], [-395, 35, 452], [-432, 25, 437], [-420, 17, 424]], [[-285, 20, 421], [-235, 42, 428], [-180, 66, 432], [-125, 72, 418], [-85, 58, 392], [-50, 32, 366], [-20, 10, 352]]] }),
  sleigh: new SkyRide(scene, segs.nS, segs.nS.nearest(57, 836), segs.EY, segs.EY.nearest(71, 81), { rider: 'norway', far: 'snow', seconds: 46, lines: ['reindeer', 'stars'], deer: true, ways: [[[92, 9, 75], [104, 22, 58], [98, 38, 36], [74, 52, 18], [40, 62, 14], [4, 70, 40], [-18, 76, 100], [-24, 78, 200], [-20, 80, 420], [-30, 78, 620], [-66, 64, 760], [-84, 44, 812], [-66, 24, 835], [-34, 12, 836]], [[92, 13, 829], [116, 30, 806], [116, 48, 770], [92, 62, 720], [60, 74, 620], [24, 80, 440], [0, 80, 280], [-30, 76, 190], [-66, 64, 140], [-80, 50, 106], [-64, 36, 86], [-38, 22, 81], [-12, 9.5, 81]]] }),
  rocket: new Rocket(scene, camera, MOON_HOME, MOON_PORT), bud: new Bud(scene, camera, GARDEN_HOME, GARDEN_PORT), drill: new Drill(scene, camera, CORE_HOME, CORE_PORT),
  cranes: new SkyRide(scene, segs.jV, segs.jV.nearest(-654, -102), segs.vY, segs.vY.nearest(-490, 615), { rider: 'japan', far: 'canada', seconds: 42, lines: ['paper', 'thousand'], cranes: true, ways: [[[-448, 12, 607], [-428, 22, 580], [-444, 30, 540], [-500, 34, 480], [-580, 36, 380], [-650, 38, 240], [-720, 36, 90], [-772, 30, -20], [-790, 22, -72], [-764, 13, -100], [-730, 8.5, -103]], [[-612, 13, -98], [-584, 23, -72], [-582, 32, -20], [-612, 38, 90], [-660, 40, 240], [-672, 36, 400], [-656, 28, 520], [-622, 18, 590], [-580, 10, 613]]] }) }, BEYOND = ['canada', 'california', 'ukraine', 'norway'];
let land = lands.snow, train = land.train, path = land.path; const jingle = lands.snow.train, P = () => land.prog;
// Where she begins: Christmas time belongs to Jingle; otherwise where she left off, and newcomers start inside the mountain
export const christmas = d => { const m = d.getMonth() + 1, n = d.getDate(); return (m === 12 && n >= 15) || (m === 1 && n <= 7); };
const today = new URLSearchParams(location.search).get('date'), date = today ? new Date(today + 'T12:00') : new Date(), xmas = christmas(date), season = date.getFullYear() - (date.getMonth() < 6 ? 1 : 0);
// The first start of a Christmas season is with Jingle; every other start goes on exactly where she left off
const newSeason = xmas && save.season !== season, startLand = newSeason || !lands[save.land] ? 'snow' : save.land; if (newSeason) { save.season = season; save.land = 'snow'; save.pos = null; save.at = ''; store(); }
const leftOff = save.pos && save.pos[0] === startLand && segs[save.pos[1]] ? new Path(segs[save.pos[1]], Math.min(save.pos[2], segs[save.pos[1]].length - 0.1)) : null;
/** Remember the spot on the rails. Flights and finales end where they began. */
function bookmark() { if (!playing || flight || cine) return; const e = path.locate(path.d); save.pos = [land.id, e.seg.name, Math.round((path.d - e.start) * 10) / 10]; store(); }
setInterval(bookmark, 4000); addEventListener('pagehide', bookmark); document.addEventListener('visibilitychange', bookmark);
if (leftOff && startLand !== 'snow') lands[startLand].start = () => leftOff; if (leftOff && lands[startLand].train) lands[startLand].path = lands[startLand].train.path = leftOff; path = land.path;
if (BEYOND.includes(startLand)) { voyages.ferry.set(1); lands.thai.train.carry = voyages.ferry.carry; } if (['ukraine', 'norway'].includes(startLand)) voyages.aurora.set(1); if (!['moon', 'garden'].includes(startLand)) voyages.rocket.set(1); if (startLand !== 'garden') voyages.bud.set(1); if (startLand !== 'core') voyages.drill.set(1); buildMoonport(snowG); buildDrillPort(snowG);
if (!leftOff && startLand === 'snow' && !xmas && (save.at === 'station' || (!save.asked && !save.riders.length))) lands.snow.path = path = land.train.path = new Path(STOPS.jingle.seg, STOPS.jingle.s);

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
santa.scale.setScalar(1.35); santa.visible = false; gift.visible = false; claus.position.set(0, 0.35, 0.25); santa.add(claus); snowG.add(santa, gift); tappable.push(claus, gift, santa); santa.userData.tap = 'santa';
const FLIGHT = new THREE.CatmullRomCurve3([V(-95, 62, 60), V(-20, 40, -10), V(48, 36, 5), V(38, 30, -34), V(2, 21, -40), V(-12.5, 10, -14), V(-12.5, 2.2, 10), LAND]);
function santaStays() { snowG.attach(claus); claus.position.copy(SPOT); claus.rotation.set(0, FACE, 0); claus.scale.setScalar(1.35); santa.visible = true; santa.position.copy(LAND); santa.rotation.set(0, 0, 0); santa.userData.halo.visible = false; }
const star = glow('#fff2c0', 14, 1); star.visible = false; star.material.fog = false; scene.add(star); let starT = 0;

// When everyone is aboard, a beam of light and a bouncing arrow mark the village
const beam = new THREE.Mesh(new THREE.CylinderGeometry(5, 2.6, 120, 32, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 } },
  vertexShader: 'varying vec2 u; varying float e; void main(){ u=uv; vec4 p=modelViewMatrix*vec4(position,1.); e=abs(dot(normalize(normalMatrix*normal),normalize(p.xyz))); gl_Position=projectionMatrix*p; }',
  fragmentShader: 'varying vec2 u; varying float e; uniform float t; void main(){ float a=clamp(1.-u.y,0.,1.)*clamp(e,0.,1.)*(.5+.1*sin(t*3.)); gl_FragColor=vec4(1.,.78,.32,a); }' }));
beam.position.set(0, 60, 25); beam.visible = false; beam.userData.noAO = true; beam.raycast = () => {}; scene.add(beam);
const pointer = new Kit().add(new THREE.ConeGeometry(1.5, 2.2, 24), '#ffcf3d', 0, 0, 0, { r: [Math.PI, 0, 0] }).add(cyl(0.6, 0.6, 1.8), '#ffcf3d', 0, 1.9).mesh(); pointer.visible = false; scene.add(pointer);
const giftArrow = pointer.clone(); giftArrow.scale.setScalar(0.4); scene.add(giftArrow);

// --- Friends ---------------------------------------------------------------
const makeFriends = l => l.names.map((name, i) => {
  const stop = l.stops.find(s => s.name === name), mesh = ANIMALS[name](); mesh.userData.tap = 'friend'; mesh.userData.name = name;
  const beacon = glow('#ffd34d', 7, 0.5); beacon.position.set(0, 1.2, 0); mesh.add(beacon);
  l.group.add(mesh); mesh.position.copy(stop.pos); mesh.rotation.y = stop.angle; mesh.scale.setScalar(1.15); tappable.push(mesh);
  return { name, stop, mesh, beacon, state: 'wait', t: 0, joy: 0, phase: i * 1.3, land: l };
});
for (const l of built()) l.friends = makeFriends(l);
let friends = land.friends;
const F = n => friends.find(f => f.name === n);
function seat(f, i) { f.state = 'ride'; f.wagon = i; f.land.train.wagons[i].seat.add(f.mesh); f.mesh.position.set(0, 0, 0); f.mesh.rotation.set(0, 0, 0); f.beacon.visible = false; if (f.land === land) audio.layers.add(f.name); }
// Snowflake waits on the summit, and shares the last wagon once rescued
const bunny = { name: 'bunny', stop: world.wild.stop, mesh: ANIMALS.bunny(), state: 'wait', t: 0, joy: 0 }; bunny.mesh.scale.setScalar(1.15); bunny.mesh.position.copy(bunny.stop.pos); bunny.mesh.rotation.y = bunny.stop.angle; bunny.beacon = glow('#ffd34d', 7, 0.5); bunny.beacon.position.y = 1.2; bunny.mesh.add(bunny.beacon); bunny.mesh.userData.tap = 'bunny'; snowG.add(bunny.mesh); tappable.push(bunny.mesh);
const badge = world.wild.star; badge.scale.setScalar(0.42); badge.position.set(0, 3.02, 2.35); jingle.loco.body.add(badge); badge.visible = !!save.star;
function seatBunny() { bunny.state = 'ride'; jingle.wagons.at(-1).seat.add(bunny.mesh); bunny.mesh.scale.setScalar(0.62); bunny.mesh.position.set(0.5, 0, -0.95); bunny.mesh.rotation.set(0, 0.3, 0); bunny.beacon.visible = false; }
if (save.bunny) seatBunny();
const seatAll = l => { l.prog.riders = l.prog.riders.filter((n, i, a) => l.names.includes(n) && a.indexOf(n) === i); l.prog.riders.forEach((n, i) => seat(l.friends.find(f => f.name === n), i)); }; built().forEach(seatAll); world.lit = save.riders.length;

// --- Pictures for the buttons, taken from the real 3D world ------------------
/** While she drives, pictures are taken beside the screen, not on it, and arrive a moment later. */
const film = new THREE.WebGLRenderTarget(320, 220, { type: THREE.HalfFloatType, samples: 4 }), print = new THREE.WebGLRenderTarget(320, 220), develop = new OutputPass();
function pictureSoon(key, sc, cam) {
  const w = 320, h = 220, was = renderer.getRenderTarget(), px = new Uint8Array(w * h * 4); cam.aspect = w / h; cam.updateProjectionMatrix(); renderer.setRenderTarget(film); renderer.render(sc, cam); develop.render(renderer, print, film); renderer.setRenderTarget(was);
  renderer.readRenderTargetPixelsAsync(print, 0, 0, w, h, px).then(() => { const c = document.createElement('canvas'), x = c.getContext('2d'), im = x.createImageData(c.width = w, c.height = h); for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); x.putImageData(im, 0, 0); pics[key] = c.toDataURL(); guide.shown = null; document.querySelectorAll(`[data-pic="${key}"]`).forEach(i => (i.src = pics[key])); }).catch(() => {});
}
function picture(sc, cam, w, h) { renderer.setPixelRatio(1); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); renderer.render(sc, cam); return renderer.domElement.toDataURL(); }
const pics = {}; let shoot, portrait;
{
  const c = new THREE.PerspectiveCamera(28, 1, 0.1, 600), s = new THREE.Scene(); s.add(new THREE.HemisphereLight('#ffffff', '#d8c4ff', 2.6)); const d = new THREE.DirectionalLight('#fff', 1.6); d.position.set(2, 4, 5); s.add(d);
  c.position.set(0.7, 1.75, 4.4); c.lookAt(0, 1.38, 0); renderer.setClearAlpha(0);
  for (const n of [...Object.values(lands).flatMap(l => l.names), 'bunny']) { const a = ANIMALS[n](); s.add(a); pics[n] = picture(s, c, 160, 160); s.remove(a); }
  const shot = (key, from, to, soon) => { c.fov = 50; c.position.copy(from); c.lookAt(to); sun.position.copy(to).addScaledVector(SUN, 75); sun.target.position.copy(to); sun.target.updateMatrixWorld(); if (soon) pictureSoon(key, scene, c); else pics[key] = picture(scene, c, 320, 220); };
  portrait = (l, soon) => { renderer.setClearAlpha(0); const T = l.train, g = T.loco.group, spots = [...g.children]; const box = new THREE.Group(); s.add(box); for (const x of spots) if (!x.isLight && x.type !== 'Object3D') box.add(x); T.mine(false); c.fov = 30; c.position.set(6.5, 4.4, 10); c.lookAt(0, 2, 0.4); if (soon) pictureSoon(l.who, s, c); else pics[l.who] = picture(s, c, 260, 200); for (const x of [...box.children]) g.add(x); s.remove(box); }; built().forEach(l => portrait(l));
  thaiG.visible = caveG.visible = false; world.update(0, 0, c); lands.snow.friends.forEach(f => (f.mesh.visible = false)); lands.thai.friends.forEach(f => (f.mesh.visible = false));
  shot('B0', V(62, 9, 26), V(47, 2, 4)); shot('B2', V(76, 9, -4), V(54, 1, -19)); shot('E', V(40, 11, 100), V(60, 2, 85)); shot('E0', V(40, 11, 100), V(60, 2, 85)); shot('V', V(84, 9, 84), V(118, 4, 112)); shot('B1b', V(POND.x + 3, 11, POND.z + 24), V(POND.x, 0, POND.z)); shot('M', V(38, 11, -46), V(28, 13, -72)); shot('B1', V(POND.x + 3, 11, POND.z + 24), V(POND.x, 0, POND.z)); shot('D0', V(-40, 11, 8), V(-46, 3, -14)); shot('D1', V(-54, 13, -4), V(-73, 3, -28));
  shot('A', V(-24, 12, 52), V(2, 4, 25)); mountain.darks.forEach(d => (d.visible = false)); snowG.visible = false; caveG.visible = true; const f1 = segs.T.frame(T_IN + 52), f2 = segs.K1.frame(K_OUT - 30); hemi.intensity = 2.2; shot('T', f1.pos.clone().addScaledVector(f1.tan, -13).setY(4.5), f1.pos.clone().setY(3.6)); shot('K1', f2.pos.clone().addScaledVector(f2.tan, -14).setY(4.5), f2.pos.clone().setY(4.4)); hemi.intensity = 1.25;
  caveG.visible = false; thaiG.visible = true; const fog = scene.fog; scene.fog = null; const back = new THREE.Color('#bfe6f2'); scene.background = back; skyMat.uniforms.day.value = 1; world.heavens.at(c, 0, 1); shot('K2', V(-347, 11, -30), V(-355, 1, 8)); shot('K3', V(-398, 17, 62), V(-428, 3, 2)); shot('K3b', V(-396, 12, 74), V(-372, 1, 46)); shot('K7', V(-392, 15, 62), V(-358, 2, 92)); shot('K6', V(-352, 26, -52), V(-380, 22, -112)); shot('K5', V(-268, 13, 26), V(-300, 1, -8)); scene.background = null; scene.fog = fog; skyMat.uniforms.day.value = 0; snowG.visible = true;
  for (const l of built()) l.friends.forEach(f => (f.mesh.visible = true));
  /** Card pictures of a land that has just been built. */
  shoot = (l, [k, a, b], soon) => { const seen = [snowG, thaiG, caveG, ...built().map(k => k.group)].map(g => [g, g.visible]); seen.forEach(([g]) => (g.visible = false)); l.group.visible = true; l.friends.forEach(f => (f.mesh.visible = false)); const { near, far } = scene.fog, bg = scene.background; scene.fog.near = 5e4; scene.fog.far = 1e5; /* clear air, but the same kind of surface */ scene.background = new THREE.Color(l.light.fog); shot(k, V(...a), V(...b), soon); scene.background = bg; Object.assign(scene.fog, { near, far }); seen.forEach(([g, v]) => (g.visible = v)); l.friends.forEach(f => (f.mesh.visible = true)); };
}

// --- HUD -------------------------------------------------------------------
let slots = {}, treeSlot; const GOALS = { snow: '<svg viewBox="0 0 24 24" aria-label="Christmas tree"><path d="M12 1l5 7h-2.5l4 5.5H16l4.5 6H14v3.5h-4V19.5H3.5l4.5-6H5.5l4-5.5H7z"/></svg>' };
function buildSlots() { slots = {}; $('#friends').textContent = ''; for (const n of land.names) { const d = document.createElement('div'); d.innerHTML = `<img alt="${n}" src="${pics[n]}">`; $('#friends').append(d); slots[n] = d; } treeSlot = document.createElement('div'); treeSlot.innerHTML = GOALS[land.id] ?? `<span aria-label="The big party">${land.icon}</span>`; $('#friends').append(treeSlot); }
function refresh() { for (const n of land.names) slots[n].className = P().riders.includes(n) ? 'on' : ''; treeSlot.className = P().done ? 'on' : P().riders.length === 5 ? 'go' : ''; $('#again').hidden = !P().done; }
buildSlots(); refresh();

let lever = 0;
const leverEl = $('#lever'), marks = [...leverEl.querySelectorAll('li')];
function setLever(v) {
  if (day.tired) v = 0; // the train is going to sleep
  if ((cine?.stage === 'change' || cine?.stage === 'voyage') && v) { if (cine.stage === 'voyage') cine.v.play(); return; }
  if (v === 0) { roll.on = false; roll.rest = 0; }
  if (flight) v = Math.max(1, v); v = Math.max(-1, Math.min(3, v)); if (v !== lever) { easy = 0; if (playing) sfx.click(); } lever = v;
  leverEl.querySelector('b').style.top = 10 + (3 - v) * 20 + '%'; marks.forEach((m, i) => m.classList.toggle('sel', 3 - i === v));
  leverEl.setAttribute('aria-valuenow', v); leverEl.setAttribute('aria-valuetext', LABEL[v]);
}
const leverAt = e => { look.yield(); const r = leverEl.querySelector('.slot').getBoundingClientRect(); setLever(3 - Math.max(0, Math.min(4, Math.floor((e.clientY - r.top) / r.height * 5)))); };
leverEl.onpointerdown = e => { leverEl.setPointerCapture(e.pointerId); leverAt(e); }; leverEl.onpointermove = e => { if (leverEl.hasPointerCapture(e.pointerId)) leverAt(e); };

let flash = 0, snap = true, whistling = false, whistleT = [], whistleHead = false;
function whistle(on) {
  if (on === whistling || (on && !playing)) return; whistling = on; audio.whistle(on, land.who); if (on && !cine) land.place?.whistle?.() && sfx.dots(); if (on && land === lands.moon && !cine) { flash = 1.6; setTimeout(() => sfx.radio(), 350); } // no air, no sound: she blinks her lights, and the friends answer by radio
  if (on && land === lands.snow) { if (save.bell) sfx.golden(); if (save.gifts.includes('birds')) setTimeout(sfx.birds, 250); } $('#whistle').classList.toggle('down', on); if (!on) return;
  const t = performance.now(); whistleT = [...whistleT.filter(x => t - x < 4500), t]; friends.forEach(f => (f.joy = 1));
  if (cine?.stage === 'voyage') cine.v.play(); else if (whistleT.length >= 3) { whistleT = []; shootingStar(); }
  const p = train.loco.group.position; if (land.place?.horn?.(p, sfx) && land === lands.thai) sfx.trumpet(); if (Math.hypot(p.x - 17, p.z + 42) < 17 && world.yetiT <= 0) { world.yetiT = 7; say('yeti'); }
}
$('#whistle').onpointerdown = e => { $('#whistle').setPointerCapture(e.pointerId); whistle(true); }; $('#whistle').onpointerup = $('#whistle').onpointercancel = () => whistle(false);

const cards = [0, 1].map(i => { const b = document.createElement('button'); b.onclick = () => choose(i); $('#switch').append(b); return b; }); let upcoming = null;
/** Rails cannot move under a train: a choice made then waits until the last wagon is past. */
const locked = sw => !flight && path.list.some((e, i) => e.seg === sw.from && path.list[i + 1]);
function setSwitch(sw, i) { if (locked(sw)) { sw.wish = i; return; } sw.wish = undefined; if (sw.state !== i) { sw.state = i; playing && sfx.click(); } showSwitches(); }
function choose(i) { if (upcoming) setSwitch(upcoming, i); }
function showSwitches() {
  for (const sw of switches) if (sw.arrows) { sw.arrows.forEach((a, i) => (a.visible = sw.state === i)); sw.arrow.rotation.y = sw.state ? -0.7 : 0.7; }
  if (upcoming) cards.forEach((b, i) => {
    const seg = upcoming.options[i], who = [...friends, ...(land === lands.snow ? [bunny] : [])].find(f => f.state === 'wait' && f.stop.seg === seg);
    b.style.backgroundImage = `url(${pics[seg.name]})`; b.setAttribute('aria-pressed', upcoming.state === i); b.setAttribute('aria-label', (i ? 'Right' : 'Left') + (who ? ' to ' + who.name : '')); b.innerHTML = who ? `<img alt="" src="${pics[who.name]}">` : '';
  });
}
showSwitches();

const paints = $('#paints'), paintOf = () => (land === lands.snow ? save.paint : P().paint ?? land.paints[0]);
function buildPaints() { paints.textContent = ''; land.paints.forEach((c, i) => { const b = document.createElement('button'); b.style.background = c; b.setAttribute('aria-label', 'Paint ' + (i + 1)); b.setAttribute('aria-pressed', c === paintOf()); b.onclick = () => { P().paint = c; store(); train.setPaint(c); sfx.ding(); sparks.burst(train.loco.group.position.clone().setY(3), 40, [c, '#ffffff'], 5, 0.9, 3); [...paints.children].forEach(x => x.setAttribute('aria-pressed', x === b)); }; paints.append(b); }); }
buildPaints();
$('#paint').onclick = () => { paints.hidden = !paints.hidden; $('#paint').setAttribute('aria-expanded', !paints.hidden); };
// Follow, on top of the cab, inside the cab, from the sky
const VIEWS = ['Following', 'On top', 'In the cabin', 'From the sky'];
let view = 0; $('#cam').onclick = () => setView(filming() ? view : (view + 1) % 4);
function setView(v) { if (filming()) cine.own = true; view = v; orbit.yaw = orbit.pitch = 0; train.setInside(view === 2); if (view === 2 || view === 3) snap = true; $('#cam').setAttribute('aria-label', 'Change view. Now: ' + VIEWS[view]); }
let muted = false; $('#sound').onclick = () => { muted = !muted; say.muted = muted; audio.setMuted(muted); $('#sound').setAttribute('aria-pressed', !muted); };
// Erase everything the game remembers, after an "Are you sure?" answered by tap or voice
const eraseBox = $('#erase'), askErase = () => { if (eraseBox.open) return; eraseBox.showModal(); setLever(0); say('erase', { now: true }); };
const eraseAll = async () => { talk.stop(); wiped = true; try { await forget(save.name); } catch {} try { localStorage.removeItem('jingle'); } catch {} location.reload(); };
$('#reset').onclick = askErase; $('#keep').onclick = () => eraseBox.close(); $('#sure').onclick = () => void eraseAll();
$('#again').onclick = () => { P().riders = []; P().done = false; store(); location.reload(); };
document.addEventListener('click', e => e.target.closest('button')?.blur());

// Off, only looking around, or driving the train too. The button goes through them in turn.
const HEAD = { off: 'Off', look: 'Look around', drive: 'Look and drive' }, headSeen = {}; let headMode = 'off'; const driving = () => headMode === 'drive';
function setHead(mode) {
  headMode = mode; if (mode === 'off' ? look.active : !look.active) look.toggle(); look.take(); look.yield(); if (mode !== 'off') { save.head = mode; store(); } showHead(look.state);
}
function showHead(s) {
  const b = $('#head'), next = { off: 'look', look: 'drive', drive: 'off' }[headMode]; b.dataset.mode = headMode; b.setAttribute('aria-label', `Head control (uses the camera). Now: ${HEAD[headMode]}. Press for: ${HEAD[next]}`);
  b.title = { off: 'Look around or drive with your head', starting: 'Starting the camera…', searching: 'Look straight ahead', tracking: driving() ? 'Look and drive with your head' : 'Look around with your head', lost: "I can't see your face", denied: 'Camera access was not allowed', error: 'Head tracking is unavailable', paused: 'Paused' }[s];
  const seen = ['searching', 'tracking', 'lost'].includes(s); if (seen && driving()) hands.start(); else if (s !== 'starting' || !driving()) hands.stop();
  if (s === 'tracking' && !headSeen[headMode]) { headSeen[headMode] = true; say(driving() ? 'head' : 'look'); }
}
const look = headCamera(s => {
  look.state = s; if (['off', 'error', 'denied'].includes(s)) headMode = 'off'; const b = $('#head'); b.dataset.s = s; b.setAttribute('aria-pressed', !['off', 'error', 'denied'].includes(s)); $('#center').hidden = !['tracking', 'lost', 'searching'].includes(s);
  showHead(s);
}); look.state = 'off';
$('#head').onclick = () => { setHead({ off: 'look', look: 'drive', drive: 'off' }[headMode]); told_you({ off: '😴', look: '👀', drive: '🚂' }[headMode]); }; $('#center').onclick = () => { look.center(); orbit.yaw = orbit.pitch = 0; };
// Hand signals share the head camera: a still palm stops the train, waving blows the whistle
const hands = handCamera(look.video, () => { if (playing && !pauseBox.open && lever !== 0) { setLever(0); told_you('✋'); } });
let toldT; function told_you(icon) { const e = $('#said'); e.textContent = icon; e.classList.add('up'); clearTimeout(toldT); toldT = setTimeout(() => e.classList.remove('up'), 900); }
const COMMANDS = {
  reset: ['🧹', askErase], stop: ['✋', () => setLever(0)], go: ['⬆️', () => setLever(Math.max(2, lever))], back: ['⬇️', () => setLever(-1)], faster: ['🚀', () => setLever(lever < 0 ? 1 : lever + 1)], slower: ['🐢', () => setLever(lever > 0 ? lever - 1 : 0)],
  follow: ['👁️', () => setView(0)], roof: ['🔝', () => setView(1)], cabin: ['🏠', () => setView(2)], above: ['☁️', () => setView(3)],
  world: ['🗺️', () => wmap.toggle()], fly: ['🪽', () => fly()], land: ['🛬', () => comeDown()], change: ['🔁', () => change()], tunnel: ['🚇', () => crossing(['thai', 'snow'], 0)], mountain: ['⛰️', () => { setSwitch(switches[0], 1); setSwitch(switches[8], 0); setSwitch(switches[2], 1); }], reindeer: ['🦌', toReindeer], moon: ['🚀', toMoon], garden: ['🌸', toGarden], core: ['🦕', toCore], left: ['👈', () => choose(0)], right: ['👉', () => choose(1)], tune: ['🎵', () => audio.nextSong()], whistle: ['🎺', () => { whistle(true); setTimeout(() => whistle(false), 900); }],
  puff: ['💨', () => { for (let i = 0; i < 9; i++) setTimeout(() => { sfx.chuff(0.9); puff(train.loco.group.localToWorld(train.loco.chimney.clone()), V(Math.random() * 2 - 1, 4.5 + Math.random() * 2, Math.random() * 2 - 1), 2.4, 2.6); }, (i % 3) * 90 + Math.floor(i / 3) * 420); }],
};
/** To the reindeer, who fly between Christmas and Norway. From elsewhere: the way that leads towards them. */
/** From Christmas land to the rocket; on the Moon, back to where it stands. */
function toMoon() { if (land === lands.snow) { setSwitch(switches[0], 1); setSwitch(switches[8], 1); setSwitch(switches[9], 0); } else if (land === lands.moon) { const sw = switches.find(q => q.land === 'moon' && q.cross === 'snow'); setSwitch(sw, sw.out); } else if (land === lands.garden) { const sw = switches.find(q => q.land === 'garden' && q.cross); setSwitch(sw, sw.out); } }
/** The Garden Planet lies behind the Moon: first the way to the rocket, then the way to the flower. */
function toGarden() { if (land === lands.moon) { setSwitch(switches.find(q => q.land === 'moon' && !q.cross), 0); const sw = switches.find(q => q.cross === 'garden'); setSwitch(sw, sw.out); } else if (land !== lands.garden) toMoon(); }
/** Down to the dinosaurs: the drill train stands beside the Christmas tunnel. In the middle of the Earth: the way up again. */
function toCore() { if (land === lands.core) { const sw = switches.find(q => q.land === 'core' && q.cross); setSwitch(sw, sw.out); } else crossing(['snow', 'thai']); }
function toReindeer() { for (const to of ['norway', 'snow']) { const sw = switches.find(q => (q.land ?? 'snow') === land.id && q.cross === to); if (!sw) continue; if (land === lands.snow) { setSwitch(switches[0], 1); setSwitch(switches[9], 1); } return setSwitch(sw, sw.out); } }
/** Set the way to a neighbour land. */
function crossing(to) { const sw = switches.find(q => (q.land ?? 'snow') === land.id && to.includes(q.cross)) ?? switches.find(q => (q.land ?? 'snow') === land.id && q.cross); if (sw) setSwitch(sw, sw.out); }
const command = c => { if (!playing || eraseBox.open || pauseBox.open || atDesk() || day.asleep) return; told_you(COMMANDS[c][0]); look.yield(); COMMANDS[c][1](); };
let talkTold = false;
const talk = voiceCommands({ onCommand: command, loud: () => whistling || audio.loudness() > 0.12, line: () => (say.speaker ? say.line : ''),
  onVoice: on => audio.soften(on ? 0.2 : talk.active ? 0.6 : 1), onMiss: text => { const t = text.replace(/\[[^\]]*\]|\([^)]*\)/g, '').trim(); if (/[a-z]/i.test(t) && t.split(/\s+/).length < 5) told_you('👂 ' + t); }, onState: (s, p) => {
  const b = $('#talk'); b.dataset.s = s; b.setAttribute('aria-pressed', !['off', 'error', 'denied'].includes(s));
  b.title = { off: 'Talk to Jingle', starting: `Learning to listen… ${Math.round((p ?? 0) * 100)}%`, listening: 'Say: go, stop, faster, slower, back, whistle, poof poof, new song', thinking: 'Thinking…', denied: 'The microphone was not allowed', error: 'I can’t listen right now' }[s];
  if (s === 'listening' && !talkTold) { talkTold = true; say('talk'); }
} });
talk.answer = text => { if (!eraseBox.open) return false; const a = findAnswer(text); if (a?.yes) void eraseAll(); else if (a?.no) eraseBox.close(); return true; };
$('#talk').hidden = !navigator.mediaDevices?.getUserMedia || !isSecureContext; $('#talk').onclick = () => (talk.active ? talk.stop() : void talk.start());

// --- Play time: how long she may play, see parents.js --------------------------
const day = { tired: false, asleep: false, evening: false, told: 0, wait: 0, t: 0, tick: 0, still: false, was: null }, sleepBox = $('#sleep'), parentsBox = $('#parents'), gamesBox = $('#games'), keysBox = $('#keys'), sunEl = $('#sun'), atDesk = () => parentsBox.open || gamesBox.open || keysBox.open; // a page is open, the world stands still
/** Nothing sounds while the page is hidden, the game is paused, a parent is at the settings, or the train is fast asleep. */
const hush = () => audio.suspend(document.hidden || pauseBox.open || atDesk() || (day.asleep && day.still));
/** Called for every picture with the real seconds since the last one. Half a second is soon enough to look at the clock. */
function playTime(sec) {
  if (atDesk()) return;
  if (playing && !pauseBox.open && !day.asleep && (lever !== 0 || filming() || look.active || talk.active || performance.now() - touched < 120000)) playtime.count(sec); // not when nobody is there
  day.t += sec; if ((day.tick += sec) < 0.5) return; const gone = day.tick; day.tick = 0; const left = playtime.left();
  if (day.asleep) { if (left > 0) return wakeUp(); if (look.active) look.toggle(); if (talk.active) talk.stop(); if (!day.still && day.t > 14 && !say.speaker) { day.still = true; hush(); } return; }
  const f = playtime.sun(); sunEl.hidden = f === null; if (f !== null) { sunEl.style.setProperty('--f', f.toFixed(3)); sunEl.classList.toggle('low', left <= 60); const label = `Play time left: about ${Math.ceil(left / 60)} minutes`; if (sunEl.getAttribute('aria-label') !== label) sunEl.setAttribute('aria-label', label); }
  day.evening = left <= 60; if (left > 300) day.told = 0; if (left > 0) day.tired = false;
  if (!playing) { if (left === 0 && !document.body.classList.contains('asking')) fallAsleep(); return; }
  if (left > 60 && left <= 300 && !day.told && !filming() && !pauseBox.open) { day.told = 1; say('sunset'); } if (left > 0 && left <= 60 && day.told < 2 && !filming() && !pauseBox.open) { day.told = 2; say('sleepy'); }
  if (left > 0) return;
  // Time is up. The train rolls to a stop; a flight, a voyage or a finale may end first, but no longer than two minutes
  if (!day.tired) { day.tired = true; day.wait = 0; wantSwap = null; flySoon = false; if (pauseBox.open) pauseBox.close(); } setLever(0); comeDown(); if (cine?.stage === 'gift' && cine.s > 6) skip();
  if ((day.wait += gone) > 120 || !(flight || cine || Math.abs(train.speed) > 0.1 || friends.some(q => q.state === 'hop') || bunny.state === 'hop')) fallAsleep();
}
const napping = on => { built().forEach(l => l.friends.forEach(f => (f.mesh.userData.nap = on))); bunny.mesh.userData.nap = on; };
function fallAsleep() {
  bookmark(); playtime.flush(); day.asleep = day.tired = day.evening = true; day.still = false; day.t = 0; whistle(false); held.clear(); fold(false); wmap.shut(); for (const d of [eraseBox, pauseBox]) if (d.open) d.close();
  day.was = { view, zoom: orbit.zoom, head: look.active ? headMode : null, talk: talk.active }; if (look.active) look.toggle(); talk.stop(); if (playing) { setView(0); orbit.yaw = 1.75; orbit.zoom = 0.72; } setLever(0); /* the camera drifts round to see the sleepers' faces */ napping(true); audio.setBand(false); if (playing) say('goodnight', { now: true });
  $('#snore span').textContent = save.name ? `Good night, ${save.name}!` : 'Good night!'; document.body.classList.add('asleep'); if (!sleepBox.open) sleepBox.showModal();
}
function wakeUp() {
  day.asleep = day.tired = day.evening = false; day.told = 0; napping(false); document.body.classList.remove('asleep'); sleepBox.close(); hush(); setLever(0); if (!playing) return;
  audio.setBand(true); setView(day.was.view); orbit.zoom = day.was.zoom; if (day.was.head) setHead(day.was.head); if (day.was.talk) void talk.start(); sfx.ding();
}
sleepBox.onclose = () => { if (day.asleep) sleepBox.showModal(); }; // Escape does not wake it
$('#snore').onclick = () => { if (day.t < 4) return; day.t = 0; day.still = false; audio.initAudio(); audio.setBand(false); hush(); sfx.snore(); setTimeout(() => { if (day.asleep && !parentsBox.open) say('tomorrow', { now: true }); }, 2300); };
const page = { onOpen() { bookmark(); whistle(false); held.clear(); steer.x = steer.y = 0; fold(false); setTimeout(hush); }, onClose() { look.take(); look.yield(); day.tick = 1; hush(); } };
const games = savedGames(gamesBox, { ...page, known: { lands, segs, gifts: Object.keys(GIFTS), paint: PAINTS[0] }, now: () => save, slot: name => { save.slot = name; store(); },
  open(game, name) { wiped = true; try { localStorage.jingle = JSON.stringify({ ...adopt(game, save), slot: name }); } catch {} location.reload(); } });
parentsPage(parentsBox, { ...page, rooms: { games: () => games.show() } }); // the list of games is for grown-ups too
const keyPage = keyMap(keysBox, page); // "/", the key with the question mark

let downAt = -1e9; // when she last pressed down
/** One step on the lever. Down ends at Stop: backwards takes a new press once the train stands still, not one of many quick ones. */
const nudge = d => {
  const now = performance.now(), hasty = now - downAt < 700; if (d < 0) downAt = now;
  look.yield(); if (d < 0 && lever === 0 && (train.speed > 0.25 || hasty)) return; setLever(lever + d);
}, keys = { ArrowUp: () => nudge(1), w: () => nudge(1), ArrowDown: () => nudge(-1), s: () => nudge(-1), ArrowLeft: () => choose(0), a: () => choose(0), ArrowRight: () => choose(1), d: () => choose(1), c: () => $('#cam').click(), h: () => $('#head').click(), p: () => pause(), r: () => { $('#center').click(); told_you('🎯'); } };
['follow', 'roof', 'cabin', 'above'].forEach((v, i) => (keys[i + 1] = () => { told_you(COMMANDS[v][0]); COMMANDS[v][1](); }));
/** The big key for small hands: one press rolls gently to a stop from any speed, and more presses never go backwards. In the air it means "down again".
 *  With a platform just ahead it brakes a little more or less, so that the train ends up beside it. */
const GENTLE = 2.6; let easy = 0; // metres per second lost each second; 0: the lever's own, firmer brake
function halt() {
  look.yield(); if (flight) return comeDown(); if (cine || lever === 0) return; setLever(0); easy = GENTLE; const v = train.speed; if (v < 1) return;
  const stops = [...friends.filter(f => f.state === 'wait').map(f => f.stop), land.station, ...land.swaps].map(p => path.offsetTo(p.seg, p.s)).filter(o => o !== null).map(o => 4 - o).filter(m => m > 0).sort((a, b) => a - b); // metres to go
  const fit = stops.map(m => v * v / 2 / m).find(a => a < 6.5 && v / a < 7); if (fit) easy = fit;
}
/** Everything stands still and is silent until the big button, P or Escape. */
const pauseBox = $('#paused');
function pause() { if (!playing || pauseBox.open || eraseBox.open || day.asleep) return; bookmark(); whistle(false); held.clear(); steer.x = steer.y = 0; ptr.clear(); touchDot.classList.remove('up'); pauseBox.showModal(); audio.suspend(true); }
$('#resume').onclick = () => pauseBox.close(); pauseBox.onclose = () => { look.take(); look.yield(); hush(); };
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const key = e.key.length === 1 ? e.key.toLowerCase() : e.key; // Caps Lock is fine
  if (pauseBox.open) { if (key === 'p' && !e.repeat) { e.preventDefault(); pauseBox.close(); } return; }
  if (day.asleep || atDesk() || e.target.matches('input')) return; if (keyPage.isKey(e) && !eraseBox.open) { e.preventDefault(); if (!e.repeat) keyPage.toggle(); return; } if (!playing) return;
  if (eraseBox.open) return; if (key === 'f') { flight ? comeDown() : fly(); return; } if (flight && e.key.startsWith('Arrow')) { held.add(e.key); e.preventDefault(); return; } if (cine && e.key === 'Enter' && !e.target.closest('button')) { if (cine.stage === 'voyage') { cine.s = Math.max(cine.s, cine.v.seconds - 5); snap = true; } else skip(); e.preventDefault(); return; }
  if (e.key === 'Enter' && !e.target.closest('button')) { e.preventDefault(); if (!e.repeat) halt(); return; }
  if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); if (!e.repeat) whistle(true); return; }
  const k = keys[key]; if (k) { e.preventDefault(); if (!e.repeat) k(); }
});
addEventListener('keyup', e => { held.delete(e.key); if (e.key === ' ') whistle(false); }); addEventListener('blur', () => { whistle(false); held.clear(); });
const more = $('#more'), fold = on => { document.body.classList.toggle('tools', on); more.setAttribute('aria-expanded', on); if (!on) paints.hidden = true; }; more.onclick = () => fold(!document.body.classList.contains('tools')); $('#view').addEventListener('pointerdown', () => fold(false));
$('#fly').onclick = () => (flight ? comeDown() : fly());
document.addEventListener('visibilitychange', () => { whistle(false); hush(); });

// --- Touching the world ------------------------------------------------------
// Driver's desk: the view above, big controls below. On a half-folded phone the split sits on the hinge.
// Browsers that report the fold switch by themselves; elsewhere the desk button does it.
let desk = false, wantDesk = false; const viewH = () => (desk ? innerHeight - deskH() : innerHeight);
function deskH() { const s = window.viewport?.segments; if (s?.length === 2 && s[1].top > s[0].top) return innerHeight - s[1].top; const whole = Math.max(innerHeight, Math.min(outerHeight || 0, innerHeight + 160)); return Math.round(Math.min(innerHeight * 0.58, whole / 2)); }
function setDesk(on) { wantDesk = on; desk = on && innerHeight > innerWidth * 1.05; document.body.classList.toggle('desk', desk); document.documentElement.style.setProperty('--desk', deskH() + 'px'); $('#desk').setAttribute('aria-pressed', on); fold(false); resize(); }
$('#desk').onclick = () => { setDesk(!wantDesk); save.desk = wantDesk; store(); }; $('#desk').hidden = !matchMedia('(any-pointer: coarse)').matches;
const folded = matchMedia('(vertical-viewport-segments: 2), (device-posture: folded)'); folded.addEventListener?.('change', () => setDesk(folded.matches));
// Safari says nothing about the fold. An opened iPhone Duo held upright gets the desk by itself, until someone presses the button.
let wasOpenDuo = false; const openDuo = () => { const a = [screen.width, screen.height].sort((x, y) => x - y); return a[0] === 466 && a[1] === 678 && innerWidth > 600 && innerHeight > innerWidth * 1.05; };
const orbit = { yaw: 0, pitch: 0, zoom: 1 }, ptr = new Map(), ray = new THREE.Raycaster(), wob = new Map(); let moved = 0, pinch = 0;
const cv = $('#view'), touchDot = $('#dot');
cv.onpointerdown = e => { if (e.isTrusted) cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) moved = 0; pinch = 0; flyTo(e); };
/** In the air, hold a finger where the train should go. */
function flyTo(e) { if (!flight || ptr.size !== 1) return; const c = v => Math.max(-1, Math.min(1, v * 1.5)), dead = v => (Math.abs(v) < 0.14 ? 0 : v); steer.x = dead(c(e.clientX / innerWidth * 2 - 1)); steer.y = dead(c(1 - e.clientY / viewH() * 2)); steer.x ||= 0.0001; touchDot.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`; touchDot.classList.add('up'); }
cv.onpointermove = e => {
  const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
  if (ptr.size === 1) { if (flight) flyTo(e); else if (moved > 8) { orbit.yaw -= dx * 0.006; orbit.pitch = Math.max(view === 0 && !filming() ? -0.35 : -1.2, Math.min(0.8, orbit.pitch + dy * 0.004)); } }
  else { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) orbit.zoom = Math.max(0.5, Math.min(2, orbit.zoom * pinch / d)); pinch = d; }
};
cv.onpointerup = e => { steer.x = steer.y = 0; touchDot.classList.remove('up'); if (ptr.delete(e.pointerId) && moved < 9 && !ptr.size) { if (filming() && ['gift', 'change'].includes(cine.stage)) skip(); else if (playing) tap(e.clientX, e.clientY); } }; cv.onpointercancel = e => { steer.x = steer.y = 0; touchDot.classList.remove('up'); ptr.delete(e.pointerId); };
cv.onwheel = e => { e.preventDefault(); orbit.zoom = Math.max(0.5, Math.min(2, orbit.zoom * Math.exp(e.deltaY * 0.001))); }; cv.addEventListener('wheel', e => e.preventDefault(), { passive: false });
function wobble(o) { if (!wob.has(o)) wob.set(o, { t: 0, s: o.scale.x }); }
function tap(x, y) {
  ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / viewH() * 2), camera); const seen = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; }, h = ray.intersectObjects(tappable, true).find(q => seen(q.object)), side_ = () => { if (upcoming && !flight) choose(x < innerWidth / 2 ? 0 : 1); };
  if (!h || h.distance > 90 || (h.object.name === 'trees' && upcoming)) return side_(); // left or right half of the screen picks the track
  if (h.object.name === 'trees') { sfx.snow(); sparks.burst(h.point, 30, ['#ffffff', '#cfe0ff'], 2.5, 1.2, 4); return; }
  let o = h.object; while (o && !o.userData.tap) o = o.parent; if (!o) return side_(); wobble(o);
  ({
    friend: () => { sfx[o.userData.name]?.(); const f = F(o.userData.name); if (!f) return; f.joy = 1.5; land.place?.magic?.(f.name, f.mesh); if (!say.speaker) say(o.userData.name); },
    santa: () => { claus.scale.setScalar(1.35); sfx.reindeer(); if (!say.speaker) say('santa'); },
    gift: () => skip(), bunny: () => { bunny.joy = 1.5; sfx.boing(); },
    house: () => { sfx.bell(); sparks.burst(h.point, 24, ['#ff9ac0', '#ffd34d'], 3, 1.2, -1); }, snowman: () => sfx.boing(), skater: () => sfx.penguin(), loco: () => { if (o.userData.land !== land.id) return void change(o.userData.land); if (!o.userData.wheels && o !== train.loco.group) return; whistle(true); setTimeout(() => whistle(false), 350); }, elephant: () => { o.userData.want = 3; sfx.trumpet(); },
    tree: () => { sfx.ding(); sparks.burst(h.point, 40, PARTY, 5, 1.2, 3); }, switch: () => setSwitch(o.userData.sw, 1 - o.userData.sw.state),
  })[o.userData.tap]?.();
}
let dusk = 0, starWait = 0; // by day the sky darkens first, so the star can be seen
function shootingStar() { if (starT > 0 || starWait > 0) return; if (dayNow * (camera.position.x < -180 || land.far ? 1 : 0) > 0.5 || land.far) { dusk = 5.5; starWait = 1.5; } else { starT = 2.4; sfx.star(); } say('star'); }

// --- Story -----------------------------------------------------------------
// During the finale the camera watches Santa until she drives off or changes the view; the controls always work.
const filming = () => !!cine && !cine.own;
let playing = false, time = 0, cine = null, chuff = 0, beepT = 0, fire = 0, smokeT = 0;
const told = {}, saidAt = {}, asking = new Set();
/** Say something at most n times, never again within half a minute, and count it only when it was really spoken. */
const once = (raw, n = 1, id = say.as(raw)) => { if (muted || (told[id] ?? 0) >= n || asking.has(id) || !hasLine(id) || performance.now() - (saidAt[id] ?? -1e9) < 30000) return; asking.add(id); void say(id).then(ok => { asking.delete(id); if (ok) { told[id] = (told[id] ?? 0) + 1; saidAt[id] = performance.now(); } }); };
$('#play').onclick = () => { if (playing) return; audio.initAudio(); if (!save.asked) askName(); else if (!save.ways) void askWays(); else begin(); };
function begin() { if (save.ways?.face && !look.active) setHead(save.head ?? 'drive'); if (save.ways?.voice && !talk.active) void talk.start(); playing = true; audio.setBand(true); document.body.classList.remove('title', 'asking'); setLever(0); sfx.ding(); }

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
  confirming = true; heard.textContent = 'Is that right?'; if (ok) void say('isit'); await say('right');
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
const fresh0 = () => !P().riders.length && !P().done, near = (a, b) => friends.some(f => { const o = f.state === 'wait' ? path.offsetTo(f.stop.seg, f.stop.s) : null; return o !== null && o > a && o < b; });
const FITS = {
  hello: () => fresh0() && lever === 0 && train.travel < 5, friends: () => fresh0() && !near(-45, 20), slow: () => lever > 0 && near(-45, -2), missed: () => near(12, 45), choose: () => !!upcoming,
  more: () => P().riders.length < 5, all: () => P().riders.length === 5 && !cine, village: () => { const o = path.offsetTo(land.station.seg, land.station.s); return !cine && o !== null && o > -60 && o < 0; }, missing: () => P().riders.length < 5, tunnel: () => !!upcoming?.cross, bridge: () => !!upcoming?.cross, ferry: () => !!upcoming?.cross, back: () => !!upcoming?.cross, wallway: () => !!upcoming, arrive: () => !cine && !rollingIn(-20), swap: () => !!rollingIn(), inside: () => indoors(), sea: () => !!upcoming, market: () => thai.folding || upcoming === null, water: () => path.locate(path.d).seg === segs.K3, temple: () => !flight, wave: () => !flight, passby: () => !!passing, over: () => !!flight, homeward: () => !!flight,
  wild: () => onMountain() !== null, loop: () => onMountain() !== null, help: () => land === lands.snow && bunny.state === 'wait' && !cine, rolling: () => roll.on, fly: () => !!flight, soon: () => flySoon, head: () => look.active && driving() && !cine, look: () => look.active && !driving() && !cine, talk: () => talk.active && !cine, santa: () => !!cine, gift: () => cine?.stage === 'gift',
};
const PATIENT = new Set(['more', 'all', 'santa', 'gift', 'help', 'missing']), GROUND = new Set(['friends', 'slow', 'missed', 'choose', 'village', 'missing', 'help', 'wild', 'loop', 'tunnel', 'arrive', 'swap', 'sea', 'market', 'water', 'bridge', 'ferry', 'back', 'wallway']);
const plainId = id => id.replace(/^(mali|long|cedar|sunny|sonia|fjell|sakura|luna|flora|ember)_/, '').replace(/^(swap|over)_.*/, '$1');
say.as = id => (land.who !== 'jingle' && LINES[land.who + '_' + id] ? land.who + '_' + id : id);
say.fits = (raw, waited, id = plainId(raw)) => !FITS[id] || (FITS[id]() && !(flight && GROUND.has(id)) && (PATIENT.has(id) || waited < 7));
function story(dt) {
  if (land === lands.snow && FITS.hello() && story.t < 60) { once('hello'); if (told.hello && !save.riders.length) once('friends'); }
  story.t = (story.t ?? 0) + dt; let hint = false;
  for (const f of friends) {
    if (f.state === 'wait') {
      const off = path.offsetTo(f.stop.seg, f.stop.s);
      if (off !== null) {
        if (off > -36 && off < -5 && lever > 0) { once('slow', 2); }
        if (off > -13 && off < 15) hint = lever !== 0;
        if (off > -3.5 && off < 16) { f.joy = Math.max(f.joy, 0.7); f.beacon.material.color.set('#5fe08a'); f.near = true; if (Math.abs(train.speed) < 0.25 && lever === 0 && !friends.some(x => x.state === 'hop')) { f.state = 'hop'; f.t = 0; f.from = f.mesh.position.clone(); f.wagon = P().riders.length; sfx.hop(); sfx[f.name]?.(); } }
        else { if (f.near && off >= 16) once('missed', 2); f.near = false; f.beacon.material.color.set('#ffd34d'); }
      } else f.near = false;
    } else if (f.state === 'hop') {
      const light = land === lands.moon; f.t += dt / (light ? 2.6 : 1.1); /* slow and high where nothing is heavy */ const k = Math.min(1, f.t), w = train.wagons[f.wagon].seat; w.getWorldPosition(tmp);
      f.mesh.position.lerpVectors(f.from, tmp, k); f.mesh.position.y += Math.sin(k * Math.PI) * (light ? 7.5 : 4); f.mesh.rotation.y += dt * 5.7; f.joy = 1;
      if (k === 1) {
        seat(f, f.wagon); P().riders.push(f.name); store(); world.lit = save.riders.length; refresh(); sfx.ding(); sparks.burst(tmp, 70, PARTY, 7, 1.3, 5); f.joy = 4;
        say(f.name, { now: true }); if (P().riders.length === 5) say('all'); else if (P().riders.length === 2) say('more');
      }
    }
  }
  // Every stop at the tree brings Santa, once per visit
  const at = path.offsetTo(land.station.seg, land.station.s), here = at !== null && at > -12 && at < 26, all = P().riders.length === 5;
  if (!here && cine?.stage === 'gift' && cine.s > 1) skip(); // she drove on: the present flies after her
  if (!here) story.away = true; else if (cine?.own && story.away && lever === 0 && Math.abs(train.speed) < 0.25) { cine.own = story.away = false; orbit.yaw = orbit.pitch = 0; }
  else if (!cine && story.away && land === lands.snow && save.done && all && train.travel - lastGift > 450 && lever === 0 && Math.abs(train.speed) < 0.25) { story.away = false; santaStays(); orbit.yaw = orbit.pitch = 0; cine = { t: 0, s: 0, stage: 'gift' }; sfx.reindeer(); say('gift2', { now: true }); friends.forEach(f => (f.joy = 8)); showGift(); }
  else if (!cine && (story.away || (all && !P().done))) { hint = all && lever !== 0; if (lever === 0 && Math.abs(train.speed) < 0.25) { story.away = false; if (all) land === lands.snow ? finale() : landFinale(); else if (!friends.some(f => f.state === 'hop')) say('missing'); } }
  if (all && story.away) { const o = path.offsetTo(land.station.seg, land.station.s); if (o !== null && o > -52 && o < -12 && lever > 0) once('village', 2); }
  story.hint = false; if (land === lands.snow) mountainStory(dt); travelStory(dt); leverEl.classList.toggle('hint', hint || story.hint);
  for (const sw of switches) if (sw.wish !== undefined && !locked(sw)) setSwitch(sw, sw.wish);
  // The cards leave just before the wheels reach the split, and the next pair waits until this split is well behind
  const n = path.nextSwitch(), at0 = path.locate(path.d), fresh = !at0.seg.short && path.d - at0.start < 9, up = n && n.dist < 75 && n.dist > 4 && !locked(n.sw) && !fresh ? n.sw : null;
  if (up !== upcoming) { upcoming = up; $('#switch').classList.toggle('up', !!up); showSwitches(); } else if (up && story.count !== P().riders.length) showSwitches(); story.count = P().riders.length;
  if (up && n.dist < 55 && lever > 0 && !say.speaker) once(LINES[say.as(up.say)] ? up.say : 'choose', 2);
}
// Where to next? The nearest waiting friend along the rails, then the village tree.
const mapEl = $('#map'), TREE_SVG = '<path d="M12 1l5 7h-2.5l4 5.5H16l4.5 6H14V23h-4v-3.5H3.5l4.5-6H5.5l4-5.5H7z"/>', line = pts => 'M' + pts.map(p => p.x.toFixed(1) + ' ' + p.z.toFixed(1)).join('L');
const VIEWBOX = { ...Object.fromEntries(Object.entries(FAR).map(([k, f]) => [k, f.map])), snow: '-108 -99 214 200', cave: '-268 -86 186 168', thai: '-444 -88 190 192' }, onMap = l => [...l.stops, ...(l === lands.snow ? [{ ...world.wild.stop, name: 'bunny' }] : [])];
/** The stations where trains are changed: a small badge with the picture of the land they lead to. The one under the mountain has its own sign.
    With a box (the world map) they are bigger and stay inside it. */
const haltPins = (l, box) => l.swaps.filter(q => q.seg !== segs.K1 && q.seg !== segs.T || q.voyage).map(q => { const p = q.seg.at(q.s, new THREE.Vector3()), size = box ? box[2] / 125 : 1, m = 12 * size; if (box) { p.x = Math.max(box[0] + m, Math.min(box[0] + box[2] - m, p.x)); p.z = Math.max(box[1] + m, Math.min(box[1] + box[3] - m, p.z)); } return `<g class="halt" transform="translate(${p.x.toFixed(1)} ${p.z.toFixed(1)}) scale(${size})"><circle r="10.5"/><text y="4.6" font-size="13" text-anchor="middle">${lands[q.to].icon ?? '🎄'}</text></g>`; }).join('');
mapEl.innerHTML = `<svg viewBox="${VIEWBOX.snow}">${Object.values(segs).map(s => `<path class="rail" d="${line(s.pts.filter((_, i) => i % 6 === 0 || i === s.count))}"/>`).join('')}<path class="way"/>${Object.values(lands).map(l => l.far ? `<text class="tree" data-n="tree" data-l="${l.id}" x="${l.beam.x}" y="${l.beam.z + 9}" font-size="26" text-anchor="middle">${l.icon}</text>` : `<g class="tree" data-n="tree" data-l="${l.id}"><g transform="translate(${l.beam.x - 13} ${l.beam.z - 18}) scale(1.15)">${l === lands.snow ? TREE_SVG : '<circle cx="12" cy="11" r="9" fill="#ff8a3c"/><path d="M8 2h8v3H8zM8 18h8v3H8z" fill="#ffd34d"/>'}</g></g>`).join('')}<g data-station="1"><circle cx="-190" cy="5" r="11" fill="#ffd34d"/><path d="M-196 9v-6a6 6 0 0112 0v6z" fill="#7a4a12"/></g>${Object.values(lands).map(l => `<g data-halts="${l.id}">${haltPins(l)}</g>`).join('')}${built().flatMap(l => onMap(l).map(s => `<image data-n="${s.name}" data-l="${l.id}" href="${pics[s.name]}" x="${s.pos.x - 12}" y="${s.pos.z - 13}" width="24" height="24"/>`)).join('')}<circle class="me" r="6"/></svg>`;
const mapSvg = mapEl.querySelector('svg'), inBox = (a, p, m = 0) => p.x > a.x0 - m && p.x < a.x1 + m && p.z > a.z0 - m && p.z < a.z1 + m;
function mapFriends(l) { const NS = 'http://www.w3.org/2000/svg'; for (const q of l.stops) { const e = document.createElementNS(NS, 'image'); Object.entries({ 'data-n': q.name, 'data-l': l.id, href: pics[q.name], x: q.pos.x - 12, y: q.pos.z - 13, width: 24, height: 24 }).forEach(([k, v]) => e.setAttribute(k, v)); mapSvg.insertBefore(e, mapEl.querySelector('.me')); } }
 let mapAt = '';
const wmap = worldMap($('#world'), { boxes: Object.fromEntries(Object.keys(lands).map(k => [k, VIEWBOX[k].split(' ').map(Number)])), rails: Object.values(segs).map(s => { const pts = s.pts.filter((_, i) => i % 8 === 0 || i === s.count); return { pts, d: line(pts) }; }), pics, lands, haltPins, faceOf: w => pics[w], now: whereNow, onOpen: () => { sfx.star(); say('world', { now: true }); }, onClose: () => sfx.hop() });
/** For the world map: a country, or somewhere between two of them. */
function whereNow() {
  const p = train.loco.group.position, who = land.who, id = land.id; if (cine?.stage === 'voyage') { const v = cine.v, q = Math.min(1, v.q ?? 0); return cine.dir > 0 ? { who, land: v.rider, to: v.far, q } : { who, land: v.far, to: v.rider, q }; }
  if (!flight && p.x > -258 && p.x < -112 && p.z < 130) return { who, land: 'snow', to: 'thai', q: (-112 - p.x) / 146 }; return { who, land: id, x: p.x, z: p.z };
}
mapEl.onclick = () => wmap.open();
const mapWay = mapEl.querySelector('.way'), mapMe = mapEl.querySelector('.me'); let goalNow = null, guideT = 0;
function findGoal() {
  if (P().done && (land !== lands.snow || (!story.away && bunny.state !== 'wait'))) return null;
  const here = path.locate(path.d), waiting = friends.filter(f => f.state === 'wait').map(f => ({ name: f.name, stop: f.stop })), goals = waiting.length ? waiting : P().riders.length === 5 ? [save.done && land === lands.snow && bunny.state === 'wait' ? { name: 'bunny', stop: bunny.stop } : { name: 'tree', stop: land.station }] : [];
  let best = null; const walk = (seg, start, chain, turns) => {
    if (chain.length > 12 || (best && start > best.dist)) return; chain = [...chain, seg];
    for (const g of goals) if (g.stop.seg === seg) { const d = start + g.stop.s; if (d > (g.name === 'tree' ? -26 : -16) && (!best || d < best.dist)) best = { ...g, dist: d, chain, turns }; }
    const sw = switches.find(k => k.from === seg); if (sw) [sw.state, 1 - sw.state].forEach(i => walk(sw.options[i], start + seg.length, chain, new Map([[sw, i], ...turns]))); else walk(seg.next(), start + seg.length, chain, turns);
  };
  walk(here.seg, here.start - path.d, [], new Map()); return best;
}
/** Under the mountain the next stop is the platform where trains are changed. */
function swapGoal() { for (const q of [...land.swaps].sort((a, b) => (path.offsetTo(b.seg, b.s) ?? -999) - (path.offsetTo(a.seg, a.s) ?? -999))) { if (q === justCame) continue; const o = path.offsetTo(q.seg, q.s), e = path.locate(path.d); if (o === null || e.seg !== q.seg || o < -170 || o > 13) continue; return { name: 'swap', who: lands[q.to].who, stop: { seg: q.seg, s: q.s + 3, pos: q.seg.at(q.s + 3, new THREE.Vector3()) }, dist: -o, chain: [q.seg], turns: new Map() }; } return null; }
const NAMED = { blackbear: 'black bear', otter: 'sea otter', sealion: 'sea lion', foxcub: 'fox cub', monkey: 'golden monkey', dragon: 'little dragon', shiba: 'shiba dog', moonrabbit: 'moon rabbit', tanuki: 'tanuki', sika: 'bowing deer', macaque: 'snow monkey', waterbear: 'water bear', moonmouse: 'mouse', dot: 'Dot', honey: 'Honey', twirl: 'Twirl', lacy: 'Lacy', bolt: 'Bolt', trike: 'Trike', rex: 'Rex', stego: 'Stego', longneck: 'Longneck', ptera: 'Ptera' }; // a name of one's own needs no "the"
function guide() {
  const on = playing && !filming() && !flight;
  if (playing && time > guideT) {
    guideT = time + 0.2; wmap.tick(); goalNow = on ? swapGoal() ?? findGoal() : null; const g = goalNow, p = train.loco.group.position; mapMe.setAttribute('cx', p.x); mapMe.setAttribute('cy', p.z); const area = [land.id, ...Object.keys(FAR)].find(k => FAR[k] && inBox(FAR[k].area, p, 30)) ?? (p.x > -112 ? 'snow' : p.x > -258 ? 'cave' : 'thai'); if (area !== mapAt) mapSvg.setAttribute('viewBox', VIEWBOX[(mapAt = area)]);
    mapEl.querySelectorAll('[data-halts]').forEach(e => (e.style.display = e.dataset.halts === land.id ? '' : 'none')); mapEl.querySelectorAll('[data-n]').forEach(e => { const n = e.dataset.n, l = lands[e.dataset.l]; e.classList.toggle('next', g?.name === n && l === land); if (l.friends) e.style.display = n === 'tree' || (n === 'bunny' ? bunny.state === 'wait' && save.done : l.friends.find(f => f.name === n).state === 'wait') ? '' : 'none'; });
    if (g) { // golden dots from the train to the next stop
      const pts = []; let s = path.d - path.locate(path.d).start; for (const seg of g.chain) { const end = seg === g.chain.at(-1) ? g.stop.s : seg.length; for (let q = s; q < end; q += 3) pts.push(seg.at(q, new THREE.Vector3())); s = 0; } mapWay.setAttribute('d', pts.length > 1 ? line(pts) : '');
    } else mapWay.setAttribute('d', '');
    $('#guide').classList.toggle('up', !!g);
    if (g && guide.shown !== (g.who ?? g.name)) { guide.shown = g.who ?? g.name; $('#guide .pic').innerHTML = g.name === 'tree' ? (land === lands.snow ? `<svg viewBox="0 0 24 24">${TREE_SVG}</svg>` : `<span class="big">${land.icon}</span>`) : pics[g.who ?? g.name] ? `<img alt="" src="${pics[g.who ?? g.name]}">` : `<span class="big">${Object.values(lands).find(l => l.who === g.who)?.icon ?? '🚂'}</span>`; }
    if (g) { const near = g.dist < 14, text = g.name === 'tree' ? (near ? 'Stop here!' : land.goal) : near ? 'Stop here!' : g.who ? 'Change trains' : (/^[A-Z]/.test(NAMED[g.name]) ? 'Find ' : 'Find the ') + (NAMED[g.name] ?? g.name); if ($('#guide em').textContent !== text) $('#guide em').textContent = text; }
    // A star on the card that leads there, when the choice matters
    const turn = upcoming && g?.turns.get(upcoming); cards.forEach((b, i) => b.classList.toggle('best', !!g && upcoming !== null && (upcoming.cross || (g.name !== 'tree' && (g.name === 'bunny' || upcoming.options.includes(g.stop.seg)))) && turn === i));
  }
  const g = on ? goalNow : null; beam.visible = pointer.visible = !!g; if (!g) return;
  const tree = g.name === 'tree', at = tree ? land.beam : g.stop.pos, k = tree ? 1 : 0.36; beam.position.set(at.x, at.y + 60, at.z); beam.scale.set(k, 1, k); beam.material.uniforms.t.value = time;
  const s = tree ? land.station.pos : g.stop.pos; pointer.position.set(s.x, s.y + (tree ? 9 : 6) + Math.abs(Math.sin(time * 3)) * 1.6, s.z); pointer.scale.setScalar(tree ? 1 : 0.65); pointer.rotation.y = time * 1.5;
  camera.getWorldDirection(tmp); const dx = at.x - camera.position.x, dz = at.z - camera.position.z; $('#guide').style.setProperty('--a', Math.atan2(tmp.x * dz - tmp.z * dx, tmp.x * dx + tmp.z * dz) + 'rad');
}
/** The mountain line: gravity, stars to catch, and somebody to rescue. */
const wild = world.wild; let caught = new Set(), rode = false;
function onMountain() { if (land !== lands.snow) return null; const e = path.locate(path.d); return e.seg === wild.seg ? path.d - e.start : null; }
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
/** Over the great crater on the Moon there are no rails. On she floats, whatever the lever says. */
const floating = (before = 14) => { const e = path.locate(path.d), s = path.d - e.start, g = e.seg.gap; return e.seg === segs.m3 && !flight && s > g[0] - before && s < g[1] + train.length + 4; };
const boxedIn = () => { if (floating(30)) return true; const e = path.locate(path.d), s = path.d - e.start; if (underSea(24, train.length + 4)) return true; if (e.seg === segs.T && s > T_IN - 16 && s < T_OUT + train.length + 3) return true; if (e.seg === segs.K1 && s > K_IN - 16) return true; const under = path.offsetTo(segs.K1, K_OUT); if (under !== null && under > -5 && under < train.length + 3) return true; const cave = path.offsetTo(segs.K3, 90); if (cave !== null && cave > -30 && cave < 55) return true; const tail = path.offsetTo(segs.C, world.tunnel.s1); return (e.seg === segs.C && s > world.tunnel.s0 - 14 && s < world.tunnel.s1 + 3) || (tail !== null && tail > -2 && tail < 3) || (e.seg === wild.seg && s > wild.seg.loop[0] - 14 && s < wild.seg.loop[1] + 3); };
function fly() {
  if (!playing || flight || cine || day.tired) return; if (friends.some(f => f.state === 'hop') || bunny.state === 'hop') return;
  if (boxedIn()) { if (!flySoon) say('soon', { now: true }); flySoon = true; if (lever < 1) setLever(2); return; }
  flySoon = false; flight = train.route = new Flight(path, train.length, Math.abs(train.speed), land.id); passOver(); steer.x = steer.y = 0; orbit.yaw = orbit.pitch = 0; if (lever < 1) setLever(2); document.body.classList.add('flying'); say('fly', { now: true }); sfx.star(); sparks.burst(train.loco.group.position, 90, ['#ffffff', '#ffe9a8', '#bfe3ff'], 7, 1.2, 4);
}
/** A flight that nears a land wakes it up. */
function scout() { const p = train.loco.group.position; for (const l of Object.values(lands)) if (!l.train && inBox(l.area, p, 170)) return raise(l.id); }
function comeDown() { if (flight?.phase === 'free' && flight.t > 4) flight.glide(); }
function flightStep(dt) {
  const f = flight, key = (a, b) => (held.has(a) ? 1 : 0) - (held.has(b) ? 1 : 0), cl = x => Math.max(-1, Math.min(1, x));
  const x = cl(key('ArrowRight', 'ArrowLeft') + steer.x + (driving() ? look.yaw * 1.25 : 0)), y = cl(key('ArrowUp', 'ArrowDown') + steer.y + (driving() ? look.pitch * 1.4 : 0));
  const before = f.d, down = f.landed, path2 = f.step(dt, { x: Math.abs(x) < 0.05 ? 0 : x, y: Math.abs(y) < 0.05 ? 0 : y }, f.phase === 'free' ? [7, 7, 12.5, 19][Math.max(0, lever)] : f.landed ? 9 : 13);
  train.travel += f.d - before; train.speed = f.speed; friends.forEach(q => (q.joy = Math.max(q.joy, 0.6)));
  const tail = train.wagons.at(-1).group.position; if (Math.random() < dt * 34) sparks.burst(tail, 2, ['#ffe9a8', '#ffffff', '#ff9df0', '#9fd4ff'], 1.6, 1.8, 0.8); if (Math.floor(f.t * 1.6) !== Math.floor((f.t - dt) * 1.6) && f.phase === 'free') sfx.reindeer();
  const text = f.homing ? '🏠' : '🕊️ ' + f.left; if ($('#stars').textContent !== text) $('#stars').textContent = text; $('#stars').classList.toggle('up', !f.landed);
  if (f.homing && !f.told) { f.told = true; say('homeward'); }
  for (const l of built()) if (l !== land && LINES[say.as('over_' + l.id)] && Math.hypot(train.loco.group.position.x - l.home.x, train.loco.group.position.z - l.home.z) < 105) once('over_' + l.id);
  if (Math.floor(f.t) !== Math.floor(f.t - dt)) scout();
  if (f.landed && !down) { sfx.snow(); sfx.ding(); sparks.burst(train.loco.group.position, 80, ['#ffffff', '#dfe9ff'], 6, 1.1, 5); say('landed', { now: true }); }
  if (path2) { path.list = path2.list; path.d = path2.d; train.route = flight = null; document.body.classList.remove('flying'); $('#stars').classList.remove('up'); story.away = true; if (lever < 1) setLever(1); }
  train.place(performance.now() / 1000);
}
/** How steeply the rails climb under the train, averaged from engine to last wagon. */
function slopeHere() { let y = 0; for (let i = 0; i < 6; i++) { path.at(path.d - i / 5 * train.length, pos, tan); y += tan.y; } return y / 6; }
/** Stopped on a climb: wait a moment, then roll back faster and faster until the track is level. Platforms hold the train. */
const roll = { on: false, rest: 0 }, PAUSE = 1.4;
const atPlatform = () => [...land.stops, ...(land === lands.snow ? [bunny.stop] : []), ...land.swaps].some(p => { const o = path.offsetTo(p.seg, p.s); return o !== null && o > -6 && o < 19; });
function rolling(dt) {
  if (lever !== 0 || cine || day.tired || floating() || atPlatform()) { roll.on = false; roll.rest = 0; return false; }
  const s = onMountain(), l = wild.seg.loop; if (s !== null && s > l[0] - 6 && s < l[1] + 34) return false; // the loop looks after itself
  const slope = slopeHere();
  if (!roll.on) { roll.rest = Math.abs(train.speed) < 0.1 && slope > 0.045 ? roll.rest + dt : 0; if (roll.rest < PAUSE) return false; roll.on = true; if (slope > 0.12) say('rolling', { now: true }); }
  train.speed = Math.max(-19, train.speed - (slope * 11 - 0.35) * dt); if (train.speed >= 0) { train.speed = 0; roll.on = false; roll.rest = 0; }
  return true;
}
/** Two forks follow each other closely before the pond: roll gently there, so there is time to choose. */
function forkAhead() { if (land !== lands.snow) return 99; const e = path.locate(path.d), left = e.seg.length - (path.d - e.start); return e.seg === segs.B1 && left > 3 || e.seg === segs.E0 && left > 12 && left < 34 || (e.seg === segs.A && left < 14 && switches[0].state === 1) ? 4.2 : 99; }
/** Speed the lever asks for, with hills added. The loop never lets go halfway. */
function targetSpeed() {
  const s = onMountain(), dir = Math.sign(SPEEDS[lever]) || 1, down = -slopeHere() * dir, hill = SPEEDS[lever] * (down > 0 ? Math.min(2.1, 1 + down * 2.4) : Math.max(0.65, 1 + down * 1.25));
  if (floating()) return Math.max(9, Math.abs(hill)) * (lever < 0 || (lever === 0 && train.speed < 0) ? -1 : 1);
  if (s === null) return dir > 0 ? Math.min(hill, forkAhead()) : hill; const l = wild.seg.loop, in_ = s > l[0] - 6 && s < l[1] + 34;
  const v = hill; return in_ && Math.abs(v) < 12 ? 12 * (lever < 0 || (lever === 0 && train.speed < 0) ? -1 : 1) : v;
}
function finale() {
  world.finale = true; cine = { t: 0, stage: 'fly', s: 0 }; fire = 40; santa.visible = true; if (claus.parent !== santa) { santa.add(claus); claus.position.set(0, 0.35, 0.25); claus.rotation.set(0, 0, 0); claus.scale.setScalar(1); } santa.userData.halo.visible = true;
  orbit.yaw = orbit.pitch = 0; friends.forEach(f => (f.joy = 60)); sfx.ding(); audio.restartMusic(); say('done', { now: true });
}
const to = stage => { cine.stage = stage; cine.s = 0; };
/** A tap or key during the finale: hurry Santa along, or open the present. */
function skip() {
  if (!cine) return; if (cine.stage === 'change') { cine.s = Math.max(cine.s, cine.end - 1.2); return; } if (cine.stage === 'voyage') { cine.v.play(); return; } if (cine.stage === 'fly' && cine.t > 2) { cine.s = Math.max(cine.s, 11.2); return; }
  if (cine.stage === 'gift' && cine.s > 0.9) { to('open'); present = nextGift(save.gifts); say(GIFTS[present].line, { now: true }); sfx.golden(); sfx.ding(); sparks.burst(GIFT.clone().setY(GIFT.y + 1.6), 130, PARTY, 8, 1.6, 5); }
}
let prize = null, present = 'bell', lastGift = 0; const toys = {};
/** Everything Santa gave her rides on Jingle. */
function wearGifts() { jingle.loco.bellStand.visible = save.gifts.includes('bell'); for (const n of save.gifts) { if (n === 'bell' || toys[n] || !GIFTS[n]) continue; const t = (toys[n] = GIFTS[n].make()); t.position.set(...GIFTS[n].at); t.userData.tap = 'loco'; t.userData.land = 'snow'; jingle.loco.body.add(t); if (GIFTS[n].tune) audio.unlock('box'); } }
function showGift() { gift.visible = true; gift.scale.setScalar(1); gift.userData.lid.visible = true; gift.userData.lid.position.set(0, 1.06, 0); gift.userData.lid.rotation.set(0, 0, 0); }
function santaStory(dt) {
  if (toys.globe) toys.globe.userData.spin.rotation.y = time * 1.4 + train.speed * 0.1; if (toys.balloons) toys.balloons.rotation.set(-0.05 * Math.min(12, Math.abs(train.speed)), 0, Math.sin(time * 1.7) * 0.07); if (toys.star) toys.star.rotation.y = time * 1.2;
  santa.userData.deer.forEach((d, i) => animate(d, time * (cine?.stage === 'fly' ? 9 : 3) + i, 0)); animateSanta(claus, time, cine && cine.stage !== 'open' ? 1 : 0.5 + 0.5 * Math.sin(time * 0.7)); giftArrow.visible = false;
  if (!cine) return; const s = (cine.s += dt); if (cine.stage === 'change') return changing(s); if (cine.stage === 'voyage') return sailing(s); if (cine.stage === 'party') { if (s > 16) cine = null; return; }
  if (cine.stage === 'fly') {
    const k = Math.min(1, s / 12), e = 1 - (1 - k) ** 1.7, p = FLIGHT.getPointAt(e), d = FLIGHT.getTangentAt(Math.min(0.995, e)); d.y *= smooth(1, 0.85, k); santa.position.copy(p); santa.lookAt(tmp.copy(p).add(d)); santa.rotateZ(Math.sin(time * 2) * 0.05 * (1 - k));
    if (Math.random() < dt * 40) sparks.burst(p, 2, ['#ffe9a8', '#ffffff'], 1.5, 1.6, 1.5); if (Math.floor(s * 2.5) !== Math.floor((s - dt) * 2.5)) sfx.reindeer();
    if (k === 1) { santa.position.copy(LAND); santa.rotation.set(0, 0, 0); sfx.snow(); sparks.burst(LAND, 80, ['#ffffff', '#dfe9ff'], 6, 1.2, 6); snowG.attach(claus); cine.from = claus.position.clone(); to('hop'); sfx.hop(); }
  } else if (cine.stage === 'hop') {
    const k = Math.min(1, s / 1.3); claus.position.lerpVectors(cine.from, SPOT, k); claus.position.y += Math.sin(k * Math.PI) * 3; claus.rotation.y = FACE * k; claus.scale.setScalar(1.35);
    if (k === 1) { santaStays(); sfx.snow(); say('santa'); say('gift'); showGift(); to('gift'); }
  } else if (cine.stage === 'gift') {
    const k = Math.min(1, s / 0.8); gift.position.lerpVectors(tmp.copy(SPOT).setY(SPOT.y + 2), GIFT, k); gift.position.y += Math.sin(k * Math.PI) * 1.6; gift.rotation.y = k * 6.6; gift.scale.setScalar(k * (1 + Math.max(0, Math.sin(s * 5)) * 0.06));
    if (s > 1.2) { giftArrow.visible = true; giftArrow.position.copy(GIFT).setY(GIFT.y + 3 + Math.abs(Math.sin(s * 3)) * 0.6); giftArrow.rotation.y = s * 2; }
  } else {
    const lid = gift.userData.lid; lid.position.set(-s * 2.2, 1.06 + s * 7 - s * s * 6, -s * 1.5); lid.rotation.set(s * 5, 0, s * 4); lid.visible = lid.position.y > -0.5;
    if (!prize) { prize = GIFTS[present].make(); prize.scale.setScalar(2.1); const l = glow('#ffd76a', 3.4, 0.5); l.position.y = -0.3; prize.add(l); scene.add(prize); }
    const home = jingle.loco.body.localToWorld(V(...GIFTS[present].at)), k = smooth(4, 6, s); prize.position.copy(GIFT); prize.position.y += 1 + smooth(0, 1.4, s) * 2.3; prize.position.lerp(home, k); prize.position.y += Math.sin(k * Math.PI) * 3; prize.scale.setScalar(2.1 - 1.1 * k); prize.rotation.set(Math.sin(s * 9) * 0.35, s * 2.2, 0); if (Math.random() < dt * 30) sparks.burst(prize.position, 1, ['#ffe08a', '#ffffff'], 1.6, 0.9, 1);
    if (s > 6.1) { scene.remove(prize); prize = null; gift.visible = false; save.done = save.bell = true; if (!save.gifts.includes(present)) save.gifts.push(present); lastGift = train.travel; store(); refresh(); wearGifts(); if (present === 'bell') train.ring = 1; if (GIFTS[present].tune) audio.playTune('box'); if (present === 'birds') sfx.birds(); sfx.golden(); sparks.burst(home, 60, ['#ffe08a', '#ffffff'], 5, 1.2, 3); cine = null; }
  }
}
if (save.done && !save.bell) save.done = false; // finished before Santa learned to land: let her meet him
if (save.done) santaStays(); if (save.bell && !save.gifts.includes('bell')) save.gifts.unshift('bell'); wearGifts(); world.finale = save.done;

// --- Between the lands ---------------------------------------------------------
/** Is the train under the mountain? */
function indoors() { if (flight) return false; const e = path.locate(path.d), s = path.d - e.start; if (e.seg === segs.T) return s > T_IN - 12 && s < T_OUT + 17; if (e.seg === segs.K1) return s > K_IN - 12; const o = path.offsetTo(segs.K1, K_OUT); return o !== null && o > 0 && o < 17; }
/** In the glass tunnel beneath the sea. */
function underSea(before = 0, after = 0) { const q = land.place?.sea; if (!q || flight) return false; const o = path.offsetTo(q.seg, q.from), e = path.locate(path.d), s = path.d - e.start; return e.seg === q.seg ? s > q.from - before && s < q.to + after : after > 0 && o !== null && o > 0 && o < q.to - q.from + after; }
let seaK = 0; const seaFog = new THREE.Color();
function tunnelView() { const st = land.swaps.find(q => [segs.T, segs.K1].includes(q.seg)); if (!st) return 'hall'; const o = path.offsetTo(st.seg, st.s); return o !== null && o > -26 && o < 30 ? 'hall' : 'tunnel'; }
const landAt = (x, z) => (x > -116 && Math.abs(z) < 200 ? Math.max(ground(x, z), ridge(x, z)) : skyFloor(x, z) - 6);
/** Standing at a platform where trains can be changed? */
function parked() { return Math.abs(train.speed) < 0.25 && lever === 0 ? rollingIn(-13, 24) : null; }
/** The platform she is at, or about to reach. */
function rollingIn(a = -42, b = 24) { return playing && !flight && !cine ? land.swaps.find(q => { const o = path.offsetTo(q.seg, q.s); return o !== null && o > a && o < b; }) : null; }
let wantSwap = null; // tapped while still moving: brake, creep up to the platform, then change
const swapBtn = $('#swap'); swapBtn.onclick = () => change(); let offered = null, justCame = false; // the platform she just changed at (true: not looked up yet). No offer to swap straight back there
function travelStory() {
  const near_ = rollingIn(); if (wantSwap) { const q = land.swaps.find(k => k.to === wantSwap), o = q && rollingIn() === q ? path.offsetTo(q.seg, q.s) : null; look.yield(); if (o === null) wantSwap = null; else if (parked()) change(wantSwap); else setLever(o < -7 && train.speed < 3 ? 1 : 0); } const far_ = k => { const o = path.offsetTo(k.seg, k.s); return o === null || Math.abs(o) > 60; }; /* well clear of where the offer begins (-42) and ends (24) */ if (justCame === true) justCame = land.swaps.find(k => !far_(k)) ?? false; if (justCame && far_(justCame)) justCame = false; const q = near_ === justCame ? null : near_; if (q !== offered) { offered = q; swapBtn.classList.toggle('up', !!q); if (q) { raise(q.to, true); const l = lands[q.to]; swapBtn.innerHTML = `<img alt="" data-pic="${l.who}" src="${pics[l.who] ?? 'data:,'}"><b>⇄</b><em>Drive ${l.title[0]}!</em>`; swapBtn.setAttribute('aria-label', 'Drive ' + l.who); void voicesFor(l.who); say('swap_' + q.to, { now: true }); if (save.at !== 'station') { save.at = 'station'; store(); } } }
  for (const sw of switches) if (sw.cross && (sw.land ?? 'snow') === land.id && !lands[sw.cross].train && path.list.some(e => e.seg === sw.options[sw.out]) && path.locate(path.d).seg === sw.options[sw.out]) raise(sw.cross);
  if (land === lands.snow && !lands.core.train) { const o = path.offsetTo(segs.T, DRILL_STOP); if (o !== null && o > -130 && o < 0) raise('core'); } // Ember should stand at her platform when we come
  for (const s of land.swaps) { const o = path.offsetTo(s.seg, s.s); if (o === null || !lands[s.to].train) continue; const l = lands[s.to], other = l.swaps.find(x => x.to === land.id);
    if (o > -130 && o < 60) { if (l.at !== other) beside(s.to); }
    if (o > -60 && o < -24 && lever > 0 && !['norway', 'moon', 'garden', 'core'].includes(s.to) && ![lands.moon, lands.garden, lands.core].includes(land)) once('arrive', 2); if (o > 60 && save.at === 'station') { save.at = land.id; store(); for (const sw of switches) if (sw.cross && (sw.land ?? 'snow') === land.id) setSwitch(sw, 1 - sw.out); } }
  if (land === lands.snow) { const o = path.offsetTo(segs.T, T_IN + 26); if (o !== null && o > 0 && o < 8 && lever > 0) once('inside', 2); return; }
  for (const [id, seg, s, a, b, n, dark] of land.cues ?? []) { const q = path.offsetTo(segs[seg], s); if (q !== null && q > a && q < b && lever > 0) { if (dark && dusk < 1) dusk = dark; once(id, n ?? 1); } }
  if (land !== lands.thai) return;
  const o = (seg, x, z, a, b) => { const q = path.offsetTo(seg, seg.nearest(x, z)); return q !== null && q > a && q < b && lever > 0; };
  if (o(segs.K2, -355, -8, -26, -8)) once('market', 2); if (o(segs.K3, -428, 6, 0, 12)) once('water'); if (o(segs.K2, -341, -32, 6, 14)) once('wave', 2); if (o(segs.K5, -271, 2, 10, 22) || o(segs.K2, -355, 22, 0, 9)) once('temple');
  if (!P().riders.length && !P().done && o(segs.K0, -305, -39, 0, 9)) once('friends');
}
/** Build a far land: rails, scenery, train and friends. Happens once, when she first comes near. */
function raise(id, now = false) {
  const l = lands[id]; if (!l.far || l.ready) return;
  l.work ??= raiser(id, l, () => l.hurry); l.hurry = now;
  if (now) { raising.delete(l); atOnce(l.work); } else raising.add(l);
}
/** Everything a new land needs, in small slices. In a hurry the card pictures are taken on the spot. */
function* raiser(id, l, hurry) {
  const g = (l.group = new THREE.Group()); g.visible = false; scene.add(g);
  buildRails(scene, g, tappable, l.rails, id, l.gravel); for (const s of switches) if (s.land === id) { s.post.userData.tap = 'switch'; s.post.userData.sw = s; } showSwitches(); yield;
  const q = (l.place = yield* l.build(g, tappable, { sparks, rockets, scene })); q.done = l.prog.done; l.stops = q.stops; l.station = q.station; yield;
  const f = makeFriends(l); yield; const cars = []; for (let i = 0; i < 5; i++) { cars.push(carriageOf(l.who, i)); yield; } const engine = engineOf(l.who); yield;
  l.friends = f; giveTrain(id, l, engine, cars); seatAll(l); yield;
  if (!hurry()) { let ready = false; prepareSurfaces(g).then(() => (ready = true)); while (!ready && !hurry()) yield 'wait'; }
  for (const s of l.shots) { shoot(l, s, !hurry()); yield 'wait'; } portrait(l, !hurry()); yield 'wait';
  mapFriends(l); resize(); l.ready = true; guide.shown = null;
}
/** Have the graphics card get ready for things that are still hidden. */
function prepareSurfaces(g) { const was = renderer.getRenderTarget(); renderer.setRenderTarget(composer.renderTarget1); const p = renderer.compileAsync(g, camera, scene).catch(() => {}); renderer.setRenderTarget(was); return p; }
/** One piece of a new land every few frames, so the train keeps rolling. */
function raiseMore() { if (!raising.size) return; const l = [...raising][0], t = performance.now(); do { const r = l.work.next(); if (r.done) { raising.delete(l); break; } if (r.value === 'wait') break; } while (performance.now() - t < 4);
}
/** Take over a train. `now` skips the walk across the bridge. */
function board(id, now) {
  raise(id, true); const l = lands[id]; if (l !== land) { train.setInside(false); train.mine(false); train.speed = 0; if (train.route) train.route = null; }
  land = l; train = l.train; path = l.path; train.mine(true); train.show(true); train.place(0); l.at = null; friends = l.friends; upcoming = null; orbit.yaw = orbit.pitch = 0; snap = true; goalNow = null; guide.shown = null;
  audio.layers.clear(); friends.forEach(f => f.state === 'ride' && audio.layers.add(f.name)); audio.visit(id); scene.userData.light = land.light; buildSlots(); refresh(); buildPaints(); showSwitches(); train.setInside(view === 2); void voicesFor(l.who); void now;
}
const overThere = pointer.clone(); overThere.traverse(o => { if (o.material) { o.material = o.material.clone(); } }); overThere.scale.setScalar(1); scene.add(overThere);
const walker = engineer(); walker.visible = false; scene.add(walker);
/** The engineer hops off, crosses the footbridge and climbs into the other train. */
function change(want) {
  const soon = rollingIn(); if (day.tired || !soon || (want && want !== soon.to)) return; const q = parked(); if (!q) { wantSwap = soon.to; return; } wantSwap = null; const v = voyages[q.voyage]; if (v && v.rider === land.id) return setOff(v, 1, () => { raise(q.to, true); beside(q.to); walkOver(q); }); raise(q.to, true); beside(q.to); walkOver(q);
}
/** The train of another land waits where it meets this one. */
function beside(id) { const l = lands[id], other = l.swaps.find(x => x.to === land.id), v = Object.values(voyages).find(q => q.rider === id); if (v) { v.set(v.far === land.id ? 1 : 0); l.train.carry = v.carry; } /* the journey ends where she is */ if (l.at === other || l.train.route) return; l.at = other; l.train.path = l.path = new Path(other.seg, other.s); l.train.speed = 0; l.train.place(0); }
/** The whole train travels, then `then` happens. */
function setOff(v, dir, then) { swapBtn.classList.remove('up'); offered = null; train.setInside(false); orbit.yaw = orbit.pitch = 0; cine = { t: 0, s: 0, stage: 'voyage', v, dir, then, spoken: 0 }; audio.whistle(true, land.who); setTimeout(() => audio.whistle(false), 1100); if (dir > 0) raise(v.far); }
function sailing(s) {
  const c = cine, l = lands[c.v.rider], q = c.v.sail(s, c.dir, l.train); if (c.v.night) dusk = Math.max(dusk, 0.6); l.train.carry = c.v.carry; l.train.place(performance.now() / 1000); if (c.v.script) return liftOff(c, s, q); if (c.spoken === 0 && s > 2.5) { c.spoken = 1; once(c.v.lines[0], 9); } else if (c.spoken === 1 && q > 0.36) { c.spoken = 2; once(c.v.lines[1], 9); }
  arrived(c, q);
}
function arrived(c, q) {
  if (q < 1) return; cine = null; snap = false; audio.whistle(true, land.who); setTimeout(() => audio.whistle(false), 700); c.then();
}
function walkOver(q) {
  const to = lands[q.to], under = land !== to && [land, to].every(l => l === lands.snow || l === lands.thai), pts = !under ? across(train, to.train) : land === lands.snow ? mountain.station.walk : [...mountain.station.walk].reverse(), len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1]));
  swapBtn.classList.remove('up'); offered = null; sfx.hop(); say('bye', { now: true }); train.setInside(false); train.mine(false); walker.visible = true; walker.position.copy(pts[0]); orbit.yaw = orbit.pitch = 0;
  cine = { t: 0, s: 0, stage: 'change', from: land.id, to: to.id, pts, len, end: len.at(-1) / 5.2 + 0.6, at: walker.position, crowd: under ? guests(to) : [], under };
}
/** Two trains share one platform: hop off, walk over, hop on. */
function across(a, b) { const cab = t => t.loco.group.localToWorld(V(0, 1.9, -1.4)), p = cab(a), q = cab(b), d = q.clone().sub(p), deck = Math.min(p.y, q.y) - 1.15, on = k => p.clone().addScaledVector(d, k).setY(deck); const w = 2.3 / Math.hypot(d.x, d.z); return [p, on(w), on(0.5), on(1 - w), q]; }
function changing(s) {
  const c = cine, d = Math.max(0, s - 0.3) * 5.2, L = c.len; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const k = Math.min(1, (d - L[i - 1]) / (L[i] - L[i - 1])), a = c.pts[i - 1], b = c.pts[i], leap = i === 1 || i === L.length - 1; walker.position.lerpVectors(a, b, k); walker.position.y += leap ? Math.sin(k * Math.PI) * 1.3 : Math.abs(Math.sin(s * 9)) * 0.16; walker.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); walker.rotation.z = Math.sin(s * 9) * 0.1; if (Math.floor(s * 5.7) !== Math.floor((s - 0.017) * 5.7)) sfx.step();
  c.crowd.forEach(q => q(s)); if (s < c.end) return; c.crowd.forEach(q => q(99)); walker.visible = false; cine = null; board(c.to); justCame = true; const v = Object.values(voyages).find(k => k.rider === c.to && k.far === c.from); if (v) { save.land = c.to; save.at = 'station'; store(); setOff(v, 0, () => { justCame = true; story.away = true; }); return; } sfx.ding(); sparks.burst(train.loco.group.position.clone().setY(3.5), 70, PARTY, 6, 1.2, 4); save.land = c.to; save.at = 'station'; store(); say('greet', { now: true }); audio.whistle(true, land.who); setTimeout(() => audio.whistle(false), 700);
}
/** One friend comes along as a guest; the others drink cocoa at the station cafe until Jingle leaves again. */
function guests(to) {
  const out = [], seats = mountain.station.seats, ride = lands.snow.friends.filter(f => f.state === 'ride').sort((a, b) => a.wagon - b.wagon), move = (mesh, parent, pos, turn, delay, size) => { const from = mesh.getWorldPosition(V(0, 0, 0)), goal = V(0, 0, 0); let there = false; out.push(s => { if (there || s < delay) return; const k = Math.min(1, (s - delay) / 1.2); if (mesh.parent !== scene) scene.attach(mesh); goal.copy(pos); parent.localToWorld(goal); mesh.position.lerpVectors(from, goal, k); mesh.position.y += Math.sin(k * Math.PI) * 4; if (k === 1) { there = true; parent.add(mesh); mesh.position.copy(pos); mesh.rotation.set(0, turn, 0); mesh.scale.setScalar(size); } }); };
  caveG.updateMatrixWorld(true); ride.forEach((f, i) => { f.joy = 6; if (to !== lands.snow) i === ride.length - 1 ? move(f.mesh, to.train.wagons.at(-1).seat, V(0.42, 0, -0.95), 0.3, 1.2, 0.72) : move(f.mesh, caveG, seats[i], -Math.PI / 2 + (i % 2 ? 2.6 : 0.5), 0.5 + i * 0.35, 1.15); else move(f.mesh, jingle.wagons[f.wagon].seat, V(0, 0, 0), 0, 0.5 + i * 0.3, 1.15); });
  if (bunny.state === 'ride') to !== lands.snow ? move(bunny.mesh, caveG, seats[5], 1, 2, 0.62) : move(bunny.mesh, jingle.wagons.at(-1).seat, V(0.5, 0, -0.95), 0.3, 1.6, 0.62); return out;
}
function landFinale() { P().done = true; store(); refresh(); cine = { t: 0, s: 0, stage: 'party' }; land.place.party = 0.01; fire = land === lands.moon ? 4 : land === lands.core ? 0 : 22; /* the Moon keeps its sky clear for the Earth, and a cave has no sky */ friends.forEach(f => (f.joy = 30)); orbit.yaw = orbit.pitch = 0; sfx.ding(); audio.restartMusic(); say('done', { now: true }); }

/** Now and then the other train flies by and toots. */
let passing = null, passT = 45;
function flyPast(dt) {
  if (passing) { const p = passing; p.t += dt; p.d += dt * p.speed; p.train.speed = p.speed; p.train.travel += dt * p.speed; p.train.place(performance.now() / 1000); if (Math.random() < dt * 30) sparks.burst(p.train.wagons.at(-1).group.position, 2, ['#ffe9a8', '#ffffff', '#ff9df0', '#9fd4ff'], 1.6, 1.8, 0.8); if (!p.told && p.d > p.length * 0.42) { p.told = true; audio.whistle(true, p.land.who); setTimeout(() => audio.whistle(false), 800); once('passby', 2); } if (p.d > p.length) passOver(); return; }
  if (flight || cine || indoors() || lever <= 0 || (passT -= dt) > 0) return; const l = land === lands.snow ? lands.thai : land === lands.thai ? lands.snow : null; if (!l) return; passT = 100 + Math.random() * 80;
  path.at(path.d, pos, tan); path.head(path.d, tan); passing = new FlyPast(pos, tan, l.train.length); passing.train = l.train; passing.land = l; l.at = null; l.train.route = passing; l.train.show(true); l.train.place(0);
}
function passOver() { if (!passing) return; const { train: t, land: l } = passing; passing = null; t.route = null; t.speed = 0; t.path = l.path = new Path(l.swaps[0].seg, l.swaps[0].s); t.place(0); }

// Which places are drawn, and in what light
const beamDir = SUN.clone(), LIGHT = { snow: { sky: '#a3b8ff', low: '#c9b4dc', hemi: 1.25, sun: '#ffd9a8', power: 2.9, fog: '#b99ac6', near: 60, far: 300 }, thai: { sky: '#cfe8ff', low: '#bccb92', hemi: 1.3, sun: '#fff0cc', power: 3, fog: '#cfe9ec', near: 80, far: 330 }, cave: { sky: '#cdbcff', low: '#ffc58a', hemi: 1.55, sun: '#ffd3a0', power: 1.5, fog: '#2c2352', near: 34, far: 175 } }, mixA = new THREE.Color(), mixB = new THREE.Color(), DOWN = V(-0.22, 1, 0.24).normalize();
let dayNow = 0; const THAI_BOX = { x0: -470, x1: -252, z0: -140, z1: 90 }, SKY = Object.fromEntries(['d0', 'd1', 'd2', 'd3'].map(k => [k, skyMat.uniforms[k].value.clone()])), mixed = {}, m1 = new THREE.Color(), m2 = new THREE.Color();
const blend = (a, b, k) => { for (const q in a) mixed[q] = typeof a[q] === 'number' ? a[q] + (b[q] - a[q]) * k : '#' + m1.set(a[q]).lerp(m2.set(b[q]), k).getHexString(); return mixed; };
/** The rocket: lines at their own moments, big numbers on the screen, and its own sounds. */
const countEl = $('#count');
function liftOff(c, s, q) {
  const v = c.v; while (v.sounds.length) sfx[v.sounds.shift()]?.(); const next = v.script[v.said]; if (next && v.c >= next[0]) { v.said++; const late = v.c > next[0] + 1.5; /* she skipped ahead with Enter */ if (!late && /^n\d|push/.test(next[1])) say(next[1], { now: true }); else if (!late) once(next[1], 9); }
  const n = q < 1 ? v.count : ''; if (countEl.textContent !== n) { countEl.textContent = n; countEl.classList.toggle('up', !!n); if (n) { countEl.classList.remove('pop'); void countEl.offsetWidth; countEl.classList.add('pop'); } }
  if (v.free > 0.5) friends.forEach(f => (f.joy = Math.max(f.joy, 1))); arrived(c, q);
}
let space = 0, aloft = 0; // space: 1 under the black sky. aloft: how far the friends float up out of their seats
/** What is different for Luna: springs that bob, friends who float, and lamps that blink instead of a whistle. */
function lightness(dt) {
  const { bud } = voyages, fl = lands.garden.train; if (fl) fl.wagons.forEach((w, i) => { const a = bud.under ? bud.free : (lands.garden.place?.lift ?? 0) * 1.2; w.seat.position.y = 1.1 + a * (0.75 + 0.25 * Math.sin(time * 0.9 + i * 1.9)); w.seat.rotation.set(a * 0.2 * Math.sin(time * 0.7 + i), a * 0.5 * Math.sin(time * 0.4 + i * 2), a * 0.3 * Math.sin(time * 0.6 + i * 3)); });
  const t = lands.moon.train, v = voyages.rocket; if (!t) return; t.bounce = !t.route && !t.carry; const up = v.under ? v.free : land === lands.moon && floating(-4) ? 0.55 : 0; aloft += (up - aloft) * Math.min(1, dt * 2.5); flash = Math.max(0, flash - dt);
  t.wagons.forEach((w, i) => { w.seat.position.y = 1.1 + aloft * (1.05 + 0.3 * Math.sin(time * 0.9 + i * 1.9)); w.seat.rotation.set(aloft * 0.25 * Math.sin(time * 0.7 + i), aloft * 0.5 * Math.sin(time * 0.4 + i * 2), aloft * 0.35 * Math.sin(time * 0.6 + i * 3)); });
  const b = t.loco.beam, on = flash > 0 && Math.sin(time * 19) > 0; b.scale.setScalar(on ? 9 : 3.2); b.material.opacity = on ? 1 : 0.6;
}
function surroundings(dt) {
  const x = camera.position.x, inHere = !playing ? land !== lands.snow || path.locate(path.d).seg === segs.T : indoors(), c = inHere ? Math.min(smooth(-103, -122, x), smooth(-263, -244, x)) : 0, evening = (land.place?.party > 0 && cine) || dusk > 0 || day.evening ? 0.12 : 1; dayNow += (evening - dayNow) * Math.min(1, dt * (dusk > 0 ? 2 : day.evening ? 0.25 : 0.8)); const z = camera.position.z, off = a => Math.hypot(Math.max(a.x0 - x, 0, x - a.x1), Math.max(a.z0 - z, 0, z - a.z1)); let farL = null, farK = 0; for (const l of Object.values(lands)) if (l.far) { const k = smooth(95, 0, off(l.area)); if (k > farK) { farK = k; farL = l; } }
  const { rocket, bud, drill } = voyages; if (rocket.under) { farK = rocket.space; farL = lands.moon; } else if (bud.under) { farK = 1; farL = lands[bud.world]; } else if (drill.under && drill.inside) { farK = 1; farL = lands.core; } space = farL?.airless ? farK : 0; audio.vacuum(space > 0.5);
  const away = Math.max(farK, smooth(-125, -235, x)), d = away * (farL?.airless ? 1 : Math.max(0.12, dayNow));
  const e = path.locate(path.d), s = path.d - e.start, mine = land === lands.snow, close = mine ? e.seg === segs.T && s > T_IN - 95 || (path.offsetTo(segs.T, T_OUT) ?? 99) < 60 : e.seg === segs.K1 || (path.offsetTo(segs.K1, K_OUT) ?? 99) < 70 || (e.seg === segs.K4);
  overThere.visible = !!offered && !cine && !!lands[offered.to].train && voyages[offered.voyage]?.rider !== land.id; if (overThere.visible) { const t = lands[offered.to].train.loco.group.position; overThere.position.set(t.x, t.y + 7.4 + Math.abs(Math.sin(time * 3)) * 1.2, t.z); overThere.rotation.y = time * 1.5; }
  caveG.visible = !flight && close || !playing && inHere; mountain.darks.forEach(q => (q.visible = !caveG.visible));
  snowG.visible = flight && land !== lands.moon ? x > -300 : land === lands.moon && x < 290 || land === lands.core && x < 500 || (land === lands.norway && z < 340 && x > -190) || mine && (!inHere || x > -150 || (e.seg === segs.T && (s < T_IN + 45 || s > T_OUT - 45))); thaiG.visible = off(THAI_BOX) < (flight || cine?.stage === 'voyage' ? 230 : 120) && (flight || (!mine && (!inHere || x < -230)));
  for (const l of built()) if (l.far) l.group.visible = off(l.area) < (flight || cine?.stage === 'voyage' ? 210 : 130);
  for (const l of built()) if (l !== land) l.train.show(!!l.train.route || !!l.at && (![segs.T, segs.K1].includes(l.at.seg) || caveG.visible)); if (!playing && inHere) { lands.snow.train.show(true); lands.thai.train.show(true); }
  flakes.visible = c < 0.5 && away < 0.5; flakes.material.opacity = 0.85 * (1 - smooth(0.1, 0.5, away));
  const A = LIGHT.snow, C = LIGHT.cave, B = farL ? blend(LIGHT.thai, farL.light, farK) : LIGHT.thai, col = k => mixA.set(A[k]).lerp(mixB.set(B[k]), d).lerp(mixB.set(C[k]), c), num = k => (A[k] + (B[k] - A[k]) * d) * (1 - c) + C[k] * c;
  for (const k in SKY) { skyMat.uniforms[k].value.copy(SKY[k]); if (farL) skyMat.uniforms[k].value.lerp((farL.skyV ??= Object.fromEntries(farL.sky.map((q, i) => ['d' + i, new THREE.Vector3(...q)])))[k], farK); }
  hemi.color.copy(col('sky')); hemi.groundColor.copy(col('low')); hemi.intensity = num('hemi'); sun.color.copy(col('sun')); sun.intensity = num('power'); scene.fog.color.copy(col('fog')); scene.fog.near = num('near'); scene.fog.far = num('far'); seaK += ((camera.position.y < -1 && underSea(20, 20) ? 1 : 0) - seaK) * Math.min(1, dt * 3); if (seaK > 0.01) { scene.fog.color.lerp(seaFog.set(land.place?.sea?.dark ?? '#1f7f9f'), seaK); scene.fog.near += (14 - scene.fog.near) * seaK; scene.fog.far += (105 - scene.fog.far) * seaK; } beamDir.copy(SUN).lerp(DOWN, c).normalize();
  const env = d > 0.5 ? morningSky : eveningSky; if (scene.environment !== env) scene.environment = env; scene.environmentIntensity = 0.55 * (0.25 + 0.75 * Math.abs(d * 2 - 1)) * (1 - c * 0.35);
  if (space > 0) { const q = EARTH.eclipse * space, dark = land === lands.moon ? (land.place?.shade ?? 0) * space : 0; sun.intensity *= (1 - 0.95 * q) * (1 - 0.93 * dark); hemi.intensity *= (1 + 0.35 * q) * (1 - 0.45 * dark); hemi.color.lerp(mixA.set('#ff6a3c'), q * 0.85); hemi.groundColor.lerp(mixA.set('#7a2418'), q * 0.8); scene.environmentIntensity *= 1 - space * (0.6 + 0.25 * Math.max(q, dark)); }
  world.heavens.at(camera, time, Math.max(d, space)); rocket.deep = bud.under ? bud.deep : 0; bud.px = ratio * viewH() / 700; rocket.heavens(space, time); bud.heavens(time); drill.heavens(time); audio.echo(c);
}

// --- Every frame -------------------------------------------------------------
const eye = V(0, 0, 0), aim = V(0, 0, 0), wantEye = V(0, 0, 0), wantAim = V(0, 0, 0), pos = V(0, 0, 0), tan = V(0, 0, 0), side = V(0, 0, 0), UP = V(0, 1, 0); 
/** Beside a shared platform the camera stays on the open side. */
function nearSwap() { if (flight) return; for (const q of land.swaps) if (q.yaw !== undefined) { const o = path.offsetTo(q.seg, q.s); if (o !== null && o > -40 && o < 30) return q.yaw; } }
function cameraWork(dt) {
  const way = flight ?? path; way.at(way.d - 2, pos, tan); way.head(way.d - 2, tan); side.crossVectors(UP, tan).normalize(); const tilt = playing && !filming() && (view === 1 || view === 2) ? train.loco.group.up : UP; camera.up.lerp(tilt, view === 2 ? 1 : Math.min(1, dt * 14)).normalize(); const tall = Math.max(1, 1.15 / camera.aspect);
  let rate = 4;
  const deep = underSea() ? 'tunnel' : indoors() ? tunnelView() : null;
  if (!playing && land === lands.snow && path.d > 0 && path.locate(path.d).seg === segs.T || !playing && land === lands.thai && path.locate(path.d).seg === segs.K1) { const a = Math.sin(time * 0.1) * 0.5; wantAim.set(-190, 4.5, 0); wantEye.set(-190 + Math.sin(a) * 14, 10, 6 + Math.cos(a) * 26); rate = 1.5; }
  else if (!playing && land !== lands.snow) { const a = 0.6 + Math.sin(time * 0.1) * 0.4; wantAim.copy(pos).setY(pos.y + 3); wantEye.copy(wantAim).addScaledVector(tan, Math.cos(a) * 24).addScaledVector(side, -Math.sin(a) * 22); wantEye.y += 8; rate = 1.5; }
  else if (filming() && cine.stage === 'voyage') rate = cine.v.camera(wantEye, wantAim, cine.s, tall);
  else if (filming() && cine.stage === 'change' && !cine.under) { const m = cine.pts[2]; wantEye.copy(m).addScaledVector(tan, 14).addScaledVector(side, 3); wantEye.y += 7; wantAim.copy(cine.at); wantAim.y += 0.8; rate = 2.6; }
  else if (filming() && cine.stage === 'change') { wantEye.set(-190 + (cine.at.x + 190) * 0.3, 9.5 - cine.at.y * 0.12, 17); wantAim.copy(cine.at); wantAim.y += 0.8; rate = 2.6; }
  else if (filming() && cine.stage === 'party' && land.film) rate = land.film(wantEye, wantAim, cine.t, Math.min(1.7, tall));
  else if (filming() && cine.stage === 'party') { const a = -0.5 + cine.t * 0.05, b = land.beam; const turn = land.view ?? 0; wantAim.set(b.x, b.y + 8 + smooth(2, 12, cine.t) * 9, b.z + (turn ? 0 : 4)); wantEye.set(b.x + Math.sin(a + turn) * 40, b.y + 7, b.z - Math.cos(a + turn) * 44); wantEye.y = Math.max(wantEye.y, landAt(wantEye.x, wantEye.z) + 3); rate = 1.4; }
  else if (!playing) { const a = 0.95 + Math.sin(time * 0.12) * 0.35; wantAim.set(4, 5.5, 34); wantEye.set(4 + Math.sin(a) * 30 * tall, 10, 40 + Math.cos(a) * 19 * tall); rate = 1.5; }
  else if (filming() && (cine.stage === 'fly' || cine.stage === 'hop')) { const a = -0.62 + cine.t * 0.03, q = smooth(5, 10, cine.stage === 'hop' ? 12 : cine.s); wantAim.set(-7 * q, 9 - 5 * q, 27); wantEye.set(Math.sin(a) * 42 * tall, 15 - q * 3, 30 + Math.cos(a) * (33 - q * 8) * tall); rate = 1.3; }
  else if (filming()) { const open = cine.stage === 'open' ? smooth(3.6, 5, cine.s) : 0; wantAim.set(-7.9, 2.3, 33.4).lerp(train.loco.group.position.clone().setY(2.5), open); wantEye.set(-9.6 + open * 10, 6.6 + open * 3, 33.5 + (12.5 + open * 7) * Math.min(1.5, tall)); rate = 2.4; }
  else if (view === 2) { const l = train.loco.body; l.localToWorld(wantEye.set(0.22, 2.98, -2.42)); l.localToWorld(wantAim.set(0.75, 1.6, 6)); wantAim.sub(wantEye).applyAxisAngle(tilt, orbit.yaw).add(wantEye); wantAim.addScaledVector(tilt, -orbit.pitch * 8); snap = true; }
  else if (view === 1) { train.loco.group.localToWorld(wantEye.set(0, 5.35, -3.1)); train.loco.group.localToWorld(wantAim.set(0, 2.9, 14)); wantAim.sub(wantEye).applyAxisAngle(tilt, orbit.yaw).add(wantEye); wantAim.addScaledVector(tilt, -orbit.pitch * 12); rate = 22; }
  else if (deep === 'tunnel') { // close behind and above, between the lights
    const d = path.d - 15 * Math.min(1.25, orbit.zoom); path.at(Math.max(d, path.list[0].start + 0.5), wantEye); path.head(d, tan); side.crossVectors(UP, tan).normalize(); wantEye.addScaledVector(side, -3.6); wantEye.y += 6.2; path.at(path.d + 3, wantAim); wantAim.y += 2.2; wantAim.sub(wantEye).applyAxisAngle(UP, orbit.yaw).add(wantEye); wantAim.y -= orbit.pitch * 12; rate = 5;
  } else {
    const sky = view === 3, d = Math.min(deep ? 23 : 99, (sky ? 62 : flight ? 25 : 19) * orbit.zoom * tall), p = Math.min(1.45, Math.max(0.12, (sky ? 0.95 : 0.42) + orbit.pitch)), yaw = (flight ? 0.22 : sky ? 0.5 : deep && land === lands.snow ? -0.55 : nearSwap() ?? 0.62) + orbit.yaw;
    wantAim.copy(pos).addScaledVector(tan, sky ? 0 : 1.5); wantAim.y += 2;
    wantEye.copy(wantAim).addScaledVector(tan, -Math.cos(yaw) * Math.cos(p) * d).addScaledVector(side, -Math.sin(yaw) * Math.cos(p) * d); wantEye.y += Math.sin(p) * d; if (!deep) wantEye.y = Math.max(wantEye.y, landAt(wantEye.x, wantEye.z) + 2.5);
    if (sky) rate = 2.2;
  }
  if (playing && eye.distanceTo(wantEye) > 160) snap = true; const k = snap ? 1 : 1 - Math.exp(-dt * rate), ka = snap ? 1 : 1 - Math.exp(-dt * Math.max(rate, 6) * (filming() || !playing ? 0.25 : 1)); snap = false; eye.lerp(wantEye, k); aim.lerp(wantAim, ka);
  nearFadeOn.value = view === 1 || view === 2 ? 0 : land === lands.snow || flight || filming() ? 14 : Math.max(14, eye.distanceTo(train.loco.group.position) * 0.74);
  camera.position.copy(eye); camera.lookAt(aim); if (camera.fov !== lens()) { camera.fov = lens(); camera.updateProjectionMatrix(); }
  // Head look: turn and nod to look around, tilt rolls the horizon gently
  if (filming()) { camera.rotateOnWorldAxis(UP, orbit.yaw); camera.rotateX(-orbit.pitch * 0.9); }
  if (playing) { const part = flight && driving() ? 0.35 : 1; camera.rotateOnWorldAxis(tilt, -look.yaw * 0.9 * part); camera.rotateX(look.pitch * 0.8 * part); camera.rotateZ(look.roll * 0.4); }
}

function step(dt) {
  time += dt; raiseMore();
  if (playing) {
    const ms = performance.now();
    if (look.active && look.update(ms, dt)) {
      if (!flight || !driving()) orbit.yaw -= look.turn.rate * dt; const g = look.take(); if (driving()) { if (g.notch && !hands.palm) setLever(lever + Math.sign(g.notch)); if (g.route && !flight) choose(g.route > 0 ? 1 : 0); }
      const blow = driving() && (look.brow || hands.waving); if (blow !== whistleHead) whistle(whistleHead = blow);
    } else { if (!look.active) look.yaw = look.pitch = look.roll = 0; if (whistleHead) whistle(whistleHead = false); }
    if (flySoon && !boxedIn()) fly();
    if (!flight && !rolling(dt)) { const goal = targetSpeed(), rate = Math.abs(goal) < Math.abs(train.speed) || goal * train.speed < 0 ? easy || 6.5 : onMountain() !== null ? 8 : 3.2, dv = goal - train.speed; train.speed += Math.sign(dv) * Math.min(Math.abs(dv), rate * dt); }
    train.notch = lever; train.whistling = whistling; if (train.inside !== (view === 2 && !filming())) train.setInside(view === 2 && !filming()); if (flight) flightStep(dt); else { train.move(dt); if (!day.asleep || cine) story(dt); } audio.setTempo(Math.min(1, Math.abs(train.speed) / 11)); flyPast(dt);
    const v = Math.abs(train.speed);
    if (Math.floor(train.travel / 1.35) !== chuff) { chuff = Math.floor(train.travel / 1.35); train.loco.diesel ? sfx.purr(v / 11) : sfx.chuff(v / 11); const c = train.loco.group.localToWorld(train.loco.chimney.clone()); if (![lands.moon, lands.garden].includes(land) && (!train.loco.diesel || chuff % 3 === 0)) puff(c, V(Math.random() - 0.5, 3.2, Math.random() - 0.5), train.loco.diesel ? 0.6 : 1.25, train.loco.diesel ? 1.1 : 1.8); }
    if (train.speed < -0.3 && (beepT -= dt) < 0) { beepT = 0.7; sfx.beep(); }
    if (whistling && ![lands.moon, lands.garden].includes(land) && Math.random() < dt * 25) puff(train.loco.group.localToWorld(V(0.3, 3.3, 0.15)), V((Math.random() - 0.5) * 3, 5, (Math.random() - 0.5) * 3), 0.8, 0.7);
    if (cine) { cine.t += dt; if (lever !== 0) cine.own = true; } if (document.body.classList.contains('show') !== filming()) document.body.classList.toggle('show', filming());
  }
  if (snowG.visible && (smokeT -= dt) < 0) { smokeT = 0.45; const s = world.smokers[Math.floor(Math.random() * world.smokers.length)]; if (s.distanceTo(camera.position) < 90) puff(s, V(0.3, 1.1, 0.2), 1.1, 3.4); }
  for (const l of built()) if (l === land || l.train.shown || (l.group.visible && flight)) l.friends.forEach(f => { f.joy = Math.max(0, f.joy - dt); const talk = say.speaker === f.name ? 0.5 : 0; animate(f.mesh, time * (f.state === 'ride' ? 6.5 : 4) + f.phase, Math.min(1, f.joy + talk)); if (f.state === 'wait') f.mesh.position.y = f.stop.pos.y + Math.abs(Math.sin(time * 5 + f.phase)) * 0.45 * Math.min(1, f.joy); f.beacon.material.opacity = 0.42 + 0.2 * Math.sin(time * 4); });
  for (const [o, w] of wob) { w.t += dt; const k = Math.sin(w.t * 22) * Math.exp(-w.t * 5) * 0.16; o.scale.set(w.s * (1 - k), w.s * (1 + k), w.s * (1 - k)); if (w.t > 1.1) { o.scale.setScalar(w.s); wob.delete(o); } }
  if (land === lands.core) { while (land.place?.sounds.length) sfx[land.place.sounds.shift()](); friends.forEach(f => { f.mesh.userData.egg.visible = !P().done; }); } // the eggs are in the nest now
  if (fire > 0) { fire -= dt; if (Math.random() < dt * 2.6) { rockets.burst(land === lands.snow ? V((Math.random() - 0.5) * 70, 26 + Math.random() * 16, 5 - Math.random() * 25) : V(land.beam.x + (Math.random() - 0.5) * 70, land.beam.y + 26 + Math.random() * 16, land.beam.z + (Math.random() - 0.5) * 40), 130, [PARTY[Math.floor(Math.random() * 6)], PARTY[Math.floor(Math.random() * 6)]], 15, 2, 4); sfx.boom(); } }
  santaStory(dt);
  dusk = Math.max(0, dusk - dt); if (starWait > 0 && (starWait -= dt) <= 0) { starT = 2.4; sfx.star(); }
  if (starT > 0) { starT -= dt; const k = 1 - starT / 2.4; star.visible = starT > 0; camera.getWorldDirection(tmp).setY(0).normalize(); const r = V(-tmp.z, 0, tmp.x); star.position.copy(camera.position).addScaledVector(tmp, 90).addScaledVector(r, -50 + 100 * k); star.position.y += 46 - 22 * k; rockets.burst(star.position, 3, ['#fff2c0', '#9fd4ff'], 1.5, 0.9, 1); }
  sparks.update(dt); rockets.update(dt); updatePuffs(dt); cameraWork(dt); surroundings(dt); lightness(dt); if (flakes.visible) updateSnow(time, dt); world.update(time, dt, camera); if (caveG.visible) mountain.update(time); for (const l of built()) if (l.far && l.group.visible) l.place.update(time, dt, l === land && !flight ? path : null, (p, ...a) => sparks.burst(p, ...a), l === land ? train : null, 1 - dayNow); skyMat.uniforms.time.value = time; if (thaiG.visible) thai.update(time, dt, land === lands.thai && !flight ? path : null, (p, ...a) => sparks.burst(p, ...a));
  for (const v of Object.values(voyages)) v.update(time, dt, cine?.v === v || v.near(camera.position), (p, ...a) => sparks.burst(p, ...a));
  guide();
  world.darks.forEach(d => (d.visible = filming() || !(view === 1 || view === 2)));
  const c = playing && (!filming() || land !== lands.snow || cine.stage === 'open') ? train.loco.group.position : tmp.set(0, 0, 30); sun.target.position.set(Math.round(c.x / 4) * 4, Math.round(c.y / 4) * 4, Math.round(c.z / 4) * 4); sun.position.copy(sun.target.position).addScaledVector(beamDir, 75);
}

// Finishing: contact shadows, glow, then a gentle colour grade. Quality steps
// down by itself if the device cannot keep up.
const touch = matchMedia('(pointer: coarse)').matches; let quality = touch ? 1.5 : 1.75, ratio = 1;
const sharp = () => Math.max(Math.min(1, devicePixelRatio), Math.min(devicePixelRatio, quality, Math.sqrt(2.6e6 / (innerWidth * viewH())))); // no more than 2.6 million pixels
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
  if (openDuo() !== wasOpenDuo) { wasOpenDuo = !wasOpenDuo; if (save.desk === undefined) { wantDesk = wasOpenDuo; if (!wantDesk) { desk = false; document.body.classList.remove('desk'); $('#desk').setAttribute('aria-pressed', false); } else $('#desk').setAttribute('aria-pressed', true); } }
  if (wantDesk) { desk = innerHeight > innerWidth * 1.05; document.body.classList.toggle('desk', desk); document.documentElement.style.setProperty('--desk', deskH() + 'px'); } // lying sideways there is no room for a desk
  ratio = sharp();
  renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, viewH(), false); composer.setPixelRatio(ratio); composer.setSize(innerWidth, viewH());
  camera.aspect = innerWidth / viewH(); camera.fov = lens(); camera.updateProjectionMatrix(); puffMesh.material.uniforms.h.value = viewH() * ratio / (2 * Math.tan(camera.fov * Math.PI / 360));
}
void prepareSurfaces(scene); addEventListener('resize', resize); if (folded.matches || (save.desk && !$('#desk').hidden)) setDesk(true); else resize();
// Full speed only while something is happening: 60 pictures a second when driving, 30 when
// parked or on the menus, 12 when another window is in front.
let last = performance.now(), slow = 0, touched = 0, front = document.hasFocus();
for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel']) addEventListener(e, () => (touched = performance.now()), { passive: true, capture: true });
addEventListener('focus', () => (front = true)); addEventListener('blur', () => (front = false));
const pace = now => { if (pauseBox.open || atDesk()) return 12; if (day.asleep) return day.t < 20 ? 30 : 2; const moving = playing && (flight || cine || Math.abs(train.speed) > 0.1); return moving ? (front ? 60 : 30) : !front && !look.active ? 12 : now - touched < 1200 && playing ? 60 : 30; };
renderer.setAnimationLoop(now => {
  const fps = pace(now); if (now - last < 1000 / fps - 3) return;
  const raw = (now - last) / 1000; last = now; playTime(Math.min(raw, 1)); if (!pauseBox.open && !atDesk()) step(Math.min(raw, 0.1)); if (shadowTick++ % 2 === 0) renderer.shadowMap.needsUpdate = true; composer.render();
  if (fps === 60 && raw < 0.2) slow = raw > 0.024 ? slow + 1 : Math.max(0, slow - 2);
  if (slow > 75) { slow = 0; if (ao.enabled) ao.enabled = false; else if (ratio > 1) { quality = Math.max(1, ratio - 0.35); resize(); } }
});
if (!save.asked) setTimeout(() => { nameTime(true); if (navigator.mediaDevices?.getUserMedia) prepareEar(() => {}); }, 300); // get ready behind the title
$('#title h1').textContent = lands[startLand].title[0]; $('#title p').textContent = lands[startLand].title[1]; board(startLand, true); justCame = !!leftOff || startLand !== 'snow'; snap = true; $('#play').disabled = false; setLever(0);
loadVoices(save.name, (state, p) => {
  const v = $('#voices'); v.hidden = state === 'ready'; v.style.setProperty('--p', p * 100 + '%'); v.querySelector('span').textContent = state === 'failed' ? 'Voices could not load' : 'Teaching everyone to talk…'; if (state === 'failed') setTimeout(() => (v.hidden = true), 5000);
});
window.game = { games, save, playtime, playTime, day, wmap, segs,  voyages, sailing, findGoal, orbit, wearGifts, tap, get cine() { return cine; }, roll, setView, locked, slopeHere, atPlatform, get view() { return view; }, get upcoming() { return upcoming; }, choose, fly, land: comeDown, lands, change, landFinale, passOver, startPass: () => { passT = 0; }, thai, mountain, get here() { return land.id; }, get path() { return path; }, get train() { return train; }, get friends() { return friends; }, thaiG, snowG, caveG, camera, steer, pace, get flight() { return flight; }, raise, built, wipe: () => { wiped = true; }, bunny, wild, step, world, setLever, setSwitch, switches, save, look, scene, renderer, composer, ao, bloom, audio, claus, say, findName, findAnswer, setName, whenReady, hasLine, nameTime, findCommand, command, talk, hands, HandSignals, transcribe, prepareEar, get quality() { return { ao: ao.enabled, ratio }; }, get cine() { return cine; }, get lever() { return lever; } };

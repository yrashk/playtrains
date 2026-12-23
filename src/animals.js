// Five friends, all built on the same round toy body. They face +z.
import * as THREE from 'three';
import { Kit, ball, cone, cyl, torus, box } from './kit.js';

function critter({ fur, belly, foot = fur, scarf, face, fluff = 0.06 }, extraBody, extraHead, furry = true) {
  const g = new THREE.Group(), b = new Kit(), h = new Kit(); b.furs = h.furs = new Set([fur, belly, scarf]);
  b.add(ball(0.5), fur, 0, 0.55, 0, { s: [1, 1.08, 0.92] })
    .add(ball(0.4), belly, 0, 0.52, 0.17, { s: [0.92, 1.05, 0.85] })
    .pair(ball(0.17, 10), foot, 0.24, 0.1, 0.16, { s: [1, 0.7, 1.4] });
  if (scarf) b.add(torus(0.36, 0.11), scarf, 0, 0.98, 0, { r: [Math.PI / 2, 0, 0] }).add(box(0.17, 0.45, 0.1), scarf, 0.2, 0.78, 0.42, { r: [-0.2, 0, 0.15] });
  extraBody?.(b);
  h.add(ball(0.52, 20), fur, 0, 0.36, 0, { s: [1.05, 0.95, 0.95] })
    .pair(ball(0.09, 8), '#ff9aa8', 0.33, 0.24, 0.36, { s: [1, 0.7, 0.5] });
  if (face !== 'owl') h.pair(ball(0.1, 18), '#1d1426', 0.19, 0.42, 0.455, { s: [0.95, 1.12, 0.8], pbr: [0.08, 0, 0] }).pair(ball(0.033, 8), '#ffffff', 0.165, 0.47, 0.53, { pbr: [0.3, 0, 1.5] }).pair(ball(0.016, 6), '#ffffff', 0.215, 0.385, 0.535, { pbr: [0.3, 0, 1] });
  extraHead(h);
  const body = b.mesh(), head = h.mesh();
  head.position.y = 1.0;
  const arms = [1, -1].map(s => {
    const ak = new Kit(); ak.furs = b.furs; ak.add(ball(0.15, 14), fur, 0, -0.2, 0, { s: [0.9, 1.7, 0.9] }); const a = ak.mesh(); if (furry) a.add(ak.fur(fluff));
    a.position.set(s * 0.46, 0.82, 0.05); a.rotation.z = s * 0.4; g.add(a); return a;
  });
  if (furry) { body.add(b.fur(fluff)); head.add(h.fur(fluff)); }
  g.add(body, head);
  g.userData = { body, head, arms };
  return g;
}

export const ANIMALS = {
  fox: furry => critter({ fur: '#f0803c', belly: '#fff3e2', foot: '#5a2f28', scarf: '#2fa36b' },
    b => b.add(ball(0.24), '#f0803c', 0.1, 0.45, -0.6, { s: [0.9, 0.9, 1.8], r: [0.5, 0, 0] }).add(ball(0.17), '#fff3e2', 0.1, 0.68, -0.92),
    h => h.pair(cone(0.2, 0.45, 8), '#f0803c', 0.32, 0.86, 0, { r: [0, 0, -0.3] }).pair(cone(0.11, 0.28, 8), '#5a2f28', 0.32, 0.86, 0.09, { r: [0, 0, -0.3] })
      .add(ball(0.24), '#fff3e2', 0, 0.22, 0.4, { s: [1, 0.75, 1.1] }).add(ball(0.08, 10), '#2a1b22', 0, 0.29, 0.68, { pbr: [0.15, 0, 0] }), furry),
  penguin: furry => critter({ fur: '#2c3454', belly: '#ffffff', foot: '#ffa52e', scarf: '#e33b4e', fluff: 0.025 }, null,
    h => h.pair(ball(0.26), '#ffffff', 0.17, 0.35, 0.27, { s: [1, 1.15, 0.8] }).add(cone(0.12, 0.3, 10), '#ffa52e', 0, 0.28, 0.6, { r: [Math.PI / 2, 0, 0] })
      .pair(ball(0.085, 10), '#1d1a2b', 0.18, 0.42, 0.47).pair(ball(0.03, 6), '#ffffff', 0.155, 0.46, 0.555), furry),
  bear: furry => critter({ fur: '#f6f7ff', belly: '#ffffff', scarf: '#3f7de0' },
    b => b.add(ball(0.14, 10), '#f6f7ff', 0, 0.45, -0.5),
    h => h.pair(ball(0.17, 10), '#f6f7ff', 0.36, 0.76, 0).pair(ball(0.1, 8), '#ffc2cd', 0.36, 0.77, 0.1)
      .add(ball(0.23), '#e6eaff', 0, 0.22, 0.4, { s: [1.05, 0.8, 0.9] }).add(ball(0.1, 10), '#2a2640', 0, 0.31, 0.6, { s: [1.2, 0.8, 0.8] })
      .add(cone(0.27, 0.5), '#e33b4e', 0, 1.03, 0).add(torus(0.27, 0.08), '#ffffff', 0, 0.82, 0, { r: [Math.PI / 2, 0, 0] }).add(ball(0.1, 8), '#ffffff', 0, 1.3, 0), furry),
  bunny: furry => critter({ fur: '#f3e6ee', belly: '#ffffff', scarf: '#ff7fae' }, b => b.add(ball(0.17, 12), '#ffffff', 0, 0.45, -0.52),
    h => h.pair(ball(0.14, 14), '#f3e6ee', 0.17, 1.02, 0, { s: [0.85, 2.9, 0.6], r: [0, 0, -0.14] }).pair(ball(0.09, 12), '#ffb3c9', 0.17, 1.02, 0.07, { s: [0.75, 3, 0.4], r: [0, 0, -0.14] })
      .add(ball(0.16), '#ffffff', 0, 0.2, 0.42, { s: [1.3, 0.8, 0.9] }).add(ball(0.06, 10), '#ff7fa0', 0, 0.29, 0.56).add(box(0.13, 0.12, 0.05, 0.02), '#ffffff', 0, 0.09, 0.53), furry),
  owl: furry => critter({ fur: '#8a62c4', belly: '#e8d3ff', foot: '#ffb63d', face: 'owl' }, null,
    h => h.pair(cone(0.14, 0.4, 8), '#6d48a8', 0.32, 0.82, 0.02, { r: [0, 0, -0.45] })
      .pair(ball(0.23), '#fff6e0', 0.2, 0.4, 0.33, { s: [1, 1, 0.6] }).pair(ball(0.12, 12), '#1d1a2b', 0.18, 0.4, 0.43).pair(ball(0.04, 6), '#ffffff', 0.15, 0.46, 0.54)
      .add(cone(0.09, 0.24, 8), '#ffb63d', 0, 0.26, 0.53, { r: [2.6, 0, 0] }), furry),
  reindeer: furry => critter({ fur: '#a8683f', belly: '#f1d5b2', foot: '#4b2c22', scarf: '#ffd34d' }, null, h => {
    h.pair(ball(0.15, 10), '#a8683f', 0.52, 0.55, 0, { s: [1.5, 0.7, 0.6], r: [0, 0, 0.3] })
      .add(ball(0.27), '#f1d5b2', 0, 0.2, 0.38, { s: [1, 0.8, 1] }).add(ball(0.13, 12), '#ff3347', 0, 0.31, 0.65, { pbr: [0.12, 0, 0.5] });
    h.pair(cyl(0.045, 0.06, 0.6, 8), '#f4dfb8', 0.27, 1.02, 0, { r: [0, 0, -0.35] })
      .pair(cyl(0.035, 0.045, 0.32, 8), '#f4dfb8', 0.47, 1.12, 0, { r: [0, 0, -1.1] })
      .pair(cyl(0.035, 0.045, 0.28, 8), '#f4dfb8', 0.24, 1.2, 0, { r: [0, 0, 0.5] });
  }, furry),
};

/** Idle bounce; `joy` 0..1 makes it bigger and lifts the arms. */
export function animate(a, t, joy) {
  const { body, head, arms } = a.userData, p = Math.sin(t);
  body.scale.set(1 - p * 0.03, 1 + p * 0.04, 1 - p * 0.03);
  head.position.y = 1 + p * 0.05; head.rotation.z = Math.sin(t / 2) * (0.08 + joy * 0.12);
  arms[0].rotation.z = 0.4 + joy * (1.9 + Math.sin(t * 2) * 0.4);
  arms[1].rotation.z = -0.4 - joy * (1.9 + Math.cos(t * 2) * 0.4);
}

export function makeYeti() {
  const y = critter({ fur: '#cfe6ff', belly: '#f3faff', foot: '#7fb2ea' }, null, h => h
    .pair(cone(0.1, 0.35, 8), '#fff0c9', 0.36, 0.88, 0, { r: [0, 0, -0.4] })
    .add(ball(0.2), '#7fb2ea', 0, 0.2, 0.38, { s: [1.5, 0.7, 0.8] }).pair(cone(0.04, 0.1, 6), '#ffffff', 0.12, 0.2, 0.56));
  y.scale.setScalar(3); return y;
}

// Friends from the other lands, on the same round body
const eyes = h => h, snout = (c, w = 1) => h => h.add(ball(0.24), c, 0, 0.2, 0.4, { s: [1.05 * w, 0.75, 0.95] }), nose = (h, c = '#2a1b22', y = 0.29, z = 0.64) => h.add(ball(0.08, 10), c, 0, y, z, { s: [1.2, 0.8, 0.8], pbr: [0.15, 0, 0] });
Object.assign(ANIMALS, {
  // Thailand
  elephant: furry => critter({ fur: '#8f9bb8', belly: '#b9c2d8', foot: '#7482a4', scarf: '#e07a2c', fluff: 0.02 }, null, h => {
    h.pair(ball(0.4), '#8f9bb8', 0.62, 0.42, -0.05, { s: [0.95, 1.15, 0.22], r: [0, 0.35, 0] }).pair(ball(0.3), '#f2b8c4', 0.63, 0.42, 0.01, { s: [0.9, 1.1, 0.2], r: [0, 0.35, 0] });
    for (let i = 0; i < 8; i++) h.add(ball(0.15 - i * 0.009, 12), '#8f9bb8', 0, 0.26 - i * 0.075 + Math.max(0, i - 4) ** 2 * 0.022, 0.48 + i * 0.045 + Math.max(0, i - 4) * 0.035); h.pair(cone(0.05, 0.24, 10), '#fff6e3', 0.17, 0.13, 0.5, { r: [2.2, 0, 0] }).add(torus(0.2, 0.05, 8, 20), '#ffd34e', 0, 0.86, 0.08, { r: [1.3, 0, 0] });
  }, furry),
  gibbon: furry => critter({ fur: '#d9a45c', belly: '#f0cf98', foot: '#3b2b2a', scarf: '#2fa36b' }, null, h => nose(h.add(ball(0.4), '#3b2b2a', 0, 0.33, 0.17, { s: [0.95, 0.85, 0.8] }).add(torus(0.4, 0.07, 8, 26), '#fff6e3', 0, 0.34, 0.3).pair(ball(0.13, 18), '#fff6e3', 0.17, 0.41, 0.42, { s: [1, 1, 0.7] }).pair(ball(0.14), '#d9a45c', 0.52, 0.4, 0), '#1d1426', 0.24, 0.52), furry),
  buffalo: furry => critter({ fur: '#5d6478', belly: '#8a90a4', foot: '#33384a', scarf: '#ff7fae', fluff: 0.025 }, null, h => { nose(snout('#a7a2b4', 1.2)(h), '#2a2640', 0.26, 0.62); for (let i = 0; i < 7; i++) h.pair(ball(0.1 - i * 0.009, 10), '#e9dcc3', 0.36 + Math.sin(i * 0.35) * 0.42, 0.72 + i * 0.075, -0.06 - i * 0.02); h.pair(ball(0.14, 10), '#5d6478', 0.55, 0.5, 0, { s: [1.5, 0.6, 0.6] }); }, furry),
  hornbill: furry => critter({ fur: '#2b2a33', belly: '#3a3843', foot: '#8a8f9c', fluff: 0.03 }, b => { // black wings with white tips, a yellow neck and a long striped tail
    b.add(torus(0.33, 0.15), '#ffd23f', 0, 0.98, 0, { r: [Math.PI / 2, 0, 0] });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.add(ball(0.2, 12), i === 3 ? '#fff6e3' : i === 1 ? '#ffd23f' : '#1f1e27', s * (0.5 + i * 0.05), 0.82 - i * 0.17, -0.1 - i * 0.12, { s: [0.4, 1, 1.35 - i * 0.12], r: [0.5, 0, 0] });
    for (let i = 0; i < 7; i++) for (const x of [-0.13, 0, 0.13]) b.add(ball(0.12, 10), i === 4 || i === 5 ? '#1f1e27' : '#fff6e3', x * (1 + i * 0.16), 0.42 - i * 0.045, -0.5 - i * 0.17, { s: [0.9, 0.35, 1.3] });
  }, h => {
    for (let i = 0; i < 9; i++) h.add(ball(0.23 - i * 0.016, 14), i > 6 ? '#ff8a2e' : '#ffc42e', 0, 0.24 - i * i * 0.006, 0.44 + i * 0.085, { s: [0.85, 0.95, 1.1], pbr: [0.3, 0, 0.1] }); // the great curved beak
    for (let i = 0; i < 6; i++) h.add(ball(0.17 - i * 0.008, 14), i > 4 ? '#e8452c' : '#ff9a2e', 0, 0.62 + Math.sin(i * 0.5) * 0.09, 0.3 + i * 0.1, { s: [0.95, 0.75, 1], pbr: [0.3, 0, 0.1] }); // and the horn on top of it
    h.pair(ball(0.17, 16), '#fff6e3', 0.2, 0.42, 0.36, { s: [1, 1.1, 0.7] });
    for (let i = 0; i < 4; i++) h.add(cone(0.07, 0.32, 8), '#1f1e27', 0, 0.86 - i * 0.07, -0.12 - i * 0.12, { r: [-0.9 - i * 0.2, 0, 0] });
  }, furry),
  cat: furry => critter({ fur: '#e6c79c', belly: '#f6e3c4', foot: '#5b4038', scarf: '#e33b4e' }, b => b.add(ball(0.11), '#5b4038', 0.2, 0.75, -0.55, { s: [0.8, 3, 0.8], r: [0.5, 0, -0.3] }), h => nose(h.add(ball(0.36), '#6b4a40', 0, 0.27, 0.27, { s: [1, 0.85, 0.8] }).pair(cone(0.23, 0.55, 4), '#5b4038', 0.33, 0.88, 0, { r: [0, 0.5, -0.25] }).pair(ball(0.11, 18), '#5cb8ff', 0.19, 0.42, 0.44, { s: [1, 1.1, 0.6], pbr: [0.1, 0, 0.4] }).pair(ball(0.05, 10), '#1d1426', 0.19, 0.42, 0.52), '#2a1b22', 0.27, 0.5), furry),
});

const stripes = (k, c, list) => { for (const [x, y, z, a, b, d, r = 0] of list) k.add(ball(0.1, 8), c, x, y, z, { s: [a, b, d], r: [0, 0, r] }); };
Object.assign(ANIMALS, {
  // China
  panda: furry => critter({ fur: '#fbfaf5', belly: '#ffffff', foot: '#262433', scarf: '#4f9a52' }, b => b.add(ball(0.49), '#262433', 0, 0.8, -0.02, { s: [1.03, 0.42, 0.97] }).add(cyl(0.05, 0.05, 1.1, 8), '#8fbf52', 0.46, 0.75, 0.36, { r: [0.2, 0, -0.35] }).add(ball(0.2, 6), '#5fa045', 0.68, 1.2, 0.44, { s: [1, 0.15, 0.4], r: [0, 0, 0.5] }), h => nose(h.pair(ball(0.18, 14), '#262433', 0.38, 0.76, 0).pair(ball(0.17, 16), '#262433', 0.2, 0.4, 0.35, { s: [0.95, 1.25, 0.7], r: [0, 0, 0.5] }).add(ball(0.2), '#ffffff', 0, 0.2, 0.4, { s: [1.1, 0.75, 0.8] }).pair(ball(0.045, 8), '#ffffff', 0.17, 0.46, 0.52, { pbr: [0.3, 0, 1.5] }), '#1d1426', 0.28, 0.58), furry),
  monkey: furry => critter({ fur: '#f0a53a', belly: '#ffd98a', foot: '#7a4a30', scarf: '#d92b2b' }, b => { for (let i = 0; i < 9; i++) b.add(ball(0.1, 8), '#c97a2a', 0.1 + Math.sin(i * 0.5) * 0.35, 0.4 + i * 0.12, -0.5 - Math.sin(i * 0.35) * 0.3); }, h => nose(h.add(ball(0.37), '#a9d4f0', 0, 0.32, 0.2, { s: [1, 0.95, 0.85] }).pair(ball(0.15), '#f0a53a', 0.52, 0.42, 0).pair(ball(0.09, 8), '#a9d4f0', 0.56, 0.42, 0.09).add(ball(0.2), '#e6f2fa', 0, 0.16, 0.42, { s: [1.2, 0.75, 0.6] }).add(cone(0.2, 0.42, 8), '#e08f28', 0, 0.95, 0.05, { r: [-0.2, 0, 0] }), '#4a6f8f', 0.29, 0.55), furry),
  crane: furry => critter({ fur: '#ffffff', belly: '#f3f5fb', foot: '#33384a', fluff: 0.03 }, b => { b.add(torus(0.3, 0.13), '#262433', 0, 1.02, 0, { r: [Math.PI / 2, 0, 0] }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.add(ball(0.2, 12), i > 2 ? '#262433' : '#ffffff', s * (0.5 + i * 0.04), 0.85 - i * 0.17, -0.1 - i * 0.12, { s: [0.4, 1, 1.3], r: [0.5, 0, 0] }); for (let i = 0; i < 6; i++) b.add(ball(0.13, 8), '#262433', (i % 3 - 1) * 0.14, 0.5 - (i > 2 ? 0.08 : 0), -0.55 - (i > 2 ? 0.2 : 0), { s: [0.7, 0.5, 1.7], r: [0.5, 0, 0] }); }, h => h.add(ball(0.3, 18), '#e33b4e', 0, 0.72, 0.1, { s: [1, 0.5, 1] }).add(cone(0.08, 0.85, 12), '#c9b25a', 0, 0.26, 0.86, { r: [Math.PI / 2 + 0.05, 0, 0] }).pair(ball(0.16, 12), '#262433', 0.42, 0.24, 0.1, { s: [0.6, 1, 1] }), furry),
  tiger: furry => critter({ fur: '#f5922e', belly: '#fff3e2', foot: '#fff3e2', scarf: '#2f7ae5' }, b => { stripes(b, '#2a1b22', [[0.46, 0.62, 0.1, 0.5, 0.5, 2.2], [-0.46, 0.62, 0.1, 0.5, 0.5, 2.2], [0.44, 0.38, 0.12, 0.5, 0.5, 2], [-0.44, 0.38, 0.12, 0.5, 0.5, 2]]); for (let i = 0; i < 8; i++) b.add(ball(0.12, 10), i % 2 ? '#2a1b22' : '#f5922e', 0.15 + Math.sin(i * 0.45) * 0.2, 0.35 + i * 0.12, -0.52 - Math.sin(i * 0.4) * 0.3); }, h => { h.pair(ball(0.17, 14), '#f5922e', 0.37, 0.78, 0).pair(ball(0.1, 10), '#fff3e2', 0.37, 0.78, 0.1).pair(ball(0.17, 12), '#fff3e2', 0.13, 0.18, 0.44, { s: [1, 0.8, 0.8] }); stripes(h, '#2a1b22', [[0, 0.83, 0.2, 0.5, 0.4, 1.6], [0.13, 0.78, 0.28, 0.5, 0.4, 1.4, 0.3], [-0.13, 0.78, 0.28, 0.5, 0.4, 1.4, -0.3], [0.49, 0.42, 0.15, 0.5, 0.35, 1.6], [-0.49, 0.42, 0.15, 0.5, 0.35, 1.6], [0.49, 0.25, 0.18, 0.5, 0.35, 1.5], [-0.49, 0.25, 0.18, 0.5, 0.35, 1.5]]); nose(h, '#ff7f8f', 0.3, 0.58); }, furry),
  dragon: furry => critter({ fur: '#36b58a', belly: '#ffe9a0', foot: '#1f8f6b', scarf: '#d92b2b', fluff: 0.02 }, b => { for (let i = 0; i < 9; i++) b.add(ball(0.21 - i * 0.017, 12), '#36b58a', Math.sin(i * 0.5) * 0.25, 0.32 + i * i * 0.012, -0.42 - i * 0.13); for (let i = 0; i < 5; i++) b.add(cone(0.11, 0.28, 5), '#ffb52e', 0, 1 - i * 0.16, -0.42 - Math.sin(i) * 0.05, { r: [-1.1, 0, 0] }); }, h => { h.add(ball(0.27), '#5fd6a8', 0, 0.18, 0.42, { s: [1.15, 0.75, 1] }).pair(ball(0.07, 10), '#1f8f6b', 0.12, 0.3, 0.64).pair(cone(0.07, 0.55, 8), '#ffd34e', 0.22, 0.98, -0.02, { r: [-0.4, 0, -0.35] }).pair(cone(0.05, 0.25, 8), '#ffd34e', 0.36, 1.05, -0.08, { r: [-0.4, 0, -1] }); for (let i = 0; i < 7; i++) { h.pair(ball(0.035, 7), '#ffd34e', 0.24 + i * 0.07, 0.16 + Math.sin(i * 0.8) * 0.07, 0.6 - i * 0.01); h.add(cone(0.12, 0.35, 5), '#ffb52e', Math.cos(i * 0.52) * 0.5, 0.42 + Math.sin(i * 0.52) * 0.42, -0.22, { r: [-0.5, 0, Math.cos(i * 0.52) * -1.2] }); } }, furry),
});
Object.assign(ANIMALS, {
  // Vancouver Island
  blackbear: furry => critter({ fur: '#2f2a35', belly: '#4a4250', foot: '#231f2a', scarf: '#ffb52e' }, b => b.add(ball(0.13, 10), '#2f2a35', 0, 0.45, -0.5).add(ball(0.26, 12), '#e8503a', 0.52, 0.62, 0.35, { s: [0.4, 0.5, 1.3], r: [0, 0.6, 0.3], pbr: [0.3, 0, 0.1] }), h => nose(h.pair(ball(0.17, 12), '#2f2a35', 0.36, 0.76, 0).pair(ball(0.1, 8), '#7a6470', 0.36, 0.77, 0.1).add(ball(0.24), '#c99a72', 0, 0.2, 0.4, { s: [1.05, 0.8, 0.9] }).pair(ball(0.13, 14), '#fff6e3', 0.19, 0.42, 0.41, { s: [1, 1.1, 0.7] }).pair(ball(0.085, 14), '#1d1426', 0.19, 0.42, 0.49, { pbr: [0.08, 0, 0] }), '#1d1426', 0.3, 0.62), furry),
  otter: furry => critter({ fur: '#8a5a3c', belly: '#d9b48e', foot: '#5b3a28' }, b => { for (let i = 0; i < 6; i++) b.add(ball(0.17 - i * 0.015, 10), '#8a5a3c', 0, 0.3 - i * 0.02, -0.45 - i * 0.14); b.add(ball(0.2, 14), '#f0dcc0', 0, 0.72, 0.5, { s: [1.2, 0.35, 0.9] }).add(ball(0.17, 12), '#ff9a7a', 0, 0.78, 0.52, { s: [1.1, 0.35, 0.8] }); }, h => { h.pair(ball(0.1, 10), '#5b3a28', 0.45, 0.6, 0).add(ball(0.4), '#d9b48e', 0, 0.26, 0.2, { s: [1.05, 0.8, 0.85] }).pair(ball(0.15, 12), '#fff0dd', 0.12, 0.2, 0.47); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) h.add(cyl(0.008, 0.008, 0.36, 4), '#fff6e3', s * 0.38, 0.22 - i * 0.06, 0.48, { r: [0, 0, Math.PI / 2 + s * (i - 1) * 0.2] }); nose(h, '#2a1b22', 0.31, 0.58); }, furry),
  orca: furry => critter({ fur: '#1f2740', belly: '#ffffff', foot: '#1f2740', fluff: 0.012 }, b => b.add(cone(0.2, 0.55, 12), '#1f2740', 0, 0.98, -0.45, { r: [-0.6, 0, 0], s: [0.35, 1, 1] }).pair(ball(0.24, 12), '#1f2740', 0.28, 0.25, -0.72, { s: [1.3, 0.25, 0.8], r: [0, 0.5, 0] }).add(ball(0.2, 10), '#1f2740', 0, 0.3, -0.5), h => h.add(ball(0.42, 20), '#ffffff', 0, 0.12, 0.18, { s: [1.05, 0.5, 0.95] }).pair(ball(0.17, 16), '#ffffff', 0.33, 0.58, 0.29, { s: [0.7, 0.6, 0.8], r: [0, 0.5, 0.4] }).add(ball(0.09, 10), '#ff8a9a', 0, 0.17, 0.53, { s: [1.6, 0.5, 0.5] }), furry),
  raccoon: furry => critter({ fur: '#9298ab', belly: '#e3e6ef', foot: '#33364a', scarf: '#2f7ae5' }, b => { for (let i = 0; i < 9; i++) b.add(ball(0.2 - Math.max(0, i - 6) * 0.03, 12), Math.floor(i / 1.5) % 2 ? '#33364a' : '#9298ab', 0.1 + i * 0.035, 0.35 + i * 0.09, -0.5 - Math.sin(i * 0.35) * 0.3); }, h => nose(h.pair(cone(0.18, 0.34, 10), '#9298ab', 0.34, 0.86, 0, { r: [0, 0, -0.3] }).pair(cone(0.1, 0.2, 8), '#33364a', 0.34, 0.86, 0.08, { r: [0, 0, -0.3] }).pair(ball(0.2, 14), '#2a2c3f', 0.23, 0.4, 0.31, { s: [1.25, 0.8, 0.75], r: [0, 0.3, -0.25] }).pair(ball(0.15, 12), '#ffffff', 0.24, 0.62, 0.35, { s: [1.3, 0.4, 0.6], r: [0, 0.3, -0.2] }).add(ball(0.2), '#ffffff', 0, 0.2, 0.42, { s: [1.05, 0.75, 1] }).pair(ball(0.05, 8), '#ffffff', 0.17, 0.46, 0.53, { pbr: [0.3, 0, 1.5] }), '#1d1426', 0.28, 0.63), furry),
  eagle: furry => critter({ fur: '#5b3f30', belly: '#6f4f3c', foot: '#ffb52e', fluff: 0.03 }, b => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.add(ball(0.2, 12), i % 2 ? '#4a3226' : '#5b3f30', s * (0.5 + i * 0.03), 0.84 - i * 0.16, -0.08 - i * 0.1, { s: [0.4, 1, 1.2], r: [0.4, 0, 0] }); for (let i = -1; i < 2; i++) b.add(ball(0.13, 8), '#ffffff', i * 0.13, 0.3, -0.62, { s: [0.7, 0.35, 1.6], r: [0.4, 0, 0] }); }, h => { h.add(ball(0.545, 22), '#ffffff', 0, 0.37, -0.01, { s: [1.05, 0.97, 0.94] }).add(cone(0.16, 0.42, 14), '#ffb52e', 0, 0.26, 0.62, { r: [Math.PI / 2 + 0.35, 0, 0] }).add(cone(0.07, 0.2, 10), '#ffa01e', 0, 0.12, 0.76, { r: [Math.PI, 0, 0] }).pair(ball(0.1, 16), '#ffd34e', 0.2, 0.44, 0.44, { s: [1, 1, 0.7] }).pair(ball(0.06, 12), '#1d1426', 0.2, 0.44, 0.51, { pbr: [0.08, 0, 0] }).pair(box(0.24, 0.05, 0.1, 0.02), '#e6e2da', 0.21, 0.56, 0.45, { r: [0, 0.2, -0.3] }); for (let i = 0; i < 4; i++) h.add(cone(0.1, 0.3, 6), '#ffffff', 0, 0.8 - i * 0.13, -0.25 - i * 0.09, { r: [-0.9 - i * 0.2, 0, 0] }); }, furry),
});
Object.assign(ANIMALS, {
  // California
  sealion: furry => critter({ fur: '#8a6a55', belly: '#c4a184', foot: '#6b4f3f', scarf: '#36b3c9' }, b => b.pair(ball(0.24, 12), '#6b4f3f', 0.5, 0.45, 0.1, { s: [0.35, 1.2, 0.8], r: [0.3, 0, 0.5] }).add(ball(0.26, 12), '#6b4f3f', 0, 0.12, -0.6, { s: [1.5, 0.3, 0.9] }), h => { h.pair(cone(0.05, 0.16, 8), '#6b4f3f', 0.5, 0.5, 0, { r: [0, 0, -1.9] }).add(ball(0.36), '#c4a184', 0, 0.24, 0.27, { s: [1, 0.78, 0.95] }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) h.add(cyl(0.008, 0.008, 0.4, 4), '#fff6e3', s * 0.4, 0.22 - i * 0.05, 0.5, { r: [0, 0, Math.PI / 2 + s * (i - 1) * 0.2] }); nose(h, '#2a1b22', 0.32, 0.6); }, furry),
  pelican: furry => critter({ fur: '#f4efe4', belly: '#ffffff', foot: '#ff9a3c', fluff: 0.03 }, b => b.pair(ball(0.3, 14), '#d9cfbd', 0.46, 0.62, -0.05, { s: [0.4, 1.1, 1.2], r: [0.4, 0, 0] }).pair(ball(0.14, 10), '#4a4a5c', 0.48, 0.36, -0.3, { s: [0.4, 0.9, 1], r: [0.6, 0, 0] }), h => { h.add(cone(0.15, 0.85, 14), '#ffb347', 0, 0.3, 0.86, { r: [Math.PI / 2 + 0.12, 0, 0], s: [1.2, 1, 0.45] }).add(ball(0.24, 16), '#ff9a3c', 0, 0.16, 0.72, { s: [0.75, 0.75, 1.5] }); for (let i = 0; i < 3; i++) h.add(cone(0.05, 0.28, 6), '#ffe0a0', 0, 0.92 - i * 0.05, -0.05 - i * 0.12, { r: [-0.6 - i * 0.3, 0, 0] }); }, furry),
  roadrunner: furry => critter({ fur: '#8a7a68', belly: '#f0e6d4', foot: '#5f7fae', fluff: 0.03 }, b => { for (let i = -1; i < 2; i++) b.add(ball(0.12, 8), i ? '#5a4c40' : '#3a3440', i * 0.1, 0.55, -0.85, { s: [0.6, 0.3, 3], r: [0.5, i * 0.15, 0] }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.add(ball(0.07, 8), '#fff6e3', s * 0.5, 0.85 - i * 0.14, 0.05 - i * 0.05, { s: [0.5, 0.6, 1.3] }); }, h => { h.add(cone(0.09, 0.5, 12), '#4a4a5c', 0, 0.3, 0.72, { r: [Math.PI / 2 + 0.1, 0, 0] }).pair(ball(0.14, 12), '#4fa8e8', 0.4, 0.46, 0.2, { s: [0.5, 0.7, 1.2] }).pair(ball(0.09, 10), '#ff8a3c', 0.42, 0.44, 0.02, { s: [0.5, 0.7, 1.2] }); for (let i = 0; i < 5; i++) h.add(cone(0.07, 0.42, 6), i % 2 ? '#5a4c40' : '#8a7a68', 0, 0.95 - i * 0.03, 0.12 - i * 0.12, { r: [-0.25 - i * 0.28, 0, 0] }); }, furry),
  grizzly: furry => critter({ fur: '#a87442', belly: '#d9ae78', foot: '#7a5030', scarf: '#e8573f' }, b => b.add(ball(0.13, 10), '#a87442', 0, 0.45, -0.5).add(ball(0.32, 14), '#b8844e', 0, 0.98, -0.3), h => { nose(h.pair(ball(0.18, 12), '#a87442', 0.38, 0.77, 0).pair(ball(0.1, 8), '#e6bd8c', 0.38, 0.78, 0.1).add(ball(0.24), '#ecd0a4', 0, 0.2, 0.4, { s: [1.05, 0.8, 0.9] }), '#33201c', 0.3, 0.62); for (let i = 0; i < 5; i++) h.add(ball(0.09, 8), '#ff9a2e', Math.cos(i * 1.257) * 0.1 - 0.4, 0.9 + Math.sin(i * 1.257) * 0.1, 0.24, { s: [1, 1, 0.5] }); h.add(ball(0.06, 8), '#ffd34e', -0.4, 0.9, 0.3); }, furry),
  hummingbird: furry => critter({ fur: '#2fae7a', belly: '#e8f2e4', foot: '#4a4a5c', fluff: 0.02 }, b => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.add(ball(0.2, 12), ['#48c79a', '#2f9f9a', '#2a7fae'][i], s * (0.62 + i * 0.12), 0.95 + i * 0.08, -0.1 - i * 0.08, { s: [1.5, 0.12, 0.7], r: [0, s * 0.2 * i, s * 0.35] }); b.add(ball(0.12, 8), '#1f7f6a', 0, 0.3, -0.62, { s: [1.3, 0.3, 2] }); }, h => { h.add(cone(0.035, 0.75, 10), '#33304a', 0, 0.32, 0.86, { r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 9; i++) h.add(ball(0.12, 8), i % 2 ? '#ff4a8a' : '#ff7ab0', Math.cos(i * 0.7) * 0.05 + (i - 4) * 0.085, 0.06 + Math.abs(i - 4) * 0.035, 0.42 - Math.abs(i - 4) * 0.04, { pbr: [0.2, 0.4, 0.3] }); }, furry),
});
Object.assign(ANIMALS, {
  // Ukraine
  stork: furry => critter({ fur: '#ffffff', belly: '#ffffff', foot: '#e8432c', fluff: 0.03 }, b => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.add(ball(0.2, 12), i < 1 ? '#ffffff' : '#22242f', s * (0.5 - i * 0.02), 0.86 - i * 0.15, -0.05 - i * 0.12, { s: [0.4, 1, 1.2], r: [0.4, 0, 0] }); b.add(torus(0.36, 0.07, 8, 24), '#e33b4e', 0, 1.0, 0.02, { r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 7; i++) b.add(ball(0.09, 8), ['#ffd34e', '#3f7de0', '#ffffff'][i % 3], Math.sin(-0.9 + i * 0.3) * 0.38, 0.97, Math.cos(-0.9 + i * 0.3) * 0.38); }, h => h.add(cone(0.085, 0.95, 14), '#e8432c', 0, 0.28, 0.92, { r: [Math.PI / 2 + 0.08, 0, 0] }), furry),
  hedgehog: furry => critter({ fur: '#c9a27c', belly: '#f4e0c4', foot: '#8a6448', fluff: 0.02 }, b => { for (let i = 0; i < 60; i++) { const y = 0.3 + (i % 10) * 0.08, a = Math.PI + (Math.floor(i / 10) - 2.5) * 0.5 + (i % 2) * 0.2, r = 0.44 * Math.sqrt(Math.max(0.05, 1 - ((y - 0.6) / 0.5) ** 2)); b.add(cone(0.055, 0.34, 5), i % 3 ? '#6b4a34' : '#8f6a4a', Math.sin(a) * (r + 0.1), y, Math.cos(a) * (r + 0.1), { r: [Math.cos(a) * 1.25, 0, -Math.sin(a) * 1.25] }); } b.add(ball(0.17, 14), '#e33b4e', 0, 1.08, -0.42).add(cyl(0.015, 0.015, 0.14, 5), '#5b3a28', 0, 1.28, -0.42); }, h => { for (let i = 0; i < 44; i++) { const a = (i % 11 - 5) * 0.32 + Math.PI, q = 0.35 + Math.floor(i / 11) * 0.38; h.add(cone(0.05, 0.3, 5), i % 3 ? '#6b4a34' : '#8f6a4a', Math.sin(a) * Math.sin(q) * 0.55, 0.37 + Math.cos(q) * 0.55, Math.cos(a) * Math.sin(q) * 0.55, { r: [Math.cos(a) * q, 0, -Math.sin(a) * q] }); } nose(h.pair(ball(0.12, 10), '#c9a27c', 0.4, 0.68, 0.12).add(cone(0.18, 0.34, 14), '#e0bf98', 0, 0.26, 0.6, { r: [Math.PI / 2, 0, 0] }), '#1d1426', 0.27, 0.78); }, furry),
  foxcub: furry => critter({ fur: '#f08a3c', belly: '#fff6ea', foot: '#4a2f28', scarf: '#ffd34e' }, b => { for (let i = 0; i < 8; i++) b.add(ball(0.13 + Math.sin(i / 7 * Math.PI) * 0.12, 12), i > 5 ? '#ffffff' : '#f08a3c', -0.15 - i * 0.05, 0.3 + i * 0.07, -0.5 - Math.sin(i * 0.4) * 0.25); }, h => nose(h.pair(cone(0.2, 0.44, 10), '#f08a3c', 0.34, 0.92, 0, { r: [0, 0, -0.25] }).pair(cone(0.11, 0.26, 8), '#4a2f28', 0.34, 0.92, 0.08, { r: [0, 0, -0.25] }).pair(ball(0.25, 14), '#ffffff', 0.25, 0.22, 0.27, { s: [1, 0.8, 0.8] }).add(cone(0.15, 0.3, 14), '#ffffff', 0, 0.24, 0.58, { r: [Math.PI / 2, 0, 0] }), '#1d1426', 0.27, 0.74), furry),
  squirrel: furry => critter({ fur: '#c8602c', belly: '#ffe9cf', foot: '#8a3f20' }, b => { for (let i = 0; i < 11; i++) b.add(ball(0.24 + Math.sin(i / 10 * Math.PI) * 0.1, 12), i % 2 ? '#d9743a' : '#c8602c', 0, 0.35 + i * 0.12, -0.55 - Math.sin(i * 0.36) * 0.28 + (i > 8 ? -0.12 : 0)); b.add(ball(0.18, 12), '#8a4f2c', 0, 0.68, 0.52).add(ball(0.13, 10), '#d9b98a', 0, 0.78, 0.53, { s: [1.1, 0.5, 1] }); }, h => { nose(h.pair(cone(0.13, 0.4, 10), '#c8602c', 0.28, 0.94, 0, { r: [0, 0, -0.2] }).pair(cone(0.05, 0.24, 6), '#8a3f20', 0.31, 1.18, 0, { r: [0, 0, -0.2] }).pair(ball(0.19, 14), '#ffe9cf', 0.13, 0.2, 0.4, { s: [1, 0.8, 0.8] }), '#4a2f28', 0.29, 0.58); }, furry),
  bee: furry => critter({ fur: '#ffcf3e', belly: '#ffe9a0', foot: '#33283a' }, b => { for (const y of [0.42, 0.7]) b.add(torus(0.42, 0.09, 10, 28), '#33283a', 0, y, 0, { r: [Math.PI / 2, 0, 0] }); for (const s of [-1, 1]) b.add(ball(0.34, 14), '#e8f6ff', s * 0.46, 1.02, -0.35, { s: [1.1, 0.75, 0.12], r: [0, s * 0.5, s * 0.5], pbr: [0.08, 0, 0.7] }).add(ball(0.24, 12), '#d0ecff', s * 0.42, 0.72, -0.4, { s: [1.1, 0.7, 0.12], r: [0, s * 0.5, -s * 0.2], pbr: [0.08, 0, 0.7] }); b.add(cone(0.06, 0.2, 8), '#33283a', 0, 0.45, -0.6, { r: [-Math.PI / 2, 0, 0] }); }, h => { for (const s of [-1, 1]) h.add(cyl(0.02, 0.02, 0.4, 6), '#33283a', s * 0.16, 1.0, 0.1, { r: [0.25, 0, -s * 0.3] }).add(ball(0.07, 10), '#33283a', s * 0.22, 1.2, 0.15); h.add(ball(0.05, 8), '#d9743a', 0, 0.24, 0.56); }, furry),
});

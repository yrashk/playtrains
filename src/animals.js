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

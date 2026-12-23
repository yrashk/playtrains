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

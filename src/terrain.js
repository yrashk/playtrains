// The shape of the great mountain between the two lands, and of Thailand's ground.
import { smooth } from './kit.js';
import { nearThai, cutBy, segs } from './track.js';
const bridgeCut = cutBy([segs.K6, segs.K3a], 40);
/** Lands built further away: { x0, x1, z0, z1, floor(x, z) }, floor being the lowest height a flight may use. */
export const REGIONS = [];
export const regionAt = (x, z) => REGIONS.find(r => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);

const BOX = { x: -183, z: 5, hx: 77, hz: 150, r: 30 };
/** How far inside the mountain's foot a point lies; negative outside. */
export function inside(x, z) {
  const a = Math.abs(x - BOX.x) - BOX.hx + BOX.r, b = Math.abs(z - BOX.z) - BOX.hz + BOX.r;
  return BOX.r - Math.hypot(Math.max(a, 0), Math.max(b, 0)) - Math.min(Math.max(a, b), 0);
}
/** Height of the mountain's outside, or far below the ground where there is none. */
export function ridge(x, z) {
  const e = inside(x, z); if (e < -1.5) return -9;
  const fold = q => 1 - Math.abs(Math.sin(q)), rough = 0.55 * fold(x * 0.06 + z * 0.045 + 0.5 * Math.sin(z * 0.05)) + 0.3 * fold(z * 0.11 - x * 0.07 + 1) + 0.15 * fold(x * 0.23 + z * 0.19);
  const top = (px, pz, r, h) => h * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / (r * r));
  return -3 + 15 * smooth(-1.5, 5, e) + smooth(4, 62, e) * (13 + 15 * rough) + smooth(4, 30, e) * (top(-172, -8, 27, 15) + top(-190, 62, 30, 11) + top(-196, -75, 34, 13));
}

export const PADS = { temple: { x: -332, z: 8, r: 11 }, pond: { x: -311, z: 20, r: 10 }, fields: { x: -306, z: -12, r: 17 }, village: { x: -334, z: 30, r: 10 }, hole: { x: -335, z: -20, r: 7 } };
/** 0 on land, 1 out at sea: the coast lies west and south. */
export const sea = (x, z) => Math.max(smooth(-368, -382, x + 5 * Math.sin(z * 0.07)), smooth(59, 68, z + 3 * Math.sin(x * 0.08)));
export function thaiGround(x, z) {
  const t = nearThai(x, z); let h = 1.3 + 0.7 * Math.sin(x * 0.09) * Math.cos(z * 0.08 + 1) + 0.35 * Math.sin(x * 0.21 + z * 0.17);
  h += smooth(62, 112, -z) * (17 + 7 * Math.sin(x * 0.07 + 1) + 5 * Math.sin(z * 0.09 + x * 0.05));
  for (const p of Object.values(PADS)) h *= smooth(p.r, p.r + 7, Math.hypot(x - p.x, z - p.z));
  h += (-2.6 - h) * sea(x, z); const w = smooth(3, 12, t.dist); h = t.y * (1 - w) + h * w - 0.2 * (1 - w); return z < -44 ? Math.min(h, bridgeCut(x, z)) : h;
}
/** Temple, palms and rock towers a flying train must clear. */
export const THAI = { x: -345, z: 2, towers: [], roofs(x, z) { let h = Math.hypot(x - PADS.temple.x, z - PADS.temple.z) < 13 ? 24 : 0; for (const t of this.towers) if (Math.hypot(x - t.x, z - t.z) < t.r + 5) h = Math.max(h, t.top + 5); return h; } };

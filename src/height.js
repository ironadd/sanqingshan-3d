import { sections, nearby, west } from './plan.js';
export const extent = 18432,
  tile = 128;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export function smooth(a, b, x) {
  const v = clamp((x - a) / (b - a));
  return v * v * (3 - 2 * v);
}
export function seedRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const rand = seedRandom(372522);
const grain = Float32Array.from({ length: 65536 }, () => 2 * rand() - 1);
const sample = (i, j) => grain[(i & 255) + ((j & 255) << 8)];
export function noise(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z),
    u = smooth(i, i + 1, x),
    v = smooth(j, j + 1, z);
  return (
    (1 - v) * ((1 - u) * sample(i, j) + u * sample(i + 1, j)) +
    v * ((1 - u) * sample(i, j + 1) + u * sample(i + 1, j + 1))
  );
}
const mix = (a, b, u) => a + (b - a) * u;
const detailed = new Set();
const id = (i, j) => i + 512 * j;
for (const { path } of sections)
  for (const { x, z } of path) {
    for (const a of [-26, 26])
      for (const b of [-26, 26]) {
        detailed.add(id(Math.floor((x + a) / tile), Math.floor((z + b) / tile)));
      }
  }
export function level(i, j) {
  if (detailed.has(id(i, j))) return 2;
  const x = (i + 0.5) * tile,
    z = (j + 0.5) * tile,
    d = Math.max(Math.abs(x), Math.abs(z));
  if (d < 490) return 4;
  if (x > -1700 && x < 800 && z > -1400 && z < 760) return 8;
  return d < 3170 ? 16 : d < 6350 ? 32 : d < 10800 ? 64 : 128;
}
export function createHeight(data) {
  const dem = new Int16Array(data);
  if (dem.length !== 1537 ** 2) throw new Error('Unexpected terrain.bin length');
  function raw(x, z) {
    const a = clamp(768 + x / 24, 0, 1536),
      b = clamp(768 + z / 24, 0, 1536);
    const i = Math.min(1535, Math.floor(a)),
      j = Math.min(1535, Math.floor(b)),
      k = i + j * 1537;
    return (
      0.25 * mix(mix(dem[k], dem[k + 1], a - i), mix(dem[k + 1537], dem[k + 1538], a - i), b - j)
    );
  }

  function height(x, z) {
    let h = raw(x, z);
    if (Math.max(Math.abs(x), Math.abs(z)) > 3130) return h;
    const rough =
      noise(x * 0.06, z * 0.052) * 4.35 +
      noise(x * 0.21, z * 0.23) * 1.45 +
      noise(x * 0.008, z * 0.011) * 8;

    h += rough;
    // The DEM averages over the freestanding spires. Carve the gullies
    // before raising their supporting platforms and granite tors.

    if (x > -195 && x < 610 && z > -331 && z < 236) {
      const reach = smooth(-178, -66, x) * (1 - smooth(270, 499, x));
      const valley = smooth(-210, -73, z) * (1 - smooth(40, 161, z)) * reach;
      const floor = -167 - 0.28 * x + rough + 7 * noise(x * 0.031, z * 0.033);
      h = mix(h, floor, valley);
      h += valley * (11 * noise(x * 0.063, z * 0.09) + 6 * noise(x * 0.32, z * 0.39));
      const r = Math.hypot(x, z);
      if (r < 109) h = mix(-166 + rough * 0.62, h, smooth(15, 83, r));
      const q = Math.hypot((x - 248) * 0.99, (z + 70) * 0.73);
      if (q < 152) h = mix(-120 - q * 0.36 + rough * 0.82, h, smooth(27, 141, q));
    }
    const peak = Math.hypot(x + 554, z + 55);
    if (peak < 210) h = mix(315 - peak * 0.62 + rough * 0.7, h, smooth(30, 210, peak));
    const p = nearby(x, z);
    if (p) {
      const { d, zone, w, y, s, lateral } = p;
      const angle =
        zone === 'west'
          ? smooth(75, 119, s) * (1 - smooth(west.at.north.s - 24, west.at.north.s + 4, s))
          : 0;
      // West is on the left in this northbound sector. Only a recessed
      // edge follows the exposed gallery, leaving daylight under the deck.
      const ground = y - 0.95 + rough * 0.045;
      const rim =
        y -
        3 +
        smooth(2, 16, lateral) * 26 -
        smooth(-2, 21, -lateral) * 39 +
        rough * 0.61 * smooth(1, 12, d);
      const coastal = mix(ground, rim, angle);
      const cut = Math.min(h, y - 2 - 1.86 * (d - 3));
      const terrace = mix(coastal, cut, angle * smooth(4, 26, -lateral));
      h = mix(terrace, h, smooth(w + 3.4, 48.9, d));
    }
    for (const [u, v, y, r] of plateaus) {
      if (Math.abs(x - u) > r * 2.3 || Math.abs(z - v) > r * 2.3) continue;
      h = mix(y - 1.25, h, smooth(r, 2.3 * r, Math.hypot(x - u, z - v)));
    }
    return h;
  }
  return { height, raw };
}
const plateaus = [
  [-1098, -1138, 33, 32],
  [-548, -55, 316.9, 9],
  [734, -75, -287, 17],
];
export function walkwayHeight(x, z) {
  if (Math.abs(x + 1098) < 6.5 && z > -1155 && z < -1141.6)
    return 33 + 1.18 * clamp((z + 1147.54) / 2.88);
  const p = nearby(x, z);
  return p && p.d <= p.w + 0.05 ? p.y : null;
}

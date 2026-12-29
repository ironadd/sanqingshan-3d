import { noise, smooth, seedRandom, clamp } from './height.js';
import { TAU, sides } from './geometry.js';
import { nearby, west, east, south, place } from './plan.js';
const { sin, cos, max, min, abs, PI, hypot } = Math;
const signed = (a, k) => Math.sign(a) * abs(a) ** k;
const blend = (a, b, t) => a + (b - a) * t;
// Contours are hand-cut in the elevation seen from the western approach.
// Height, sweep, lateral half-width, half-depth, displacement in depth.
const python = [
  [-18, 2, 19, 14, 2],
  [1, 1, 14, 11, 2],
  [18, -1, 10.8, 8, 0],
  [34, -2, 9, 6.6, 0],
  [50, -2, 8, 5.5, 0],
  [54, -2.1, 7.8, 4.8, -0.1],
  [54.5, -2.1, 7.3, 4.5, -0.1],
  [55, -2.3, 7.8, 5.2, 0],
  [64, -2, 6.4, 4.71, 0],
  [70, -2, 5.9, 4.52, 0.6],
  [83, -0.7, 6.84, 4.77, 0.5],
  [92, 1, 8, 5.1, 0.1],
  [100, 2, 9.3, 5.6, -0.5],
  [107, 3, 10.6, 6.4, -0.7],
  [111, 1.8, 11.6, 6.9, -0.6],
  [114, -0.8, 15.1, 7, -0.9],
  [120, -1.7, 14.7, 6.9, -0.6],
  [123, -0.9, 12.4, 6.1, -0.2],
  [126, -0.8, 9, 5.4, 0],
  [128.35, -1.3, 5, 3, 0],
  [128.6, -1.8, 0.05, 0.05, 0],
];
const goddess = [
  [-9, -5, 34, 24, 1],
  [13, -4, 29, 21, -1],
  [29, -3, 23, 19, 0],
  [42, 1, 19, 15, 2],
  [49, 0.5, 16, 12, 2],
  [54, 0, 16.5, 13, 1],
  [60, 0.2, 14, 10, 1],
  [64, 0.6, 8.3, 7, 1],
  [66, 1, 6.6, 5.7, 1],
  [67.2, 0.8, 8, 6.4, 0.8],
  [69, -1.1, 9, 7.2, 0],
  [71, -1.9, 8.7, 6.9, -0.5],
  [73, -3.3, 9.2, 7, -1],
  [74, -3.6, 8.9, 6.8, -1],
  [76, -4.8, 9.1, 7.9, -1],
  [79.5, -5, 8.8, 8.4, -0.5],
  [83, -5, 7.4, 7.4, 0],
  [85.6, -5.5, 4, 5.4, -0.1],
  [86, -6, 0.04, 0.04, 0],
];
export function sculpt(g, m, plants, obstacles, height) {
  const rand = seedRandom(1879);
  function spire(
    x,
    y,
    z,
    profile,
    {
      quality = 0,
      front = 0,
      power = 0.74,
      rough = 0.12,
      coat = m.rock,
      trees = 0,
      brush = 0,
      exclude = false,
    } = {},
  ) {
    const phi = rand() * 25,
      ca = cos(front),
      sa = sin(front);
    const a = quality === 2 ? 88 : quality ? 40 : 21,
      b = quality === 2 ? 222 : quality ? 64 : 28;
    const bottom = profile[0][0],
      top = profile.at(-1)[0];
    const radii = profile.map((p) => p[2] + p[3]);
    const diameter = radii.reduce((a, b) => a + b, 0) / profile.length;
    let minX = Infinity,
      maxX = -Infinity,
      minZ = Infinity,
      maxZ = -Infinity;
    const f = (u, t) => {
      const h = blend(bottom, top, t);
      let i = 1;
      while (i < profile.length - 1 && profile[i][0] < h) i++;
      const p = profile[i - 1],
        q = profile[i],
        v = clamp((h - p[0]) / (q[0] - p[0]));
      const s = (k) => blend(p[k] ?? 0, q[k] ?? 0, v * 0.76 + 0.24 * smooth(0, 1, v));
      const angle = TAU * u,
        du = cos(angle),
        dv = sin(angle);
      const l = phi + du * 2.1 + kink(h, phi),
        r = dv * 2.35 + phi - h * 0.006;
      const layer = noise(l + h * 0.044, r + h * 0.015);
      const joint = Math.abs(noise(l * 1.91, r * 2.14));
      const blocks = 1 - smooth(0.014, 0.137, joint);
      const grain = noise(phi + h * 0.26 + du * 16, dv * 15 - h * 0.07);
      const beds = abs(noise(phi + du * 0.72 + h * 0.001, dv * 0.24 + h * 0.086));
      const ridge =
        1 +
        rough *
          (noise(l, r) * 1.11 +
            layer * 0.47 +
            grain * 0.37 -
            blocks * 0.88 -
            (1 - smooth(0.012, 0.092, beds)) * 0.61);
      const side = s(1) + s(2) * signed(du, power) * ridge;
      const depth = s(4) + s(3) * signed(dv, power) * ridge;
      const X = x + ca * depth + sa * side,
        Z = z + ca * side - sa * depth;
      const H = y + h + min(top - h, diameter) * rough * (0.15 * grain + 0.22 * layer);
      const foot = t < 0.53 ? min(0, height(X, Z) - y - bottom - 16) * (1 - smooth(0, 0.53, t)) : 0;
      return [X, H + foot, Z];
    };
    g.sheet(
      coat,
      a,
      b,
      (u, v) => {
        const p = f(u, v);
        if (v > 0.05) {
          minX = min(minX, p[0]);
          maxX = max(maxX, p[0]);
          minZ = min(minZ, p[2]);
          maxZ = max(maxZ, p[2]);
        }
        return p;
      },
      max(1, Math.round((PI * diameter) / 18)),
      (top - bottom) / 17,
    );
    if (!exclude) obstacles.push([minX, minZ, maxX, maxZ, y + top]);
    for (let i = 0; i < trees + brush; i++) {
      const pine = i < trees,
        u = Math.floor(rand() * a) / a,
        v = Math.round(b * (pine ? 0.955 + rand() * 0.044 : 0.24 + rand() * 0.73)) / b;
      const [X, H, Z] = f(u, v);
      if ((nearby(X, Z)?.d ?? 49) < 6 || H < height(X, Z) - 1) continue;
      const d = 1.3 + 2.1 * rand();
      if (pine) plants.tree(X, H - 0.21, Z, 3.6 + 4.5 * rand(), true, quality ? 'rock' : false);
      else
        for (let j = 0; j < 4; j++) {
          const [x0, y0, z0] = f((u + (j % 2) / a) % 1, max(0.02, v - Math.floor(j / 2) / b));
          plants.clump(x0, y0, z0, d * 1.37, d * 0.72, d * 1.39, true, 0.89 + rand() * 0.38);
        }
    }
    return f;
  }
  function kink(h, seed) {
    return 0.09 * sin(seed + h * 0.083) + 0.034 * sin(seed * 3 + h * 0.31);
  }
  function tor(x, z, H, r, d, lean = 0, opts = {}) {
    const ground = height(x, z),
      size = max(8, H - ground),
      bottom = min(ground - 14, H - 42);
    const x0 = rand() * 0.17;
    const p = [
      [bottom - H, -lean, 1.46, 1.26],
      [-size * 0.73, -lean * 0.8, 1.12, 1.1],
      [-size * 0.38, -lean * 0.4, 0.91, 1],
      [-size * 0.35, -lean * 0.35, 0.87, 0.94],
      [-size * 0.29, -lean * 0.27, 0.94, 0.98],
      [-size * (0.1 + x0 * 0.3), 0, 0.86, 0.81],
      [-size * 0.032, lean * 0.13, 0.63 - x0, 0.62],
      [0, lean * 0.25, 0.001, 0.001],
    ];
    spire(
      x,
      H,
      z,
      p.map(([y, s, u, v]) => [y, s, r * u, d * v, lean * v * 0.29]),
      opts,
    );
  }
  const body = spire(0, -166, 0, python, { quality: 2, power: 0.85, rough: 0.054 });
  // Split slab, inclined basal spur and one small tree at the joint.
  spire(
    0,
    -166,
    15,
    [
      [-15, 8, 14, 11],
      [19, 5, 10, 9],
      [52, 0, 6, 6],
      [63, -2, 5.4, 5],
      [64, -2, 0.02, 0.02],
    ],
    { quality: 1, power: 0.61, trees: 1, coat: m.weathered },
  );
  spire(
    -4,
    -166,
    -7,
    [
      [-14, -4, 13, 11],
      [15, -3, 7, 5.6],
      [61, 0, 2.6, 2.2],
      [75, 0.6, 1.5, 1.36],
      [91, 0.1, 0.1, 0.1],
    ],
    { quality: 1, coat: m.edge },
  );
  for (let i = 0; i < 5; i++)
    plants.clump(...body(0.491 + i / 88, 0.71), 1.48, 0.74, 1.36, true, 0.86);
  g.flush('巨蟒出山');
  const figure = spire(248, -119, -70, goddess, {
    quality: 2,
    power: 0.87,
    rough: 0.064,
    front: 0.55,
  });
  // The green skirt of the seated figure grows from the lower part of its
  // own mesh. Use actual ring indices to keep these roots on the cliff.
  for (let i = 0; i < 540; i++) {
    const u = (41 + Math.floor(rand() * 47)) / 88,
      v = (16 + Math.floor(rand() * 102)) / 222;
    const [x, h, z] = figure(u, v);
    if (i % 14 === 0) plants.tree(x, h - 0.17, z, 3 + rand() * 4, true, 'rock');
    else plants.clump(x, h, z, 2 + rand() * 4, 1.6 + rand() * 2.7, 3 + rand() * 4, true, 0.96);
  }
  tor(237, -91, -71, 13, 12, -4, { quality: 1, trees: 5, brush: 11 });
  tor(254, -40, -60, 17, 14, 6, { quality: 1, trees: 7, brush: 14 });
  tor(275, -16, -30, 21, 19, 3, { quality: 1, trees: 8, brush: 18 });
  tor(276, -25, -39, 19, 17, -3, { quality: 1, trees: 3, brush: 5 });
  for (const [x, z, H, r, d] of [
    [230, -59, -79, 12, 13],
    [252, -94, -74, 13, 14],
    [254, -45, -62, 14, 11],
    [272, -8, -57, 12, 16],
  ]) {
    tor(x, z, H, r, d, -4, { quality: 1, power: 0.58, rough: 0.14, trees: 7, brush: 26 });
  }
  g.flush('东方女神');
  for (const [x, z, h, r, d, k] of [
    [-11, 68, -22, 10, 12, -5],
    [-7, 94, 39, 20, 17, -6],
    [-17, 111, 43, 12, 21, 2],
    [13, 115, 53, 17, 28, 7],
    [35, 139, 34, 17, 15, 2],
    [57, 99, 26, 18, 15, 0],
    [-157, 34, 89, 17, 24, -4],
    [-183, 54, 100, 24, 31, 7],
    [-197, -50, 37, 18, 16, -8],
    [36, -108, -148, 10, 12, 7],
    [-112, -232, -39, 19, 14, 2],
    [125, -127, -86, 16, 20, -4],
    [353, -92, -56, 21, 23, 4],
    [392, -55, -42, 30, 30, 2],
    [-702, -72, 278, 34, 30, 9],
    [-666, -83, 285, 14, 16, -4],
    [-660, 25, 274, 35, 41, 11],
    [-639, 56, 257, 18, 21, -4],
    [-592, 20, 274, 20, 19, -4],
    [-517, -104, 276, 25, 22, 8],
    [-475, -74, 242, 13, 17, -4],
    [-245, 389, -12, 28, 34, 7],
    [-92, 501, 24, 24, 21, 5],
    [-31, 348, 56, 25, 24, -7],
    [26, 332, 54, 24, 23, 6],
    [-1348, -322, 51, 30, 27, 6],
    [-1346, -265, 39, 24, 26, -6],
    [-1338, -279, -12, 16, 19, 1],
    [-1395, -885, 3, 31, 23, -3],
    [-1269, -70, -2, 30, 24, 4],
    [-1273, -10, -23, 19, 22, -3],
  ])
    tor(x, z, h, r, d, k, {
      quality: 1,
      power: 0.55 + rand() * 0.31,
      rough: 0.102 + rand() * 0.08,
      trees: 3,
      brush: 8,
    });
  g.flush('南清园与三峰');

  // Granite walls track the exact station tangent. Cap and back faces close
  // the walls even where the DEM falls away on either side of the corridor.
  function wall(section, from, to, side, slot) {
    const samples = section.path.filter((p) => p.s >= from && p.s <= to);
    const path = samples.filter((_, i) => i % (slot ? 2 : 4) === 0),
      rows = slot ? 48 : 32;
    function station(i, t) {
      const p = path[i],
        end = smooth(0, slot ? 14 : 24, min(p.s - from, to - p.s));
      const phase = noise(p.s * 0.034, t * 0.72),
        amount = noise(p.s * 0.14, t * 3.3),
        grain = noise(p.s * 0.53, t * 12);
      const seam = 1 - smooth(0.007, 0.14, abs(noise(p.s * 0.09 + t * 0.47, t * 0.38)));
      const H = (slot ? 57 : 29) * (1 + phase * 0.51 + amount * 0.22) * (0.23 + 0.77 * end);
      const rock = 1.4 + phase + 0.66 * amount + 0.28 * grain + 0.95 * seam;
      const distance =
        (slot ? 1.9 + 0.64 * rock : 2.15 + 2.4 * rock) +
        (slot ? 10 : 10) * smooth(0.74, 1, t) +
        (1 - end) * 6;
      const [x, , z] = place(p, side * distance);
      return [x, p.y + blend(slot ? -7 : -28, H, t), z];
    }
    const n = path.length - 1;
    const surface = (i, t) => station(side > 0 ? n - i : i, t);
    g.sheet(m.rock, n, rows, (_, v, i) => surface(i, v), (to - from) / 16, 4.7);
    function lid(i, t) {
      const k = side > 0 ? n - i : i,
        p = path[k];
      const [X, H, Z] = surface(i, 1),
        [x, , z] = place(p, side * (slot ? 24 : 18));
      return [
        blend(X, x, smooth(0, 0.86, t)),
        blend(H, min(p.y - 14, height(x, z) - 17), t * t),
        blend(Z, z, smooth(0, 0.86, t)),
      ];
    }
    g.sheet(m.weathered, n, 13, (_, v, i) => lid(i, v), (to - from) / 16, 3.2);
    for (const i of [0, n]) {
      const point = lid(i, 1);
      g.sheet(
        m.edge,
        6,
        rows,
        (u, v) => {
          const q = v <= 0.81 ? surface(i, v / 0.81) : lid(i, (v - 0.81) / 0.19);
          return q.map((a, j) => blend(a, point[j], u * 0.998));
        },
        1,
        4,
      );
    }
    for (let i = 2; i < n - 1; i += 2) {
      const top = rand() < 0.37,
        t = top ? 1 : (Math.round(rand() * (rows - 6)) + 5) / rows;
      const [x, y, z] = surface(i, t);
      if ((nearby(x, z)?.d ?? 49) < 3.8) continue;
      if (top && rand() < 0.5)
        plants.tree(x, y - 0.27, z, 3 + rand() * 4, true, rand() < 0.25 ? 'rock' : false);
      else plants.clump(x, y, z, 3.6, 1.42, 3.4, true, 0.92);
    }
  }
  for (const sign of sides) wall(south, south.at.gap.s - 3, south.at.crack.s + 42, sign, true);
  g.flush('一线天 · 夹壁');
  wall(west, 94, west.at.north.s - 9, 1, false);
  wall(east, east.at.sun.s + 36, east.at.royal.s - 45, 1, false);
  for (let i = 210; i < west.path.length - 174; i += 23 + Math.floor(rand() * 77)) {
    const p = west.path[i];
    const [x, , z] = place(p, 37 + rand() * 17);
    if ((nearby(x, z)?.d ?? 49) < 33) continue;
    const base = height(x, z),
      H = max(p.y + 56 + rand() * 64, base + 18);
    tor(x, z, H, 12 + rand() * 8, 15 + rand() * 6, rand() * 9 - 3, {
      trees: 5,
      brush: 11,
      power: 0.51 + rand() * 0.21,
      rough: 0.17,
    });
    const [X, , Z] = place(p, 27);
    if ((nearby(X, Z)?.d ?? 49) > 25)
      tor(X, Z, H * 0.81, 10, 13, -3, { trees: 3, brush: 5, power: 0.66 });
  }

  // Hang the gallery over a broken footing. The landward edge begins behind
  // the slab. The outer apron meets the DEM, with ledges at different depths.
  const feet = west.path.filter((p, i) => i % 5 === 0 && p.s > 92 && p.s < west.at.north.s - 25);
  const rows = 25;
  function edge(i, t) {
    const p = feet[i],
      a = noise(p.s * 0.042, t * 0.92),
      b = noise(p.s * 0.137, t * 4.2),
      c = noise(p.s * 0.58, t * 11);
    const r = 0.87 + 1.62 * a + 1.19 * b + 0.58 * c;
    const d = 1.45 - smooth(0, 0.24, t) * (r + 4.8) - smooth(0.25, 0.97, t) * (11 + 5.2 * a);
    const [x, , z] = place(p, d);
    const h = p.y - 0.47 - t * (33 + 10 * a + 8 * b + 2 * c);
    return [x, blend(h, min(h, height(x, z) - 13), smooth(0.73, 1, t)), z];
  }
  g.sheet(m.weathered, feet.length - 1, rows, (_, t, i) => edge(i, t), feet.at(-1).s / 19, 2.45);
  for (let i = 1; i < feet.length; i++)
    for (let k = 0; k < 4; k++) {
      const t = (5 + Math.floor(rand() * 16)) / rows;
      const [x, y, z] = edge(i, t);
      if (k === 0 && rand() < 0.25)
        plants.tree(x, y - 0.26, z, 4 + rand() * 5, true, rand() < 0.09 ? 'rock' : false);
      else
        plants.clump(x, y, z, 2.1 + rand() * 3, 1.83 + rand() * 1.51, 3 + rand() * 2, true, 0.88);
    }
  g.flush('海岸绝壁');
  for (let k = 0; k < 100; k++) {
    const x = rand() * 2960 - 1820,
      z = rand() * 2620 - 1430;
    if ((x > -345 && x < 650 && z > -305 && z < 350) || hypot(x + 1098, z + 1165) < 215) continue;
    const y = height(x, z);
    if (y < -259 || nearby(x, z) || y > 168) continue;
    const r = 12 + rand() * 19;
    tor(x, z, y + 40 + rand() * 76, r, r * 0.85, rand() * 16 - 8, {
      trees: 3,
      brush: 5,
      power: 0.54 + rand() * 0.31,
    });
    for (const s of sides) {
      const X = x + 17 * s,
        Z = z + r * s;
      if (!nearby(X, Z))
        tor(X, Z, y + 21 + rand() * 66, r * 0.67, r * 0.71, rand() * 9 - 5, {
          trees: 2,
          brush: 3,
          power: 0.56,
          coat: m.weathered,
        });
    }
  }
  g.flush('外山 · 花岗岩峰丛');
}

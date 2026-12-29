import { sides } from './geometry.js';
import { sections, positions, place } from './plan.js';
import { seedRandom } from './height.js';
const { sin, cos, abs, PI } = Math;
function plaque(g, m, name, x, y, z, w, h) {
  g.box(m.frame, x, y, z, w + 0.12, h + 0.11, 0.094);
  g.panel(m.lettering(name, 'plaque'), x, y, z + 0.049, w, h);
}
function roof(g, m, w, d, y, rise) {
  // Swept tiled eaves with raised corners, individual roll tiles and end caps.
  for (const side of sides) {
    const line = (u, v) => {
      const sweep = Math.pow(Math.abs(u * 2 - 1), 4);
      return [
        (u - 0.5) * w,
        y + rise * (1 - v) ** 1.55 + 0.31 * sweep * v ** 2,
        side * v * d * 0.5,
      ];
    };
    g.sheet(m.tile, 24, 7, (u, v) => line(side === 1 ? 1 - u : u, v), w, d * 0.5);
    const count = Math.round(w / 0.23);
    for (let i = 0; i <= count; i++) {
      const p = Array.from({ length: 6 }, (_, j) => line(i / count, j / 5));
      g.tube(i % 4 ? m.cap : m.tile, p, 0.051, 5);
    }
    g.tube(
      m.timber,
      Array.from({ length: 17 }, (_, i) => line(i / 16, 1)),
      0.106,
      7,
    );
    for (const x of sides)
      g.tube(
        m.cap,
        Array.from({ length: 8 }, (_, i) => line((x + 1) / 2, i / 7)),
        0.126,
      );
  }
  g.tube(
    m.cap,
    [
      [-w * 0.55, y + rise + 0.44, 0],
      [-w * 0.485, y + rise + 0.09, 0],
      [w * 0.485, y + rise + 0.09, 0],
      [w * 0.55, y + rise + 0.44, 0],
    ],
    0.155,
    9,
  );
}
function inn(g, m, name, w, d, H, lamps) {
  const W = w / 2,
    D = d / 2;
  for (const side of sides) {
    for (let j = 0; j <= 4; j++) {
      const x = (j / 4 - 0.5) * w;
      if (abs(x) < 1.9) continue;
      g.pillar(m.lacquer, x, H * 0.5, side * D, 0.15, 0.131, H);
      g.pillar(m.stoneRail, x, 0.19, side * D, 0.245, 0.203, 0.42);
      for (const dir of sides) {
        g.box(m.timber, x + dir * 0.24, H - 0.44, side * D, 0.82, 0.13, 0.15, dir * 0.72);
      }
    }
    g.box(m.timber, 0, H - 0.14, side * D, w + 0.8, 0.31, 0.29);
    g.box(m.timber, side * W, H - 0.14, 0, 0.28, 0.26, d + 0.65);
    g.box(m.timber, side * W, 0.55, 0, 0.43, 0.095, d - 0.3);
    g.box(m.lacquer, side * W, 0.24, 0, 0.24, 0.52, d - 0.4);
    g.box(m.timber, side * W, 1.04, 0, 0.14, 0.14, d);
    g.box(m.frame, side * W, H - 0.5, 0, 0.26, 0.39, d);
    for (let j = 0; j < d; j += 1.24)
      g.pillar(m.lacquer, side * W, 0.78, j - D, 0.049, 0.049, 0.52, 6);
    g.tube(
      m.iron,
      [
        [side * (W - 0.54), H - 0.1, D + 0.26],
        [side * (W - 0.54), H - 0.48, D + 0.26],
      ],
      0.022,
    );
    const x = side * (W - 0.54),
      z = D + 0.26;
    g.oval(lamps, x, H - 0.77, z, 0.246, 0.34, 0.246);
    for (const dir of sides) g.pillar(m.brass, x, H - 0.77 + 0.317 * dir, z, 0.144, 0.144, 0.071);
    g.pillar(m.lacquer, x, H - 1.23, z, 0.028, 0.068, 0.29);
  }
  if (w > 10) {
    for (const s of sides) {
      g.box(m.plaster, s * (W - 1), H * 0.46, 0, 2, H * 0.92, d);
      g.box(m.glass, s * (W - 1), 1.91, D + 0.05, 1.65, 1.4, 0.09);
      for (let i = 0; i < 6; i++) {
        g.box(m.frame, s * (W - 0.23 - 0.31 * i), 1.91, D + 0.12, 0.05, 1.52, 0.07);
      }
    }
  }
  roof(g, m, w + 1.84, d + 2.5, H + 0.03, 1.73);
  plaque(g, m, name, 0, H - 0.42, D + 0.22, Math.min(4.6, w * 0.49), 0.79);
}

function terrace(g, m, p, w, d, depth = 3) {
  g.at(p.x, p.y, p.z, 0, () => {
    g.box(m.base, 0, -depth / 2 - 0.18, 0, w, depth, d);
    for (let i = -5; i <= 5; i++)
      g.box(m.paving[(Math.abs(i) + 1) % 3], (i * w) / 11, -0.124, 0, w / 11 - 0.021, 0.19, d);
  });
}

export function architecture(g, m, lights) {
  const rand = seedRandom(1663);
  const { palace, peak, jinsha, royal, jade, python, view, goddess } = positions;
  const fork = (p) =>
    Math.hypot(p.x + 1068, p.z + 1153) < 3.1 || Math.hypot(p.x + 896, p.z + 589) < 3.3;
  for (const { zone, path } of sections) {
    const sea = zone === 'west' || zone === 'east';
    let k = 0,
      depth = 0;
    const title = path[0].label;
    for (let i = 1; i < path.length; i++) {
      const p = path[i - 1],
        q = path[i],
        a = place(p, -p.w),
        b = place(p, p.w);
      const at = (f, h) => [f[0], h, f[2]];
      const c = place(q, q.w),
        d = place(q, -q.w);
      const mat = m.paving[i % 4];
      const h = (p.y + q.y) * 0.5,
        h2 = i === path.length - 1 ? q.y : (q.y + path[i + 1].y) * 0.5;
      g.quad(mat, at(a, h), at(b, h), at(c, h), at(d, h), p.w, 0.68);
      if (abs(h2 - h) > 0.003) g.quad(m.base, at(d, h), at(c, h), at(c, h2), at(d, h2), 1, 0.17);
      for (const [u, v] of [
        [b, c],
        [d, a],
      ])
        g.quad(m.base, at(u, h), at(v, h), at(v, v[1] - 0.69), at(u, u[1] - 0.69), 0.56, 0.55);
      if (sea)
        g.quad(m.base, at(a, p.y - 0.69), at(d, q.y - 0.69), at(c, q.y - 0.69), at(b, p.y - 0.69));
    }
    g.flush(title + ' · 路面');
    for (let i = 1; i < path.length; i++) {
      const p = path[i];
      if (p.s - depth >= 6.1 && zone === 'west') {
        depth = p.s;
        g.tube(m.base, [place(p, -1.35, -0.79), place(p, 4.8, -0.79)], 0.285, 5);
        g.tube(m.base, [place(p, -1.1, -0.86), place(p, 3.1, -4.21)], 0.26, 5);
      }
      if (p.s - path[k].s < 2.76 && i !== path.length - 1 && !p.id) continue;
      const from = k,
        q = path[k];
      k = i;
      if (fork(p) || fork(q) || Math.hypot(p.x + 1098, p.z + 1153) < 18) continue;
      for (const side of sides) {
        const x = p.w - 0.107;
        const rail = sea ? m.frame : m.timber;
        const [X, Y, Z] = place(p, side * x);
        g.pillar(rail, X, Y + 0.506, Z, 0.079, 0.063, 1.17, 6);
        g.pillar(m.base, X, Y + 0.087, Z, 0.113, 0.109, 0.189, 6);
        for (const y of [0.31, 1.07])
          g.tube(rail, [place(q, side * x, y), place(p, side * x, y)], y > 0.6 ? 0.056 : 0.035, 5);
        if (sea || p.s % 6 < 2.9) {
          const mid = path[(i + from) >> 1];
          g.tube(
            rail,
            [
              place(q, side * x, 0.54),
              place(mid, side * x, 0.44 + 0.42 * rand()),
              place(p, side * x, 0.73),
            ],
            0.032,
            4,
          );
          g.tube(rail, [place(mid, side * x, 0.44), place(mid, side * x, 1.08)], 0.035, 4);
        }
      }
      if (p.id && p.s > 18 && path.at(-1).s - p.s > 12) {
        const [x, y, z] = place(p, p.w + 0.07);
        g.at(x, y, z, p.angle + PI, () => {
          g.box(m.frame, 0, 0.77, 0, 0.147, 1.7, 0.14);
          plaque(g, m, p.label, 0, 1.51, 0, 1.61, 0.47);
          g.box(m.cap, 0, 1.821, 0, 1.89, 0.105, 0.35);
        });
      }
    }
    g.flush(title + ' · 仿枝栏杆与里程牌');
  }
  // East-facing pavilion bays and the stone-walled northern sanctuary.
  for (const p of [royal, jade, python, view, goddess, peak]) {
    terrace(g, m, p, 8.9, 8.9, 9);
  }

  // The north-facing sanctuary uses a raised rear hall, three doorways,
  // stone side aisles and a sequence of paved courts stepping up the hill.
  g.at(palace.x, palace.y, palace.z, PI, () => {
    const stone = m.stoneRail;
    function courtyard(z, w, d, h) {
      g.box(m.base, 0, h - 2.16, z, w, 4.11, d);
      for (let i = 0; i < w; i++)
        for (let j = 0; j < d; j++) {
          const surf = m.paving[(i * 13 + j * 7 + Math.floor(rand() * 5)) % 4];
          g.box(surf, i - w / 2 + 0.5, h - 0.093, z + j - d / 2 + 0.5, 0.987, 0.151, 0.987);
        }
    }
    courtyard(-2, 34, 18, 0);
    courtyard(-17, 33, 18, 1.18);
    courtyard(-29, 24, 9, 3.07);
    // Entrance staircase, stepped cheeks and stone balusters.
    for (let i = 0; i < 8; i++) {
      const h = 0.1475 * (i + 1);
      g.box(m.paving[i % 4], 0, h * 0.5 - 0.009, -5.64 - i * 0.36, 13, h, i === 7 ? 0.49 : 0.361);
      for (const side of sides) {
        g.box(stone, side * 6.65, h * 0.5, -5.64 - i * 0.36, 0.48, h + 0.24, 0.36);
        if (i % 3 === 0) g.box(m.base, side * 6.65, h + 0.53, -5.64 - i * 0.36, 0.25, 1.27, 0.25);
      }
    }
    for (const side of sides) {
      g.tube(
        stone,
        [
          [side * 6.65, 1.21, -5.43],
          [side * 6.65, 2.35, -8.37],
        ],
        0.11,
        7,
      );
      for (let i = 0; i < 5; i++) {
        const x = side * (7 + i * 2);
        g.box(m.stoneRail, x, 0.67, -3.4, 0.24, 1.37, 0.24);
        g.oval(m.stoneRail, x, 1.39, -3.4, 0.16, 0.21, 0.16);
        if (i < 4)
          for (const h of [0.32, 1.09]) g.box(m.stoneRail, x + side, h, -3.4, 2, 0.15, 0.21);
        if (i < 4)
          for (const dx of [0.5, 1, 1.5])
            g.pillar(m.stoneRail, x + side * dx, 0.68, -3.4, 0.055, 0.06, 0.66, 6);
      }
      // Both jambs support a small weathered arch and a lamp niche.
      g.at(side * 3.22, 0, -4.43, 0, () => {
        for (const i of [-1, 1]) g.box(m.edge, 0.51 * i, 0.94, 0, 0.19, 1.91, 0.68);
        g.box(m.base, 0, 0.92, -0.31, 1.09, 1.94, 0.21);
        g.box(stone, 0, 0.23, 0, 1.36, 0.46, 0.91);
        g.box(stone, 0, 1.94, 0, 1.44, 0.19, 0.98);
        g.box(m.rock, 0, 2.13, 0, 1.03, 0.26, 0.78);
        g.box(m.cap, 0, 2.32, 0, 1.32, 0.14, 0.94);
        g.oval(m.rock, 0, 1.55, 0.037, 0.197, 0.24, 0.191);
        g.oval(m.edge, 0, 1.19, 0.055, 0.31, 0.32, 0.21);
        for (const i of sides) {
          g.oval(m.rock, i * 0.177, 0.769, 0.116, 0.135, 0.344, 0.162, 0.24 * i);
          g.oval(m.weathered, i * 0.234, 1.14, 0.22, 0.102, 0.232, 0.11, 0.38 * i);
        }
      });
      g.at(side * 8.2, 1.18, -9.7, 0, () => {
        g.turn(
          m.base,
          [
            [0.64, 0],
            [0.6, 0.18],
            [0.41, 0.25],
            [0.32, 1.44],
            [0.57, 1.5],
            [0.56, 1.64],
            [0.3, 1.68],
            [0.34, 2.13],
            [0.64, 2.22],
            [0.08, 2.64],
          ],
          8,
        );
        g.pillar(lights, 0, 1.88, 0, 0.35, 0.35, 0.31, 8);
        for (let i = 0; i < 6; i++)
          g.pillar(
            m.iron,
            0.32 * sin((PI * i) / 3),
            1.874,
            0.32 * cos((PI * i) / 3),
            0.028,
            0.032,
            0.49,
            5,
          );
      });
      g.at(side * 12.86, 1.18, -15, -PI * 0.5 * side, () => {
        inn(g, m, side > 0 ? '经堂' : '静室', 13.6, 5.9, 3.51, lights);
        g.box(m.base, 0, 1.56, -2.26, 13.55, 3.14, 0.45);
      });
      for (let i = 0; i < 12; i++)
        g.box(m.edge, side * 16.6, 1.52, -7.4 - i * 1.64, 0.51, 2.94, 1.615);
    }
    // Rear sanctuary above the main hall.
    g.at(0, 3.07, -27, 0, () => {
      g.box(m.base, 0, 3.26, 0, 14.4, 6.52, 7.5);
      roof(g, m, 17.4, 10.1, 6.51, 2.24);
      roof(g, m, 16.6, 9.3, 4.1, 1.85);
      for (let i = -3; i <= 3; i++) {
        g.box(stone, i * 2.29, 5.45, 3.87, 0.29, 1.66, 0.26);
        if (i < 3) g.box(m.frame, i * 2.29 + 1.14, 5.49, 3.75, 1.91, 1.43, 0.16);
      }
    });
    const marble = { ...m, lacquer: stone, timber: m.base, plaster: m.edge };
    g.at(0, 1.18, -16, 0, () => {
      inn(g, marble, '三清宫', 16, 8.7, 4.53, lights);
      g.box(m.rock, 0, 2, 0, 15.86, 4.2, 6.21);
      for (const center of [-4, 0, 4]) {
        g.box(m.base, center, 1.81, 3.19, 3.26, 3.62, 0.22);
        for (const side of sides) {
          const x = center + side * 0.688;
          g.box(m.lacquer, x, 1.66, 3.36, 1.319, 3.31, 0.19);
          g.box(m.frame, x, 2.36, 3.46, 1.13, 1.39, 0.09);
          for (let j = 0; j < 8; j++)
            g.box(m.timber, x - 0.495 + j * 0.143, 2.36, 3.54, 0.027, 1.43, 0.04);
          for (let j = 0; j < 6; j++) g.box(m.timber, x, 1.78 + j * 0.233, 3.54, 1.12, 0.027, 0.04);
          g.oval(m.brass, center + side * 0.24, 1.24, 3.474, 0.085, 0.103, 0.079);
        }
      }
      for (const side of sides) {
        g.box(m.stoneRail, side * 1.94, 2, 4, 0.52, 4, 0.48);
        g.panel(
          m.lettering(side > 0 ? '殿开白昼风来扫' : '门到黄昏云自封', 'rock', true),
          side * 1.94,
          2.05,
          4.246,
          0.37,
          2.96,
        );
      }
    });
    g.at(0, 1.18, -10.56, 0, () => {
      g.turn(
        m.iron,
        [
          [0.66, 0],
          [0.69, 0.21],
          [0.3, 0.39],
          [0.35, 0.84],
          [0.91, 1.2],
          [0.94, 1.33],
          [0.05, 1.34],
        ],
        16,
      );
      for (const side of sides)
        g.tube(
          m.iron,
          [
            [side * 0.78, 1.17, 0],
            [side * 1.12, 1.69, 0],
            [side * 0.84, 1.69, 0],
          ],
          0.084,
        );
      for (let i = 0; i < 14; i++)
        g.pillar(m.lacquer, (rand() - 0.5) * 0.84, 1.52, rand() * 0.54 - 0.27, 0.013, 0.013, 0.66);
    });
  });
  g.flush('三清宫 · 石院');
  terrace(g, m, jinsha, 31, 24, 6);
  g.at(jinsha.x, jinsha.y, jinsha.z, PI / 2, () => inn(g, m, '金沙', 14, 10, 5.1, lights));
  for (const p of [jade, view, royal])
    g.at(p.x, p.y, p.z, p.angle - PI / 2, () => inn(g, m, p.label, 7.1, 5.73, 3.36, lights));
  g.at(peak.x + 3.5, peak.y, peak.z, -PI / 2, () => {
    g.box(m.base, 0, 0.22, 0, 2.3, 0.44, 1.3);
    g.box(m.stoneRail, 0, 1.29, 0, 1.4, 2.17, 0.78);
    g.box(m.cap, 0, 2.42, 0, 1.59, 0.13, 0.92);
    g.panel(m.lettering('玉京峰', 'rock', true), 0, 1.41, 0.393, 0.56, 1.73);
  });
  g.flush('三清宫与观景亭');
}

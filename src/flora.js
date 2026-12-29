import { canopy as crown, crownMaterial } from './canopy.js';
import * as T from 'three';
import { noise, seedRandom } from './height.js';
import { levelAt } from './terrain.js';
import { sections, nearby, place } from './plan.js';
import { TAU } from './geometry.js';

// Generate dense clusters of leaves. No photograph is embedded in the canopy.
function leafMap(sprig = false) {
  if (typeof document === 'undefined') return null;
  const image = document.createElement('canvas');
  image.width = image.height = 512;
  const ctx = image.getContext('2d'),
    rand = seedRandom(sprig ? 136 : 261);
  const fans = sprig ? 41 : 96;
  for (let i = 0; i < fans; i++) {
    const a = i * 2.39996,
      r = Math.sqrt(rand());
    const u = 251 + 190 * r * Math.cos(a),
      v = 246 + 173 * r * Math.sin(a);
    const t = i / fans;
    if (i < 25) {
      ctx.beginPath();
      ctx.moveTo(256, 480);
      ctx.quadraticCurveTo(252, 350, u, v);
      ctx.lineWidth = 4.6 * (1 - t);
      ctx.strokeStyle = '#564733';
      ctx.stroke();
    }
    const radius = (31 + rand() * 52) * (1 - 0.23 * r);
    const hue = (sprig ? 131 : 78) + rand() * 29;
    for (let j = 0; j < 154; j++) {
      const angle = j * 2.39996,
        b = radius * Math.sqrt(rand());
      const dx = b * Math.cos(angle),
        dy = (sprig ? 0.54 : 1) * b * Math.sin(angle);
      const tone = 17 + 23 * t + 11 * rand() - dy * 0.18 + (v < 214 ? 5 : 0);
      ctx.fillStyle = 'hsl(' + hue + ', ' + (27 + rand() * 30) + '%, ' + tone + '%)';
      ctx.beginPath();
      ctx.ellipse(u + dx, v + dy, 4 + rand() * 9, 2 + rand() * 3, angle, 0, TAU);
      ctx.fill();
    }
  }
  const map = new T.CanvasTexture(image);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
// Three intersecting, slightly bowed sprays. Radial normals preserve the
// foliage's spherical lighting as the visitor moves around an outcrop.
function canopy() {
  const g = new T.BufferGeometry(),
    p = [],
    n = [],
    uv = [],
    index = [];
  for (let k = 0; k < 3; k++) {
    const a = (k * Math.PI) / 3,
      c = Math.cos(a),
      s = Math.sin(a),
      b = p.length / 3;
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++) {
        const u = i - 0.5,
          v = j - 0.5;
        const x = k === 2 ? u : c * u,
          y = k === 2 ? 0.09 + v * 0.33 : v,
          z = k === 2 ? v : s * u;
        p.push(x, y, z);
        n.push(...new T.Vector3(x, y + 0.23, z).normalize().toArray());
        uv.push(i, j);
      }
    index.push(b, b + 1, b + 2, b + 2, b + 1, b + 3);
  }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  return g;
}
const canopies = new WeakMap();
export function vegetation(scene, height, g, m, obstacles) {
  const rows = [];
  canopies.set(scene, rows);
  const rand = seedRandom(2203),
    twigs = seedRandom(6201);
  const foliage = leafMap(false);
  const sprays = new T.MeshStandardMaterial({
    name: '复叶 · 叶缘',
    color: 0x9aaf76,
    map: foliage,
    alphaTest: 0.59,
    roughness: 0.96,
    side: T.DoubleSide,
  });
  // A second canopy layer belongs to the individual branch tips. The
  // solid interiors and irregular leaf margins share the same attachment.
  function tuft(X, Y, Z, r, conifer) {
    const w = r * (1 + twigs() * 0.51),
      h = r * (conifer ? 0.39 : 0.86);
    clump(X, Y, Z, w * 1.36, h * 1.04, w * 1.26, conifer, 1.1 + twigs() * 0.51);
    for (let j = 0; j < 3; j++) {
      const angle = j * 2.097 + twigs() * 0.43,
        c = Math.cos(angle),
        s = Math.sin(angle);
      const depth = h * 0.49 + twigs() * h * 0.27,
        L = w * (0.51 + twigs() * 0.41);
      const a = [X - L * c, Y - depth * 0.31, Z - L * s],
        b = [X + L * c, Y - depth * 0.31, Z + L * s];
      const up = (q) => [q[0] + s * L * 0.43, q[1] + depth, q[2] - c * L * 0.43];
      g.quad(sprays, a, b, up(b), up(a));
    }
  }

  function clump(x, y, z, w, h, d = w, conifer = false, tone = 1) {
    rows.push({ x, y, z, w, h, d, conifer, tone, angle: rand() * TAU });
  }
  function tree(x, y, z, H, conifer = false, rooted = false) {
    const detailed = rooted === 'rock' || rooted === 'grove';
    const w = H * (conifer ? 0.89 : 0.92),
      a = TAU * rand();
    const L = H * (0.05 + 0.13 * rand());
    const top = [x + L * Math.cos(a), y + H * 0.87, z + L * Math.sin(a)];
    const trunk = [
      [x, y - 0.55, z],
      [x - L * 0.3, y + 0.33 * H, z + L * 0.18],
      [x + 0.56 * L * Math.cos(a), y + 0.54 * H, z + 0.42 * L * Math.sin(a)],
      top,
    ];
    const b = H * (detailed ? 0.023 : 0.027);
    g.tube(m.pine, trunk, [b * 1.5, b, b * 0.77, b * 0.18], rooted ? 7 : 5);
    const count = detailed ? 9 : rooted ? 7 : 5;
    for (let j = 0; j < count; j++) {
      const u = j / (count - 1),
        direction = a + j * 2.39996 + rand() * 0.44;
      const radius = w * (0.27 + 0.13 * rand()) * (1 - 0.64 * u);
      const p = [
        x + radius * Math.cos(direction) + u * (top[0] - x),
        y + H * (0.54 + 0.33 * u),
        z + radius * Math.sin(direction) + u * (top[2] - z),
      ];
      const start = trunk[u < 0.4 ? 1 : 2];
      g.tube(
        m.pineLight,
        [
          start,
          [
            0.44 * start[0] + 0.56 * p[0],
            0.65 * start[1] + 0.35 * p[1],
            0.44 * start[2] + 0.56 * p[2],
          ],
          p,
        ],
        [b * 0.48, b * 0.32, 0.012],
        4,
      );
      if (detailed) {
        const r = H * (conifer ? 0.127 : 0.166);
        for (let k = 0; k < 4; k++) {
          const theta = direction + k * 1.571 + twigs() * 0.47;
          const tip = [
            p[0] + r * Math.cos(theta),
            p[1] + r * (0.18 + 0.6 * twigs()),
            p[2] + r * Math.sin(theta),
          ];
          const elbow = [
            p[0] + r * 0.53 * Math.cos(theta),
            p[1] + r * 0.08,
            p[2] + r * 0.37 * Math.sin(theta),
          ];
          g.tube(m.sap, [p, elbow, tip], [b * 0.24, b * 0.16, 0.011], 4);
          tuft(...tip, r * (0.87 + 0.62 * twigs()), conifer);
        }
      } else
        clump(
          ...p,
          w * (0.39 + rand() * 0.15),
          H * (conifer ? 0.16 : 0.31),
          w * 0.49,
          conifer,
          0.95 + 0.29 * u,
        );
    }
    if (rooted && rooted !== 'rock') {
      for (let j = 0; j < 5; j++) {
        const angle = a + j * 1.2566,
          c = Math.cos(angle),
          s = Math.sin(angle);
        const root = [[x, y + b * 1.8, z]];
        for (const d of [0.38, 0.9, 1.48]) {
          const X = x + d * c,
            Z = z + d * s,
            Y = levelAt(X, Z, height);
          root.push([X, Y + (d > 1 ? -0.13 : 0.038), Z]);
        }
        g.tube(m.pine, root, [b * 0.9, b * 0.49, b * 0.27, 0.025], 5);
      }
      obstacles.push([x - b, z - b, x + b, z + b, y + H * 0.65]);
    }
  }
  return {
    tree,
    clump,

    understory() {
      const choose = seedRandom(19418);
      for (const [X, Z, rx, rz, n] of [
        [220, -57, 56, 47, 102],
        [-1021, 163, 112, 160, 158],
        [23, -49, 142, 83, 205],
        [-1098, -1131, 63, 47, 122],
        [-195, 469, 86, 43, 31],
        [-657, -157, 120, 167, 81],
      ]) {
        for (let i = 0; i < n; i++) {
          const x = X + (choose() - 0.5) * 2 * rx,
            z = Z + (choose() - 0.5) * 2 * rz;
          if ((nearby(x, z)?.d ?? 49) < 6.7 || reserve(x, z)) continue;
          tree(
            x,
            levelAt(x, z, height),
            z,
            3.7 + choose() * 8,
            true,
            choose() < 0.14 ? 'grove' : false,
          );
        }
        g.flush('山脊乔木');
      }
      for (const sign of [-1, 1]) {
        for (let i = 0; i < 13; i++) {
          const x = -1098 + sign * (17 + choose() * 6),
            z = -1148 + 31 * choose();
          tree(x, levelAt(x, z, height), z, 6 + 8 * choose(), true, 'grove');
        }
      }
      g.flush('宫墙古松');
      const petal = [0xbb5070, 0xffadc1, 0xdb596c, 0xf6c9bd].map(
        (color) => new T.MeshLambertMaterial({ name: '高山杜鹃', color }),
      );
      for (const { zone, path } of sections) {
        for (let i = 6; i < path.length; i += 17 + Math.floor(22 * choose())) {
          const p = path[i];
          if (zone === 'west' && choose() < 0.69) continue;
          const sign = choose() < 0.5 ? 1 : -1;
          const [x, , z] = place(p, sign * (p.w + 3.8 + 4 * choose()));
          if ((nearby(x, z)?.d ?? 49) < 5.1 || reserve(x, z)) continue;
          const y = levelAt(x, z, height);
          tree(x, y, z, 4.75 + 4.5 * choose(), choose() > 0.2, choose() < 0.45 ? 'grove' : true);
        }
        for (let i = 3; i < path.length; i += 3 + Math.floor(10 * choose())) {
          const p = path[i],
            sign = choose() < 0.5 ? 1 : -1;
          const [x, , z] = place(p, sign * (p.w + 1.45 + 4 * choose()));
          if ((nearby(x, z)?.d ?? 49) < 3.25 || reserve(x, z)) continue;
          const y = levelAt(x, z, height);
          const w = 0.56 + choose() * 0.9;
          if (i % 3 === 0)
            g.oval(
              m.weathered,
              x,
              y - w * 0.2,
              z,
              w * 1.2,
              w * 0.75,
              w,
              0.9 * choose() - 0.45,
              7,
              5,
            );
          else tuft(x, y + 0.46, z, w, false);
          if (zone === 'garden' && p.s > 660 && p.s < 1540) {
            for (let k = 0; k < 8; k++) {
              const a = choose() * TAU,
                r = choose() * w * 0.73;
              const u = x + r * Math.cos(a),
                v = z + r * Math.sin(a),
                h = y + w * 0.8 + 0.15 + choose() * 0.36;
              g.tube(
                m.sap,
                [
                  [x, y, z],
                  [u, h, v],
                ],
                0.013,
                3,
              );
              g.oval(petal[k % 4], u, h, v, 0.12, 0.09, 0.125, choose(), 5, 3);
            }
          }
        }
        g.flush('杜鹃与松林 · ' + path[0].label);
      }
    },
  };
}
function reserve(x, z) {
  return (
    (Math.abs(x + 1098) < 21 && z < -1118 && z > -1163) ||
    Math.hypot(x - 734, z + 75) < 15 ||
    Math.hypot(x + 548, z + 55) < 11
  );
}
export function addFlora(scene, height) {
  const rows = canopies.get(scene) ?? [],
    rand = seedRandom(1232);
  const leafSprays = canopy(),
    mat = crownMaterial();
  const materials = [false, true].map(
    (sprig) =>
      new T.MeshLambertMaterial({
        name: sprig ? '崖松' : '栎林',
        map: leafMap(sprig),
        side: T.DoubleSide,
        alphaTest: 0.48,
        emissive: 0x081204,
      }),
  );

  function plant(x, z, h, w, standing = false) {
    if (reserve(x, z)) return;
    const p = nearby(x, z);
    if (p && p.d < 1.7 + p.w + 0.68 * w) return;
    const y = levelAt(x, z, height);
    // On steep slopes use overlapping smaller growth and bury the root
    // beyond the crown's lower plane, even where the local slope changes.
    if (p?.zone === 'west' && p.d < 17 && p.lateral < 0) return;
    rows.push({
      x,
      y: standing ? y - 0.23 : y + 0.011 * h,
      standing,
      z,
      w,
      h: h * 0.79,
      d: w,
      conifer: rand() < (standing ? 0.76 : 0.28),
      tone: 0.62 + 0.42 * rand(),
      angle: rand() * TAU,
    });
  }

  for (const { path } of sections) {
    for (let j = 0; j < path.length; j += 4) {
      const p = path[j];
      for (const sign of [-1, 1]) {
        const [x, , z] = place(p, sign * (p.w + 2.8 + rand() * 19));
        const r = 2 + 3.6 * rand();
        plant(x, z, r * 0.7, r * 1.21);
        if (rand() < 0.33) plant(x - 2, z + 3, 5 + rand() * 7, r * 1.48, true);
      }
    }
  }
  // Contiguous forest belts on the ledges visible from each overlook.
  for (const [X, Z, dx, dz, count] of [
    [12, -68, 184, 154, 7610],
    [243, -55, 144, 109, 5460],
    [96, 29, 86, 67, 4610],
    [227, -83, 52, 51, 1720],
    [-972, 147, 171, 206, 5540],
    [-1098, -1147, 106, 87, 2490],
    [-142, 455, 160, 69, 1550],
    [-680, -184, 226, 302, 2160],
    [-1173, -529, 215, 456, 2430],
  ]) {
    for (let i = 0; i < count; i++) {
      const x = X + dx * (rand() * 2 - 1),
        z = Z + dz * (rand() * 2 - 1);
      const q = noise(x / 19, z / 22) + noise(x / 62, z / 68);
      if (q < -0.95 && rand() < 0.67) continue;
      const r = 1.6 + rand() * 4.6;
      plant(x, z, r * 0.81, r * 1.27);
      if (i % 4 === 1) plant(x + 2, z + 3, 5 + rand() * 8, 3.1 + rand() * 4.5, true);
    }
  }
  for (let i = 0; i < 7100; i++) {
    const x = -1610 + rand() * 2530,
      z = -1300 + rand() * 2180;
    if (noise(x / 44, z / 76) < -0.1) continue;
    const r = 2.3 + rand() * 5;
    if (i % 4 === 0) plant(x, z, r * 1.67, r * 1.22, true);
    else for (let j = 0; j < 2; j++) plant(x + rand() * 5, z + rand() * 6, r * 0.89, r * 1.43);
  }
  const visible = [],
    groups = new Map(),
    obj = new T.Object3D(),
    tint = new T.Color();
  for (const row of rows) {
    const p = nearby(row.x, row.z);
    if (
      p &&
      p.d < 0.71 * Math.max(row.w, row.d) + 1.22 &&
      row.y - 0.56 * row.h < p.y + 2.15 &&
      row.y + 0.59 * row.h > p.y + 0.11
    )
      continue;
    const key = [
      +!!row.standing,
      Math.floor(row.x / 480),
      Math.floor(row.z / 480),
      +row.conifer,
    ].join(',');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  for (const cluster of groups.values()) {
    const m = materials[+cluster[0].conifer];
    const inst = new T.InstancedMesh(
      crown(cluster.length + 994, cluster[0].conifer, cluster[0].standing),
      mat,
      cluster.length,
    );
    inst.name = m.name;
    inst.userData.flora = true;
    inst.receiveShadow = true;
    for (let i = 0; i < cluster.length; i++) {
      const { x, y, z, w, h, d, angle, tone } = cluster[i];
      obj.position.set(x, y, z);
      obj.rotation.y = angle;
      obj.scale.set(w, h, d);
      obj.updateMatrix();
      inst.setMatrixAt(i, obj.matrix);
      tint
        .setRGB(0.54 + rand() * 0.36, 0.67 + rand() * 0.22, 0.64 + rand() * 0.33)
        .multiplyScalar(tone);
      inst.setColorAt(i, tint);
    }
    scene.add(inst);
    // Close leaves soften the outer silhouette in WebGL. The packed GLB
    // preserves the solid crown beneath them, avoiding alpha sorting.
    if (typeof window !== 'undefined') {
      const leaves = new T.InstancedMesh(leafSprays, m, cluster.length);
      leaves.instanceMatrix = inst.instanceMatrix;
      leaves.instanceColor = inst.instanceColor;
      visible.push({ inst, leaves });
      leaves.name = m.name + ' · 叶簇';
      leaves.receiveShadow = true;
      scene.add(leaves);
    }
  }
  canopies.delete(scene);
  const season = (snow) => {
    mat.color.set(snow ? 0xadc2bb : 0x779751);
    materials.forEach((m) => m.color.set(snow ? 0x909e98 : 0xffffff));
  };
  season.focus = (position, high) => {
    for (const { inst, leaves } of visible) {
      if (!inst.boundingSphere) inst.computeBoundingSphere();
      const d = position.distanceTo(inst.boundingSphere.center);
      inst.visible = d < (high ? 1120 : 685);
      leaves.visible = d < (high ? 2750 : 1920);
    }
  };
  return season;
}

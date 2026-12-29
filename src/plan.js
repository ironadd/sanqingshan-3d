import { CatmullRomCurve3, Vector3 } from 'three';

const { hypot } = Math;
const seg = (x, y, z, id, label) => ({ x, y, z, grade: y, id, label });
function line(points, zone, w) {
  let s = 0;
  const stops = {},
    labels = [],
    at = {};
  points.forEach((p, i) => {
    const a = points[Math.max(0, i - 1)],
      b = points[Math.min(i + 1, points.length - 1)];
    if (i) s += hypot(a.x - p.x, a.z - p.z);
    const d = hypot(a.x - b.x, a.z - b.z);
    p.s = s;
    p.w = p.w ?? w;
    p.zone = zone;
    p.nx = (a.z - b.z) / d;
    p.nz = (b.x - a.x) / d;
    p.angle = Math.atan2(p.nx, p.nz);
    if (p.id) {
      stops[p.id] = i;
      labels.push([p.label, i]);
      at[p.id] = p;
    }
  });
  return { path: points, stops, labels, zone, at };
}
function sample(controls, zone, w) {
  const path = [],
    n = controls.length - 1,
    curve = new CatmullRomCurve3(controls.map(([x, , z]) => new Vector3(x, 0, z)));
  for (let i = 0; i < n; i++) {
    const [x, y, z] = controls[i],
      [X, Y, Z] = controls[i + 1];
    const count = Math.ceil(Math.max(hypot(x - X, z - Z) / 0.76, Math.abs(y - Y) / 0.142)),
      steps = Math.round(Math.abs(Y - y) / 0.142);
    for (let j = 0; j < count; j++) {
      if (j === 0) {
        path.push(seg(...controls[i]));
        continue;
      }
      const t = j / count,
        p = curve.getPoint((i + t) / n);
      const grade = y + (Y - y) * t,
        h = steps ? y + ((Y - y) * Math.round(t * steps)) / steps : y;
      path.push({ ...seg(p.x, h, p.z), grade });
    }
  }
  path.push(seg(...controls[n]));
  return line(path, zone, w);
}
export const place = (p, side = 0, dy = 0) => [p.x + side * p.nx, p.y + dy, p.z + side * p.nz];
// From the eastern approach, circle the granite group clockwise via the
// southern stairs. Control heights are local to the 1500 m reference plane.
export const garden = sample(
  [
    [734, -287, -75, 'jinsha', '金沙索道上站'],
    [708, -287, -75],
    [663, -269, -109],
    [599, -242, -120],
    [514, -209, -181, 'pass', '林间鞍部'],
    [429, -188, -164],
    [363, -178, -209],
    [296, -168, -204],
    [221, -165, -191],
    [152, -157, -225, 'rhod', '杜鹃坡'],
    [96, -145, -202],
    [63, -126, -159],
    [20, -116, -169],
    [-24, -103, -157],
    [-68, -86, -137],
    [-90, -76, -109],
    [-91, -72, -84],
    [-94, -72, -76, 'python', '巨蟒观景台'],
    [-97, -72, -69],
    [-121, -70, -38],
    [-126, -57, 12],
    [-104, -36, 36, 'bough', '听松台'],
    [-98, -28, 68],
    [-109, -15, 104],
    [-74, -6, 142],
    [-26, 0, 179],
    [29, 4, 197],
    [76, 9, 202],
    [111, -3, 169],
    [99, -17, 136],
    [129, -34, 84],
    [137, -46, 41],
    [137, -46, 20, 'goddess', '东方女神'],
    [157, -46, 20],
    [186, -43, 53],
    [182, -31, 92],
    [224, -21, 129, 'valley', '杜鹃谷'],
    [241, -10, 179],
    [188, 0, 219],
    [194, 19, 285],
    [170, 42, 319],
    [177, 62, 381],
    [156, 76, 398],
    [146, 76, 400, 'jade', '玉台'],
    [124, 76, 400, 'outlet', '玉台西口'],
  ],
  'garden',
  1.62,
);
export const south = sample(
  [
    [124, 76, 400, 'jadeGate', '玉台西口'],
    [95, 76, 400],
    [46, 55, 451],
    [6, 27, 408],
    [-21, 18, 412, 'twin', '玉女开怀'],
    [-53, 13, 436],
    [-88, 8, 423],
    [-112, 3, 428],
    [-131, -4, 455],
    [-165, -12, 461, 'gap', '一线天上口'],
    [-214, -41, 461, 'crack', '一线天'],
    [-258, -68, 461],
    [-293, -80, 448],
    [-352, -89, 421],
    [-383, -87, 439],
    [-426, -90, 439, 'clouds', '梯云岭'],
    [-496, -80, 405],
    [-548, -56, 399],
    [-591, -50, 352],
    [-623, -34, 382],
    [-657, -17, 386],
    [-693, 2, 358],
    [-736, 5, 390, 'sunset', '浏霞台'],
    [-788, 5, 390, 'outlet', '西海岸南口'],
  ],
  'south',
  1.45,
);
export const west = sample(
  [
    [-788, 5, 390, 'west', '西海岸南口'],
    [-826, 5, 390],
    [-874, 6, 349],
    [-863, 7, 281],
    [-897, 12, 240],
    [-910, 12, 203, 'cliff', '悬崖栈道'],
    [-935, 12, 161],
    [-924, 14, 111],
    [-968, 15, 72],
    [-989, 15, 4, 'sea', '西海望峰'],
    [-1020, 17, -52],
    [-990, 17, -113],
    [-1029, 18, -201],
    [-1104, 19, -272],
    [-1144, 21, -289, 'guanyin', '观音送子'],
    [-1186, 21, -354],
    [-1217, 24, -382],
    [-1264, 26, -451],
    [-1255, 26, -515, 'hollow', '飞仙谷'],
    [-1250, 26, -575],
    [-1286, 26, -673],
    [-1253, 28, -762],
    [-1259, 28, -833, 'view', '云海台'],
    [-1293, 29, -873],
    [-1275, 29, -965],
    [-1252, 29, -996],
    [-1285, 30, -1043],
    [-1270, 30, -1102, 'north', '西海岸北口'],
    [-1228, 31, -1131],
    [-1146, 33, -1153],
    [-1098, 33, -1153, 'palace', '三清宫'],
  ],
  'west',
  1.43,
);
export const summit = sample(
  [
    [-1098, 33, -1153, 'prayer', '三清宫'],
    [-1068, 33, -1153],
    [-1005, 40, -1136],
    [-949, 54, -1073, 'park', '三清福地'],
    [-935, 76, -968],
    [-912, 86, -915],
    [-964, 113, -858],
    [-954, 129, -809, 'gate', '北岭石阶'],
    [-919, 134, -749],
    [-945, 130, -673],
    [-896, 114, -605],
    [-896, 114, -589, 'cross', '两岸岔口'],
    [-896, 114, -573],
    [-888, 136, -533],
    [-835, 153, -492, 'grove', '古松林'],
    [-772, 178, -433],
    [-794, 199, -362],
    [-723, 213, -312],
    [-712, 231, -238],
    [-687, 237, -218, 'ridge', '三峰鞍部'],
    [-639, 257, -205],
    [-594, 267, -162],
    [-635, 280, -133],
    [-608, 293, -107],
    [-625, 310, -76],
    [-599, 316, -55],
    [-548, 316.9, -55, 'peak', '玉京峰'],
  ],
  'summit',
  1.48,
);
export const east = sample(
  [
    [-1068, 33, -1153, 'east', '三清宫东'],
    [-1068, 33, -1119],
    [-1092, 52, -1063],
    [-1043, 67, -976],
    [-1048, 81, -892],
    [-1103, 89, -831, 'stone', '母子石'],
    [-1087, 97, -761],
    [-1050, 110, -733],
    [-1011, 104, -645],
    [-945, 114, -589],
    [-896, 114, -589, 'fork', '两岸岔口'],
    [-867, 114, -589],
    [-834, 107, -590],
    [-807, 101, -612],
    [-748, 100, -604, 'sun', '阳光海岸'],
    [-680, 95, -564],
    [-612, 87, -547],
    [-539, 82, -480],
    [-469, 77, -446, 'wind', '乾坤台'],
    [-458, 78, -387],
    [-387, 65, -338],
    [-384, 55, -262],
    [-355, 51, -226],
    [-347, 51, -222, 'royal', '禹皇顶'],
    [-337, 51, -220],
    [-285, 29, -239],
    [-235, -1, -183],
    [-189, -9, -205],
    [-152, -31, -182],
    [-151, -45, -149],
    [-112, -60, -140],
    [-140, -69, -83, 'end', '巨蟒西望台'],
  ],
  'east',
  1.45,
);
export const sections = [garden, south, west, summit, east];
export const positions = Object.assign({}, ...sections.map((s) => s.at));
// Short, plan-space segments shared by the DEM, vegetation and clearance queries.
const grid = new Map();
const key = (i, j) => i + j * 8192;
const tile = 24;
for (const { path, zone } of sections) {
  let a = path[0];
  for (let i = 1; i < path.length; i++) {
    const b = path[i];
    if (b.s - a.s < 4.8 && i < path.length - 1) continue;
    const dx = b.x - a.x,
      dz = b.z - a.z;
    const e = { a, b, dx, dz, zone, len: Math.hypot(dx, dz) };
    for (let u = Math.floor((a.x - 56) / tile); u <= Math.floor((a.x + 56) / tile); u++) {
      for (let v = Math.floor((a.z - 56) / tile); v <= Math.floor((a.z + 56) / tile); v++) {
        const id = key(u, v);
        if (!grid.has(id)) grid.set(id, []);
        grid.get(id).push(e);
      }
    }
    a = b;
  }
}
export function nearby(x, z, zone = null) {
  const segments = grid.get(key(Math.floor(x / tile), Math.floor(z / tile)));
  if (!segments) return null;
  let best = 49 * 49,
    selected,
    u;
  for (const edge of segments) {
    if (zone && edge.zone !== zone) continue;
    const { a, dx, dz, len } = edge;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (len * len)));
    const d = (x - a.x - dx * t) ** 2 + (z - a.z - dz * t) ** 2;
    if (d >= best) continue;
    best = d;
    selected = edge;
    u = t;
  }
  if (!selected) return null;
  const { a, b, dx, dz, len } = selected;
  const mix = (k) => a[k] + u * (b[k] - a[k]);
  return {
    d: Math.sqrt(best),
    lateral: ((z - a.z) * dx - (x - a.x) * dz) / len,
    y: mix('grade'),
    w: mix('w'),
    s: mix('s'),
    zone: a.zone,
  };
}

function route(name, parts) {
  const walk = [],
    labels = [];
  let length = 0;
  for (const section of parts) {
    for (const point of section.path) {
      const p = place(point),
        q = walk.at(-1);
      const d = q ? hypot(...q.map((x, i) => p[i] - x)) : 0;
      if (walk.length && d < 0.0001) continue;
      length += d;
      if (point.label) labels.push([point.label, length]);
      walk.push(p);
    }
  }
  const stops = labels.map(([label, d]) => [label, d / length]);
  return { name, walk, stops, length, start: labels[0][0], end: labels.at(-1)[0] };
}

// The approach inside the palace court follows the actual stair risers.
// Keep the two narrow approaches independent of the surrounding mountain DEM.
export const court = sample(
  [
    [-1112, 33, -1153.0, 'westGate', '西侧石栏'],
    [-1105, 33, -1153.0],
    [-1099.45, 33, -1150.5, 'gatepost', '宫前石龛'],
    [-1099.3, 33, -1148.4],
    [-1099.3, 33, -1147.73],
    [-1099.3, 34.18, -1144.85],
    [-1099.3, 34.18, -1144.48],
    [-1098, 34.18, -1144.35, 'incense', '殿前香炉'],
    [-1096.7, 34.18, -1144.48],
    [-1096.7, 34.18, -1144.85],
    [-1096.7, 33, -1147.73],
    [-1096.7, 33, -1148.4],
    [-1096.55, 33, -1150.5, 'stoneSteps', '宫前石阶'],
    [-1091, 33, -1153.0],
    [-1084, 33, -1153.0, 'eastGate', '东侧石栏'],
  ],
  'court',
  1.6,
);
export const trails = [
  route('全程 · 金沙至玉京峰', [garden, south, west, summit]),
  route('南清园 · 巨蟒与女神', [garden]),
  route('玉台 · 一线天与梯云岭', [south]),
  route('西海岸 · 悬崖栈道', [west]),
  route('东线 · 阳光海岸与禹皇顶', [east]),
  route('登顶 · 三清宫至玉京峰', [summit]),
  route('两岸 · 浏霞台至巨蟒西望台', [
    west,
    { path: summit.path.slice(0, 1 + summit.path.findIndex((p) => p.x === -1068)) },
    east,
  ]),
  route('三清宫 · 殿前石阶', [court]),
];

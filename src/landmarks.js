import * as T from 'three';
import { workshop } from './geometry.js';
import { finishes } from './finishes.js';
import { walkwayHeight } from './height.js';
import { vegetation } from './flora.js';
import { sculpt } from './granite.js';
import { architecture } from './architecture.js';
import { trails, positions, place, west, garden, south, summit, east } from './plan.js';
const eye = (id, y = 1.73, offset = 0) => place(positions[id], offset, y);
const along = (section, id, n, y = 1.73, offset = 0) =>
  place(section.path[section.stops[id] + n], offset, y);
const shots = [
  [
    'python',
    '巨蟒出山',
    '从西侧云谷望向巨蟒，石柱在颈部骤然收细，向上又斜探出一块圆钝的岩顶。',
    [-118, -46, -24],
    [0, -78, 21],
    1,
  ],
  [
    'goddess',
    '东方女神',
    '披肩状的斜裂纹和低垂的岩冠，在山坡上组成侧坐的人像。',
    [157, -42, -9],
    [248, -60, -70],
    1,
  ],
  [
    'garden',
    '南清园',
    '从巨蟒北侧回望，玉台山脊和松林分隔开一座座直立的花岗岩峰墙。',
    [-114, 108, -320],
    [4, -37, 32],
    1,
  ],
  [
    'jinsha',
    '金沙上站',
    '从东侧山腰的廊亭走出，沿石阶穿林，进入南清园。',
    along(garden, 'jinsha', 28, 2.2),
    eye('jinsha', 2.7),
    1,
    true,
  ],
  [
    'rock',
    '蟒峰近望',
    '岩颈下的裂片逐层叠靠，几株松树从石脊上方探出。',
    eye('python', 1.92),
    [0, -86, 0],
    1,
    true,
  ],
  [
    'pines',
    '听松台',
    '自巨蟒背后的山径南转，仰望陡立的石壁和崖松。',
    eye('bough'),
    [-40, 2, 92],
    1,
    true,
  ],
  [
    'spring',
    '杜鹃谷',
    '从松荫下走过，灌丛里的粉红花簇随山势一路上行。',
    along(garden, 'valley', -24),
    along(garden, 'valley', 7, 1.8),
    1,
    true,
  ],
  [
    'jade',
    '玉台',
    '沿山脊抵达玉台，晨光从东边群峰之间穿过。',
    along(garden, 'jade', -29),
    eye('jade', 2.6),
    1,
    true,
  ],
  [
    'pair',
    '玉女开怀',
    '越过山脊，两座花岗岩石丘从谷底的林冠中并排升起。',
    [-19, 53, 436],
    [-4, 29, 340],
    2,
  ],
  [
    'slot',
    '一线天',
    '顺石阶下到两壁之间，仰头能看见一道狭长的天光。',
    eye('crack', 1.85),
    [-237, -52, 461],
    2,
    true,
  ],
  [
    'descent',
    '石峡长阶',
    '从下口回望，石梯陡峭，崖壁沿节理剥落成片。',
    along(south, 'crack', 82),
    along(south, 'crack', -33, 2),
    2,
    true,
  ],
  [
    'steps',
    '梯云岭',
    '穿出石峡，林间小路重新舒展开，向浏霞台攀升。',
    eye('clouds'),
    along(south, 'clouds', 29, 2.35),
    2,
    true,
  ],
  ['sunset', '浏霞台', '隔着西南山脊远望霞光下的山谷。', [-736, 54, 390], [-1300, -70, 579], 3],
  [
    'west',
    '西海岸栈道',
    '长廊贴着山腰转折，西下的斜阳会把栈道的影子印到岩壁上。',
    [-972, 34, 215],
    [-932, 10, 166],
    3,
  ],
  [
    'rail',
    '临崖长廊',
    '从仿树枝的栏杆旁望向前路，转弯处便是松枝掩映的悬崖。',
    eye('cliff', 1.81, -0.3),
    along(west, 'cliff', 22, 1.55),
    3,
    true,
  ],
  [
    'guanyin',
    '观音送子',
    '隔谷望峰，小石柱从主岩的肩部探出，恰似抱在怀里的孩子。',
    [-1144, 100, -289],
    [-1345, 12, -299],
    3,
  ],
  [
    'hollow',
    '飞仙谷',
    '沿谷口看向两侧山崖，云层进入山坳，在树梢之间散开。',
    [-1255, 59, -515],
    [-1583, -61, -470],
    3,
  ],
  [
    'pavilion',
    '云海台',
    '在进入北段松林之前，先到山腰的木亭下歇脚。',
    along(west, 'view', -27),
    eye('view', 2.6),
    3,
    true,
  ],
  [
    'palace',
    '三清宫',
    '石墙围护的山间宫观坐落于北部鞍地，殿前的石灯和香炉沿中轴排列。',
    [-1091, 39, -1161],
    [-1098, 37.1, -1138],
    5,
  ],
  [
    'court',
    '殿前石阶',
    '走过石龛和香炉，仰看殿上门额。',
    [-1098, 34.72, -1151],
    [-1098, 37.07, -1141.8],
    7,
    true,
  ],
  [
    'cedar',
    '古松林',
    '沿北脊缓行，越过苍松根部隆起的石阶。',
    eye('grove'),
    along(summit, 'grove', 29, 2.45),
    5,
    true,
  ],
  [
    'ridge',
    '三峰列坐',
    '从东南侧回望玉京峰与两侧石峰，三道山脊在云海上方汇合。',
    [-251, 434, 365],
    [-615, 224, -60],
    5,
  ],
  [
    'yujing',
    '玉京峰',
    '走到石碑前，回望从南清园一路走来的层层岩峰。此处为虚拟登顶体验。',
    along(summit, 'peak', -13),
    eye('peak', 1.38),
    5,
    true,
  ],
  [
    'coast',
    '阳光海岸',
    '沿玉京峰北麓绕行，透过林梢看远方的晨光。',
    [-748, 140, -604],
    [-578, 44, -1037],
    4,
  ],
  [
    'royal',
    '禹皇顶',
    '穿行于岩脊和崖壁之间，向东下到巨蟒西侧的观景台。',
    along(east, 'royal', -25),
    eye('royal', 2.5),
    4,
    true,
  ],
  [
    'dawn',
    '云谷望蟒',
    '隔谷看日出，岩壁在斜光中依次显现。',
    eye('end', 2.2),
    [0, -70, 17],
    4,
    true,
  ],
];
export const views = shots.map(([id, name, desc, eye, target, route = 0, fixed = false]) => ({
  id,
  name,
  desc,
  eye,
  target,
  route,
  fixed,
}));
export function buildLandmarks({ scene, height }) {
  const g = workshop(scene),
    m = finishes(),
    obstacles = [];
  const lights = new T.MeshStandardMaterial({
    name: '廊灯',
    emissive: 0xffb657,
    emissiveIntensity: 0.74,
    color: 0xf4b04d,
  });
  const plants = vegetation(scene, height, g, m, obstacles);
  sculpt(g, m, plants, obstacles, height);
  architecture(g, m, lights);
  plants.understory();
  return {
    views,
    trails,
    obstacles,
    walk: trails[0].walk,
    walkwayHeight,
    update(t, camera, options) {
      lights.emissiveIntensity = options?.mode === 'night' ? 3.5 + 0.15 * Math.sin(t * 3) : 0.74;
    },
  };
}

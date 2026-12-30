# 三清山 · 上饶 ｜ Mount Sanqing

**[在线游览 · Live tour ↗](https://ironadd.github.io/sanqingshan-3d/)**　·　[模型下载 · Blender + GLB](https://github.com/ironadd/sanqingshan-3d/releases/latest/download/sanqingshan-3d-models.zip)　·　[山河入境 · Explore China in 3D](https://ironadd.github.io/)

从云谷看巨蟒出山，穿过一线天，沿西海岸栈道绕行峰林。<br>
[Look down the narrow staircase](https://ironadd.github.io/sanqingshan-3d/#slot) between two rock walls at Yixiantian. Switch to the western valley to see the Giant Python rising above the forest.

[![从云谷西侧望巨蟒出山与南清园峰林](docs/preview.jpg)](https://ironadd.github.io/sanqingshan-3d/)

[版本记录](https://github.com/ironadd/sanqingshan-3d/releases)

第一眼从西侧的云谷看向巨蟒出山。切到 [东方女神](https://ironadd.github.io/sanqingshan-3d/#goddess) 看斜垂的岩冠，或从 [一线天](https://ironadd.github.io/sanqingshan-3d/#slot) 俯看夹壁间的台阶。晴昼、日出、晚霞和月夜各有不同的光向，可以调节云量和积雪。全站共 26 个机位，浏览时由程序在本地生成场景，无需加载模型包。

## 怎么走

点击「巡游」会自动依次取景。「徒步」可在 8 条游线间切换。拖动高程图、点选沿途站点或在路线图中定位，复制浏览器地址能保留机位和步道进度。「登顶」直接从三清宫开始虚拟登顶。

| 游线 | 模型内里程 | 途经景点 |
| --- | ---: | --- |
| 全程 | 6.87 km | 金沙上站、南清园、西海岸、三清宫、玉京峰 |
| 南清园 | 2.19 km | 巨蟒观景台、听松台、东方女神、杜鹃谷、玉台 |
| 玉台至浏霞台 | 1.12 km | 玉女开怀、一线天、梯云岭 |
| 西海岸 | 1.98 km | 悬崖栈道、观音送子、飞仙谷、云海台 |
| 东线 | 1.90 km | 三清宫东、母子石、阳光海岸、乾坤台、禹皇顶 |
| 登顶 | 1.59 km | 三清福地、古松林、三峰鞍部、玉京峰 |
| 两岸连游 | 3.91 km | 西海岸、三清宫、阳光海岸、巨蟒西望台 |
| 宫前院落 | 42 m | 三清宫石龛、殿前香炉、宫前石阶 |

- 桌面可拖动环顾、用滚轮缩放。按 ← 或 → 换机位，H 收起界面，Esc 退出徒步。行走时 W / S 前后移动，A / D 在路面内横移，Shift 加速。
- 手机可单指环顾、双指缩放，行走时按住屏幕箭头，或开启自动前行。低功耗设备可关闭高清画质和云层动画。
- 环境声默认关闭。步行时通过扬声器按钮启用程序合成的风声、脚步与山涧声。

**使用范围**　这是一条为三维游览编排的虚拟线路。高程、坡度、游线位置与里程均指模型。玉京峰登顶段是想象体验，不能据此判断现场开放情况或规划实地行程。平台、宫观、栏杆、峰体轮廓及栈道均经过艺术化处理。作品仅供游览与创作，不能用于测绘、导航、工程或边界认定。

## 建模方法

- 以北纬 28.9088°、东经 118.0647° 的巨蟒出山一带为局部原点，东向为 +X、南向为 +Z，上方为 +Y，单位米。Y = 0 对应海拔 1500 米。Copernicus GLO-30 地表高程按 24 米间距重采样，覆盖 36.864 × 36.864 千米，量化步长 0.25 米。重采样与量化不代表实测精度。
- 巨蟒的收颈、探首与侧翼裂片，以及女神的斜冠和肩部由不规则截面构成。程序按节理和风化剥落改变表面，再把古松与灌丛锚在岩面。原始栅格无法分辨独立细柱、窄谷与悬挑，局部调坡、山脊、道路与峰形均由代码补建。地标高度参照相对高差，绝对海拔会与公开资料有偏差。
- WebGL 2 版本使用分级网格、局部阴影、体积云和实例化植被。导出的 GLB 采用中心约 6.14 千米见方的近景地形，保留静态建筑、实体树冠、栏杆、步道和相机。Blender 场景另补远山、天空、日光和云海并打包贴图。静态版本没有浏览器中的实时天气、交互和音效。

## 运行与检查

建议使用 Node.js 20 或更新版本。项目已内置高程和自制纹理。

```sh
npm ci
npm run dev
npm test
npm run build
npm run export
```

构建会先执行测试，然后把相对路径的站点写入 `dist/`。测试检查数据、视点、路标顺序和飞行净空，沿主线、东线与宫前院落对实际场景三角面做碰撞测试，每 0.28 米检查 5 个横向位置，并在路中与左右两列检查落脚面。

`npm run export` 生成 `exports/sanqingshan-3d.glb`，也可传入输出文件名。题字由系统字体绘制，建议安装支持中文的楷体或思源宋体。若已安装 Blender 5.3，可在项目根目录执行下列命令生成 `.blend` 和 `.jpg`。传入 `--preview-only` 可仅渲染预览。

```sh
blender -b --factory-startup -P tools/blender_scene.py -- --samples 32 --width 1600
```

如需重建数据，先安装 Python 3、NumPy、SciPy 和 Pillow。`terrain.py` 使用公开 Copernicus GLO-30 瓦片，可传入瓦片缓存目录。`shade.py` 读取已生成的高程并计算三个光向的地平线遮蔽，`stone.py` 生成可平铺的岩石纹理。

```sh
python tools/terrain.py
python tools/shade.py
python tools/stone.py
```

## 实景对照与资料

- [联合国教科文组织世界遗产中心](https://whc.unesco.org/en/list/1292/)与[中国文化研究院](https://chiculture.org.hk/tc/china-five-thousand-years/3843)用于核对花岗岩峰林、植被和女神峰形态。[国际在线报道](https://city.cri.cn/chinanews/20170823/e766a019-e19d-54a6-648c-bb8b7789a617.html)给出的巨蟒整体高度为 128.6 米。
- 三清宫的前殿后阁与门面形制参考[中国文化研究院关于三清山道教建筑的介绍](https://www.chiculture.org.hk/sc/china-five-thousand-years/3845)和[三清宫景区资料](https://www.sqs373.com/article/8308.html)。
- 沿线区域和景点组合参考[生态中国网三清山游览资料](https://www.eco.gov.cn/news_info/49800.html)。位置对照参考 Mapcarta 的[巨蟒出山](https://mapcarta.com/N6163898615)、[东方女神观景点](https://mapcarta.com/zh/N4769140425)、[玉京峰](https://mapcarta.com/N3671114805)与[三清宫营地](https://mapcarta.com/zh/N4920774589)。
- 实景照片仅用来对照轮廓、光线与植被。可在 Wikimedia Commons 查看[东海岸栈道观巨蟒](https://commons.wikimedia.org/wiki/File:Sanqing_Shan_2013.06.15_15-04-45.jpg)、[日出与峰墙](https://commons.wikimedia.org/wiki/File:Sanqingshan_sunrise_python.jpg)、[司春女神](https://commons.wikimedia.org/wiki/File:Sanqingshan1518.jpg)、[石龛与雕刻](https://commons.wikimedia.org/wiki/File:Sanqing_Shan_2013.06.15_13-11-58.jpg)、[花岗岩题刻](https://commons.wikimedia.org/wiki/File:Sanqing_Shan_2013.06.15_13-11-02.jpg)和[山腰栈道](https://commons.wikimedia.org/wiki/File:A_long_plank_road_along_the_face_of_Sanqing_Mountain_cliffs.jpg)。项目未嵌入这些图片或用其制成纹理。

## 许可

项目由 AI 辅助编程与建模。原创程序、自制贴图和原创几何使用 [MIT](LICENSE)。[Three.js](public/THREE-LICENSE.txt) 保留其原许可。高程数据及其衍生成果单独遵循 [Copernicus 数据许可、署名和免责说明](public/DATA.txt)，再分发场景和模型时须一并保留。

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

## 下一站 · Where to next?

<table>
<tr>
<td align="center" width="33%"><a href="https://ironadd.github.io/huangshan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/huangshan.webp" alt="黄山 · Huangshan"><br><strong>黄山</strong><br><sub>Huangshan</sub></a><br><a href="https://github.com/ironadd/huangshan-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/fanjingshan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/fanjingshan.webp" alt="梵净山 · Mount Fanjing"><br><strong>梵净山</strong><br><sub>Mount Fanjing</sub></a><br><a href="https://github.com/ironadd/fanjingshan-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/yandangshan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/yandangshan.webp" alt="雁荡山 · Yandang Mountains"><br><strong>雁荡山</strong><br><sub>Yandang Mountains</sub></a><br><a href="https://github.com/ironadd/yandangshan-3d">源码 · Code</a></td>
</tr>
</table>

**[山河入境 · 数字中国 3D 山河](https://ironadd.github.io/)**　·　[查找游线 · Find a route](https://ironadd.github.io/#routes)　·　[系列索引 · All 35 projects](https://github.com/ironadd/ironadd.github.io)

---

**[访问统计说明 · Privacy](https://ironadd.github.io/privacy.html)**　官方演示页只按日期和项目汇总浏览次数，不设置统计 Cookie。自行部署的副本不会上报。

The official demo counts page views by day and project. No analytics cookies. Self-hosted copies do not report.

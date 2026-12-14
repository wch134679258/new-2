// ============================================================
//  七个室内场景的布置表
// ------------------------------------------------------------
//  坐标都在房间内部（0..w / 0..d），z 是高度。
//  walls 画在墙上，props 摆在地上（按 x+y 自动排序）。
// ============================================================

export const SCENES = {
  /* ---------------- 家 ---------------- */
  // 八个格子 → 六个能认出来的区：玄关 / 客厅 / 餐厨 / 卧室 / 卫浴 / 后院
  // 只砌两道隔墙（x=4.7 竖墙、y=4.55 横墙），竖墙上开两个门洞，
  // 走廊既通卧室也通卫浴，卫浴不从床上穿过去
  home: {
    title: '小屋',
    sub: '玄关 · 客厅 · 餐厨 · 卧室 · 卫浴 · 后院',
    room: { w: 8.4, d: 7.2, h: 66, floor: '#f2ddca', wallL: '#f7e6ec', wallR: '#fdf1e8' },
    walls: [
      { type: 'windowWall', face: 'left', u0: 0.6, u1: 2.6, z0: 24, z1: 56 },
      { type: 'curtain', face: 'left', u0: 0.55, u1: 2.65, z0: 24, z1: 56 },
      { type: 'poster', face: 'left', u0: 2.78, u1: 3.5, z0: 30, z1: 42, c: '#f2a8bd', c2: '#a8c6d9' },
      { type: 'clock', face: 'right', u0: 3.92, z: 50 },
      { type: 'wallShelf', face: 'right', u0: 7.1, u1: 8.0, z: 44 }
    ],
    dividers: [
      {
        axis: 'x', at: 4.7, from: 0.3, to: 7.0, h: 46,
        face: '#e6c9d5', cap: '#cca5b6', edge: 'rgba(150, 110, 130, .3)',
        doors: [
          { at: 1.62, w: 0.95, z: 36 },   // 走廊 → 卧室
          { at: 6.0, w: 0.9, z: 36 }      // 走廊 → 卫浴
        ]
      },
      {
        axis: 'y', at: 4.55, from: 4.7, to: 8.4, h: 46,
        face: '#dfd3e0', cap: '#c4b3c8', edge: 'rgba(140, 116, 150, .3)'
      }
    ],
    props: [
      /* 玄关：地垫 + 鞋柜 + 拖鞋 + 伞架（挂钩板挂在左墙） */
      { type: 'rug', x: 0.52, y: 6.34, w: 1.2, d: 0.7, c: '#e8d3c0', c2: '#f4e6d8', dz: -3 },
      { type: 'shoeCabinet', x: 0.06, y: 6.3, w: 0.42, d: 0.8, h: 24 },
      { type: 'slippers', x: 0.85, y: 6.64, z: 0.7 },
      { type: 'umbrellaStand', x: 2.02, y: 6.66 },
      { type: 'coatHooks', face: 'left', x: 0.05, y: 6.28, w: 0.74, z: 42 },
      /* 客厅：电视靠后墙，沙发面朝它，茶几在前 */
      { type: 'tvWall', x: 1.2, y: 0.06, w: 2.45 },
      { type: 'rug', x: 1.1, y: 1.5, w: 2.95, d: 2.55, c: '#f7dfe6', c2: '#fdedf1', dz: -3 },
      { type: 'sofa', x: 1.25, y: 1.85, w: 2.3, d: 0.85 },
      { type: 'table', x: 1.72, y: 2.92, w: 1.3, d: 0.7, h: 12, top: '#d9b18e' },
      { type: 'deskBooks', x: 1.85, y: 3.02, z: 13 },
      { type: 'cup', x: 2.72, y: 3.12, z: 13 },
      { type: 'cushion', x: 1.34, y: 3.48 },
      { type: 'floorLamp', x: 0.32, y: 0.45 },
      { type: 'plant', x: 4.2, y: 0.42, size: 0.82 },
      { type: 'stackBooks', x: 0.55, y: 3.05, n: 4 },
      { type: 'cat', x: 3.45, y: 3.85 },
      /* 走廊：隔墙前一段餐边柜，别让中间空成一块地板 */
      { type: 'counter', x: 4.06, y: 2.95, w: 0.56, d: 1.5, l: '#e2cbb2', r: '#cdb295', t: '#f4e2cb' },
      { type: 'vaseBranch', x: 4.12, y: 3.35, z: 22 },
      { type: 'dishStack', x: 4.14, y: 4.02, z: 22 },
      /* 餐厨：冰箱 + 一溜橱柜（水槽、灶台嵌在台面里）+ 抽油烟机 + 吊柜 + 小餐桌 */
      { type: 'homeFridge', x: 0.06, y: 3.7, w: 0.72, d: 0.68 },
      { type: 'riceCooker', x: 0.14, y: 3.78, z: 38 },
      { type: 'kitchenCounter', x: 0.06, y: 4.45, w: 0.62, d: 1.55, h: 20 },
      { type: 'sink', x: 0.07, y: 4.6, w: 0.6, d: 0.5, z: 20, base: false },
      { type: 'stove', x: 0.07, y: 5.42, w: 0.6, d: 0.54, z: 20 },
      { type: 'rangeHood', x: 0.04, y: 5.38, w: 0.62, d: 0.58, z: 36 },
      { type: 'upperCabinet', x: 0.05, y: 4.5, w: 0.32, d: 0.8, z: 40, h: 13 },
      { type: 'table', x: 1.95, y: 4.5, w: 1.18, d: 0.72, h: 13, top: '#dcb691' },
      { type: 'chair', x: 2.05, y: 5.3 },
      { type: 'chair', x: 2.18, y: 3.82 },
      { type: 'dishStack', x: 2.35, y: 4.66, z: 13.4 },
      { type: 'cup', x: 2.86, y: 4.74, z: 13.4 },
      { type: 'trashBin', x: 3.62, y: 4.16 },
      /* 卧室：床靠后墙，飘窗在左侧，衣柜贴着隔墙，书桌在窗前 */
      { type: 'bayWindow', x: 4.9, y: 0.06, w: 1.25, d: 0.68 },
      { type: 'bed', x: 6.3, y: 0.12, w: 1.95, d: 2.45 },
      { type: 'nightstand', x: 5.9, y: 0.86, w: 0.42, d: 0.4, h: 14 },
      { type: 'deskLamp', x: 5.96, y: 0.9, z: 14 },
      { type: 'foldedClothes', x: 7.05, y: 1.98, z: 17.8 },
      { type: 'wardrobe', x: 4.8, y: 2.25, w: 0.58, d: 1.55, h: 48 },
      { type: 'desk', x: 7.1, y: 3.0, w: 1.25, d: 0.62 },
      { type: 'chair', x: 6.5, y: 3.12 },
      /* 卫浴：洗手台 + 马桶 + 洗衣机贴着横墙，淋浴在最里角 */
      { type: 'vanity', x: 5.05, y: 4.62, w: 1.0, d: 0.52 },
      { type: 'toilet', x: 6.28, y: 4.6, w: 0.6, d: 0.74 },
      { type: 'washer', x: 7.02, y: 4.6, w: 0.68, d: 0.66 },
      { type: 'shower', x: 7.36, y: 5.72, w: 0.98, d: 1.38 }
    ],
    // 前景：贴着镜头的花枝，压住左下角，画面才有纵深
    foreground: [
      { type: 'plant', x: 4.46, y: 7.02, size: 0.96 }
    ],
    // 地面：厨房 / 卫浴 / 玄关铺砖，别的地方还是木地板；院子在最前面
    extras: [
      { kind: 'ground', x: 0.04, y: 3.62, w: 1.9, d: 2.45, fill: '#eef1ea', tile: true, tileStroke: 'rgba(150, 172, 160, .28)' },
      { kind: 'ground', x: 4.72, y: 4.57, w: 3.66, d: 2.6, fill: '#e6eef0', tile: true, tileStroke: 'rgba(140, 168, 178, .26)' },
      { kind: 'ground', x: 0.04, y: 6.26, w: 1.9, d: 0.9, fill: '#f0e6d8', tile: true, tileStroke: 'rgba(160, 140, 120, .28)' },
      { kind: 'ground', x: 0, y: 7.2, w: 4.9, d: 2.2, fill: '#d7e4c8' },
      // 后院三小片：晾晒 / 绿化 / 休息
      { type: 'laundry', x: 0.35, y: 7.46, w: 1.2 },
      { type: 'flowerBed', x: 1.74, y: 7.46, w: 1.48, d: 0.55 },
      { type: 'potted', x: 1.6, y: 8.32 },
      { type: 'swing', x: 3.3, y: 7.96 },
      { type: 'stoneStool', x: 2.62, y: 8.5 },
      { type: 'fence', x: 0.08, y: 9.24, w: 4.72 }
    ],
    labels: [
      { t: '玄关', x: 1.72, y: 6.94, z: -10 },
      { t: '客厅', x: 2.4, y: 1.45, z: 46 },
      { t: '餐厨', x: 2.6, y: 5.05, z: 42 },
      { t: '卧室', x: 6.6, y: 2.05, z: 46 },
      { t: '卫浴', x: 5.78, y: 6.2, z: 42 },
      { t: '后院', x: 3.66, y: 8.62, z: 26 }
    ]
  },

  /* ---------------- 书店 ---------------- */
  home_book: {
    title: '书店',
    sub: '橱窗 · 主厅 · 阁楼',
    room: { w: 7.4, d: 6.4, h: 72, floor: '#eddcc6', wallL: '#f3e3d4', wallR: '#f8ece0' },
    // dividers-batch：阁楼用一道矮隔墙隔开，门洞朝主厅
    dividers: [
      { axis: 'x', at: 5.3, from: 0.4, to: 5.9, h: 44, face: '#e8d2bf', cap: '#cfb29b', door: { at: 1.55, w: 0.95, z: 36 } }
    ],
    foreground: [{ type: 'plant', x: 2.4, y: 5.95, size: 1.0 }],
    walls: [
      { type: 'windowWall', face: 'left', u0: 0.6, u1: 3.0, z0: 10, z1: 46 },
      { type: 'poster', face: 'right', u0: 0.8, u1: 2.2, z0: 34, z1: 54, c: '#d4708c', c2: '#7f9fc9' },
      { type: 'clock', face: 'right', u0: 4.3, z: 52 },
      { type: 'wallShelf', face: 'left', u0: 3.9, u1: 5.1, z: 46 }
    ],
    props: [
      // 橱窗里的展示台
      { type: 'table', x: 0.4, y: 1.0, w: 2.2, d: 0.6, h: 14, top: '#e8d3b8' },
      { type: 'shelf', x: 0.5, y: 1.9, w: 2.1, d: 0.45, h: 30, rows: 2, c: '#d9b48c' },
      // 主厅书架
      { type: 'shelf', x: 2.8, y: 0.4, w: 2.2, d: 0.55, h: 52, rows: 4 },
      { type: 'shelf', x: 2.8, y: 2.1, w: 2.2, d: 0.55, h: 52, rows: 4 },
      { type: 'shelf', x: 2.8, y: 3.4, w: 1.8, d: 0.55, h: 42, rows: 3 },
      // 阅读角
      { type: 'rug', x: 0.4, y: 3.6, w: 2.6, d: 2.0, c: '#e9dcc9', c2: '#f6ecdd' },
      { type: 'table', x: 1.0, y: 4.0, w: 1.2, d: 0.8, h: 12 },
      { type: 'chair', x: 0.4, y: 4.2 },
      { type: 'chair', x: 2.3, y: 4.2 },
      { type: 'lamp', x: 0.5, y: 5.8 },
      { type: 'plant', x: 6.6, y: 5.4, size: 0.9 },
      { type: 'shelf', x: 6.3, y: 2.4, w: 0.9, d: 0.5, h: 34, rows: 2, c: '#b08a6a' },
      // 阁楼：靠窗的懒人坐垫 + 一小摞书
      { type: 'floorCushion', x: 5.6, y: 4.05, c: '#e2c4d2' },
      { type: 'floorCushion', x: 6.55, y: 4.35, c: '#cfdcea' },
      { type: 'table', x: 5.85, y: 4.85, w: 0.8, d: 0.5, h: 9, top: '#e0c8a8' },
      { type: 'deskBooks', x: 5.95, y: 4.95, z: 10 },
      { type: 'stackBooks', x: 1.05, y: 4.55, n: 5 },
      { type: 'stackBooks', x: 5.35, y: 5.35, n: 3 },
      { type: 'potted', x: 2.05, y: 3.95, c: '#f2a8bd' },
      { type: 'cat', x: 6.35, y: 3.35 }
    ],
    labels: [
      { t: '橱窗', x: 1.4, y: 1.6, z: 40 },
      { t: '主厅', x: 3.9, y: 2.8, z: 52 },
      { t: '阁楼', x: 6.4, y: 2.0, z: 46 },
      { t: '阅读角', x: 1.5, y: 5.25, z: 34 }
    ]
  },

  /* ---------------- 便利店 ---------------- */
  store: {
    title: '便利店',
    sub: '进门 · 主区域 · 收银台',
    room: { w: 7.2, d: 6.2, h: 64, floor: '#eef1e6', wallL: '#e8f0e4', wallR: '#f4f8ee' },
    dividers: [
      { axis: 'x', at: 2.35, from: 0.35, to: 3.6, h: 40, face: '#dfe9db', cap: '#c6d4c1', door: { at: 2.1, w: 1.0, z: 34 } }
    ],
    foreground: [{ type: 'plant', x: 1.35, y: 5.6, size: 0.95 }],
    walls: [
      { type: 'windowWall', face: 'left', u0: 0.8, u1: 3.2, z0: 12, z1: 48 },
      { type: 'poster', face: 'right', u0: 0.6, u1: 1.8, z0: 34, z1: 52, c: '#e0576f', c2: '#7fa8a0' },
      { type: 'clock', face: 'left', u0: 3.9, z: 46 },
      { type: 'wallShelf', face: 'right', u0: 3.2, u1: 4.4, z: 40 }
    ],
    props: [
      // 进门地垫
      { type: 'rug', x: 0.5, y: 4.6, w: 1.5, d: 1.1, c: '#dfe6da', c2: '#eef3ea' },
      // 主区域货架
      { type: 'shelf', x: 2.6, y: 0.5, w: 3.4, d: 0.5, h: 42, rows: 4 },
      { type: 'shelf', x: 2.6, y: 2.1, w: 3.4, d: 0.5, h: 42, rows: 4 },
      { type: 'fridge', x: 2.6, y: 3.6, w: 1.4, d: 0.6 },
      { type: 'fridge', x: 4.2, y: 3.6, w: 1.4, d: 0.6 },
      // 收银台
      { type: 'counter', x: 0.5, y: 1.2, w: 1.6, d: 0.55 },
      { type: 'register', x: 0.85, y: 1.3 },
      { type: 'counter', x: 0.5, y: 2.15, w: 1.1, d: 0.5, l: '#dce4da', r: '#c6cfc4', t: '#eef4ea' },
      { type: 'cup', x: 1.75, y: 1.45, z: 13 },
      { type: 'boxes', x: 0.45, y: 5.15 },
      { type: 'trashBin', x: 2.05, y: 4.65 },
      { type: 'potted', x: 6.7, y: 0.55 },
      { type: 'plant', x: 6.5, y: 5.4, size: 0.8 }
    ],
    labels: [
      { t: '进门', x: 1.2, y: 5.1, z: 32 },
      { t: '收银台', x: 1.5, y: 2.1, z: 40 },
      { t: '货架', x: 4.3, y: 2.4, z: 44 }
    ]
  },

  /* ---------------- 学校 ---------------- */
  school: {
    title: '樱花学校',
    sub: '教室 · 武道室 · 图书室 · 中庭连廊',
    room: { w: 8.6, d: 7.0, h: 74, floor: '#e9d9c4', wallL: '#eef0e6', wallR: '#f6f4ea' },
    dividers: [
      { axis: 'x', at: 4.35, from: 0.35, to: 5.6, h: 46, face: '#e7ece0', cap: '#ccd4c4', door: { at: 3.9, w: 1.0, z: 38 } }
    ],
    foreground: [{ type: 'plant', x: 3.3, y: 6.5, size: 1.05 }],
    walls: [
      { type: 'windowWall', face: 'left', u0: 0.8, u1: 3.6, z0: 26, z1: 60 },
      { type: 'blackboard', u0: 0.7, u1: 3.1, z0: 26, z1: 58 },
      { type: 'clock', face: 'left', u0: 5.0, z: 56 },
      { type: 'curtain', face: 'left', u0: 0.75, u1: 3.65, z0: 26, z1: 60, c: 'rgba(246, 248, 240, .92)' }
    ],
    props: [
      // 教室
      { type: 'podium', x: 0.7, y: 3.1 },
      { type: 'schoolDesk', x: 0.8, y: 3.9 },
      { type: 'schoolDesk', x: 2.1, y: 3.9 },
      { type: 'schoolDesk', x: 3.4, y: 3.9 },
      { type: 'schoolDesk', x: 0.8, y: 5.4 },
      { type: 'schoolDesk', x: 2.1, y: 5.4 },
      { type: 'schoolDesk', x: 3.4, y: 5.4 },
      // 武道室（塌塌米 + 假人 + 器具架）
      { type: 'matRow', x: 4.9, y: 4.0, w: 3.2, d: 2.6 },
      { type: 'dummy', x: 7.9, y: 4.8 },
      { type: 'gearRack', x: 5.0, y: 3.5, w: 1.8 },
      { type: 'lockers', x: 8.2, y: 0.5, w: 0.4, d: 2.6, h: 46 },
      // 中庭连廊：靠墙的一排小窗 + 盆栽
      { type: 'plant', x: 4.6, y: 3.05, size: 0.8 },
      { type: 'deskBooks', x: 0.82, y: 3.15, z: 17 },
      { type: 'stackBooks', x: 3.55, y: 6.15, n: 4 },
      { type: 'potted', x: 4.15, y: 4.95, c: '#f2a8bd' },
      { type: 'vaseBranch', x: 8.15, y: 4.55 },
      { type: 'trashBin', x: 0.55, y: 6.35 },
      // 图书室
      { type: 'shelf', x: 4.6, y: 0.35, w: 3.4, d: 0.45, h: 42, rows: 3 },
      { type: 'table', x: 4.7, y: 2.0, w: 2.4, d: 0.9, h: 14 },
      { type: 'chair', x: 4.9, y: 1.6 },
      { type: 'chair', x: 6.3, y: 1.6 }
    ],
    labels: [
      { t: '教室', x: 2.4, y: 4.6, z: 34 },
      { t: '图书室', x: 6.0, y: 1.4, z: 46 },
      { t: '武道室', x: 6.4, y: 5.0, z: 30 }
    ]
  },

  /* ---------------- 健身房 ---------------- */
  gym: {
    title: '花见健身房',
    sub: '力量区 · 有氧区 · 休息角',
    room: { w: 7.6, d: 6.2, h: 70, floor: '#e6dfe8', wallL: '#efe8f2', wallR: '#f7f2f8' },
    dividers: [
      { axis: 'x', at: 3.95, from: 0.35, to: 5.0, h: 42, face: '#e4dcec', cap: '#c9bfd6', door: { at: 3.6, w: 0.95, z: 36 } }
    ],
    foreground: [{ type: 'plant', x: 2.15, y: 5.75, size: 1.0 }],
    walls: [
      { type: 'windowWall', face: 'left', u0: 0.8, u1: 3.4, z0: 24, z1: 58 },
      { type: 'poster', face: 'right', u0: 0.7, u1: 2.4, z0: 36, z1: 56, c: '#7b6a9e', c2: '#c9b8de' },
      { type: 'clock', face: 'left', u0: 5.2, z: 52 },
      { type: 'wallShelf', face: 'right', u0: 4.9, u1: 6.1, z: 38 }
    ],
    props: [
      // 力量区
      { type: 'matRow', x: 0.5, y: 1.2, w: 2.6, d: 2.4, c: '#ded6e4' },
      { type: 'dumbbellRack', x: 0.5, y: 0.6, w: 1.8 },
      { type: 'gymBench', x: 1.0, y: 2.6, w: 1.5 },
      { type: 'barbell', x: 2.4, y: 3.4, w: 1.6 },
      // 有氧区
      { type: 'treadmill', x: 4.2, y: 0.8, w: 1.1, d: 2.2 },
      { type: 'treadmill', x: 5.8, y: 0.8, w: 1.1, d: 2.2 },
      // 沙袋挂在力量区一角
      { type: 'punchingBag', x: 3.2, y: 1.9 },
      // 休息角
      { type: 'waterStation', x: 4.25, y: 4.55 },
      { type: 'benchLong', x: 5.0, y: 4.75, w: 1.7 },
      { type: 'towelRack', x: 6.4, y: 4.7, w: 0.95 },
      { type: 'cup', x: 4.35, y: 4.35, z: 13 },
      { type: 'trashBin', x: 3.05, y: 5.55 },
      { type: 'potted', x: 7.15, y: 1.5 },
      { type: 'stackBooks', x: 5.15, y: 5.55, n: 2 },
      { type: 'plant', x: 6.9, y: 5.3, size: 0.85 }
    ],
    labels: [
      { t: '力量区', x: 1.6, y: 2.2, z: 34 },
      { t: '有氧区', x: 5.5, y: 1.9, z: 40 },
      { t: '休息角', x: 4.8, y: 5.2, z: 28 }
    ]
  },

  /* ---------------- 车站候车厅 ---------------- */
  station: {
    title: '樱花车站',
    sub: '候车厅 · 长椅 · 时刻表 · 售票机',
    room: { w: 7.8, d: 6.0, h: 62, floor: '#e9ded0', wallL: '#f2e8dc', wallR: '#f8f1e7' },
    dividers: [
      { axis: 'x', at: 4.1, from: 0.3, to: 3.4, h: 40, face: '#eee2d2', cap: '#d3c2ab', door: { at: 2.15, w: 1.05, z: 34 } }
    ],
    foreground: [{ type: 'plant', x: 2.4, y: 5.5, size: 1.05 }],
    walls: [
      { type: 'windowWall', face: 'left', u0: 0.8, u1: 3.6, z0: 20, z1: 50 },
      { type: 'poster', face: 'right', u0: 3.4, u1: 4.8, z0: 32, z1: 52, c: '#8f7794', c2: '#d9cbe0' },
      { type: 'poster', face: 'left', u0: 4.35, u1: 5.55, z0: 30, z1: 44, c: '#8fa3cf', c2: '#e2e8f6' },
      { type: 'clock', face: 'left', u0: 4.55, z: 50 },
      { type: 'curtain', face: 'left', u0: 0.75, u1: 3.65, z0: 20, z1: 50, c: 'rgba(248, 244, 236, .9)' },
      { type: 'scroll', face: 'right', u0: 1.1, z0: 28, z1: 50 }
    ],
    props: [
      { type: 'benchLong', x: 0.8, y: 2.0, w: 2.6, d: 0.6 },
      { type: 'benchLong', x: 0.8, y: 3.2, w: 2.6, d: 0.6 },
      { type: 'ticketMachine', x: 4.6, y: 0.8 },
      { type: 'ticketMachine', x: 5.7, y: 0.8 },
      { type: 'rug', x: 3.4, y: 3.4, w: 2.4, d: 1.6, c: '#ded2c4', c2: '#ece3d8' },
      { type: 'plant', x: 7.0, y: 5.2, size: 0.8 },
      { type: 'stackBooks', x: 1.05, y: 3.6, n: 3 },
      { type: 'cup', x: 2.65, y: 2.25, z: 11 },
      { type: 'trashBin', x: 3.65, y: 5.45 },
      { type: 'paperLantern', x: 3.5, y: 3.9, z: 56 }
    ],
    labels: [
      { t: '长椅', x: 2.0, y: 2.6, z: 34 },
      { t: '售票机', x: 5.2, y: 1.4, z: 44 },
      { t: '候车厅', x: 4.4, y: 4.2, z: 26 }
    ]
  },

  /* ---------------- 咖啡馆 ---------------- */
  // 后厨在隔墙后面，吧台横在前面；靠窗那头单独让出一块阅读位。
  // 木色台面 + 鼠尾草绿的墙和软装，和甜品屋的奶油白粉必须一眼分开。
  cafe: {
    title: '花见咖啡馆',
    sub: '后厨 · 吧台 · 座位区 · 靠窗阅读位',
    room: { w: 7.2, d: 6.2, h: 64, floor: '#e6d6c1', wallL: '#eef0e4', wallR: '#faf3e8', cut: '#bdb198', cutDark: '#a2a488' },
    dividers: [
      { axis: 'y', at: 1.9, from: 0.3, to: 4.35, h: 32, face: '#dfe3d0', cap: '#bcc4a6', edge: 'rgba(120, 132, 104, .34)', door: { at: 0.95, w: 0.9, z: 27 } }
    ],
    walls: [
      { type: 'windowWall', face: 'right', u0: 4.75, u1: 6.85, z0: 26, z1: 56 },
      { type: 'curtain', face: 'right', u0: 4.7, u1: 6.9, z0: 26, z1: 56, c: 'rgba(246, 249, 238, .92)' },
      { type: 'menuBoard', face: 'right', u0: 0.95, u1: 2.45, z0: 34, z1: 52 },
      { type: 'poster', face: 'left', u0: 4.55, u1: 5.75, z0: 32, z1: 48, c: '#e8b7c4', c2: '#b3c6a4' },
      { type: 'wallShelf', face: 'left', u0: 0.45, u1: 1.55, z: 40 },
      { type: 'clock', face: 'left', u0: 2.9, z: 52 }
    ],
    props: [
      // 后厨（隔墙后）：备餐台 + 水槽 + 立式冰箱，门洞在左侧，留出一条走道
      { type: 'counter', x: 1.6, y: 0.3, w: 1.55, d: 0.55, l: '#d7c3a8', r: '#c2ab90', t: '#efe0ca' },
      { type: 'sink', x: 3.25, y: 0.3, w: 1.05, d: 0.55 },
      { type: 'fridge', x: 3.3, y: 1.2, w: 1.0, d: 0.5 },
      { type: 'boxes', x: 0.32, y: 0.28 },
      { type: 'trashBin', x: 2.85, y: 0.95 },
      // 吧台：正对客人，机器、磨豆机、杯子都在台面上
      { type: 'counter', x: 1.55, y: 2.15, w: 2.5, d: 0.62, l: '#c9b493', r: '#b39d7d', t: '#efe2cd' },
      { type: 'coffeeMachine', x: 2.0, y: 2.29, z: 22 },
      { type: 'grinder', x: 2.95, y: 2.32, z: 22 },
      { type: 'cup', x: 3.55, y: 2.5, z: 22 },
      { type: 'displayCase', x: 4.25, y: 2.15, w: 1.25, d: 0.62, rows: 2, c: '#cfb08c' },
      // 靠窗阅读位：窗 + 一张小桌 + 落地灯
      { type: 'table', x: 5.0, y: 0.55, w: 1.05, d: 0.7, h: 13, top: '#e2cdb0' },
      { type: 'chair', x: 5.05, y: 1.35, c: '#b9c6ae' },
      { type: 'floorLamp', x: 4.5, y: 0.55 },
      { type: 'potted', x: 6.55, y: 1.3 },
      // 座位区：两组方桌
      { type: 'rug', x: 0.55, y: 3.55, w: 2.4, d: 1.85, c: '#dfe4d2', c2: '#eef1e4' },
      { type: 'table', x: 0.8, y: 3.95, w: 1.25, d: 0.72, h: 13, top: '#d8c2a4' },
      { type: 'chair', x: 0.85, y: 3.25, c: '#c9d3ba' },
      { type: 'chair', x: 1.0, y: 4.75, c: '#c9d3ba' },
      { type: 'table', x: 3.3, y: 4.3, w: 1.25, d: 0.72, h: 13, top: '#d8c2a4' },
      { type: 'chair', x: 3.35, y: 3.6, c: '#c9d3ba' },
      { type: 'chair', x: 3.5, y: 5.1, c: '#c9d3ba' },
      { type: 'deskBooks', x: 1.05, y: 4.15, z: 13 },
      { type: 'cup', x: 1.78, y: 4.2, z: 13 },
      { type: 'stackBooks', x: 6.1, y: 0.45, n: 3 },
      { type: 'trashBin', x: 4.6, y: 5.62 },
      { type: 'plant', x: 6.55, y: 4.85, size: 0.88 }
    ],
    foreground: [{ type: 'plant', x: 2.6, y: 5.72, size: 1.06 }],
    labels: [
      { t: '后厨', x: 2.35, y: 0.95, z: 40 },
      { t: '吧台', x: 2.85, y: 2.8, z: 42 },
      { t: '靠窗阅读位', x: 5.85, y: 1.4, z: 40 },
      { t: '座位区', x: 2.3, y: 4.95, z: 28 }
    ]
  },

  /* ---------------- 甜品屋 ---------------- */
  // 和咖啡馆同样大小，但空间关系是反的：后厨缩在右后，前场一整面玻璃展示柜 + 两张小圆桌。
  sweet: {
    title: '小镇甜品屋',
    sub: '展示柜 · 收银台 · 后厨 · 座位区',
    room: { w: 7.2, d: 6.0, h: 60, floor: '#f0e4df', wallL: '#fdf5f2', wallR: '#fff9f5', cut: '#dcc3cb', cutDark: '#c4a8b2' },
    dividers: [
      { axis: 'x', at: 4.85, from: 0.3, to: 3.3, h: 44, face: '#f0dde5', cap: '#d8bfcc', edge: 'rgba(150, 110, 130, .3)', door: { at: 2.55, w: 0.95, z: 36 } }
    ],
    walls: [
      { type: 'windowWall', face: 'left', u0: 3.6, u1: 5.5, z0: 24, z1: 54 },
      { type: 'curtain', face: 'left', u0: 3.55, u1: 5.55, z0: 24, z1: 54, c: 'rgba(255, 248, 244, .94)' },
      { type: 'wallShelf', face: 'left', u0: 0.6, u1: 1.8, z: 40 },
      { type: 'poster', face: 'right', u0: 0.9, u1: 2.3, z0: 32, z1: 48, c: '#f6c3d2', c2: '#ffe2c8' },
      { type: 'menuBoard', face: 'right', u0: 3.5, u1: 4.6, z0: 34, z1: 50 },
      { type: 'clock', face: 'right', u0: 2.0, z: 50 }
    ],
    props: [
      // 后厨（隔墙后）：操作台 + 烤箱 + 烘焙架，门洞朝座位区
      { type: 'counter', x: 5.0, y: 0.3, w: 1.85, d: 0.55, l: '#efe2d6', r: '#dccbbd', t: '#fff8f1' },
      { type: 'oven', x: 5.05, y: 1.15, w: 0.9, d: 0.55 },
      { type: 'bakeRack', x: 6.1, y: 1.15, w: 0.95, d: 0.5, rows: 3 },
      { type: 'trashBin', x: 6.85, y: 2.9 },
      // 前场：透明展示柜是主角，收银台在它右手边
      { type: 'displayCase', x: 0.5, y: 1.0, w: 2.35, d: 0.7, rows: 3, c: '#f2ded0' },
      { type: 'posDesk', x: 3.2, y: 1.25, w: 1.3, d: 0.58, c: '#e8c6b6' },
      { type: 'rug', x: 0.55, y: 3.1, w: 2.3, d: 2.0, c: '#f7e3e6', c2: '#fdf1f2' },
      // 两张小圆桌
      { type: 'roundTable', x: 1.05, y: 3.5, r: 0.55 },
      { type: 'chair', x: 0.55, y: 3.3, c: '#f2d3dc' },
      { type: 'chair', x: 1.2, y: 4.2, c: '#f2d3dc' },
      { type: 'roundTable', x: 3.5, y: 4.45, r: 0.55, top: '#f2e0dc' },
      { type: 'chair', x: 3.0, y: 4.7, c: '#f2d3dc' },
      { type: 'chair', x: 3.62, y: 3.75, c: '#f2d3dc' },
      { type: 'cup', x: 1.25, y: 3.65, z: 13 },
      { type: 'cup', x: 3.7, y: 4.55, z: 13 },
      { type: 'deskBooks', x: 3.2, y: 4.35, z: 13 },
      { type: 'potted', x: 4.45, y: 3.05 },
      { type: 'cat', x: 4.3, y: 5.35, c: '#e6cdb8' },
      { type: 'plant', x: 6.6, y: 5.35, size: 0.85 },
      // 右下角（工作间外侧）：等位的长凳 + 打包盒，别留一大块空地也别塞大柜子
      { type: 'benchLong', x: 5.85, y: 5.15, w: 1.05, d: 0.5 },
      { type: 'boxes', x: 5.55, y: 3.95 }
    ],
    foreground: [{ type: 'plant', x: 2.78, y: 5.55, size: 1.04 }],
    labels: [
      { t: '展示柜', x: 1.9, y: 1.5, z: 42 },
      { t: '收银台', x: 4.05, y: 1.45, z: 38 },
      { t: '后厨', x: 6.05, y: 0.9, z: 42 },
      { t: '座位区', x: 2.25, y: 4.35, z: 28 }
    ]
  },

  /* ---------------- 花店 ---------------- */
  // 花材靠墙成组摆，包花台在中间偏左，工作间（洗手池 / 包装纸架）在隔墙后。
  flower: {
    title: '街角花店',
    sub: '花材架 · 包花台 · 门口展示 · 工作间',
    room: { w: 7.0, d: 6.0, h: 58, floor: '#e4ddc7', wallL: '#eef1e4', wallR: '#f8f5e8', cut: '#c3bfa2', cutDark: '#a8ae8e' },
    dividers: [
      { axis: 'x', at: 4.55, from: 0.3, to: 3.2, h: 42, face: '#e4ead8', cap: '#c8d2b8', edge: 'rgba(112, 126, 96, .3)', door: { at: 2.6, w: 0.95, z: 34 } }
    ],
    walls: [
      { type: 'windowWall', face: 'left', u0: 3.5, u1: 5.4, z0: 22, z1: 50 },
      { type: 'curtain', face: 'left', u0: 3.45, u1: 5.45, z0: 22, z1: 50, c: 'rgba(240, 246, 232, .9)' },
      { type: 'wallShelf', face: 'right', u0: 0.7, u1: 1.9, z: 40 },
      { type: 'poster', face: 'right', u0: 3.4, u1: 4.5, z0: 32, z1: 48, c: '#9cbb8e', c2: '#f2d7a8' },
      { type: 'clock', face: 'right', u0: 2.7, z: 50 }
    ],
    props: [
      // 花材层架：贴后墙，上下两层都成组摆放
      { type: 'flowerRack', x: 0.35, y: 0.35, w: 2.35, d: 0.55 },
      // 包花工作台
      { type: 'table', x: 0.6, y: 2.55, w: 1.7, d: 0.8, h: 14, top: '#e0c9a6' },
      { type: 'wrapRoll', x: 0.85, y: 2.72, z: 14 },
      { type: 'chair', x: 2.05, y: 2.75, c: '#b6c8a8' },
      // 中段展示：一张小桌两枝花，别把通道占满
      { type: 'table', x: 3.2, y: 1.6, w: 1.1, d: 0.65, h: 14, top: '#e6d2b2' },
      { type: 'vaseBranch', x: 3.45, y: 1.75, z: 14 },
      { type: 'potted', x: 3.95, y: 1.75, z: 14, c: '#f6c3d2' },
      { type: 'flowerBucket', x: 4.02, y: 3.42, c: '#e8b7d9' },
      // 门口展示：三只铁皮桶，位置错开
      { type: 'flowerBucket', x: 0.55, y: 4.85, c: '#f3b4ca' },
      { type: 'flowerBucket', x: 1.22, y: 5.06, c: '#ffdbe7' },
      { type: 'flowerBucket', x: 1.86, y: 4.8, c: '#f7c9d8' },
      { type: 'rug', x: 2.55, y: 5.0, w: 1.3, d: 0.72, c: '#dfe7d6', c2: '#eef3e8' },
      // 工作间（隔墙后）：洗手池 + 操作台 + 包装纸架
      { type: 'sink', x: 4.8, y: 0.3, w: 1.0, d: 0.55 },
      { type: 'counter', x: 5.9, y: 0.3, w: 1.0, d: 0.55, l: '#d9c6a8', r: '#c4b191', t: '#f0e2c9' },
      { type: 'wrapRack', x: 6.1, y: 1.25, w: 0.85 },
      { type: 'boxes', x: 6.3, y: 2.55 },
      { type: 'trashBin', x: 5.15, y: 3.05 },
      // 右下角（工作间外侧）成品花束角：一张小桌 + 两桶扎好的花
      { type: 'table', x: 5.35, y: 4.35, w: 1.2, d: 0.7, h: 14, top: '#e8d5b4' },
      { type: 'vaseBranch', x: 5.55, y: 4.5, z: 14 },
      { type: 'potted', x: 6.1, y: 4.55, z: 14, c: '#f9d3de' },
      { type: 'flowerBucket', x: 6.55, y: 3.55, c: '#ffdbe7' },
      { type: 'plant', x: 4.15, y: 5.45, size: 0.82 }
    ],
    foreground: [{ type: 'plant', x: 2.36, y: 5.6, size: 1.02 }],
    labels: [
      { t: '花材架', x: 1.5, y: 0.95, z: 42 },
      { t: '包花台', x: 1.4, y: 2.95, z: 36 },
      { t: '门口展示', x: 1.2, y: 5.3, z: 24 },
      { t: '工作间', x: 5.8, y: 1.15, z: 38 }
    ]
  },

  /* ---------------- 公园小亭 ---------------- */
  gazebo: {
    title: '公园小亭',
    sub: '石桌石凳 · 许愿牌 · 石灯',
    room: { w: 6.4, d: 5.6, h: 58, bare: true, floor: '#dfe6d4', wallL: '#e8eedd', wallR: '#f1f5e8' },
    walls: [],
    // 亭子是开放的，不砌隔墙，只在近处垂一枝樱花，把画面前景压住
    foreground: [
      { type: 'plant', x: 1.75, y: 5.35, size: 1.1 },
      { type: 'floorCushion', x: 4.6, y: 4.35, c: '#dfe4cd' }
    ],
    props: [
      { type: 'stoneTable', x: 2.6, y: 2.2 },
      { type: 'stoneStool', x: 1.6, y: 2.6 },
      { type: 'stoneStool', x: 3.6, y: 2.6 },
      { type: 'stoneStool', x: 2.6, y: 3.6 },
      { type: 'wishRack', x: 0.6, y: 0.8, w: 1.8 },
      { type: 'stoneLantern', x: 5.2, y: 1.2 },
      { type: 'stoneLantern', x: 1.0, y: 4.6 },
      { type: 'flowerBed', x: 0.5, y: 1.9, w: 1.4, d: 0.7 },
      { type: 'plant', x: 5.6, y: 4.4, size: 0.9 },
      { type: 'cup', x: 2.75, y: 2.35, z: 26 },
      { type: 'stackBooks', x: 3.35, y: 2.85, n: 3 },
      { type: 'potted', x: 1.15, y: 3.45, c: '#f6c3d2' },
      { type: 'vaseBranch', x: 4.95, y: 2.25 },
      { type: 'cat', x: 3.85, y: 4.55, c: '#e2cbb8' }
    ],
    labels: [
      { t: '石桌石凳', x: 2.6, y: 2.8, z: 32 },
      { t: '许愿牌', x: 1.4, y: 0.9, z: 44 },
      { t: '石灯', x: 5.2, y: 1.4, z: 42 }
    ]
  }
}

/** 页面 → 场景的映射（书店那页用 home_book） */
export const SCENE_OF = {
  home: 'home_book',
  gamehome: 'home',
  store: 'store',
  school: 'school',
  gym: 'gym',
  station: 'station',
  park: 'gazebo',
  cafe: 'cafe',
  sweet: 'sweet',
  flower: 'flower'
}

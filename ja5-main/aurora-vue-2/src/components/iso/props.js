// ============================================================
//  室内家具件库
// ------------------------------------------------------------
//  每个件都是一个函数：(spec) => parts[]
//  spec 里的 x / y 是它在房间里的「后角」，其余参数按件自取。
//  parts 的每项：{ d, fill, stroke?, sw?, opacity? } —— 直接喂给 <path>
// ============================================================

import { ip, P, poly, ep, box, slab, onWall } from './iso'

const soft = (fill, stroke = 'rgba(120, 86, 106, .18)', sw = 1) => ({ stroke, sw })

/* ---------------- 软装 ---------------- */
function sofa (s) {
  const { x, y, w = 2, d = 0.9 } = s
  const c = s.c || '#e6a9bc'
  const c2 = s.c2 || '#f4c6d3'
  return [
    ...box(x, y, w, d, 0, 7, { l: '#c98fa4', r: '#b77e92', t: '#d9a2b4' }),
    ...box(x, y, w, d * 0.62, 7, 16, { l: c, r: '#d79aad', t: c2 }),
    // 靠背
    ...box(x, y, w, 0.22, 16, 30, { l: c2, r: c, t: '#fbdfe6' }),
    // 两个坐垫的分缝
    { d: `M${P(ip(x + w / 2, y + 0.1, 17))}L${P(ip(x + w / 2, y + d, 17))}`, fill: 'none', stroke: 'rgba(150, 96, 116, .28)', sw: 1.2 },
    // 抱枕
    ...box(x + 0.14, y + 0.28, 0.42, 0.3, 17, 25, { l: '#fff2f5', r: '#ffe6ec', t: '#fffafb' }),
    ...box(x + w - 0.6, y + 0.28, 0.42, 0.3, 17, 25, { l: '#ffe1e8', r: '#fbd0da', t: '#fff3f6' })
  ]
}

function table (s) {
  const { x, y, w = 1.2, d = 0.7, h = 13 } = s
  const top = s.top || '#d9b18e'
  const leg = s.leg || '#a98166'
  const parts = []
  // 四条腿
  const lx = [[0.08, 0.08], [w - 0.16, 0.08], [0.08, d - 0.16], [w - 0.16, d - 0.16]]
  lx.forEach(([dx, dy]) => {
    parts.push(...box(x + dx, y + dy, 0.1, 0.1, 0, h - 2, { l: leg, r: leg, t: leg }))
  })
  parts.push({ d: poly([ip(x, y, h), ip(x + w, y, h), ip(x + w, y + d, h), ip(x, y + d, h)]), fill: top })
  parts.push({ d: poly([ip(x, y + d, h), ip(x + w, y + d, h), ip(x + w, y + d, h - 2), ip(x, y + d, h - 2)]), fill: 'rgba(150, 110, 90, .35)' })
  return parts
}

function rug (s) {
  const { x, y, w = 2.4, d = 1.8 } = s
  const c = s.c || '#f7dfe6'
  return [
    slab(x, y, w, d, 1, c),
    slab(x + 0.16, y + 0.14, w - 0.32, d - 0.28, 1.2, s.c2 || '#fdedf1')
  ]
}

function chair (s) {
  const { x, y, d = 0.5 } = s
  const c = s.c || '#d8b48f'
  return [
    ...box(x, y, 0.5, d, 0, 11, { l: c, r: '#c39d78', t: '#e5c4a2' }),
    ...box(x, y, 0.5, 0.14, 11, 24, { l: '#c39d78', r: '#b08b6a', t: '#dcb997' })
  ]
}

function plant (s) {
  const { x, y } = s
  const s2 = s.size || 1
  const [bx, by] = ip(x, y)
  const parts = [
    // 花盆
    { d: poly([[bx - 8 * s2, by], [bx + 8 * s2, by], [bx + 6 * s2, by - 13 * s2], [bx - 6 * s2, by - 13 * s2]]), fill: s.pot || '#d9a487' },
    { d: poly([[bx - 6 * s2, by - 13 * s2], [bx + 6 * s2, by - 13 * s2], [bx + 6 * s2, by - 15 * s2], [bx - 6 * s2, by - 15 * s2]]), fill: 'rgba(120, 90, 70, .3)' }
  ]
  // 叶子
  const leaves = [[0, -30, 13, 11], [-10, -24, 10, 9], [10, -25, 10, 9], [-4, -38, 9, 8], [7, -37, 8, 7]]
  leaves.forEach(([dx, dy, rx, ry], i) => {
    parts.push({
      d: ep(bx + dx * s2, by + dy * s2, rx * s2, ry * s2),
      fill: i % 2 ? '#a8c99a' : '#8fb884'
    })
  })
  return parts
}

function cushion (s) {
  const { x, y } = s
  const [bx, by] = ip(x, y)
  return [
    { d: ep(bx, by - 2, 13, 7), fill: s.c || '#f2b6c6' },
    { d: ep(bx, by - 4, 13, 7), fill: s.c2 || '#fbcdd8' }
  ]
}

/* ---------------- 卧室 ---------------- */
function bed (s) {
  const { x, y, w = 2.2, d = 3 } = s
  const parts = [
    ...box(x, y, w, d, 0, 6, { l: '#c9a68c', r: '#b8907a', t: '#dbb99e' }),
    // 床垫
    ...box(x + 0.06, y + 0.06, w - 0.12, d - 0.12, 6, 14, { l: '#fffdfb', r: '#fdf4f2', t: '#ffffff' }),
    // 被子（盖住前 2/3）
    ...box(x + 0.04, y + d * 0.34, w - 0.08, d * 0.62, 14, 17, { l: '#f3c3d0', r: '#e9b2c1', t: '#fbdfe6' }),
    { d: poly([ip(x + 0.04, y + d * 0.34, 17), ip(x + w - 0.04, y + d * 0.34, 17), ip(x + w - 0.04, y + d * 0.34, 14), ip(x + 0.04, y + d * 0.34, 14)]), fill: '#f9d3dd' },
    { d: poly([ip(x + 0.04, y + d * 0.34, 17.6), ip(x + w - 0.04, y + d * 0.34, 17.6), ip(x + w - 0.04, y + d * 0.34, 16.4), ip(x + 0.04, y + d * 0.34, 16.4)]), fill: '#fff2f6' },
    // 枕头
    ...box(x + 0.2, y + 0.16, w - 0.4, 0.5, 14, 19, { l: '#fffaf8', r: '#fff2ef', t: '#ffffff' }),
    // 床头板（贴着后沿，够高才像床）
    ...box(x, y, w, 0.16, 0, 30, { l: '#d9b18e', r: '#c39a76', t: '#eccfae' })
  ]
  return parts
}

function desk (s) {
  const { x, y, w = 1.8, d = 0.8 } = s
  return [
    ...table({ x, y, w, d, h: 15, top: s.top || '#e0c1a0', leg: '#b08a6a' }),
    // 桌上一盏小灯
    ...[0, 1].map((i) => box(x + w - 0.42, y + 0.16 + i * 0.02, 0.2, 0.2, 15, 15 + 11, { l: '#e8938f', r: '#d47e7c', t: '#f6b3ad' })[i]),
    { d: poly([ip(x + w - 0.48, y + 0.12, 26), ip(x + w - 0.08, y + 0.12, 26), ip(x + w - 0.08, y + 0.44, 26), ip(x + w - 0.48, y + 0.44, 26)]), fill: '#f6c2b8' },
    // 摊开的书 / 纸
    { d: poly([ip(x + 0.24, y + 0.22, 15.4), ip(x + 0.86, y + 0.22, 15.4), ip(x + 0.86, y + 0.54, 15.4), ip(x + 0.24, y + 0.54, 15.4)]), fill: '#fffdf8' },
    { d: `M${P(ip(x + 0.55, y + 0.22, 15.5))}L${P(ip(x + 0.55, y + 0.54, 15.5))}`, fill: 'none', stroke: 'rgba(150, 120, 110, .35)', sw: 1 }
  ]
}

function lamp (s) {
  const { x, y } = s
  const [bx, by] = ip(x, y)
  return [
    { d: ep(bx, by, 9, 4.5), fill: '#c9ac93' },
    { d: `M${P([bx, by])}V${Math.round(by - 40)}`, fill: 'none', stroke: '#a98d78', sw: 2.6 },
    { d: poly([[bx - 12, by - 40], [bx + 12, by - 40], [bx + 8, by - 56], [bx - 8, by - 56]]), fill: '#ffe6b8' },
    { d: poly([[bx - 8, by - 56], [bx + 8, by - 56], [bx + 5, by - 58], [bx - 5, by - 58]]), fill: '#f6d79c' }
  ]
}

/* ---------------- 收纳 / 书架 ---------------- */
function shelf (s) {
  const { x, y, w = 2, d = 0.5, h = 42 } = s
  const c = s.c || '#c9a183'
  const parts = [
    ...box(x, y, w, d, 0, h, { l: c, r: '#b8906f', t: '#dcbb9c' })
  ]
  // 层板 + 书脊
  const rows = s.rows || 3
  const cols = s.cols || ['#d4708c', '#e0a05c', '#7f9fc9', '#8fb98b', '#b189c4']
  for (let r = 0; r < rows; r++) {
    const z = 8 + r * ((h - 14) / rows)
    parts.push({
      d: poly([ip(x + 0.04, y + d, z), ip(x + w - 0.04, y + d, z), ip(x + w - 0.04, y + d, z + 1.6), ip(x + 0.04, y + d, z + 1.6)]),
      fill: 'rgba(120, 84, 64, .4)'
    })
    const n = Math.max(3, Math.round(w * 3.2))
    for (let i = 0; i < n; i++) {
      const a = 0.08 + (i * (w - 0.16)) / n
      parts.push({
        d: poly([ip(x + a, y + d, z + 2), ip(x + a + (w - 0.16) / n - 0.05, y + d, z + 2),
          ip(x + a + (w - 0.16) / n - 0.05, y + d, z + ((h - 18) / rows)), ip(x + a, y + d, z + ((h - 18) / rows))]),
        fill: cols[(i + r) % cols.length],
        opacity: 0.9
      })
    }
  }
  return parts
}

/* ---------------- 墙面 ---------------- */
function windowWall (s) {
  const { face, u0, u1, z0 = 22, z1 = 54 } = s
  const parts = [
    onWall(face, 0, 0, u0, u1, z0, z1, '#cfe8f2'),
    onWall(face, 0, 0, u0, u1, z0, z1, 'none', { stroke: '#f7f0ea', sw: 3 }),
    // 窗棂
    onWall(face, 0, 0, (u0 + u1) / 2 - 0.015, (u0 + u1) / 2 + 0.015, z0, z1, '#fdfaf6'),
    onWall(face, 0, 0, u0, u1, (z0 + z1) / 2 - 1, (z0 + z1) / 2 + 1, '#fdfaf6'),
    // 窗外透进来的光
    onWall(face, 0, 0, u0 + 0.05, u1 - 0.05, z0 + 3, z1 - 6, 'rgba(255, 255, 255, .5)')
  ]
  return parts
}

function poster (s) {
  const { face, u0, u1, z0, z1 } = s
  return [
    onWall(face, 0, 0, u0, u1, z0, z1, '#fff8f0'),
    onWall(face, 0, 0, u0, u1, z0, z1, 'none', { stroke: 'rgba(140, 106, 120, .35)', sw: 1.2 }),
    onWall(face, 0, 0, u0 + 0.08, u1 - 0.08, z0 + (z1 - z0) * 0.55, z0 + (z1 - z0) * 0.8, s.c || '#f2a8bd'),
    onWall(face, 0, 0, u0 + 0.08, u1 - 0.08, z0 + (z1 - z0) * 0.2, z0 + (z1 - z0) * 0.45, s.c2 || '#a8c6d9')
  ]
}

function blackboard (s) {
  const { u0 = 0.6, u1 = 2.4, z0 = 22, z1 = 52 } = s
  return [
    onWall('right', 0, 0, u0, u1, z0, z1, '#3a4b41'),
    onWall('right', 0, 0, u0, u1, z0, z1, 'none', { stroke: '#c9a183', sw: 4 }),
    // 粉笔字
    onWall('right', 0, 0, u0 + 0.16, u0 + 0.9, z1 - 10, z1 - 7, 'rgba(255, 250, 240, .75)'),
    onWall('right', 0, 0, u0 + 0.16, u0 + 1.4, z1 - 17, z1 - 14.5, 'rgba(255, 250, 240, .55)'),
    onWall('right', 0, 0, u0 + 0.16, u0 + 1.1, z1 - 24, z1 - 21.5, 'rgba(255, 250, 240, .45)'),
    // 粉笔槽
    onWall('right', 0, 0, u0 - 0.04, u1 + 0.04, z0 - 2.6, z0, '#dfc2a4')
  ]
}

/* ---------------- 商用 ---------------- */
function counter (s) {
  const { x, y, w = 1.8, d = 0.6 } = s
  return [
    ...box(x, y, w, d, 0, 22, { l: s.l || '#e3c9b2', r: s.r || '#cfae94', t: s.t || '#f6e3cd' }),
    // 台面
    { d: poly([ip(x - 0.04, y - 0.04, 22), ip(x + w + 0.04, y - 0.04, 22), ip(x + w + 0.04, y + d + 0.04, 22), ip(x - 0.04, y + d + 0.04, 22)]), fill: '#fffaf2' }
  ]
}

function register (s) {
  const { x, y } = s
  return [
    ...box(x, y, 0.42, 0.36, 0, 7, { l: '#dfe3e8', r: '#c7ccd3', t: '#f2f4f7' }),
    ...box(x + 0.06, y + 0.05, 0.3, 0.24, 7, 14, { l: '#f4f6f9', r: '#dfe3e8', t: '#ffffff' }),
    { d: poly([ip(x + 0.1, y + 0.24, 9), ip(x + 0.34, y + 0.24, 9), ip(x + 0.34, y + 0.24, 12.4), ip(x + 0.1, y + 0.24, 12.4)]), fill: '#8fd0c8' }
  ]
}

function fridge (s) {
  const { x, y, w = 1.2, d = 0.6 } = s
  return [
    ...box(x, y, w, d, 0, 40, { l: '#eef6f6', r: '#dcebea', t: '#f8fdfd' }),
    // 玻璃门里透出的冷光
    { d: poly([ip(x + 0.06, y + d, 6), ip(x + w - 0.06, y + d, 6), ip(x + w - 0.06, y + d, 34), ip(x + 0.06, y + d, 34)]), fill: 'rgba(198, 232, 236, .92)' },
    // 货架上的饮料
    ...[0, 1, 2].map((r) => ({
      d: poly([ip(x + 0.1, y + d, 10 + r * 8), ip(x + w - 0.1, y + d, 10 + r * 8), ip(x + w - 0.1, y + d, 10.8 + r * 8), ip(x + 0.1, y + d, 10.8 + r * 8)]),
      fill: 'rgba(150, 190, 195, .6)'
    })),
    ...[0, 1, 2, 3, 4].map((i) => ({
      d: poly([ip(x + 0.12 + i * 0.19, y + d, 11.4), ip(x + 0.12 + i * 0.19 + 0.12, y + d, 11.4), ip(x + 0.12 + i * 0.19 + 0.12, y + d, 16), ip(x + 0.12 + i * 0.19, y + d, 16)]),
      fill: ['#f2a8bd', '#a8c6d9', '#f6d79c', '#a8c99a', '#d9b8ea'][i]
    }))
  ]
}

/* ---------------- 学校 ---------------- */
function schoolDesk (s) {
  const { x, y } = s
  return [
    ...box(x, y, 0.8, 0.5, 0, 14, { l: '#e0bd97', r: '#c9a179', t: '#efd2ad' }),
    ...box(x + 0.06, y + 0.02, 0.68, 0.44, 14, 15.5, { l: '#f2dcc0', r: '#e6caa6', t: '#fae8cd' }),
    // 桌上的本子
    { d: poly([ip(x + 0.18, y + 0.12, 15.7), ip(x + 0.54, y + 0.12, 15.7), ip(x + 0.54, y + 0.34, 15.7), ip(x + 0.18, y + 0.34, 15.7)]), fill: '#fffdf8' },
    // 椅子
    ...box(x + 0.14, y + 0.62, 0.52, 0.42, 0, 9, { l: '#d8b48f', r: '#c39d78', t: '#e5c4a2' }),
    ...box(x + 0.14, y + 0.96, 0.52, 0.12, 9, 20, { l: '#c39d78', r: '#b08b6a', t: '#dcb997' })
  ]
}

function podium (s) {
  const { x, y } = s
  return [
    ...box(x, y, 0.9, 0.5, 0, 20, { l: '#d9b18e', r: '#bf9673', t: '#ecd0b0' }),
    // 桌上的木槌
    { d: poly([ip(x + 0.2, y + 0.18, 21), ip(x + 0.5, y + 0.18, 21), ip(x + 0.5, y + 0.3, 21), ip(x + 0.2, y + 0.3, 21)]), fill: '#a97e5e' }
  ]
}

function lockers (s) {
  const { x, y, w = 1.4, d = 0.5, h = 46 } = s
  const parts = [...box(x, y, w, d, 0, h, { l: '#cfd8d0', r: '#b9c4bb', t: '#e3eae3' })]
  const n = 3
  for (let i = 0; i < n; i++) {
    parts.push({
      d: poly([ip(x + 0.04 + i * (w / n), y + d, 4), ip(x + 0.04 + i * (w / n) + w / n - 0.08, y + d, 4),
        ip(x + 0.04 + i * (w / n) + w / n - 0.08, y + d, h - 4), ip(x + 0.04 + i * (w / n), y + d, h - 4)]),
      fill: i % 2 ? '#e8efea' : '#dde6e0'
    })
    parts.push({
      d: poly([ip(x + 0.04 + i * (w / n) + w / n / 2 - 0.04, y + d, h / 2 - 2), ip(x + 0.04 + i * (w / n) + w / n / 2 + 0.02, y + d, h / 2 - 2),
        ip(x + 0.04 + i * (w / n) + w / n / 2 + 0.02, y + d, h / 2 + 2), ip(x + 0.04 + i * (w / n) + w / n / 2 - 0.04, y + d, h / 2 + 2)]),
      fill: '#9aa8a0'
    })
  }
  return parts
}

function matRow (s) {
  const { x, y, w = 2.6, d = 2.4 } = s
  const parts = [slab(x, y, w, d, 1, s.c || '#dfe6d8')]
  // 分格
  for (let i = 1; i < 4; i++) {
    parts.push({ d: `M${P(ip(x, y + (d / 4) * i, 1.2))}L${P(ip(x + w, y + (d / 4) * i, 1.2))}`, fill: 'none', stroke: 'rgba(120, 140, 110, .5)', sw: 1 })
  }
  return parts
}

function dummy (s) {
  const { x, y } = s
  const [bx, by] = ip(x, y)
  return [
    { d: ep(bx, by, 12, 6), fill: 'rgba(120, 90, 70, .2)' },
    { d: poly([[bx - 5, by], [bx + 5, by], [bx + 4, by - 34], [bx - 4, by - 34]]), fill: '#b98a6b' },
    { d: ep(bx, by - 40, 9, 8), fill: '#c99a78' },
    { d: poly([[bx - 9, by - 26], [bx + 9, by - 26], [bx + 7, by - 14], [bx - 7, by - 14]]), fill: '#a97e5e' }
  ]
}

function gearRack (s) {
  const { x, y, w = 1.6 } = s
  const parts = [
    ...box(x, y, w, 0.4, 0, 42, { l: '#b08a6a', r: '#96725a', t: '#c9a181' })
  ]
  // 架上的木刀
  for (let i = 0; i < 3; i++) {
    parts.push({
      d: poly([ip(x + 0.16 + i * 0.42, y + 0.4, 12), ip(x + 0.24 + i * 0.42, y + 0.4, 12),
        ip(x + 0.24 + i * 0.42, y + 0.4, 38), ip(x + 0.16 + i * 0.42, y + 0.4, 38)]),
      fill: i === 1 ? '#e4c48e' : '#d9c3a4'
    })
  }
  return parts
}

/* ---------------- 健身 ---------------- */
function dumbbellRack (s) {
  const { x, y, w = 1.6 } = s
  const parts = [
    ...box(x, y, w, 0.5, 0, 10, { l: '#8f7a94', r: '#75617c', t: '#a892ac' }),
    ...box(x, y + 0.1, w, 0.3, 22, 26, { l: '#a892ac', r: '#8f7a94', t: '#c0adc6' })
  ]
  // 一排哑铃
  for (let i = 0; i < 4; i++) {
    const cx = x + 0.22 + i * 0.38
    parts.push({ d: poly([ip(cx, y + 0.22, 26), ip(cx + 0.2, y + 0.22, 26), ip(cx + 0.2, y + 0.22, 31), ip(cx, y + 0.22, 31)]), fill: '#5a4d60' })
    parts.push({ d: poly([ip(cx + 0.03, y + 0.22, 31), ip(cx + 0.17, y + 0.22, 31), ip(cx + 0.17, y + 0.22, 33), ip(cx + 0.03, y + 0.22, 33)]), fill: '#6f6076' })
  }
  return parts
}

function treadmill (s) {
  const { x, y, w = 1.1, d = 2.2 } = s
  const parts = [
    ...box(x, y, w, d, 0, 8, { l: '#8b93a1', r: '#767e8c', t: '#a3aab8' }),
    // 跑带
    { d: poly([ip(x + 0.08, y + 0.12, 8.2), ip(x + w - 0.08, y + 0.12, 8.2), ip(x + w - 0.08, y + d - 0.12, 8.2), ip(x + 0.08, y + d - 0.12, 8.2)]), fill: '#5c6470' },
    // 扶手
    ...box(x + 0.06, y + d - 0.2, 0.1, 0.1, 8, 30, { l: '#7b8391', r: '#646c78', t: '#929aa8' }),
    ...box(x + w - 0.16, y + d - 0.2, 0.1, 0.1, 8, 30, { l: '#7b8391', r: '#646c78', t: '#929aa8' }),
    ...box(x + 0.06, y + d - 0.24, w - 0.02, 0.08, 30, 32, { l: '#929aa8', r: '#7b8391', t: '#aab2c0' })
  ]
  return parts
}

function gymBench (s) {
  const { x, y, w = 1.5, d = 0.55 } = s
  return [
    ...box(x, y, w, d, 0, 16, { l: '#4f5560', r: '#3d434c', t: '#69707c' }),
    ...box(x, y + 0.06, w, d - 0.12, 16, 20, { l: '#c2557a', r: '#a84566', t: '#d9718f' })
  ]
}

function barbell (s) {
  const { x, y, w = 1.8 } = s
  const [bx, by] = ip(x, y)
  return [
    { d: ep(bx, by, 7, 3.4), fill: 'rgba(80, 70, 90, .22)' },
    // 杠
    { d: `M${P([bx - w * 24, by - 6])}L${P([bx + w * 24, by - 6])}`, fill: 'none', stroke: '#9aa2b0', sw: 3.4 },
    // 配重
    { d: poly([[bx - w * 20, by - 12], [bx - w * 20 + 8, by - 12], [bx - w * 20 + 8, by], [bx - w * 20, by]]), fill: '#3f3a48' },
    { d: poly([[bx + w * 20 - 8, by - 12], [bx + w * 20, by - 12], [bx + w * 20, by], [bx + w * 20 - 8, by]]), fill: '#3f3a48' }
  ]
}

function waterStation (s) {
  const { x, y } = s
  return [
    ...box(x, y, 0.6, 0.5, 0, 42, { l: '#dfe6ea', r: '#c9d2d8', t: '#f2f7fa' }),
    { d: poly([ip(x + 0.1, y + 0.5, 28), ip(x + 0.5, y + 0.5, 28), ip(x + 0.5, y + 0.5, 40), ip(x + 0.1, y + 0.5, 40)]), fill: 'rgba(150, 210, 230, .9)' },
    // 纸杯
    ...[0, 1].map((i) => ({ d: poly([ip(x + 0.68 + i * 0.14, y + 0.3, 24), ip(x + 0.78 + i * 0.14, y + 0.3, 24), ip(x + 0.76 + i * 0.14, y + 0.3, 29), ip(x + 0.7 + i * 0.14, y + 0.3, 29)]), fill: '#fffaf6' }))
  ]
}

/* ---------------- 车站 / 亭子 ---------------- */
function benchLong (s) {
  const { x, y, w = 2.2, d = 0.6 } = s
  return [
    ...box(x, y, w, d, 0, 14, { l: '#c9a183', r: '#b08a6a', t: '#dcb997' }),
    ...box(x, y, w, 0.14, 14, 26, { l: '#dcb997', r: '#c9a183', t: '#efd2ad' }),
    // 椅面缝
    ...[0.3, 0.9, 1.5].map((o) => ({ d: `M${P(ip(x + o, y + 0.08, 14.4))}L${P(ip(x + o, y + d, 14.4))}`, fill: 'none', stroke: 'rgba(140, 100, 70, .3)', sw: 1 }))
  ]
}

function ticketMachine (s) {
  const { x, y } = s
  const parts = [
    ...box(x, y, 0.9, 0.6, 0, 40, { l: '#dfe3ea', r: '#c9ced8', t: '#f4f6fa' }),
    // 屏幕
    { d: poly([ip(x + 0.08, y + 0.6, 24), ip(x + 0.82, y + 0.6, 24), ip(x + 0.82, y + 0.6, 36), ip(x + 0.08, y + 0.6, 36)]), fill: '#8fd0c8' },
    // 投币口 / 出票口
    { d: poly([ip(x + 0.16, y + 0.6, 14), ip(x + 0.42, y + 0.6, 14), ip(x + 0.42, y + 0.6, 17), ip(x + 0.16, y + 0.6, 17)]), fill: '#8f97a4' },
    { d: poly([ip(x + 0.56, y + 0.6, 12), ip(x + 0.82, y + 0.6, 12), ip(x + 0.82, y + 0.6, 16), ip(x + 0.56, y + 0.6, 16)]), fill: '#fffdf6' }
  ]
  return parts
}

function stoneTable (s) {
  const { x, y } = s
  const parts = [
    // 石桌
    { d: ep(...ip(x, y), 19, 9.6), fill: '#cdc4c0' },
    { d: ep(...ip(x, y, 4), 19, 9.6), fill: '#ded6d2' },
    { d: ep(...ip(x, y, 24), 17.6, 8.8), fill: '#d6cdc8' },
    { d: poly([ip(x - 0.1, y, 4), ip(x + 0.1, y, 4), ip(x + 0.1, y, 24), ip(x - 0.1, y, 24)]), fill: '#bdb3ae' }
  ]
  return parts
}

function stoneStool (s) {
  const { x, y } = s
  return [
    { d: ep(...ip(x, y), 11, 5.5), fill: '#c6bcb8' },
    { d: poly([ip(x - 0.08, y, 10), ip(x + 0.08, y, 10), ip(x + 0.08, y, 0), ip(x - 0.08, y, 0)]), fill: '#bdb3ae' },
    { d: ep(...ip(x, y, 10), 10, 5), fill: '#d8d0cb' }
  ]
}

function stoneLantern (s) {
  const { x, y } = s
  const [bx, by] = ip(x, y)
  return [
    { d: ep(bx, by, 10, 5), fill: '#b9b0ab' },
    { d: poly([[bx - 4, by], [bx + 4, by], [bx + 3, by - 26], [bx - 3, by - 26]]), fill: '#c9c0bb' },
    { d: poly([[bx - 11, by - 26], [bx + 11, by - 26], [bx + 9, by - 34], [bx - 9, by - 34]]), fill: '#d5ccc7' },
    { d: poly([[bx - 9, by - 34], [bx + 9, by - 34], [bx + 7, by - 40], [bx - 7, by - 40]]), fill: '#ffe9b8' },
    { d: poly([[bx - 12, by - 40], [bx + 12, by - 40], [bx, by - 50]]), fill: '#b9b0ab' }
  ]
}

function wishRack (s) {
  const { x, y, w = 1.6 } = s
  const parts = [
    ...box(x, y, 0.1, 0.1, 0, 40, { l: '#a98166', r: '#8f6a52', t: '#c09a7c' }),
    ...box(x + w, y, 0.1, 0.1, 0, 40, { l: '#a98166', r: '#8f6a52', t: '#c09a7c' }),
    ...box(x, y, w + 0.1, 0.1, 38, 41, { l: '#c09a7c', r: '#a98166', t: '#d9b591' })
  ]
  // 一排绘马
  for (let i = 0; i < 5; i++) {
    parts.push({
      d: poly([ip(x + 0.16 + i * 0.28, y + 0.05, 24), ip(x + 0.38 + i * 0.28, y + 0.05, 24),
        ip(x + 0.38 + i * 0.28, y + 0.05, 37), ip(x + 0.16 + i * 0.28, y + 0.05, 37)]),
      fill: '#f6e6c8'
    })
  }
  return parts
}

function fence (s) {
  const { x, y, w = 3, vertical = false } = s
  const parts = []
  const n = 8
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const px = vertical ? x : x + w * t
    const py = vertical ? y + w * t : y
    const [bx, by] = ip(px, py)
    parts.push({ d: `M${P([bx, by])}V${Math.round(by - 20)}`, fill: 'none', stroke: '#d9c3a4', sw: 3 })
  }
  const [ax, ay] = ip(x, y, 20)
  const [bx2, by2] = vertical ? ip(x, y + w, 20) : ip(x + w, y, 20)
  parts.push({ d: `M${P([ax, ay])}L${P([bx2, by2])}`, fill: 'none', stroke: '#c9ad8c', sw: 3 })
  return parts
}

function swing (s) {
  const { x, y } = s
  const [bx, by] = ip(x, y)
  return [
    { d: `M${P([bx - 34, by])}L${P([bx - 26, by - 48])}L${P([bx + 26, by - 48])}L${P([bx + 34, by])}`, fill: 'none', stroke: '#b08a6a', sw: 3.4 },
    { d: `M${P([bx - 26, by - 48])}L${P([bx + 26, by - 48])}`, fill: 'none', stroke: '#c9a183', sw: 4 },
    // 两根绳 + 坐板
    { d: `M${P([bx - 8, by - 46])}V${Math.round(by - 22)}M${P([bx + 8, by - 46])}V${Math.round(by - 22)}`, fill: 'none', stroke: '#c9b08c', sw: 1.6 },
    { d: poly([[bx - 12, by - 22], [bx + 12, by - 24], [bx + 12, by - 19], [bx - 12, by - 17]]), fill: '#dcb997' }
  ]
}

function flowerBed (s) {
  const { x, y, w = 2, d = 0.8 } = s
  const parts = [slab(x, y, w, d, 2, '#c9a183')]
  for (let i = 0; i < 6; i++) {
    const [bx, by] = ip(x + 0.2 + (i * (w - 0.4)) / 6, y + d / 2)
    parts.push({ d: ep(bx, by - 8, 5, 5), fill: ['#f2a8bd', '#f6d79c', '#d9b8ea', '#ffc2cf', '#a8c99a', '#fff0c8'][i] })
    parts.push({ d: `M${P([bx, by - 3])}v-4`, fill: 'none', stroke: '#8fae83', sw: 2 })
  }
  return parts
}

/* ---------------- 分发 ---------------- */

/* ============================================================
   第二批：补「功能辨识度」
   客厅的电视墙、卧室的飘窗、玄关的挂钩、后院的晾衣、
   健身房的沙袋、休息角的毛巾 —— 少一件，房间就说不清是干什么的
   ============================================================ */

/** 电视墙：矮柜 + 挂墙的电视（屏幕朝镜头） */
function tvWall (s) {
  const { x, y, w = 2.2 } = s
  const parts = []
  // 柜体
  parts.push(...box(x, y + 0.06, w, 0.46, 0, 12, { l: '#c9a183', r: '#ab866a', t: '#dcc0a2' }))
  // 柜门 + 把手
  for (let i = 0; i < 3; i++) {
    const gx = x + 0.08 + i * ((w - 0.16) / 3)
    parts.push({
      d: poly([ip(gx, y + 0.52, 2), ip(gx + (w - 0.16) / 3 - 0.06, y + 0.52, 2), ip(gx + (w - 0.16) / 3 - 0.06, y + 0.52, 9.6), ip(gx, y + 0.52, 9.6)]),
      fill: 'rgba(120, 90, 74, .22)'
    })
  }
  // 电视：薄盒 + 屏幕
  parts.push(...box(x + 0.14, y + 0.08, w - 0.28, 0.1, 18, 41, { l: '#3d3742', r: '#2c2731', t: '#4c4652' }))
  parts.push({
    d: poly([ip(x + 0.2, y + 0.18, 20.4), ip(x + w - 0.2, y + 0.18, 20.4), ip(x + w - 0.2, y + 0.18, 38.6), ip(x + 0.2, y + 0.18, 38.6)]),
    fill: '#7ea6bd'
  })
  parts.push({
    d: poly([ip(x + 0.28, y + 0.18, 32), ip(x + w * 0.55, y + 0.18, 32), ip(x + w * 0.4, y + 0.18, 24), ip(x + 0.2, y + 0.18, 24)]),
    fill: 'rgba(255, 255, 255, .34)'
  })
  // 底座
  parts.push(...box(x + w / 2 - 0.1, y + 0.1, 0.2, 0.08, 12, 18, { l: '#4c4652', r: '#3a3540', t: '#5a5460' }))
  return parts
}

/** 落地灯：细杆 + 布灯罩 + 一点暖光 */
function floorLamp (s) {
  const { x, y } = s
  const c = s.c || '#f6e0c2'
  const [bx, by] = ip(x + 0.15, y + 0.15, 0)
  return [
    { d: ep(bx, by, 5.6, 2.8), fill: 'rgba(120, 90, 100, .24)' },
    { d: `M${P([bx, by - 1])}V${r2(by - 42)}`, fill: 'none', stroke: '#b0949c', sw: 1.8 },
    { d: ep(bx, by - 42, 8.6, 3), fill: c },
    { d: poly([[bx - 8.6, by - 42], [bx + 8.6, by - 42], [bx + 5.4, by - 54], [bx - 5.4, by - 54]]), fill: c },
    { d: ep(bx, by - 54, 5.4, 2), fill: '#fff7e6' },
    { d: ep(bx, by - 50, 13, 6), fill: 'rgba(255, 226, 170, .3)' }
  ]
}

/** 台灯：桌上那盏小灯 */
function deskLamp (s) {
  const { x, y, z = 14 } = s
  const [bx, by] = ip(x + 0.12, y + 0.12, z)
  return [
    { d: ep(bx, by, 3.6, 1.8), fill: '#a98d92' },
    { d: `M${P([bx, by - 1])}V${r2(by - 13)}`, fill: 'none', stroke: '#a98d92', sw: 1.4 },
    { d: poly([[bx - 5, by - 13], [bx + 5, by - 13], [bx + 3.4, by - 20], [bx - 3.4, by - 20]]), fill: '#f8e2c0' },
    { d: ep(bx, by - 12.4, 5, 1.8), fill: '#fff3da' }
  ]
}

/** 飘窗：靠墙凸出的一块坐台 + 上面的垫子与抱枕 */
function bayWindow (s) {
  const { x, y, w = 1.7, d = 0.72 } = s
  const parts = []
  // 台体
  parts.push(...box(x, y, w, d, 0, 14, { l: '#efd9c4', r: '#dcc2ab', t: '#f8e9d6' }))
  // 台面软垫
  parts.push(...box(x + 0.04, y + 0.04, w - 0.08, d - 0.08, 14, 18, { l: '#f0c6d4', r: '#e2b0c2', t: '#fbdbe4' }))
  // 两个抱枕
  parts.push(...box(x + 0.12, y + 0.1, 0.34, 0.22, 18, 25, { l: '#fff4f7', r: '#f6e2e8', t: '#fffafb' }))
  parts.push(...box(x + w - 0.5, y + 0.14, 0.3, 0.2, 18, 24, { l: '#cfe0ef', r: '#bcd2e4', t: '#e4eff8' }))
  // 窗（贴在墙上，画在台子上方）
  parts.push({
    d: poly([ip(x + 0.05, y + 0.02, 26), ip(x + w - 0.05, y + 0.02, 26), ip(x + w - 0.05, y + 0.02, 52), ip(x + 0.05, y + 0.02, 52)]),
    fill: '#cfe8f2'
  })
  parts.push({
    d: poly([ip(x + 0.05, y + 0.02, 26), ip(x + w - 0.05, y + 0.02, 26), ip(x + w - 0.05, y + 0.02, 52), ip(x + 0.05, y + 0.02, 52)]),
    fill: 'none', stroke: '#fdf8f2', sw: 2.6
  })
  // 窗中梃
  parts.push({
    d: poly([ip(x + w / 2 - 0.02, y + 0.02, 26), ip(x + w / 2 + 0.02, y + 0.02, 26), ip(x + w / 2 + 0.02, y + 0.02, 52), ip(x + w / 2 - 0.02, y + 0.02, 52)]),
    fill: '#fdf8f2'
  })
  return parts
}

/** 玄关挂钩板：一块横板 + 几枚钩子，挂着包和围巾
 *  face='right'（默认，贴在 y=0 墙上，板沿 x 走）| 'left'（贴在 x=0 墙上，板沿 y 走） */
function coatHooks (s) {
  const { x, y, w = 1.1, z = 26 } = s
  const parts = []
  if (s.face === 'left') {
    parts.push({
      d: poly([ip(x + 0.02, y, z), ip(x + 0.02, y + w, z), ip(x + 0.02, y + w, z + 5), ip(x + 0.02, y, z + 5)]),
      fill: '#e3c2a8'
    })
    for (let i = 0; i < 3; i++) {
      const hy = y + 0.16 + i * ((w - 0.32) / 2)
      const [px, py] = ip(x + 0.05, hy, z + 2)
      parts.push({ d: `M${P([px, py])}v3`, fill: 'none', stroke: '#a98d83', sw: 1.6 })
    }
    // 挂着的包（靠里一端）
    const [bx, by] = ip(x + 0.06, y + 0.18, z)
    parts.push({ d: poly([[bx - 4, by + 2], [bx + 4, by + 2], [bx + 5, by + 12], [bx - 3, by + 12]]), fill: '#c98fa4' })
    // 围巾（靠外一端）
    const [sx, sy] = ip(x + 0.06, y + w - 0.28, z)
    parts.push({ d: poly([[sx - 3, sy + 2], [sx + 3, sy + 2], [sx + 2, sy + 14], [sx - 2, sy + 14]]), fill: '#cfe0ef' })
    return parts
  }
  parts.push({
    d: poly([ip(x, y + 0.02, z), ip(x + w, y + 0.02, z), ip(x + w, y + 0.02, z + 5), ip(x, y + 0.02, z + 5)]),
    fill: '#e3c2a8'
  })
  for (let i = 0; i < 3; i++) {
    const hx = x + 0.16 + i * ((w - 0.32) / 2)
    const [px, py] = ip(hx, y + 0.05, z + 2)
    parts.push({ d: `M${P([px, py])}v3`, fill: 'none', stroke: '#a98d83', sw: 1.6 })
  }
  // 挂着的包
  const [bx, by] = ip(x + 0.2, y + 0.06, z)
  parts.push({ d: poly([[bx - 4, by + 2], [bx + 4, by + 2], [bx + 5, by + 12], [bx - 3, by + 12]]), fill: '#c98fa4' })
  // 围巾
  const [sx, sy] = ip(x + w - 0.28, y + 0.06, z)
  parts.push({ d: poly([[sx - 3, sy + 2], [sx + 3, sy + 2], [sx + 2, sy + 14], [sx - 2, sy + 14]]), fill: '#cfe0ef' })
  return parts
}

/** 晾衣架：两根立杆 + 一道绳 + 三件小衣服 */
function laundry (s) {
  const { x, y, w = 1.7 } = s
  const parts = []
  const [ax, ay] = ip(x, y, 0)
  const [bx, by] = ip(x + w, y, 0)
  parts.push({ d: `M${P([ax, ay])}V${r2(ay - 34)}M${P([bx, by])}V${r2(by - 34)}`, fill: 'none', stroke: '#b09a8c', sw: 2 })
  parts.push({ d: `M${P([ax, ay - 34])}L${P([bx, by - 34])}`, fill: 'none', stroke: '#c9b2a4', sw: 1.2 })
  const cloths = ['#f6c9d5', '#d8e4f0', '#fff3d8']
  for (let i = 0; i < 3; i++) {
    const t = 0.2 + i * 0.28
    const cx = ax + (bx - ax) * t
    const cy = ay - 34 + (by - ay) * t
    parts.push({ d: poly([[cx - 5, cy], [cx + 7, cy], [cx + 6, cy + 12], [cx - 4, cy + 12]]), fill: cloths[i] })
  }
  return parts
}

/** 沙袋：吊在横梁上的一只圆柱袋 */
function punchingBag (s) {
  const { x, y } = s
  const [bx, by] = ip(x + 0.2, y + 0.2, 0)
  return [
    { d: ep(bx, by, 12, 5), fill: 'rgba(96, 74, 92, .16)' },
    { d: `M${P([bx, by - 44])}V${r2(by - 54)}`, fill: 'none', stroke: '#8a7a8c', sw: 2.4 },
    { d: poly([[bx - 9, by - 44], [bx + 9, by - 44], [bx + 9, by - 6], [bx - 9, by - 6]]), fill: '#8a5c6e' },
    { d: poly([[bx - 9, by - 44], [bx - 2, by - 44], [bx - 2, by - 6], [bx - 9, by - 6]]), fill: '#a06d80' },
    { d: ep(bx, by - 44, 9, 3.2), fill: '#6f4a5a' },
    { d: ep(bx, by - 6, 9, 3.2), fill: '#6f4a5a' },
    { d: poly([[bx - 9, by - 38], [bx + 9, by - 38], [bx + 9, by - 36], [bx - 9, by - 36]]), fill: '#f2e6ea' }
  ]
}

/** 毛巾架：一根横杆 + 两条搭着的毛巾 */
function towelRack (s) {
  const { x, y, w = 1.1 } = s
  const [ax, ay] = ip(x, y, 0)
  const [bx, by] = ip(x + w, y, 0)
  return [
    { d: `M${P([ax, ay])}V${r2(ay - 28)}M${P([bx, by])}V${r2(by - 28)}`, fill: 'none', stroke: '#a9929a', sw: 2 },
    { d: `M${P([ax, ay - 26])}L${P([bx, by - 26])}`, fill: 'none', stroke: '#bda8ae', sw: 2.2 },
    { d: poly([[ax + 4, ay - 26], [ax + 16, ay - 26], [ax + 15, ay - 12], [ax + 5, ay - 12]]), fill: '#f4d3dd' },
    { d: poly([[bx - 18, by - 26], [bx - 6, by - 26], [bx - 7, by - 13], [bx - 17, by - 13]]), fill: '#cfe0ef' }
  ]
}

/** 小圆凳 / 懒人坐垫（书店阅读角用） */
function floorCushion (s) {
  const { x, y } = s
  const c = s.c || '#e9c2d0'
  const [bx, by] = ip(x + 0.24, y + 0.24, 0)
  return [
    { d: ep(bx, by, 13, 6.4), fill: 'rgba(96, 74, 92, .12)' },
    { d: poly([[bx - 12, by - 2], [bx + 12, by - 2], [bx + 11, by - 10], [bx - 11, by - 10]]), fill: c },
    { d: ep(bx, by - 10, 12, 5.6), fill: '#f6dae4' },
    { d: ep(bx, by - 2, 12, 5.6), fill: c }
  ]
}

function r2 (n) { return Math.round(n * 10) / 10 }


/* ============================================================
   第三批：小物
   —— 房间的「生活感」全靠这些：书堆、杯子、纸箱、垃圾桶、吊灯、一只猫。
   尺寸都很小，但少了它们，房间就像刚交房的样板间。
   ============================================================ */

/** 地上一摞书（可横可竖，斜着码才有真人的随手感） */
function stackBooks (s) {
  const { x, y, n = 4 } = s
  const parts = []
  const tones = ['#c9556f', '#e0a05c', '#7f9fc9', '#8fb98b', '#b189c4']
  for (let i = 0; i < n; i++) {
    const off = i * 0.035
    const z0 = i * 3.2
    parts.push(...box(x + off, y + off * 0.6, 0.42 - i * 0.02, 0.3, z0, z0 + 3, {
      l: tones[i % tones.length],
      r: tones[(i + 2) % tones.length],
      t: '#fffaf2'
    }))
  }
  return parts
}

/** 桌上的一摞书 + 一个杯子 */
function deskBooks (s) {
  const { x, y, z = 14 } = s
  const parts = []
  parts.push(...box(x, y, 0.34, 0.24, z, z + 2.6, { l: '#c9556f', r: '#b3455e', t: '#fff8ef' }))
  parts.push(...box(x + 0.02, y + 0.02, 0.32, 0.22, z + 2.6, z + 5.0, { l: '#7f9fc9', r: '#6b88b2', t: '#f4f8fd' }))
  parts.push(...box(x + 0.04, y + 0.04, 0.3, 0.2, z + 5.0, z + 7.0, { l: '#e0a05c', r: '#c98b4a', t: '#fffaf0' }))
  // 杯子
  const [cx, cy] = ip(x + 0.44, y + 0.14, z)
  parts.push({ d: ep(cx, cy, 3.4, 1.6), fill: 'rgba(96, 74, 92, .14)' })
  parts.push(...box(x + 0.42, y + 0.1, 0.1, 0.1, z, z + 5, { l: '#fdfaf4', r: '#eee7dd', t: '#fffdf8' }))
  parts.push({ d: ep(cx, cy - 5, 2.6, 1.2), fill: '#f6efe4' })
  parts.push({ d: ep(cx, cy - 5.4, 1.8, 0.8), fill: '#8a6152' })
  return parts
}

/** 单独一个杯子（放桌上、台面上） */
function cup (s) {
  const { x, y, z = 14 } = s
  const [cx, cy] = ip(x, y, z)
  return [
    { d: ep(cx, cy, 3.2, 1.5), fill: 'rgba(96, 74, 92, .12)' },
    ...box(x - 0.05, y - 0.05, 0.1, 0.1, z, z + 5, { l: '#fdfaf4', r: '#eee7dd', t: '#fffdf8' }),
    { d: ep(cx, cy - 5, 2.6, 1.2), fill: '#f6efe4' },
    { d: ep(cx, cy - 5.4, 1.7, 0.75), fill: '#9a6f5c' }
  ]
}

/** 垃圾桶：一个斜口的小桶 + 里头的纸团 */
function trashBin (s) {
  const { x, y } = s
  const [bx, by] = ip(x + 0.16, y + 0.16, 0)
  return [
    { d: ep(bx, by, 8, 3.4), fill: 'rgba(96, 74, 92, .14)' },
    { d: poly([[bx - 7, by], [bx + 7, by], [bx + 6, by - 15], [bx - 6, by - 15]]), fill: '#cbbfc4' },
    { d: poly([[bx - 7, by], [bx - 2, by], [bx - 2, by - 15], [bx - 6, by - 15]]), fill: '#ddd3d7' },
    { d: ep(bx, by - 15, 6, 2.6), fill: '#b8abb1' },
    { d: ep(bx - 1.5, by - 16.4, 2.4, 1.4), fill: '#fdfaf6' }
  ]
}

/** 纸箱堆：便利店后场那种 */
function boxes (s) {
  const { x, y } = s
  const parts = []
  parts.push(...box(x, y, 0.52, 0.42, 0, 17, { l: '#d9b98e', r: '#c4a179', t: '#ecd2ad' }))
  parts.push(...box(x + 0.06, y + 0.05, 0.4, 0.32, 17, 19, { l: '#e5c9a2', r: '#d0b189', t: '#f4e0c2' }))
  parts.push(...box(x + 0.3, y + 0.1, 0.44, 0.36, 0, 13, { l: '#cfae83', r: '#bb9a70', t: '#e3c69d' }))
  // 胶带
  parts.push({ d: poly([ip(x + 0.24, y + 0.42, 8), ip(x + 0.28, y + 0.42, 8), ip(x + 0.28, y + 0.42, 17), ip(x + 0.24, y + 0.42, 17)]), fill: 'rgba(255, 250, 240, .6)' })
  parts.push({ d: poly([ip(x + 0.24, y + 0.4, 17), ip(x + 0.28, y + 0.4, 17), ip(x + 0.28, y + 0.42, 17), ip(x + 0.24, y + 0.42, 17)]), fill: 'rgba(255, 250, 240, .5)' })
  return parts
}

/** 吊灯笼：一根绳 + 一只暖色纸灯笼，下垂到桌面高度 */
function paperLantern (s) {
  const { x, y, z = 58, drop = 16 } = s
  const [bx, by] = ip(x, y, z)
  const cz = by + drop
  return [
    { d: `M${P([bx, by])}V${r2(cz - 7)}`, fill: 'none', stroke: '#a98d83', sw: 1.2 },
    { d: ep(bx, cz, 8, 4), fill: 'rgba(255, 214, 160, .28)' },
    { d: ep(bx, cz, 6.4, 8), fill: '#fbe2b8' },
    { d: ep(bx, cz, 5, 7), fill: '#fff0cf' },
    { d: `M${P([bx - 5.4, cz - 2])}H${r2(bx + 5.4)}M${P([bx - 5.8, cz + 1.6])}H${r2(bx + 5.8)}`, fill: 'none', stroke: 'rgba(200, 150, 100, .35)', sw: 0.9 },
    { d: poly([[bx - 2.4, cz - 8.6], [bx + 2.4, cz - 8.6], [bx + 2.4, cz - 7.2], [bx - 2.4, cz - 7.2]]), fill: '#c9955f' },
    { d: poly([[bx - 2.4, cz + 7.2], [bx + 2.4, cz + 7.2], [bx + 2.4, cz + 8.6], [bx - 2.4, cz + 8.6]]), fill: '#c9955f' }
  ]
}

/** 一只趴着的猫（彩蛋：镇上到处都有猫） */
function cat (s) {
  const { x, y } = s
  const [bx, by] = ip(x + 0.28, y + 0.22, 0)
  const c = s.c || '#e8d6c8'
  return [
    { d: ep(bx, by + 1, 13, 5), fill: 'rgba(96, 74, 92, .14)' },
    // 身子
    { d: ep(bx, by - 4, 12, 6.4), fill: c },
    { d: ep(bx - 2, by - 6, 9, 5), fill: '#f3e6da' },
    // 尾巴
    { d: `M${P([bx + 11, by - 3])}q6 1 5 -4`, fill: 'none', stroke: c, sw: 3.2, 'stroke-linecap': 'round' },
    // 头
    { d: ep(bx - 8, by - 9, 6.2, 5.4), fill: c },
    { d: poly([[bx - 12.4, by - 13], [bx - 10.6, by - 17.6], [bx - 8.6, by - 13.4]]), fill: c },
    { d: poly([[bx - 6.6, by - 13.6], [bx - 4.4, by - 17.4], [bx - 2.8, by - 12.8]]), fill: c },
    { d: ep(bx - 10, by - 9.4, 1.1, 1.4), fill: '#5f4a48' },
    { d: ep(bx - 5.6, by - 9.4, 1.1, 1.4), fill: '#5f4a48' }
  ]
}

/** 小盆栽：比 plant 更小，放窗台、桌角、搁板上 */
function potted (s) {
  const { x, y, z = 0 } = s
  const c = s.c || '#f2a8bd'
  const [bx, by] = ip(x, y, z)
  return [
    { d: ep(bx, by + 1, 6.4, 3), fill: 'rgba(96, 74, 92, .12)' },
    { d: poly([[bx - 4.4, by], [bx + 4.4, by], [bx + 3.4, by - 6.6], [bx - 3.4, by - 6.6]]), fill: '#c9927a' },
    { d: poly([[bx - 4.4, by], [bx - 0.6, by], [bx - 0.6, by - 6.6], [bx - 3.4, by - 6.6]]), fill: '#daa88f' },
    { d: ep(bx, by - 6.6, 3.4, 1.3), fill: '#8f6a58' },
    { d: ep(bx - 1.4, by - 11, 4.4, 4), fill: '#9cbb8e' },
    { d: ep(bx + 2.4, by - 12.4, 3.6, 3.4), fill: '#b3cda4' },
    { d: ep(bx - 2.6, by - 14, 2.2, 2), fill: c }
  ]
}

/** 落地的一小株樱花枝（插在瓶里） */
function vaseBranch (s) {
  const { x, y, z = 0 } = s
  const [bx, by] = ip(x, y, z)
  return [
    { d: ep(bx, by + 1, 5.6, 2.6), fill: 'rgba(96, 74, 92, .12)' },
    { d: poly([[bx - 3.4, by], [bx + 3.4, by], [bx + 2.6, by - 10], [bx - 2.6, by - 10]]), fill: 'rgba(206, 232, 238, .9)' },
    { d: poly([[bx - 3.4, by], [bx - 0.8, by], [bx - 0.6, by - 10], [bx - 2.6, by - 10]]), fill: 'rgba(232, 246, 250, .9)' },
    { d: ep(bx, by - 10, 2.6, 1), fill: '#b9d6de' },
    { d: `M${P([bx, by - 10])}q-4 -8 -8 -11M${P([bx, by - 10])}q4 -7 8 -10`, fill: 'none', stroke: '#8a6152', sw: 1.6 },
    { d: ep(bx - 8, by - 21, 3.6, 3.2), fill: '#f3b4ca' },
    { d: ep(bx + 7.4, by - 20, 3, 2.8), fill: '#f9c8d9' },
    { d: ep(bx - 3.4, by - 24, 2.6, 2.4), fill: '#ffdbe7' }
  ]
}

/* ============================================================
   咖啡馆 / 甜品屋 / 花店（2026-12-14 第一轮）
   ------------------------------------------------------------
   这三套店里，基础件（counter / table / shelf / cup / plant…
   全场通用）直接复用，这里只补「别处长不出来」的那几件。
   ============================================================ */

/** 意式咖啡机：吧台上一块不锈钢疙瘩，双冲煮头 + 蒸汽棒 + 压力表 */
function coffeeMachine (s) {
  const { x, y, z = 22, w = 0.86, d = 0.46 } = s
  const steel = { l: '#cfd6d2', r: '#b3bdb8', t: '#e6ebe7' }
  return [
    ...box(x, y, w, d, z, z + 9, steel),
    // 温杯盘 + 倒扣的两只杯子
    ...box(x + 0.05, y + 0.04, w - 0.1, d - 0.08, z + 9, z + 10.2, { l: '#dde3df', r: '#c6cfc9', t: '#f2f6f2' }),
    ...box(x + 0.13, y + 0.11, 0.13, 0.13, z + 10.2, z + 12.2, { l: '#fffdf8', r: '#f2ece1', t: '#ffffff' }),
    ...box(x + 0.35, y + 0.11, 0.13, 0.13, z + 10.2, z + 12.2, { l: '#fffdf8', r: '#f2ece1', t: '#ffffff' }),
    // 两个冲煮头
    { d: poly([ip(x + 0.09, y + d, z + 4.2), ip(x + 0.3, y + d, z + 4.2), ip(x + 0.3, y + d, z + 6.4), ip(x + 0.09, y + d, z + 6.4)]), fill: '#8d9894' },
    { d: poly([ip(x + 0.43, y + d, z + 4.2), ip(x + 0.64, y + d, z + 4.2), ip(x + 0.64, y + d, z + 6.4), ip(x + 0.43, y + d, z + 6.4)]), fill: '#8d9894' },
    // 接水盘
    { d: poly([ip(x + 0.07, y + d, z + 1.1), ip(x + w - 0.07, y + d, z + 1.1), ip(x + w - 0.07, y + d, z + 2.3), ip(x + 0.07, y + d, z + 2.3)]), fill: '#7f8a86' },
    // 蒸汽棒
    { d: `M${P(ip(x + w - 0.09, y + d - 0.05, z + 5.4))}q5 3 1 8.4`, fill: 'none', stroke: '#9aa5a0', sw: 2 },
    // 压力表
    { d: ep(...ip(x + 0.75, y + d, z + 6.1), 3.2, 3.2), fill: '#f2f4ef' },
    { d: ep(...ip(x + 0.75, y + d, z + 6.1), 2, 2), fill: 'none', stroke: '#8d9894', sw: 0.9 }
  ]
}

/** 磨豆机：豆仓（锥）+ 机身 + 接粉杯 */
function grinder (s) {
  const { x, y, z = 22 } = s
  return [
    ...box(x, y, 0.26, 0.28, z, z + 10.4, { l: '#dfe3de', r: '#c4cbc6', t: '#eef1ed' }),
    // 豆仓：四面收一点，玻璃质感
    { d: poly([ip(x + 0.03, y + 0.24, z + 10.4), ip(x + 0.23, y + 0.24, z + 10.4), ip(x + 0.2, y + 0.24, z + 16.2), ip(x + 0.06, y + 0.24, z + 16.2)]), fill: 'rgba(146, 112, 88, .62)' },
    { d: poly([ip(x + 0.03, y + 0.04, z + 10.4), ip(x + 0.23, y + 0.04, z + 10.4), ip(x + 0.2, y + 0.04, z + 16.2), ip(x + 0.06, y + 0.04, z + 16.2)]), fill: 'rgba(168, 132, 104, .5)' },
    { d: ep(...ip(x + 0.13, y + 0.14, z + 16.2), 5.4, 5.4), fill: '#8a6152' },
    // 豆子堆出来的一个小鼓包
    { d: ep(...ip(x + 0.13, y + 0.14, z + 16.2), 4.2, 4.2), fill: '#a5765e' },
    // 出粉口 + 接粉杯
    ...box(x + 0.04, y + 0.05, 0.17, 0.17, z + 6.6, z + 7.6, { l: '#b3bdb8', r: '#9aa5a0', t: '#cfd6d2' }),
    ...box(x + 0.06, y + 0.07, 0.13, 0.13, z + 3.8, z + 6.4, { l: '#e7dcc9', r: '#d6c8b2', t: '#f4ece0' })
  ]
}

/** 玻璃展示柜：木底座 + 玻璃罩 + 层板上的点心（咖啡馆 / 甜品屋共用） */
function displayCase (s) {
  const { x, y, w = 1.2, d = 0.6 } = s
  const wood = s.c || '#d8b58e'
  const rows = s.rows || 2
  const cake = ['#f7b9c8', '#f6d79c', '#e8c7a0', '#f9dfe6', '#c9d8a8', '#e7b7d4']
  const parts = [
    ...box(x, y, w, d, 0, 9, { l: wood, r: '#bd9874', t: '#e8cfb0' }),
    // 玻璃罩：正面 + 右侧 + 顶面，三层薄色叠出「有厚度」
    { d: poly([ip(x + 0.04, y + d, 9), ip(x + w - 0.04, y + d, 9), ip(x + w - 0.04, y + d, 24), ip(x + 0.04, y + d, 24)]), fill: 'rgba(232, 246, 249, .26)' },
    { d: poly([ip(x + w, y + 0.04, 9), ip(x + w, y + d - 0.04, 9), ip(x + w, y + d - 0.04, 24), ip(x + w, y + 0.04, 24)]), fill: 'rgba(220, 238, 242, .2)' },
    { d: poly([ip(x, y, 24), ip(x + w, y, 24), ip(x + w, y + d, 24), ip(x, y + d, 24)]), fill: 'rgba(238, 249, 251, .32)' },
    // 玻璃上的两道斜反光
    { d: `M${P(ip(x + 0.14, y + d, 23))}L${P(ip(x + 0.44, y + d, 10))}`, fill: 'none', stroke: 'rgba(255, 255, 255, .78)', sw: 3.2 },
    { d: `M${P(ip(x + w * 0.6, y + d, 23))}L${P(ip(x + w * 0.78, y + d, 15.4))}`, fill: 'none', stroke: 'rgba(255, 255, 255, .5)', sw: 2 }
  ]
  for (let r = 0; r < rows; r++) {
    const z = 11 + r * 6.2
    parts.push({ d: poly([ip(x + 0.06, y + d - 0.05, z), ip(x + w - 0.06, y + d - 0.05, z), ip(x + w - 0.06, y + d - 0.05, z + 0.9), ip(x + 0.06, y + d - 0.05, z + 0.9)]), fill: 'rgba(255, 253, 250, .78)' })
    const n = Math.max(3, Math.round(w * 3.4))
    for (let i = 0; i < n; i++) {
      const cx = x + 0.12 + (i + 0.5) * ((w - 0.24) / n)
      const [px, py] = ip(cx, y + d - 0.16, z + 0.9)
      parts.push({ d: ep(px, py - 2.2, 4.4, 2.6), fill: cake[(i + r) % cake.length] })
      parts.push({ d: ep(px, py - 3.3, 4.4, 2.4), fill: 'rgba(255, 255, 255, .3)' })
    }
  }
  // 边框立柱 + 顶沿
  parts.push(...box(x, y, 0.055, d, 9, 24.4, { l: '#c2a07f', r: '#a9856a', t: '#d8b898' }))
  parts.push(...box(x + w - 0.055, y, 0.055, d, 9, 24.4, { l: '#c2a07f', r: '#a9856a', t: '#d8b898' }))
  // 顶沿只留一条压边线，不做整块木顶（会压成凉棚）
  parts.push({ d: poly([ip(x + 0.05, y + d, 24), ip(x + w - 0.05, y + d, 24), ip(x + w - 0.05, y + d, 24.8), ip(x + 0.05, y + d, 24.8)]), fill: '#b9a08a' })
  return parts
}

/** 小圆桌：一根柱脚 + 圆台面（甜品屋两张，和方桌区分开） */
function roundTable (s) {
  const { x, y, r = 0.52, h = 13 } = s
  const top = s.top || '#efdfd0'
  const [cx, cy] = ip(x, y, h)
  return [
    { d: ep(cx, cy + 2.6, r * 24, r * 12), fill: 'rgba(96, 74, 92, .12)' },
    ...box(x - 0.06, y - 0.06, 0.12, 0.12, 0, h - 2.2, { l: '#c39d78', r: '#ab8765', t: '#dcb997' }),
    { d: ep(...ip(x, y, 0.7), 7.6, 3.8), fill: '#a98166' },
    { d: ep(...ip(x, y, h - 2.2), r * 17, r * 8.5), fill: '#c9a183' },
    // 桌沿：先压一层深色椭圆当厚度，再盖台面，圆桌才不是一张贴纸
    { d: ep(cx, cy + 2.4, r * 24, r * 12), fill: '#c8a482' },
    { d: ep(cx, cy, r * 24, r * 12), fill: top },
    { d: ep(cx, cy - 1.4, r * 22.4, r * 11.2), fill: 'rgba(255, 255, 255, .34)' },
    { d: ep(cx, cy + 1.4, r * 24, r * 12), fill: 'none', stroke: 'rgba(150, 110, 90, .32)', sw: 1 }
  ]
}

/** 烘焙架：金属架 + 三层烤盘 + 可颂 */
function bakeRack (s) {
  const { x, y, w = 1.1, d = 0.5, h = 32 } = s
  const metal = { l: '#c9c3b6', r: '#b3ada0', t: '#dcd7ca' }
  const parts = [
    ...box(x, y, 0.05, d, 0, h, metal),
    ...box(x + w - 0.05, y, 0.05, d, 0, h, metal)
  ]
  const rows = s.rows || 3
  for (let r = 0; r < rows; r++) {
    const z = 6 + r * ((h - 9) / rows)
    parts.push(...box(x, y, w, d, z, z + 1.1, { l: '#b9b3a6', r: '#a5a093', t: '#d5d0c3' }))
    for (let i = 0; i < 3; i++) {
      const cx = x + 0.17 + i * ((w - 0.34) / 3)
      const [px, py] = ip(cx, y + d * 0.55, z + 1.1)
      parts.push({ d: ep(px, py - 2, 5.2, 3), fill: '#dfa869' })
      parts.push({ d: ep(px, py - 3.1, 3.9, 2.2), fill: '#eec38b' })
    }
  }
  return parts
}

/** 后厨烤箱：门里有暖光，是甜品屋「后面真的在烤」的证据 */
function oven (s) {
  const { x, y, w = 0.95, d = 0.55 } = s
  return [
    ...box(x, y, w, d, 0, 26, { l: '#dfd8cd', r: '#c8c0b4', t: '#eee7db' }),
    { d: poly([ip(x + 0.08, y + d, 6), ip(x + w - 0.08, y + d, 6), ip(x + w - 0.08, y + d, 20), ip(x + 0.08, y + d, 20)]), fill: 'rgba(92, 76, 68, .58)' },
    { d: poly([ip(x + 0.1, y + d, 9.6), ip(x + w - 0.1, y + d, 9.6), ip(x + w - 0.1, y + d, 17), ip(x + 0.1, y + d, 17)]), fill: 'rgba(255, 206, 138, .58)' },
    { d: poly([ip(x + 0.1, y + d, 21), ip(x + w - 0.1, y + d, 21), ip(x + w - 0.1, y + d, 22.4), ip(x + 0.1, y + d, 22.4)]), fill: '#9aa5a0' },
    ...[0, 1, 2].map((i) => ({ d: ep(...ip(x + 0.2 + i * 0.19, y + d, 3.4), 3, 3), fill: '#8d9894' }))
  ]
}

/** 洗手池：台面 + 盆 + 弯管龙头（花店修枝后洗手用）
 *  z = 台面高度：柜体 0..z，盆口压在 z 上；z=20 是默认（贴地那一版，行为不变）
 *  base:false —— 台面已经有柜体时只画盆和龙头（家用厨房嵌在橱柜上） */
function sink (s) {
  const { x, y, w = 1.05, d = 0.58 } = s
  const t = s.z || 20
  const parts = []
  if (s.base !== false) parts.push(...box(x, y, w, d, 0, t, { l: '#e6e0d4', r: '#cdc6b9', t: '#fffdf6' }))
  parts.push(
    // 盆：台面上挖出的一圈 + 盆底的水
    { d: poly([ip(x + 0.1, y + d, t - 6), ip(x + w - 0.1, y + d, t - 6), ip(x + w - 0.1, y + d, t), ip(x + 0.1, y + d, t)]), fill: '#e9e4d8' },
    { d: poly([ip(x + 0.15, y + 0.16, t - 5.7), ip(x + w - 0.15, y + 0.16, t - 5.7), ip(x + w - 0.15, y + d - 0.13, t - 5.7), ip(x + 0.15, y + d - 0.13, t - 5.7)]), fill: 'rgba(206, 232, 238, .8)' },
    // 龙头
    { d: poly([ip(x + w * 0.48, y + 0.1, t), ip(x + w * 0.48 + 0.06, y + 0.1, t), ip(x + w * 0.48 + 0.06, y + 0.1, t + 7.4), ip(x + w * 0.48, y + 0.1, t + 7.4)]), fill: '#9aa5a0' },
    { d: `M${P(ip(x + w * 0.51, y + 0.1, t + 7.4))}q0 -4.2 -4.2 -4.2`, fill: 'none', stroke: '#9aa5a0', sw: 2.4 },
    { d: ep(...ip(x + w * 0.48, y + 0.1, t + 7.8), 3.6, 1.8), fill: '#8d9894' },
    { d: ep(...ip(x + w * 0.3, y + 0.1, t + 2.4), 2.2, 2.2), fill: '#8d9894' }
  )
  return parts
}

/** 铁皮花桶 + 一捧花（门口一排就是这个） */
function flowerBucket (s) {
  const { x, y } = s
  const c = s.c || '#f3b4ca'
  const [bx, by] = ip(x, y)
  return [
    { d: ep(bx, by + 1, 10, 4.6), fill: 'rgba(96, 74, 92, .14)' },
    // 桶身：上宽下窄 + 一道箍
    { d: poly([[bx - 10, by], [bx + 10, by], [bx + 7.4, by - 19], [bx - 7.4, by - 19]]), fill: '#c3cbc6' },
    { d: poly([[bx - 10, by], [bx - 3.2, by], [bx - 1.8, by - 19], [bx - 7.4, by - 19]]), fill: '#d4dbd5' },
    { d: poly([[bx - 8.2, by - 4], [bx + 8.2, by - 4], [bx + 8.2, by - 5.6], [bx - 8.2, by - 5.6]]), fill: '#aab4ae' },
    { d: ep(bx, by - 19, 7.4, 3), fill: '#8fa39b' },
    // 花：一簇高的、一枝低的，不要均匀撒
    { d: `M${P([bx - 3.4, by - 19])}q-2 -13 -6 -19M${P([bx + 2.4, by - 19])}q1.4 -11 4.6 -16`, fill: 'none', stroke: '#7d9670', sw: 1.6 },
    { d: ep(bx - 9.4, by - 38, 6.6, 5.6), fill: c },
    { d: ep(bx - 13.4, by - 33.4, 5, 4.4), fill: '#f9d3de' },
    { d: ep(bx + 7, by - 35.6, 6, 5), fill: '#ffdbe7' },
    { d: ep(bx + 0.6, by - 41.6, 4.8, 4.2), fill: c },
    { d: ep(bx + 3.6, by - 24, 4.4, 2.8), fill: '#9cbb8e' }
  ]
}

/** 花材层架：两层木架，上层三簇花材、下层三只花桶（成组，不是撒点） */
function flowerRack (s) {
  const { x, y, w = 2.2, d = 0.55 } = s
  const wood = s.c || '#d3b489'
  const greens = ['#9cbb8e', '#8fb884', '#b3cda4']
  const blooms = ['#f3b4ca', '#ffdbe7', '#f7c9d8', '#e8b7d9']
  const parts = [
    ...box(x, y, w, d, 0, 3, { l: '#c9a97f', r: '#b08f68', t: '#dcc09a' }),
    ...box(x, y, w, d * 0.64, 3, 11, { l: wood, r: '#bb9c74', t: '#e3c9a3' }),
    ...box(x, y, w, d * 0.64, 11, 12.2, { l: '#e3c9a3', r: '#c9a97f', t: '#efdcc0' }),
    // 上层箱体退进去一点，层次才分得开
    ...box(x, y, w, d * 0.4, 12.2, 21, { l: wood, r: '#bb9c74', t: '#e3c9a3' }),
    ...box(x, y, w, d * 0.4, 21, 22.2, { l: '#e3c9a3', r: '#c9a97f', t: '#efdcc0' })
  ]
  // 上层：三簇花材（每簇三枝，茎从台面上来，花头挤在一起）
  ;[0.22, 0.96, 1.68].forEach((o, gi) => {
    for (let i = 0; i < 3; i++) {
      const [px, py] = ip(x + o + i * 0.045, y + 0.14, 22.2)
      const lean = (i - 1) * 2.4
      parts.push({ d: `M${P([px, py])}q${lean * 0.4} -7 ${lean} -12`, fill: 'none', stroke: '#7d9670', sw: 1.5 })
      parts.push({ d: ep(px + lean, py - 15 - (i === 1 ? 2.4 : 0), 4, 3.4), fill: blooms[(i + gi) % blooms.length] })
      parts.push({ d: ep(px + lean - 2.4, py - 12.2, 2.6, 2.2), fill: greens[(i + gi) % greens.length] })
    }
  })
  // 下层：三只花桶
  ;[0.38, 1.06, 1.74].forEach((o, i) => {
    const [px, py] = ip(x + o, y + d * 0.52, 12.2)
    parts.push({ d: poly([[px - 6, py], [px + 6, py], [px + 4.6, py - 10], [px - 4.6, py - 10]]), fill: '#c3cbc6' })
    parts.push({ d: ep(px, py - 10, 4.6, 2), fill: '#8fa39b' })
    parts.push({ d: ep(px - 2.2, py - 16, 4.8, 3.8), fill: blooms[i] })
    parts.push({ d: ep(px + 3, py - 14, 3.6, 3), fill: greens[i] })
  })
  return parts
}

/** 包装纸架：两根立柱 + 横杆 + 四卷竖挂的纸 */
function wrapRack (s) {
  const { x, y, w = 0.9 } = s
  const h = s.h || 34
  const c = '#b08a6a'
  const parts = [
    ...box(x, y, 0.07, 0.07, 0, h, { l: c, r: '#96745a', t: '#c9a183' }),
    ...box(x + w, y, 0.07, 0.07, 0, h, { l: c, r: '#96745a', t: '#c9a183' }),
    ...box(x, y, w + 0.07, 0.07, h - 1.4, h, { l: c, r: '#96745a', t: '#d9b48c' }),
    ...box(x, y, w + 0.07, 0.07, 12, 13.4, { l: c, r: '#96745a', t: '#d9b48c' })
  ]
  const rolls = ['#f3c3d0', '#cfe2f4', '#f7e2b8', '#d9e7cf']
  rolls.forEach((col, i) => {
    const rx = x + 0.09 + i * ((w - 0.12) / rolls.length)
    const [bx, by] = ip(rx, y + 0.03, 13.4)
    const top = by - 19 - (i % 2) * 5
    parts.push({ d: poly([[bx - 4.2, by], [bx + 4.2, by], [bx + 4.2, top], [bx - 4.2, top]]), fill: col })
    parts.push({ d: ep(bx, top, 4.2, 1.8), fill: 'rgba(255, 255, 255, .5)' })
    parts.push({ d: ep(bx, by, 4.2, 1.8), fill: 'rgba(120, 96, 80, .22)' })
  })
  return parts
}

/** 台面上的包装纸 / 缎带 / 剪刀：包花工作台上的那摊东西 */
function wrapRoll (s) {
  const { x, y, z = 14 } = s
  const [bx, by] = ip(x, y, z)
  return [
    { d: ep(bx, by - 2.6, 8.4, 3.2), fill: '#f3c3d0' },
    { d: ep(bx, by - 5, 8.4, 3.2), fill: '#f9d9e2' },
    { d: ep(bx + 13, by - 3.4, 5.2, 2.2), fill: '#cfe2f4' },
    { d: ep(bx + 19.4, by - 1.6, 3.4, 1.8), fill: '#f2d38f' },
    { d: `M${P([bx - 12, by - 2])}l7 -2.4M${P([bx - 12, by + 0.6])}l7 2.4`, fill: 'none', stroke: '#9aa5a0', sw: 1.4 }
  ]
}

/** 收银台：矮柜 + 收银机 + 刷卡机 + 一张小票（甜品屋的「柜台」） */
function posDesk (s) {
  const { x, y, w = 1.35, d = 0.58 } = s
  const wood = s.c || '#e6d2c4'
  return [
    ...box(x, y, w, d, 0, 22, { l: wood, r: '#cdb6a8', t: '#fbf3ec' }),
    ...box(x + 0.04, y + 0.04, w - 0.08, d - 0.08, 22, 23, { l: '#fdf7f1', r: '#f0e4da', t: '#fffdfa' }),
    // 收银机（机身 + 斜屏）
    ...box(x + 0.1, y + 0.14, 0.42, 0.3, 23, 28.6, { l: '#e2e6e4', r: '#cbd0ce', t: '#f4f7f5' }),
    ...box(x + 0.16, y + 0.1, 0.3, 0.06, 28.6, 35.4, { l: '#cfe2e6', r: '#b8ccd1', t: '#e8f4f6' }),
    // 刷卡机
    ...box(x + 0.62, y + 0.18, 0.24, 0.22, 23, 25.4, { l: '#dfe3e8', r: '#c7ccd3', t: '#f2f4f7' }),
    // 一张还没扯下来的小票
    { d: poly([ip(x + 0.95, y + 0.2, 23), ip(x + 1.2, y + 0.24, 23), ip(x + 1.19, y + 0.24, 24), ip(x + 0.94, y + 0.2, 24)]), fill: '#fffdf6' }
  ]
}

/* ============================================================
   住宅：玄关 / 餐厨 / 卧室 / 卫浴（第二轮补的功能件）
   ============================================================ */

/** 家用双门冰箱：上下两段门 + 竖向把手 + 门上的便签（别用便利店那台玻璃门货柜） */
function homeFridge (s) {
  const { x, y, w = 0.72, d = 0.68, h = 38 } = s
  const fy = y + d
  return [
    ...box(x, y, w, d, 0, h, { l: '#f8fcfc', r: '#e7f0ef', t: '#fdfefe' }),
    // 冷藏 / 冷冻的横缝
    { d: poly([ip(x, fy, h * 0.62), ip(x + w, fy, h * 0.62), ip(x + w, fy, h * 0.62 - 1), ip(x, fy, h * 0.62 - 1)]), fill: 'rgba(148, 168, 170, .55)' },
    // 两扇门的竖把手
    { d: poly([ip(x + w - 0.14, fy, h * 0.66), ip(x + w - 0.1, fy, h * 0.66), ip(x + w - 0.1, fy, h * 0.94), ip(x + w - 0.14, fy, h * 0.94)]), fill: '#b9c3c4' },
    { d: poly([ip(x + w - 0.14, fy, 3), ip(x + w - 0.1, fy, 3), ip(x + w - 0.1, fy, h * 0.56), ip(x + w - 0.14, fy, h * 0.56)]), fill: '#b9c3c4' },
    // 冰箱贴便签 + 一枚磁扣
    { d: poly([ip(x + 0.1, fy, 27), ip(x + 0.36, fy, 27), ip(x + 0.36, fy, 35), ip(x + 0.1, fy, 35)]), fill: '#fff6cf' },
    { d: poly([ip(x + 0.21, fy, 34.2), ip(x + 0.27, fy, 34.2), ip(x + 0.27, fy, 35.4), ip(x + 0.21, fy, 35.4)]), fill: '#f2a8bd' },
    { d: poly([ip(x + 0.12, fy, 29), ip(x + 0.32, fy, 29), ip(x + 0.32, fy, 29.6), ip(x + 0.12, fy, 29.6)]), fill: 'rgba(150, 140, 120, .35)' },
    // 踢脚
    { d: poly([ip(x + 0.02, fy, 0), ip(x + w - 0.02, fy, 0), ip(x + w - 0.02, fy, 2.4), ip(x + 0.02, fy, 2.4)]), fill: 'rgba(120, 134, 136, .3)' }
  ]
}

/** 橱柜：一串柜体 + 台面 + 三扇门和抽屉（家用厨房的操作台，不是店里那种空箱子） */
function kitchenCounter (s) {
  const { x, y, w = 0.62, d = 1.5 } = s
  const h = s.h || 20
  const body = s.c || '#f0e6d6'
  const fx = x + w
  const n = s.doors || Math.max(2, Math.round(d / 0.55))
  const parts = [
    ...box(x, y, w, d, 2.4, h - 2, { l: body, r: '#ddcfbc', t: '#f6eee1' }),
    // 台面（前后各出一点）
    { d: poly([ip(x - 0.03, y - 0.03, h - 2), ip(x + w + 0.03, y - 0.03, h - 2), ip(x + w + 0.03, y + d + 0.03, h - 2), ip(x - 0.03, y + d + 0.03, h - 2)]), fill: '#fffaf2' },
    { d: poly([ip(x - 0.03, y + d + 0.03, h - 2), ip(x + w + 0.03, y + d + 0.03, h - 2), ip(x + w + 0.03, y + d + 0.03, h), ip(x - 0.03, y + d + 0.03, h)]), fill: '#efe3d2' },
    // 踢脚（柜体缩进去一段，柜子才「站」在地上）
    { d: poly([ip(x + 0.04, y + d, 0), ip(fx - 0.04, y + d, 0), ip(fx - 0.04, y + d, 2.4), ip(x + 0.04, y + d, 2.4)]), fill: 'rgba(150, 124, 100, .22)' }
  ]
  // 正对房间的那面（+x）：上半一道抽屉，下面一扇扇柜门
  for (let i = 0; i < n; i++) {
    const u0 = y + 0.05 + i * ((d - 0.1) / n)
    const u1 = u0 + (d - 0.1) / n - 0.035
    parts.push({ d: poly([ip(fx, u0, h - 5.6), ip(fx, u1, h - 5.6), ip(fx, u1, h - 3.4), ip(fx, u0, h - 3.4)]), fill: 'rgba(255, 252, 246, .5)' })
    parts.push({ d: poly([ip(fx, u0, 3.6), ip(fx, u1, 3.6), ip(fx, u1, h - 6.4), ip(fx, u0, h - 6.4)]), fill: 'rgba(255, 252, 246, .62)' })
    parts.push({ d: `M${P(ip(fx, u1, 3.6))}L${P(ip(fx, u1, h - 6.4))}`, fill: 'none', stroke: 'rgba(160, 132, 108, .32)', sw: 0.9 })
    parts.push({ d: poly([ip(fx, u1 - 0.1, h - 7.6), ip(fx, u1 - 0.05, h - 7.6), ip(fx, u1 - 0.05, h - 6.6), ip(fx, u1 - 0.1, h - 6.6)]), fill: '#b08b6a' })
  }
  return parts
}

/** 灶台：嵌在台面上的双口灶（面板 + 火盖 + 十字锅架 + 旋钮） */
function stove (s) {
  const { x, y, w = 0.6, d = 0.55 } = s
  const z = s.z || 20
  const parts = [
    ...box(x, y, w, d, z, z + 1.8, { l: '#4b4850', r: '#3a373f', t: '#5c5962' }),
    { d: poly([ip(x + 0.03, y + d, z + 1.9), ip(x + w - 0.03, y + d, z + 1.9), ip(x + w - 0.03, y + d, z + 2.6), ip(x + 0.03, y + d, z + 2.6)]), fill: 'rgba(198, 192, 202, .22)' }
  ]
  ;[[0.3, 0.3], [0.7, 0.7]].forEach(([fx, fy]) => {
    const [px, py] = ip(x + w * fx, y + d * fy, z + 2.2)
    parts.push({ d: ep(px, py, 4.4, 2.2), fill: '#2e2b33' })
    parts.push({ d: ep(px, py, 2.8, 1.4), fill: '#77707d' })
    parts.push({ d: ep(px, py, 1.1, 0.55), fill: '#c9b3a8' })
    parts.push({ d: `M${px - 4.6} ${py}H${px + 4.6}M${px} ${py - 2.3}V${py + 2.3}`, fill: 'none', stroke: '#26232a', sw: 1.1 })
  })
  ;[0.26, 0.5, 0.74].forEach((f) => {
    const [kx, ky] = ip(x + w * f, y + d, z + 2.4)
    parts.push({ d: ep(kx, ky, 1.9, 1.5), fill: '#dccab4' })
  })
  return parts
}

/** 抽油烟机：机体 + 滤网 + 一直通到顶的排风管（挂在灶台正上方） */
function rangeHood (s) {
  const { x, y, w = 0.62, d = 0.6 } = s
  const z = s.z || 34
  return [
    // 下端外张的那圈
    { d: poly([ip(x - 0.03, y - 0.03, z - 2), ip(x + w + 0.03, y - 0.03, z - 2), ip(x + w + 0.03, y + d + 0.03, z - 2), ip(x - 0.03, y + d + 0.03, z - 2)]), fill: '#eef2f1' },
    { d: poly([ip(x - 0.03, y + d + 0.03, z - 2), ip(x + w + 0.03, y + d + 0.03, z - 2), ip(x + w + 0.03, y + d + 0.03, z - 0.6), ip(x - 0.03, y + d + 0.03, z - 0.6)]), fill: '#d7dcdb' },
    ...box(x, y, w, d, z - 0.6, z + 6.4, { l: '#dfe4e3', r: '#cbd1d0', t: '#eef2f1' }),
    // 滤网
    { d: poly([ip(x + 0.06, y + d - 0.09, z - 1.9), ip(x + w - 0.06, y + d - 0.09, z - 1.9), ip(x + w - 0.06, y + d - 0.09, z - 0.8), ip(x + 0.06, y + d - 0.09, z - 0.8)]), fill: 'rgba(138, 148, 148, .3)' },
    // 排风管：一路顶到天花板
    ...box(x + w / 2 - 0.13, y + d / 2 - 0.13, 0.26, 0.26, z + 6.4, 64, { l: '#e3e8e7', r: '#d2d8d7', t: '#eef2f1' }),
    // 照明
    { d: ep(...ip(x + w * 0.28, y + d * 0.34, z - 2.2), 4.2, 1.9), fill: 'rgba(255, 232, 176, .55)' },
    { d: ep(...ip(x + w * 0.72, y + d * 0.68, z - 2.2), 4.2, 1.9), fill: 'rgba(255, 232, 176, .4)' }
  ]
}

/** 吊柜：挂在墙上的柜子（浮在台面上方，门朝房间） */
function upperCabinet (s) {
  const { x, y, w = 0.32, d = 1 } = s
  const z = s.z || 40
  const h = s.h || 13
  const parts = [...box(x, y, w, d, z, z + h, { l: '#ece1d1', r: '#dbccb8', t: '#f7efe2' })]
  for (let i = 0; i < 2; i++) {
    const u0 = y + 0.04 + i * ((d - 0.08) / 2)
    const u1 = u0 + (d - 0.08) / 2 - 0.03
    parts.push({ d: poly([ip(x + w, u0, z + 1.6), ip(x + w, u1, z + 1.6), ip(x + w, u1, z + h - 1.6), ip(x + w, u0, z + h - 1.6)]), fill: 'rgba(255, 252, 246, .6)' })
    parts.push({ d: poly([ip(x + w, u1 - 0.085, z + 3), ip(x + w, u1 - 0.035, z + 3), ip(x + w, u1 - 0.035, z + 6.4), ip(x + w, u1 - 0.085, z + 6.4)]), fill: '#b08b6a' })
  }
  return parts
}

/** 电饭煲：小圆角机身 + 圆盖 + 保温灯（放在冰箱顶或台面上） */
function riceCooker (s) {
  const { x, y } = s
  const z = s.z || 0
  const [cx, cy] = ip(x + 0.17, y + 0.15, z + 8)
  return [
    ...box(x, y, 0.34, 0.3, z, z + 8, { l: '#fdfcf8', r: '#efe9dd', t: '#fffefa' }),
    { d: ep(cx, cy, 6.4, 2.2), fill: '#f3eee3' },
    { d: ep(cx, cy + 0.7, 4.6, 1.5), fill: '#fbf9f3' },
    { d: ep(cx, cy - 0.3, 1.4, 0.7), fill: '#cbbfae' },
    // 前脸：显示条 + 一枚保温灯
    { d: poly([ip(x + 0.05, y + 0.3, z + 4.2), ip(x + 0.29, y + 0.3, z + 4.2), ip(x + 0.29, y + 0.3, z + 5.6), ip(x + 0.05, y + 0.3, z + 5.6)]), fill: 'rgba(122, 132, 122, .22)' },
    { d: ep(...ip(x + 0.24, y + 0.3, z + 4.9), 1.15, 0.85), fill: '#e8a0a8' }
  ]
}

/** 碗碟：一摞盘子 + 一只碗 + 一双筷子 */
function dishStack (s) {
  const { x, y } = s
  const z = s.z || 0
  const [cx, cy] = ip(x + 0.22, y + 0.22, z)
  return [
    { d: ep(cx, cy, 6.6, 2.8), fill: '#f6f2ea' },
    { d: ep(cx, cy - 0.9, 6.6, 2.8), fill: '#fffdf9' },
    { d: ep(cx, cy - 1.8, 6.6, 2.8), fill: '#f2ede3' },
    { d: ep(cx, cy - 2.9, 5.6, 2.4), fill: '#fdfbf6' },
    // 碗
    { d: poly([[cx - 4.2, cy - 3.8], [cx + 4.2, cy - 3.8], [cx + 2.4, cy - 7.8], [cx - 2.4, cy - 7.8]]), fill: '#f7f3ea' },
    { d: ep(cx, cy - 7.8, 2.4, 0.9), fill: '#e8e0d2' },
    // 筷子
    { d: `M${cx + 4.4} ${cy - 1}L${cx + 11} ${cy - 4.4}M${cx + 5.2} ${cy - 0.3}L${cx + 11.8} ${cy - 3.6}`, fill: 'none', stroke: '#c9a06a', sw: 1.1 }
  ]
}

/** 衣柜：高柜 + 两扇门 + 长把手（门朝房间，靠隔墙站） */
function wardrobe (s) {
  const { x, y, w = 0.58, d = 1.55, h = 42 } = s
  const c = s.c || '#e6d0b8'
  const fx = x + w
  const parts = [
    ...box(x, y, w, d, 0, h, { l: c, r: '#cdb49a', t: '#f2e0ca' }),
    { d: poly([ip(x, y + d, h - 2), ip(fx, y + d, h - 2), ip(fx, y + d, h), ip(x, y + d, h)]), fill: '#f2e0ca' },
    // 门缝
    { d: `M${P(ip(fx, y + d / 2, 2))}L${P(ip(fx, y + d / 2, h - 2))}`, fill: 'none', stroke: 'rgba(150, 118, 92, .45)', sw: 1.1 },
    // 两扇门（+x 面）
    { d: poly([ip(fx, y + 0.05, 2), ip(fx, y + d / 2 - 0.03, 2), ip(fx, y + d / 2 - 0.03, h - 2.6), ip(fx, y + 0.05, h - 2.6)]), fill: 'rgba(255, 252, 246, .5)' },
    { d: poly([ip(fx, y + d / 2 + 0.03, 2), ip(fx, y + d - 0.05, 2), ip(fx, y + d - 0.05, h - 2.6), ip(fx, y + d / 2 + 0.03, h - 2.6)]), fill: 'rgba(255, 252, 246, .5)' },
    // 长把手（竖着，两扇门内侧各一根）
    { d: poly([ip(fx, y + d / 2 - 0.1, h * 0.42), ip(fx, y + d / 2 - 0.05, h * 0.42), ip(fx, y + d / 2 - 0.05, h * 0.72), ip(fx, y + d / 2 - 0.1, h * 0.72)]), fill: '#b08b6a' },
    { d: poly([ip(fx, y + d / 2 + 0.05, h * 0.42), ip(fx, y + d / 2 + 0.1, h * 0.42), ip(fx, y + d / 2 + 0.1, h * 0.72), ip(fx, y + d / 2 + 0.05, h * 0.72)]), fill: '#b08b6a' },
    // 门缝里露一角衣服
    { d: poly([ip(fx, y + 0.24, 2.6), ip(fx, y + 0.62, 2.6), ip(fx, y + 0.62, 12), ip(fx, y + 0.24, 12)]), fill: '#cfe0ef' }
  ]
  return parts
}

/** 床头柜：小抽屉柜 + 旋钮 + 台上摊一本睡前书 */
function nightstand (s) {
  const { x, y, w = 0.44, d = 0.42 } = s
  const h = s.h || 14
  return [
    ...box(x, y, w, d, 0, h, { l: '#e3c9ae', r: '#cfb191', t: '#f4e2cc' }),
    { d: poly([ip(x + w, y + 0.04, 2.4), ip(x + w, y + d - 0.04, 2.4), ip(x + w, y + d - 0.04, h - 4.2), ip(x + w, y + 0.04, h - 4.2)]), fill: 'rgba(255, 252, 246, .58)' },
    { d: `M${P(ip(x + w, y + 0.04, h - 4.2))}L${P(ip(x + w, y + d - 0.04, h - 4.2))}`, fill: 'none', stroke: 'rgba(160, 130, 104, .4)', sw: 0.9 },
    { d: ep(...ip(x + w, y + d / 2, h - 7.2), 1.5, 1.1), fill: '#b08b6a' },
    // 台上：一本书 + 眼镜
    { d: poly([ip(x + 0.06, y + 0.08, h + 0.9), ip(x + 0.28, y + 0.08, h + 1.5), ip(x + 0.3, y + 0.3, h + 1.5), ip(x + 0.08, y + 0.3, h + 0.9)]), fill: '#dfe9f4' },
    { d: `M${P(ip(x + 0.34, y + 0.12, h + 1.4))}h0.06`, fill: 'none', stroke: '#8d7f92', sw: 1.2 }
  ]
}

/** 叠好的衣物：三件错开一摞 + 旁边一双袜子 */
function foldedClothes (s) {
  const { x, y } = s
  const z = s.z || 0
  const cols = [['#fbd3de', '#f3bccb'], ['#cfe0ef', '#bcd2e4'], ['#f6e6c0', '#ead6a8']]
  const parts = []
  cols.forEach(([a, b], i) => {
    const ox = i * 0.02
    const oy = i * 0.015
    const zz = z + i * 2.6
    parts.push(
      { d: poly([ip(x + ox, y + oy, zz), ip(x + 0.5 + ox, y + oy, zz), ip(x + 0.5 + ox, y + oy, zz + 2.4), ip(x + ox, y + oy, zz + 2.4)]), fill: a },
      { d: poly([ip(x + 0.5 + ox, y + oy, zz), ip(x + 0.5 + ox, y + 0.36 + oy, zz), ip(x + 0.5 + ox, y + 0.36 + oy, zz + 2.4), ip(x + 0.5 + ox, y + oy, zz + 2.4)]), fill: b },
      { d: poly([ip(x + ox, y + oy, zz + 2.4), ip(x + 0.5 + ox, y + oy, zz + 2.4), ip(x + 0.5 + ox, y + 0.36 + oy, zz + 2.4), ip(x + ox, y + 0.36 + oy, zz + 2.4)]), fill: a }
    )
  })
  // 袜子
  const [sx, sy] = ip(x + 0.56, y + 0.3, z)
  parts.push({ d: poly([[sx, sy], [sx + 9, sy], [sx + 9, sy - 4], [sx, sy - 4]]), fill: '#fff4f7' })
  parts.push({ d: poly([[sx + 1, sy - 4.4], [sx + 10, sy - 4.4], [sx + 10, sy - 8.4], [sx + 1, sy - 8.4]]), fill: '#fbe4ea' })
  return parts
}

/** 鞋柜：三扇百叶门 + 台面小托盘（玄关那块矮柜） */
function shoeCabinet (s) {
  const { x, y, w = 0.42, d = 0.78 } = s
  const h = s.h || 19
  const fx = x + w
  const parts = [
    ...box(x, y, w, d, 0, h, { l: '#e9d6bd', r: '#d5bb9c', t: '#f6e8d4' }),
    { d: poly([ip(x, y + d, h - 1.6), ip(fx, y + d, h - 1.6), ip(fx, y + d, h), ip(x, y + d, h)]), fill: '#f6e8d4' }
  ]
  for (let i = 0; i < 3; i++) {
    const u0 = y + 0.05 + i * ((d - 0.1) / 3)
    const u1 = u0 + (d - 0.1) / 3 - 0.03
    parts.push({ d: poly([ip(fx, u0, 2.4), ip(fx, u1, 2.4), ip(fx, u1, h - 3.4), ip(fx, u0, h - 3.4)]), fill: 'rgba(255, 252, 246, .5)' })
    // 百叶：四道横条
    for (let k = 0; k < 4; k++) {
      const zz = 4.4 + k * ((h - 9.4) / 4)
      parts.push({ d: `M${P(ip(fx, u0 + 0.03, zz))}L${P(ip(fx, u1 - 0.03, zz))}`, fill: 'none', stroke: 'rgba(150, 118, 92, .3)', sw: 0.9 })
    }
  }
  // 台面：木托盘 + 钥匙 + 一小盆
  parts.push({ d: poly([ip(x + 0.06, y + 0.1, h + 0.3), ip(fx - 0.05, y + 0.1, h + 0.3), ip(fx - 0.05, y + 0.4, h + 0.3), ip(x + 0.06, y + 0.4, h + 0.3)]), fill: '#c9a183' })
  parts.push({ d: `M${P(ip(x + 0.1, y + 0.22, h + 1))}h0.14M${P(ip(x + 0.12, y + 0.28, h + 1))}h0.1`, fill: 'none', stroke: '#8d7f92', sw: 1.1 })
  return parts
}

/** 拖鞋：门口一双（摆得有点歪才像真脱下来的） */
function slippers (s) {
  const { x, y } = s
  const z = s.z || 0.6
  const [ax, ay] = ip(x, y, z)
  const [bx, by] = ip(x + 0.2, y + 0.16, z)
  return [
    { d: ep(ax, ay, 7.6, 3.4), fill: '#f4b8c8' },
    { d: ep(ax, ay - 1.4, 6, 2.4), fill: '#ffdce6' },
    { d: `M${ax - 4} ${ay - 2.6}q4 -3.2 8 0`, fill: 'none', stroke: '#e0a3b4', sw: 1.6 },
    { d: ep(bx, by, 7.6, 3.4), fill: '#eeb2c3' },
    { d: ep(bx, by - 1.4, 6, 2.4), fill: '#ffe3ec' },
    { d: `M${bx - 4} ${by - 2.6}q4 -3.2 8 0`, fill: 'none', stroke: '#d895a6', sw: 1.6 }
  ]
}

/** 伞架：铁皮筒 + 两把收着的伞（一把歪着靠在墙边） */
function umbrellaStand (s) {
  const { x, y } = s
  const [bx, by] = ip(x, y)
  return [
    { d: ep(bx, by + 1, 8, 3.6), fill: 'rgba(96, 74, 92, .14)' },
    { d: poly([[bx - 8, by], [bx + 8, by], [bx + 6.4, by - 17], [bx - 6.4, by - 17]]), fill: '#b8c3c0' },
    { d: poly([[bx - 8, by], [bx - 2.4, by], [bx - 1.6, by - 17], [bx - 6.4, by - 17]]), fill: '#c8d2cf' },
    { d: ep(bx, by - 17, 6.4, 2.4), fill: '#8fa19d' },
    // 两把伞：伞面收成细长一条 + 弯手柄
    { d: poly([[bx - 4.4, by - 14], [bx - 1.6, by - 14], [bx - 0.6, by - 44], [bx - 3.4, by - 44]]), fill: '#8fa6c9' },
    { d: `M${bx - 2} ${by - 44}q0 -5 4 -4.4`, fill: 'none', stroke: '#6f5744', sw: 1.8 },
    { d: poly([[bx + 1.4, by - 14], [bx + 4, by - 14], [bx + 5.4, by - 40], [bx + 2.8, by - 40]]), fill: '#e0a3b4' },
    { d: `M${bx + 4} ${by - 40}q0 -4.6 3.6 -4`, fill: 'none', stroke: '#6f5744', sw: 1.8 }
  ]
}

/** 洗手台：柜体 + 台盆 + 龙头 + 上方的镜子（卫浴靠墙那一套） */
function vanity (s) {
  const { x, y, w = 1, d = 0.52 } = s
  const h = s.h || 17
  const fy = y + d
  const parts = [
    ...box(x, y, w, d, 0, h, { l: '#f6f1e8', r: '#e4ddcf', t: '#fffdf8' }),
    // 两扇柜门（+y 面）
    { d: poly([ip(x + 0.05, fy, 2.4), ip(x + w / 2 - 0.03, fy, 2.4), ip(x + w / 2 - 0.03, fy, h - 4.4), ip(x + 0.05, fy, h - 4.4)]), fill: 'rgba(255, 252, 246, .6)' },
    { d: poly([ip(x + w / 2 + 0.03, fy, 2.4), ip(x + w - 0.05, fy, 2.4), ip(x + w - 0.05, fy, h - 4.4), ip(x + w / 2 + 0.03, fy, h - 4.4)]), fill: 'rgba(255, 252, 246, .6)' },
    { d: `M${P(ip(x + w / 2, fy, 2.4))}L${P(ip(x + w / 2, fy, h - 4.4))}`, fill: 'none', stroke: 'rgba(160, 130, 104, .35)', sw: 1 },
    // 台盆
    { d: ep(...ip(x + w / 2, y + d * 0.56, h), 10, 4), fill: '#fffdf8' },
    { d: ep(...ip(x + w / 2, y + d * 0.56, h + 0.4), 7.4, 2.9), fill: 'rgba(206, 232, 238, .9)' },
    // 龙头
    { d: poly([ip(x + w / 2 + 0.06, y + 0.07, h), ip(x + w / 2 + 0.12, y + 0.07, h), ip(x + w / 2 + 0.12, y + 0.07, h + 6.2), ip(x + w / 2 + 0.06, y + 0.07, h + 6.2)]), fill: '#9aa5a0' },
    { d: `M${P(ip(x + w / 2 + 0.09, y + 0.07, h + 6.2))}q0 -4 -4 -4`, fill: 'none', stroke: '#9aa5a0', sw: 2.2 },
    // 镜子：贴在墙上，镜面留一道斜反光
    { d: poly([ip(x + 0.12, y + 0.04, h + 8), ip(x + w - 0.12, y + 0.04, h + 8), ip(x + w - 0.12, y + 0.04, h + 28), ip(x + 0.12, y + 0.04, h + 28)]), fill: '#cfe4ea' },
    { d: poly([ip(x + 0.12, y + 0.04, h + 8), ip(x + w - 0.12, y + 0.04, h + 8), ip(x + w - 0.12, y + 0.04, h + 28), ip(x + 0.12, y + 0.04, h + 28)]), fill: 'none', stroke: '#fdf8f2', sw: 2.4 },
    { d: poly([ip(x + 0.18, y + 0.05, h + 26.4), ip(x + 0.34, y + 0.05, h + 26.4), ip(x + 0.2, y + 0.05, h + 9), ip(x + 0.1, y + 0.05, h + 9)]), fill: 'rgba(255, 255, 255, .5)' },
    // 镜子下面的小搁板：漱口杯 + 牙刷
    { d: poly([ip(x + w - 0.4, y + 0.04, h + 6.6), ip(x + w - 0.1, y + 0.04, h + 6.6), ip(x + w - 0.1, y + 0.26, h + 6.6), ip(x + w - 0.4, y + 0.26, h + 6.6)]), fill: '#d9b48c' },
    { d: poly([ip(x + w - 0.34, y + 0.12, h + 6.6), ip(x + w - 0.26, y + 0.12, h + 6.6), ip(x + w - 0.26, y + 0.12, h + 10.2), ip(x + w - 0.34, y + 0.12, h + 10.2)]), fill: '#cfe0ef' }
  ]
  return parts
}

/** 马桶：水箱 + 便座 + 盖子 + 冲水键（水箱 0.8m，便座 0.4m，别做成一个大白桶） */
function toilet (s) {
  const { x, y, w = 0.6, d = 0.74 } = s
  const mx = x + w / 2
  const my = y + 0.22 + (d - 0.26) / 2
  const parts = [
    // 水箱（贴墙）
    ...box(x + 0.02, y, w - 0.04, 0.22, 0, 16, { l: '#fdfcf8', r: '#efece4', t: '#ffffff' }),
    { d: poly([ip(x + 0.1, y, 16), ip(x + w - 0.1, y, 16), ip(x + w - 0.1, y + 0.07, 16), ip(x + 0.1, y + 0.07, 16)]), fill: '#e3ded3' },
    { d: ep(...ip(x + w - 0.19, y + 0.11, 16.4), 1.5, 0.8), fill: '#bcc4c6' },
    // 便座底座
    ...box(x + 0.09, y + 0.22, w - 0.18, d - 0.26, 0, 8, { l: '#fdfcf8', r: '#efece4', t: '#ffffff' }),
    // 盖（椭圆压在上面）
    { d: ep(...ip(mx, my, 8.4), 8.4, 3.6), fill: '#fdfbf7' },
    { d: ep(...ip(mx, my, 8.8), 6.4, 2.7), fill: '#f4f1e9' },
    { d: ep(...ip(mx, my, 8.4), 8.4, 3.6), fill: 'none', stroke: 'rgba(160, 150, 140, .3)', sw: 0.9 },
    // 侧面的冲水把手
    { d: poly([ip(x + w - 0.02, y + 0.3, 10), ip(x + w - 0.02, y + 0.42, 10), ip(x + w - 0.02, y + 0.42, 12.4), ip(x + w - 0.02, y + 0.3, 12.4)]), fill: '#bcc4c6' }
  ]
  return parts
}

/** 淋浴：底盘 + 两面玻璃 + 花洒立杆 + 角架上的瓶子 */
function shower (s) {
  const { x, y, w = 0.95, d = 1.2 } = s
  const g = 'rgba(206, 232, 238, .26)'
  const frame = '#dfe6e4'
  const parts = [
    // 底盘
    ...box(x, y, w, d, 0, 3, { l: '#f2f5f3', r: '#e2e7e4', t: '#fbfdfc' }),
    { d: poly([ip(x + 0.06, y + 0.06, 3.1), ip(x + w - 0.06, y + 0.06, 3.1), ip(x + w - 0.06, y + d - 0.06, 3.1), ip(x + 0.06, y + d - 0.06, 3.1)]), fill: 'rgba(210, 230, 234, .5)' },
    { d: ep(...ip(x + w / 2, y + d / 2, 3.2), 3, 1.5), fill: '#c6cfcc' },
    // 玻璃：迎面（+y）一块，留出左边的门口；右侧（+x）一块
    { d: poly([ip(x + 0.42, y + d, 3), ip(x + w, y + d, 3), ip(x + w, y + d, 44), ip(x + 0.42, y + d, 44)]), fill: g },
    { d: poly([ip(x + w, y, 3), ip(x + w, y + d, 3), ip(x + w, y + d, 44), ip(x + w, y, 44)]), fill: g },
    // 玻璃框：上下沿 + 竖边
    { d: poly([ip(x + 0.42, y + d, 42.6), ip(x + w, y + d, 42.6), ip(x + w, y + d, 44), ip(x + 0.42, y + d, 44)]), fill: frame },
    { d: poly([ip(x + 0.42, y + d, 3), ip(x + w, y + d, 3), ip(x + w, y + d, 4.4), ip(x + 0.42, y + d, 4.4)]), fill: frame },
    { d: poly([ip(x + 0.42, y + d, 3), ip(x + 0.46, y + d, 3), ip(x + 0.46, y + d, 44), ip(x + 0.42, y + d, 44)]), fill: frame },
    { d: poly([ip(x + w, y, 3), ip(x + w, y + d, 3), ip(x + w, y + d, 4.4), ip(x + w, y, 4.4)]), fill: frame },
    // 花洒：立杆 + 顶喷 + 手持
    { d: poly([ip(x + w - 0.12, y + 0.12, 3), ip(x + w - 0.08, y + 0.12, 3), ip(x + w - 0.08, y + 0.12, 52), ip(x + w - 0.12, y + 0.12, 52)]), fill: '#b9c4c2' },
    { d: `M${P(ip(x + w - 0.1, y + 0.12, 52))}q-0.1 -0.1 -0.4 0`, fill: 'none', stroke: '#b9c4c2', sw: 2.6 },
    { d: ep(...ip(x + w - 0.42, y + 0.14, 51), 6, 2.4), fill: '#aab5b3' },
    { d: ep(...ip(x + w - 0.42, y + 0.14, 50.2), 4.6, 1.6), fill: '#8e9a98' },
    { d: poly([ip(x + w - 0.16, y + 0.1, 26), ip(x + w - 0.12, y + 0.1, 26), ip(x + w - 0.12, y + 0.1, 34), ip(x + w - 0.16, y + 0.1, 34)]), fill: '#c6d0ce' },
    // 角架 + 两瓶洗护
    { d: poly([ip(x + w - 0.4, y + 0.08, 30), ip(x + w - 0.06, y + 0.08, 30), ip(x + w - 0.06, y + 0.34, 30), ip(x + w - 0.4, y + 0.34, 30)]), fill: '#dfe6e4' },
    { d: poly([ip(x + w - 0.36, y + 0.14, 30), ip(x + w - 0.28, y + 0.14, 30), ip(x + w - 0.28, y + 0.14, 38), ip(x + w - 0.36, y + 0.14, 38)]), fill: '#b7c9d9' },
    { d: poly([ip(x + w - 0.24, y + 0.16, 30), ip(x + w - 0.16, y + 0.16, 30), ip(x + w - 0.16, y + 0.16, 36.4), ip(x + w - 0.24, y + 0.16, 36.4)]), fill: '#e3b7c4' }
  ]
  return parts
}

/** 洗衣机：白机身 + 顶部控制面板 + 圆形前开门 */
function washer (s) {
  const { x, y, w = 0.68, d = 0.66 } = s
  const h = s.h || 18
  const fy = y + d
  const [cx, cy] = ip(x + w / 2, fy, h * 0.42)
  return [
    ...box(x, y, w, d, 0, h, { l: '#fbfcfd', r: '#e9eef1', t: '#ffffff' }),
    // 控制面板
    { d: poly([ip(x + 0.04, fy, h - 6.4), ip(x + w - 0.04, fy, h - 6.4), ip(x + w - 0.04, fy, h - 1.6), ip(x + 0.04, fy, h - 1.6)]), fill: 'rgba(220, 228, 232, .8)' },
    { d: ep(...ip(x + w - 0.16, fy, h - 4), 3.2, 2), fill: '#cbd4d9' },
    { d: ep(...ip(x + w - 0.16, fy, h - 4), 1.5, 0.9), fill: '#9fb0b7' },
    { d: poly([ip(x + 0.1, fy, h - 5.4), ip(x + 0.34, fy, h - 5.4), ip(x + 0.34, fy, h - 3.4), ip(x + 0.1, fy, h - 3.4)]), fill: 'rgba(120, 150, 165, .45)' },
    // 圆形前开门：外框 + 玻璃 + 里面的滚筒
    { d: ep(cx, cy, 7.4, 6), fill: '#e6ebee' },
    { d: ep(cx, cy, 6.4, 5.2), fill: '#c3ced3' },
    { d: ep(cx, cy, 5.2, 4.1), fill: '#dce7ea' },
    { d: ep(cx, cy + 0.6, 3.8, 2.9), fill: 'rgba(168, 190, 198, .55)' },
    // 门把手
    { d: poly([ip(x + w - 0.1, fy, h * 0.42 - 2.4), ip(x + w - 0.04, fy, h * 0.42 - 2.4), ip(x + w - 0.04, fy, h * 0.42 + 2.4), ip(x + w - 0.1, fy, h * 0.42 + 2.4)]), fill: '#b9c4c8' },
    // 洗衣液罐（摆在顶上，缩小画面也认得出是洗衣机）
    { d: poly([ip(x + 0.12, y + 0.16, h + 0.4), ip(x + 0.3, y + 0.16, h + 0.4), ip(x + 0.3, y + 0.16, h + 6.4), ip(x + 0.12, y + 0.16, h + 6.4)]), fill: '#cfe0ef' }
  ]
}

const DRAW = {
  sofa, table, rug, chair, plant, cushion, bed, desk, lamp, shelf,
  windowWall, poster, blackboard, counter, register, fridge,
  schoolDesk, podium, lockers, matRow, dummy, gearRack,
  dumbbellRack, treadmill, gymBench, barbell, waterStation,
  benchLong, ticketMachine, stoneTable, stoneStool, stoneLantern,
  wishRack, fence, swing, flowerBed,
  tvWall, floorLamp, deskLamp, bayWindow, coatHooks, laundry, punchingBag, towelRack, floorCushion,
  stackBooks, deskBooks, cup, trashBin, boxes, paperLantern, cat, potted, vaseBranch,
  // 咖啡馆 / 甜品屋 / 花店
  coffeeMachine, grinder, displayCase, roundTable, bakeRack, oven,
  sink, flowerBucket, flowerRack, wrapRack, wrapRoll, posDesk,
  // 住宅：玄关 / 餐厨 / 卧室 / 卫浴
  homeFridge, kitchenCounter, stove, rangeHood, upperCabinet, riceCooker, dishStack,
  wardrobe, nightstand, foldedClothes, shoeCabinet, slippers, umbrellaStand,
  vanity, toilet, shower, washer
}

export function drawProp (p) {
  const fn = DRAW[p.type]
  if (!fn) return []
  return fn(p)
}

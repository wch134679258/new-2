// ============================================================
//  樱花小镇 · 地点 ↔ 属性
// ------------------------------------------------------------
//  七项属性各自要有一个「能稳定刷」的地方，否则面板里的数字
//  就只是摆设。这张表就是唯一口径：UI（属性面板的「成长来源」）
//  和实际发属性的地方都从这里读，改一处不会两边打架。
//
//  ⚠ 数值不在这里写死：gains 从 useActions 的 ACTIONS 里取。
//    以前两处各写一份（面板写「智力 +2」，页面实际发 +2），
//    改了一边就会分叉；现在只有 ACTIONS 一份，这里只负责
//    「这个地点叫什么、主属性是哪项、对应哪个 actionId」。
//
//  执行分两种：
//    · 有每日次数/冷却的（学校、商店街、车站、后山、钟楼）走 useActions.runAction
//    · 服务端结算的（打工、训练、睡觉、买书、长椅）由 useEconomy 在 sync 之后发，
//      ACTIONS 里标了 server: true，这里只借用它的数值做展示
// ============================================================

import { rewardOf, actionsOfPlace } from './useActions'
import { gainMany } from './useStats'

/** 地点表：label 显示名，act 触发动作，actionId 对应 ACTIONS */
const PLACE_META = [
  { key: 'home', label: '书店', act: '买书', actionId: 'book.buy' },
  { key: 'school', label: '学校', act: '上课 / 读书角', actionId: 'school.attend' },
  { key: 'store', label: '便利店', act: '打一班工', actionId: 'store.work' },
  { key: 'gym', label: '健身房', act: '训练', actionId: 'gym.train' },
  { key: 'gamehome', label: '家', act: '睡觉 / 小游戏', actionId: 'gamehome.sleep' },
  { key: 'cafe', label: '咖啡馆', act: '点单 / 闲聊', actionId: 'cafe.order' },
  { key: 'sweet', label: '甜品屋', act: '点单', actionId: 'sweet.order' },
  { key: 'flower', label: '花店', act: '买花', actionId: 'flower.order' },
  { key: 'park', label: '公园', act: '长椅歇脚', actionId: 'park.bench' },
  { key: 'station', label: '车站', act: '取一张车票', actionId: 'station.ticket' },
  { key: 'backhill', label: '后山', act: '走到千年樱', actionId: 'backhill.walk' },
  { key: 'clock', label: '钟楼', act: '敲一次钟', actionId: 'clock.ring' },
  // 异境是回合制副本，奖励由 Dungeon 内部结算，不参与日常行动闸门
  { key: 'realm', label: '樱之异境', act: '宝箱 / 事件', gains: [{ key: 'mystic', n: 2 }] }
]

/** { wits: 2, vigor: 1 } → [{ key: 'wits', n: 2 }, { key: 'vigor', n: 1 }] */
function toGainList (map) {
  return Object.entries(map || {}).map(([key, n]) => ({ key, n }))
}

export const PLACES = PLACE_META.map((p) => ({
  ...p,
  gains: p.gains || toGainList(rewardOf(p.actionId))
}))

/** 每个地点「主属性」——面板里一格只显示一项，免得挤 */
export const PLACE_PRIMARY = {
  home: 'wits',
  school: 'wits',
  store: 'agility',
  gym: 'strength',
  gamehome: 'vigor',
  cafe: 'charm',
  sweet: 'charm',
  flower: 'mystic',
  park: 'luck',
  station: 'agility',
  backhill: 'mystic',
  clock: 'luck',
  realm: 'mystic'
}

/** 某个地点今天还能做几次（属性面板 / 页面提示共用） */
export function placeActions (placeKey) {
  return actionsOfPlace(placeKey)
}

/* ---------------- 带冷却的发放（后山 / 钟楼） ---------------- */
// 这两个是「走过去顺手摸一下」的动作，没有次数上限，只有冷却。
// 保留原来的 stamp 机制，只是奖励数值改为从 ACTIONS 取。
const STAMP_KEY = 'sakura_place_gain_v1'

function stamps () {
  try {
    return JSON.parse(localStorage.getItem(STAMP_KEY) || '{}') || {}
  } catch (e) {
    return {}
  }
}

function stampOf (key) {
  const v = stamps()[key]
  return typeof v === 'number' ? v : 0
}

function writeStamp (key, t) {
  try {
    const all = stamps()
    all[key] = t
    localStorage.setItem(STAMP_KEY, JSON.stringify(all))
  } catch (e) { /* 隐私模式写不进去就算了，下一轮再给 */ }
}

/** 这个地点还要等多久（毫秒），0 表示现在就能拿 */
export function cooldownLeft (key, gapMs) {
  const left = gapMs - (Date.now() - stampOf(key))
  return left > 0 ? left : 0
}

/**
 * 同一地点按冷却发属性。
 * 冷却时长和奖励数值都可以不传 —— 不传就从 ACTIONS 里取该地点的第一条，
 * 这样「面板上写的」和「实际发的」永远是同一份数字。
 *
 * @param {string} key    地点 key（backhill / clock）
 * @param {number} [gapMs] 冷却毫秒；省略则用 ACTIONS 里的 cooldown
 * @param {object} [map]   要发的属性；省略则用 ACTIONS 里的 reward
 * @returns {boolean}      这次到底发没发（可以拿来做提示）
 */
export function gainOnce (key, gapMs, map) {
  const acts = actionsOfPlace(key)
  const a = acts[0] || null
  const gap = gapMs == null ? (a ? a.cooldown || 0 : 0) : gapMs
  if (gap > 0 && cooldownLeft(key, gap) > 0) return false
  writeStamp(key, Date.now())
  gainMany(map || (a ? rewardOf(a.id) : {}))
  return true
}

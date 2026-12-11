// ============================================================
//  樱花小镇 · 统一行动配置与每日闸门
// ------------------------------------------------------------
//  为什么要有这一层：
//    · 改之前，属性发放散在 5 个页面里各写各的：
//      ShopPage 点单 +2 魅力（无限次）、SchoolPage 读书 +1 智力（无限次）、
//      StationPage 换票 +1 敏捷（无限次）……连点几十次就能把面板刷满。
//    · 属性面板的「成长来源」读的是 usePlaces 的 PLACES，页面执行的是另一套数字，
//      两边一旦分叉，玩家看到的规则和实际结算就不是一回事。
//
//  这一层做三件事：
//    1. ACTIONS —— 唯一一份行动表（actionId / place / 次数 / 冷却 / 奖励 / 作用域）
//    2. 闸门 —— 按「用户 + 本地日期 + actionId」计数，跨天自动重置，刷新不丢
//    3. runAction —— 先执行、成功后才记账发奖；失败不发奖（不伪造结果）
//
//  口径约定：
//    · dailyLimit = 0 表示不限次数，只受 cooldown 管
//    · cooldown   = 0 表示没有冷却
//    · server: true 表示奖励由后端结算（useEconomy 里 sync 之后发），
//      这里只登记数值用于展示，**不允许**前端再补一次
// ============================================================

import { ref } from 'vue'
import { gainMany, nudgeMood } from './useStats'

const STORE_KEY = 'sakura_actions_v1'

/** 分钟 → 毫秒，写配置时比 1800000 好读 */
const MIN = 60 * 1000

/**
 * 字段默认值。每条行动只需要写「和默认不一样」的那几项，
 * 免得 16 条配置里塞满 `cost: 0` 这种噪音。
 *
 * 字段含义：
 *   actionId     唯一 id，也用作存档里的计数键
 *   place        归属地点（和 usePlaces 的 key 对齐）
 *   label        按钮/说明上的动词
 *   cost         需要的金币数。**这一轮全部是 0**：镇上店铺是记账制，
 *                要真扣钱得先有后端扣费接口，前端自己扣会和钱包对不上账。
 *                字段先留着，接口就位后只改这里。
 *   cooldown     冷却毫秒，0 = 无冷却
 *   dailyLimit   每天次数，0 = 不限
 *   reward       成功后发的属性（口径与属性面板共用）
 *   mood         心情变化，0 = 不变
 *   storageScope 计数作用域，目前只有 'user-day'（用户 + 本地日期）
 *   server       true 表示奖励由后端结算，前端不得再补
 */
const DEFAULTS = {
  cost: 0,
  cooldown: 0,
  dailyLimit: 0,
  reward: {},
  mood: 0,
  storageScope: 'user-day',
  server: false
}

const RAW_ACTIONS = [
  /* ---------- 商店街三店：点单 / 闲聊 ---------- */
  { id: 'cafe.order', place: 'cafe', label: '点单', dailyLimit: 3, reward: { charm: 2 }, mood: 8 },
  { id: 'cafe.talk', place: 'cafe', label: '闲聊', dailyLimit: 2, reward: { charm: 1 }, mood: 3 },
  { id: 'sweet.order', place: 'sweet', label: '点单', dailyLimit: 3, reward: { charm: 2 }, mood: 10 },
  { id: 'sweet.talk', place: 'sweet', label: '闲聊', dailyLimit: 2, reward: { charm: 1 }, mood: 3 },
  { id: 'flower.order', place: 'flower', label: '买花', dailyLimit: 3, reward: { mystic: 1, charm: 1 }, mood: 6 },
  { id: 'flower.talk', place: 'flower', label: '闲聊', dailyLimit: 2, reward: { charm: 1 }, mood: 3 },
  // 一日订单：一天 3 单有成长，第 4 单起还能配着玩，但不涨属性
  { id: 'flower.bouquet', place: 'flower', label: '配一束', dailyLimit: 3, reward: { mystic: 1, charm: 1 }, mood: 8 },

  /* ---------- 学校 ---------- */
  // 四节课，正好一天四节；图书角另外算
  { id: 'school.attend', place: 'school', label: '上课', dailyLimit: 4, reward: { wits: 2, vigor: 1 }, mood: 3 },
  { id: 'school.read', place: 'school', label: '图书角', dailyLimit: 2, reward: { wits: 1 }, mood: 2 },

  /* ---------- 车站 ---------- */
  { id: 'station.ticket', place: 'station', label: '取车票', dailyLimit: 2, reward: { agility: 1, luck: 1 }, mood: 4 },

  /* ---------- 冷却型（沿用原来的冷却，只把奖励收进这张表） ---------- */
  { id: 'backhill.walk', place: 'backhill', label: '走到千年樱', cooldown: 30 * MIN, reward: { vigor: 1, mystic: 1 } },
  { id: 'clock.ring', place: 'clock', label: '敲一次钟', cooldown: 3 * MIN, reward: { mystic: 1, luck: 1 } },

  /* ---------- 服务端结算：只登记口径，发奖在 useEconomy ---------- */
  { id: 'store.work', place: 'store', label: '打一班工', server: true, reward: { agility: 1, vigor: 1 } },
  { id: 'gym.train', place: 'gym', label: '训练', server: true, reward: { strength: 2, vigor: 1 } },
  { id: 'gym.drink', place: 'gym', label: '蛋白饮', server: true, reward: { vigor: 1 } },
  { id: 'gamehome.sleep', place: 'gamehome', label: '睡觉', server: true, reward: { vigor: 3 } },
  { id: 'park.bench', place: 'park', label: '长椅歇脚', server: true, reward: { charm: 1, luck: 1 } },
  { id: 'book.buy', place: 'home', label: '买书', server: true, reward: { wits: 1 } }
]

export const ACTIONS = RAW_ACTIONS.map((a) => ({ ...DEFAULTS, ...a }))

const BY_ID = new Map(ACTIONS.map((a) => [a.id, a]))

/** 取配置；找不到返回 null（调用方自己决定怎么退化） */
export function actionById (id) {
  return BY_ID.get(id) || null
}

/** 取某个地点的行动列表（面板/页面按地点取用） */
export function actionsOfPlace (place) {
  return ACTIONS.filter((a) => a.place === place)
}

/**
 * 取某个行动的奖励对象，供「成长来源」与 gainOnce 复用。
 * 找不到就返回空对象，gainMany({}) 是安全的空操作。
 */
export function rewardOf (id) {
  const a = BY_ID.get(id)
  return a ? { ...a.reward } : {}
}

/* ============================================================
   闸门：用户 + 本地日期 + actionId
   ============================================================ */

/** 每次记账 +1，让依赖它的 computed 重新算一遍 */
export const actionVersion = ref(0)

function dayKey () {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** 未登录也要能玩，所以给一个 guest 作用域；登录后各自独立 */
function scopeOf (userId) {
  return userId ? `u${userId}` : 'guest'
}

function readAll () {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}
  } catch (e) {
    return {}
  }
}

function writeAll (all) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(all))
  } catch (e) {
    /* 隐私模式写不进去：本次会话内计数会丢，但不会报错打断玩法 */
  }
}

/** 取当前用户今天的那一格；跨天就换一张新表（这就是「自动进入新的一天」） */
function todaySlot (all, scope) {
  const today = dayKey()
  let s = all[scope]
  if (!s || s.d !== today) {
    s = { d: today, n: {}, t: {} }
    all[scope] = s
  }
  if (!s.n) s.n = {}
  if (!s.t) s.t = {}
  return s
}

/**
 * 查一个行动现在能不能做。
 * @returns {{ ok, used, left, dailyLimit, waitMs, cooldown, reason }}
 *   reason: 'ok' | 'limit'（今日次数用完）| 'cooldown'（还在冷却）| 'missing'（没配置）
 */
export function actionStatus (actionId, userId) {
  void actionVersion.value // 依赖版本号：记账后调用方 computed 会自动重算

  const a = BY_ID.get(actionId)
  if (!a) return { ok: false, used: 0, left: 0, dailyLimit: 0, waitMs: 0, cooldown: 0, reason: 'missing' }
  if (a.server) return { ok: true, used: 0, left: Infinity, dailyLimit: 0, waitMs: 0, cooldown: 0, reason: 'ok', server: true }

  const s = todaySlot(readAll(), scopeOf(userId))
  const used = s.n[actionId] || 0
  const last = s.t[actionId] || 0
  const waitMs = a.cooldown ? Math.max(0, a.cooldown - (Date.now() - last)) : 0
  const limitLeft = a.dailyLimit ? Math.max(0, a.dailyLimit - used) : Infinity

  let reason = 'ok'
  if (limitLeft <= 0) reason = 'limit'
  else if (waitMs > 0) reason = 'cooldown'

  return {
    ok: reason === 'ok',
    used,
    left: limitLeft,
    dailyLimit: a.dailyLimit || 0,
    waitMs,
    cooldown: a.cooldown || 0,
    reason
  }
}

/** 把等待时间说人话：45000 → 「45 秒」 */
export function waitText (ms) {
  const s = Math.ceil((ms || 0) / 1000)
  if (s <= 0) return '马上'
  if (s < 60) return `${s} 秒`
  const m = Math.ceil(s / 60)
  return `${m} 分钟`
}

/** 今天各个行动各做了几次（「今日可做」这类汇总入口用，避免各页面自己拼） */
export function todayActionCounts (userId) {
  const s = todaySlot(readAll(), scopeOf(userId))
  return { ...s.n }
}

/** 今天有没有在任何地点做过事（依赖 actionVersion，记账后自动重算） */
export function hasAnyActionToday (userId) {
  void actionVersion.value
  return Object.values(todayActionCounts(userId)).some((n) => n > 0)
}

/**
 * 给页面用的提示文案。三句都写成「为什么 + 下一步」，
 * 不用「操作失败」这种看不懂的话。
 */
export function actionHint (actionId, userId) {
  const st = actionStatus(actionId, userId)
  if (st.reason === 'limit') return `今天已经 ${st.dailyLimit} 次了，明天再来`
  if (st.reason === 'cooldown') return `还要等 ${waitText(st.waitMs)}`
  return ''
}

/**
 * 执行一个前端行动。
 *
 * 顺序很重要：**先执行 perform，成功了才记账发奖**。
 * 这样 perform 抛错时不会出现「没做成却涨了属性」，
 * 也不会出现「按钮点两下记两次」。
 *
 * @param {string} actionId  ACTIONS 里的 id
 * @param {number} userId    当前用户 id（未登录传 null）
 * @param {Function} perform 真正的业务动作（可以返回任意值给调用方用）
 * @returns {{ ok: boolean, reason?: string, value?: any, status?: object }}
 */
export function runAction (actionId, userId, perform) {
  const a = BY_ID.get(actionId)
  if (!a) return { ok: false, reason: 'missing' }

  // 服务端行为必须走后端，这里直接拒绝，避免前端悄悄补一次奖励
  if (a.server) return { ok: false, reason: 'server' }

  const st = actionStatus(actionId, userId)
  if (!st.ok) return { ok: false, reason: st.reason, status: st }

  let value
  try {
    value = typeof perform === 'function' ? perform() : undefined
  } catch (e) {
    return { ok: false, reason: 'error', error: e }
  }

  // 记账：重新读一次，避免同一帧内两次调用互相覆盖
  const all = readAll()
  const s = todaySlot(all, scopeOf(userId))
  s.n[actionId] = (s.n[actionId] || 0) + 1
  s.t[actionId] = Date.now()
  writeAll(all)

  gainMany(a.reward)
  if (a.mood) nudgeMood(a.mood)

  actionVersion.value += 1
  return { ok: true, value, status: actionStatus(actionId, userId) }
}

/**
 * 仅供测试/调试：清掉某个用户的行动计数。
 * 界面上没有入口，写在这里是为了验收时能反复跑同一条路径。
 */
export function resetActions (userId) {
  const all = readAll()
  delete all[scopeOf(userId)]
  writeAll(all)
  actionVersion.value += 1
}

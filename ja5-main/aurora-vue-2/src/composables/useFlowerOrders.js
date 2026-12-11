// ============================================================
//  樱花小镇 · 花店一日订单
// ------------------------------------------------------------
//  设计目标（来自玩法提示词 P1）：
//    · 45~60 秒一单：顾客给 2~3 个明确偏好（主色 / 花材 / 包装），
//      玩家从少量选项里配一束，立刻拿到评分和一句具体反馈。
//    · 不做反应速度惩罚 —— 考的是「看懂要求再搭配」，不是手速。
//    · 至少 6 单，且不连续出同一单（否则像在点同一个按钮）。
//    · 全部键盘可完成：选项本身就是 <button>，不需要拖拽。
//
//  为什么奖励不在这里发：
//    属性发放统一走 useActions 的闸门（一天 3 单发成长，超出还能玩但不涨）。
//    这个文件只管「题、判分、记录、纪念」，不碰 stats ——
//    免得又出现「这个页面偷偷 +2 魅力」那种第二套账。
//
//  存档 sakura_flower_orders_v1：
//    {
//      d: 'YYYY-MM-DD',          // 日期，跨天整份重置
//      done: [{ orderId, score, max, at }],
//      draft: { orderId, picks } | null,   // 没交的草稿，刷新后接着配
//      memorial: { main, filler, wrap, at } | null  // 今日纪念（家里展示）
//    }
// ============================================================

import { reactive, computed } from 'vue'

const STORE_KEY = 'sakura_flower_orders_v1'

/** 每天最多几单算「有成长」——和 useActions 里 flower.bouquet 的 dailyLimit 对齐 */
export const DAILY_REWARD_LIMIT = 3

/* ============================================================
   花材选项
   ============================================================ */
export const FLOWER_SLOTS = [
  { key: 'main', label: '主花', hint: '整束的主角' },
  { key: 'filler', label: '配材', hint: '垫在花间的枝叶' },
  { key: 'wrap', label: '包装', hint: '外面那一层' }
]

export const FLOWER_OPTIONS = {
  main: [
    { id: 'sakura', name: '山樱', color: '#f4a0b8', tone: 'pink' },
    { id: 'camellia', name: '白山茶', color: '#fff6f2', tone: 'white' },
    { id: 'sunflower', name: '向日葵', color: '#e8c05a', tone: 'yellow' },
    { id: 'bluestar', name: '蓝星花', color: '#9ab6d9', tone: 'blue' }
  ],
  filler: [
    { id: 'eucalyptus', name: '尤加利', color: '#9cbb8e', tone: 'green' },
    { id: 'babysbreath', name: '满天星', color: '#e8e4ef', tone: 'white' },
    { id: 'spirea', name: '小手球', color: '#d9e3c9', tone: 'green' },
    { id: 'none', name: '只留花', color: '#ded6d0', tone: 'none' }
  ],
  wrap: [
    { id: 'kraft', name: '牛皮纸', color: '#c9a06a', tone: 'brown' },
    { id: 'frost', name: '雾面纸', color: '#f2d6dd', tone: 'pink' },
    { id: 'ribbon', name: '缎带束口', color: '#e8bf6a', tone: 'gold' }
  ]
}

/** 按 id 取选项（判分与展示共用） */
export function optionOf (slot, id) {
  return (FLOWER_OPTIONS[slot] || []).find((o) => o.id === id) || null
}

/* ============================================================
   订单池
   ------------------------------------------------------------
   prefs 里每条：
     { slot, eq?: 'id', ne?: 'id', hint: '给玩家看的要求' }
   eq = 必须是他，ne = 不能是他。
   一单 2~3 条，保证 45 秒内能读完、想清楚。
   ============================================================ */
export const ORDERS = [
  {
    id: 'counter',
    who: '咖啡馆的老板',
    say: '吧台上那束该换了。要粉的，别放满天星，太甜。',
    prefs: [
      { slot: 'main', eq: 'sakura', hint: '主花要粉' },
      { slot: 'filler', ne: 'babysbreath', hint: '不要满天星' }
    ]
  },
  {
    id: 'mother',
    who: '穿藏青外套的先生',
    say: '送我妈的。白的最好看，包得正式一点。',
    prefs: [
      { slot: 'main', eq: 'camellia', hint: '主花要白' },
      { slot: 'wrap', eq: 'ribbon', hint: '缎带束口' }
    ]
  },
  {
    id: 'birthday',
    who: '三年二班的女生',
    say: '同学生日，想要亮一点的，不要那种牛皮纸。',
    prefs: [
      { slot: 'main', eq: 'sunflower', hint: '主花要亮' },
      { slot: 'wrap', ne: 'kraft', hint: '不要牛皮纸' }
    ]
  },
  {
    id: 'desk',
    who: '抱着笔记本的人',
    say: '放书桌上的，小一点就好。配材不用加，会太挤。',
    prefs: [
      { slot: 'filler', eq: 'none', hint: '不要配材' },
      { slot: 'wrap', ne: 'ribbon', hint: '别用缎带' }
    ]
  },
  {
    id: 'transfer',
    who: '车站的值班员',
    say: '同事要调走了。蓝一点，包得整齐些，路上别散。',
    prefs: [
      { slot: 'main', eq: 'bluestar', hint: '主花要蓝' },
      { slot: 'wrap', eq: 'frost', hint: '雾面纸包' }
    ]
  },
  {
    id: 'doorway',
    who: '隔壁杂货店的阿姨',
    say: '门口迎客用的，粉的，边上配一点绿。',
    prefs: [
      { slot: 'main', eq: 'sakura', hint: '主花要粉' },
      { slot: 'filler', eq: 'eucalyptus', hint: '配尤加利' }
    ]
  },
  {
    id: 'quiet',
    who: '常来买花给自己的人',
    say: '今天想要安静的。不要向日葵，包得素一点。',
    prefs: [
      { slot: 'main', ne: 'sunflower', hint: '不要向日葵' },
      { slot: 'wrap', eq: 'kraft', hint: '牛皮纸包' }
    ]
  }
]

/* ============================================================
   状态与持久化
   ============================================================ */
function dayKey () {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function emptyDay () {
  return { d: dayKey(), done: [], draft: null, memorial: null, seen: false }
}

function load () {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null')
    if (!raw || typeof raw !== 'object') return emptyDay()
    // 跨天：整份换新的（今天的订单不该带到明天）
    if (raw.d !== dayKey()) return emptyDay()
    return {
      d: raw.d,
      done: Array.isArray(raw.done) ? raw.done.filter((x) => x && x.orderId) : [],
      draft: raw.draft && raw.draft.orderId ? raw.draft : null,
      memorial: raw.memorial && raw.memorial.main ? raw.memorial : null,
      seen: !!raw.seen
    }
  } catch (e) {
    return emptyDay()
  }
}

const state = reactive(load())

function save () {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      d: state.d,
      done: state.done,
      draft: state.draft,
      memorial: state.memorial,
      seen: state.seen
    }))
  } catch (e) {
    /* 隐私模式写不进去：本次会话内还能玩，只是刷新会丢 */
  }
}

/** 每次读写前对一次日期：页面开着跨过零点也能自动换新的一天 */
function ensureToday () {
  if (state.d !== dayKey()) {
    state.d = dayKey()
    state.done = []
    state.draft = null
    state.memorial = null
    state.seen = false
    save()
  }
}

/* ============================================================
   对外读数
   ============================================================ */

/** 今天完成了几单 */
export const ordersDoneToday = computed(() => {
  ensureToday()
  return state.done.length
})

/** 今天还能拿几单的属性（0 表示后面只能练手） */
export const rewardLeftToday = computed(() => Math.max(0, DAILY_REWARD_LIMIT - ordersDoneToday.value))

/** 今日纪念：家里书桌上要摆的那束 */
export const todayMemorial = computed(() => {
  ensureToday()
  return state.memorial
})

/** 今天是否已经开过张（今日可做里用） */
export const hasOrderToday = computed(() => ordersDoneToday.value > 0)

/** 今日纪念是否已经回家看过（第三个目标的判定） */
export const memorialSeen = computed(() => {
  ensureToday()
  return !!state.seen && !!state.memorial
})

/** 回家打开页面时调用：把「看过了」记下来 */
export function markMemorialSeen () {
  ensureToday()
  if (!state.memorial || state.seen) return
  state.seen = true
  save()
}

/* ============================================================
   出题
   ============================================================ */

/** 出一张新订单：不重复上一单，也不重复今天已经做过的（做完了再循环） */
export function pickOrder (lastId = '') {
  const doneIds = new Set(state.done.map((x) => x.orderId))
  let pool = ORDERS.filter((o) => o.id !== lastId && !doneIds.has(o.id))
  if (!pool.length) pool = ORDERS.filter((o) => o.id !== lastId)
  if (!pool.length) pool = ORDERS
  return pool[Math.floor(Math.random() * pool.length)]
}

/* ============================================================
   判分
   ============================================================ */

/**
 * 按偏好判定一束花。
 * @returns {{ score:number, max:number, hits:Array<{hint:string, ok:boolean}>, perfect:boolean }}
 */
export function judge (order, picks) {
  const prefs = order.prefs || []
  const hits = prefs.map((p) => {
    const got = picks[p.slot] || ''
    let ok = false
    if (p.eq) ok = got === p.eq
    else if (p.ne) ok = got !== '' && got !== p.ne
    return { hint: p.hint, ok }
  })
  const score = hits.filter((h) => h.ok).length
  return { score, max: prefs.length, hits, perfect: score === prefs.length && prefs.length > 0 }
}

/** 评语：三档，说清楚「差在哪」，不用「再接再厉」这种空话 */
export function feedbackOf (result, order) {
  const miss = result.hits.filter((h) => !h.ok).map((h) => h.hint)
  if (result.perfect) return '就是这个。她看了一眼就笑了，说不用改。'
  if (result.score === 0) return `完全反了 —— 她说过「${miss.join('」「')}」，这一束一条都没做到。`
  return `差一点 —— ${miss.join('、')} 没做到。别的都对了。`
}

/* ============================================================
   交单
   ============================================================ */

/** 存草稿：配到一半刷新也不丢 */
export function saveDraft (orderId, picks) {
  ensureToday()
  state.draft = { orderId, picks: { ...picks } }
  save()
}

export function clearDraft () {
  state.draft = null
  save()
}

export const currentDraft = computed(() => {
  ensureToday()
  return state.draft
})

/**
 * 交一单。只做记录，不发属性 —— 属性由调用方走 useActions 的闸门。
 * @returns {{ ok:boolean, result:object, feedback:string, index:number }}
 */
export function submitOrder (order, picks) {
  ensureToday()
  if (!order) return { ok: false, result: null, feedback: '', index: -1 }

  const result = judge(order, picks)
  state.done.push({
    orderId: order.id,
    score: result.score,
    max: result.max,
    at: Date.now()
  })
  // 今日纪念：留最近一单的花色，家里书桌按这个画
  state.memorial = {
    main: picks.main || '',
    filler: picks.filler || '',
    wrap: picks.wrap || '',
    at: Date.now()
  }
  state.seen = false // 新纪念还没看过，回家才算「看过了」
  state.draft = null
  save()
  return {
    ok: true,
    result,
    feedback: feedbackOf(result, order),
    index: state.done.length
  }
}

/** 仅供调试：清掉今天的记录 */
export function resetFlowerDay () {
  state.d = dayKey()
  state.done = []
  state.draft = null
  state.memorial = null
  state.seen = false
  save()
}

export function useFlowerOrders () {
  return {
    slots: FLOWER_SLOTS,
    options: FLOWER_OPTIONS,
    orders: ORDERS,
    doneToday: ordersDoneToday,
    rewardLeft: rewardLeftToday,
    memorial: todayMemorial,
    memorialSeen,
    markSeen: markMemorialSeen,
    hasOrderToday,
    draft: currentDraft,
    pick: pickOrder,
    judge,
    submit: submitOrder,
    saveDraft,
    clearDraft,
    optionOf,
    feedbackOf
  }
}

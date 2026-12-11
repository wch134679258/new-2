<template>
  <section class="fo" aria-label="花店一日订单">
    <header class="fo__head">
      <div>
        <span class="fo__tag">TODAY'S ORDERS</span>
        <h2>今天的花束</h2>
      </div>
      <p class="fo__meta">
        已交 <b>{{ doneToday }}</b> 单
        <em v-if="left > 0">· 还有 {{ left }} 单会记进成长</em>
        <em v-else>· 今天的成长已经记满，接着配只是练手</em>
      </p>
    </header>

    <!-- ============ 顾客要求 ============ -->
    <div class="fo__order">
      <div class="fo__who">
        <span class="fo__avatar" aria-hidden="true">花</span>
        <div>
          <b>{{ order.who }}</b>
          <p>「{{ order.say }}」</p>
        </div>
      </div>
      <ul class="fo__prefs">
        <li v-for="(p, i) in order.prefs" :key="i">{{ p.hint }}</li>
      </ul>
    </div>

    <!-- ============ 配花 ============ -->
    <div class="fo__build">
      <div class="fo__slots">
        <fieldset v-for="s in slots" :key="s.key" class="slot">
          <legend>
            <b>{{ s.label }}</b>
            <i>{{ s.hint }}</i>
          </legend>
          <div class="slot__opts" role="group" :aria-label="s.label">
            <button
              v-for="o in options[s.key]"
              :key="o.id"
              type="button"
              class="chip"
              :class="{ 'is-on': picks[s.key] === o.id }"
              :aria-pressed="picks[s.key] === o.id"
              @click="choose(s.key, o.id)"
            >
              <span class="chip__dot" :style="{ background: o.color }" aria-hidden="true"></span>
              {{ o.name }}
            </button>
          </div>
        </fieldset>
      </div>

      <!-- 预览：配了什么就画什么，让选择有反馈 -->
      <div class="preview" aria-hidden="true">
        <svg viewBox="0 0 120 140">
          <ellipse cx="60" cy="132" rx="26" ry="5" fill="#c9a06a" opacity=".18" />
          <!-- 包装 -->
          <path
            d="M44 74h32l-4 52H48z"
            :fill="wrapColor"
            opacity=".92"
          />
          <path d="M60 74v52" stroke="#fff" stroke-width="1.4" opacity=".45" />
          <!-- 主花 -->
          <g v-for="(f, i) in stems" :key="i">
            <path :d="f.stem" fill="none" :stroke="f.leaf" stroke-width="2.2" stroke-linecap="round" />
            <circle :cx="f.x" :cy="f.y" :r="f.r" :fill="f.color" />
            <circle :cx="f.x - f.r * 0.3" :cy="f.y - f.r * 0.3" :r="f.r * 0.36" fill="#fff" opacity=".55" />
          </g>
          <path v-if="!picks.main" d="M40 60h40" stroke="#d8c8d0" stroke-width="1.6" stroke-dasharray="4 4" />
        </svg>
        <span>{{ previewLabel }}</span>
      </div>
    </div>

    <!-- ============ 操作 ============ -->
    <div class="fo__actions">
      <button
        type="button"
        class="btn btn--main"
        :disabled="!ready || submitting || !!result"
        @click="submit"
      >
        {{ submitting ? '正在包…' : result ? '已交单' : ready ? '交给她' : `还差 ${missing} 项` }}
      </button>
      <button type="button" class="btn" :disabled="submitting" @click="restart">换一张订单</button>
    </div>

    <!-- ============ 结果 ============ -->
    <div v-if="result" class="result" :class="{ 'is-perfect': result.perfect }" role="status">
      <div class="result__score">
        <b>{{ result.score }}</b><em>/{{ result.max }}</em>
      </div>
      <div class="result__body">
        <ul class="result__hits">
          <li v-for="(h, i) in result.hits" :key="i" :class="h.ok ? 'ok' : 'no'">
            <span aria-hidden="true">{{ h.ok ? '✓' : '✗' }}</span>{{ h.hint }}
          </li>
        </ul>
        <p class="result__text">{{ result.feedback }}</p>
        <p class="result__reward">
          <template v-if="result.rewarded">神秘 +1 · 魅力 +1（今天第 {{ result.index }} 单）</template>
          <template v-else>今天的三单已经记满了 —— 这一束算练手，不给成长。</template>
        </p>
      </div>
      <button type="button" class="btn btn--main" @click="restart">再来一单</button>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import {
  FLOWER_SLOTS, FLOWER_OPTIONS, ORDERS, pickOrder, feedbackOf,
  submitOrder, saveDraft, clearDraft, currentDraft, ordersDoneToday, optionOf
} from '../composables/useFlowerOrders'
import { actionStatus, runAction } from '../composables/useActions'
import { toast } from '../composables/useToast'

const props = defineProps({
  user: { type: Object, default: null }
})

const slots = FLOWER_SLOTS
const options = FLOWER_OPTIONS

const uid = computed(() => (props.user && props.user.id) || null)

const order = ref(pickOrder())
const picks = reactive({ main: '', filler: '', wrap: '' })
const result = ref(null)
const submitting = ref(false)

const doneToday = ordersDoneToday

/** 今天还剩几次会记成长（读的是 useActions 的闸门，不另算一套） */
const left = computed(() => actionStatus('flower.bouquet', uid.value).left)

const ready = computed(() => slots.every((s) => !!picks[s.key]))
const missing = computed(() => slots.filter((s) => !picks[s.key]).length)

function choose (slot, id) {
  if (result.value) return // 交完单就别再改这一束了
  picks[slot] = picks[slot] === id ? '' : id
  saveDraft(order.value.id, picks)
}

/** 从草稿恢复：按 id 找回同一张订单，配上已经选过的花材 */
function applyDraft () {
  const d = currentDraft.value
  if (!d) return false
  const hit = ORDERS.find((o) => o.id === d.orderId)
  if (!hit) return false
  order.value = hit
  picks.main = d.picks.main || ''
  picks.filler = d.picks.filler || ''
  picks.wrap = d.picks.wrap || ''
  return true
}

function restart () {
  result.value = null
  picks.main = ''
  picks.filler = ''
  picks.wrap = ''
  order.value = pickOrder(order.value.id)
  clearDraft()
}

function submit () {
  if (submitting.value || result.value || !ready.value) return
  submitting.value = true
  try {
    const res = submitOrder(order.value, { ...picks })
    if (!res.ok) return

    // 属性走闸门：一天 3 单有成长，第 4 单起 runAction 会返回 limit，这里只标记为练手
    const act = runAction('flower.bouquet', uid.value, () => true)
    const rewarded = act.ok

    result.value = {
      ...res.result,
      feedback: res.feedback,
      rewarded,
      index: res.index
    }
    if (!rewarded && act.reason === 'limit') {
      toast.info('今天的三单已经记满了，接着配只算练手')
    } else if (res.result.perfect) {
      toast.success('一束就配对了')
    }
  } finally {
    submitting.value = false
  }
}

/* ---------- 预览 ---------- */
const wrapColor = computed(() => optionOf('wrap', picks.wrap)?.color || '#e4d8dc')

const stems = computed(() => {
  const main = optionOf('main', picks.main)
  const filler = optionOf('filler', picks.filler)
  const out = []
  if (main) {
    out.push({ x: 60, y: 44, r: 13, color: main.color, leaf: '#9cbb8e', stem: 'M60 72V56' })
    out.push({ x: 44, y: 56, r: 9, color: main.color, leaf: '#9cbb8e', stem: 'M58 74L46 62' })
    out.push({ x: 76, y: 56, r: 9, color: main.color, leaf: '#9cbb8e', stem: 'M62 74L74 62' })
  }
  if (filler && filler.id !== 'none') {
    out.push({ x: 34, y: 44, r: 5, color: filler.color, leaf: '#8fae8b', stem: 'M56 76L36 50' })
    out.push({ x: 86, y: 44, r: 5, color: filler.color, leaf: '#8fae8b', stem: 'M64 76L84 50' })
  }
  return out
})

const previewLabel = computed(() => {
  const m = optionOf('main', picks.main)
  const f = optionOf('filler', picks.filler)
  const w = optionOf('wrap', picks.wrap)
  if (!m) return '还没选主花'
  const parts = [m.name]
  if (f && f.id !== 'none') parts.push(f.name)
  if (w) parts.push(w.name)
  return parts.join(' · ')
})

onMounted(() => {
  if (!applyDraft()) {
    order.value = pickOrder()
    clearDraft()
  }
})
</script>

<style scoped>
.fo {
  margin-top: 26px;
  padding: 24px 24px 22px;
  border: 1px solid rgba(255, 255, 255, .85);
  border-radius: 24px;
  background: var(--porcelain, #fffdfc);
  box-shadow: var(--lift, 0 20px 40px -28px rgba(120, 70, 95, .5));
}

/* ---------- 头部 ---------- */
.fo__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding-bottom: 14px;
  border-bottom: 1px dashed var(--line, rgba(150, 110, 132, .24));
}
.fo__tag { font-size: 9px; letter-spacing: .3em; color: var(--sakura-500, #f9749f); }
.fo__head h2 {
  margin: 5px 0 0;
  font-family: var(--font-serif);
  font-size: 17px;
  letter-spacing: .08em;
  color: var(--ink, #3f2f3b);
}
.fo__meta { margin: 0; font-size: 11.5px; color: var(--muted, #8d7a85); }
.fo__meta b { color: var(--sakura-700, #b0536f); font-variant-numeric: tabular-nums; }
.fo__meta em { font-style: normal; }

/* ---------- 顾客要求 ---------- */
.fo__order {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  flex-wrap: wrap;
  margin-top: 16px;
  padding: 14px 16px;
  border-radius: 16px;
  border-left: 3px solid var(--sakura-400, #ff9dbf);
  background: linear-gradient(120deg, rgba(255, 240, 245, .92), rgba(255, 250, 252, .55));
}
.fo__who { display: flex; gap: 11px; flex: 1 1 300px; min-width: 0; }
.fo__avatar {
  flex: none;
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: linear-gradient(140deg, #ffd9e5, #f4a0b8);
  color: #8b4a63;
  font-family: var(--font-serif);
  font-size: 13px;
  font-weight: 700;
}
.fo__who b { font-size: 12.5px; color: #7a4a5e; letter-spacing: .04em; }
.fo__who p {
  margin: 5px 0 0;
  font-family: var(--font-serif);
  font-size: 13px;
  line-height: 1.85;
  color: #5f4353;
}
.fo__prefs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.fo__prefs li {
  padding: 4px 10px;
  border-radius: 999px;
  background: #fff;
  border: 1px solid var(--sakura-200, #ffd9e5);
  font-size: 10.5px;
  letter-spacing: .04em;
  color: #8b4a63;
}

/* ---------- 配花 ---------- */
.fo__build {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 132px;
  gap: 18px;
  align-items: start;
  margin-top: 16px;
}
.fo__slots { display: grid; gap: 12px; }
.slot { margin: 0; padding: 0; border: 0; }
.slot legend {
  display: flex;
  align-items: baseline;
  gap: 7px;
  padding: 0 0 7px;
  font-size: 11.5px;
  color: var(--ink-soft, #6a4a5c);
}
.slot legend b { font-size: 12px; letter-spacing: .06em; }
.slot legend i { font-style: normal; font-size: 10px; color: var(--faint, #a99aa2); }
.slot__opts { display: flex; flex-wrap: wrap; gap: 7px; }

.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid var(--line, rgba(150, 110, 132, .24));
  background: #fff;
  color: var(--ink-soft, #6a4a5c);
  font: inherit;
  font-size: 11.5px;
  cursor: pointer;
  transition: border-color .2s, background .2s, color .2s, transform .2s var(--ease, ease);
}
.chip:hover { border-color: var(--sakura-300, #ffc2d6); transform: translateY(-1px); }
.chip:focus-visible { outline: 2px solid var(--sakura-500, #f9749f); outline-offset: 2px; }
.chip.is-on {
  border-color: var(--sakura-500, #f9749f);
  background: var(--sakura-50, #fff5f9);
  color: var(--sakura-700, #b0536f);
  box-shadow: 0 6px 14px -10px rgba(249, 116, 159, .9);
}
.chip__dot { width: 8px; height: 8px; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .08); }

/* ---------- 预览 ---------- */
.preview {
  display: grid;
  justify-items: center;
  gap: 6px;
  padding: 10px 8px 12px;
  border-radius: 16px;
  background: linear-gradient(180deg, #fdf6f8, #f7eef2);
  border: 1px dashed var(--line, rgba(150, 110, 132, .24));
}
.preview svg { width: 100%; max-width: 108px; height: auto; }
.preview span {
  font-size: 10px;
  letter-spacing: .04em;
  color: var(--muted, #8d7a85);
  text-align: center;
  line-height: 1.6;
}

/* ---------- 操作 ---------- */
.fo__actions { display: flex; gap: 9px; flex-wrap: wrap; margin-top: 18px; }
.btn {
  height: 38px;
  padding: 0 18px;
  border-radius: 999px;
  border: 1px solid var(--line, rgba(150, 110, 132, .24));
  background: #fff;
  color: var(--ink-soft, #6a4a5c);
  font: inherit;
  font-size: 12px;
  letter-spacing: .06em;
  cursor: pointer;
  transition: transform .22s var(--ease, ease), border-color .22s, background .22s;
}
.btn:hover:not(:disabled) { border-color: var(--sakura-300, #ffc2d6); transform: translateY(-1px); }
.btn:focus-visible { outline: 2px solid var(--sakura-500, #f9749f); outline-offset: 3px; }
.btn:disabled { cursor: default; color: var(--faint, #a99aa2); background: #f8f3f6; border-color: transparent; }
.btn--main {
  border: 0;
  color: #fff;
  font-weight: 700;
  background: linear-gradient(115deg, var(--sakura-400, #ff9dbf), var(--sakura-500, #f9749f));
  box-shadow: 0 14px 26px -18px rgba(232, 84, 127, .9);
}
.btn--main:disabled { background: #e9dde3; color: #fff; box-shadow: none; }

/* ---------- 结果 ---------- */
.result {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 16px;
  margin-top: 16px;
  padding: 14px 16px;
  border-radius: 16px;
  background: #fbf6f8;
  border: 1px solid var(--line-soft, rgba(150, 110, 132, .16));
  animation: fo-in .3s var(--ease, ease) both;
}
.result.is-perfect { background: linear-gradient(120deg, #fff3f7, #fdf6fa); border-color: var(--sakura-200, #ffd9e5); }
.result__score {
  display: flex;
  align-items: baseline;
  gap: 2px;
  font-variant-numeric: tabular-nums;
}
.result__score b { font-size: 26px; font-weight: 700; color: var(--sakura-700, #b0536f); line-height: 1; }
.result__score em { font-style: normal; font-size: 11px; color: var(--faint, #a99aa2); }
.result__body { min-width: 0; }
.result__hits { display: flex; flex-wrap: wrap; gap: 10px; margin: 0; padding: 0; list-style: none; }
.result__hits li { font-size: 10.5px; letter-spacing: .02em; }
.result__hits li.ok { color: #4f9d7d; }
.result__hits li.no { color: #c9707f; }
.result__hits span { margin-right: 3px; font-weight: 700; }
.result__text {
  margin: 7px 0 0;
  font-family: var(--font-serif);
  font-size: 12.5px;
  line-height: 1.8;
  color: #5f4353;
}
.result__reward { margin: 6px 0 0; font-size: 10.5px; letter-spacing: .04em; color: var(--faint, #a99aa2); }

@keyframes fo-in {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
}

@media (max-width: 720px) {
  .fo__build { grid-template-columns: 1fr; }
  .preview { display: none; }
  .result { grid-template-columns: auto minmax(0, 1fr); }
  .result .btn--main { grid-column: 1 / -1; width: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .result { animation: none; }
  .chip, .btn { transition: none; }
}
</style>

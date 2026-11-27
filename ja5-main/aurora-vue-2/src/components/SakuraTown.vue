<template>
  <div class="town-page">
    <SiteNav :user="user" active="town" @go="$emit('navigate', $event)" @logout="$emit('logout')" />

    <main
      class="town"
      :class="{
        'town--gust': gusting,
        'is-flipping': flipping,
        'town--dusk': sky === 'dusk',
        'town--night': sky === 'night',
        'town--rain': weather === 'rain',
        'town--snow': weather === 'snow'
      }"
    >
      <!-- 天空底色：等距地图四周留出的天空由 CSS 负责，SVG 只画云 -->
      <div class="town__sky" aria-hidden="true">
        <i class="sky__sun"></i>
      </div>

      <div ref="stageEl" class="town__stage" :style="stageStyle">
        <!-- 整座小镇是一块浮在天空里的等距小岛，全部 2:1 斜轴投影手绘 -->
        <svg
          class="town__svg"
          :viewBox="vbStr"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="俯瞰视角的樱花小镇：中央是喷泉广场，四周分布书店、便利店、健身房、公园和一栋小屋，每栋都可以点击进入"
          @pointermove="onPointerMove"
          @pointerleave="onPointerLeave"
        >
          <defs>
            <linearGradient id="grassGrad" x1="0" y1="0" x2=".3" y2="1">
              <stop offset="0" stop-color="#dbe6c4" />
              <stop offset=".55" stop-color="#c7d7ad" />
              <stop offset="1" stop-color="#aec493" />
            </linearGradient>
            <linearGradient id="pathGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#f6e8dd" />
              <stop offset="1" stop-color="#e9d3cc" />
            </linearGradient>
            <radialGradient id="plazaGrad" cx=".38" cy=".3" r=".8">
              <stop offset="0" stop-color="#f7ece4" />
              <stop offset="1" stop-color="#e2cbc7" />
            </radialGradient>
            <radialGradient id="waterGrad" cx=".4" cy=".35" r=".8">
              <stop offset="0" stop-color="#d8eef2" />
              <stop offset=".6" stop-color="#a9d3de" />
              <stop offset="1" stop-color="#8dbfce" />
            </radialGradient>
            <radialGradient id="canopy" cx=".38" cy=".3" r=".78">
              <stop offset="0" stop-color="#ffe9ec" />
              <stop offset=".5" stop-color="#ffcad6" />
              <stop offset="1" stop-color="#f2a2b8" />
            </radialGradient>
            <radialGradient id="canopyLit" cx=".34" cy=".26" r=".8">
              <stop offset="0" stop-color="#fff6f4" />
              <stop offset=".55" stop-color="#ffdbe2" />
              <stop offset="1" stop-color="#f7b3c4" />
            </radialGradient>
            <radialGradient id="lampGlow">
              <stop offset="0" stop-color="#fff3c9" stop-opacity=".9" />
              <stop offset=".35" stop-color="#ffe3ad" stop-opacity=".42" />
              <stop offset="1" stop-color="#ffe3ad" stop-opacity="0" />
            </radialGradient>
            <!-- 夜里的路灯光晕：比白天那圈更大更软，r=40 铺在夜色遮罩之上 -->
            <radialGradient id="lampNight">
              <stop offset="0" stop-color="#ffe6b0" stop-opacity=".95" />
              <stop offset=".32" stop-color="#ffd68e" stop-opacity=".5" />
              <stop offset=".68" stop-color="#ffc97e" stop-opacity=".16" />
              <stop offset="1" stop-color="#ffc07a" stop-opacity="0" />
            </radialGradient>
            <!-- 夜里广场地面被灯和窗映出的一点暖色 -->
            <radialGradient id="plazaWarm">
              <stop offset="0" stop-color="#ffdca6" stop-opacity=".55" />
              <stop offset=".55" stop-color="#ffc488" stop-opacity=".22" />
              <stop offset="1" stop-color="#ffb878" stop-opacity="0" />
            </radialGradient>
            <radialGradient id="sunGlow">
              <stop offset="0" stop-color="#fff5da" stop-opacity=".85" />
              <stop offset="1" stop-color="#fff5da" stop-opacity="0" />
            </radialGradient>
            <clipPath id="islandClip">
              <path :d="island.grass" />
            </clipPath>
            <!-- 地块网格只在小镇核心清楚，往外淡出：地面铺满整屏之后，
                 一层均匀的白线会像制图纸，边缘也会露出「网格到这儿为止」的方框 -->
            <radialGradient id="gridFade" gradientUnits="userSpaceOnUse" :cx="plaza.cx" :cy="plaza.cy" r="720">
              <stop offset="0" stop-color="#fff" stop-opacity="1" />
              <stop offset=".42" stop-color="#fff" stop-opacity=".55" />
              <stop offset="1" stop-color="#fff" stop-opacity="0" />
            </radialGradient>
            <mask id="gridMask">
              <rect :x="plaza.cx - 1100" :y="plaza.cy - 900" width="2200" height="1800" fill="url(#gridFade)" />
            </mask>
          </defs>

          <!-- ---------- 地面本体：一整片，四条岸都在画框外 ---------- -->
          <g class="island">
            <path :d="island.grass" fill="url(#grassGrad)" />
          </g>

          <!-- ---------- 地面：网格、草地、广场、道路、水、花圃 ---------- -->
          <g clip-path="url(#islandClip)">
            <path :d="ground.grid" fill="none" stroke="#ffffff" stroke-width="1" opacity=".22" mask="url(#gridMask)" />

            <path v-for="(p, i) in ground.patches" :key="`pt${i}`" :d="p.d" :fill="p.fill" :opacity="p.o" />
            <path v-for="(d, i) in ground.tufts" :key="`tf${i}`" :d="d" fill="none"
                  stroke="#a7bf90" stroke-width="1.4" stroke-linecap="round" opacity=".62" />

            <!-- 公园的草地（先铺，后面再压路和池子） -->
            <path :d="park.patch" fill="#b8cda0" opacity=".95" />
            <path :d="park.patch" fill="none" stroke="#9cb383" stroke-width="2.4" stroke-dasharray="7 9" opacity=".85" />

            <!-- 中央广场 -->
            <ellipse :cx="plaza.cx" :cy="plaza.cy" :rx="plaza.rx + 8" :ry="plaza.ry + 4"
                     fill="#c3a6a8" opacity=".6" />
            <ellipse :cx="plaza.cx" :cy="plaza.cy" :rx="plaza.rx" :ry="plaza.ry" fill="url(#plazaGrad)" />
            <!-- 同心方砖：三圈明度递减，再切八道径向缝 -->
            <path v-for="(r, i) in plazaRings" :key="`pr${i}`" :d="r.d" :fill="r.fill"
                  :stroke="r.edge" stroke-width="1.4" stroke-opacity=".55" />
            <path v-for="(d, i) in plazaSpokes" :key="`ps${i}`" :d="d" fill="none"
                  stroke="#c8a9a6" stroke-width="1.2" opacity=".45" />
            <!-- 樱花纹样地雕：五瓣围着喷泉 -->
            <ellipse :cx="plaza.cx" :cy="plaza.cy" :rx="plazaSakura.frame.rx" :ry="plazaSakura.frame.ry"
                     fill="none" stroke="#e2b3c1" stroke-width="1.6" opacity=".65" />
            <g opacity=".92">
              <ellipse v-for="(p, i) in plazaSakura.petals" :key="`sk${i}`"
                       :cx="p.cx" :cy="p.cy" :rx="p.rx" :ry="p.ry"
                       :fill="i % 2 ? '#fbe4ea' : '#e6a1b6'"
                       stroke="#fff8f9" stroke-width="1" stroke-opacity=".8" />
              <circle v-for="(p, i) in plazaSakura.stamens" :key="`st${i}`"
                      :cx="p[0]" :cy="p[1]" r="1.7" fill="#fff3f6" />
            </g>
            <ellipse :cx="plaza.cx" :cy="plaza.cy" :rx="plaza.rx - 13" :ry="plaza.ry - 6.5"
                     fill="none" stroke="#cbaba9" stroke-width="1.8" stroke-dasharray="7 9" opacity=".95" />

            <!-- 通往各家的小路：先铺一层土色边，再压一层亮面 -->
            <g v-for="(r, i) in ground.roads" :key="`rd${i}`">
              <path :d="r.soil" fill="#b79aa3" opacity=".55" />
              <path :d="r.curb" fill="#f7ebe2" />
              <path :d="r.body" fill="url(#pathGrad)" />
              <g stroke="#b79a94" stroke-width="1" opacity=".1" fill="none">
                <path v-for="(d, j) in r.seams" :key="`sm${j}`" :d="d" />
              </g>
            </g>
            <!-- 路口构件：转角石 / 井盖 / 箅子 -->
            <g v-for="(f, i) in roadFurniture" :key="`rf${i}`">
              <template v-if="f.kind === 'stone'">
                <path :d="f.d" :fill="f.fill" :stroke="f.stroke || 'none'" stroke-width="1" />
              </template>
              <template v-else-if="f.kind === 'manhole'">
                <path :d="f.ring" fill="#c6b6ae" stroke="#a2918a" stroke-width="1.2" />
                <path :d="f.inner" fill="#d7c9c1" />
                <path :d="f.bars" fill="none" stroke="#a2918a" stroke-width="1" opacity=".8" />
              </template>
              <template v-else>
                <path :d="f.box" fill="#cdbfb7" stroke="#ab9a93" stroke-width="1" />
                <path :d="f.bars" fill="none" stroke="#a3938c" stroke-width="1.1" />
              </template>
            </g>

            <!-- 公园的水池 -->
            <path :d="park.water" fill="url(#waterGrad)" stroke="#84b2c2" stroke-width="2.4" />
            <g class="water__shimmer" opacity=".7">
              <path v-for="(d, i) in park.ripples" :key="`wp${i}`" :d="d" fill="none"
                    stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" />
            </g>

            <!-- 小溪 -->
            <path :d="stream.bank" fill="#c1a7ae" opacity=".5" />
            <path :d="stream.shallow" fill="#cfe8ee" />
            <path :d="stream.mid" fill="#a6cfdb" />
            <path :d="stream.deep" fill="#7fb0c4" opacity=".9" />
            <g opacity=".72">
              <path v-for="(d, i) in stream.ripples" :key="`sr${i}`" :d="d" fill="none"
                    stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" />
            </g>
            <!-- 岸边卵石带 -->
            <ellipse v-for="(p, i) in stream.pebbles" :key="`pb${i}`"
                     :cx="p.cx" :cy="p.cy" :rx="p.rx" :ry="p.ry" :fill="p.fill" opacity=".9" />

            <!-- 引水渠：跟小溪同款三层，宽度压到三分之一 -->
            <path :d="canal.bank" fill="#c1a7ae" opacity=".5" />
            <path :d="canal.shallow" fill="#cfe8ee" />
            <path :d="canal.mid" fill="#a6cfdb" />

            <!-- 后院矮墙 -->
            <path v-for="(w, i) in ground.backWalls" :key="`bw${i}`" :d="w.d" :fill="w.fill" />

            <!-- 花圃 -->
            <g v-for="(f, i) in ground.flowerBeds" :key="`fb${i}`">
              <ellipse :cx="f.cx" :cy="f.cy" :rx="f.rx" :ry="f.ry" fill="#a2b98a" opacity=".55" />
              <circle v-for="(pt, j) in f.points" :key="`p${j}`" :cx="pt[0]" :cy="pt[1]" :r="pt[2]"
                      :fill="pt[3]" opacity=".95" />
            </g>
          </g>

          <!-- ---------- 场景道具：按 x+y 排序，近的压远的 ---------- -->
          <g class="props">
            <g v-for="p in scene" :key="p.id">
              <!-- 可点击的建筑 -->
              <g
                v-if="p.type === 'venue'"
                class="venue"
                :class="{ 'is-hot': hover === p.key }"
                role="button"
                tabindex="0"
                :aria-label="`进入${p.label}`"
                @pointerenter="hover = p.key"
                @pointerleave="hover = null"
                @focus="hover = p.key"
                @blur="hover = null"
                @click="go(p.key)"
                @keyup.enter="go(p.key)"
              >
                <path class="venue__shadow" :d="p.shadow" fill="#6b4b69" opacity=".16" />
                <path class="venue__halo" :d="p.halo" fill="#fff6fb" opacity=".0" />
                <g class="venue__body">
                  <path :d="p.faces.left" :fill="p.wallL" />
                  <path :d="p.faces.right" :fill="p.wallR" />
                  <!-- 接触阴影：压在家具和门之前，被门口的东西自然盖住 -->
                  <path
                    v-for="(ad, i) in p.ao"
                    :key="`ao${i}`"
                    :d="ad.d"
                    :fill="ad.fill"
                    :opacity="ad.opacity"
                  />
                  <path
                    v-for="(dc, i) in p.deco"
                    :key="`dc${i}`"
                    :d="dc.d"
                    :fill="dc.fill || 'none'"
                    :stroke="dc.stroke || 'none'"
                    :stroke-width="dc.sw || 0"
                    :opacity="dc.opacity == null ? 1 : dc.opacity"
                  />
                  <path v-for="(rp, i) in p.roofParts" :key="`rf${i}`" :d="rp.d" :fill="rp.fill" />
                  <!-- 门牌：店名首字。SVG text 会跟着 viewBox 缩，所以字号按 viewBox 算 -->
                  <text
                    v-for="(t, i) in p.labels"
                    :key="`lb${i}`"
                    class="venue__plaque"
                    :x="t.x"
                    :y="t.y"
                    :font-size="t.size"
                    text-anchor="middle"
                  >{{ t.text }}</text>
                </g>
              </g>

              <!-- 樱花树：点一下会落一阵花雨 -->
              <g v-else-if="p.type === 'tree'" class="tree" @click="burstPetals" role="button" tabindex="0"
                 aria-label="摇一摇樱花树" @keyup.enter="burstPetals">
                <path :d="p.shadow" fill="#6b4b69" opacity=".15" />
                <path :d="p.trunk" fill="#6f4e59" />
                <path :d="p.branch" fill="none" stroke="#6f4e59" stroke-width="2.6" stroke-linecap="round" />
                <ellipse
                  v-for="(b, i) in p.blobs"
                  :key="`b${i}`"
                  :cx="b.cx" :cy="b.cy" :rx="b.rx" :ry="b.ry"
                  :fill="b.fill" :opacity="b.opacity"
                />
                <circle v-for="(d, i) in p.dots" :key="`dt${i}`" :cx="d[0]" :cy="d[1]" :r="d[2]"
                        fill="#fff2f3" opacity=".8" />
              </g>

              <!-- 路灯 -->
              <g v-else-if="p.type === 'lamp'">
                <path :d="p.shadow" fill="#6b4b69" opacity=".16" />
                <path :d="p.pole" fill="none" stroke="#6b4b62" stroke-width="3.2" stroke-linecap="round" />
                <circle :cx="p.bx" :cy="p.by - 48" r="16" fill="url(#lampGlow)" />
                <path :d="p.head" fill="#ffe8b4" stroke="#6b4b62" stroke-width="1.8" />
                <path :d="p.cap" fill="none" stroke="#6b4b62" stroke-width="2" stroke-linecap="round" />
              </g>

              <!-- 长椅 -->
              <g v-else-if="p.type === 'bench'">
                <path :d="p.shadow" fill="#6b4b69" opacity=".16" />
                <path :d="p.seat" fill="#d5a888" />
                <path :d="p.back" fill="#c1937a" />
                <path :d="p.legs" fill="none" stroke="#8a6a5a" stroke-width="2.6" stroke-linecap="round" />
              </g>

              <!-- 灌木 -->
              <g v-else-if="p.type === 'bush'">
                <path :d="p.shadow" fill="#6b4b69" opacity=".14" />
                <ellipse :cx="p.bx - 7" :cy="p.by - 7" rx="11" ry="8" fill="#a3bb8c" />
                <ellipse :cx="p.bx + 8" :cy="p.by - 8" rx="10" ry="8" fill="#b5c9a0" />
                <ellipse :cx="p.bx" :cy="p.by - 14" rx="10" ry="8" fill="#adc496" />
                <circle :cx="p.bx - 6" :cy="p.by - 12" r="2.4" fill="#ffd3de" />
                <circle :cx="p.bx + 7" :cy="p.by - 13" r="2" fill="#fff0e6" />
              </g>

              <!-- 小溪上的石桥 -->
              <g v-else-if="p.type === 'bridge'">
                <path :d="p.side" fill="#a98d83" />
                <path :d="p.deck" fill="#e0c9b5" />
                <path :d="p.grain" fill="none" stroke="#c2a693" stroke-width="1.4" />
                <path :d="p.rail" fill="none" stroke="#7d5c53" stroke-width="2.4" stroke-linecap="round" />
                <path :d="p.posts" fill="none" stroke="#7d5c53" stroke-width="2.2" stroke-linecap="round" />
              </g>

              <!-- 凉亭 -->
              <g v-else-if="p.type === 'gazebo'">
                <path :d="p.shadow" fill="#6b4b69" opacity=".16" />
                <path v-for="(pp, i) in p.parts" :key="`gz${i}`" :d="pp.d" :fill="pp.fill" />
              </g>

              <!-- 樱花钟楼 -->
              <g v-else-if="p.type === 'clockTower'" class="clocktower">
                <path :d="p.shadow" fill="#6b4b69" opacity=".16" />
                <path v-for="(pp, i) in p.parts" :key="`ct${i}`" :d="pp.d" :fill="pp.fill" />
              </g>

              <!-- 通用道具：电线杆、自行车、回收箱这类，一个 parts 数组就够 -->
              <g v-else-if="p.type === 'prop'">
                <path v-for="(pp, i) in p.parts" :key="`pg${i}`" :d="pp.d"
                      :fill="pp.fill || 'none'" :stroke="pp.stroke || 'none'"
                      :stroke-width="pp.sw || 0" :opacity="pp.opacity == null ? 1 : pp.opacity" />
              </g>

              <!-- 小箱子：贩卖机 / 杂物 -->
              <g v-else-if="p.type === 'box'">
                <path v-for="(pp, i) in p.parts" :key="`bp${i}`" :d="pp.d" :fill="pp.fill" />
                <path v-if="p.glow" :d="p.glow" fill="rgba(255, 240, 198, .9)" />
                <path v-if="p.cap" :d="p.cap" fill="#f5a3b3" />
              </g>

              <!-- 铁轨 -->
              <g v-else-if="p.type === 'track'">
                <path v-for="(pp, i) in p.parts" :key="`tk${i}`" :d="pp.d"
                      :fill="pp.fill || 'none'" :stroke="pp.stroke || 'none'" :stroke-width="pp.sw || 0" />
              </g>

              <!-- 停靠的小电车 -->
              <g v-else-if="p.type === 'train'" class="train">
                <path v-for="(pp, i) in p.parts" :key="`tn${i}`" :d="pp.d" :fill="pp.fill || 'none'" />
              </g>

              <!-- 石头 -->
              <g v-else-if="p.type === 'rock'">
                <path :d="p.body" fill="#b7a7bd" />
                <path :d="p.lit" fill="#cbbcd0" />
              </g>

              <!-- 广场喷泉 -->
              <g v-else-if="p.type === 'fountain'" class="fountain">
                <path :d="p.shadow" fill="#6b4b69" opacity=".15" />
                <path :d="p.basinOuter" fill="#dcc6c4" />
                <path :d="p.water" fill="url(#waterGrad)" />
                <path :d="p.basinInner" fill="none" stroke="#f4e3de" stroke-width="2" opacity=".8" />
                <path :d="p.column" fill="#e6d2cf" />
                <path :d="p.columnShade" fill="#c9aeae" />
                <ellipse :cx="p.bx" :cy="p.by - 36" rx="15" ry="7.5" fill="#e8d3cf" />
                <ellipse :cx="p.bx" :cy="p.by - 38" rx="11" ry="5.4" fill="#b6dde8" />
                <g class="fountain__jet" stroke="#ffffff" stroke-width="1.8" fill="none" opacity=".75" stroke-linecap="round">
                  <path :d="p.jetLeft" />
                  <path :d="p.jetRight" />
                </g>
              </g>

              <!-- 公园里站着的小人：纯爷们不用建模，几笔剪影就够 -->
              <g v-else-if="p.type === 'walker'" class="walker">
                <ellipse :cx="p.bx + 5" :cy="p.by + 2.4" rx="10" ry="4.6" fill="#6b4b69" opacity=".18" />
                <ellipse :cx="p.bx" :cy="p.by" rx="15" ry="6" fill="none" stroke="#fff4f9" stroke-width="1.6"
                         class="walker__ring" />
                <path :d="p.body" fill="#e2919f" />
                <circle :cx="p.bx" :cy="p.by - 30" r="7.6" fill="#ffe3d2" />
                <path :d="p.hair" fill="#584152" />
              </g>
            </g>
          </g>

          <!-- ---------- 昼夜：铺满取景框的一层色片，fill 全交给 CSS 变量 ----------
               白天 --sky-tint 是 transparent，这一层等于不存在；
               夜里额外叠 multiply，把整块小岛压进蓝紫里 -->
          <rect
            class="town__tint"
            :x="vb.x - vb.w"
            :y="vb.y - vb.h"
            :width="vb.w * 3"
            :height="vb.h * 3"
            fill="var(--sky-tint, transparent)"
            pointer-events="none"
            aria-hidden="true"
          />

          <!-- ---------- 夜景灯：画在夜色之上，才亮得起来 ----------
               白天 v-if 不渲染，DOM 里连节点都没有，保证白天逐像素不变 -->
          <g v-if="sky === 'night'" class="nightlights" pointer-events="none" aria-hidden="true">
            <!-- 广场地面的暖色反射（灯和窗落在地上的一团） -->
            <ellipse
              :cx="plaza.cx"
              :cy="plaza.cy + 6"
              :rx="plaza.rx * 1.15"
              :ry="plaza.ry * 1.1"
              fill="url(#plazaWarm)"
              opacity=".34"
            />
            <!-- 窗玻璃：连同形状一起重画一遍，压不住立面细节就靠这一层 -->
            <path
              v-for="(w, i) in litWindows"
              :key="`lw${i}`"
              :d="w"
              fill="#ffe2a8"
              opacity=".85"
            />
            <!-- 路灯：半径 40 的暖光晕，灯下再补一圈落在地上的光斑 -->
            <g v-for="(l, i) in lampHalos" :key="`lh${i}`">
              <ellipse :cx="l.x" :cy="l.y + 46" :rx="26" :ry="12" fill="url(#plazaWarm)" opacity=".5" />
              <circle :cx="l.x" :cy="l.y" r="40" fill="url(#lampNight)" opacity=".35" />
            </g>
          </g>
        </svg>

        <!-- 建筑名牌：放在 HTML 层，字号不随 SVG 缩放，手机上也可读 -->
        <div class="hotspots">
          <button
            v-for="s in spots"
            :key="s.key"
            type="button"
            class="hotspot"
            :class="{ 'is-hot': hover === s.key }"
            :style="{ left: s.px + 'px', top: s.py + 'px' }"
            @pointerenter="hover = s.key"
            @pointerleave="hover = null"
            @click="go(s.key)"
          >
            <span class="hotspot__cn">{{ s.label }}</span>
            <span class="hotspot__en">{{ s.en }}</span>
            <i class="hotspot__tail"></i>
          </button>
        </div>
      </div>

      <!-- 左右翻页箭头：切到下一个街区 -->
      <button
        class="mapnav mapnav--prev"
        type="button"
        aria-label="上一张地图"
        @click="prevPage"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
          <path d="M14.5 5 7.5 12l7 7" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <button
        class="mapnav mapnav--next"
        type="button"
        aria-label="下一张地图"
        @click="nextPage"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
          <path d="M9.5 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>

      <!-- 昼夜 / 天气：两个按钮手动切，不自动流逝（转一圈会晕） -->
      <div class="ambience" role="group" aria-label="昼夜与天气">
        <button
          class="amb__btn"
          type="button"
          :title="`时间：${skyLabel}　点击切换 白天 → 黄昏 → 夜晚`"
          @click="cycleSky"
        >
          <i class="amb__dot" :style="{ background: skyDot }"></i>
          <b>{{ skyLabel }}</b>
          <em>时间</em>
        </button>
        <button
          class="amb__btn"
          type="button"
          :title="`天气：${weatherLabel}　点击切换 晴 → 雨 → 雪`"
          @click="cycleWeather"
        >
          <i class="amb__dot" :style="{ background: weatherDot }"></i>
          <b>{{ weatherLabel }}</b>
          <em>天气</em>
        </button>
      </div>

      <!-- 底部页签：全景 / 本町 / 商店街 / 学校·车站 -->
      <nav class="mapdots" aria-label="地图分页">
        <button
          v-for="(p, i) in PAGE_DEFS"
          :key="p.key"
          type="button"
          class="mapdot"
          :class="{ 'is-on': i === page }"
          :aria-current="i === page ? 'true' : 'false'"
          @click="goPage(i)"
        >
          <b>{{ p.label }}</b>
          <i>{{ p.en }}</i>
        </button>
        <span class="mapdots__hint">← → 切换地图</span>
      </nav>

      <!-- 钱包胶囊：金币 / 体力，和各个店铺页面共用同一份状态 -->
      <div class="town__wallet" aria-label="钱包状态">
        <span class="tw__coin"><i>¥</i>{{ wallet.money }}</span>
        <span class="tw__sep"></span>
        <span class="tw__energy">
          <b>{{ wallet.energy }}</b><i>/{{ wallet.energyMax }}</i>
          <em>体力</em>
        </span>
        <span class="tw__sep"></span>
        <span class="tw__mood">
          <b :style="{ color: moodMeta.color }">{{ mood }}</b>
          <em>心情 · {{ moodMeta.label }}</em>
        </span>
      </div>

      <!-- 真实花瓣动画层 -->
      <canvas ref="petalCanvas" class="town__petals" aria-hidden="true"></canvas>

      <!-- 首页文案 -->
      <section class="town__intro">
        <p class="town__eyebrow"><span></span>SAKURA TOWN · 樱花小镇</p>
        <h1>点一下，<br /><em>走进任何一间屋。</em></h1>
        <p class="town__lede">
          地势一直铺到画框外面 —— 九间屋子散在坡上，一座公园，镇外有田，一条开往海边的铁轨。
        </p>
        <div class="town__actions">
          <button class="town__primary" type="button" @click="go('home')">
            走进书店
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
          <button class="town__secondary" type="button" @click="go('park')">去公园坐坐</button>
          <button class="town__secondary" type="button" @click="go('backhill')">上后山</button>
        </div>
        <p class="town__click-hint"><span>✦</span>点建筑进屋，点樱花树撒一场花</p>

        <!-- 属性速览：完整面板在各栋楼页面的 HUD 里 -->
        <div class="town__stats">
          <p class="town__stats-title">称号 · <b>{{ title }}</b></p>
          <ul class="town__stats-list">
            <li v-for="s in visibleStats" :key="s.key" :title="`${s.label} ${stats[s.key]}（Lv.${levelOf(s.key)}）`">
              <span class="town__stats-dot" :style="{ background: s.color }"></span>
              <em>{{ s.label }}</em>
              <b>{{ stats[s.key] }}</b>
            </li>
          </ul>
        </div>
      </section>

      <p class="town__foot">SAKURA NOTE · A LITTLE TOWN FOR SLOW DAYS</p>
      <div class="town__vig" aria-hidden="true"></div>
    </main>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { stats, visibleStats, levelOf, title, mood, moodMeta } from '../composables/useStats'
import { motionEnabled } from '../composables/useMotion'
import { useEconomy } from '../composables/useEconomy'
import SiteNav from './SiteNav.vue'
import { toast } from '../composables/useToast'
import { gainOnce } from '../composables/usePlaces'

defineProps({
  user: { type: Object, default: null }
})
const emit = defineEmits(['navigate', 'logout'])

// 金币 / 体力：和小镇其它页面共用同一份单例，逛一圈回来数字也是对的
const { wallet, refresh: refreshWallet, startTicker } = useEconomy()

/** 场景跳转：统一走 App.vue 的 navigate 事件
 *  钟楼是例外：它没有页面，只响一声钟 + 一条提示（音效是占位，没接音频文件） */
let bellMsgAt = 0
let bellCtx = null

function ringBell () {
  const now = Date.now()
  if (now - bellMsgAt < 1800) return
  bellMsgAt = now

  try {
    const AC = window.AudioContext || window.webkitAudioContext
    if (AC) {
      if (!bellCtx) bellCtx = new AC()
      if (bellCtx.state === 'suspended') bellCtx.resume()
      const t0 = bellCtx.currentTime
      // 四个泛音叠一起，指数衰减 —— 比单音更像钟
      ;[523.25, 784, 1046.5, 1568].forEach((f, i) => {
        const osc = bellCtx.createOscillator()
        const gain = bellCtx.createGain()
        osc.type = 'sine'
        osc.frequency.value = f
        gain.gain.setValueAtTime(0, t0)
        gain.gain.linearRampToValueAtTime(0.15 / (i + 1.2), t0 + 0.012)
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.2)
        osc.connect(gain)
        gain.connect(bellCtx.destination)
        osc.start(t0)
        osc.stop(t0 + 2.3)
      })
    }
  } catch (e) {
    // 没有音频环境（或用户没交互过）就静音，只弹提示
  }

  // 敲钟是「许愿」，不花钱但也不能站着连点：三分钟一次
  gainOnce('clock', 3 * 60 * 1000, { mystic: 1, luck: 1 })
  toast.info('钟声响过，小镇慢了一拍。')
}

function go (key) {
  if (key === 'clock') {
    ringBell()
    return
  }
  emit('navigate', key)
}

/* =========================================================
   等距（2:1 斜轴）投影 —— 整张地图的地基
   gx 往画面右下、gy 往画面左下，高度 z 直接减在屏幕上。
   这是标准的 2.5D 平行投影：没有透视缩放，所以远近一样大，
   看起来像游戏里的俯视地图，但每栋楼都有正面和侧面。
   ========================================================= */
/* ---------------------------------------------------------
   取景框：不再是小岛的四个角，而是「一整片铺到画框外」的地面。
   镜头同时往后退了 1/SPREAD，所以屏幕上的房子比原来小 20% 左右，
   而房子与房子之间的空地是实打实地拉开了 —— 疏密感来自这里，
   不是靠在框里硬塞。
   --------------------------------------------------------- */
const VBX = -140
const VBY = 262
const VBW = 1360
const VBH = 840
const HW = 33        // 半格宽
const HH = 16.5      // 半格高（2:1）
const OX = 500       // 格子原点在画布上的位置
const OY = 150

/* =========================================================
   摊开系数：地图从 23×23 加到 G×G，并把所有「位置」按 SPREAD
   往外推（相对镇中心），而楼本身的面宽、进深按同一比例收回来。
   —— 只动位置、不动体量，房子在屏幕上还是原来那么大，
      它们之间的空地却多了 24%，这就是「不挤」的全部来源。
   高度 z 是像素，不参与换算，所以楼的高宽比不变。
   ========================================================= */
const G = 29
const SPREAD = 1.24
const OLD_C = 11.5            // 原来 23 格的中心
const NEW_C = G / 2           // 现在 29 格的中心：14.5
const spread = (v) => NEW_C + (v - OLD_C) * SPREAD
/** 只摊位置、不动体量：楼的面宽 / 进深都过一遍这个 */
const SZ = (v) => v / SPREAD

const round1 = (n) => Math.round(n * 10) / 10
const P = (p) => `${round1(p[0])} ${round1(p[1])}`
/** 格坐标 (gx, gy) + 高度 z → 屏幕坐标（格坐标先过一遍摊开） */
function ip (x, y, z = 0) {
  const sx = spread(x)
  const sy = spread(y)
  return [OX + (sx - sy) * HW, OY + (sx + sy) * HH - z]
}
const poly = (pts) => 'M' + pts.map(P).join('L') + 'Z'

/* =========================================================
   光照：一处定方向，全图共用
   —— 太阳在左后方（-x, -y），影子一律往右下（+x）铺。
      抬得越高，影子越长；投影全部从 ip() 出发，改 G / HW 也不会错位。
   ========================================================= */
const LIGHT_DX = 0.55   // 每单位高度的水平位移（px）
const LIGHT_DY = 0.28   // 每单位高度的垂直位移（px），圆脚物体直接按屏幕算

/**
 * 建筑投影：底面四角 + 顶面四角落地，收成凸包。
 * 平移量 = 高度 × 光照向量，所以矮楼短影、高楼长影，
 * 侧面还会拖出一段斜边，读起来才是「立在地上」而不是「浮在纸上」。
 */
function shadowOf (x0, y0, x1, y1, h) {
  // 只沿 +x 推：屏幕上 1 格 = (HW, HH)，所以位移正好是 (LIGHT_DX·h, 0.5·LIGHT_DX·h)。
  // 之前 +x 和 +y 各推一份，两股在屏幕上互相抵消，影子变成「偏正下方」——
  // 世界坐标里 +y 是往左下走，这点最容易写错。
  const dx = (LIGHT_DX * h) / HW
  const base = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
  const pts = []
  for (const [x, y] of base) {
    pts.push(ip(x, y, 0))
    pts.push(ip(x + dx, y, 0))
  }
  return poly(hull(pts))
}

/** 屏幕坐标的凸包（单调链），8 个点足够，别上正经算法库 */
function hull (pts) {
  const p = pts.slice().sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]))
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const lower = []
  for (const q of p) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop()
    lower.push(q)
  }
  const upper = []
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i]
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop()
    upper.push(q)
  }
  lower.pop()
  upper.pop()
  return lower.concat(upper)
}

/** 圆脚物体（树、喷泉、路灯）的椭圆投影：同样往右下偏，长度跟高度走 */
function discShadow (x, y, rx, ry, h) {
  const [cx, cy] = ip(x, y)
  const k = 0.6                    // 椭圆中心只取一半偏移，让影子仍盖住脚下
  return ellipsePath(
    cx + LIGHT_DX * h * k,
    cy + LIGHT_DY * h * k,
    rx, ry
  )
}

/** 接触阴影：沿两个可见墙脚各压一条暗带，把楼「按」在地上 */
function contactAO (x0, y0, x1, y1) {
  const ins = 0.07       // 内缩约 2px（HW = 33）
  const zTop = 7          // 暗带高度
  const d1 = '#4c3448'
  return [
    // 正面（y = y1）
    { d: poly([ip(x0 + ins, y1, 0), ip(x1 - ins, y1, 0), ip(x1 - ins, y1, zTop), ip(x0 + ins, y1, zTop)]), fill: d1, opacity: 0.22 },
    // 右面（x = x1）
    { d: poly([ip(x1, y0 + ins, 0), ip(x1, y1 - ins, 0), ip(x1, y1 - ins, zTop), ip(x1, y0 + ins, zTop)]), fill: d1, opacity: 0.22 },
    // 贴地那一线再压一道，接缝处才有「暗线」
    { d: poly([ip(x0 + ins, y1, 0), ip(x1 - ins, y1, 0), ip(x1 - ins, y1, 2), ip(x0 + ins, y1, 2)]), fill: d1, opacity: 0.3 },
    { d: poly([ip(x1, y0 + ins, 0), ip(x1, y1 - ins, 0), ip(x1, y1 - ins, 2), ip(x1, y0 + ins, 2)]), fill: d1, opacity: 0.3 }
  ]
}

/* ---------- 明暗工具：一处算，30 个色值不用手改 ---------- */
/** amt > 0 朝白色插值（提亮），amt < 0 朝黑色插值（压暗） */
function shadeHex (hex, amt) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''))
  if (!m) return hex
  const v = parseInt(m[1], 16)
  const ch = [(v >> 16) & 255, (v >> 8) & 255, v & 255]
  const out = ch.map((c) => {
    const r = amt >= 0 ? c + (255 - c) * amt : c * (1 + amt)
    return Math.max(0, Math.min(255, Math.round(r)))
  })
  return '#' + out.map((c) => c.toString(16).padStart(2, '0')).join('')
}
const lighten = (hex, amt) => shadeHex(hex, Math.abs(amt))
const darken = (hex, amt) => shadeHex(hex, -Math.abs(amt))
/** 屏幕坐标系里的椭圆（挂钟、配重片这类圆件用） */
function ellipsePath (cx, cy, rx, ry) {
  return `M${round1(cx - rx)} ${round1(cy)}a${round1(rx)} ${round1(ry)} 0 1 0 ${round1(rx * 2)} 0a${round1(rx)} ${round1(ry)} 0 1 0 ${round1(-rx * 2)} 0Z`
}

/* ---------- 地面：一块铺到画框外的陆地，不再是浮空岛 ---------- */
/* 2:1 的菱形要把 16:9 的取景框整个盖住，半边长必须比框的对角还长，
   所以这里不是「把小岛画大」，而是干脆没有边 —— 四条岸全都落在镜头外，
   屏幕里任何一点都是实地，底下的岩石、侧壁、瀑布自然也都不需要了。 */
const LAND = 58
const island = {
  grass: poly([
    ip(NEW_C - LAND, NEW_C - LAND),
    ip(NEW_C + LAND, NEW_C - LAND),
    ip(NEW_C + LAND, NEW_C + LAND),
    ip(NEW_C - LAND, NEW_C + LAND)
  ])
}

/* ---------- 地面：网格 / 广场 / 道路 ---------- */
const gridLines = []
for (let i = 1; i < G; i++) {
  gridLines.push(`M${P(ip(i, 0))}L${P(ip(i, G))}`)
  gridLines.push(`M${P(ip(0, i))}L${P(ip(G, i))}`)
}

/** 把一条折线撑成有宽度的带状（宽度按屏幕像素算），用来铺路 */
function ribbon (pts, w) {
  const s = pts.map(([x, y]) => ip(x, y))
  const left = []
  const right = []
  for (let i = 0; i < s.length; i++) {
    const a = s[Math.max(0, i - 1)]
    const b = s[Math.min(s.length - 1, i + 1)]
    let dx = b[0] - a[0]
    let dy = b[1] - a[1]
    const len = Math.hypot(dx, dy) || 1
    dx /= len
    dy /= len
    const hw = w / 2
    left.push([s[i][0] - dy * hw, s[i][1] + dx * hw])
    right.push([s[i][0] + dy * hw, s[i][1] - dx * hw])
  }
  const pts2 = [...left, ...right.reverse()]
  return 'M' + pts2.map(P).join('L') + 'Z'
}

// 广场圆心：略微靠前，避免被前排的房子和树整个盖住
const PCX = 8.5
const PCY = 8.5
const plazaC = ip(PCX, PCY)
// 广场铺装的半径跟地砖一样按 SPREAD 放大：地砖是按格坐标画的，会自动跟着摊，
// 底下这层椭圆不乘上去就比地砖小一圈，边缘会露出来。
const plaza = { cx: plazaC[0], cy: plazaC[1], rx: 88 * SPREAD, ry: 44 * SPREAD }

/* 广场地砖：同心方砖（格坐标里的正方形 = 屏幕上的菱形），三圈换明度。
   外圈最亮做「边石」，内圈压深，中心那圈最浅，视觉上往中心收。 */
const plazaRings = [
  { half: 2.5, fill: '#f7e9df', edge: '#cfa9a4' },
  { half: 1.78, fill: '#e2c7c1', edge: '#c49b98' },
  { half: 1.08, fill: '#f3dcd4', edge: '#cb9f9c' }
].map((r) => ({
  d: poly([
    ip(PCX - r.half, PCY - r.half), ip(PCX + r.half, PCY - r.half),
    ip(PCX + r.half, PCY + r.half), ip(PCX - r.half, PCY + r.half)
  ]),
  fill: r.fill,
  edge: r.edge
}))
// 径向砖缝：把外圈再切成八块
const plazaSpokes = [0, 45, 90, 135].map((deg) => {
  const a = (deg * Math.PI) / 180
  const dx = Math.cos(a)
  const dy = Math.sin(a)
  return `M${P(ip(PCX - dx * 2.5, PCY - dy * 2.5))}L${P(ip(PCX + dx * 2.5, PCY + dy * 2.5))}`
})

/* 樱花纹样地雕：围在喷泉外圈的一朵五瓣
   —— 喷泉占了正中心，雕在中心会被整个盖住，所以做成「围着喷泉的一朵花」。
      花瓣必须有缺口（樱花和梅花的区别就在这一刀），用椭圆只会是一团粉色。 */
function petalPath (cx, cy, len, wide, a) {
  const ux = Math.cos(a)
  const uy = Math.sin(a) * 0.52          // 等距里纵向压一半
  const nx = -uy
  const ny = ux
  const bx = cx - ux * len * 0.45
  const by = cy - uy * len * 0.45
  const lidx = 0.06
  const l = [cx + ux * len * lidx + nx * wide, cy + uy * len * lidx + ny * wide]
  const r = [cx + ux * len * lidx - nx * wide, cy + uy * len * lidx - ny * wide]
  const t1 = [cx + ux * len * 0.55 + nx * wide * 0.34, cy + uy * len * 0.55 + ny * wide * 0.34]
  const t2 = [cx + ux * len * 0.55 - nx * wide * 0.34, cy + uy * len * 0.55 - ny * wide * 0.34]
  const nt = [cx + ux * len * 0.36, cy + uy * len * 0.36]
  return `M${P([bx, by])}Q${P(l)} ${P(t1)}L${P(nt)}L${P(t2)}Q${P(r)} ${P([bx, by])}Z`
}

const plazaSakura = (() => {
  const { cx, cy } = plaza
  const K = SPREAD               // 广场整体放大了，纹样跟着一起放大，比例才对
  const petals = []
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2
    const px = cx + Math.cos(a) * 56 * K
    const py = cy + Math.sin(a) * 56 * K * 0.52
    petals.push({ d: petalPath(px, py, 52 * K, 15 * K, a) })
    // 内层小一号的花瓣，做出「雕进去」的层次
    petals.push({ d: petalPath(px, py - 1.6, 30 * K, 8.4 * K, a) })
  }
  const stamens = []
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2
    stamens.push([round1(cx + Math.cos(a) * 28 * K), round1(cy + Math.sin(a) * 28 * K * 0.52)])
  }
  return {
    petals,
    stamens,
    // 外框：一道细粉圈，把地雕从地砖里「圈」出来
    frame: { rx: 82 * K, ry: 41 * K }
  }
})()

const ROADS = [
  // ---- 主街：广场东缘 → 镇东。只做单侧临街（北排三家都是门朝街的），
  //      南侧整条带子留给花坛/矮墙/长椅 —— 那里任何高过 25px 的东西都会把街吃掉 ----
  { pts: [[10.2, 8.8], [13.2, 8.79], [16.6, 8.79], [20.6, 8.80]], w: 50 },
  // ---- 中央大街：广场东南角 → 站前小广场。南北向，两侧的楼挡不住它 ----
  { pts: [[8.7, 10.9], [8.9, 13.6], [9.4, 16.2], [10.2, 17.0]], w: 54 },
  // ---- 住宅巷：广场西侧 → 家的门口 ----
  { pts: [[7.0, 8.6], [5.4, 8.72], [3.2, 8.82], [1.8, 9.0]], w: 34 },
  // ---- 学校巷：书店和咖啡馆之间那道缝，通到学校门口 ----
  { pts: [[14.62, 8.79], [14.6, 6.1], [15.3, 5.15], [17.0, 4.85]], w: 24 },
  // ---- 公园入口：住宅巷往南岔一条 ----
  { pts: [[3.3, 8.78], [3.0, 9.5], [2.9, 10.05]], w: 24 },
  // ---- 东侧小径：主街东端 → 集市，把东南角接进路网 ----
  { pts: [[20.5, 9.25], [21.0, 11.6], [20.5, 13.8], [19.2, 16.0]], w: 24 },
  // ---- 田间小路：从铁轨那一头往南拐进田里，一直走到画框外 ----
  //      地面铺满之后，前景不能只有草地：一条走到画的边上的路，
  //      比任何"这里还有更多地方"的装饰都直接
  { pts: [[12.0, 22.6], [12.6, 25.4], [13.6, 28.2], [14.4, 31.4], [15.0, 34.6]], w: 20 }
]
/* 路面分格缝：每隔 0.8 格横着划一道浅缝。
   —— 沿折线在「格坐标」里量距离，再转屏幕算垂线，
      这样弯道上的缝也是顺着路面走的，不会歪。 */
function roadSeams (pts, w, step = 0.8) {
  const out = []
  let carry = 0
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i]
    const [bx, by] = pts[i + 1]
    const len = Math.hypot(bx - ax, by - ay) || 1
    const ux = (bx - ax) / len
    const uy = (by - ay) / len
    let d = carry
    while (d < len) {
      const gx = ax + ux * d
      const gy = ay + uy * d
      const [sx, sy] = ip(gx, gy)
      const [tx, ty] = ip(gx + ux * 0.12, gy + uy * 0.12)
      let dx = tx - sx
      let dy = ty - sy
      const l = Math.hypot(dx, dy) || 1
      dx /= l
      dy /= l
      const hw = w / 2 - 2
      out.push(`M${P([round1(sx - dy * hw), round1(sy + dx * hw)])}L${P([round1(sx + dy * hw), round1(sy - dx * hw)])}`)
      d += step
    }
    carry = d - len
  }
  return out
}

const roads = ROADS.map((r) => ({
  // 三层：土壤过渡带（压在草上）→ 路缘石（比路面亮，让路浮起来）→ 路面
  soil: ribbon(r.pts, r.w + 15),
  curb: ribbon(r.pts, r.w + 9),
  body: ribbon(r.pts, r.w),
  seams: roadSeams(r.pts, r.w)
}))

/* 路口构件：转角石 / 井盖 / 排水沟箅子 —— 都是贴地的，画在路面之后 */
/** 格坐标里的方砖（地面上的一块石板） */
function pave (gx, gy, half, fill, stroke) {
  return {
    d: poly([ip(gx - half, gy - half), ip(gx + half, gy - half), ip(gx + half, gy + half), ip(gx - half, gy + half)]),
    fill,
    stroke
  }
}
const roadFurniture = (() => {
  const out = []
  // 转角石：三条主干汇进广场的位置各一块，路口才有「收口」
  const corners = [[10.2, 8.16], [7.34, 9.86], [8.62, 10.56], [15.02, 8.14]]
  corners.forEach(([gx, gy], i) => {
    out.push({ kind: 'stone', ...pave(gx, gy, 0.2, '#e4d2c8', 'rgba(150,112,120,.5)') })
    // 转角石上再压一小块亮面，才像「砌进去的」
    out.push({ kind: 'stone', ...pave(gx + 0.04 * (i % 2 ? 1 : -1), gy + 0.02, 0.12, '#f0e2d8') })
  })
  // 井盖：两块，圆心 + 内圈 + 两道横档
  ;[[11.7, 8.5], [9.86, 13.4]].forEach(([gx, gy]) => {
    const [cx, cy] = ip(gx, gy)
    out.push({
      kind: 'manhole',
      ring: `M${P([round1(cx - 9), round1(cy)])}a9 4.5 0 1 0 18 0a9 4.5 0 1 0 -18 0Z`,
      inner: `M${P([round1(cx - 6), round1(cy)])}a6 3 0 1 0 12 0a6 3 0 1 0 -12 0Z`,
      bars: `M${P([round1(cx - 6), round1(cy + 1.4)])}h12M${P([round1(cx - 5), round1(cy - 1.4)])}h10`
    })
  })
  // 排水沟箅子：贴着路缘，三道横条
  ;[[10.5, 9.0], [13.5, 8.72], [9.3, 11.9]].forEach(([gx, gy]) => {
    const [cx, cy] = ip(gx, gy)
    out.push({
      kind: 'grate',
      box: `M${P([round1(cx - 7), round1(cy)])}l7 -3.5l7 3.5l-7 3.5Z`,
      bars: `M${P([round1(cx - 4), round1(cy - 2)])}l0 4M${P([round1(cx), round1(cy - 3.2)])}l0 6.4M${P([round1(cx + 4), round1(cy - 2)])}l0 4`
    })
  })
  return out
})()

// 花圃：沿路撒几簇，给地面加点颜色
const flowerColors = ['#ffd4e5', '#e4c6f0', '#fff1db', '#d5e3cf', '#ffc0b0']
const BED_SPECS = [
  [4.0, 8.6], [9.8, 4.6], [4.0, 3.0], [5.2, 12.4], [14.6, 9.4], [3.4, 7.4],
  [14.4, 2.6], [1.4, 15.4], [19.6, 4.4], [6.9, 4.9], [12.4, 9.5], [5.0, 16.2],
  [15.0, 12.6], [18.2, 15.0], [19.8, 18.0], [4.2, 19.4],
  // 外圈：路走到头之后，草地上得有点颜色，不然远端就是一块纯绿
  [22.8, 14.6], [17.0, 22.4], [10.8, 24.6], [3.2, 17.8], [23.0, 8.4], [7.4, 19.8]
]
const flowerBeds = BED_SPECS.map(([gx, gy], i) => {
  const [cx, cy] = ip(gx, gy)
  const rx = 26 + (i % 3) * 6
  const ry = rx / 2
  const points = []
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2 + i
    points.push([
      round1(cx + Math.cos(a) * rx * 0.72),
      round1(cy + Math.sin(a) * ry * 0.72),
      round1(2.4 + (k % 3) * 0.9),
      flowerColors[(k + i) % flowerColors.length]
    ])
  }
  return { cx, cy, rx, ry, points }
})

/* =========================================================
   草地：三层明度斑块
   —— 斑块要「大而淡」才起作用。原来的 0.8~1.6 格半径在缩略图里
      只是一堆噪点，看着还是一块糊色；半径 3~6 格 + opacity .03~.05
      才能把地面压出起伏。边缘用 12 边形 + 正弦抖动，不是椭圆。
   ========================================================= */
const PATCH_TONES = [
  { fill: '#9fb87f', o: 0.058 },  // 层一：暗块（低洼/背光）
  { fill: '#eaf2d4', o: 0.05 },   // 层二：亮块（高处受光）
  { fill: '#d6d9a2', o: 0.042 }   // 层三：暖块（偏黄的枯草）
]
const PATCH_SPECS = [
  // [gx, gy, r, 层]
  [4.0, 4.6, 5.6, 0], [10.6, 3.4, 5.0, 0], [16.4, 6.2, 4.6, 0],
  [2.6, 11.4, 5.2, 0], [8.2, 12.8, 6.0, 0], [14.2, 12.2, 5.0, 0],
  [18.0, 10.2, 4.0, 0], [6.2, 17.4, 4.6, 0], [12.4, 18.0, 4.2, 0],
  [7.0, 7.6, 4.4, 1], [13.0, 5.0, 4.8, 1], [17.6, 3.4, 4.0, 1],
  [1.8, 7.8, 4.2, 1], [3.6, 15.0, 4.8, 1], [16.6, 15.4, 4.4, 1],
  [9.4, 10.0, 3.6, 2], [11.8, 9.0, 3.2, 2], [5.0, 9.8, 3.4, 2],
  [15.2, 8.2, 3.0, 2], [8.0, 15.6, 3.8, 2]
]
/** 不规则斑块：12 个顶点，半径按正弦抖动，边缘才不像椭圆 */
function blobPath (cx, cy, rx, ry, seed) {
  const pts = []
  const nv = 12
  for (let i = 0; i < nv; i++) {
    const a = (i / nv) * Math.PI * 2
    const k = 0.76 + ((Math.sin(seed * 7.13 + i * 2.71) + 1) / 2) * 0.38
    pts.push([round1(cx + Math.cos(a) * rx * k), round1(cy + Math.sin(a) * ry * k)])
  }
  return poly(pts)
}
/* 镇外的原野：地面铺满整屏之后，取景框外圈不能是一块纯色平板。
   —— 原来按「半径 19~30 格的同心环」撒，但取景框在格坐标里是一个菱形，
      从中心到边框最多只有 20.5 格，那一圈几乎全落在画框外面，
      屏幕上看到的还是同一块平色。所以改成按可见范围铺一张抖动的网格：
      格距 5.4、中心跳过镇子，剩下正好是那一圈「镇外空草地」。
      半径按格算，所以镜头怎么推、窗口多宽，外圈都跟着一起走。 */
const OUTER_SPECS = (() => {
  const out = []
  let i = 0
  for (let gx = -6; gx <= 33; gx += 5.4) {
    for (let gy = -6; gy <= 32; gy += 5.4) {
      i++
      // 取景框中心（FULL_BASE 在格坐标里的中心）附近交给 PATCH_SPECS
      if (Math.hypot(gx - 13.3, gy - 12.3) < 11.5) continue
      out.push([
        gx + Math.sin(i * 2.7) * 1.5,
        gy + Math.cos(i * 3.9) * 1.5,
        4.2 + ((i * 3) % 4),
        i % 3 === 0 ? 1 : 0
      ])
    }
  }
  return out
})()

const patches = [...PATCH_SPECS, ...OUTER_SPECS].map(([gx, gy, r, layer], i) => {
  const [cx, cy] = ip(gx, gy)
  const tone = PATCH_TONES[layer]
  return {
    d: blobPath(cx, cy, r * 44, r * 22, i + 1),
    fill: tone.fill,
    o: tone.o
  }
})

/* =========================================================
   草丛：成簇，不撒盐
   —— 原来 26 处均匀铺在空格上，缩略图里就是噪点。
      真实的草只长在「有东西挡着」的地方：树根、墙角、石缝、路缘、溪岸。
      这几个锚点全部从已有数据推出来，改建筑/挪树不会留下孤儿草。
   ========================================================= */
/** 屏幕坐标处生一簇草（3~5 株），返回若干条三笔的草茎路径 */
function tuftAt (bx, by, count, seed) {
  const out = []
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + seed * 1.7
    const rr = 0.1 + ((i * 37 + seed * 13) % 10) / 30
    const x = bx + Math.cos(a) * rr * 26
    const y = by + Math.sin(a) * rr * 12
    const k = 0.6 + ((i * 17 + seed * 7) % 5) * 0.075
    out.push(
      `M${P([x - 4 * k, y])}q${-1} ${round1(-5 * k)} ${round1(-3 * k)} ${round1(-7 * k)}` +
      `M${P([x, y])}q${0} ${round1(-6 * k)} ${round1(1 * k)} ${round1(-9 * k)}` +
      `M${P([x + 4 * k, y])}q${round1(2 * k)} ${round1(-4 * k)} ${round1(4 * k)} ${round1(-6 * k)}`
    )
  }
  return out
}
/** 格坐标处的草簇 */
function tuftCluster (gx, gy, count, seed) {
  const [bx, by] = ip(gx, gy)
  return tuftAt(bx, by, count, seed)
}
/** 沿折线按步长取点，附带屏幕法线，用来贴路缘草 */
function sampleAlong (pts, step) {
  const out = []
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = ip(pts[i][0], pts[i][1])
    const [bx, by] = ip(pts[i + 1][0], pts[i + 1][1])
    const len = Math.hypot(bx - ax, by - ay)
    const nx = -(by - ay) / (len || 1)
    const ny = (bx - ax) / (len || 1)
    const cnt = Math.max(1, Math.round(len / step))
    for (let k = 1; k < cnt; k++) {
      const t = k / cnt
      out.push([ax + (bx - ax) * t, ay + (by - ay) * t, nx, ny])
    }
  }
  return out
}
function buildTuftClusters () {
  const out = []
  // 1) 树根：每棵树根部贴一簇
  TREES.forEach((t, i) => out.push(...tuftCluster(t.x + 0.2, t.y + 0.26, 3 + (i % 2), i + 1)))
  // 2) 石缝：石头旁边挤出来的那丛
  ROCKS.forEach((r, i) => out.push(...tuftCluster(r.x + 0.14, r.y + 0.18, 3, i + 21)))
  // 3) 墙角：每栋楼的前沿两个角各一簇
  BUILDINGS.forEach((b, i) => {
    out.push(...tuftCluster(b.x - 0.2, b.y + b.d + 0.16, 3, i + 5))
    if (i % 2 === 0) out.push(...tuftCluster(b.x + b.w + 0.18, b.y + b.d + 0.12, 4, i + 17))
  })
  // 4) 路缘：沿四条主路两侧，每 2.2 格一簇，左右交替
  ROADS.slice(0, 4).forEach((r, i) => {
    sampleAlong(r.pts, 3.2).forEach(([x, y, nx, ny], j) => {
      const sgn = (j + i) % 2 ? 1 : -1
      const off = r.w / 2 + 16
      out.push(...tuftAt(x + nx * off * sgn, y + ny * off * sgn, 3, i * 13 + j))
    })
  })
  // 5) 溪岸：两岸各贴几簇
  sampleAlong(STREAM_PTS, 3.8).forEach(([x, y, nx, ny], j) => {
    const sgn = j % 2 ? 1 : -1
    out.push(...tuftAt(x + nx * 22 * sgn, y + ny * 10 * sgn, 3 + (j % 2), 40 + j))
  })
  return out
}

/* 后院矮墙：南排店铺背后一道，把「街区」和「空地」分开。
   矮墙只有 11px 高，纯粹是地界，不挡视线。 */
function lowWall (x0, y0, x1, y1, h) {
  const t = 0.14
  return [
    // 顶面
    { d: poly([ip(x0, y0 - t, h), ip(x1, y1 - t, h), ip(x1, y1 + t, h), ip(x0, y0 + t, h)]), fill: '#ece0d6' },
    // 朝向镜头的一面
    { d: poly([ip(x0, y0 + t, 0), ip(x1, y1 + t, 0), ip(x1, y1 + t, h), ip(x0, y0 + t, h)]), fill: '#d2bfb3' },
    // 东端断面
    { d: poly([ip(x1, y0 - t, 0), ip(x1, y1 + t, 0), ip(x1, y1 + t, h), ip(x1, y0 - t, h)]), fill: '#bda89c' }
  ]
}
const backWalls = []
;[[10.9, 13.5], [14.2, 16.4], [17.0, 20.5]].forEach(([a, b]) => {
  backWalls.push(...lowWall(a, 11.9, b, 11.9, 11))
})

const ground = {
  grid: gridLines.join(''),
  roads,
  flowerBeds,
  patches,
  backWalls,
  // 草簇依赖 TREES / ROCKS / BUILDINGS，等它们都定义好再挂（见 const tufts）
  tufts: []
}

/* ---------- 小溪：从左前方的空地一直流到画框外 ----------
   以前它流到岛边就变成瀑布往下掉；现在没有岛边了，
   就让它顺着前场的空地继续往前，从取景框下缘出画。 */
const STREAM_PTS = [
  [0.1, 10.8], [0.9, 12.6], [2.2, 14.3], [3.6, 15.7], [5.2, 17.0], [6.3, 19.2],
  [6.9, 21.2], [7.4, 23.6], [8.2, 26.4], [9.0, 29.4], [9.8, 32.4], [10.4, 35.4]
]
const stream = {
  bank: ribbon(STREAM_PTS, 38),
  // 水深三级：外侧浅滩 → 中间 → 中心深槽
  shallow: ribbon(STREAM_PTS, 26),
  mid: ribbon(STREAM_PTS, 18),
  deep: ribbon(STREAM_PTS, 9),
  // 五条白色波纹，顺着水流方向摆
  ripples: [0, 1, 2, 3, 4].map((i) => {
    const [x, y] = ip(0.55 + i * 1.15, 12.1 + i * 1.5)
    const w = 9 + (i % 2) * 4
    return `M${P([round1(x - w), round1(y + 2)])}q${w} -5 ${w * 2} 0`
  }),
  // 岸边卵石：两种灰、五种大小，交替落在两岸
  pebbles: (() => {
    const out = []
    sampleAlong(STREAM_PTS, 0.72).forEach(([x, y, nx, ny], j) => {
      const sgn = j % 2 ? 1 : -1
      const off = 19 + ((j * 7) % 9)
      const rx = 2.6 + ((j * 5) % 4) * 1.1
      out.push({
        cx: round1(x + nx * off * sgn),
        cy: round1(y + ny * off * sgn * 0.5),
        rx: round1(rx),
        ry: round1(rx * 0.55),
        fill: j % 2 ? '#c9c2b8' : '#b3aaa2'
      })
    })
    return out
  })()
}

/* ---------- 引水渠：从溪里分一支到西边的水田 ----------
   —— 少了这一笔，那两块水田就是「凭空蓄着水」的浅色格子。
   关键：它是地面，不是道具。放进 scene 里按 x+y 排序的话，
   这条长条物件的尾部深度是 20.4、头部是 22.9，跨过了溪边那棵树（22.6），
   整条渠会被排到树前面 —— 看上去就像一根架在草上的木梁。
   所以跟小溪、小路一样归到地面层，永远压在场景道具下面。 */
const CANAL_PTS = [[5.4, 17.3], [4.3, 17.42], [3.3, 17.48], [2.95, 17.5]]
const canal = {
  bank: ribbon(CANAL_PTS, 15),
  shallow: ribbon(CANAL_PTS, 11),
  mid: ribbon(CANAL_PTS, 5)
}

/* ---------- 小溪上的石桥 ---------- */
const bridge = (() => {
  const [bx, by] = ip(2.16, 14.24)
  return {
    type: 'bridge',
    id: 'bridge',
    depth: 2.16 + 14.24,
    bx,
    deck: poly([[bx - 28, by - 10], [bx + 28, by - 16], [bx + 28, by - 3], [bx - 28, by + 3]]),
    side: poly([[bx - 28, by + 3], [bx + 28, by - 3], [bx + 28, by + 3], [bx - 28, by + 9]]),
    grain: `M${P([bx - 22, by - 1])}L${P([bx + 24, by - 7])}M${P([bx - 22, by + 1])}L${P([bx + 24, by - 5])}`,
    rail: `M${P([bx - 28, by - 10])}L${P([bx + 28, by - 16])}`,
    posts: `M${P([bx - 26, by - 16])}v7M${P([bx + 26, by - 22])}v7`
  }
})()

/* ---------- 公园：自己的一块草地 + 水池 ---------- */
const parkSpec = { x: 1.4, y: 9.4, w: SZ(3.4), d: SZ(2.8) }
const wC = ip(2.35, 10.05)
const park = {
  patch: poly([
    ip(parkSpec.x, parkSpec.y), ip(parkSpec.x + parkSpec.w, parkSpec.y),
    ip(parkSpec.x + parkSpec.w, parkSpec.y + parkSpec.d), ip(parkSpec.x, parkSpec.y + parkSpec.d)
  ]),
  water: `M${P([wC[0] - 52, wC[1]])}C${P([wC[0] - 52, wC[1] - 26])} ${P([wC[0] - 20, wC[1] - 30])} ${P([wC[0] + 6, wC[1] - 24])}` +
    `C${P([wC[0] + 42, wC[1] - 16])} ${P([wC[0] + 50, wC[1] + 8])} ${P([wC[0] + 26, wC[1] + 18])}` +
    `C${P([wC[0] - 4, wC[1] + 28])} ${P([wC[0] - 44, wC[1] + 22])} ${P([wC[0] - 52, wC[1] + 4])}Z`,
  ripples: [
    `M${P([wC[0] - 28, wC[1] - 8])}q14 -6 28 0`,
    `M${P([wC[0] - 14, wC[1] + 6])}q12 -5 24 0`,
    `M${P([wC[0] + 6, wC[1] - 12])}q10 -4 20 0`
  ]
}

/* =========================================================
   建筑：每栋都是一个盒子 + 细节
   只画朝向镜头的两个立面（+gx 与 +gy），顶面另画一层带外挑的屋檐。
   ========================================================= */
function faceQuad (fn, u0, u1, z0, z1) {
  return poly([fn(u0, z0), fn(u1, z0), fn(u1, z1), fn(u0, z1)])
}

// 屋顶：偏蓝的薰衣草紫。原来的 #7f5a7c / #5c3d59 发褐，
// 压在白墙上是「旧仓库」，不是樱花小镇
const ROOF_LIGHT = '#8272a6'
const ROOF_DARK = '#61528b'
const ROOF_TOP = '#9a8cc0'

/* 摆楼的判定式（布局 v3 起，所有位置都按这条走）：
     近侧的楼要露出它身后的街面，必须满足  h ≤ 33 × (y0 − 街心 y)
     （33 = HW，y0 是这栋楼靠街那条边到街心的格距）
   主街街心 y=8.8，所以 y0=9.55 的楼最多只能 25px 高 —— 92 的健身房会把整条街吃掉。
   反过来，南北向的街不受这条约束：楼和街是切向关系，轮廓盖不到旁边。 */
const BUILDINGS = [
  {
    key: 'home',
    label: '书店',
    en: 'BOOKSTORE',
    // town-v2：主街北排西端，门脸正对街。两层，二楼带小阳台
    x: 11.2, y: 5.85, w: 2.9, d: 2.2, h: 92,
    floors: 2,
    floorAt: 56,
    balcony: { face: 'right', u0: 0.1, u1: 0.7, laundry: true },
    wallL: '#e6c9d1', wallR: '#fbeadd',
    doorFace: 'left',
    doorU: [0.07, 0.29],
    awningU: [0.04, 0.33],
    rows: [[64, 80]],
    cols: [[0.42, 0.56], [0.66, 0.8]],
    awning: ['#c9556f', '#f9dde4']
  },
  {
    key: 'store',
    label: '便利店',
    en: 'STORE 24H',
    // town-v2：主街北排东端（街口那家，24 小时亮着）
    x: 17.8, y: 6.05, w: 2.7, d: 2.0, h: 68,
    wallL: '#dfe6da', wallR: '#f8fbf2',
    doorFace: 'left',
    doorU: [0.07, 0.28],
    awningU: [0.04, 0.32],
    rows: [[46, 56]],
    cols: [[0.4, 0.54], [0.64, 0.8]],
    glass: true,
    awning: ['#6fae9d', '#e6f5ef']
  },
  {
    key: 'gym',
    label: '健身房',
    en: 'GYM',
    // 布局 v3：从街南搬到后排正中 —— 全图最高的楼必须在最远。
    // 前排会挡住后排，反过来不会，所以 h 大的只能往后放
    x: 10.6, y: 2.30, w: 3.0, d: 2.0, h: 92,
    wallL: '#dcc6cf', wallR: '#f6e5e1',
    doorFace: 'left',
    doorU: [0.08, 0.28],
    awningU: [0.05, 0.32],
    rows: [[52, 64], [70, 82]],
    cols: [[0.4, 0.54], [0.62, 0.76], [0.82, 0.94]],
    awning: ['#8d6fa8', '#eee4f6']
  },
  {
    key: 'gamehome',
    label: '家',
    en: 'MY ROOM',
    // 布局 v3：往东让 1.2 格，西侧留给两栋民居
    x: 4.4, y: 6.0, w: 2.4, d: 2.0, h: 54,
    wallL: '#e3cbd3', wallR: '#fbeade',
    doorFace: 'left',
    rows: [[20, 36]],
    cols: [[0.1, 0.26], [0.72, 0.88]],
    pitched: true
  },
  {
    key: 'cafe',
    label: '咖啡馆',
    en: 'CAFE HANAMI',
    // town-v2：主街北排中段，两层 + 阁楼斜窗
    x: 15.2, y: 6.35, w: 2.1, d: 1.7, h: 88,
    floors: 2,
    floorAt: 56,
    wallL: '#d9c3ad', wallR: '#f7e9d7',
    doorFace: 'left',
    doorU: [0.08, 0.3],
    awningU: [0.04, 0.36],
    rows: [[64, 78]],
    cols: [[0.44, 0.58], [0.64, 0.78], [0.84, 0.96]],
    awning: ['#6f8f74', '#eef4ea']
  },
  {
    key: 'sweet',
    label: '甜品屋',
    en: 'SWEETS',
    // 布局 v3：搬到中央大街西侧，门开在 +x 面 —— 朝东，正对大街。
    // 南排原来的门朝 +y（背离主街），那是整排「后墙对着街」的根因
    x: 6.0, y: 11.40, w: 2.1, d: 1.7, h: 58,
    wallL: '#f0d5dd', wallR: '#fff4f1',
    doorFace: 'right',
    doorU: [0.1, 0.32],
    awningU: [0.06, 0.38],
    rows: [[40, 50]],
    cols: [[0.5, 0.64], [0.7, 0.84]],
    awning: ['#e88fa6', '#ffeef3']
  },
  {
    key: 'flower',
    label: '花店',
    en: 'FLOWER',
    // 布局 v3：跟甜品屋排成一列，同样门朝东
    x: 6.2, y: 14.20, w: 1.9, d: 1.7, h: 54,
    wallL: '#dfe4d0', wallR: '#f8faee',
    doorFace: 'right',
    doorU: [0.05, 0.22],
    rows: [[44, 52]],
    cols: [[0.55, 0.7], [0.76, 0.92]]
  },
  {
    key: 'school',
    label: '樱花学校',
    en: 'SAKURA SCHOOL',
    // town-v2：搬到岛后东侧 —— 学校要在安静的一头，不能挨着车站
    x: 15.6, y: 2.4, w: 3.1, d: 2.2, h: 88,
    wallL: '#e9d9cf', wallR: '#fdf1e4',
    doorFace: 'left',
    doorU: [0.44, 0.56],
    rows: [[18, 30], [38, 50], [58, 70]],
    cols: [[0.06, 0.18], [0.24, 0.36], [0.64, 0.76], [0.82, 0.94]],
    bell: true,
    labelLift: 82
  },
  {
    key: 'station',
    label: '樱花车站',
    en: 'SAKURA STATION',
    // 公共簇。y 跟铁轨（ty）绑死：月台 = y1 + 1.7，必须贴住轨道
    x: 11.2, y: 18.1, w: 3.6, d: 1.9, h: 66,
    wallL: '#dfd3c6', wallR: '#f7ece0',
    doorFace: 'left',
    doorU: [0.42, 0.58],
    rows: [[26, 36]],
    cols: [[0.06, 0.16], [0.2, 0.3], [0.7, 0.8], [0.84, 0.94]],
    station: true,
    labelLift: 34
  }
]

/* 位置已经按 SPREAD 摊开了，面宽 / 进深要是原样不动，
   楼会跟着一起胖一圈，等于白摊。这里统一收回来：
   屏幕上每栋楼的体量不变，变的只是它们之间的空地。 */
BUILDINGS.forEach((b) => {
  b.w = SZ(b.w)
  b.d = SZ(b.d)
})

/* 屋顶配件表：9 栋楼给 6 种不同的屋顶，缩略图里能靠屋顶认楼
   tiles  瓦楞缝线 / eave 檐口再出挑 3px / gutter 雨水槽 + 落水管
   tank   屋顶水塔 / rack 屋顶晾衣架 / parapet 女儿墙 / ac 屋顶空调
   skylight 天窗 / chimney 烟囱 / antenna 天线 / dormer 阁楼斜窗 */
const ROOF_KIT = {
  // 书店：两层 + 雨水槽 + 落水管
  home:     { tiles: true, eave: true,  gutter: true,  tank: false, rack: false, parapet: false, ac: false, skylight: true,  chimney: false, antenna: false },
  // 便利店：女儿墙 + 屋顶空调 + 天线
  store:    { tiles: true, eave: false, gutter: false, tank: false, rack: false, parapet: true,  ac: true,  skylight: false, chimney: false, antenna: true },
  // 健身房：水塔 + 空调
  gym:      { tiles: true, eave: true,  gutter: false, tank: true,  rack: false, parapet: false, ac: true,  skylight: false, chimney: false, antenna: true },
  // 家：人字顶 + 烟囱（屋顶段里单独画）
  gamehome: { tiles: true, eave: true,  gutter: false, tank: false, rack: false, parapet: false, ac: false, skylight: true,  chimney: false, antenna: false },
  // 咖啡馆：两层 + 阁楼斜窗 + 屋脊天窗 + 落水管
  cafe:     { tiles: true, eave: true,  gutter: true,  tank: false, rack: false, parapet: false, ac: false, skylight: true,  chimney: false, antenna: false, dormer: true },
  // 甜品屋：屋顶晾衣架
  sweet:    { tiles: true, eave: true,  gutter: false, tank: false, rack: true,  parapet: false, ac: false, skylight: false, chimney: true,  antenna: false },
  // 花店：水塔 + 天窗
  flower:   { tiles: true, eave: false, gutter: true,  tank: true,  rack: false, parapet: false, ac: false, skylight: true,  chimney: false, antenna: false },
  // 学校：女儿墙 + 出挑（钟楼在屋顶段里单独画）
  school:   { tiles: true, eave: true,  gutter: false, tank: false, rack: false, parapet: true,  ac: false, skylight: false, chimney: false, antenna: false },
  // 车站：雨水槽 + 落水管 + 天线
  station:  { tiles: true, eave: false, gutter: true,  tank: false, rack: false, parapet: false, ac: false, skylight: false, chimney: false, antenna: true }
}

function buildVenue (v) {
  const x0 = v.x
  const y0 = v.y
  const x1 = v.x + v.w
  const y1 = v.y + v.d
  const h = v.h
  const e = 0.15 // 屋檐外挑

  // 立面上的参数坐标：u 沿墙面横走，z 是高度
  const leftFace = (u, z) => ip(x0 + v.w * u, y1, z)
  const rightFace = (u, z) => ip(x1, y0 + v.d * u, z)
  const doorFn = v.doorFace === 'left' ? leftFace : rightFace
  const winFn = v.doorFace === 'left' ? rightFace : leftFace
  /** 门外「out 格」处的地面点：门开在 +y 面就往外推 y，开在 +x 面就推 x */
  const doorOut = (u, out) => (v.doorFace === 'right'
    ? [x1 + out, y0 + v.d * u]
    : [x0 + v.w * u, y1 + out])

  const deco = []
  const labels = []   // 门牌之类的文字，单独一层画（SVG text 不能塞进 path）

  // ---- 层数：两层楼在 55% 高度处分层，二层墙色比一层浅 8% ----
  const floors = v.floors || 1
  // floorAt 可按楼指定：门口有大雨棚的，二层必须抬到雨棚顶上，否则阳台会插进雨棚
  const midZ = floors > 1 ? (v.floorAt != null ? v.floorAt : Math.round(h * 0.55)) : h

  // 墙裙：贴地 11 高的护墙板 + 一道上沿线，墙面就有了上下两段
  const skirt = Math.max(9, Math.min(13, h * 0.17))
  deco.push({ d: faceQuad(leftFace, 0, 1, 0, skirt), fill: 'rgba(126, 88, 114, .17)' })
  deco.push({ d: faceQuad(rightFace, 0, 1, 0, skirt), fill: 'rgba(126, 88, 114, .11)' })
  deco.push({ d: faceQuad(leftFace, 0, 1, skirt, skirt + 1.4), fill: 'rgba(104, 70, 96, .26)' })
  deco.push({ d: faceQuad(rightFace, 0, 1, skirt, skirt + 1.4), fill: 'rgba(104, 70, 96, .18)' })

  /* 二层：把上半段墙面重画一遍（比一层浅 8%），中间压一道腰线，
     这样 2 层的楼在缩略图里也能看出「上面还有一层」。 */
  if (floors > 1) {
    const wL2 = lighten(darken(v.wallL, 0.10), 0.08)
    const wR2 = lighten(lighten(v.wallR, 0.06), 0.08)
    deco.unshift(
      { d: poly([ip(x0, y1, midZ), ip(x1, y1, midZ), ip(x1, y1, h), ip(x0, y1, h)]), fill: wL2 },
      { d: poly([ip(x1, y0, midZ), ip(x1, y1, midZ), ip(x1, y1, h), ip(x1, y0, h)]), fill: wR2 },
      // 腰线：一道出挑的檐板
      { d: poly([ip(x0 - 0.06, y1 + 0.06, midZ - 2.6), ip(x1 + 0.06, y1 + 0.06, midZ - 2.6), ip(x1 + 0.06, y1 + 0.06, midZ), ip(x0 - 0.06, y1 + 0.06, midZ)]), fill: '#e6d2c6' },
      { d: poly([ip(x1 + 0.06, y0 - 0.06, midZ - 2.6), ip(x1 + 0.06, y1 + 0.06, midZ - 2.6), ip(x1 + 0.06, y1 + 0.06, midZ), ip(x1 + 0.06, y0 - 0.06, midZ)]), fill: '#d3bdb1' },
      // 檐板底下的阴影，分界线才不是一条贴纸边
      { d: poly([ip(x0 - 0.06, y1 + 0.06, midZ - 4.4), ip(x1 + 0.06, y1 + 0.06, midZ - 4.4), ip(x1 + 0.06, y1 + 0.06, midZ - 2.6), ip(x0 - 0.06, y1 + 0.06, midZ - 2.6)]), fill: 'rgba(120,86,106,.20)' }
    )
  }

  /* 窗户：不能整面墙都是同一个方块。
     四种样式轮换：竖中梃 / 窗台花箱 / 窗帘 / 十字窗格 */
  let winSeed = 0
  function addWindow (fn, u0, u1, z0, z1) {
    const style = winSeed++ % 4
    const w = u1 - u0
    deco.push({
      d: faceQuad(fn, u0, u1, z0, z1),
      fill: v.glass ? 'rgba(206,238,232,.92)' : '#ffe4ac',
      opacity: 0.95,
      // 夜里要点亮的就是这几块：几何被夜景层原样重画一遍，画在夜色之上
      lit: true
    })
    deco.push({ d: faceQuad(fn, u0, u1, z0, z1), fill: 'none', stroke: 'rgba(110,76,98,.42)', sw: 1.2 })

    if (style === 0) {
      // 竖中梃
      const [ax, ay] = fn(u0 + w / 2, z0)
      const [bx, by] = fn(u0 + w / 2, z1)
      deco.push({ d: `M${P([ax, ay])}L${P([bx, by])}`, fill: 'none', stroke: 'rgba(110,76,98,.3)', sw: 1 })
    } else if (style === 1) {
      // 窗台 + 一盆樱花：窗台伸出来一点，屋里就有了「住户」
      deco.push({ d: faceQuad(fn, u0 - 0.018, u1 + 0.018, z0 - 3.4, z0 - 0.6), fill: '#dcc4cb' })
      deco.push({ d: faceQuad(fn, u0 - 0.018, u1 + 0.018, z0 - 3.4, z0 - 2.9), fill: '#c9aab4' })
      const [px, py] = fn(u0 + w * 0.28, z0 - 1.2)
      deco.push({ d: poly([[px - 3.4, py], [px + 3.4, py], [px + 2.6, py - 4.2], [px - 2.6, py - 4.2]]), fill: '#c08f78' })
      deco.push({ d: ellipsePath(px - 1.6, py - 6.4, 2.8, 2.6), fill: '#f6a8bd' })
      deco.push({ d: ellipsePath(px + 2.2, py - 7.2, 2.4, 2.2), fill: '#ffd2dd' })
      deco.push({ d: ellipsePath(px, py - 9, 1.8, 1.8), fill: '#fff1f4' })
    } else if (style === 2) {
      // 窗帘：两侧各一片，杆子横在窗顶
      deco.push({ d: faceQuad(fn, u0 + 0.008, u0 + w * 0.2, z0 + 0.5, z1), fill: 'rgba(255, 240, 238, .78)' })
      deco.push({ d: faceQuad(fn, u1 - w * 0.2, u1 - 0.008, z0 + 0.5, z1), fill: 'rgba(255, 240, 238, .78)' })
      const [rx0, ry0] = fn(u0 - 0.01, z1 + 2)
      const [rx1, ry1] = fn(u1 + 0.01, z1 + 2)
      deco.push({ d: `M${P([rx0, ry0])}L${P([rx1, ry1])}`, fill: 'none', stroke: '#b9949f', sw: 1.4 })
    } else {
      // 十字窗格
      const [ax, ay] = fn(u0 + w / 2, z0)
      const [bx, by] = fn(u0 + w / 2, z1)
      const zm = (z0 + z1) / 2
      const [cx, cy] = fn(u0, zm)
      const [dx, dy] = fn(u1, zm)
      deco.push({ d: `M${P([ax, ay])}L${P([bx, by])}M${P([cx, cy])}L${P([dx, dy])}`, fill: 'none', stroke: 'rgba(110,76,98,.3)', sw: 0.9 })
    }
  }

  for (const [z0, z1] of v.rows) {
    for (const [u0, u1] of v.cols) addWindow(winFn, u0, u1, z0, z1)
  }

  // ---------- 门 ----------
  // 位置可按建筑调：书店 / 便利店的门偏左，把整面墙留给橱窗
  const [du0, du1] = v.doorU || [0.4, 0.62]
  deco.push({ d: faceQuad(doorFn, du0, du1, 0, 30), fill: '#7f5771' })
  deco.push({ d: faceQuad(doorFn, du0 + 0.045, du1 - 0.045, 7, 26), fill: 'rgba(255,232,188,.9)' })
  deco.push({ d: faceQuad(doorFn, du0, du1, 0, 30), fill: 'none', stroke: 'rgba(90,60,80,.3)', sw: 1.2 })
  // 门口踏步：多一级石阶，门就有了「进深」
  deco.push({ d: faceQuad(doorFn, du0 - 0.03, du1 + 0.03, 0, 4), fill: '#d8c6cf' })
  // 门框：两道竖边 + 一道门头，门就不像贴纸了
  deco.push({
    d: faceQuad(doorFn, du0 - 0.012, du0 + 0.004, 0, 31),
    fill: 'rgba(120, 84, 104, .5)'
  })
  deco.push({
    d: faceQuad(doorFn, du1 - 0.004, du1 + 0.012, 0, 31),
    fill: 'rgba(120, 84, 104, .5)'
  })
  deco.push({ d: faceQuad(doorFn, du0 - 0.012, du1 + 0.012, 30, 32.4), fill: 'rgba(120, 84, 104, .55)' })
  // 门把手
  {
    const [hx, hy] = doorFn(du1 - 0.05, 15)
    deco.push({ d: ellipsePath(hx, hy, 2, 2), fill: '#f2d9a8' })
  }

  /* =========================================================
     二层阳台：出挑的板 + 栏杆 + 晒着的被单 + 二楼盆栽
     —— face 可选 'left'（朝街的 +y 面）或 'right'（朝街尾的 +x 面）。
        主街上两排房子只隔 1.5 格，朝街那面会被对面那排整个挡住，
        所以阳台一般挂在右立面（沿街看得到的那侧）。
     ========================================================= */
  if (v.balcony && floors > 1) {
    const b = v.balcony
    const onRight = b.face === 'right'
    const bu0 = b.u0 != null ? b.u0 : 0.3
    const bu1 = b.u1 != null ? b.u1 : 0.8
    const bd = 0.32
    const railTop = midZ + 15
    let slab
    let pt
    if (onRight) {
      const ay = y0 + v.d * bu0
      const by = y0 + v.d * bu1
      slab = boxParts(x1, ay, bd, by - ay, midZ - 3.6, midZ, { l: '#e2cbbf', r: '#f0ddd1', t: '#f9ece3' })
      pt = (t, z) => ip(x1 + bd, ay + (by - ay) * t, z)
    } else {
      const ax = x0 + v.w * bu0
      const bx = x0 + v.w * bu1
      slab = boxParts(ax, y1, bx - ax, bd, midZ - 3.6, midZ, { l: '#e2cbbf', r: '#f0ddd1', t: '#f9ece3' })
      pt = (t, z) => ip(ax + (bx - ax) * t, y1 + bd, z)
    }
    deco.push(...slab)
    // 板底阴影
    deco.push({
      d: poly([pt(0, midZ - 3.6), pt(1, midZ - 3.6), pt(1, midZ - 1.4), pt(0, midZ - 1.4)]),
      fill: 'rgba(120,86,106,.22)'
    })
    // 栏杆：四根柱 + 顶栏
    for (let i = 0; i <= 3; i++) {
      const [ax2, ay2] = pt(i / 3, midZ)
      const [bx2, by2] = pt(i / 3, railTop)
      deco.push({ d: `M${P([ax2, ay2])}L${P([bx2, by2])}`, fill: 'none', stroke: '#8d6c78', sw: 1.6 })
    }
    {
      const [r1x, r1y] = pt(0, railTop)
      const [r2x, r2y] = pt(1, railTop)
      deco.push({ d: `M${P([r1x, r1y])}L${P([r2x, r2y])}`, fill: 'none', stroke: '#7f5f6c', sw: 2.4 })
    }
    // 晒着的被单
    if (b.laundry) {
      const cloths = [['#ffd9e6', 0.06, 0.4], ['#cfe2f4', 0.44, 0.7], ['#ffe6b0', 0.74, 0.98]]
      cloths.forEach(([c, t0, t1]) => {
        deco.push({
          d: poly([pt(t0, railTop - 0.6), pt(t1, railTop - 0.6), pt(t1, railTop - 16), pt(t0, railTop - 16)]),
          fill: c,
          stroke: 'rgba(130,96,110,.35)',
          sw: 0.7
        })
      })
    }
    // 二楼盆栽
    ;[0.22, 0.88].forEach((t, i) => {
      const [px2, py2] = pt(t, railTop - 2)
      deco.push({ d: poly([[px2 - 5, py2], [px2 + 5, py2], [px2 + 4, py2 + 5], [px2 - 4, py2 + 5]]), fill: '#c08f78' })
      deco.push({ d: ellipsePath(px2 - 1.6, py2 - 3, 4.2, 3.4), fill: i ? '#f6a8bd' : '#b8cf9a' })
      deco.push({ d: ellipsePath(px2 + 2.4, py2 - 4.2, 3.2, 2.6), fill: i ? '#ffd2dd' : '#cfe0b4' })
    })
  }

  /* =========================================================
     门口：地垫 + 门牌 + 伞架 / 立式菜单牌
     ========================================================= */
  {
    // 地垫：两面门都要有。方向不同，画法不同
    if (v.doorFace !== 'right') {
      const gx0 = x0 + v.w * (du0 - 0.05)
      const gx1 = x0 + v.w * (du1 + 0.05)
      deco.push({ d: poly([ip(gx0, y1 + 0.07, 0.4), ip(gx1, y1 + 0.07, 0.4), ip(gx1, y1 + 0.44, 0.4), ip(gx0, y1 + 0.44, 0.4)]), fill: '#c98f9d' })
      deco.push({ d: poly([ip(gx0 + 0.05, y1 + 0.12, 0.6), ip(gx1 - 0.05, y1 + 0.12, 0.6), ip(gx1 - 0.05, y1 + 0.39, 0.6), ip(gx0 + 0.05, y1 + 0.39, 0.6)]), fill: v.mat || '#eeaab6' })
    } else {
      const gy0 = y0 + v.d * (du0 - 0.05)
      const gy1 = y0 + v.d * (du1 + 0.05)
      deco.push({ d: poly([ip(x1 + 0.07, gy0, 0.4), ip(x1 + 0.07, gy1, 0.4), ip(x1 + 0.44, gy1, 0.4), ip(x1 + 0.44, gy0, 0.4)]), fill: '#c98f9d' })
      deco.push({ d: poly([ip(x1 + 0.12, gy0 + 0.05, 0.6), ip(x1 + 0.12, gy1 - 0.05, 0.6), ip(x1 + 0.39, gy1 - 0.05, 0.6), ip(x1 + 0.39, gy0 + 0.05, 0.6)]), fill: v.mat || '#eeaab6' })
    }
    // 门牌：门头上一块小木牌 + 店名首字
    const uc = (du0 + du1) / 2
    deco.push({ d: faceQuad(doorFn, uc - 0.075, uc + 0.075, 33, 41.5), fill: '#fdf7f1', stroke: 'rgba(120,90,110,.45)', sw: 0.8 })
    deco.push({ d: faceQuad(doorFn, uc - 0.075, uc + 0.075, 41.5, 42.4), fill: '#c99a86' })
    {
      const [qx, qy] = doorFn(uc, 36)
      labels.push({ x: round1(qx), y: round1(qy + 3), text: v.label[0], size: 7.6 })
    }
    // 伞架：门外侧一个小桶 + 两把伞（学校和车站不放）
    if (v.key !== 'school' && v.key !== 'station') {
      const [sx, sy] = doorOut(du0 - 0.08, 0.22)
      deco.push(...boxParts(sx - 0.1, sy - 0.09, 0.2, 0.18, 0, 14, { l: '#9c8f86', r: '#b5a79c', t: '#6f655e' }))
      const [ux, uy] = ip(sx, sy, 14)
      deco.push({ d: `M${P([ux - 2, uy])}l-2 -22`, fill: 'none', stroke: '#7f6e66', sw: 1.6 })
      deco.push({ d: `M${P([ux + 2, uy])}l2 -18`, fill: 'none', stroke: '#c26b7f', sw: 1.6 })
    }
    // 立式菜单牌：咖啡 / 甜品 / 花店
    if (['cafe', 'sweet', 'flower'].includes(v.key)) {
      const [mx, my] = doorOut(du1 + 0.09, 0.26)
      const [ax, ay] = ip(mx, my, 0)
      deco.push({ d: poly([[ax - 9, ay], [ax + 9, ay], [ax + 7, ay - 24], [ax - 7, ay - 24]]), fill: '#fdf6ee', stroke: '#b08a92', sw: 0.9 })
      deco.push({ d: poly([[ax - 7.4, ay - 1.6], [ax + 7.4, ay - 1.6], [ax + 5.8, ay - 22], [ax - 5.8, ay - 22]]), fill: '#3f4f42' })
      deco.push({ d: `M${P([ax - 4, ay - 18])}h6M${P([ax - 4, ay - 14])}h4M${P([ax - 4, ay - 10])}h5`, fill: 'none', stroke: 'rgba(255,246,232,.75)', sw: 0.9 })
    }
    // 墙上空调外机：便利店 / 健身房 / 咖啡馆
    if (['store', 'gym', 'cafe'].includes(v.key)) {
      const au = 0.86
      deco.push(...boxParts(
        v.doorFace === 'left' ? x0 + v.w * au : x1,
        y0 + v.d * 0.18, 0.36, 0.24, 24, 37,
        { l: '#dcd9d2', r: '#eae7e0', t: '#f4f2ec' }
      ))
      const [fx2, fy2] = doorFn(au + 0.03, 30)
      deco.push({ d: ellipsePath(fx2, fy2, 5.4, 5.4), fill: 'none', stroke: '#a9a49c', sw: 1.2 })
      deco.push({ d: `M${P([fx2, fy2])}v-24`, fill: 'none', stroke: '#c2bdb4', sw: 1 })
    }
  }
  // 小扶手：门的一侧立一根柱子，矮楼的门口就不空
  if (h >= 44) {
    const [rx, ry] = doorFn(du1 + 0.05, 0)
    const rh = 26
    deco.push({ d: `M${P([rx, ry])}V${round1(ry - rh)}`, fill: 'none', stroke: '#8a6a74', sw: 2 })
    deco.push({ d: `M${P([rx, ry - rh])}h-11`, fill: 'none', stroke: '#8a6a74', sw: 2 })
  }

  // 门脸一侧的窗：靠上的几排照样开窗，样式跟着全局计数轮换
  for (const [z0, z1] of v.rows) {
    if (z1 > h - 24) continue
    for (const [u0, u1] of v.cols) {
      if (u1 > du0 - 0.02 && u0 < du1 + 0.02) continue
      addWindow(doorFn, u0, u1, z0, z1)
    }
  }

  // 楼层线：一道浅浅的横线，墙面就有了层数
  for (const z of [44, 70]) {
    if (z > h - 26) continue
    deco.push({ d: faceQuad(leftFace, 0, 1, z, z + 2), fill: 'rgba(120,86,106,.15)' })
    deco.push({ d: faceQuad(rightFace, 0, 1, z, z + 2), fill: 'rgba(120,86,106,.1)' })
  }

  // 雨棚：斜条纹，门口一下就有了「店」的味道
  if (v.awning) {
    const [au0, au1] = v.awningU || [du0 - 0.06, du1 + 0.06]
    const n = 5
    for (let i = 0; i < n; i++) {
      const a = au0 + ((au1 - au0) / n) * i
      const b = au0 + ((au1 - au0) / n) * (i + 1)
      deco.push({ d: faceQuad(doorFn, a, b, 32, 44), fill: i % 2 ? v.awning[1] : v.awning[0] })
    }
    deco.push({ d: faceQuad(doorFn, au0, au1, 30, 32), fill: 'rgba(90,60,80,.22)' })
  }

  // 招牌带：屋顶以下一条白底，衬出「这家店有名字」
  if (!v.pitched) {
    const sz0 = h - 20
    const sz1 = h - 8
    deco.push({ d: faceQuad(doorFn, 0.24, 0.76, sz0, sz1), fill: 'rgba(255, 252, 253, .92)' })
    deco.push({ d: faceQuad(doorFn, 0.24, 0.76, sz0, sz1), fill: 'none', stroke: 'rgba(118, 84, 106, .28)', sw: 1.1 })
    for (let i = 0; i < 3; i++) {
      deco.push({
        d: faceQuad(doorFn, 0.32 + i * 0.11, 0.38 + i * 0.11, sz0 + 4, sz1 - 4),
        fill: i === 1 ? 'rgba(170, 96, 126, .72)' : 'rgba(140, 96, 118, .45)'
      })
    }
  }

  /* =========================================================
     每栋楼的「辨识度」：光靠换个招牌，房子还是同一个盒子。
     下面按 key 追加各自的特征件，目标是缩小后也能一眼认出来。
     ========================================================= */
  const extraRoof = []

  if (v.key === 'home') {
    // 书店：整面橱窗 + 三层书架 + 门口一摞书 + 吊招牌
    const wu0 = 0.4
    const wu1 = 0.94
    const z0 = 12
    const z1 = 46
    deco.push({ d: faceQuad(doorFn, wu0, wu1, z0, z1), fill: '#fff3d8', lit: true })
    deco.push({ d: faceQuad(doorFn, wu0, wu1, z0, z1), fill: 'none', stroke: '#a9786f', sw: 2.2 })
    const shelves = [z0 + 6, z0 + 17, z0 + 28]
    for (const sz of shelves) {
      deco.push({ d: faceQuad(doorFn, wu0 + 0.02, wu1 - 0.02, sz, sz + 2), fill: '#b98a7f' })
      // 书脊：一条条彩色小方片，远看就是「一柜子书」
      const n = 8
      for (let i = 0; i < n; i++) {
        const a = wu0 + 0.03 + ((wu1 - wu0 - 0.06) / n) * i
        const b = a + (wu1 - wu0 - 0.06) / n - 0.012
        const cb = ['#d98aa0', '#dcb488', '#9fb3cc', '#a9c0a2', '#bda3c9'][(i + shelves.indexOf(sz)) % 5]
        deco.push({ d: faceQuad(doorFn, a, b, sz + 2.2, sz + 10), fill: cb, opacity: 0.92 })
      }
    }
    // 吊招牌：横臂伸出去，牌子挂在下面（像旧书店那种）
    const [sx, sy] = doorFn(0.06, 62)
    deco.push({ d: `M${P([sx, sy])}h13`, fill: 'none', stroke: '#7f5771', sw: 2 })
    deco.push({ d: poly([[sx + 11, sy], [sx + 25, sy], [sx + 25, sy + 17], [sx + 11, sy + 17]]), fill: '#4d3a52' })
    // 翻开的书：两个小斜面
    deco.push({ d: poly([[sx + 14, sy + 8], [sx + 18, sy + 6], [sx + 18, sy + 12], [sx + 14, sy + 14]]), fill: '#ffe9c9' })
    deco.push({ d: poly([[sx + 18, sy + 6], [sx + 22, sy + 8], [sx + 22, sy + 14], [sx + 18, sy + 12]]), fill: '#fff6e6' })
    // 门口墙角一摞书
    const bx0 = 0.02
    for (let i = 0; i < 4; i++) {
      deco.push({
        d: faceQuad(doorFn, bx0 + i * 0.014, bx0 + 0.1 - i * 0.006, 1 + i * 3.2, 3.2 + i * 3.2),
        fill: ['#d4708c', '#e0a05c', '#7f9fc9', '#8fb98b'][i]
      })
    }
    extraRoof.push({
      d: poly([ip(x0 + 0.15, y1 - 0.32, h + 6), ip(x0 + 0.95, y1 - 0.32, h + 6), ip(x0 + 0.95, y1 - 0.32, h + 14), ip(x0 + 0.15, y1 - 0.32, h + 14)]),
      fill: '#f6e6ea'
    })
  }

  if (v.key === 'store') {
    // 便利店：通高玻璃幕墙 + 冷柜暖光 + 屋顶 24H 灯箱 + 门口 A 字招牌
    const gu0 = 0.36
    const gu1 = 0.95
    deco.push({ d: faceQuad(doorFn, gu0, gu1, 4, 42), fill: 'rgba(212,244,240,.94)' })
    deco.push({ d: faceQuad(doorFn, gu0 + 0.02, gu1 - 0.02, 6, 22), fill: 'rgba(255,238,196,.5)' })
    // 玻璃竖框
    for (let i = 1; i < 4; i++) {
      const u = gu0 + ((gu1 - gu0) / 4) * i
      deco.push({ d: faceQuad(doorFn, u - 0.006, u + 0.006, 4, 42), fill: 'rgba(120,160,158,.5)' })
    }
    // 玻璃里透出的货架
    for (const sz of [12, 20, 28]) {
      deco.push({ d: faceQuad(doorFn, gu0 + 0.03, gu1 - 0.03, sz, sz + 2), fill: 'rgba(120,170,160,.45)' })
    }
    deco.push({ d: faceQuad(doorFn, gu0, gu1, 4, 42), fill: 'none', stroke: '#7f9d9a', sw: 1.8 })
    // 屋顶灯箱
    extraRoof.push({
      d: poly([ip(x0 + 0.16, y1 - 0.34, h + 6), ip(x0 + 1.5, y1 - 0.34, h + 6), ip(x0 + 1.5, y1 - 0.34, h + 24), ip(x0 + 0.16, y1 - 0.34, h + 24)]),
      fill: '#fffdf7', stroke: 'rgba(140,90,110,.35)', sw: 1
    })
    extraRoof.push({
      d: poly([ip(x0 + 0.28, y1 - 0.34, h + 11), ip(x0 + 0.62, y1 - 0.34, h + 11), ip(x0 + 0.62, y1 - 0.34, h + 19), ip(x0 + 0.28, y1 - 0.34, h + 19)]),
      fill: '#e0576f'
    })
    extraRoof.push({
      d: poly([ip(x0 + 0.72, y1 - 0.34, h + 11), ip(x0 + 1.36, y1 - 0.34, h + 11), ip(x0 + 1.36, y1 - 0.34, h + 19), ip(x0 + 0.72, y1 - 0.34, h + 19)]),
      fill: '#7fa8a0'
    })
    // 门口 A 字小招牌
    const [ax, ay] = doorFn(0.08, 0)
    deco.push({ d: poly([[ax - 9, ay], [ax + 3, ay], [ax + 1, ay - 16], [ax - 7, ay - 16]]), fill: '#fdf6ee', stroke: '#b08a92', sw: 1 })
    deco.push({ d: poly([[ax - 5, ay - 13], [ax - 1, ay - 13], [ax - 1, ay - 5], [ax - 5, ay - 5]]), fill: '#e0576f' })
  }

  if (v.key === 'gym') {
    // 健身房：玻璃幕墙 + 屋顶哑铃招牌 + 门口杠铃架
    const gu0 = 0.4
    const gu1 = 0.95
    deco.push({ d: faceQuad(doorFn, gu0, gu1, 4, 46), fill: 'rgba(220,240,246,.92)' })
    for (let i = 1; i < 3; i++) {
      const u = gu0 + ((gu1 - gu0) / 3) * i
      deco.push({ d: faceQuad(doorFn, u - 0.007, u + 0.007, 4, 46), fill: 'rgba(130,150,180,.45)' })
    }
    deco.push({ d: faceQuad(doorFn, gu0, gu1, 4, 46), fill: 'none', stroke: '#8e93b4', sw: 1.8 })
    // 屋顶招牌 + 哑铃
    const [gx0, gy0] = ip(x0 + 0.5, y1 - 0.34, h + 4)
    // 招牌板 + 两根支腿（深紫板，和墙上的小挂板同一套色）
    extraRoof.push({ d: poly([[gx0 - 40, gy0], [gx0 + 44, gy0], [gx0 + 44, gy0 - 28], [gx0 - 40, gy0 - 28]]), fill: '#5b4a68' })
    extraRoof.push({ d: poly([[gx0 - 40, gy0], [gx0 + 44, gy0], [gx0 + 44, gy0 - 2.6], [gx0 - 40, gy0 - 2.6]]), fill: '#b6a0c0' })
    extraRoof.push({ d: `M${P([gx0 - 32, gy0])}v-28M${P([gx0 + 36, gy0])}v-28`, fill: 'none', stroke: '#7a6788', sw: 1.6 })
    // 哑铃：两片配重 + 横杆（奶白，紫底上才看得清）
    extraRoof.push({ d: poly([[gx0 - 28, gy0 - 22], [gx0 - 17, gy0 - 22], [gx0 - 17, gy0 - 6], [gx0 - 28, gy0 - 6]]), fill: '#fff3e2' })
    extraRoof.push({ d: poly([[gx0 + 12, gy0 - 22], [gx0 + 23, gy0 - 22], [gx0 + 23, gy0 - 6], [gx0 + 12, gy0 - 6]]), fill: '#fff3e2' })
    extraRoof.push({ d: poly([[gx0 - 17, gy0 - 17.5], [gx0 + 12, gy0 - 17.5], [gx0 + 12, gy0 - 10.5], [gx0 - 17, gy0 - 10.5]]), fill: '#fff3e2' })
    extraRoof.push({ d: poly([[gx0 - 28, gy0 - 22], [gx0 - 17, gy0 - 22], [gx0 - 17, gy0 - 19], [gx0 - 28, gy0 - 19]]), fill: '#d9c9e2' })
    extraRoof.push({ d: poly([[gx0 + 12, gy0 - 22], [gx0 + 23, gy0 - 22], [gx0 + 23, gy0 - 19], [gx0 + 12, gy0 - 19]]), fill: '#d9c9e2' })

  }

  if (v.key === 'gamehome') {
    // 家：门廊（两根柱子 + 小雨棚）+ 栅栏 + 窗台花箱
    const [fx0] = [x0 + v.w * du0 - 0.12]
    const [px1, py1] = doorFn(du0 - 0.12, 0)
    const [px2, py2] = doorFn(du1 + 0.12, 0)
    deco.push({ d: `M${P([px1, py1])}V${round1(py1 - 26)}M${P([px2, py2])}V${round1(py2 - 26)}`, fill: 'none', stroke: '#8b6a74', sw: 2.6 })
    deco.push({ d: poly([[px1 - 4, py1 - 26], [px2 + 4, py2 - 26], [px2 + 2, py2 - 31], [px1 - 6, py1 - 31]]), fill: '#7f5a7c' })
    // 门廊灯
    deco.push({ d: ellipsePath((px2 + px1) / 2 + 16, (py1 + py2) / 2 - 20, 4.6, 4.6), fill: '#ffe4ac' })
    // 栅栏：一排小竖条
    for (let i = 0; i < 7; i++) {
      const [qx, qy] = doorFn(-0.02 + i * 0.06, 0)
      deco.push({ d: `M${P([qx, qy])}V${round1(qy - 9)}`, fill: 'none', stroke: '#cbb0a6', sw: 2 })
    }
    // 窗台花箱
    const wu = v.cols[0]
    deco.push({ d: faceQuad(winFn, wu[0] - 0.02, wu[1] + 0.02, 17, 20), fill: '#c98b74' })
    for (let i = 0; i < 3; i++) {
      const [cx2, cy2] = winFn(wu[0] + (wu[1] - wu[0]) * (0.2 + i * 0.3), 21)
      deco.push({ d: ellipsePath(cx2, cy2, 2.6, 2.6), fill: ['#e8809c', '#f0a4b8', '#fff0f4'][i] })
    }
    // 邮箱
    const [mx, my] = doorFn(du1 + 0.08, 0)
    deco.push({ d: poly([[mx - 3, my], [mx + 3, my - 2], [mx + 3, my - 11], [mx - 3, my - 9]]), fill: '#b4636f' })
    // 烟囱冒烟：两团小云，谁看都知道屋里有人
    const [smx, smy] = ip(x0 + 0.55, y1 - 0.55, h + 42)
    extraRoof.push({ d: ellipsePath(smx + 2, smy - 12, 5.4, 4.4), fill: 'rgba(255,255,255,.82)' })
    extraRoof.push({ d: ellipsePath(smx + 9, smy - 22, 7, 5.6), fill: 'rgba(255,255,255,.66)' })
    extraRoof.push({ d: ellipsePath(smx + 20, smy - 31, 8, 6), fill: 'rgba(255,255,255,.46)' })
  }

  if (v.key === 'school') {
    // 学校：门脸整面大窗 + 正面挂钟 + 楼顶钟楼 + 旗杆 + 校门
    // 大窗（横长条，教室那种）
    for (const [z0, z1] of v.rows) {
      deco.push({ d: faceQuad(doorFn, 0.06, 0.94, z0 - 1, z1 + 1), fill: 'none', stroke: 'rgba(110,76,98,.28)', sw: 1.4 })
    }
    // 正面挂钟
    const [cx, cy] = doorFn(0.5, 76)
    deco.push({ d: ellipsePath(cx, cy, 9, 10), fill: '#fffdf6', stroke: '#8d6a86', sw: 2 })
    deco.push({ d: `M${P([cx, cy])}V${round1(cy - 6)}M${P([cx, cy])}H${round1(cx + 5)}`, fill: 'none', stroke: '#6b5470', sw: 1.8 })
    // 校门：两根门柱 + 横匾
    const [g1x, g1y] = doorFn(-0.04, 0)
    const [g2x, g2y] = doorFn(0.3, 0)
    deco.push({ d: `M${P([g1x, g1y])}V${round1(g1y - 22)}M${P([g2x, g2y])}V${round1(g2y - 22)}`, fill: 'none', stroke: '#a98d8a', sw: 3 })
    deco.push({ d: poly([[g1x - 2, g1y - 22], [g2x + 2, g2y - 22], [g2x + 2, g2y - 27], [g1x - 2, g1y - 27]]), fill: '#8f6f8c' })
    // 钟楼 + 旗杆（屋顶层）
    const tx = x0 + v.w * 0.5
    const ty = y0 + v.d * 0.55
    extraRoof.push(...boxParts(tx - 0.36, ty - 0.36, 0.72, 0.72, h + 6, h + 44, { l: '#e6d2c8', r: '#fbf0e6', t: '#f3e3d6' }))
    // 四面尖顶：两个可见面 + 一条屋脊
    const apex = ip(tx, ty, h + 66)
    // 攒尖顶：两个朝向镜头的坡面（底边要贴在前沿，不能贴后沿，否则会歪）
    extraRoof.push({
      d: poly([ip(tx - 0.44, ty + 0.44, h + 44), ip(tx + 0.44, ty + 0.44, h + 44), apex]),
      fill: '#9a86b6'
    })
    extraRoof.push({
      d: poly([ip(tx + 0.44, ty - 0.44, h + 44), ip(tx + 0.44, ty + 0.44, h + 44), apex]),
      fill: '#6b5589'
    })
    // 顶尖的小球
    const [spx, spy] = ip(tx, ty, h + 66)
    extraRoof.push({ d: ellipsePath(spx, spy - 3, 2.6, 2.6), fill: '#ef98ac' })
    // 钟楼里的小钟（画在朝向镜头的墙面上）
    const [bz1, bz2] = ip(tx, ty + 0.36, h + 22)
    extraRoof.push({ d: ellipsePath(bz1, bz2, 5, 5.5), fill: '#ffe8ac', stroke: '#8d6a86', sw: 1.4 })
    // 旗杆
    const [fx, fy] = ip(x0 + 0.18, y1 - 0.5, h + 6)
    extraRoof.push({ d: `M${P([fx, fy])}V${round1(fy - 54)}`, fill: 'none', stroke: '#a9929a', sw: 2.4 })
    extraRoof.push({ d: poly([[fx, fy - 54], [fx + 20, fy - 49], [fx + 20, fy - 39], [fx, fy - 44]]), fill: '#ef98ac' })
  }

  if (v.key === 'station') {
    // 车站：站房 + 月台 + 站名牌立柱 + 站钟（不做大雨棚，小比例下会跟屋顶糊在一起）
    const platformY = y1 + 1.7
    deco.push(...boxParts(x0 - 0.3, y1, v.w + 0.6, platformY - y1, 0, 8, { l: '#d6c9bc', r: '#e9ddd0', t: '#f4e9dc' }))
    deco.push({
      d: poly([ip(x0 - 0.28, platformY - 0.16, 8), ip(x0 + v.w + 0.28, platformY - 0.16, 8), ip(x0 + v.w + 0.28, platformY - 0.06, 8), ip(x0 - 0.28, platformY - 0.06, 8)]),
      fill: '#efc66e'
    })
    // 站房挂钟
    const [kx, ky] = doorFn(0.5, 50)
    deco.push({ d: ellipsePath(kx, ky, 7, 7.6), fill: '#fffdf6', stroke: '#8d6a86', sw: 1.8 })
    deco.push({ d: `M${P([kx, ky])}V${round1(ky - 4.4)}M${P([kx, ky])}H${round1(kx + 3.6)}`, fill: 'none', stroke: '#6b5470', sw: 1.5 })
    // 两根站名牌立柱：白底木牌，远看就是「站」
    for (const u of [0.16, 0.8]) {
      const px = x0 + v.w * u
      const py = platformY - 0.5
      const [p0x, p0y] = ip(px, py, 8)
      const [p1x, p1y] = ip(px, py, 34)
      deco.push({ d: `M${P([p0x, p0y])}L${P([p1x, p1y])}`, fill: 'none', stroke: '#8a7086', sw: 2 })
      deco.push({ d: poly([[p1x - 13, p1y], [p1x + 13, p1y], [p1x + 13, p1y - 11], [p1x - 13, p1y - 11]]), fill: '#fffdf8', stroke: 'rgba(120,90,110,.42)', sw: 1 })
      deco.push({ d: poly([[p1x - 9, p1y - 8], [p1x + 9, p1y - 8], [p1x + 9, p1y - 6.4], [p1x - 9, p1y - 6.4]]), fill: '#8f7794' })
      deco.push({ d: poly([[p1x - 9, p1y - 4.6], [p1x + 3, p1y - 4.6], [p1x + 3, p1y - 3], [p1x - 9, p1y - 3]]), fill: '#bfa9c2' })
    }
    // 月台上的长椅
    const [bx, by] = ip(x0 + 0.42, platformY - 0.75, 8)
    deco.push({ d: poly([[bx - 9, by], [bx + 7, by - 3], [bx + 7, by], [bx - 9, by + 3]]), fill: '#c89a7c' })
    deco.push({ d: `M${P([bx - 7, round1(by + 2)])}v4M${P([bx + 5, round1(by - 0.5)])}v4`, fill: 'none', stroke: '#8a6a5a', sw: 1.4 })
  }

  // 屋檐 / 屋顶
  const roofParts = []
  if (v.pitched) {
    // 人字顶：屋脊顺着 gx 方向，只看得见朝向镜头的那面坡和右端山墙
    const mid = (y0 + y1) / 2
    const rise = 26
    roofParts.push({
      d: poly([ip(x0 - e, y1 + e, h), ip(x1 + e, y1 + e, h), ip(x1 + e, mid, h + rise), ip(x0 - e, mid, h + rise)]),
      fill: ROOF_DARK
    })
    roofParts.push({
      d: poly([ip(x1 + e, y0 - e, h), ip(x1 + e, y1 + e, h), ip(x1 + e, mid, h + rise)]),
      fill: ROOF_LIGHT
    })
    roofParts.push({
      d: `M${P(ip(x0 - e, mid, h + rise))}L${P(ip(x1 + e, mid, h + rise))}`,
      fill: 'none'
    })
    roofParts.push({
      d: `M${P(ip(x0 - e, mid - 0.08, h + rise))}L${P(ip(x1 + e, mid - 0.08, h + rise))}L${P(ip(x1 + e, mid + 0.08, h + rise))}L${P(ip(x0 - e, mid + 0.08, h + rise))}Z`,
      fill: '#b3a6d6'
    })
    // tile-lines：人字坡顺着坡度画几道
    for (let i = 1; i < 4; i++) {
      const t = i / 4
      const yy = y1 + e + (mid - (y1 + e)) * t
      const zz = h + rise * t
      roofParts.push({
        d: poly([ip(x0 - e, yy, zz), ip(x1 + e, yy, zz), ip(x1 + e, yy + 0.026, zz), ip(x0 - e, yy + 0.026, zz)]),
        fill: 'rgba(255,255,255,.14)'
      })
    }
    // 烟囱
    roofParts.push({
      d: poly([ip(x0 + 0.35, y1 - 0.55, h + 6), ip(x0 + 0.8, y1 - 0.55, h + 6), ip(x0 + 0.8, y1 - 0.55, h + 34), ip(x0 + 0.35, y1 - 0.55, h + 34)]),
      fill: '#a695bd'
    })
    roofParts.push({
      d: poly([ip(x0 + 0.35, y1 - 0.55, h + 34), ip(x0 + 0.8, y1 - 0.55, h + 34), ip(x0 + 0.8, y1 - 1.0, h + 34), ip(x0 + 0.35, y1 - 1.0, h + 34)]),
      fill: '#c8bade'
    })
  } else {
    const rt = h + 6
    roofParts.push({
      d: poly([ip(x0 - e, y1 + e, h), ip(x1 + e, y1 + e, h), ip(x1 + e, y1 + e, rt), ip(x0 - e, y1 + e, rt)]),
      fill: ROOF_LIGHT
    })
    roofParts.push({
      d: poly([ip(x1 + e, y0 - e, h), ip(x1 + e, y1 + e, h), ip(x1 + e, y1 + e, rt), ip(x1 + e, y0 - e, rt)]),
      fill: ROOF_DARK
    })
    roofParts.push({
      d: poly([ip(x0 - e, y0 - e, rt), ip(x1 + e, y0 - e, rt), ip(x1 + e, y1 + e, rt), ip(x0 - e, y1 + e, rt)]),
      fill: ROOF_TOP
    })
    // 顶面的一道浅色反光
    roofParts.push({
      d: poly([ip(x0 + 0.15, y0 + 0.15, rt), ip(x1 - 0.4, y0 + 0.15, rt), ip(x1 - 0.4, y1 - 0.75, rt), ip(x0 + 0.15, y1 - 0.75, rt)]),
      fill: '#b3a6d6',
      opacity: 0.6
    })
    // tile-lines：瓦楞。平行屋脊的细线，屋顶不再是一整块平色
    for (let i = 1; i < 6; i++) {
      const yy = y0 + (v.d * i) / 6
      roofParts.push({
        d: poly([ip(x0 - e, yy, rt), ip(x1 + e, yy, rt), ip(x1 + e, yy + 0.026, rt), ip(x0 - e, yy + 0.026, rt)]),
        fill: i % 2 ? 'rgba(255,255,255,.14)' : 'rgba(60,44,88,.10)'
      })
    }
  }

  /* =========================================================
     屋顶细节（所有建筑通用）
     深紫屋顶 + 浅紫描边 + 木檐口 + 天窗 / 烟囱 / 天线 + 落花
     ========================================================= */
  {
    const kit = ROOF_KIT[v.key] || {}
    const rt = v.pitched ? h + 26 : h + 6
    const midY = (y0 + y1) / 2
    const trimZ0 = v.pitched ? h - 3.6 : h - 2
    const trimZ1 = v.pitched ? h + 0.2 : h + 2

    // 檐口木饰条：朝向镜头的两条边各压一道深木色，屋顶立刻有了厚度
    roofParts.push({
      d: poly([ip(x0 - e, y1 + e, trimZ0), ip(x1 + e, y1 + e, trimZ0), ip(x1 + e, y1 + e, trimZ1), ip(x0 - e, y1 + e, trimZ1)]),
      fill: '#6d5578'
    })
    roofParts.push({
      d: poly([ip(x1 + e, y0 - e, trimZ0), ip(x1 + e, y1 + e, trimZ0), ip(x1 + e, y1 + e, trimZ1), ip(x1 + e, y0 - e, trimZ1)]),
      fill: '#564266'
    })
    // 浅紫描边：木条上再压一道细线，深紫不发闷
    roofParts.push({
      d: poly([ip(x0 - e, y1 + e, trimZ1), ip(x1 + e, y1 + e, trimZ1), ip(x1 + e, y1 + e, trimZ1 + 1.4), ip(x0 - e, y1 + e, trimZ1 + 1.4)]),
      fill: '#cbbce6'
    })

    // 出挑：檐口再往外 3px，屋顶「飞」出去一点
    if (kit.eave) {
      const lip = e + 0.09
      roofParts.push({
        d: poly([ip(x0 - lip, y1 + lip, trimZ1 - 1.4), ip(x1 + lip, y1 + lip, trimZ1 - 1.4), ip(x1 + lip, y1 + lip, trimZ1 + 1), ip(x0 - lip, y1 + lip, trimZ1 + 1)]),
        fill: '#d9cdee'
      })
      roofParts.push({
        d: poly([ip(x1 + lip, y0 - lip, trimZ1 - 1.4), ip(x1 + lip, y1 + lip, trimZ1 - 1.4), ip(x1 + lip, y1 + lip, trimZ1 + 1), ip(x1 + lip, y0 - lip, trimZ1 + 1)]),
        fill: '#c2b3dc'
      })
      // 出挑底下的一道阴影，檐口才有厚度
      roofParts.push({
        d: poly([ip(x0 - lip, y1 + lip, trimZ1 - 3.4), ip(x1 + lip, y1 + lip, trimZ1 - 3.4), ip(x1 + lip, y1 + lip, trimZ1 - 1.4), ip(x0 - lip, y1 + lip, trimZ1 - 1.4)]),
        fill: 'rgba(70,52,86,.22)'
      })
    }

    // 雨水槽 + 落水管
    if (kit.gutter) {
      roofParts.push({
        d: poly([ip(x0 - e, y1 + e, trimZ1 - 3.6), ip(x1 + e, y1 + e, trimZ1 - 3.6), ip(x1 + e, y1 + e, trimZ1 - 1.6), ip(x0 - e, y1 + e, trimZ1 - 1.6)]),
        fill: '#8f96a8'
      })
      roofParts.push({
        d: poly([ip(x0 - e, y1 + e, trimZ1 - 3.6), ip(x0 - e, y1 + e, trimZ1 - 1.6), ip(x0 - e, y1 + e + 0.02, trimZ1 - 1.6), ip(x0 - e, y1 + e + 0.02, trimZ1 - 3.6)]),
        fill: '#a8aebd'
      })
      // 落水管：贴右前角一路到地面
      const [gx, gy] = ip(x1 + e - 0.04, y1 + e - 0.04, trimZ1 - 2.6)
      const [gx2, gy2] = ip(x1 + e - 0.04, y1 + e - 0.04, 2)
      roofParts.push({ d: `M${P([gx, gy])}L${P([gx2, gy2])}`, fill: 'none', stroke: '#98a0ad', sw: 2.6 })
      roofParts.push({ d: `M${P([round1(gx - 3.4), round1(gy + 22)])}h6.8M${P([round1(gx - 3.4), round1(gy2 - 24)])}h6.8`, fill: 'none', stroke: '#7d8492', sw: 1.4 })
      // 管口
      roofParts.push({ d: ellipsePath(gx2, gy2, 2.6, 1.4), fill: '#7d8492' })
    }

    // 女儿墙：屋顶围一圈矮墙，和「一块紫板」立刻拉开差别
    if (kit.parapet && !v.pitched) {
      const ph = 9
      roofParts.push({
        d: poly([ip(x0 - e, y1 + e, rt), ip(x1 + e, y1 + e, rt), ip(x1 + e, y1 + e, rt + ph), ip(x0 - e, y1 + e, rt + ph)]),
        fill: '#a294c4'
      })
      roofParts.push({
        d: poly([ip(x0 - e, y1 + e, rt + ph - 1.4), ip(x1 + e, y1 + e, rt + ph - 1.4), ip(x1 + e, y1 + e, rt + ph), ip(x0 - e, y1 + e, rt + ph)]),
        fill: '#d3c5ea'
      })
      roofParts.push({
        d: poly([ip(x1 + e, y0 - e, rt), ip(x1 + e, y1 + e, rt), ip(x1 + e, y1 + e, rt + ph), ip(x1 + e, y0 - e, rt + ph)]),
        fill: '#8b7cae'
      })
      roofParts.push({
        d: poly([ip(x1 + e, y0 - e, rt + ph - 1.4), ip(x1 + e, y1 + e, rt + ph - 1.4), ip(x1 + e, y1 + e, rt + ph), ip(x1 + e, y0 - e, rt + ph)]),
        fill: '#c3b4dc'
      })
    }

    // 屋顶水塔：四条腿 + 桶身 + 顶盖
    if (kit.tank && !v.pitched) {
      const tx = x0 + v.w * 0.68
      const ty = y0 + v.d * 0.36
      const tz = rt + 13
      const [cx1, cy1] = ip(tx, ty, rt)
      const [cx2, cy2] = ip(tx, ty, tz)
      // 腿
      for (const [ox, oy] of [[-0.16, -0.12], [0.16, -0.12], [-0.16, 0.12], [0.16, 0.12]]) {
        const [l1x, l1y] = ip(tx + ox, ty + oy, rt)
        const [l2x, l2y] = ip(tx + ox * 0.8, ty + oy * 0.8, tz)
        roofParts.push({ d: `M${P([l1x, l1y])}L${P([l2x, l2y])}`, fill: 'none', stroke: '#8b7f92', sw: 1.6 })
      }
      // 桶身（上下两个椭圆 + 中间的矩形）
      roofParts.push({ d: `M${P([cx2 - 12, cy2])}L${P([cx2 - 12, cy2 + 20])}A12 5.4 0 0 0 ${P([cx2 + 12, cy2 + 20])}L${P([cx2 + 12, cy2])}Z`, fill: '#cfd6e2' })
      roofParts.push({ d: ellipsePath(cx2, cy2 + 20, 12, 5.4), fill: '#b6bfcd' })
      roofParts.push({ d: ellipsePath(cx2, cy2, 12, 5.4), fill: '#e3e9f2' })
      roofParts.push({ d: ellipsePath(cx2, cy2, 4.4, 2), fill: '#b6bfcd' })
      // 一道水位的箍
      roofParts.push({ d: `M${P([cx2 - 12, cy2 + 7])}A12 5.4 0 0 0 ${P([cx2 + 12, cy2 + 7])}`, fill: 'none', stroke: '#aab3c2', sw: 1.4 })
    }

    // 屋顶晾衣架：两根杆 + 一根线 + 两件衣服
    if (kit.rack && !v.pitched) {
      const ax = x0 + v.w * 0.22
      const bx2 = x0 + v.w * 0.62
      const ry2 = y0 + v.d * 0.42
      const [p1x, p1y] = ip(ax, ry2, rt)
      const [p2x, p2y] = ip(bx2, ry2, rt)
      roofParts.push({ d: `M${P([p1x, p1y])}V${round1(p1y - 26)}M${P([p2x, p2y])}V${round1(p2y - 26)}`, fill: 'none', stroke: '#8d7f8c', sw: 1.8 })
      roofParts.push({ d: `M${P([p1x, p1y - 25])}L${P([p2x, p2y - 25])}`, fill: 'none', stroke: '#a99aa6', sw: 1.2 })
      ;[0.28, 0.62].forEach((t, i) => {
        const qx = p1x + (p2x - p1x) * t
        const qy = p1y - 25 + (p2y - p1y) * t
        roofParts.push({ d: poly([[qx - 6, qy], [qx + 6, qy], [qx + 5, qy + 12], [qx - 5, qy + 12]]), fill: i ? '#e6eff7' : '#fdf1f4' })
      })
    }

    // 屋顶空调机组
    if (kit.ac && !v.pitched) {
      const ax = x0 + v.w * 0.24
      const ay = y0 + v.d * 0.62
      roofParts.push(...boxParts(ax, ay, 0.5, 0.34, rt, rt + 12, { l: '#dcd9d2', r: '#eae7e0', t: '#f4f2ec' }))
      const [fx2, fy2] = ip(ax + 0.25, ay + 0.34, rt + 6)
      roofParts.push({ d: ellipsePath(fx2, fy2, 4.6, 4.6), fill: 'none', stroke: '#a9a49c', sw: 1.2 })
    }

    // 阁楼斜窗（咖啡馆）：屋顶上一个小老虎窗，玻璃朝前倾
    if (kit.dormer) {
      const dx = x0 + v.w * 0.3
      const dy = y0 + v.d * 0.2
      const dw = 0.74
      const dd = 0.5
      roofParts.push(...boxParts(dx, dy, dw, dd, rt, rt + 20, { l: '#e9d8ca', r: '#f8ecdf', t: '#fff6ec' }))
      // 朝前的一面是斜的：上沿往里收，玻璃才有倾角
      roofParts.push({
        d: poly([ip(dx + 0.05, dy + dd, rt + 3), ip(dx + dw - 0.05, dy + dd, rt + 3), ip(dx + dw - 0.05, dy + dd - 0.1, rt + 17), ip(dx + 0.05, dy + dd - 0.1, rt + 17)]),
        fill: '#bcdae8'
      })
      roofParts.push({
        d: `M${P(ip(dx + dw / 2, dy + dd - 0.05, rt + 3))}V${round1(ip(dx + dw / 2, dy + dd - 0.05, rt + 17)[1])}`,
        fill: 'none',
        stroke: 'rgba(255,255,255,.8)',
        sw: 1.2
      })
      roofParts.push({ d: poly([ip(dx - 0.04, dy - 0.04, rt + 20), ip(dx + dw + 0.04, dy - 0.04, rt + 20), ip(dx + dw + 0.04, dy + dd + 0.04, rt + 20), ip(dx - 0.04, dy + dd + 0.04, rt + 20)]), fill: '#a294c4' })
    }

    // 天窗
    if (kit.skylight) {
      if (v.pitched) {
        // 斜面上的天窗：沿坡面参数 t 取一小块
        const sl = (x, t) => ip(x, y1 + e + (midY - (y1 + e)) * t, h + 26 * t)
        const sx0 = x0 + v.w * 0.16
        const sx1 = sx0 + 0.62
        const t0 = 0.34
        const t1 = 0.62
        roofParts.push({ d: poly([sl(sx0 - 0.05, t0 - 0.04), sl(sx1 + 0.05, t0 - 0.04), sl(sx1 + 0.05, t1 + 0.04), sl(sx0 - 0.05, t1 + 0.04)]), fill: '#6f4a48' })
        roofParts.push({ d: poly([sl(sx0, t0), sl(sx1, t0), sl(sx1, t1), sl(sx0, t1)]), fill: '#cfe6ef' })
        roofParts.push({ d: poly([sl(sx0 + 0.08, t0 + 0.05), sl(sx0 + 0.3, t0 + 0.05), sl(sx0 + 0.12, t1 - 0.05), sl(sx0 - 0.02, t1 - 0.05)]), fill: 'rgba(255,255,255,.55)' })
      } else {
        const sx0 = x0 + v.w * 0.16
        const sy0 = y0 + v.d * 0.22
        const sw = Math.min(0.66, v.w * 0.3)
        const sd = Math.min(0.44, v.d * 0.26)
        roofParts.push({ d: poly([ip(sx0 - 0.05, sy0 - 0.05, rt), ip(sx0 + sw + 0.05, sy0 - 0.05, rt), ip(sx0 + sw + 0.05, sy0 + sd + 0.05, rt), ip(sx0 - 0.05, sy0 + sd + 0.05, rt)]), fill: '#6f4a48' })
        roofParts.push({ d: poly([ip(sx0, sy0, rt), ip(sx0 + sw, sy0, rt), ip(sx0 + sw, sy0 + sd, rt), ip(sx0, sy0 + sd, rt)]), fill: '#cfe6ef' })
        roofParts.push({ d: poly([ip(sx0 + 0.06, sy0 + 0.05, rt), ip(sx0 + 0.26, sy0 + 0.05, rt), ip(sx0 + 0.1, sy0 + sd - 0.06, rt), ip(sx0 - 0.02, sy0 + sd - 0.06, rt)]), fill: 'rgba(255,255,255,.5)' })
      }
    }

    // 小烟囱（人字顶那栋在屋顶段里已经画过，这里跳过）
    if (kit.chimney && !v.pitched) {
      const cxr = x0 + v.w * 0.72
      const cyr = y0 + v.d * 0.3
      roofParts.push(...boxParts(cxr, cyr, 0.34, 0.34, rt, rt + 26, { l: '#b08799', r: '#c79fb0', t: '#8a6a7e' }))
      // 烟囱帽
      roofParts.push({ d: poly([ip(cxr - 0.06, cyr - 0.06, rt + 26), ip(cxr + 0.4, cyr - 0.06, rt + 26), ip(cxr + 0.4, cyr + 0.4, rt + 26), ip(cxr - 0.06, cyr + 0.4, rt + 26)]), fill: '#6f4a5e' })
      // 一缕烟
      roofParts.push({ d: ellipsePath(...ip(cxr + 0.16, cyr + 0.16, rt + 34), 4.6, 3.8), fill: 'rgba(255,255,255,.55)' })
      roofParts.push({ d: ellipsePath(...ip(cxr + 0.3, cyr + 0.1, rt + 46), 6, 4.6), fill: 'rgba(255,255,255,.36)' })
    }

    // 小天线：一根杆 + 两道横挑
    if (kit.antenna) {
      const [ax, ay] = ip(x0 + v.w * 0.82, y0 + v.d * 0.2, rt)
      roofParts.push({ d: `M${P([ax, ay])}V${round1(ay - 30)}`, fill: 'none', stroke: '#8d728a', sw: 1.8 })
      roofParts.push({ d: `M${P([ax - 7, round1(ay - 26)])}h14M${P([ax - 4, round1(ay - 19)])}h8`, fill: 'none', stroke: '#8d728a', sw: 1.4 })
    }

    // 落花：屋顶上散几片樱花瓣
    const petals = [[0.2, 0.32], [0.46, 0.16], [0.74, 0.46], [0.34, 0.68], [0.62, 0.8], [0.88, 0.24]]
    petals.forEach(([u, w], i) => {
      let px, py
      if (v.pitched) {
        const t = 0.18 + w * 0.55
        ;[px, py] = ip(x0 + v.w * u, y1 + e + (midY - (y1 + e)) * t, h + 26 * t + 0.8)
      } else {
        ;[px, py] = ip(x0 + v.w * u, y0 + v.d * w, rt + 0.8)
      }
      roofParts.push({ d: ellipsePath(px, py, 3.4, 1.8), fill: i % 2 ? 'rgba(255,214,226,.82)' : 'rgba(255,238,244,.78)' })
    })
  }

  if (v.key === 'cafe') {
    // 咖啡馆：大玻璃窗 + 窗上的杯子 + 圆牌吊招牌 + 门口小圆桌
    const wu0 = 0.4
    const wu1 = 0.95
    deco.push({ d: faceQuad(doorFn, wu0, wu1, 12, 42), fill: 'rgba(255, 238, 205, .9)', lit: true })
    deco.push({ d: faceQuad(doorFn, wu0, wu1, 12, 42), fill: 'none', stroke: '#9a7a5e', sw: 2 })
    deco.push({ d: faceQuad(doorFn, wu0 + 0.02, wu1 - 0.02, 26, 28), fill: 'rgba(160, 120, 90, .45)' })
    // 窗中的杯子：杯身 + 把手 + 两缕热气
    const [cx1, cy1] = doorFn(0.6, 30)
    deco.push({ d: poly([[cx1 - 7, cy1], [cx1 + 7, cy1], [cx1 + 5, cy1 + 9], [cx1 - 5, cy1 + 9]]), fill: '#fffaf3' })
    deco.push({ d: ellipsePath(cx1 + 8.5, cy1 + 4, 3.2, 3.2), fill: 'none', stroke: '#fffaf3', sw: 1.8 })
    deco.push({ d: `M${P([cx1 - 3, cy1 - 3])}q3 -4 0 -7M${P([cx1 + 2, cy1 - 3])}q3 -4 0 -7`, fill: 'none', stroke: 'rgba(255,250,243,.8)', sw: 1.4 })
    // 圆牌吊招牌
    const [sx, sy] = doorFn(0.08, 56)
    deco.push({ d: `M${P([sx, sy])}h9`, fill: 'none', stroke: '#7f5771', sw: 2 })
    deco.push({ d: ellipsePath(sx + 17, sy + 4, 9, 9), fill: '#3f4f42', stroke: '#e6d7c4', sw: 1.4 })
    deco.push({ d: ellipsePath(sx + 17, sy + 4, 4.6, 4.6), fill: '#f6ead6' })
    deco.push({ d: `M${P([sx + 15, sy + 2])}q2 -3 0 -5`, fill: 'none', stroke: '#f6ead6', sw: 1.2 })
    // 门口小圆桌 + 两把椅子
    const [tx, ty] = ip(x0 - 0.36, y1 + 0.42)
    deco.push({ d: ellipsePath(tx, ty - 1, 11, 5.4), fill: '#f4e7d6' })
    deco.push({ d: ellipsePath(tx, ty - 2.5, 11, 5.4), fill: '#fffaf1' })
    deco.push({ d: `M${P([tx, ty])}v8`, fill: 'none', stroke: '#8c7460', sw: 2 })
    deco.push({ d: ellipsePath(tx - 15, ty + 2, 5.5, 3), fill: '#c9b7a2' })
    deco.push({ d: ellipsePath(tx + 13, ty + 4, 5.5, 3), fill: '#c9b7a2' })
  }

  if (v.key === 'sweet') {
    // 甜品屋：玻璃甜点柜 + 柜台上的蛋糕 + 门口带伞的小桌
    const wu0 = 0.38
    const wu1 = 0.95
    deco.push({ d: faceQuad(doorFn, wu0, wu1, 10, 38), fill: 'rgba(255, 246, 246, .94)' })
    deco.push({ d: faceQuad(doorFn, wu0, wu1, 10, 38), fill: 'none', stroke: '#c98da0', sw: 2 })
    deco.push({ d: faceQuad(doorFn, wu0 + 0.02, wu1 - 0.02, 22, 23.6), fill: 'rgba(220, 150, 172, .55)' })
    // 柜里的小蛋糕：一排小方块 + 一颗樱桃
    const cakes = ['#f6c3d2', '#ffe0b8', '#e8c9f0', '#c9e6d8', '#ffd0d8']
    for (let i = 0; i < 5; i++) {
      const a = wu0 + 0.04 + i * 0.105
      const b = a + 0.07
      deco.push({ d: faceQuad(doorFn, a, b, 13, 19), fill: cakes[i] })
      deco.push({ d: faceQuad(doorFn, a + 0.012, b - 0.012, 19, 20.6), fill: '#fffaf5' })
    }
    // 招牌：高脚杯甜品 + 樱桃
    const [sx, sy] = doorFn(0.06, 48)
    deco.push({ d: poly([[sx + 3, sy], [sx + 21, sy], [sx + 21, sy - 22], [sx + 3, sy - 22]]), fill: '#fff7f4', stroke: 'rgba(160, 100, 120, .35)', sw: 1 })
    deco.push({ d: poly([[sx + 7, sy - 15], [sx + 17, sy - 15], [sx + 12, sy - 5], [sx + 12, sy - 3]]), fill: '#e88fa6' })
    deco.push({ d: ellipsePath(sx + 12, sy - 17.5, 2.4, 2.4), fill: '#d95c78' })
    // 门口带伞的小圆桌
    const [tx, ty] = ip(x0 + 0.1, y1 + 0.5)
    deco.push({ d: `M${P([tx, ty])}v-34`, fill: 'none', stroke: '#a98d92', sw: 2 })
    deco.push({ d: ellipsePath(tx, ty - 34, 20, 8), fill: '#f3b3c4' })
    deco.push({ d: ellipsePath(tx, ty - 36, 20, 8), fill: '#ffd7e1' })
    for (let i = 0; i < 5; i++) {
      const a = Math.PI + (Math.PI / 4) * i
      deco.push({ d: ellipsePath(tx + Math.cos(a) * 18, ty - 32 + Math.sin(a) * 3, 3.4, 2.6), fill: '#ffeaf0' })
    }
    deco.push({ d: ellipsePath(tx, ty - 1, 9, 4.4), fill: '#fffaf6' })
  }

  if (v.key === 'flower') {
    // 花店：整面橱窗摆花 + 窗前花桶 + 檐下条纹雨棚 + 吊篮
    const wu0 = 0.26
    const wu1 = 0.96
    deco.push({ d: faceQuad(doorFn, wu0, wu1, 10, 38), fill: 'rgba(255, 253, 244, .95)', lit: true })
    deco.push({ d: faceQuad(doorFn, wu0, wu1, 10, 38), fill: 'none', stroke: '#8fae83', sw: 2.2 })
    // 橱窗里的一排花（沿着窗台）
    for (let i = 0; i < 4; i++) {
      const [fx, fy] = doorFn(wu0 + 0.09 + i * 0.16, 17)
      deco.push({ d: ellipsePath(fx, fy, 4.4, 4.8), fill: ['#f4a0b8', '#ffd9a0', '#d9b8ea', '#ffc2cf'][i] })
      deco.push({ d: ellipsePath(fx - 2, fy + 5, 2.8, 3.2), fill: '#9cbb8e' })
    }
    // 雨棚：手画在橱窗之上（通用雨棚会被橱窗盖掉）
    const [a1x, a1y] = doorFn(wu0 - 0.03, 40)
    const [a2x, a2y] = doorFn(wu1 + 0.02, 40)
    for (let i = 0; i < 6; i++) {
      const t0 = i / 6
      const t1 = (i + 1) / 6
      const p0 = [a1x + (a2x - a1x) * t0, a1y + (a2y - a1y) * t0]
      const p1 = [a1x + (a2x - a1x) * t1, a1y + (a2y - a1y) * t1]
      deco.push({ d: poly([p0, p1, [p1[0], p1[1] - 8], [p0[0], p0[1] - 8]]), fill: i % 2 ? '#f7fbf2' : '#8fae83' })
    }
    deco.push({ d: `M${P([a1x, a1y + 1])}L${P([a2x, a2y + 1])}`, fill: 'none', stroke: 'rgba(80,100,76,.35)', sw: 1.2 })
    // 门口的三只花桶
    for (let i = 0; i < 3; i++) {
      const [px, py] = doorFn(wu0 + 0.04 + i * 0.18, 0)
      deco.push({ d: poly([[px - 5, py], [px + 5, py], [px + 4, py - 9], [px - 4, py - 9]]), fill: '#cfb79f' })
      deco.push({ d: ellipsePath(px - 2, py - 13, 3.6, 3.6), fill: ['#f4a0b8', '#ffd9a0', '#d9b8ea'][i] })
      deco.push({ d: ellipsePath(px + 2.5, py - 15, 3.2, 3.2), fill: ['#ffc2cf', '#fff0c8', '#f0c8ff'][i] })
      deco.push({ d: `M${P([px, py - 9])}v-3`, fill: 'none', stroke: '#8fae83', sw: 1.8 })
    }
    // 吊篮
    const [hx, hy] = doorFn(0.88, 50)
    deco.push({ d: `M${P([hx, hy - 9])}v6`, fill: 'none', stroke: '#8a7361', sw: 1.4 })
    deco.push({ d: ellipsePath(hx, hy - 1, 5.6, 3.8), fill: '#b98a6f' })
    deco.push({ d: ellipsePath(hx - 2.6, hy - 5, 3.8, 3.2), fill: '#f0a2bc' })
    deco.push({ d: ellipsePath(hx + 2.8, hy - 6, 3.4, 2.8), fill: '#ffd6a8' })
  }

  if (extraRoof.length) roofParts.push(...extraRoof)

  return {
    type: 'venue',
    id: `v-${v.key}`,
    key: v.key,
    label: v.label,
    en: v.en,
    depth: x1 + y1,
    // 投影长度 = 楼高，矮楼和高楼终于不是一个影子了
    shadow: shadowOf(x0, y0, x1, y1, h),
    halo: poly([
      ip(x0 - 0.35, y0 - 0.35), ip(x1 + 0.35, y0 - 0.35), ip(x1 + 0.35, y1 + 0.35), ip(x0 - 0.35, y1 + 0.35)
    ]),
    faces: {
      left: poly([ip(x0, y1, 0), ip(x1, y1, 0), ip(x1, y1, h), ip(x0, y1, h)]),
      right: poly([ip(x1, y0, 0), ip(x1, y1, 0), ip(x1, y1, h), ip(x1, y0, h)])
    },
    // 立面拉开明暗：右面受光提亮 6%，左面背光压暗 10%，体积才出得来
    wallL: darken(v.wallL, 0.10),
    wallR: lighten(v.wallR, 0.06),
    ao: contactAO(x0, y0, x1, y1),
    deco: deco.concat(yardProps(v)),
    roofParts,
    labels,
    labelPos: ip((x0 + x1) / 2, (y0 + y1) / 2, h + (v.labelLift != null ? v.labelLift : (v.pitched ? 48 : 24)))
  }
}

/* =========================================================
   门前小院：房子外面那一圈
   —— 全部画在地面坐标系里，按 (x+y) 从小到大画（远的先、近的压上），
      这样门口的花桶不会被远处的挡板盖住
   ========================================================= */
function yardProps (v) {
  const x0 = v.x
  const y0 = v.y
  const x1 = v.x + v.w
  const y1 = v.y + v.d
  const groups = []
  const add = (cx, cy, parts) => groups.push({ k: cx + cy, parts })

  /** 地面上的一块方砖 */
  const sq = (ax, ay, bx, by, fill, z = 0) => ({
    d: poly([ip(ax, ay, z), ip(bx, ay, z), ip(bx, by, z), ip(ax, by, z)]),
    fill
  })
  /** 落在地上的影子 */
  const sh = (cx, cy, rx, ry, op = 0.15) => ({
    d: ellipsePath(...ip(cx, cy, 1), rx, ry),
    fill: `rgba(96, 70, 94, ${op})`
  })
  /** 小花盆 */
  const pot = (cx, cy, sc = 1, tone = '#f4a0b8') => [
    sh(cx, cy, 6.5 * sc, 3 * sc, 0.13),
    ...boxParts(cx - 0.075 * sc, cy - 0.075 * sc, 0.15 * sc, 0.15 * sc, 0, 9 * sc, { l: '#bd8a72', r: '#d2a086', t: '#8f6a58' }),
    { d: ellipsePath(...ip(cx, cy, 10 * sc), 5.6 * sc, 4.4 * sc), fill: tone },
    { d: ellipsePath(...ip(cx - 0.05 * sc, cy - 0.02, 13 * sc), 3.4 * sc, 2.8 * sc), fill: '#ffe2ea' }
  ]

  // 门的位置（右开门的那栋，院子往 +x 长）
  const du = v.doorU || [0.4, 0.62]
  const rightDoor = v.doorFace === 'right'
  const dcx = rightDoor ? x1 : x0 + v.w * (du[0] + du[1]) / 2
  const dcy = rightDoor ? y0 + v.d * (du[0] + du[1]) / 2 : y1
  /** 从门口往外 t 格、横向偏 side 格的地面点 */
  const pt = (t, side = 0) => (rightDoor ? [x1 + t, dcy + side] : [dcx + side, y1 + t])

  /* ---------- 1. 台阶（两级） ---------- */
  if (!rightDoor) {
    add(dcx, dcy + 0.2, [
      ...boxParts(dcx - 0.26, y1 + 0.02, 0.52, 0.2, 0, 5, { l: '#d3c0cb', r: '#e4d2da', t: '#c6b0bb' }),
      ...boxParts(dcx - 0.3, y1 + 0.22, 0.6, 0.2, 0, 2.6, { l: '#cab6c1', r: '#dcc9d2', t: '#bda8b3' })
    ])
  } else {
    add(dcx + 0.2, dcy, [
      ...boxParts(x1 + 0.02, dcy - 0.26, 0.2, 0.52, 0, 5, { l: '#d3c0cb', r: '#e4d2da', t: '#c6b0bb' }),
      ...boxParts(x1 + 0.22, dcy - 0.3, 0.2, 0.6, 0, 2.6, { l: '#cab6c1', r: '#dcc9d2', t: '#bda8b3' })
    ])
  }

  /* ---------- 2. 石板小径：门口一路铺出去 ---------- */
  {
    const parts = []
    for (let i = 0; i < 4; i++) {
      const t = 0.42 + i * 0.36
      const side = i % 2 ? 0.1 : -0.07
      const [px, py] = pt(t, side)
      const w = 0.3 - i * 0.022
      parts.push(sh(px, py, 11, 4, 0.08))
      parts.push(sq(px - w / 2, py - 0.14, px + w / 2, py + 0.14, i % 2 ? '#e3d6c7' : '#d7c7b6'))
      parts.push({
        d: poly([ip(px - w / 2, py - 0.14, 0.6), ip(px + w / 2, py - 0.14, 0.6), ip(px + w / 2, py + 0.14, 0.6), ip(px - w / 2, py + 0.14, 0.6)]),
        fill: 'none', stroke: 'rgba(150,124,118,.3)', sw: 0.8
      })
    }
    const [ex, ey] = pt(0.9)
    add(ex, ey, parts)
  }

  /* ---------- 3. 墙根：碎石带 + 青苔 ---------- */
  {
    const parts = []
    for (let i = 0; i < 9; i++) {
      const gx = x0 + 0.1 + (i * (v.w - 0.2)) / 8
      const gy = y1 + 0.06 + (i % 3) * 0.045
      parts.push({ d: ellipsePath(...ip(gx, gy, 1.4), 4 + (i % 3) * 1.2, 1.8), fill: i % 2 ? '#cfc2b8' : '#bcaea6' })
    }
    // 青苔：贴墙根的一串小绿团
    for (let i = 0; i < 5; i++) {
      const gx = x0 + 0.24 + (i * (v.w - 0.5)) / 4
      parts.push({ d: ellipsePath(...ip(gx, y1 + 0.03, 1), 7 + (i % 2) * 3, 2.6), fill: 'rgba(150,178,128,.45)' })
    }
    add(x0 + v.w / 2, y1, parts)
    // 右墙根也来一段
    const parts2 = []
    for (let i = 0; i < 6; i++) {
      const gy = y0 + 0.2 + (i * (v.d - 0.4)) / 5
      parts2.push({ d: ellipsePath(...ip(x1 + 0.05, gy, 1.4), 3.4, 2.2), fill: i % 2 ? '#c8bab0' : '#b6a89f' })
    }
    parts2.push({ d: ellipsePath(...ip(x1 + 0.03, y1 - 0.22, 1), 8, 3), fill: 'rgba(150,178,128,.4)' })
    add(x1, y0 + v.d / 2, parts2)
  }

  /* ---------- 4. 零星小草 + 落花 ---------- */
  {
    const parts = []
    const spots = [[0.12, 0.62], [0.4, 1.32], [0.72, 0.5], [0.88, 1.05], [0.28, 0.32], [0.62, 1.55]]
    spots.forEach(([u, t]) => {
      const gx = x0 + v.w * u
      const gy = y1 + t
      const [gx2, gy2] = ip(gx, gy, 0)
      parts.push({ d: `M${P([gx2 - 2, gy2])}q-1 -5 -3 -7M${P([gx2, gy2])}q0 -6 1 -9M${P([gx2 + 2, gy2])}q2 -4 3 -7`, fill: 'none', stroke: '#9cb884', sw: 1.2, opacity: 0.9 })
    })
    add(x0 + v.w * 0.5, y1 + 0.9, parts)

    const petalParts = []
    const petals = [[0.16, 0.86], [0.36, 1.18], [0.55, 0.7], [0.74, 1.42], [0.9, 0.96], [0.46, 1.68]]
    petals.forEach(([u, t], i) => {
      const gx = x0 + v.w * u
      const gy = y1 + t
      petalParts.push({ d: ellipsePath(...ip(gx, gy, 0.8), 3.2, 1.7), fill: i % 2 ? 'rgba(255,205,220,.9)' : 'rgba(255,232,240,.85)' })
    })
    add(x0 + v.w * 0.5, y1 + 1.1, petalParts)
  }

  /* ---------- 5. 墙角灌木 ---------- */
  add(x0 - 0.1, y1 + 0.06, [
    sh(x0 - 0.08, y1 + 0.08, 12, 4.4, 0.12),
    { d: ellipsePath(...ip(x0 - 0.2, y1 + 0.1, 8), 8, 6), fill: '#a3bb8c' },
    { d: ellipsePath(...ip(x0 + 0.02, y1 + 0.14, 10), 7, 6), fill: '#b5c9a0' },
    { d: ellipsePath(...ip(x0 - 0.06, y1 + 0.05, 14), 5, 4.4), fill: '#c4d6b0' }
  ])

  /* =========================================================
     每栋楼自己的院子
     ========================================================= */
  if (v.key === 'gamehome') {
    // 木栅栏（院子左侧一排尖头木条 + 两道横档）
    {
      const fx = x0 - 0.42
      const yA = y1 + 0.12
      const yB = y1 + 1.78
      const parts = [sh(fx, (yA + yB) / 2, 9, 28, 0.1)]
      for (let i = 0; i <= 6; i++) {
        const yy = yA + ((yB - yA) * i) / 6
        const [bx, by] = ip(fx, yy, 0)
        parts.push({ d: poly([[bx, by], [bx + 4.4, by], [bx + 4.4, by - 20], [bx + 2.2, by - 25], [bx, by - 20]]), fill: i % 2 ? '#d8c0a8' : '#cdb59f' })
      }
      parts.push({ d: `M${P(ip(fx, yA, 7))}L${P(ip(fx, yB, 7))}M${P(ip(fx, yA, 16))}L${P(ip(fx, yB, 16))}`, fill: 'none', stroke: '#b99a84', sw: 2 })
      add(fx, (yA + yB) / 2, parts)
    }
    // 小邮箱
    {
      const mx = dcx + 0.52
      const my = y1 + 0.3
      const [sx, sy] = ip(mx, my, 0)
      add(mx, my, [
        sh(mx, my, 5, 2.4, 0.14),
        { d: `M${P([sx, sy])}V${round1(sy - 21)}`, fill: 'none', stroke: '#8a6a5a', sw: 2 },
        ...boxParts(mx - 0.075, my - 0.06, 0.15, 0.12, 21, 31, { l: '#c46b6b', r: '#d98383', t: '#a95656' }),
        { d: poly([[sx + 4, sy - 23], [sx + 10, sy - 25], [sx + 10, sy - 29], [sx + 4, sy - 27]]), fill: '#e8c26a' }
      ])
    }
    // 门口小花坛
    {
      const bx = x0 + 0.2
      const by = y1 + 0.5
      const parts = [
        ...boxParts(bx, by, 0.62, 0.3, 0, 8, { l: '#c9a48e', r: '#dcbba4', t: '#9a7660' }),
        sq(bx + 0.04, by + 0.04, bx + 0.58, by + 0.26, '#7f9a6f', 8)
      ]
      for (let i = 0; i < 5; i++) {
        const px = bx + 0.08 + i * 0.115
        parts.push({ d: ellipsePath(...ip(px, by + 0.15, 12), 3.4, 2.8), fill: ['#f4a0b8', '#ffd9a0', '#e9b8f0', '#ffc2cf', '#fff2c8'][i] })
      }
      add(bx + 0.3, by, parts)
    }
    // 迷你樱花树苗
    {
      const tx = x0 + 0.3
      const ty = y1 + 1.24
      const [sx, sy] = ip(tx, ty, 0)
      add(tx, ty, [
        sh(tx, ty, 9, 4, 0.14),
        { d: `M${P([sx - 3, sy])}L${P([sx - 1, round1(sy - 26)])}L${P([sx + 3, round1(sy - 26)])}L${P([sx + 2, sy])}Z`, fill: '#7a5a4e' },
        { d: `M${P([sx - 1, sy - 20])}L${P([sx - 11, sy - 30])}M${P([sx, sy - 23])}L${P([sx + 9, sy - 32])}`, fill: 'none', stroke: '#7a5a4e', sw: 1.6 },
        { d: ellipsePath(sx - 2, sy - 34, 11, 9), fill: '#f7bacd' },
        { d: ellipsePath(sx + 7, sy - 30, 8, 6.6), fill: '#f9c8d8' },
        { d: ellipsePath(sx - 8, sy - 38, 6.4, 5.4), fill: '#ffd7e3' }
      ])
    }
    // 户外小桌椅
    {
      const tx = x0 + 1.22
      const ty = y1 + 1.1
      const [sx, sy] = ip(tx, ty, 0)
      add(tx, ty, [
        sh(tx, ty, 14, 6, 0.12),
        { d: ellipsePath(sx, sy - 13, 12, 4.6), fill: '#e6cfb4' },
        { d: ellipsePath(sx, sy - 15, 12, 4.6), fill: '#f8ecdc' },
        { d: `M${P([sx, sy - 13])}V${round1(sy - 2)}`, fill: 'none', stroke: '#8a6a5a', sw: 2 },
        { d: ellipsePath(sx - 18, sy + 2, 5.4, 2.6), fill: '#d8bda4' },
        { d: ellipsePath(sx - 18, sy - 5, 5.4, 2.6), fill: '#e4cdb6' },
        { d: ellipsePath(sx + 17, sy + 5, 5.4, 2.6), fill: '#d8bda4' },
        { d: ellipsePath(sx + 17, sy - 2, 5.4, 2.6), fill: '#e4cdb6' }
      ])
    }
    // 晾衣绳 + 三件小衣服
    {
      const ax = x0 + 0.6
      const bx = x0 + 1.9
      const yy = y1 + 1.66
      const [p1x, p1y] = ip(ax, yy, 0)
      const [p2x, p2y] = ip(bx, yy, 0)
      const parts = [
        { d: `M${P([p1x, p1y])}V${round1(p1y - 36)}M${P([p2x, p2y])}V${round1(p2y - 36)}`, fill: 'none', stroke: '#a98d83', sw: 2 },
        { d: `M${P([p1x, p1y - 36])}Q${P([(p1x + p2x) / 2, (p1y + p2y) / 2 - 27])} ${P([p2x, p2y - 36])}`, fill: 'none', stroke: '#cbb2a6', sw: 1.2 }
      ]
      const cloths = ['#f6c9d5', '#d8e4f0', '#fff3d8']
      for (let i = 0; i < 3; i++) {
        const t = 0.24 + i * 0.26
        const cx = p1x + (p2x - p1x) * t
        const cy = p1y - 36 + (p2y - p1y) * t - 10 * Math.sin(Math.PI * t)
        parts.push({ d: poly([[cx - 6, cy], [cx + 6, cy], [cx + 5.2, cy + 13], [cx - 5.2, cy + 13]]), fill: cloths[i] })
      }
      add((ax + bx) / 2, yy, parts)
    }
  }

  if (v.key === 'home') {
    // 立式招牌（A 字木牌 + 一摞小书）
    {
      const sx0 = dcx - 0.66
      const sy0 = y1 + 0.5
      const [ax, ay] = ip(sx0, sy0, 0)
      add(sx0, sy0, [
        sh(sx0, sy0, 10, 3.6, 0.14),
        { d: poly([[ax - 9, ay], [ax + 9, ay], [ax + 7, ay - 26], [ax - 7, ay - 26]]), fill: '#fdf4ec' },
        { d: poly([[ax - 9, ay], [ax + 9, ay], [ax + 9, ay + 2.4], [ax - 9, ay + 2.4]]), fill: '#c9a48e' },
        { d: poly([[ax - 7, ay - 26], [ax + 7, ay - 26], [ax + 8, ay - 29], [ax - 8, ay - 29]]), fill: '#8f6a5e' },
        { d: poly([[ax - 5, ay - 6], [ax + 5, ay - 6], [ax + 5, ay - 9], [ax - 5, ay - 9]]), fill: '#d4708c' },
        { d: poly([[ax - 5, ay - 10], [ax + 4, ay - 10], [ax + 4, ay - 13], [ax - 5, ay - 13]]), fill: '#7f9fc9' },
        { d: poly([[ax - 4, ay - 18], [ax + 5, ay - 18], [ax + 5, ay - 20], [ax - 4, ay - 20]]), fill: '#b98a7f' }
      ])
    }
    // 落地展示柜（玻璃罩里放书）
    {
      const bx = dcx + 0.44
      const by = y1 + 0.4
      add(bx, by, [
        ...boxParts(bx - 0.3, by - 0.17, 0.6, 0.34, 0, 12, { l: '#e8d3c4', r: '#f6e6d8', t: '#d8bfae' }),
        ...boxParts(bx - 0.27, by - 0.14, 0.54, 0.28, 12, 23, { l: 'rgba(214,238,240,.86)', r: 'rgba(224,244,246,.8)', t: '#eaf6f8' }),
        sq(bx - 0.2, by - 0.05, bx + 0.18, by + 0.04, '#d4708c', 13),
        sq(bx - 0.16, by - 0.03, bx + 0.1, by + 0.06, '#e0a05c', 15),
        sq(bx - 0.22, by + 0.06, bx + 0.16, by + 0.12, '#7f9fc9', 13)
      ])
    }
    // 门口一摞一摞的书
    {
      const stacks = [[dcx - 0.28, y1 + 0.9], [dcx + 0.62, y1 + 1.0]]
      stacks.forEach(([sx0, sy0], k) => {
        const parts = [sh(sx0, sy0, 9, 3.4, 0.13)]
        for (let i = 0; i < 4; i++) {
          parts.push(...boxParts(sx0 - 0.14, sy0 - 0.1, 0.28 - i * 0.02, 0.2, i * 4, i * 4 + 3.6, {
            l: ['#d4708c', '#e0a05c', '#7f9fc9', '#8fb98b'][(i + k) % 4],
            r: ['#c4617d', '#cf8f4c', '#6f8fba', '#7fa97b'][(i + k) % 4],
            t: '#fff6ee'
          }))
        }
        add(sx0, sy0, parts)
      })
    }
    // 门上的花环
    {
      const [wx, wy] = ip(dcx, y1, 0)
      const parts = []
      for (let i = 0; i < 9; i++) {
        const a = ((Math.PI * 2) / 9) * i
        parts.push({ d: ellipsePath(wx + Math.cos(a) * 7, wy - 24 + Math.sin(a) * 7, 2.6, 2.6), fill: i % 2 ? '#8fae83' : '#f2a0b6' })
      }
      parts.push({ d: ellipsePath(wx + 1, wy - 16, 2.2, 2.2), fill: '#d95c78' })
      add(dcx, dcy, parts)
    }
  }

  if (v.key === 'store') {
    // 门口防滑垫
    add(dcx, y1 + 0.36, [sq(dcx - 0.36, y1 + 0.24, dcx + 0.36, y1 + 0.48, '#8d9a92'), sq(dcx - 0.32, y1 + 0.27, dcx + 0.32, y1 + 0.45, '#9daaa1')])
    // 户外冰柜
    {
      const bx = dcx + 0.62
      const by = y1 + 0.42
      add(bx, by, [
        sh(bx, by, 12, 5, 0.14),
        ...boxParts(bx - 0.3, by - 0.18, 0.6, 0.36, 0, 16, { l: '#e4eef0', r: '#f4fbfc', t: '#cfe0e4' }),
        ...boxParts(bx - 0.27, by - 0.15, 0.54, 0.3, 16, 20, { l: 'rgba(198,232,238,.9)', r: 'rgba(210,240,244,.9)', t: '#eaf7f9' }),
        sq(bx - 0.2, by - 0.05, bx - 0.1, by + 0.06, '#e0576f', 17),
        sq(bx - 0.06, by - 0.05, bx + 0.04, by + 0.06, '#6fae9d', 17),
        sq(bx + 0.07, by - 0.05, bx + 0.17, by + 0.06, '#f0c46a', 17)
      ])
    }
    // 户外小推车
    {
      const cx2 = dcx - 0.6
      const cy2 = y1 + 0.66
      const [sx, sy] = ip(cx2, cy2, 0)
      add(cx2, cy2, [
        sh(cx2, cy2, 11, 4.4, 0.14),
        { d: poly([[sx - 11, sy - 12], [sx + 11, sy - 12], [sx + 9, sy - 2], [sx - 9, sy - 2]]), fill: '#f4e2cf' },
        { d: poly([[sx - 11, sy - 12], [sx + 11, sy - 12], [sx + 11, sy - 15], [sx - 11, sy - 15]]), fill: '#d9bfa6' },
        { d: `M${P([sx - 11, sy - 14])}L${P([sx - 18, sy - 24])}`, fill: 'none', stroke: '#a98d83', sw: 1.6 },
        { d: ellipsePath(sx - 6, sy, 3.4, 3.4), fill: '#6f5a5e' },
        { d: ellipsePath(sx + 6, sy, 3.4, 3.4), fill: '#6f5a5e' },
        { d: ellipsePath(sx - 4, sy - 18, 3.4, 2.6), fill: '#f2a0b6' },
        { d: ellipsePath(sx + 4, sy - 19, 3, 2.4), fill: '#ffd9a0' }
      ])
    }
    // 自动门感应器
    {
      const [sx, sy] = ip(dcx, y1, 0)
      add(dcx, dcy, [
        { d: poly([[sx - 12, sy - 33], [sx + 12, sy - 33], [sx + 12, sy - 39], [sx - 12, sy - 39]]), fill: '#8f9a94' },
        { d: poly([[sx - 3, sy - 39], [sx + 3, sy - 39], [sx + 3, sy - 41], [sx - 3, sy - 41]]), fill: '#6f7a76' },
        { d: `M${P([sx - 24, sy - 36])}h8`, fill: 'none', stroke: 'rgba(190, 240, 220, .8)', sw: 1.2 }
      ])
    }
    // 两盆绿植
    add(dcx - 0.5, y1 + 0.44, pot(dcx - 0.5, y1 + 0.44, 1, '#8fae83'))
    add(dcx + 0.2, y1 + 1.1, pot(dcx + 0.2, y1 + 1.1, 0.9, '#a8c98f'))
  }

  if (v.key === 'gym') {
    // 门口防滑垫
    add(dcx, y1 + 0.34, [sq(dcx - 0.34, y1 + 0.22, dcx + 0.34, y1 + 0.46, '#6f6a78'), sq(dcx - 0.3, y1 + 0.25, dcx + 0.3, y1 + 0.43, '#7d7786')])
    // 外墙哑铃标识：一块深紫小挂板，比一整面白墙板收敛得多
    {
      const [sx, sy] = ip(dcx + 0.42, y1, 0)
      add(dcx + 0.42, dcy, [
        { d: poly([[sx - 19, sy - 70], [sx + 19, sy - 70], [sx + 19, sy - 88], [sx - 19, sy - 88]]), fill: '#5b4a68' },
        { d: poly([[sx - 19, sy - 70], [sx + 19, sy - 70], [sx + 19, sy - 72.4], [sx - 19, sy - 72.4]]), fill: '#b6a0c0' },
        // 哑铃：两片配重 + 横杆
        { d: poly([[sx - 13, sy - 76], [sx - 8, sy - 76], [sx - 8, sy - 83], [sx - 13, sy - 83]]), fill: '#fff3e2' },
        { d: poly([[sx + 8, sy - 76], [sx + 13, sy - 76], [sx + 13, sy - 83], [sx + 8, sy - 83]]), fill: '#fff3e2' },
        { d: poly([[sx - 8, sy - 78.4], [sx + 8, sy - 78.4], [sx + 8, sy - 80.6], [sx - 8, sy - 80.6]]), fill: '#fff3e2' }
      ])
    }
    // 户外训练架（引体向上 + 吊环）
    {
      const bx = dcx + 0.66
      const by = y1 + 1.05
      const [ax, ay] = ip(bx - 0.36, by, 0)
      const [cx2, cy2] = ip(bx + 0.36, by, 0)
      add(bx, by, [
        sh(bx, by, 18, 7, 0.12),
        { d: `M${P([ax, ay])}V${round1(ay - 46)}M${P([cx2, cy2])}V${round1(cy2 - 46)}`, fill: 'none', stroke: '#7c6379', sw: 3.4 },
        { d: `M${P([ax, ay - 44])}L${P([cx2, cy2 - 44])}`, fill: 'none', stroke: '#8f7a94', sw: 3 },
        { d: `M${P([ax + 8, ay - 44])}v11M${P([cx2 - 8, cy2 - 44])}v11`, fill: 'none', stroke: '#a9929a', sw: 1.6 },
        { d: ellipsePath(ax + 8, ay - 31, 3.6, 3.6), fill: 'none', stroke: '#a9929a', sw: 1.8 },
        { d: ellipsePath(cx2 - 8, cy2 - 31, 3.6, 3.6), fill: 'none', stroke: '#a9929a', sw: 1.8 }
      ])
    }
    add(dcx - 0.56, y1 + 0.5, pot(dcx - 0.56, y1 + 0.5, 1, '#9cb88d'))
  }

  if (v.key === 'school') {
    // 校门拱门
    {
      const ay0 = y1 + 1.0
      const pxs = [dcx - 0.52, dcx + 0.52]
      const parts = []
      pxs.forEach((px) => {
        parts.push(sh(px, ay0, 8, 3.4, 0.14))
        parts.push(...boxParts(px - 0.09, ay0 - 0.09, 0.18, 0.18, 0, 46, { l: '#d9c8bd', r: '#ecdbd0', t: '#f6e9df' }))
        parts.push(...boxParts(px - 0.12, ay0 - 0.12, 0.24, 0.24, 46, 51, { l: '#c4b0a6', r: '#d8c4ba', t: '#e8d6cc' }))
      })
      const [l1, l2] = ip(dcx - 0.52, ay0, 49)
      const [r1, r2] = ip(dcx + 0.52, ay0, 49)
      const mx = (l1 + r1) / 2
      const myy = Math.min(l2, r2)
      parts.push({ d: `M${P([l1, l2 - 4])}Q${P([mx, myy - 22])} ${P([r1, r2 - 4])}`, fill: 'none', stroke: '#cbb4a8', sw: 5.4 })
      parts.push({ d: `M${P([l1, l2 - 4])}Q${P([mx, myy - 22])} ${P([r1, r2 - 4])}`, fill: 'none', stroke: '#e8d6cb', sw: 2.6 })
      parts.push({ d: poly([[mx - 17, myy - 6], [mx + 17, myy - 6], [mx + 17, myy - 17], [mx - 17, myy - 17]]), fill: '#8f6f8c' })
      parts.push({ d: poly([[mx - 12, myy - 10], [mx + 12, myy - 10], [mx + 12, myy - 12], [mx - 12, myy - 12]]), fill: '#e3cfe0' })
      add(dcx, ay0, parts)
    }
    // 石质校碑
    {
      const bx = dcx + 0.92
      const by = y1 + 0.52
      add(bx, by, [
        sh(bx, by, 12, 5, 0.14),
        ...boxParts(bx - 0.3, by - 0.17, 0.6, 0.34, 0, 9, { l: '#cfc6bd', r: '#ded5cc', t: '#eee6de' }),
        ...boxParts(bx - 0.22, by - 0.11, 0.44, 0.22, 9, 36, { l: '#d8cfc6', r: '#e9e0d7', t: '#f4ece4' }),
        sq(bx - 0.1, by - 0.06, bx + 0.14, by + 0.02, 'rgba(150,130,120,.45)', 35),
        sq(bx - 0.08, by - 0.05, bx + 0.04, by + 0.01, 'rgba(255,255,255,.5)', 36)
      ])
    }
    // 两侧成排的小圆樱花树
    {
      const trees = [x0 + 0.42, x0 + 0.95, x1 - 0.95, x1 - 0.42]
      trees.forEach((tx) => {
        const ty = y1 + 1.05
        const [sx, sy] = ip(tx, ty, 0)
        add(tx, ty, [
          sh(tx, ty, 8, 3.6, 0.13),
          { d: `M${P([sx - 2.6, sy])}L${P([sx - 1, round1(sy - 22)])}L${P([sx + 2.6, round1(sy - 22)])}L${P([sx + 2, sy])}Z`, fill: '#7a5a4e' },
          { d: ellipsePath(sx, sy - 30, 10, 8.4), fill: '#f7bacd' },
          { d: ellipsePath(sx - 6, sy - 34, 6.4, 5.4), fill: '#ffd7e3' },
          { d: ellipsePath(sx + 5, sy - 32, 5.6, 4.6), fill: '#f9c8d8' }
        ])
      })
    }
    // 花坛 + 升旗台
    {
      const bx = x0 + 0.25
      const by = y1 + 0.42
      const parts = [
        ...boxParts(bx, by, 0.9, 0.28, 0, 8, { l: '#c9a48e', r: '#dcbba4', t: '#9a7660' }),
        sq(bx + 0.04, by + 0.04, bx + 0.86, by + 0.24, '#7f9a6f', 8)
      ]
      for (let i = 0; i < 6; i++) {
        parts.push({ d: ellipsePath(...ip(bx + 0.1 + i * 0.13, by + 0.14, 12), 3.2, 2.6), fill: ['#f4a0b8', '#ffd9a0', '#e9b8f0', '#ffc2cf', '#fff2c8', '#f6b3c6'][i] })
      }
      add(bx + 0.45, by, parts)
    }
    {
      const fx = dcx - 0.95
      const fy = y1 + 1.62
      const [sx, sy] = ip(fx, fy, 0)
      add(fx, fy, [
        ...boxParts(fx - 0.28, fy - 0.28, 0.56, 0.56, 0, 7, { l: '#d6c9bc', r: '#e9ddd0', t: '#f4e9dc' }),
        { d: `M${P([sx, sy - 7])}V${round1(sy - 62)}`, fill: 'none', stroke: '#a9929a', sw: 2.2 },
        { d: poly([[sx + 1, sy - 62], [sx + 20, sy - 57], [sx + 20, sy - 47], [sx + 1, sy - 52]]), fill: '#ef98ac' }
      ])
    }
  }

  if (v.key === 'cafe') {
    // 门口小黑板 + 两盆绿植 + 门口花箱
    {
      const sx0 = dcx - 0.58
      const sy0 = y1 + 0.5
      const [ax, ay] = ip(sx0, sy0, 0)
      add(sx0, sy0, [
        sh(sx0, sy0, 9, 3.4, 0.14),
        { d: poly([[ax - 9, ay], [ax + 9, ay], [ax + 7, ay - 24], [ax - 7, ay - 24]]), fill: '#5a4a44' },
        { d: poly([[ax - 7.4, ay - 1.6], [ax + 7.4, ay - 1.6], [ax + 6, ay - 22], [ax - 6, ay - 22]]), fill: '#3f4f42' },
        { d: `M${P([ax - 4, ay - 17])}h6M${P([ax - 4, ay - 13])}h4M${P([ax - 4, ay - 9])}h5`, fill: 'none', stroke: 'rgba(255,246,232,.72)', sw: 1 },
        { d: poly([[ax - 7, ay - 24], [ax + 7, ay - 24], [ax + 7, ay - 26], [ax - 7, ay - 26]]), fill: '#7a5a4e' }
      ])
    }
    add(dcx + 0.58, y1 + 0.44, pot(dcx + 0.58, y1 + 0.44, 1, '#7f9f74'))
    add(dcx - 0.3, y1 + 1.26, pot(dcx - 0.3, y1 + 1.26, 0.9, '#f4a0b8'))
    // 窗下的花箱
    add(x0 + 1.5, y1 + 0.24, [
      ...boxParts(x0 + 1.15, y1 + 0.1, 0.7, 0.22, 0, 9, { l: '#c9a48e', r: '#dcbba4', t: '#9a7660' }),
      ...Array.from({ length: 5 }, (_, i) => ({ d: ellipsePath(...ip(x0 + 1.24 + i * 0.14, y1 + 0.21, 13), 3.2, 2.6), fill: ['#f4a0b8', '#ffd9a0', '#e9b8f0', '#ffc2cf', '#fff2c8'][i] }))
    ])
  }

  if (v.key === 'sweet') {
    // 甜品推车 + 门口花箱 + 气球
    {
      const cx2 = dcx - 0.6
      const cy2 = y1 + 0.62
      const [sx, sy] = ip(cx2, cy2, 0)
      add(cx2, cy2, [
        sh(cx2, cy2, 11, 4.4, 0.14),
        { d: poly([[sx - 11, sy - 14], [sx + 11, sy - 14], [sx + 9, sy - 2], [sx - 9, sy - 2]]), fill: '#fff2f4' },
        { d: poly([[sx - 11, sy - 14], [sx + 11, sy - 14], [sx + 11, sy - 17], [sx - 11, sy - 17]]), fill: '#f3b3c4' },
        { d: `M${P([sx - 11, sy - 16])}L${P([sx - 18, sy - 26])}`, fill: 'none', stroke: '#a98d83', sw: 1.6 },
        { d: ellipsePath(sx - 6, sy, 3.2, 3.2), fill: '#7a5a62' },
        { d: ellipsePath(sx + 6, sy, 3.2, 3.2), fill: '#7a5a62' },
        { d: ellipsePath(sx - 3, sy - 20, 3.2, 2.8), fill: '#f6c3d2' },
        { d: ellipsePath(sx + 4, sy - 21, 2.8, 2.4), fill: '#ffe0b8' }
      ])
    }
    add(dcx + 0.56, y1 + 0.44, pot(dcx + 0.56, y1 + 0.44, 1, '#e88fa6'))
    add(x0 + 0.3, y1 + 1.2, pot(x0 + 0.3, y1 + 1.2, 0.9, '#f6c3d2'))
  }

  if (v.key === 'flower') {
    // 门口两层花架（比花桶更有花店的样子）
    {
      const bx = x1 + 0.62
      const by = dcy + 0.5
      const [sx, sy] = ip(bx, by, 0)
      add(bx, by, [
        sh(bx, by, 11, 4.6, 0.14),
        { d: `M${P([sx - 10, sy])}V${round1(sy - 26)}M${P([sx + 10, sy - 3])}V${round1(sy - 29)}`, fill: 'none', stroke: '#a98d83', sw: 2 },
        { d: poly([[sx - 11, sy - 12], [sx + 11, sy - 15], [sx + 11, sy - 17], [sx - 11, sy - 14]]), fill: '#c9a48e' },
        { d: poly([[sx - 11, sy - 24], [sx + 11, sy - 27], [sx + 11, sy - 29], [sx - 11, sy - 26]]), fill: '#c9a48e' },
        { d: ellipsePath(sx - 6, sy - 20, 4, 3.6), fill: '#f4a0b8' },
        { d: ellipsePath(sx + 2, sy - 21, 4, 3.6), fill: '#ffd9a0' },
        { d: ellipsePath(sx - 4, sy - 32, 4.2, 3.8), fill: '#d9b8ea' },
        { d: ellipsePath(sx + 5, sy - 33, 3.8, 3.4), fill: '#ffc2cf' }
      ])
    }
    add(x1 + 0.34, dcy - 0.62, pot(x1 + 0.34, dcy - 0.62, 1, '#9cb88d'))
    // 小木牌
    {
      const bx = x1 + 0.32
      const by = dcy + 1.02
      const [sx, sy] = ip(bx, by, 0)
      add(bx, by, [
        { d: `M${P([sx, sy])}V${round1(sy - 16)}`, fill: 'none', stroke: '#a98d83', sw: 2 },
        { d: poly([[sx - 10, sy - 16], [sx + 10, sy - 18], [sx + 10, sy - 25], [sx - 10, sy - 23]]), fill: '#f6ecdc' },
        { d: `M${P([sx - 6, sy - 20])}h9`, fill: 'none', stroke: '#b98a7f', sw: 1.4 }
      ])
    }
  }

  if (v.key === 'station') {
    // 月台上的花箱（平台高 8）
    const py = y1 + 1.4
    ;[x0 + 0.55, x0 + v.w - 0.55].forEach((px) => {
      add(px, py, [
        ...boxParts(px - 0.24, py - 0.13, 0.48, 0.26, 8, 16, { l: '#c9a48e', r: '#dcbba4', t: '#9a7660' }),
        ...Array.from({ length: 3 }, (_, i) => ({ d: ellipsePath(...ip(px - 0.15 + i * 0.15, py, 19), 3.4, 2.8), fill: ['#f4a0b8', '#ffd9a0', '#ffc2cf'][i] }))
      ])
    })
  }

  // 远的先画、近的压上
  groups.sort((a, b) => a.k - b.k)
  const out = []
  for (const g of groups) out.push(...g.parts)
  return out
}

const venues = BUILDINGS.map(buildVenue)

// 公园是「开放场地」：没有房子，给一块透明热区就能点
const parkVenue = {
  type: 'venue',
  id: 'v-park',
  key: 'park',
  label: '公园',
  en: 'PARK',
  depth: parkSpec.x + parkSpec.y + 0.1,
  shadow: null,
  halo: park.patch,
  faces: { left: 'M0 0Z', right: 'M0 0Z' },
  wallL: 'none',
  wallR: 'none',
  ao: [],
  deco: [],
  roofParts: [],
  labels: [],
  labelPos: ip(3.1, 10.7, 62)
}
venues.push(parkVenue)

/* ---------- 树 / 灯 / 长椅 / 灌木 / 石头 ---------- */
function buildTree (t) {
  const [bx, by] = ip(t.x, t.y)
  const s = t.s || 1
  const th = 56 * s
  const top = by - th
  const blobs = [
    { dx: 0, dy: 0, rx: 31, ry: 24, fill: 'url(#canopy)', opacity: 0.92 },
    { dx: -25, dy: 4, rx: 24, ry: 19, fill: 'url(#canopy)', opacity: 0.88 },
    { dx: 24, dy: 2, rx: 23, ry: 18, fill: 'url(#canopy)', opacity: 0.86 },
    { dx: -7, dy: -20, rx: 29, ry: 23, fill: 'url(#canopyLit)', opacity: 0.9 },
    { dx: 12, dy: -34, rx: 21, ry: 17, fill: 'url(#canopyLit)', opacity: 0.86 },
    { dx: -18, dy: -30, rx: 17, ry: 14, fill: 'url(#canopyLit)', opacity: 0.7 }
  ].map((b) => ({
    cx: round1(bx + b.dx * s),
    cy: round1(top + b.dy * s + 8 * s),
    rx: round1(b.rx * s),
    ry: round1(b.ry * s),
    fill: b.fill,
    opacity: b.opacity
  }))
  const dots = []
  for (let i = 0; i < 9; i++) {
    const a = i * 2.1
    dots.push([
      round1(bx + Math.cos(a) * 22 * s * (0.4 + (i % 3) * 0.3)),
      round1(top + Math.sin(a * 1.3) * 14 * s - 4 * s),
      round1(1.6 * s)
    ])
  }
  return {
    type: 'tree',
    id: `t-${t.x}-${t.y}`,
    depth: t.x + t.y,
    // 树冠重心离地约 th + 8，投影沿同一个光照向量铺出去：
    // 大树影子长、小树影子短，和建筑是一套规则
    shadow: discShadow(t.x, t.y, 31 * s, 12.5 * s, th + 8 * s),
    bx, by, s,
    trunk: `M${P([bx - 3.6 * s, by])}Q${P([bx - 2.2 * s, by - th * 0.6])} ${P([bx - 1 * s, top])}` +
      `L${P([bx + 1 * s, top])}Q${P([bx + 2.6 * s, by - th * 0.55])} ${P([bx + 3.6 * s, by])}Z`,
    branch: `M${P([bx, by - th * 0.72])}q${-12 * s} ${-6 * s} ${-16 * s} ${-14 * s}` +
      `M${P([bx + 0.5 * s, by - th * 0.62])}q${12 * s} ${-5 * s} ${15 * s} ${-12 * s}`,
    blobs,
    dots
  }
}

const TREES = [
  // ---- 大树 rx 34~40：只放岛缘和广场 ----
  { x: 1.4, y: 6.8, s: 1.26 },   // 岛西缘，住宅背后
  { x: 9.4, y: 2.2, s: 1.18 },   // 广场后方
  { x: 19.4, y: 13.4, s: 1.22 }, // 岛东南缘
  { x: 2.0, y: 16.4, s: 1.12 },  // 岛西南缘，溪流边
  { x: 20.5, y: 9.7, s: 1.0 },   // 主街东端收口：走到这棵树就到头了

  // ---- 中树 rx 20~26：撑起街区之间的空隙 ----
  { x: 4.8, y: 2.4, s: 0.78 },
  { x: 8.2, y: 1.2, s: 0.72 },
  { x: 14.3, y: 1.5, s: 0.8 },
  { x: 14.0, y: 3.4, s: 0.74 },
  { x: 21.2, y: 6.6, s: 0.8 },
  { x: 18.6, y: 12.0, s: 0.76 },
  { x: 13.0, y: 12.2, s: 0.72 },
  { x: 4.2, y: 18.4, s: 0.78 },
  { x: 19.9, y: 16.2, s: 0.82 },
  { x: 21.0, y: 10.0, s: 0.7 },
  { x: 12.4, y: 14.8, s: 0.66 },  // 中央大街东侧，留空但不荒
  { x: 13.2, y: 19.4, s: 0.52 },

  // ---- 小树 rx 12~16：填边角 ----
  { x: 3.2, y: 1.4, s: 0.46 },
  { x: 6.4, y: 1.0, s: 0.5 },
  { x: 9.8, y: 1.4, s: 0.44 },
  { x: 12.8, y: 1.6, s: 0.48 },
  { x: 19.8, y: 1.8, s: 0.42 },
  { x: 21.4, y: 4.4, s: 0.5 },
  { x: 0.8, y: 9.4, s: 0.46 },
  { x: 1.6, y: 12.6, s: 0.5 },
  { x: 11.4, y: 13.4, s: 0.44 },
  { x: 15.8, y: 13.4, s: 0.48 },
  { x: 5.4, y: 15.2, s: 0.42 },
  { x: 8.2, y: 18.6, s: 0.48 },
  { x: 20.0, y: 15.0, s: 0.44 },

  // ---- 镇外的野树：地面铺到画框外之后，取景框的下缘不能是一片空草地 ----
  { x: 22.4, y: 20.4, s: 0.72 },
  { x: 25.0, y: 16.8, s: 0.6 },
  { x: 24.2, y: 23.2, s: 0.8 },
  { x: 17.6, y: 25.6, s: 0.68 },
  { x: 12.6, y: 27.4, s: 0.58 },
  { x: 20.4, y: 26.2, s: 0.54 },
  { x: 5.4, y: 22.6, s: 0.66 },
  { x: 2.2, y: 19.2, s: 0.6 },
  { x: 22.6, y: 6.2, s: 0.62 },
  { x: 24.6, y: 10.6, s: 0.5 },

  // ---- 北边防风林：店后那一整条带子原本是空的，一排树就能封住天际线 ----
  { x: 9.0, y: -2.4, s: 0.62 },
  { x: 11.6, y: -4.0, s: 0.7 },
  { x: 14.6, y: -4.2, s: 0.66 },
  { x: 17.2, y: -2.6, s: 0.6 },
  { x: 15.9, y: -4.8, s: 0.5 },
  { x: 12.8, y: -6.0, s: 0.44 },

  // ---- 南边铁轨以远：跟草垛、稻草人搭在一起 ----
  { x: 6.4, y: 25.0, s: 0.6 },
  { x: 16.0, y: 28.4, s: 0.5 },
  { x: 9.6, y: 28.8, s: 0.46 },

  // ---- 东边尽头再补两棵，别让田直接撞上画框 ----
  { x: 26.6, y: 6.6, s: 0.5 },
  { x: 28.2, y: 10.2, s: 0.46 },

  // ---- 画框四个边中点对应的那四块「角地」：西边、东边各补几棵，
  //      这几个位置在别的分页里会被推近，所以只放树，不放需要看清的物件 ----
  { x: -3.8, y: 9.6, s: 0.66 },
  { x: -2.4, y: 13.4, s: 0.58 },
  { x: -4.6, y: 12.2, s: 0.5 },
  { x: 31.2, y: 11.0, s: 0.5 },
  { x: 30.2, y: 15.4, s: 0.44 },
  { x: 12.4, y: 30.2, s: 0.5 },
  { x: 13.8, y: -6.0, s: 0.44 },
  { x: 19.0, y: 25.6, s: 0.46 }
]

const LAMPS = [
  // 广场两盏 + 主街三处（插在店铺之间的缝里）+ 站前大道两盏 + 住宅巷两盏
  { x: 6.3, y: 6.3 },
  { x: 10.7, y: 10.7 },
  { x: 14.65, y: 7.0 },
  { x: 13.95, y: 8.8 },
  { x: 16.75, y: 8.8 },
  { x: 9.6, y: 13.0 },
  { x: 10.15, y: 15.2 },
  { x: 6.2, y: 9.4 },
  { x: 3.6, y: 9.5 },
  { x: 20.4, y: 9.6 },   // 主街东端收口
  { x: 17.9, y: 15.3 },  // 集市
  { x: 21.2, y: 12.6 }   // 东侧小径拐弯

].map((l, i) => {
  const [bx, by] = ip(l.x, l.y)
  return {
    type: 'lamp',
    id: `lamp${i}`,
    depth: l.x + l.y,
    bx, by,
    shadow: discShadow(l.x, l.y, 13, 5, 34),
    pole: `M${P([bx, by])}V${round1(by - 44)}`,
    head: `M${P([bx - 6, by - 46])}h12l-2-9h-8Z`,
    cap: `M${P([bx - 8, by - 56])}h16`
  }
})

const BENCHES = [
  { x: 12.4, y: 12.0 },
  { x: 15.4, y: 12.1 },
  { x: 9.9, y: 14.4 },
  { x: 9.4, y: 17.8 },
  { x: 5.2, y: 11.0 },
  { x: 4.6, y: 9.5 },
  { x: 13.0, y: 17.3 },  // 站前小广场
  { x: 19.9, y: 11.2 }   // 东侧草地

].map((b, i) => {
  const [bx, by] = ip(b.x, b.y)
  return {
    type: 'bench',
    id: `bench${i}`,
    depth: b.x + b.y,
    bx, by,
    shadow: discShadow(b.x, b.y, 18, 7, 20),
    seat: poly([ip(b.x - SZ(0.34), b.y - SZ(0.12), 8), ip(b.x + SZ(0.34), b.y - SZ(0.12), 8), ip(b.x + SZ(0.34), b.y + SZ(0.12), 8), ip(b.x - SZ(0.34), b.y + SZ(0.12), 8)]),
    back: poly([ip(b.x - SZ(0.34), b.y + SZ(0.12), 8), ip(b.x + SZ(0.34), b.y + SZ(0.12), 8), ip(b.x + SZ(0.34), b.y + SZ(0.12), 18), ip(b.x - SZ(0.34), b.y + SZ(0.12), 18)]),
    legs: `M${P([bx - 14, round1(by - 4)])}V${round1(by + 4)}M${P([bx + 10, round1(by - 8)])}V${round1(by)}`
  }
})

const BUSHES = [
  // 墙根、街角、路缘：贴着有东西的地方，不撒在草地中央
  { x: 1.8, y: 7.8 }, { x: 2.4, y: 5.0 }, { x: 6.4, y: 5.2 }, { x: 9.4, y: 5.0 },
  { x: 10.3, y: 5.3 }, { x: 12.7, y: 5.0 }, { x: 18.6, y: 5.2 }, { x: 21.4, y: 7.6 }, { x: 21.8, y: 10.2 },
  { x: 17.8, y: 11.4 }, { x: 14.0, y: 11.5 }, { x: 10.6, y: 11.2 }, { x: 9.9, y: 12.6 },
  { x: 9.9, y: 15.9 }, { x: 12.4, y: 16.6 }, { x: 16.4, y: 14.8 }, { x: 19.6, y: 13.6 },
  { x: 2.6, y: 13.4 }, { x: 1.4, y: 10.6 }, { x: 3.0, y: 16.6 }, { x: 8.8, y: 19.8 },
  { x: 13.6, y: 13.6 }, { x: 16.2, y: 9.9 }

].map((b, i) => {
  const [bx, by] = ip(b.x, b.y)
  return {
    type: 'bush',
    id: `bush${i}`,
    depth: b.x + b.y,
    bx, by,
    shadow: discShadow(b.x, b.y, 15, 6, 16)
  }
})

const ROCKS = [
  { x: 1.6, y: 2.2 }, { x: 16.1, y: 4.2 }, { x: 7.4, y: 15.9 },
  { x: 3.0, y: 16.5 }, { x: 13.4, y: 15.3 }, { x: 0.7, y: 13.1 }
].map((r, i) => {
  const [bx, by] = ip(r.x, r.y)
  return {
    type: 'rock',
    id: `rock${i}`,
    depth: r.x + r.y,
    body: `M${P([bx - 11, by])}L${P([bx - 6, by - 9])}L${P([bx + 4, by - 10])}L${P([bx + 11, by - 2])}L${P([bx + 6, by + 3])}Z`,
    lit: `M${P([bx - 6, by - 9])}L${P([bx + 4, by - 10])}L${P([bx + 2, by - 4])}L${P([bx - 5, by - 3])}Z`
  }
})

// 草簇要等 TREES / ROCKS / BUILDINGS 都在了才能算（锚点从它们身上取）
const tufts = buildTuftClusters()
ground.tufts = tufts

// 喷泉：广场中心的地标（广场按 SPREAD 放大了，池子也按同一比例放大）
const fountain = (() => {
  const [bx, by] = ip(PCX, PCY)
  const K = SPREAD
  return {
    type: 'fountain',
    id: 'fountain',
    depth: PCX + PCY,
    bx, by,
    shadow: discShadow(PCX, PCY, 40 * K, 19 * K, 34),
    basinOuter: `M${P([bx - 44 * K, by])}a${44 * K} ${22 * K} 0 1 0 ${88 * K} 0a${44 * K} ${22 * K} 0 1 0 ${-88 * K} 0Z`,
    water: `M${P([bx - 33 * K, by])}a${33 * K} ${16.5 * K} 0 1 0 ${66 * K} 0a${33 * K} ${16.5 * K} 0 1 0 ${-66 * K} 0Z`,
    basinInner: `M${P([bx - 37 * K, by])}a${37 * K} ${18.5 * K} 0 1 0 ${74 * K} 0a${37 * K} ${18.5 * K} 0 1 0 ${-74 * K} 0Z`,
    column: poly([ip(PCX - 0.23, PCY - 0.23, 0), ip(PCX + 0.23, PCY - 0.23, 0), ip(PCX + 0.23, PCY - 0.23, 36), ip(PCX - 0.23, PCY - 0.23, 36)]),
    columnShade: poly([ip(PCX + 0.23, PCY - 0.23, 0), ip(PCX + 0.23, PCY + 0.23, 0), ip(PCX + 0.23, PCY + 0.23, 36), ip(PCX + 0.23, PCY - 0.23, 36)]),
    jetLeft: `M${P([bx - 4, by - 42])}q${-14} ${-10} ${-18} ${4}`,
    jetRight: `M${P([bx + 4, by - 42])}q${14} ${-10} ${18} ${4}`
  }
})()

/* ---------- 车站：铁轨 + 停靠的小电车 ---------- */
const track = (() => {
  const ty = 22.05
  const gx0 = 7.6
  const gx1 = 23.2
  const parts = []
  // 道床
  parts.push({
    d: poly([ip(gx0, ty - 0.4, 3), ip(gx1, ty - 0.4, 3), ip(gx1, ty + 0.4, 3), ip(gx0, ty + 0.4, 3)]),
    fill: '#c6b6a5'
  })
  // 枕木
  for (let x = gx0 + 0.14; x < gx1 - 0.1; x += 0.38) {
    parts.push({
      d: poly([ip(x, ty - 0.32, 4), ip(x + 0.11, ty - 0.32, 4), ip(x + 0.11, ty + 0.32, 4), ip(x, ty + 0.32, 4)]),
      fill: '#a2856f'
    })
  }
  // 两条钢轨
  parts.push({ d: `M${P(ip(gx0, ty - 0.17, 6))}L${P(ip(gx1, ty - 0.17, 6))}`, fill: 'none', stroke: '#6b606e', sw: 2.2 })
  parts.push({ d: `M${P(ip(gx0, ty + 0.17, 6))}L${P(ip(gx1, ty + 0.17, 6))}`, fill: 'none', stroke: '#6b606e', sw: 2.2 })
  return { type: 'track', id: 'track', depth: 6, parts }
})()

const train = (() => {
  const ty = 22.05
  const y0 = ty - 0.26
  const d = 0.52
  const parts = []
  // 车体：车头 + 一节车厢
  const cars = [[12.15, 2.05, true], [14.35, 2.05, false]]
  for (const [cx, cw, isHead] of cars) {
    parts.push(...boxParts(cx, y0, cw, d, 7, 36, { l: '#fdf3f4', r: '#e6d3da', t: '#fffafb' }))
    // 车窗带
    parts.push({
      d: poly([ip(cx + 0.14, y0 + d, 21), ip(cx + cw - 0.14, y0 + d, 21), ip(cx + cw - 0.14, y0 + d, 30), ip(cx + 0.14, y0 + d, 30)]),
      fill: '#c6e6ef'
    })
    for (let i = 1; i < 5; i++) {
      const x = cx + 0.14 + ((cw - 0.28) / 5) * i
      parts.push({
        d: poly([ip(x - 0.025, y0 + d, 21), ip(x + 0.025, y0 + d, 21), ip(x + 0.025, y0 + d, 30), ip(x - 0.025, y0 + d, 30)]),
        fill: '#8fb6c6'
      })
    }
    // 车顶 + 腰带（樱色）
    parts.push({ d: poly([ip(cx, y0 + d, 36), ip(cx + cw, y0 + d, 36), ip(cx + cw, y0 + d, 38.5), ip(cx, y0 + d, 38.5)]), fill: '#c4aab6' })
    parts.push({ d: poly([ip(cx, y0 + d, 15), ip(cx + cw, y0 + d, 15), ip(cx + cw, y0 + d, 18), ip(cx, y0 + d, 18)]), fill: '#e07d92' })
    // 车底转向架
    parts.push({ d: poly([ip(cx + 0.2, y0 + d, 3.5), ip(cx + 0.62, y0 + d, 3.5), ip(cx + 0.62, y0 + d, 7), ip(cx + 0.2, y0 + d, 7)]), fill: '#5c5060' })
    parts.push({ d: poly([ip(cx + cw - 0.62, y0 + d, 3.5), ip(cx + cw - 0.2, y0 + d, 3.5), ip(cx + cw - 0.2, y0 + d, 7), ip(cx + cw - 0.62, y0 + d, 7)]), fill: '#5c5060' })
    if (isHead) {
      // 车头：斜切的鼻子 + 头灯 + 前窗
      parts.push({
        d: poly([ip(cx + cw, y0 + d, 7), ip(cx + cw + 0.22, y0 + d, 15), ip(cx + cw + 0.22, y0 + d, 33), ip(cx + cw, y0 + d, 36)]),
        fill: '#f6e7ea'
      })
      parts.push({
        d: poly([ip(cx + cw + 0.04, y0 + d, 22), ip(cx + cw + 0.2, y0 + d, 26), ip(cx + cw + 0.2, y0 + d, 32), ip(cx + cw + 0.04, y0 + d, 33)]),
        fill: '#bfe0ea'
      })
      const [hx, hy] = ip(cx + cw + 0.16, y0 + d, 16)
      parts.push({ d: ellipsePath(hx, hy, 3, 3), fill: '#fff2c4' })
    }
  }
  return { type: 'train', id: 'train', depth: 16.4 + ty, parts }
})()

// 站在广场上的小人：给地图一个「这是我」的锚点
const walker = (() => {
  const [bx, by] = ip(9.92, 9.66)
  return {
    type: 'walker',
    id: 'walker',
    depth: 9.92 + 9.66,
    bx, by,
    body: `M${P([bx - 5.5, by - 22])}Q${P([bx - 6.5, by - 4])} ${P([bx - 4, by])}L${P([bx + 4, by])}Q${P([bx + 6.5, by - 4])} ${P([bx + 5.5, by - 22])}Z`,
    hair: `M${P([bx - 7.6, by - 32])}a7.6 7.6 0 0 1 15.2 0q${-7.6} ${-4} ${-15.2} 0Z`
  }
})()

/** 通用的落地小箱子：自动出两个侧面 + 顶面 */
function boxParts (x0, y0, w, d, z0, z1, colors) {
  const x1 = x0 + w
  const y1 = y0 + d
  return [
    { d: poly([ip(x0, y1, z0), ip(x1, y1, z0), ip(x1, y1, z1), ip(x0, y1, z1)]), fill: colors.l },
    { d: poly([ip(x1, y0, z0), ip(x1, y1, z0), ip(x1, y1, z1), ip(x1, y0, z1)]), fill: colors.r },
    { d: poly([ip(x0, y0, z1), ip(x1, y0, z1), ip(x1, y1, z1), ip(x0, y1, z1)]), fill: colors.t }
  ]
}

// 广场边的自动贩卖机：夜里自己会亮的那种
const vending = (() => {
  const x0 = 7.16
  const y0 = 10.18
  const w = 0.44
  const d = 0.3
  return {
    type: 'box',
    id: 'vending',
    depth: x0 + y0 + w + d,
    parts: boxParts(x0, y0, w, d, 0, 26, { l: '#e05a72', r: '#b8415c', t: '#f08498' }),
    glow: poly([ip(x0 + 0.04, y0 + d, 12), ip(x0 + w - 0.04, y0 + d, 12), ip(x0 + w - 0.04, y0 + d, 23), ip(x0 + 0.04, y0 + d, 23)]),
    cap: poly([ip(x0 - 0.03, y0 - 0.03, 26), ip(x0 + w + 0.03, y0 - 0.03, 26), ip(x0 + w + 0.03, y0 + d + 0.03, 26), ip(x0 - 0.03, y0 + d + 0.03, 26)])
  }
})()

// 凉亭：四根柱子 + 攒尖顶，摆在右后方那块空地上
const gazebo = (() => {
  // 跟着公园走：水池在西侧，亭子在东侧，中间留一条走道
  const x0 = 3.35
  const y0 = 10.55
  const w = 1.3
  const d = 1.3
  const x1 = x0 + w
  const y1 = y0 + d
  const baseH = 6
  const postH = 46
  const apex = ip((x0 + x1) / 2, (y0 + y1) / 2, postH + 30)
  const posts = [[x0 + 0.16, y0 + 0.16], [x1 - 0.16, y0 + 0.16], [x1 - 0.16, y1 - 0.16], [x0 + 0.16, y1 - 0.16]]
  const parts = [
    ...boxParts(x0, y0, w, d, 0, baseH, { l: '#d3bbae', r: '#c0a69b', t: '#e2cec2' }),
    ...posts.map(([px, py]) => boxParts(px - 0.06, py - 0.06, 0.12, 0.12, baseH, postH, { l: '#9c7683', r: '#7b5966', t: '#ad8a97' })).flat(),
    { d: poly([ip(x1 + 0.2, y0 - 0.2, postH), ip(x1 + 0.2, y1 + 0.2, postH), apex]), fill: '#6d4a64' },
    { d: poly([ip(x0 - 0.2, y1 + 0.2, postH), ip(x1 + 0.2, y1 + 0.2, postH), apex]), fill: '#8d6484' },
    { d: `M${P(apex)}l-2.6 -6 5.2 0Z`, fill: '#c9a3b8' } // 顶上那颗珠子
  ]
  return {
    type: 'gazebo',
    id: 'gazebo',
    depth: x1 + y1,
    parts,
    shadow: shadowOf(x0 - 0.1, y0 - 0.1, x1 + 0.1, y1 + 0.1, postH + 26)
  }
})()

/* =========================================================
   樱花钟楼：广场中心偏后的地标
   —— 三段收分（2.0 -> 1.62 -> 1.26），总高 140，
      比学校 88 高出一大截，缩略图里一眼能看见。
      顶层钟室两面各一个钟面，四角各一座小尖塔收顶。
   ========================================================= */
const clockTower = (() => {
  // 布局 v3：广场正北，让「钟楼—喷泉—车站」落在同一条南北轴上
  const cx = 8.5
  const cy = 5.6
  const x0 = cx - 1.0
  const y0 = cy - 1.0
  const parts = []

  const W1 = '#efdacc'
  const W2 = '#f7eadf'
  const W3 = '#fbf3ea'
  const EAVE = '#8272a6'      // 和屋顶同一个紫
  const EAVE_D = '#61528b'
  const TRIM = '#c9a183'

  // 段一：塔基
  parts.push(...boxParts(x0-0.2, y0-0.2, 2.4, 2.4, 0, 70, { l: W1, r: W2, t: '#e4cbbb' }))
  // 基座腰线
  parts.push(...boxParts(x0 - 0.06, y0 - 0.06, 2.12, 2.12, 0, 4, { l: '#dcc3b4', r: '#ecd6c8', t: '#d3b8a8' }))
  // 檐口一
  parts.push(...boxParts(x0 - 0.32, y0 - 0.32, 2.64, 2.64, 70, 75, { l: EAVE, r: EAVE_D, t: '#9a8cc0' }))

  // 段二
  const x2 = x0 + 0.19
  const y2 = y0 + 0.19
  parts.push(...boxParts(x2, y2, 1.62, 1.62, 75, 118, { l: W1, r: W2, t: '#e4cbbb' }))
  // 长窗
  parts.push({ d: poly([ip(x2, y2 + 1.62, 86), ip(x2 + 0.34, y2 + 1.62, 86), ip(x2 + 0.34, y2 + 1.62, 108), ip(x2, y2 + 1.62, 108)]), fill: '#cfe0ea' })
  parts.push({ d: poly([ip(x2, y2 + 1.62, 86), ip(x2 + 0.34, y2 + 1.62, 86), ip(x2 + 0.34, y2 + 1.62, 108), ip(x2, y2 + 1.62, 108)]), fill: 'none', stroke: TRIM, sw: 1.2 })
  parts.push({ d: poly([ip(x2 + 1.62, y2, 86), ip(x2 + 1.62, y2 + 0.34, 86), ip(x2 + 1.62, y2 + 0.34, 108), ip(x2 + 1.62, y2, 108)]), fill: '#cfe0ea' })
  parts.push({ d: poly([ip(x2 + 1.62, y2, 86), ip(x2 + 1.62, y2 + 0.34, 86), ip(x2 + 1.62, y2 + 0.34, 108), ip(x2 + 1.62, y2, 108)]), fill: 'none', stroke: TRIM, sw: 1.2 })
  // 檐口二
  parts.push(...boxParts(x2 - 0.11, y2 - 0.11, 1.84, 1.84, 118, 123, { l: EAVE, r: EAVE_D, t: '#9a8cc0' }))

  // 段三：钟室
  const x3 = x0 + 0.37
  const y3 = y0 + 0.37
  const w3 = 1.26
  parts.push(...boxParts(x3, y3, w3, w3, 123, 160, { l: W3, r: '#fff8f1', t: '#f0e0d3' }))

  // 钟面：钟室两面各一个（椭圆近似，等距下就是这个样子）
  const faceZ = 141
  const mkClock = ([fx, fy]) => [
    { d: ellipsePath(fx, fy, 12, 12), fill: '#fffdf6' },
    { d: ellipsePath(fx, fy, 12, 12), fill: 'none', stroke: TRIM, sw: 2.6 },
    { d: ellipsePath(fx, fy, 9.4, 9.4), fill: 'none', stroke: 'rgba(150, 110, 100, .22)', sw: 0.9 },
    { d: `M${P([fx, fy])}V${round1(fy - 7)}`, fill: 'none', stroke: '#6b5470', sw: 2 },
    { d: `M${P([fx, fy])}H${round1(fx + 5.2)}`, fill: 'none', stroke: '#6b5470', sw: 1.7 },
    { d: ellipsePath(fx, fy, 1.6, 1.6), fill: '#8d6a86' }
  ]
  parts.push(...mkClock(ip(x3, y3 + w3 / 2, faceZ)))
  parts.push(...mkClock(ip(x3 + w3 / 2, y3, faceZ)))

  // 钟室顶板
  parts.push(...boxParts(x3 - 0.07, y3 - 0.07, w3 + 0.14, w3 + 0.14, 160, 163, { l: EAVE, r: EAVE_D, t: '#9a8cc0' }))

  // ---- 四角小尖塔：从 121 起，到 140 ----
  const corners = [
    [x3 - 0.04, y3 - 0.04],
    [x3 + w3 + 0.04, y3 - 0.04],
    [x3 - 0.04, y3 + w3 + 0.04],
    [x3 + w3 + 0.04, y3 + w3 + 0.04]
  ]
  corners.forEach(([px, py]) => {
    parts.push(...boxParts(px - 0.075, py - 0.075, 0.15, 0.15, 163, 171, { l: W2, r: '#fff8f1', t: '#ead9cc' }))
    parts.push({
      d: poly([ip(px - 0.11, py - 0.11, 171), ip(px + 0.11, py - 0.11, 171), ip(px, py, 185)]),
      fill: '#9a86b6'
    })
    parts.push({
      d: poly([ip(px + 0.11, py - 0.11, 171), ip(px + 0.11, py + 0.11, 171), ip(px, py, 185)]),
      fill: EAVE_D
    })
  })

  // 中央小旗杆（不抬高总高，只是收个顶）
  const apexPt = ip(cx, cy, 163)
  parts.push({ d: `M${P(apexPt)}V${round1(apexPt[1] - 8)}`, fill: 'none', stroke: TRIM, sw: 1.6 })


  // 塔基接触阴影：钟楼不走 buildVenue，单独补一遍，别让它像个贴片立在广场上
  parts.push(...contactAO(x0 - 0.2, y0 - 0.2, x0 + 2.2, y0 + 2.2))

  return {
    type: 'clockTower',
    id: 'clock-tower',
    depth: (x0 + 2.0) + (y0 + 2.0),
    // 塔高 185，影子按这个高度铺出去，是全图最长的一条
    shadow: shadowOf(x0 - 0.2, y0 - 0.2, x0 + 2.2, y0 + 2.2, 185),
    parts
  }
})()

/* 钟楼的点击热区：和建筑一样挂名牌，但走 'clock' 这个特殊 key */
const clockVenue = {
  type: 'venue',
  id: 'v-clock',
  key: 'clock',
  label: '樱花钟楼',
  en: 'SAKURA CLOCK',
  depth: clockTower.depth,
  shadow: null,
  halo: null,
  faces: { left: 'M0 0Z', right: 'M0 0Z' },
  wallL: 'none',
  wallR: 'none',
  ao: [],
  deco: [],
  roofParts: [],
  labels: [],
  labelPos: ip(9.7, 6.6, 150)
}
venues.push(clockVenue)


/** 画家算法：x+y 越大越靠近镜头，最后画 */
/* =========================================================
   电线杆 + 电线：日系小镇最省成本的生活感符号
   —— 杆立在路缘，杆间两根线，二次贝塞尔下垂 5~6px
   ========================================================= */
// 立在北侧路缘（y 略大于北排的 y1，才算在楼前面），x 都挑店铺之间的缝
const POLES = [
  { x: 6.6, y: 10.15 },   // 广场西南角
  { x: 10.35, y: 10.6 },  // 广场东南角
  { x: 9.9, y: 12.8 },    // 站前大道
  { x: 10.4, y: 15.2 }    // 站前大道近车站
]
const POLE_H = 64

const powerPoles = POLES.map((p, i) => {
  const [bx, by] = ip(p.x, p.y)
  const top = by - POLE_H
  const parts = [
    { d: ellipsePath(bx, by, 6, 2.6), fill: 'rgba(96,70,94,.18)' },
    { d: `M${P([bx, by])}V${round1(top)}`, fill: 'none', stroke: '#8c8078', sw: 3.2 },
    // 横担
    { d: `M${P([round1(bx - 12), round1(top + 9)])}h24`, fill: 'none', stroke: '#7c7168', sw: 2 },
    // 绝缘子
    { d: ellipsePath(bx - 9, top + 7, 1.8, 2.4), fill: '#cfd6dc' },
    { d: ellipsePath(bx + 9, top + 7, 1.8, 2.4), fill: '#cfd6dc' },
    // 杆顶的小帽
    { d: `M${P([round1(bx - 3), top])}h6`, fill: 'none', stroke: '#6f645c', sw: 2 }
  ]
  if (i === 1) {
    // 第二根挂个变压器：一个桶 + 两道箍
    parts.push({ d: `M${P([round1(bx + 4), round1(top + 22)])}v14`, fill: 'none', stroke: '#6f645c', sw: 1.6 })
    parts.push({ d: `M${P([round1(bx + 4), round1(top + 22)])}h-13a3.4 3.4 0 0 0 0 6.8h13Z`, fill: '#9aa0a8' })
    parts.push({ d: `M${P([round1(bx - 9), round1(top + 24.4)])}h13M${P([round1(bx - 9), round1(top + 28)])}h13`, fill: 'none', stroke: '#7d848c', sw: 1 })
  }
  return { type: 'prop', id: `pole${i}`, depth: p.x + p.y, parts }
})

/* 电线单独一项，depth 给很大 → 永远画在最前（头顶上的线本来就压着街） */
const powerWires = (() => {
  const parts = []
  for (let i = 0; i < POLES.length - 1; i++) {
    const [ax, ay] = ip(POLES[i].x, POLES[i].y)
    const [bx, by] = ip(POLES[i + 1].x, POLES[i + 1].y)
    const aTop = ay - POLE_H + 9
    const bTop = by - POLE_H + 9
    const mx = (ax + bx) / 2
    const my = (aTop + bTop) / 2
    for (const off of [0, -5.5]) {
      parts.push({
        d: `M${P([ax, round1(aTop + off)])}Q${P([round1(mx), round1(my + off + 6)])} ${P([bx, round1(bTop + off)])}`,
        fill: 'none',
        stroke: 'rgba(94,80,88,.5)',
        sw: 1.1
      })
    }
  }
  // 再牵一根到钟楼方向，画面右上不至于空着
  const [p0x, p0y] = ip(POLES[0].x, POLES[0].y)
  parts.push({
    d: `M${P([round1(p0x - 12), round1(p0y - POLE_H + 9)])}Q${P([round1(p0x - 70), round1(p0y - POLE_H + 26)])} ${P([round1(p0x - 130), round1(p0y - POLE_H + 6)])}`,
    fill: 'none',
    stroke: 'rgba(94,80,88,.42)',
    sw: 1
  })
  return { type: 'prop', id: 'wires', depth: 999, parts }
})()

/* 自行车：靠墙停的三辆 */
function bikeAt (gx, gy, tone = '#7d8b9a') {
  const [bx, by] = ip(gx, gy)
  return {
    type: 'prop',
    id: `bike-${gx}-${gy}`,
    depth: gx + gy + 0.06,
    parts: [
      { d: ellipsePath(bx - 11, by - 6, 6, 4.8), fill: 'none', stroke: '#4f4a52', sw: 1.8 },
      { d: ellipsePath(bx + 11, by - 6, 6, 4.8), fill: 'none', stroke: '#4f4a52', sw: 1.8 },
      {
        d: `M${P([round1(bx - 11), round1(by - 6)])}L${P([round1(bx - 2), round1(by - 17)])}` +
           `L${P([round1(bx + 6), round1(by - 15)])}L${P([round1(bx + 11), round1(by - 6)])}` +
           `M${P([round1(bx - 2), round1(by - 17)])}L${P([round1(bx + 2), round1(by - 6)])}` +
           `L${P([round1(bx + 6), round1(by - 15)])}`,
        fill: 'none', stroke: tone, sw: 1.8
      },
      { d: `M${P([round1(bx - 4), round1(by - 18)])}h7`, fill: 'none', stroke: '#5c5360', sw: 2.4 },
      { d: `M${P([round1(bx + 6), round1(by - 15)])}v-7M${P([round1(bx + 2), round1(by - 22)])}h8`, fill: 'none', stroke: '#5c5360', sw: 1.8 },
      { d: poly([[bx + 9, by - 21], [bx + 17, by - 21], [bx + 16, by - 15], [bx + 10, by - 15]]), fill: '#cbb49c' }
    ]
  }
}
const bikes = [bikeAt(14.55, 8.02), bikeAt(17.55, 8.0, '#9a8a9c'), bikeAt(10.62, 10.15, '#8a9a8e')]

/* 自动贩卖机旁边的空罐回收箱 */
const recycleBin = (() => {
  const x0 = 7.74
  const y0 = 10.2
  return {
    type: 'prop',
    id: 'recycle',
    depth: x0 + y0 + 0.2,
    parts: [
      ...boxParts(x0, y0, 0.26, 0.24, 0, 17, { l: '#8fa3b0', r: '#a7bcc8', t: '#c3d6e0' }),
      { d: poly([ip(x0 + 0.03, y0 + 0.24, 12), ip(x0 + 0.23, y0 + 0.24, 12), ip(x0 + 0.23, y0 + 0.24, 15.4), ip(x0 + 0.03, y0 + 0.24, 15.4)]), fill: '#5e6b78' },
      { d: ellipsePath(...ip(x0 + 0.09, y0 + 0.12, 17), 2.4, 1.6), fill: '#d8e2e8' },
      { d: ellipsePath(...ip(x0 + 0.18, y0 + 0.16, 17), 2, 1.4), fill: '#e05a72' }
    ]
  }
})()


/* =========================================================
   布局 v3 的新增场景件（都不参与点击）
   —— 远景民居 / 集市 / 菜园 / 站前铺装 / 街心矮物
      一律 ip() 定位，depth 取前沿 x1+y1，和建筑一起进画家算法
   ========================================================= */

/** 斜顶小屋：给西北角添两户邻居，只负责「远处还有人家」 */
function cottage (x0, y0, w, d, h, tone) {
  const x1 = x0 + w
  const y1 = y0 + d
  const mid = (y0 + y1) / 2
  const rise = 18
  const e = 0.12
  return {
    type: 'prop',
    id: `cottage-${x0}-${y0}`,
    depth: x1 + y1,
    parts: [
      { d: shadowOf(x0, y0, x1, y1, h), fill: 'rgba(107,75,105,.15)' },
      ...boxParts(x0, y0, w, d, 0, h, tone),
      // 人字顶：前坡 + 右山墙 + 屋脊
      { d: poly([ip(x0 - e, y1 + e, h), ip(x1 + e, y1 + e, h), ip(x1 + e, mid, h + rise), ip(x0 - e, mid, h + rise)]), fill: ROOF_DARK },
      { d: poly([ip(x1 + e, y0 - e, h), ip(x1 + e, y1 + e, h), ip(x1 + e, mid, h + rise)]), fill: ROOF_LIGHT },
      { d: `M${P(ip(x0 - e, mid, h + rise))}L${P(ip(x1 + e, mid, h + rise))}`, fill: 'none', stroke: '#b3a6d6', sw: 2 },
      // 朝 +y 的窗和门
      { d: poly([ip(x0 + 0.26, y1 + 0.012, h * 0.36), ip(x0 + 0.72, y1 + 0.012, h * 0.36), ip(x0 + 0.72, y1 + 0.012, h * 0.74), ip(x0 + 0.26, y1 + 0.012, h * 0.74)]), fill: '#ffe4ac', opacity: 0.9 },
      { d: poly([ip(x1 - 0.64, y1 + 0.012, 0), ip(x1 - 0.24, y1 + 0.012, 0), ip(x1 - 0.24, y1 + 0.012, h * 0.56), ip(x1 - 0.64, y1 + 0.012, h * 0.56)]), fill: '#7f5771' }
    ]
  }
}
const cottages = [
  cottage(1.2, 2.80, SZ(2.0), SZ(1.8), 42, { l: '#e2d3c4', r: '#f7ece0', t: '#efe2d3' }),
  cottage(1.3, 5.90, SZ(2.0), SZ(1.8), 38, { l: '#dcd8ca', r: '#f4f2e6', t: '#e9e5d6' }),
  // 镇外的两户人家：把取景框下缘和东侧的空地填上，镇子才不是「一块绿板上摆九个盒子」
  cottage(21.4, 12.4, SZ(1.9), SZ(1.7), 40, { l: '#e5d8c8', r: '#faf0e3', t: '#f0e4d4' }),
  cottage(8.4, 22.6, SZ(1.8), SZ(1.6), 36, { l: '#ded6c6', r: '#f6f1e4', t: '#eae3d2' }),
  // 东边再排两户：让「镇子还在往那边长」这件事看得见
  cottage(24.0, 8.4, SZ(1.9), SZ(1.7), 38, { l: '#e0d5c6', r: '#f8efe2', t: '#eee2d2' }),
  cottage(26.4, 11.8, SZ(1.8), SZ(1.6), 34, { l: '#e6dccb', r: '#fbf3e6', t: '#f1e6d6' }),
  // 南边紧挨着自己那块旱田的农家：田、草垛、稻草人齐了，就差一间屋子
  cottage(17.4, 26.6, SZ(1.8), SZ(1.6), 36, { l: '#e3d6c5', r: '#f9f1e4', t: '#efe3d3' })
]

/** 集市：三个条纹棚摊位摆成 L 形（并排就又变成「一排盒子」） */
const market = (() => {
  const parts = []
  const stall = (x0, y0, w, d, c1, c2) => {
    const x1 = x0 + w
    const backY = y0 - 0.16
    const frontY = y0 + d * 0.62
    const zBack = 30
    const zFront = 24
    // 台面
    parts.push(...boxParts(x0 + 0.04, y0, w - 0.08, d * 0.62, 0, 13, { l: '#cdb193', r: '#e8d3b6', t: '#dcc3a4' }))
    // 台面上的货：两摞小箱
    parts.push(...boxParts(x0 + 0.16, y0 + 0.14, 0.2, 0.16, 13, 18, { l: '#e0a0a8', r: '#efb9bf', t: '#f6ccd0' }))
    parts.push(...boxParts(x0 + 0.42, y0 + 0.12, 0.18, 0.15, 13, 17, { l: '#a9c08d', r: '#bfd2a4', t: '#cfe0b6' }))
    // 四根柱子：后两根高、前两根矮 —— 棚子才有坡度
    ;[[x0 + 0.06, backY, zBack], [x1 - 0.06, backY, zBack], [x1 - 0.06, frontY, zFront], [x0 + 0.06, frontY, zFront]]
      .forEach(([px, py, z1]) => parts.push(...boxParts(px - 0.035, py - 0.035, 0.07, 0.07, 0, z1, { l: '#8a7362', r: '#a08a76', t: '#b09a84' })))
    // 条纹遮阳棚：后高前低，四道条纹
    for (let i = 0; i < 4; i++) {
      const t0 = i / 4
      const t1 = (i + 1) / 4
      parts.push({
        d: poly([
          ip(x0 + w * t0, backY, zBack), ip(x0 + w * t1, backY, zBack),
          ip(x0 + w * t1, frontY, zFront), ip(x0 + w * t0, frontY, zFront)
        ]),
        fill: i % 2 ? c1 : c2
      })
    }
    // 棚檐垂布（两段，中间开口）+ 木箱
    parts.push({ d: poly([ip(x0, frontY, zFront), ip(x0 + w * 0.42, frontY, zFront), ip(x0 + w * 0.42, frontY, zFront - 5), ip(x0, frontY, zFront - 5)]), fill: c1 })
    parts.push({ d: poly([ip(x0 + w * 0.58, frontY, zFront), ip(x1, frontY, zFront), ip(x1, frontY, zFront - 5), ip(x0 + w * 0.58, frontY, zFront - 5)]), fill: c1 })
    parts.push(...boxParts(x1 - 0.34, frontY + 0.14, 0.26, 0.22, 0, 11, { l: '#b98a6f', r: '#cfa387', t: '#d8b295' }))
    parts.push(...boxParts(x1 - 0.32, frontY + 0.16, 0.22, 0.18, 11, 20, { l: '#a87a60', r: '#bd9278', t: '#c9a184' }))
  }
  // 集市自己的碎石场地：没有这块，三个棚子就像摆在三块草地上
  // （位置照常摊开，边长跟着 SZ 收回来，场地在屏幕上的大小和原来一样）
  const mx0 = 15.1
  const my0 = 15.9
  const mw = SZ(3.4)
  const md = SZ(2.7)
  parts.unshift(
    { d: poly([ip(mx0, my0, 0.2), ip(mx0 + mw, my0, 0.2), ip(mx0 + mw, my0 + md, 0.2), ip(mx0, my0 + md, 0.2)]), fill: '#dccbb4' },
    { d: poly([ip(mx0 + 0.2, my0 + 0.2, 0.3), ip(mx0 + mw - 0.2, my0 + 0.2, 0.3), ip(mx0 + mw - 0.2, my0 + md - 0.2, 0.3), ip(mx0 + 0.2, my0 + md - 0.2, 0.3)]), fill: '#e8dac6' }
  )
  stall(15.4, 16.20, SZ(1.15), SZ(1.0), '#c9556f', '#ffe6ec')
  stall(16.85, 16.20, SZ(1.15), SZ(1.0), '#6f8f74', '#eef4e6')
  stall(15.4, 17.35, SZ(1.15), SZ(1.0), '#c9a15c', '#fff2d8')
  return { type: 'prop', id: 'market', depth: 18.0 + 18.35, parts }
})()


/** 集市仓库：给东南角一个「有用的大件」，不然那片草地太空 */
const shed = (() => {
  const x0 = 18.7
  const y0 = 16.3
  const w = SZ(1.5)
  const d = SZ(1.2)
  const h = 34
  const x1 = x0 + w
  const y1 = y0 + d
  const parts = [
    { d: shadowOf(x0, y0, x1, y1, h), fill: 'rgba(107,75,105,.16)' },
    ...boxParts(x0, y0, w, d, 0, h, { l: '#ded3c2', r: '#f2e9da', t: '#e8ddcb' }),
    // 屋顶：一块压边的平屋面
    ...boxParts(x0 - 0.1, y0 - 0.1, w + 0.2, d + 0.2, h, h + 5, { l: '#a898b8', r: '#c3b4d2', t: '#b9a9ca' }),
    // 卷帘门（+y 面）
    { d: poly([ip(x0 + 0.18, y1 + 0.01, 0), ip(x0 + 0.86, y1 + 0.01, 0), ip(x0 + 0.86, y1 + 0.01, h - 6), ip(x0 + 0.18, y1 + 0.01, h - 6)]), fill: '#b7a89a' }
  ]
  // 卷帘的横向纹路
  for (let i = 1; i < 5; i++) {
    const z = (h - 6) * (i / 5)
    parts.push({ d: `M${P(ip(x0 + 0.18, y1 + 0.012, z))}L${P(ip(x0 + 0.86, y1 + 0.012, z))}`, fill: 'none', stroke: 'rgba(110,92,80,.28)', sw: 1 })
  }
  // 门口两只木箱 + 一个桶
  parts.push(...boxParts(x1 - 0.5, y1 + 0.14, 0.26, 0.22, 0, 12, { l: '#b98a6f', r: '#cfa387', t: '#d8b295' }))
  parts.push(...boxParts(x1 - 0.74, y1 + 0.2, 0.2, 0.18, 0, 9, { l: '#a87a60', r: '#bd9278', t: '#c9a184' }))
  parts.push({ d: ellipsePath(...ip(x1 - 0.62, y1 + 0.62, 9), 5, 4), fill: '#8fa3b0' })
  return { type: 'prop', id: 'shed', depth: x1 + y1, parts }
})()

/** 菜园：矮木栅栏 + 垄沟 + 几丛叶子，在车站东侧 */
const garden = (() => {
  const x0 = 15.6
  const y0 = 18.7
  const w = SZ(2.0)
  const d = SZ(1.5)
  const x1 = x0 + w
  const y1 = y0 + d
  const parts = [
    { d: poly([ip(x0, y0, 0.2), ip(x1, y0, 0.2), ip(x1, y1, 0.2), ip(x0, y1, 0.2)]), fill: '#b9a98c', opacity: 0.55 }
  ]
  // 垄沟：沿着 x 方向四条
  for (let i = 0; i < 4; i++) {
    const gy = y0 + 0.18 + i * 0.34
    parts.push({ d: poly([ip(x0 + 0.1, gy, 0.3), ip(x1 - 0.1, gy, 0.3), ip(x1 - 0.1, gy + 0.1, 0.3), ip(x0 + 0.1, gy + 0.1, 0.3)]), fill: '#a89274' })
  }
  // 菜叶：成簇，不撒满
  for (let i = 0; i < 7; i++) {
    const gx = x0 + 0.28 + (i % 4) * 0.42
    const gy = y0 + 0.3 + Math.floor(i / 4) * 0.62
    parts.push({ d: ellipsePath(...ip(gx, gy, 9), 5.2, 3.4), fill: i % 3 ? '#9dbb87' : '#b6c99a' })
    parts.push({ d: ellipsePath(...ip(gx + 0.1, gy + 0.08, 10), 3.6, 2.4), fill: '#c3d3a8' })
  }
  // 栅栏：四边立柱 + 上下两道横杆
  const post = (px, py) => parts.push(...boxParts(px - 0.03, py - 0.03, 0.06, 0.06, 0, 11, { l: '#b08a63', r: '#c8a37b', t: '#d4b491' }))
  for (let i = 0; i <= 4; i++) {
    post(x0 + (w / 4) * i, y0)
    post(x0 + (w / 4) * i, y1)
  }
  for (let i = 0; i <= 3; i++) {
    post(x0, y0 + (d / 3) * i)
    post(x1, y0 + (d / 3) * i)
  }
  ;[[9.4, 1.2], [5.6, 1.0]].forEach(([z, th]) => {
    parts.push({ d: poly([ip(x0, y1 + 0.03, z), ip(x1, y1 + 0.03, z), ip(x1, y1 + 0.03, z + th), ip(x0, y1 + 0.03, z + th)]), fill: '#c09a72' })
    parts.push({ d: poly([ip(x1 + 0.03, y0, z), ip(x1 + 0.03, y1, z), ip(x1 + 0.03, y1, z + th), ip(x1 + 0.03, y0, z + th)]), fill: '#ab865f' })
  })
  return { type: 'prop', id: 'garden', depth: x1 + y1, parts }
})()

/* =========================================================
   镇外的田
   —— 铁轨以南本来是纯粹的草地，铺满整屏之后那一片就显得空。
      几块垄沟田 + 一条走到画框外的田埂路，前景立刻有了「还有人在这儿种地」的意思。
      尺寸同样按 SZ 收：位置摊开、田块在屏幕上还是原来大小。
   ========================================================= */
function fieldAt (x0, y0, w, d, crop, soil) {
  const W = SZ(w)
  const D = SZ(d)
  const parts = [
    // 田埂：比田面宽出一圈土色
    {
      d: poly([
        ip(x0 - 0.07, y0 - 0.07, 0.2), ip(x0 + W + 0.07, y0 - 0.07, 0.2),
        ip(x0 + W + 0.07, y0 + D + 0.07, 0.2), ip(x0 - 0.07, y0 + D + 0.07, 0.2)
      ]),
      fill: soil
    },
    {
      d: poly([ip(x0, y0, 0.3), ip(x0 + W, y0, 0.3), ip(x0 + W, y0 + D, 0.3), ip(x0, y0 + D, 0.3)]),
      fill: crop
    }
  ]
  // 垄：沿 x 方向的细条，深浅交替，才有「种过」的感觉
  const rows = 4
  for (let i = 0; i < rows; i++) {
    const y = y0 + (D / rows) * i + D * 0.02
    parts.push({
      d: poly([
        ip(x0 + W * 0.04, y, 0.4), ip(x0 + W * 0.96, y, 0.4),
        ip(x0 + W * 0.96, y + (D / rows) * 0.58, 0.4), ip(x0 + W * 0.04, y + (D / rows) * 0.58, 0.4)
      ]),
      fill: i % 2 ? '#aec887' : '#bed494'
    })
  }
  return { type: 'prop', id: `field-${x0}-${y0}`, depth: (x0 + W) + (y0 + D), parts }
}

const fields = [
  // 坐标要按等距投影反推：屏幕右下角 = x 大、y 小，所以田都摆在镇子的东侧，
  // 摆到 y 大的一侧（画面左下）会直接掉出取景框
  fieldAt(25.6, 9.2, 3.2, 2.2, '#c7d79a', '#c9ae86'),
  fieldAt(28.4, 13.4, 2.6, 2.0, '#d3c894', '#c2a67e'),
  fieldAt(21.8, 18.8, 2.6, 1.8, '#c2d196', '#c9ae86'),
  // 第二批：南边铁轨以远一块、北边店后一块 —— 这两个方向原本只有纯草
  fieldAt(14.6, 25.8, 2.6, 1.8, '#cdd79b', '#c9ae86'),
  fieldAt(11.4, -1.9, 2.6, 1.6, '#d2c88f', '#c2a67e'),
  // 东边画框外还有一块：让「田一直种到看不见的地方」这件事成立
  fieldAt(30.0, 11.6, 2.2, 1.6, '#cbd693', '#c9ae86')
]

/* =========================================================
   水田 / 草垛 / 稻草人
   —— 铺满整屏之后，剩下没填的是西边溪流外侧和南边铁轨以远。
      这三样加起来不到 60 行，但「这里有人种地」是一眼就读得出来的，
      比再撒十个装饰件管用。
      尺寸同样不用 SZ：它们本来就没有「旧版大小」要保值，按格算更直观。
   ========================================================= */

/** 水田：蓄着水的田，水面反天光，秧苗按行插 */
function paddyAt (x0, y0, w, d) {
  const x1 = x0 + w
  const y1 = y0 + d
  const parts = [
    // 田埂：比田面高一点点，水才不会跑出去
    {
      d: poly([
        ip(x0 - 0.09, y0 - 0.09, 0.2), ip(x1 + 0.09, y0 - 0.09, 0.2),
        ip(x1 + 0.09, y1 + 0.09, 0.2), ip(x0 - 0.09, y1 + 0.09, 0.2)
      ]),
      fill: '#c6b696'
    },
    // 水面：跟小溪同一支水，颜色直接取溪水的浅滩色，两处才看得出是一回事
    { d: poly([ip(x0, y0, 0.3), ip(x1, y0, 0.3), ip(x1, y1, 0.3), ip(x0, y1, 0.3)]), fill: '#cfe8ee' },
    // 内沿压深一道，水面才「陷」下去
    {
      d: `M${P(ip(x0, y0, 0.32))}L${P(ip(x1, y0, 0.32))}L${P(ip(x1, y1, 0.32))}L${P(ip(x0, y1, 0.32))}L${P(ip(x0, y0, 0.32))}`,
      fill: 'none',
      stroke: 'rgba(96,132,146,.26)',
      sw: 2
    }
  ]
  // 反光：两条斜白线，别铺满
  ;[[0.2, 0.34], [0.56, 0.7]].forEach(([a, b]) => {
    parts.push({
      d: `M${P(ip(x0 + w * 0.12, y0 + d * a, 0.34))}L${P(ip(x1 - w * 0.12, y0 + d * b, 0.34))}`,
      fill: 'none',
      stroke: 'rgba(255,255,255,.6)',
      sw: 2.2
    })
  })
  // 秧苗：行距大、株距小，隔行错开半株
  const rows = 5
  for (let i = 0; i < rows; i++) {
    const gy = y0 + d * (0.12 + i * 0.18)
    for (let j = 0; j < 7; j++) {
      const gx = x0 + w * (0.08 + j * 0.13) + (i % 2 ? 0.05 : 0)
      parts.push({ d: ellipsePath(...ip(gx, gy, 0.4), 3.0, 1.8), fill: i % 2 ? '#a6c287' : '#b7cf98' })
    }
  }
  return { type: 'prop', id: `paddy-${x0}-${y0}`, depth: x1 + y1, parts }
}

/** 干草垛：圆锥形，底下一圈草色影子 —— 田边最省笔墨的「有收成」记号 */
function haystack (x0, y0, r, h) {
  const [cx, cy] = ip(x0, y0, 0)
  const rx = r * 46.7
  const ry = r * 23.3
  const A = ip(x0, y0, h)
  return {
    type: 'prop',
    id: `hay-${x0}-${y0}`,
    depth: x0 + y0 + r,
    parts: [
      { d: ellipsePath(cx, cy + ry * 0.2, rx * 1.1, ry * 0.9), fill: 'rgba(107,75,105,.13)' },
      // 底部裸土
      { d: ellipsePath(cx, cy, rx, ry), fill: '#cdbc93' },
      // 锥体：两边直、底沿一段椭圆弧
      {
        d: `M${P([cx - rx, cy])}L${P(A)}L${P([cx + rx, cy])}` +
           `Q${P([cx + rx * 0.72, cy + ry])} ${P([cx, cy + ry])}` +
           `Q${P([cx - rx * 0.72, cy + ry])} ${P([cx - rx, cy])}Z`,
        fill: '#e6d4a4'
      },
      // 受光面：左半边提亮，右半边不画 —— 光从左上来
      {
        d: `M${P([cx - rx, cy])}L${P(A)}L${P([cx - rx * 0.16, cy + ry * 0.98])}` +
           `Q${P([cx - rx * 0.7, cy + ry])} ${P([cx - rx, cy])}Z`,
        fill: '#f0e1b6'
      },
      // 草绳：一道横箍，圆锥才像扎出来的
      {
        d: `M${P([cx - rx * 0.62, cy - h * 0.42 + ry * 0.28])}Q${P([cx, cy - h * 0.42 + ry * 0.46])} ${P([cx + rx * 0.62, cy - h * 0.42 + ry * 0.28])}`,
        fill: 'none',
        stroke: '#c9ac7c',
        sw: 1.6
      }
    ]
  }
}

/** 稻草人：一根杆、一副十字手、一件旧衣、一顶草帽 */
function scarecrow (x0, y0) {
  const p = (xx, yy, z) => P(ip(xx, yy, z))
  return {
    type: 'prop',
    id: `scarecrow-${x0}-${y0}`,
    depth: x0 + y0 + 0.2,
    parts: [
      { d: ellipsePath(...ip(x0 + 0.05, y0 + 0.05, 0), 13, 6), fill: 'rgba(107,75,105,.14)' },
      // 立柱 + 横杆
      { d: `M${p(x0, y0, 0)}L${p(x0, y0, 46)}`, fill: 'none', stroke: '#a5885f', sw: 3.6 },
      { d: `M${p(x0 - 0.4, y0, 33)}L${p(x0 + 0.4, y0, 33)}`, fill: 'none', stroke: '#a5885f', sw: 3 },
      // 手：两头散开的稻草
      {
        d: `M${p(x0 - 0.4, y0, 33)}l-5 -6M${p(x0 - 0.4, y0, 33)}l-6 3` +
           `M${p(x0 + 0.4, y0, 33)}l5 -6M${p(x0 + 0.4, y0, 33)}l6 3`,
        fill: 'none',
        stroke: '#cbb377',
        sw: 2.2
      },
      // 旧褂子
      { d: poly([ip(x0 - 0.24, y0, 17), ip(x0 + 0.24, y0, 17), ip(x0 + 0.28, y0, 35), ip(x0 - 0.28, y0, 35)]), fill: '#b9856e' },
      { d: poly([ip(x0, y0, 17), ip(x0 + 0.24, y0, 17), ip(x0 + 0.28, y0, 35), ip(x0, y0, 35)]), fill: '#a6735f' },
      // 头 + 草帽
      { d: ellipsePath(...ip(x0, y0, 43), 7.5, 7.5), fill: '#e9d8b7' },
      { d: poly([ip(x0 - 0.34, y0, 47), ip(x0 + 0.34, y0, 47), ip(x0, y0, 57)]), fill: '#dcc48f' },
      { d: poly([ip(x0 - 0.34, y0, 46), ip(x0 + 0.34, y0, 46), ip(x0 + 0.34, y0, 49), ip(x0 - 0.34, y0, 49)]), fill: '#cbb079' }
    ]
  }
}

const paddies = [
  // 溪流外侧的两块水田：抽水近，田埂顺着等高线一块比一块低
  paddyAt(0.3, 16.4, 2.6, 1.9),
  paddyAt(0.1, 19.2, 2.2, 1.7)
]

const haystacks = [
  haystack(19.6, 24.2, 0.46, 30),
  haystack(18.9, 25.5, 0.33, 22)
]
const scarecrows = [scarecrow(11.2, 26.4)]

/** 站前小广场：三圈浅色方砖，把「中央大街 → 车站」这一段接上
    —— 三圈都是围同一个中心收的，位置摊开之后中心跟着走，半宽按 SZ 收回来 */
const stationPaving = (() => {
  const cx = 12.4
  const cy = 17.275
  const rings = [
    { hw: SZ(2.4), hd: SZ(0.775), fill: '#efe2d4' },
    { hw: SZ(2.1), hd: SZ(0.59), fill: '#e3d2c3' },
    { hw: SZ(1.8), hd: SZ(0.41), fill: '#f3e7da' }
  ]
  return {
    type: 'prop',
    id: 'station-paving',
    depth: (cx + rings[0].hw) + (cy + rings[0].hd),
    parts: rings.map((r) => ({
      d: poly([ip(cx - r.hw, cy - r.hd, 0.2), ip(cx + r.hw, cy - r.hd, 0.2), ip(cx + r.hw, cy + r.hd, 0.2), ip(cx - r.hw, cy + r.hd, 0.2)]),
      fill: r.fill
    }))
  }
})()

/** 主街南侧的贴地带：两段矮石墙 —— 高度压在 10，绝不挡街 */
const streetWalls = [
  { x0: 15.05, y0: 9.95, w: SZ(1.75), d: SZ(0.26) },
  { x0: 18.25, y0: 9.95, w: SZ(1.15), d: SZ(0.26) }
].map((r, i) => ({
  type: 'prop',
  id: `lowwall${i}`,
  depth: (r.x0 + r.w) + (r.y0 + r.d),
  parts: [
    { d: shadowOf(r.x0, r.y0, r.x0 + r.w, r.y0 + r.d, 10), fill: 'rgba(107,75,105,.13)' },
    ...boxParts(r.x0, r.y0, r.w, r.d, 0, 9, { l: '#d9cdc2', r: '#efe5da', t: '#f6efe6' }),
    { d: poly([ip(r.x0, r.y0 + r.d, 9), ip(r.x0 + r.w, r.y0 + r.d, 9), ip(r.x0 + r.w, r.y0 + r.d, 10.4), ip(r.x0, r.y0 + r.d, 10.4)]), fill: '#c9b9ac' }
  ]
}))

/** 邮筒：街心唯一的红色竖向物，缩略图里当个记号 */
const mailbox = (() => {
  const x0 = 11.3
  const y0 = 10.35
  return {
    type: 'prop',
    id: 'mailbox',
    depth: x0 + y0 + 0.4,
    parts: [
      { d: shadowOf(x0, y0, x0 + 0.3, y0 + 0.3, 30), fill: 'rgba(107,75,105,.15)' },
      ...boxParts(x0, y0, 0.3, 0.3, 0, 26, { l: '#cf5468', r: '#b03f54', t: '#e0677b' }),
      { d: poly([ip(x0 - 0.04, y0 - 0.04, 26), ip(x0 + 0.34, y0 - 0.04, 26), ip(x0 + 0.34, y0 + 0.34, 26), ip(x0 - 0.04, y0 + 0.34, 26)]), fill: '#e0677b' },
      { d: poly([ip(x0 + 0.06, y0 + 0.3, 17), ip(x0 + 0.24, y0 + 0.3, 17), ip(x0 + 0.24, y0 + 0.3, 21), ip(x0 + 0.06, y0 + 0.3, 21)]), fill: '#7c2f3e' }
    ]
  }
})()

const scene = computed(() => [
  ...venues,
  ...TREES.map(buildTree),
  ...LAMPS,
  ...BENCHES,
  ...BUSHES,
  ...ROCKS,
  fountain,
  vending,
  bridge,
  gazebo,
  clockTower,
  track,
  train,
  walker,
  ...powerPoles,
  ...bikes,
  recycleBin,
  ...cottages,
  market,
  shed,
  garden,
  ...fields,
  ...paddies,
  ...haystacks,
  ...scarecrows,
  stationPaving,
  ...streetWalls,
  mailbox,
  powerWires
].sort((a, b) => a.depth - b.depth))

/* =========================================================
   名牌：把 SVG 坐标换算成容器里的像素，交给 HTML 定位
   —— SVG 里的 text 会跟着 viewBox 一起缩小，手机上就看不见了
   ========================================================= */
const stageEl = ref(null)
const stageW = ref(0)
const stageH = ref(0)

/* =========================================================
   地图分页：全景 + 三个街区
   —— 切页只是换 viewBox（推近镜头），房子并没有搬家，
      所以名牌、点击热区会跟着一起走；换框的瞬间用淡出遮掉跳变
   ========================================================= */
const FULL_BASE = { x: VBX, y: VBY, w: VBW, h: VBH }

/* 取景框按画布的实际长宽比补齐：补齐之后 viewBox 和容器同比例，
   既不会被裁掉，也不会在左右露出两条没有地面的缝 —— 地面是真的铺到画框外了。 */
function fitAspect (box, ar) {
  const { x, y, w, h } = box
  if (w / h < ar) {
    const nw = h * ar
    return { x: x - (nw - w) / 2, y, w: nw, h }
  }
  const nh = w / ar
  return { x, y: y - (nh - h) / 2, w, h: nh }
}
const stageAR = computed(() => (
  (stageW.value && stageH.value) ? stageW.value / stageH.value : FULL_BASE.w / FULL_BASE.h
))
const fullBox = computed(() => fitAspect(FULL_BASE, stageAR.value))

/** 把一组建筑框成取景框（含名牌上方的留白），再按 1.72 补齐比例 */
function frameOf (keys, pad = 82) {
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  const add = ([px, py]) => {
    x0 = Math.min(x0, px)
    y0 = Math.min(y0, py)
    x1 = Math.max(x1, px)
    y1 = Math.max(y1, py)
  }
  const boxes = BUILDINGS.filter((b) => keys.includes(b.key))
  if (keys.includes('park')) boxes.push({ x: parkSpec.x, y: parkSpec.y, w: parkSpec.w, d: parkSpec.d, h: 44 })
  boxes.forEach((b) => {
    const x2 = b.x + b.w
    const y2 = b.y + b.d
    const top = b.h + 58
    add(ip(b.x, b.y, 0))
    add(ip(x2, b.y, 0))
    add(ip(b.x, y2, 0))
    add(ip(x2, y2, 0))
    add(ip(b.x, y2, top))
    add(ip(x2, y2, top))
  })
  x0 -= pad
  x1 += pad
  y0 -= pad + 24
  y1 += pad
  const AR = 1.72
  let w = x1 - x0
  let h = y1 - y0
  if (w / h < AR) w = h * AR
  else h = w / AR
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2
  return { x: cx - w / 2, y: cy - h / 2, w, h }
}

const PAGE_DEFS = [
  { key: 'all', label: '全景', en: 'OVERVIEW', keys: null, box: null },
  { key: 'honmachi', label: '本町', en: 'TOWN CENTER', keys: ['home', 'gym', 'gamehome', 'park'], box: null },
  { key: 'street', label: '商店街', en: 'SHOPPING STREET', keys: ['cafe', 'store', 'sweet', 'flower'], box: null },
  { key: 'school', label: '学校·车站', en: 'SCHOOL & STATION', keys: ['school', 'station'], box: null }
].map((p) => ({ ...p, box: p.keys ? frameOf(p.keys) : null }))

/** 全景页的框是活的（跟着容器比例变），其它页是算好的定值 ——
    但每个街区页也要过一遍 fitAspect，不然切页时左右会露出两条天空条 */
function boxOf (i) {
  const b = PAGE_DEFS[i].box
  return b ? fitAspect(b, stageAR.value) : { ...fullBox.value }
}

const page = ref(0)
const flipping = ref(false)
const vb = ref({ ...FULL_BASE })
// 容器尺寸变了（缩放窗口 / 换屏），取景框跟着重算，别让地面露出边
watch(stageAR, () => {
  vb.value = boxOf(page.value)
})
const vbStr = computed(() => `${round1(vb.value.x)} ${round1(vb.value.y)} ${round1(vb.value.w)} ${round1(vb.value.h)}`)
const pageKeys = computed(() => PAGE_DEFS[page.value].keys)

let flipTimer = null
let flipTimer2 = null
function goPage (i) {
  const n = PAGE_DEFS.length
  const next = ((i % n) + n) % n
  if (next === page.value || flipping.value) return
  flipping.value = true
  clearTimeout(flipTimer)
  clearTimeout(flipTimer2)
  flipTimer = setTimeout(() => {
    page.value = next
    vb.value = boxOf(next)
    flipTimer2 = setTimeout(() => { flipping.value = false }, 40)
  }, 170)
}
function nextPage () { goPage(page.value + 1) }
function prevPage () { goPage(page.value - 1) }

const spots = computed(() => {
  // 画框已按容器比例补齐（meet 与 fill 等价），换算用 min 即可
  const scale = Math.min(stageW.value / vb.value.w, stageH.value / vb.value.h) || 0
  const dx = (stageW.value - vb.value.w * scale) / 2 - vb.value.x * scale
  const dy = (stageH.value - vb.value.h * scale) / 2 - vb.value.y * scale
  const only = pageKeys.value
  return venues.filter((v) => !only || only.includes(v.key)).map((v) => {
    const px = dx + v.labelPos[0] * scale
    const py = dy + v.labelPos[1] * scale
    // 贴边时把名牌拉回画面内，免得被小岛外框裁掉一角
    const pad = 54
    return {
      key: v.key,
      label: v.label,
      en: v.en,
      px: round1(Math.min(Math.max(px, pad), stageW.value - pad)),
      // 上下也要夹：收紧取景框后，最上面那排建筑的名牌会被画框切掉
      py: round1(Math.min(Math.max(py, 58), stageH.value - 26))
    }
  })
})
/* ---------- 悬停 / 视差 ---------- */
const hover = ref(null)
const tilt = ref({ x: 0, y: 0 })
const reduceMotion = ref(false)

const stageStyle = computed(() => ({
  transform: `translate3d(${tilt.value.x}px, ${tilt.value.y}px, 0)`
}))

function onPointerMove (e) {
  if (reduceMotion.value) return
  const rect = stageEl.value ? stageEl.value.getBoundingClientRect() : null
  if (!rect) return
  const nx = (e.clientX - rect.left) / rect.width - 0.5
  const ny = (e.clientY - rect.top) / rect.height - 0.5
  tilt.value = { x: -nx * 16, y: -ny * 12 }
}
function onPointerLeave () {
  tilt.value = { x: 0, y: 0 }
}

/* ---------- 昼夜 / 天气 ----------
   全部手动切换，不做时间流逝：默认 day + clear，等价于改动前的小镇 */
const SKY_STEPS = [
  { key: 'day', label: '白天', dot: 'linear-gradient(140deg,#fff6d8,#f3c469)' },
  { key: 'dusk', label: '黄昏', dot: 'linear-gradient(140deg,#ffd9ad,#ee8f66)' },
  { key: 'night', label: '夜晚', dot: 'linear-gradient(140deg,#9486c9,#453a74)' }
]
const WEATHER_STEPS = [
  { key: 'clear', label: '晴', dot: 'linear-gradient(140deg,#fffdf6,#e4d6ec)' },
  { key: 'rain', label: '雨', dot: 'linear-gradient(140deg,#d3e6f1,#86aec4)' },
  { key: 'snow', label: '雪', dot: 'linear-gradient(140deg,#ffffff,#d6e1ef)' }
]
const sky = ref('day')
const weather = ref('clear')
const skyMeta = computed(() => SKY_STEPS.find((s) => s.key === sky.value) || SKY_STEPS[0])
const weatherMeta = computed(() => WEATHER_STEPS.find((w) => w.key === weather.value) || WEATHER_STEPS[0])
const skyLabel = computed(() => skyMeta.value.label)
const skyDot = computed(() => skyMeta.value.dot)
const weatherLabel = computed(() => weatherMeta.value.label)
const weatherDot = computed(() => weatherMeta.value.dot)

function cycleSky () {
  const i = SKY_STEPS.findIndex((s) => s.key === sky.value)
  sky.value = SKY_STEPS[(i + 1) % SKY_STEPS.length].key
}
function cycleWeather () {
  const i = WEATHER_STEPS.findIndex((w) => w.key === weather.value)
  weather.value = WEATHER_STEPS[(i + 1) % WEATHER_STEPS.length].key
  seedPrecip()
}

/* 夜里要点亮的窗：直接读建筑 deco 里打了 lit 标记的那几块，不另算一套几何 */
const litWindows = computed(() => {
  const out = []
  for (const v of venues) {
    if (!v.deco) continue
    for (const d of v.deco) if (d.lit && d.d) out.push(d.d)
  }
  return out
})
/* 路灯灯头的位置（光晕是加在夜色遮罩之上的，所以单独提出来） */
const lampHalos = computed(() => LAMPS.map((l) => ({ x: l.bx, y: l.by - 48 })))

/* ---------- Canvas 花瓣 ---------- */
const petalCanvas = ref(null)
const gusting = ref(false)
let canvasCtx = null
let width = 0
let height = 0
let dpr = 1
let petals = []
let raf = null
let lastTime = 0
let resizeObserver = null
let gustTimer = null

function random (min, max) {
  return min + Math.random() * (max - min)
}

function makePetal (x, y, burst = false) {
  const depth = random(0.35, 1.35)
  const ambient = !burst
  return {
    x,
    y,
    depth,
    size: random(4.2, 9.2) * depth,
    vx: ambient ? random(-5, 18) * depth : random(55, 245) * depth,
    vy: ambient ? random(10, 28) * depth : random(-62, 48) * depth,
    rot: random(0, Math.PI * 2),
    spin: random(-3.4, 3.4),
    phase: random(0, Math.PI * 2),
    wave: random(12, 44) * depth,
    scale: random(0.75, 1.25),
    alpha: random(0.36, 0.88) * Math.min(1, 0.58 + depth * 0.38),
    age: 0,
    ttl: burst ? random(2.8, 4.6) : Infinity,
    ambient,
    hue: Math.random() < 0.24 ? '#e5b7ee' : (Math.random() < 0.5 ? '#ffd0e2' : '#f4a7c8')
  }
}

function seedAmbient () {
  petals = []
  const count = reduceMotion.value ? 12 : 30
  for (let i = 0; i < count; i++) {
    petals.push(makePetal(random(0, width), random(-height * 0.2, height), false))
  }
}

function burstPetals () {
  if (!width || !height) return
  const count = reduceMotion.value ? 48 : 160
  for (let i = 0; i < count; i++) {
    // 花雨从小岛右前方那几棵大樱花上炸开
    const x = width * random(0.42, 0.82)
    const y = height * random(0.3, 0.62)
    petals.push(makePetal(x, y, true))
  }
  if (petals.length > 460) petals = petals.slice(petals.length - 460)
  gusting.value = false
  requestAnimationFrame(() => { gusting.value = true })
  clearTimeout(gustTimer)
  gustTimer = setTimeout(() => { gusting.value = false }, 1500)
}

/* ---------- 天气粒子：还是这一张 canvas，还是同一个 requestAnimationFrame ----------
   雨是细斜线，雪是小圆点 + 左右摆；clear 时 precip 是空数组，循环里连判断都省了 */
let precip = []

function makePrecip (kind, seedAll) {
  if (kind === 'rain') {
    const depth = random(0.55, 1.35)
    return {
      kind: 'rain',
      x: random(-50, width + 70),
      y: seedAll ? random(-height * 0.4, height) : random(-height * 0.3, -10),
      vy: random(620, 980) * (0.55 + depth * 0.45),
      vx: -random(48, 82) * depth,
      len: random(13, 26) * depth,
      alpha: random(0.34, 0.68) * Math.min(1, 0.62 + depth * 0.32),
      w: depth > 1.1 ? 1.5 : 1.05
    }
  }
  return {
    kind: 'snow',
    x: random(0, width),
    y: seedAll ? random(-height * 0.4, height) : random(-height * 0.25, -8),
    vy: random(22, 58),
    r: random(1.4, 3),
    sway: random(10, 28),
    spin: random(0.5, 1.3),
    phase: random(0, Math.PI * 2),
    alpha: random(0.55, 0.95)
  }
}

function seedPrecip () {
  precip = []
  if (weather.value === 'clear' || !width || !height) return
  const kind = weather.value === 'rain' ? 'rain' : 'snow'
  // 按画面宽度铺密度，4K 屏上也不能只下三滴
  const want = Math.round(width / 7)
  const cap = reduceMotion.value ? 46 : 260
  const n = Math.max(6, Math.min(cap, Math.round(want * (reduceMotion.value ? 0.35 : 1))))
  for (let i = 0; i < n; i++) precip.push(makePrecip(kind, true))
}

function drawPrecip (d) {
  const ctx = canvasCtx
  ctx.globalAlpha = Math.max(0, d.alpha)
  if (d.kind === 'rain') {
    ctx.strokeStyle = '#e6f2ff'
    ctx.lineWidth = d.w
    ctx.beginPath()
    ctx.moveTo(d.x, d.y)
    ctx.lineTo(d.x + d.vx * 0.018, d.y + d.len)
    ctx.stroke()
  } else {
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

function resizeCanvas () {
  const cvs = petalCanvas.value
  if (!cvs) return
  const rect = cvs.getBoundingClientRect()
  width = Math.max(1, rect.width)
  height = Math.max(1, rect.height)
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  cvs.width = Math.round(width * dpr)
  cvs.height = Math.round(height * dpr)
  canvasCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
  seedAmbient()
  seedPrecip()
}

function drawPetal (p, time) {
  const flutter = 1 + Math.sin(time * 4 + p.phase) * 0.22
  const scale = p.scale * flutter
  canvasCtx.save()
  canvasCtx.translate(p.x, p.y)
  canvasCtx.rotate(p.rot)
  canvasCtx.scale(scale, scale)
  canvasCtx.globalAlpha = Math.max(0, p.alpha)
  if (p.depth < 0.6) canvasCtx.filter = 'blur(.55px)'
  canvasCtx.fillStyle = p.hue
  canvasCtx.beginPath()
  canvasCtx.moveTo(0, -p.size)
  canvasCtx.bezierCurveTo(p.size * 0.9, -p.size * 0.85, p.size * 1.08, p.size * 0.25, 0, p.size)
  canvasCtx.bezierCurveTo(-p.size * 1.08, p.size * 0.25, -p.size * 0.9, -p.size * 0.85, 0, -p.size)
  canvasCtx.fill()
  canvasCtx.globalAlpha *= 0.55
  canvasCtx.strokeStyle = '#fff4fa'
  canvasCtx.lineWidth = 0.65
  canvasCtx.beginPath()
  canvasCtx.moveTo(0, -p.size * 0.72)
  canvasCtx.lineTo(0, p.size * 0.65)
  canvasCtx.stroke()
  canvasCtx.restore()
}

function frame (time) {
  if (!lastTime) lastTime = time
  const dt = Math.min(0.04, (time - lastTime) / 1000)
  lastTime = time
  canvasCtx.clearRect(0, 0, width, height)
  const seconds = time / 1000

  for (const p of petals) {
    p.age += dt
    const gust = gusting.value ? 26 : 6
    p.vx += gust * p.depth * dt
    p.vy += (p.ambient ? 2.2 : 17) * p.depth * dt
    p.x += (p.vx + Math.sin(seconds * 1.8 + p.phase) * p.wave) * dt
    p.y += p.vy * dt
    p.rot += p.spin * dt

    if (p.ambient) {
      if (p.y > height + 18 || p.x > width + 28 || p.x < -35) {
        Object.assign(p, makePetal(random(-40, width * 0.7), -18, false))
      }
    } else if (p.age > p.ttl - 1) {
      p.alpha = Math.max(0, p.alpha - dt * 0.72)
    }
    drawPetal(p, seconds)
  }

  petals = petals.filter((p) => p.ambient || (p.age < p.ttl && p.alpha > 0.015 && p.x < width + 180 && p.y < height + 100))

  // 雨 / 雪：同一帧里顺手画掉，多开一个 canvas 只会多一次合成
  for (const d of precip) {
    if (d.kind === 'rain') {
      d.x += d.vx * dt
      d.y += d.vy * dt
      if (d.y > height + 40 || d.x < -80) Object.assign(d, makePrecip('rain', false))
    } else {
      d.x += Math.sin(seconds * d.spin + d.phase) * d.sway * dt
      d.y += d.vy * dt
      if (d.y > height + 14) Object.assign(d, makePrecip('snow', false))
    }
    drawPrecip(d)
  }

  raf = requestAnimationFrame(frame)
}

/* ---------- 生命周期 ---------- */
let stageObserver = null

function syncStage () {
  const el = stageEl.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  stageW.value = rect.width
  stageH.value = rect.height
}

onMounted(() => {
  refreshWallet()
  startTicker()
  reduceMotion.value = !motionEnabled()

  syncStage()
  // 首帧就按容器的真实比例定框，不然会先闪一下默认比例的取景
  vb.value = boxOf(0)
  stageObserver = new ResizeObserver(syncStage)
  if (stageEl.value) stageObserver.observe(stageEl.value)

  const cvs = petalCanvas.value
  canvasCtx = cvs.getContext('2d')
  resizeCanvas()
  resizeObserver = new ResizeObserver(resizeCanvas)
  resizeObserver.observe(cvs)
  raf = requestAnimationFrame(frame)
  window.addEventListener('resize', syncStage)
  window.addEventListener('keydown', onPageKey)
})

function onPageKey (e) {
  if (e.key === 'ArrowLeft') { e.preventDefault(); prevPage() }
  else if (e.key === 'ArrowRight') { e.preventDefault(); nextPage() }
}

onBeforeUnmount(() => {
  if (stageObserver) stageObserver.disconnect()
  if (raf) cancelAnimationFrame(raf)
  if (resizeObserver) resizeObserver.disconnect()
  window.removeEventListener('resize', syncStage)
  window.removeEventListener('keydown', onPageKey)
  clearTimeout(flipTimer)
  clearTimeout(flipTimer2)
  clearTimeout(gustTimer)
})
</script>

<style scoped>
.town-page {
  position: relative;
  z-index: 2;
  width: 100%;
  min-height: 100vh;
  padding: 0 10px 10px;
}
.town {
  position: relative;
  width: min(1600px, 100%);
  height: calc(100svh - 104px);
  min-height: 640px;
  margin: 0 auto;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.7);
  border-radius: 30px;
  background: linear-gradient(180deg, #d3c2e6 0%, #ecd2e2 42%, #fbe6dc 74%, #fff4e7 100%);
  box-shadow: 0 34px 80px -42px rgba(102, 64, 100, 0.55), var(--gloss);
  isolation: isolate;
  /* 昼夜色片：默认透明，等于没这一层。三档只改这一个变量 */
  --sky-tint: transparent;
}
.town--dusk { --sky-tint: rgba(255, 180, 140, 0.18); }
.town--night { --sky-tint: rgba(60, 50, 110, 0.42); }

/* 铺满取景框的色片；比 viewBox 大一圈，
   是为了让 preserveAspectRatio 留出的左右天空条也一起被染色 */
.town__tint {
  transition: fill 0.7s var(--ease);
}
.town--night .town__tint {
  mix-blend-mode: multiply;
}
.town--night .sky__sun { opacity: 0.1; }
.town--dusk .sky__sun { opacity: 0.55; }

/* 夜里的窗：暖黄一块，缩略图上一眼就看得出「屋里有人」 */
.nightlights {
  transition: opacity 0.5s var(--ease);
}
/* 一点点暖色溢光：缩略图缩到 1/4 时，窗格还是「亮」的一小块，而不只是亮色像素 */
.town--night .nightlights {
  filter: drop-shadow(0 0 4px rgba(255, 208, 132, 0.4));
}

/* 天空：右上角一枚很淡的太阳 */
.town__sky {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}
.sky__sun {
  position: absolute;
  top: 6%;
  right: 12%;
  width: 300px;
  height: 300px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 246, 219, 0.85), rgba(255, 246, 219, 0) 68%);
  transition: opacity 0.6s var(--ease);
}

.town__stage {
  position: absolute;
  inset: 0;
  z-index: 1;
  transition: transform 0.5s var(--ease);
  will-change: transform;
}
.town__svg {
  display: block;
  width: 100%;
  height: 100%;
}

/* ---------- 建筑交互 ---------- */
.venue {
  cursor: pointer;
  outline: none;
}
.venue__body {
  transform-box: fill-box;
  transform-origin: center bottom;
  transition: transform 0.35s var(--ease), filter 0.35s var(--ease);
  will-change: transform;
}
.venue.is-hot .venue__body {
  transform: translateY(-7px) scale(1.012);
  /* 悬停抬起时的投影也要跟光照同向（原来是 0/12 的正下方） */
  filter: drop-shadow(9px 6px 12px rgba(86, 48, 78, 0.26));
}
.venue__plaque {
  font-family: var(--font-serif);
  font-weight: 700;
  letter-spacing: 0.02em;
  fill: #6b4560;
  pointer-events: none;
}
.venue__halo {
  transition: opacity 0.35s var(--ease);
}
.venue.is-hot .venue__halo {
  opacity: 0.24;
}
.venue__shadow {
  transition: opacity 0.35s var(--ease);
}
.venue.is-hot .venue__shadow {
  opacity: 0.26;
}
.venue:focus-visible .venue__halo {
  opacity: 0.32;
  stroke: rgba(255, 255, 255, 0.9);
  stroke-width: 2;
}

/* 樱花树：点一下落花 */
.tree {
  cursor: pointer;
  transform-box: fill-box;
  transform-origin: center bottom;
  transition: transform 0.4s var(--ease);
}
.tree:hover { transform: scale(1.03); }
.tree:focus-visible { outline: none; }

.walker__ring {
  transform-box: fill-box;
  transform-origin: center;
  animation: walker-pulse 3s ease-in-out infinite;
}
.walker {
  animation: walker-bob 3.4s ease-in-out infinite;
  transform-box: fill-box;
  transform-origin: center bottom;
}
@keyframes walker-pulse {
  0%, 100% { opacity: 0.35; transform: scale(0.86); }
  50% { opacity: 0.75; transform: scale(1.1); }
}
@keyframes walker-bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2.5px); }
}
.fountain__jet {
  animation: jet-breathe 3.6s ease-in-out infinite;
  transform-box: fill-box;
  transform-origin: center bottom;
}
@keyframes jet-breathe {
  0%, 100% { opacity: 0.5; transform: scaleY(0.9); }
  50% { opacity: 0.85; transform: scaleY(1.08); }
}
.water__shimmer {
  animation: shimmer 6s ease-in-out infinite;
}
@keyframes shimmer {
  0%, 100% { opacity: 0.4; }
  50% { opacity: 0.85; }
}

/* ---------- 建筑名牌（HTML 层） ---------- */

/* ---------- 地图翻页 ---------- */
.town__svg,
.hotspots { transition: opacity .18s ease; }
.is-flipping .town__svg,
.is-flipping .hotspots { opacity: 0; }

.mapnav {
  position: absolute;
  top: 50%;
  z-index: 6;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin-top: -22px;
  border: 1px solid rgba(255, 255, 255, .92);
  border-radius: 50%;
  background: rgba(255, 253, 253, .8);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #7a5570;
  cursor: pointer;
  box-shadow: 0 10px 24px -14px rgba(88, 50, 84, .8);
  transition: transform .25s var(--ease), background .25s;
}
.mapnav svg { width: 20px; height: 20px; }
.mapnav--prev { left: 14px; }
.mapnav--next { right: 14px; }
.mapnav:hover { background: #fff; transform: scale(1.07); }
.mapnav:active { transform: scale(.96); }

.mapdots {
  position: absolute;
  left: 50%;
  bottom: 12px;
  z-index: 6;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 5px 8px;
  border: 1px solid rgba(255, 255, 255, .92);
  border-radius: 999px;
  background: rgba(255, 253, 253, .74);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: 0 12px 26px -18px rgba(88, 50, 84, .7);
  transform: translateX(-50%);
}
.mapdot {
  display: grid;
  gap: 1px;
  padding: 5px 13px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: #8b6f83;
  font: inherit;
  cursor: pointer;
  transition: background .25s, color .25s;
}
.mapdot b { font-size: 11.5px; font-weight: 700; letter-spacing: .1em; }
.mapdot i { font-style: normal; font-size: 7px; letter-spacing: .16em; opacity: .55; }
.mapdot.is-on {
  background: linear-gradient(120deg, var(--sakura-500), var(--sakura-600));
  color: #fff;
  box-shadow: 0 8px 18px -12px rgba(232, 84, 127, .95);
}
.mapdot.is-on i { opacity: .8; }
.mapdots__hint {
  padding: 0 6px 0 4px;
  font-size: 9.5px;
  letter-spacing: .1em;
  color: rgba(140, 110, 130, .62);
}

/* ---------- 昼夜 / 天气开关：左下角两枚小胶囊 ---------- */
.ambience {
  position: absolute;
  z-index: 6;
  left: 18px;
  bottom: 13px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.amb__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px 6px 9px;
  border: 1px solid rgba(255, 255, 255, .86);
  border-radius: 999px;
  background: rgba(255, 252, 253, .7);
  backdrop-filter: blur(12px) saturate(140%);
  -webkit-backdrop-filter: blur(12px) saturate(140%);
  box-shadow: 0 12px 26px -20px rgba(88, 50, 84, .75);
  color: #7d5f75;
  font: inherit;
  cursor: pointer;
  transition: background .25s, transform .25s var(--ease), box-shadow .25s;
}
.amb__btn:hover { transform: translateY(-1px); background: rgba(255, 254, 254, .88); }
.amb__btn:active { transform: translateY(0); }
.amb__btn:focus-visible { outline: 2px solid var(--sakura-500); outline-offset: 3px; }
.amb__dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .7);
  transition: background .4s var(--ease);
}
.amb__btn b { font-size: 11.5px; font-weight: 700; letter-spacing: .04em; }
.amb__btn em {
  font-style: normal;
  font-size: 8px;
  letter-spacing: .14em;
  color: rgba(140, 110, 130, .55);
}

.hotspots {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
}
.hotspot {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 6px 15px 7px;
  border: 1px solid rgba(255, 255, 255, 0.92);
  border-radius: 13px;
  background: rgba(255, 253, 253, 0.9);
  box-shadow: 0 10px 22px -14px rgba(88, 50, 84, 0.8);
  color: #6b4864;
  font: inherit;
  line-height: 1.05;
  cursor: pointer;
  pointer-events: auto;
  transform: translate(-50%, -100%);
  transition: transform 0.28s var(--ease), background 0.28s, box-shadow 0.28s;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  white-space: nowrap;
}
.hotspot__cn {
  font-family: var(--font-serif);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.1em;
}
.hotspot__en {
  font-size: 8px;
  letter-spacing: 0.18em;
  color: rgba(140, 110, 130, 0.7);
}
.hotspot__tail {
  position: absolute;
  left: 50%;
  bottom: -5px;
  width: 8px;
  height: 8px;
  margin-left: -4px;
  border-right: 1px solid rgba(255, 255, 255, 0.9);
  border-bottom: 1px solid rgba(255, 255, 255, 0.9);
  background: inherit;
  transform: rotate(45deg);
  border-radius: 0 0 2px 0;
}
.hotspot.is-hot {
  transform: translate(-50%, calc(-100% - 6px));
  background: linear-gradient(120deg, #c9658f, #8a6bb4);
  border-color: rgba(255, 255, 255, 0.6);
  box-shadow: 0 16px 30px -16px rgba(112, 52, 104, 0.9);
  color: #fffbff;
}
.hotspot.is-hot .hotspot__en { color: rgba(255, 245, 252, 0.75); }
.hotspot.is-hot .hotspot__tail { border-color: rgba(255, 255, 255, 0.5); }
.hotspot:focus-visible {
  outline: 2px solid var(--sakura-500);
  outline-offset: 4px;
}

/* ---------- 钱包胶囊 ---------- */
.town__wallet {
  position: absolute;
  z-index: 6;
  top: 16px;
  right: 18px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(255, 252, 253, 0.82);
  backdrop-filter: blur(16px) saturate(150%);
  -webkit-backdrop-filter: blur(16px) saturate(150%);
  border: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 14px 30px -22px rgba(102, 64, 100, 0.8);
}
.tw__coin {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
  font-weight: 700;
  color: #8a5f27;
  font-variant-numeric: tabular-nums;
}
.tw__coin i {
  width: 17px;
  height: 17px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  font-style: normal;
  font-size: 9.5px;
  color: #7a5a24;
  background: radial-gradient(circle at 34% 28%, #fff4d4, #f0c976 58%, #d9a94f);
}
.tw__sep { width: 1px; height: 14px; background: rgba(140, 110, 130, 0.18); }
.tw__energy { display: inline-flex; align-items: baseline; gap: 3px; font-variant-numeric: tabular-nums; }
.tw__energy b { font-size: 13px; color: #6b4864; }
.tw__energy i { font-style: normal; font-size: 10px; color: rgba(140, 110, 130, 0.7); }
.tw__energy em { font-style: normal; font-size: 9px; letter-spacing: 0.1em; color: rgba(140, 110, 130, 0.6); margin-left: 2px; }
.tw__mood { display: inline-flex; align-items: baseline; gap: 4px; font-variant-numeric: tabular-nums; }
.tw__mood b { font-size: 13px; transition: color .4s var(--ease); }
.tw__mood em { font-style: normal; font-size: 9px; letter-spacing: 0.06em; color: rgba(140, 110, 130, 0.6); white-space: nowrap; }

/* ---------- 花瓣层 ---------- */
.town__petals {
  position: absolute;
  inset: 0;
  z-index: 5;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

/* ---------- 文案：左上角一块玻璃卡，压在天空上 ---------- */
.town__intro {
  position: absolute;
  z-index: 6;
  top: 20px;
  left: 20px;
  width: 272px;
  padding: 19px 20px 17px;
  border: 1px solid rgba(255, 255, 255, 0.88);
  border-radius: 22px;
  background: rgba(255, 252, 253, 0.74);
  backdrop-filter: blur(16px) saturate(150%);
  -webkit-backdrop-filter: blur(16px) saturate(150%);
  box-shadow: 0 22px 46px -30px rgba(96, 58, 92, 0.85), var(--gloss);
  color: #503e5d;
}
.town__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 12px;
  color: #825a85;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.18em;
}
.town__eyebrow span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #d67eac;
  box-shadow: 0 0 0 5px rgba(255, 223, 237, 0.34);
}
.town__intro h1 {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 26px;
  font-weight: 500;
  line-height: 1.34;
  letter-spacing: 0.02em;
  color: #4d395b;
}
.town__intro h1 em {
  font-style: normal;
  background: linear-gradient(110deg, #77517c, #ba6f9a);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}
.town__lede {
  margin: 12px 0 0;
  color: rgba(82, 61, 91, 0.74);
  font-size: 11.5px;
  line-height: 1.85;
}

/* ---------- 属性速览 ---------- */
.town__stats {
  margin-top: 15px;
  padding-top: 12px;
  border-top: 1px dashed rgba(150, 110, 132, .22);
}
.town__stats-title { margin: 0; font-size: 10px; letter-spacing: .08em; color: var(--ink-soft); }
.town__stats-title b { font-family: var(--font-serif); font-size: 12px; color: var(--sakura-700); letter-spacing: .04em; }
.town__stats-list {
  list-style: none;
  margin: 9px 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px 10px;
}
.town__stats-list li {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  font-size: 9px;
  color: var(--ink-soft);
}
.town__stats-dot { width: 5px; height: 5px; border-radius: 50%; flex: none; }
.town__stats-list em { font-style: normal; white-space: nowrap; letter-spacing: .02em; }
.town__stats-list b {
  margin-left: 2px;
  font-size: 9.5px;
  font-weight: 600;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}
.town__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 15px; }
.town__primary,
.town__secondary {
  height: 36px;
  border-radius: 999px;
  font: inherit;
  font-size: 11.5px;
  cursor: pointer;
  transition: transform 0.25s var(--ease), box-shadow 0.25s, background 0.25s;
}
.town__primary {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 0 15px;
  border: 0;
  background: linear-gradient(120deg, #d780ac, #9a78bd);
  color: #fff9fc;
  box-shadow: 0 14px 30px -18px rgba(141, 78, 126, 0.8);
}
.town__primary svg { width: 14px; height: 14px; transition: transform 0.25s; }
.town__primary:hover { transform: translateY(-2px); box-shadow: 0 18px 34px -18px rgba(141, 78, 126, 0.9); }
.town__primary:hover svg { transform: translateX(3px); }
.town__secondary {
  padding: 0 13px;
  border: 1px solid rgba(160, 107, 143, 0.28);
  background: rgba(255, 247, 251, 0.5);
  color: #815879;
}
.town__secondary:hover { transform: translateY(-2px); background: rgba(255, 249, 252, 0.85); }
.town__click-hint {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 12px 0 0;
  color: rgba(115, 78, 111, 0.62);
  font-size: 10px;
  letter-spacing: 0.04em;
}
.town__click-hint span { color: #c17ca5; animation: hint-pulse 2.8s ease-in-out infinite; }
@keyframes hint-pulse {
  50% { transform: rotate(45deg) scale(1.15); opacity: 0.55; }
}
.town__foot {
  position: absolute;
  z-index: 6;
  right: 26px;
  bottom: 16px;
  margin: 0;
  color: rgba(120, 78, 112, 0.5);
  font-size: 8px;
  letter-spacing: 0.2em;
}
/* 四角压暗：让视线落在中间的小岛上 */
.town__vig {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  background: radial-gradient(120% 90% at 50% 42%, rgba(255, 255, 255, 0) 46%, rgba(126, 92, 122, 0.14) 100%);
}

/* ---------- 小笔记本（仍然是电脑端，只是窗口窄一点） ---------- */
@media (max-width: 1180px) {
  .town__intro { width: 250px; padding: 17px 18px 16px; }
  .town__intro h1 { font-size: 24px; }
  .town__lede { font-size: 11px; }
}

/* 动效关闭态由 <html class="no-motion"> 驱动，见 composables/useMotion.js */
html.no-motion .walker,
html.no-motion .walker__ring,
html.no-motion .fountain__jet,
html.no-motion .water__shimmer,
html.no-motion .town__click-hint span { animation: none; }
html.no-motion .town__stage { transition: none; transform: none !important; }
html.no-motion .venue__body { transition: none; }
</style>

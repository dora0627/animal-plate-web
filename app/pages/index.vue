<script setup lang="ts">
import type { Kind, Report } from '#shared/utils/options'
import { SHELTERS, type Shelter } from '#shared/utils/shelters'

const { data: reports, error } = await useFetch<Report[]>('/api/reports', { key: 'map-reports', default: () => [] })
const demo = useDemo()
const kind = ref<Kind | null>(null), showDone = ref(false), showShelters = ref(true)
const shown = computed(() => reports.value.filter((r) => (!kind.value || r.kind === kind.value) && (showDone.value || r.status !== 'done')))
const picked = ref<{ report?: Report; shelter?: Shelter } | null>(null)
watch([shown, showShelters], () => { picked.value = null })
const map = ref(), { busy, error: locateError, locate } = useLocate()
const near = () => locate((a, b) => map.value?.go(a, b, 15, true))
function open(r: Report) { picked.value = { report: r }; map.value?.go(r.lat, r.lng, 15) }
</script>
<template>
  <div class="wrap">
    <h1 class="sr">動物通報地圖</h1>
    <aside>
      <h2>最近的通報</h2>
      <p v-if="demo" class="dim">展示版：這些是示範資料，不是真的通報。</p>
      <p v-if="error" class="error">通報載入失敗，請重新整理</p>
      <p v-else-if="!shown.length" class="dim">{{ reports.length ? '沒有符合篩選條件的通報。' : '還沒有人通報。看到需要幫忙的動物，就從上方的「通報」開始。' }}</p>
      <div class="rows"><button v-for="r in shown" :key="r.id" type="button" :class="{ on: picked?.report?.id === r.id }" @click="open(r)">
        <span class="ic" :style="{ color: `var(--${r.status})` }"><AppIcon :name="r.animal" :size="26" /></span>
        <span><b>{{ KINDS[r.kind] }}・{{ ANIMALS[r.animal] }}</b><small>{{ r.place || when(r.createdAt) }}</small></span>
      </button></div>
    </aside>
    <div class="mapbox">
      <AnimalMap ref="map" :reports="shown" :shelters="showShelters ? SHELTERS : []" :selected="picked?.report?.id" @report="picked = { report: $event }" @shelter="picked = { shelter: $event }" @blank="picked = null" />
      <div class="filters" role="group" aria-label="篩選地圖">
        <button v-for="(label, k) in KINDS" :key="k" type="button" class="chip" :aria-pressed="kind === k" @click="kind = kind === k ? null : k">{{ label }}</button>
        <button type="button" class="chip" :aria-pressed="showDone" @click="showDone = !showDone">含已完成</button>
        <button type="button" class="chip" :aria-pressed="showShelters" @click="showShelters = !showShelters">收容所</button>
      </div>
      <button type="button" class="near" :disabled="busy" aria-label="移到我的位置" title="移到我的位置" @click="near"><AppIcon name="locate" /></button>
      <p v-if="demo" class="demo-tag">展示版・示範資料</p>
      <p v-if="locateError" class="toast" role="alert">{{ locateError }}</p>
      <section v-if="picked" class="sheet" aria-live="polite">
        <button type="button" class="x" aria-label="關閉" @click="picked = null"><AppIcon name="close" /></button>
        <ReportRow v-if="picked.report" :report="picked.report" />
        <div v-else-if="picked.shelter" class="shelter">
          <h2>{{ picked.shelter.name }}</h2>
          <p class="dim">{{ picked.shelter.address || '地址待確認，請用地圖導航' }}</p>
          <a class="btn" :href="`https://www.google.com/maps/dir/?api=1&destination=${picked.shelter.lat},${picked.shelter.lng}`" target="_blank" rel="noopener"><AppIcon name="go" />導航</a>
        </div>
      </section>
    </div>
  </div>
</template>
<style scoped>
.wrap { display: grid; grid-template-columns: 330px 1fr; height: calc(100dvh - var(--bar)); }
aside { overflow-y: auto; padding: 20px 14px; background: #fff; } aside h2, aside > p { padding: 0 8px 8px; }
.rows { display: grid; gap: 2px; } .rows button { display: flex; gap: 12px; align-items: center; text-align: left; padding: 9px 8px; border: 0; border-radius: 12px; background: none; }
.rows button:hover, .rows .on { background: var(--yellow-soft); } .rows b { display: block; font: 1.02rem var(--display); } .rows small { color: var(--dim); } .rows span:last-child { min-width: 0; }
.ic { display: grid; place-items: center; width: 44px; height: 44px; flex: none; border-radius: 50%; background: var(--peri-soft); }
.mapbox { position: relative; min-width: 0; }
.filters { position: absolute; z-index: 500; inset: 12px 0 auto; display: flex; gap: 8px; padding: 0 12px 6px; overflow-x: auto; scrollbar-width: none; }
.filters .chip { flex: none; border-color: transparent; box-shadow: 0 1px 4px rgb(51 36 74 / .25); }
.near { position: absolute; z-index: 500; right: 10px; bottom: 104px; display: grid; place-items: center; width: 48px; height: 48px; border: 0; border-radius: 50%; background: #fff; color: var(--action); box-shadow: 0 1px 5px rgb(51 36 74 / .35); }
.toast { position: absolute; z-index: 600; left: 50%; top: 66px; translate: -50%; width: max-content; max-width: calc(100% - 24px); padding: 10px 16px; border-radius: 12px; background: var(--ink); color: #fff; }
.demo-tag { display: none; position: absolute; z-index: 500; left: 10px; bottom: 26px; padding: 5px 12px; border-radius: 999px; background: var(--yellow); font-size: .88rem; }
.sheet { position: absolute; z-index: 700; left: 14px; bottom: 14px; width: min(400px, calc(100% - 90px)); border-radius: 20px; background: #fff; box-shadow: 0 4px 18px rgb(51 36 74 / .28); }
.x { position: absolute; top: 6px; right: 6px; display: grid; place-items: center; width: 40px; height: 40px; border: 0; background: none; } .sheet :deep(.row) { padding-right: 44px; }
.shelter { display: grid; gap: 8px; justify-items: start; padding: 18px 48px 18px 18px; }
@media (max-width: 860px) { .wrap { grid-template-columns: 1fr; } aside { display: none; } .demo-tag { display: block; } }
@media (max-width: 700px) {
  .wrap { height: calc(100dvh - var(--bar) - 62px - env(safe-area-inset-bottom)); }
  .sheet { left: 10px; bottom: 24px; width: calc(100% - 20px); }
}
</style>

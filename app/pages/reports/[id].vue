<script setup lang="ts">
import type { Report, ReportUpdate, Status } from '#shared/utils/options'
const route = useRoute(), me = useMe()
const { data: r, error, refresh } = await useFetch<Report & { updates: ReportUpdate[] }>(`/api/reports/${route.params.id}`)
if (error.value || !r.value) throw createError({ statusCode: error.value?.statusCode || 404, message: '找不到這筆通報', fatal: true })
useHead({ title: () => (r.value ? `${KINDS[r.value.kind]}・${ANIMALS[r.value.animal]}` : '通報') })
const next = ref<Status>(r.value.status), note = ref(''), busy = ref(false), problem = ref('')
async function act(fn: () => Promise<unknown>) {
  busy.value = true; problem.value = ''
  try { await fn() } catch (e) { problem.value = errorText(e) } finally { busy.value = false }
}
const save = () => act(async () => { await $fetch(`/api/reports/${r.value!.id}`, { method: 'PATCH', body: { status: next.value, note: note.value } }); note.value = ''; await refresh() })
const remove = () => confirm('確定要刪除這筆通報嗎？刪掉就救不回來了。') && act(async () => { await $fetch(`/api/reports/${r.value!.id}`, { method: 'DELETE' }); await navigateTo('/reports') })
</script>
<template>
  <article v-if="r" class="page stack">
    <p v-if="route.query.new" class="thanks">通報送出了，謝謝你幫忙！</p>
    <img v-if="r.photo" class="photo" :src="photoUrl(r.photo)" :alt="`${ANIMALS[r.animal]}的照片`">
    <header><h1>{{ KINDS[r.kind] }}・{{ ANIMALS[r.animal] }}</h1><StatusTag :status="r.status" /></header>
    <p v-if="r.description" class="desc">{{ r.description }}</p>
    <p class="dim">{{ r.reporter }} 於 {{ when(r.createdAt) }} 通報<template v-if="r.place">,地點在{{ r.place }}</template></p>
    <div class="map"><AnimalMap :reports="[r]" :center="[r.lat, r.lng]" :zoom="16" still /></div>
    <a class="btn plain" :href="`https://www.google.com/maps/dir/?api=1&destination=${r.lat},${r.lng}`" target="_blank" rel="noopener"><AppIcon name="go" />導航到這裡</a>
    <section class="card"><h2>處理進度</h2>
      <ol><li v-for="(u, i) in r.updates" :key="i" :style="{ '--c': `var(--${u.status})` }"><b>{{ i ? STATUSES[u.status] : '收到通報' }}</b><span class="dim">{{ when(u.at) }}・{{ u.by }}</span><p v-if="u.note">{{ u.note }}</p></li></ol>
    </section>
    <form v-if="me?.role === 'admin'" class="card stack" @submit.prevent="save"><h2>更新狀態</h2>
      <div class="chips"><label v-for="(label, k) in STATUSES" :key="k" class="chip"><input v-model="next" class="sr" type="radio" name="status" :value="k">{{ label }}</label></div>
      <label class="field"><span>說明（選填，會公開）</span><textarea v-model="note" rows="2" maxlength="300" /></label>
      <button class="btn" :disabled="busy">儲存</button>
    </form>
    <p v-if="problem" class="error" role="alert">{{ problem }}</p>
    <button v-if="r.mine || me?.role === 'admin'" type="button" class="btn danger" :disabled="busy" @click="remove"><AppIcon name="trash" />刪除通報</button>
  </article>
</template>
<style scoped>
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 16px; }
.photo { width: 100%; max-height: 460px; object-fit: contain; border-radius: var(--round); background: var(--ink); } .desc { white-space: pre-wrap; overflow-wrap: anywhere; font-size: 1.08rem; }
.thanks { padding: 12px 18px; border-radius: 12px; background: var(--yellow); font: 1.1rem var(--display); }
.map { height: 240px; border-radius: var(--round); overflow: hidden; }
ol { list-style: none; margin: 14px 0 0; padding: 0; } li { position: relative; display: grid; padding: 0 0 18px 28px; } li:last-child { padding-bottom: 0; }
li::before { content: ''; position: absolute; left: 3px; top: 7px; width: 13px; height: 13px; border-radius: 50%; background: var(--c); } li:not(:last-child)::after { content: ''; position: absolute; left: 8.500px; top: 24px; bottom: -4px; width: 2px; background: var(--line); }
</style>

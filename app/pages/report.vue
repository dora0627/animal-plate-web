<script setup lang="ts">
import type { Animal, Kind } from '#shared/utils/options'
definePageMeta({ middleware: 'auth' })
useHead({ title: '我要通報' })
const animal = ref<Animal>(), kind = ref<Kind>(), description = ref(''), place = ref(''), photo = ref<File | null>(null), preview = ref('')
const spot = ref<[number, number] | null>(null), map = ref(), sending = ref(false), error = ref('')
const { busy, error: locateError, locate } = useLocate()
const useMine = () => locate((a, b) => { map.value?.go(a, b, 17); spot.value = [a, b] })
// 要放大到看得出街道才算標好位置,避免沒動過地圖就送出
const moved = (a: number, b: number) => { if (map.value) spot.value = [a, b] }

function pick(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  photo.value = f
  if (preview.value) URL.revokeObjectURL(preview.value)
  preview.value = URL.createObjectURL(f)
}
onBeforeUnmount(() => preview.value && URL.revokeObjectURL(preview.value))
/** 先縮小再上傳,用行動網路也快。縮不了就傳原檔,由伺服器處理 */
async function shrink(f: File): Promise<Blob> {
  try {
    const img = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(img.width, img.height))
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * k), height: Math.round(img.height * k) })
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    return (await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.85))) || f
  } catch { return f }
}
watch([animal, kind, spot], () => { error.value = '' })
async function send() {
  error.value = !animal.value ? '請選擇動物種類' : !kind.value ? '請選擇狀況' : !spot.value ? '請在地圖上標出位置' : ''
  if (error.value || sending.value) return
  sending.value = true
  try {
    const form = new FormData()
    for (const [k, v] of Object.entries({ animal: animal.value!, kind: kind.value!, description: description.value, place: place.value, lat: String(spot.value![0]), lng: String(spot.value![1]) })) form.append(k, v)
    if (photo.value) form.append('photo', await shrink(photo.value), 'photo.jpg')
    const { id } = await $fetch<{ id: string }>('/api/reports', { method: 'POST', body: form })
    await navigateTo(`/reports/${id}?new=1`)
  } catch (e) { error.value = errorText(e) } finally { sending.value = false }
}
</script>
<template>
  <form class="page stack" novalidate @submit.prevent="send">
    <h1>看到什麼動物？</h1>
    <label class="photo" :class="{ has: preview }">
      <input class="sr" type="file" accept="image/*" @change="pick">
      <img v-if="preview" :src="preview" alt="你選的照片">
      <span><AppIcon name="camera" :size="preview ? 22 : 36" />{{ preview ? '換一張' : '拍照或選照片' }}</span>
    </label>
    <fieldset><legend>動物種類</legend>
      <div class="animals"><label v-for="(label, k) in ANIMALS" :key="k"><input v-model="animal" class="sr" type="radio" name="animal" :value="k"><AppIcon :name="k" :size="34" />{{ label }}</label></div>
    </fieldset>
    <fieldset><legend>狀況</legend>
      <div class="chips"><label v-for="(label, k) in KINDS" :key="k" class="chip"><input v-model="kind" class="sr" type="radio" name="kind" :value="k">{{ label }}</label></div>
      <p v-if="kind === 'injured'" class="tip">情況緊急請直接撥 <a href="tel:1959">1959 動保專線</a>,這裡的通報不會即時派人。</p>
    </fieldset>
    <fieldset><legend>位置</legend>
      <div class="where">
        <AnimalMap ref="map" @moved="moved" />
        <AppIcon name="pin" :size="46" class="center" />
        <button type="button" class="btn plain" :disabled="busy" @click="useMine"><AppIcon name="locate" />{{ busy ? '定位中…' : '用我的位置' }}</button>
      </div>
      <p class="dim" :class="{ ok: spot }">{{ spot ? '位置標好了，移動地圖可以微調。' : '移動地圖，讓圖釘對準看到動物的地方。' }}</p>
      <p v-if="locateError" class="error" role="alert">{{ locateError }}</p>
    </fieldset>
    <label class="field"><span>附近地標（選填）</span><input v-model="place" :maxlength="PLACE_MAX" placeholder="例：中山公園東側入口"></label>
    <label class="field"><span>補充說明（選填）</span><textarea v-model="description" rows="4" :maxlength="DESCRIPTION_MAX" placeholder="外觀、傷勢、往哪個方向移動" /></label>
    <p class="dim">通報的照片、位置和你的暱稱會公開，請不要拍到別人的臉或車牌。</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <button class="btn" :disabled="sending">{{ sending ? '送出中…' : '送出通報' }}</button>
  </form>
</template>
<style scoped>
fieldset { border: 0; margin: 0; padding: 0; min-width: 0; display: grid; gap: 10px; } legend { padding: 0 0 10px; }
.photo { position: relative; display: grid; place-items: center; min-height: 190px; border-radius: var(--round); overflow: hidden; background: var(--yellow); cursor: pointer; font: 1.15rem var(--display); }
.photo:has(:focus-visible) { outline: 3px solid var(--action); outline-offset: 2px; }
.photo span { display: grid; justify-items: center; gap: 6px; } .photo img { width: 100%; max-height: 360px; object-fit: cover; }
.photo.has span { position: absolute; right: 12px; bottom: 12px; display: flex; align-items: center; padding: 8px 16px; border-radius: 999px; background: #fff; font-size: 1rem; }
.animals { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.animals label { position: relative; display: grid; justify-items: center; gap: 4px; padding: 14px 4px 10px; border-radius: var(--round); background: #fff; border: 2px solid transparent; cursor: pointer; text-align: center; line-height: 1.35; }
.animals label:has(:checked) { border-color: var(--ink); background: var(--yellow-soft); } .animals label:has(:focus-visible) { outline: 3px solid var(--action); }
.tip { padding: 12px 16px; border-radius: 12px; background: #ffe9df; }
.where { position: relative; height: 320px; border-radius: var(--round); overflow: hidden; background: #dfe7e0; }
.center { position: absolute; z-index: 500; left: 50%; top: 50%; translate: -50% -92%; color: var(--open); pointer-events: none; filter: drop-shadow(0 2px 2px rgb(0 0 0 / .35)); }
.where .btn { position: absolute; z-index: 500; left: 12px; bottom: 12px; min-height: 44px; padding: 0 16px; }
</style>

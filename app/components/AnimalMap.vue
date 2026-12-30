<script setup lang="ts">
import type * as Leaflet from 'leaflet'
import type { Report } from '#shared/utils/options'
import type { Shelter } from '#shared/utils/shelters'
import { ICONS } from '~/utils/icons'

const props = defineProps<{ reports?: Report[]; shelters?: Shelter[]; center?: [number, number]; zoom?: number; selected?: string | null; still?: boolean }>()
const emit = defineEmits<{ report: [Report]; shelter: [Shelter]; blank: []; moved: [number, number] }>()
const el = ref<HTMLElement>()
// Leaflet 只能在瀏覽器執行,掛載後才載入
let L: typeof Leaflet, map: Leaflet.Map | undefined, reportLayer: Leaflet.LayerGroup, shelterLayer: Leaflet.LayerGroup, dot: Leaflet.Marker | undefined, gone = false
const markers = new Map<string, Leaflet.Marker>()

const icon = (name: string, cls: string, color: string, size: number, inner: number) => L.divIcon({
  className: '', iconSize: [size, size], iconAnchor: cls ? [size / 2, size / 2] : [size / 2, size * 1.2],
  html: `<div class="pin ${cls}" style="--c:${color}"><svg width="${inner}" height="${inner}" viewBox="0 0 24 24" fill="currentColor"><path d="${ICONS[name]}"/></svg></div>`,
})
function draw() {
  reportLayer.clearLayers(); markers.clear()
  for (const r of props.reports ?? []) {
    const m = L.marker([r.lat, r.lng], { icon: icon(r.animal, '', `var(--${r.status})`, 42, 22), alt: `${KINDS[r.kind]},${ANIMALS[r.animal]}`, zIndexOffset: 500 }).on('click', () => emit('report', r))
    markers.set(r.id, m); reportLayer.addLayer(m)
  }
  shelterLayer.clearLayers()
  for (const s of props.shelters ?? []) shelterLayer.addLayer(L.marker([s.lat, s.lng], { icon: icon('shelter', 'shelter', '', 28, 18), alt: s.name }).on('click', () => emit('shelter', s)))
  mark()
}
const mark = () => markers.forEach((m, id) => m.getElement()?.classList.toggle('on', id === props.selected))
onMounted(async () => {
  const mod = await import('leaflet')
  if (gone) return
  L = (mod as any).default ?? mod
  const m = map = L.map(el.value!, { zoomControl: false, attributionControl: false, dragging: !props.still, scrollWheelZoom: !props.still, maxBounds: [[20, 116], [28, 125]], minZoom: 6 }).setView(props.center ?? [23.75, 120.95], props.zoom ?? 8)
  if (!props.still) L.control.zoom({ position: 'bottomright' }).addTo(m)
  L.control.attribution({ prefix: false }).addTo(m)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m)
  shelterLayer = L.layerGroup().addTo(m); reportLayer = L.layerGroup().addTo(m)
  m.on('click', () => emit('blank'))
  m.on('moveend', () => { const c = m.getCenter(); emit('moved', c.lat, c.lng) })
  draw()
})
onBeforeUnmount(() => { gone = true; map?.remove() })
watch(() => [props.reports, props.shelters], () => map && draw())
watch(() => props.selected, () => map && mark())
defineExpose({
  go(lat: number, lng: number, zoom = 16, me = false) {
    if (!map) return
    map.setView([lat, lng], zoom)
    if (me) { dot?.remove(); dot = L.marker([lat, lng], { interactive: false, icon: L.divIcon({ className: '', html: '<div class="me-dot"></div>', iconSize: [18, 18] }) }).addTo(map) }
  },
})
</script>
<template><div ref="el" class="map" /></template>
<style scoped>.map { width: 100%; height: 100%; isolation: isolate; }</style>

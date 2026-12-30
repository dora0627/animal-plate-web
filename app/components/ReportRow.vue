<script setup lang="ts">
import type { Report } from '#shared/utils/options'
defineProps<{ report: Report }>()
</script>
<template>
  <NuxtLink :to="`/reports/${report.id}`" class="row">
    <img v-if="report.photo" :src="photoUrl(report.photo, true)" alt="" width="84" height="84" loading="lazy">
    <span v-else class="none"><AppIcon :name="report.animal" :size="38" /></span>
    <span class="txt">
      <b>{{ KINDS[report.kind] }}・{{ ANIMALS[report.animal] }}</b>
      <span class="desc">{{ report.place || report.description || '沒有補充說明' }}</span>
      <span class="meta"><StatusTag :status="report.status" /><span class="dim">{{ when(report.createdAt) }}</span></span>
    </span>
  </NuxtLink>
</template>
<style scoped>
.row { display: flex; gap: 14px; padding: 12px; border-radius: var(--round); background: #fff; color: inherit; text-decoration: none; }
.row:hover { background: var(--yellow-soft); }
img, .none { width: 84px; height: 84px; flex: none; border-radius: 12px; object-fit: cover; } .none { display: grid; place-items: center; background: var(--peri-soft); color: #4d5fd1; }
.txt { display: grid; align-content: center; min-width: 0; } b { font: 1.08rem var(--display); }
.desc { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .meta { display: flex; gap: 12px; flex-wrap: wrap; font-size: .92rem; }
</style>

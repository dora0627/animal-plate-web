<script setup lang="ts">
import type { Report } from '#shared/utils/options'
useHead({ title: '通報列表' })
const me = useMe(), route = useRoute()
const status = computed(() => (isStatus(route.query.status) ? route.query.status : undefined)), mine = computed(() => (me.value && route.query.mine === '1' ? '1' : undefined))
const { data: reports, error, status: load } = await useFetch<Report[]>('/api/reports', { query: { status, mine }, default: () => [] })
const go = (q: Record<string, string | undefined>) => navigateTo({ query: { status: status.value, mine: mine.value, ...q } }, { replace: true })
</script>
<template>
  <div class="page stack">
    <h1>通報列表</h1>
    <div class="chips" role="group" aria-label="篩選">
      <button type="button" class="chip" :aria-pressed="!status" @click="go({ status: undefined })">全部</button>
      <button v-for="(label, k) in STATUSES" :key="k" type="button" class="chip" :aria-pressed="status === k" @click="go({ status: k })">{{ label }}</button>
      <button v-if="me" type="button" class="chip" :aria-pressed="!!mine" @click="go({ mine: mine ? undefined : '1' })">我的通報</button>
    </div>
    <p v-if="error" class="error">載入失敗，請重新整理</p>
    <div v-else-if="!reports.length && load !== 'pending'" class="card stack empty"><p>這裡還沒有通報。</p><NuxtLink to="/report" class="btn">我要通報</NuxtLink></div>
    <div v-else class="list"><ReportRow v-for="r in reports" :key="r.id" :report="r" /></div>
  </div>
</template>
<style scoped>.list { display: grid; gap: 10px; } .empty { justify-items: center; padding: 36px 20px; }</style>

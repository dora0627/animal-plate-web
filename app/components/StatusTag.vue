<script setup lang="ts">
import type { Status } from '#shared/utils/options'
defineProps<{ status: Status }>()
</script>
<template><span class="tag" :style="{ '--c': `var(--${status})` }">{{ STATUSES[status] }}</span></template>
<style scoped>.tag { display: inline-flex; align-items: center; gap: 7px; color: var(--c); font-weight: 600; font-size: .92rem; white-space: nowrap; } .tag::before { content: ''; width: 9px; height: 9px; border-radius: 50%; background: var(--c); }</style>

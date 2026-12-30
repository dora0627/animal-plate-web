<script setup lang="ts">
defineProps<{ title: string }>()
</script>
<template><div class="auth"><img src="/logo.svg" alt="Animal Plate:趴在木牌上的貓和蜥蜴" width="190" height="190"><div class="card stack"><h1>{{ title }}</h1><slot /></div></div></template>
<style scoped>.auth { min-height: calc(100dvh - var(--bar)); display: grid; justify-items: center; align-content: start; gap: 18px; padding: 28px 16px 110px; background: var(--peri); } .card { width: 100%; max-width: 420px; padding: 26px 24px; } :deep(form) { display: grid; gap: 16px; }</style>

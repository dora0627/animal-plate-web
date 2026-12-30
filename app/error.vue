<script setup lang="ts">
const props = defineProps<{ error: { statusCode: number; message: string } }>()
const lost = computed(() => props.error.statusCode === 404)
</script>
<template><div class="e"><img src="/logo.svg" alt="" width="220" height="220"><h1>{{ lost ? '這裡什麼動物都沒有' : '網站出了點問題' }}</h1><p>{{ lost ? '這個頁面不存在，或通報已經被刪除。' : '請稍後再試一次。' }}</p><button class="btn" @click="clearError({ redirect: '/' })">回到地圖</button></div></template>
<style scoped>.e { min-height: 100dvh; display: grid; justify-items: center; align-content: center; gap: 14px; padding: 20px; background: var(--peri); text-align: center; }</style>

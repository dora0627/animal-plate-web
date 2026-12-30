<script setup lang="ts">
import { ICONS } from '~/utils/icons'
defineProps<{ name: string; size?: number }>()
</script>
<template><svg :width="size || 24" :height="size || 24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="ICONS[name] || ICONS.other" /></svg></template>

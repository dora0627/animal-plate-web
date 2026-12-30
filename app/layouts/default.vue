<script setup lang="ts">
const me = useMe(), route = useRoute(), demo = useDemo()
async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
  clearNuxtData()
  me.value = null
  await navigateTo('/')
}
async function resetDemo() {
  if (!confirm('要清掉你在這個瀏覽器裡新增的通報，回到最初的示範資料嗎？')) return
  const { clearDemo } = await import('~/utils/demo-api')
  clearDemo()
  location.reload()
}
</script>
<template>
  <div class="shell">
    <header>
      <NuxtLink to="/" class="brand"><img src="/icon.svg" alt="" width="44" height="44"><span>動物通報平台</span></NuxtLink>
      <nav aria-label="主選單">
        <NuxtLink to="/"><AppIcon name="map" /><span>地圖</span></NuxtLink>
        <NuxtLink to="/report" class="add"><AppIcon name="plus" :size="28" /><span>通報</span></NuxtLink>
        <NuxtLink to="/reports"><AppIcon name="list" /><span>列表</span></NuxtLink>
      </nav>
      <div class="who">
        <template v-if="me"><span class="name">{{ me.name }}</span><button type="button" title="登出" aria-label="登出" @click="logout"><AppIcon name="logout" /></button></template>
        <NuxtLink v-else :to="{ path: '/login', query: route.path === '/' || route.path === '/login' ? {} : { redirect: route.fullPath } }"><AppIcon name="user" />登入</NuxtLink>
      </div>
    </header>
    <main><slot /></main>
    <p v-if="demo && route.path !== '/'" class="demo">這是展示版：通報只存在你的瀏覽器，不會送到任何單位。<button type="button" @click="resetDemo">清除並重來</button></p>
  </div>
</template>
<style scoped>
header { position: sticky; top: 0; z-index: 1100; display: flex; align-items: center; gap: 20px; height: var(--bar); padding: 0 16px; background: var(--yellow); }
.brand { display: flex; align-items: center; gap: 10px; color: var(--ink); text-decoration: none; font: 1.25rem var(--display); white-space: nowrap; }
nav { display: flex; gap: 4px; }
nav a { display: flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 14px; border-radius: 999px; color: var(--ink); text-decoration: none; font-family: var(--display); }
nav a.router-link-exact-active { background: rgb(51 36 74 / .12); }
.who { margin-left: auto; display: flex; align-items: center; gap: 6px; min-width: 0; }
.who .name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.who a, .who button { display: flex; align-items: center; gap: 6px; min-height: 44px; min-width: 44px; justify-content: center; border: 0; background: none; color: var(--ink); text-decoration: none; white-space: nowrap; }
main { flex: 1; } .shell { display: flex; flex-direction: column; min-height: 100dvh; }
.demo { padding: 14px 16px; background: var(--yellow-soft); text-align: center; } .demo button { min-height: 36px; border: 0; background: none; color: var(--action); text-decoration: underline; }
@media (max-width: 700px) {
  .demo { padding-bottom: calc(100px + env(safe-area-inset-bottom)); }
  nav { position: fixed; inset: auto 0 0; z-index: 1100; justify-content: space-around; gap: 0; background: #fff; border-top: 1px solid var(--line); padding: 4px 12px calc(4px + env(safe-area-inset-bottom)); }
  nav a { flex-direction: column; gap: 0; font-size: .82rem; padding: 4px 22px; min-width: 84px; justify-content: center; }
  nav a.router-link-exact-active { background: none; color: var(--action); }
  nav .add { background: var(--action) !important; color: #fff !important; border-radius: 20px; margin-top: -20px; padding: 6px 24px 8px; border: 4px solid #fff; }
}
</style>

<script setup lang="ts">
useHead({ title: '登入' })
const route = useRoute(), email = ref(''), password = ref(''), error = ref(''), busy = ref(false)
const demo = useDemo()
async function tryAs(role: string) {
  useMe().value = await $fetch<any>('/api/auth/login', { method: 'POST', body: { role } })
  clearNuxtData()
  await navigateTo(safeRedirect(route.query.redirect))
}
async function go() {
  busy.value = true; error.value = ''
  try { useMe().value = await $fetch<any>('/api/auth/login', { method: 'POST', body: { email: email.value, password: password.value } }); clearNuxtData(); await navigateTo(safeRedirect(route.query.redirect)) } catch (e) { error.value = errorText(e) } finally { busy.value = false }
}
</script>
<template>
  <AuthCard v-if="demo" title="選一個身分試用">
    <p>這是展示版，不用註冊，也不會收集任何資料。</p>
    <button type="button" class="btn" @click="tryAs('user')">一般民眾：通報動物</button>
    <button type="button" class="btn plain" @click="tryAs('admin')">管理員：更新處理進度</button>
  </AuthCard>
  <AuthCard v-else title="登入">
    <p v-if="route.query.reset" class="ok">密碼改好了，請用新密碼登入。</p>
    <p v-else-if="route.query.redirect === '/report'" class="dim">登入後就能通報，你也可以追蹤處理進度。</p>
    <form @submit.prevent="go">
      <label class="field"><span>Email</span><input v-model="email" type="email" autocomplete="email" required></label>
      <label class="field"><span>密碼</span><input v-model="password" type="password" autocomplete="current-password" required></label>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button class="btn" :disabled="busy">登入</button>
    </form>
    <p><NuxtLink to="/forgot">忘記密碼</NuxtLink></p>
    <p>還沒有帳號？<NuxtLink :to="{ path: '/register', query: route.query.redirect ? { redirect: route.query.redirect } : {} }">註冊</NuxtLink></p>
  </AuthCard>
</template>

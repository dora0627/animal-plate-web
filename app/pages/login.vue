<script setup lang="ts">
useHead({ title: '登入' })
const route = useRoute(), email = ref(''), password = ref(''), error = ref(''), busy = ref(false)
async function go() {
  busy.value = true; error.value = ''
  try { useMe().value = await $fetch<any>('/api/auth/login', { method: 'POST', body: { email: email.value, password: password.value } }); clearNuxtData(); await navigateTo(safeRedirect(route.query.redirect)) } catch (e) { error.value = errorText(e) } finally { busy.value = false }
}
</script>
<template>
  <AuthCard title="登入">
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

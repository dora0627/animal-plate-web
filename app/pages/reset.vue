<script setup lang="ts">
useHead({ title: '設定新密碼', meta: [{ name: 'referrer', content: 'no-referrer' }] })
const route = useRoute(), password = ref(''), again = ref(''), error = ref(''), busy = ref(false)
async function go() {
  if (password.value !== again.value) { error.value = '兩次輸入的密碼不一樣'; return }
  busy.value = true; error.value = ''
  try { await $fetch('/api/auth/reset', { method: 'POST', body: { token: route.query.token, password: password.value } }); useMe().value = null; await navigateTo('/login?reset=1') } catch (e) { error.value = errorText(e) } finally { busy.value = false }
}
</script>
<template>
  <AuthCard title="設定新密碼">
    <form @submit.prevent="go">
      <label class="field"><span>新密碼</span><input v-model="password" type="password" autocomplete="new-password" :minlength="PASSWORD_MIN" required><small>至少 {{ PASSWORD_MIN }} 個字</small></label>
      <label class="field"><span>再輸入一次</span><input v-model="again" type="password" autocomplete="new-password" required></label>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button class="btn" :disabled="busy">儲存新密碼</button>
    </form>
    <p><NuxtLink to="/forgot">重新申請連結</NuxtLink></p>
  </AuthCard>
</template>

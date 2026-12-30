<script setup lang="ts">
useHead({ title: '註冊' })
const route = useRoute(), name = ref(''), email = ref(''), password = ref(''), again = ref(''), error = ref(''), busy = ref(false)
async function go() {
  if (password.value !== again.value) { error.value = '兩次輸入的密碼不一樣'; return }
  busy.value = true; error.value = ''
  try { useMe().value = await $fetch<any>('/api/auth/register', { method: 'POST', body: { name: name.value, email: email.value, password: password.value } }); clearNuxtData(); await navigateTo(safeRedirect(route.query.redirect)) } catch (e) { error.value = errorText(e) } finally { busy.value = false }
}
</script>
<template>
  <AuthCard title="註冊">
    <form @submit.prevent="go">
      <label class="field"><span>暱稱</span><input v-model="name" maxlength="20" autocomplete="nickname" required><small>會顯示在你的通報上</small></label>
      <label class="field"><span>Email</span><input v-model="email" type="email" autocomplete="email" required><small>不會公開</small></label>
      <label class="field"><span>密碼</span><input v-model="password" type="password" autocomplete="new-password" :minlength="PASSWORD_MIN" required><small>至少 {{ PASSWORD_MIN }} 個字</small></label>
      <label class="field"><span>再輸入一次密碼</span><input v-model="again" type="password" autocomplete="new-password" required></label>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button class="btn" :disabled="busy">註冊</button>
    </form>
    <p>已經有帳號？<NuxtLink to="/login">登入</NuxtLink></p>
  </AuthCard>
</template>

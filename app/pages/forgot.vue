<script setup lang="ts">
useHead({ title: '忘記密碼' })
const email = ref(''), sent = ref(false), error = ref(''), busy = ref(false)
async function go() {
  busy.value = true; error.value = ''
  try { await $fetch('/api/auth/forgot', { method: 'POST', body: { email: email.value } }); sent.value = true } catch (e) { error.value = errorText(e) } finally { busy.value = false }
}
</script>
<template>
  <AuthCard title="忘記密碼">
    <p v-if="sent">如果 {{ email }} 有註冊過，幾分鐘內會收到重設密碼的信。連結 30 分鐘內有效。</p>
    <form v-else @submit.prevent="go">
      <label class="field"><span>註冊時用的 Email</span><input v-model="email" type="email" autocomplete="email" required></label>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button class="btn" :disabled="busy">寄重設連結</button>
    </form>
    <p><NuxtLink to="/login">回到登入</NuxtLink></p>
  </AuthCard>
</template>

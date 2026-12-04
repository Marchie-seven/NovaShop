<script setup lang="ts">
import { ArrowRight, Eye, EyeOff, ShoppingBag } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { authApi } from '../api'
import { useMock } from '../api/http'
import { demo } from '../mock/adapter'
import { useAuth } from '../stores'
import { messageOf, notify } from '../ui'

const route = useRoute()
const router = useRouter()
const auth = useAuth()
const register = computed(() => route.name === 'register')
const redirect = computed(() => typeof route.query.redirect === 'string' && /^\/(?![\/\\])/.test(route.query.redirect) ? route.query.redirect : '/')
const username = ref('')
const email = ref('')
const password = ref('')
const visible = ref(false)
const error = ref('')
const busy = ref(false)
watch(register, () => { error.value = ''; password.value = ''; visible.value = false })

async function submit() {
  if (busy.value) return
  error.value = ''
  busy.value = true
  const values = { email: email.value.trim(), password: password.value }
  try {
    if (register.value) {
      if (!username.value.trim()) { error.value = '请输入用户名。'; return }
      await authApi.register({ ...values, username: username.value.trim() })
      notify('注册成功，请登录。')
      await router.replace({ name: 'login', query: { redirect: redirect.value } })
    } else {
      await auth.login(values)
      notify('登录成功')
      await router.replace(redirect.value)
    }
  } catch (cause) {
    error.value = messageOf(cause)
  } finally {
    busy.value = false
  }
}
function demoLogin() {
  email.value = demo.email
  password.value = demo.password
  submit()
}
</script>

<template>
  <div class="container auth-page">
    <div class="auth-card panel">
      <span class="auth-icon"><ShoppingBag :size="27" /></span>
      <h1>{{ register ? '注册 NovaShop' : '登录 NovaShop' }}</h1>
      <p class="muted">{{ register ? '创建账户，开始选购你的数码装备。' : '登录后可使用购物车并查看订单。' }}</p>
      <form class="form-stack" @submit.prevent="submit">
        <label v-if="register">用户名<input v-model="username" autocomplete="username" placeholder="输入用户名" required maxlength="40"></label>
        <label>邮箱<input v-model="email" type="email" autocomplete="email" placeholder="输入邮箱地址" required maxlength="254"></label>
        <label>密码
          <div class="password-field">
            <input v-model="password" :type="visible ? 'text' : 'password'" :autocomplete="register ? 'new-password' : 'current-password'" :minlength="register ? 8 : undefined" :placeholder="register ? '至少 8 个字符' : '输入密码'" required>
            <button type="button" :aria-label="visible ? '隐藏密码' : '显示密码'" @click="visible = !visible"><EyeOff v-if="visible" :size="19" /><Eye v-else :size="19" /></button>
          </div>
        </label>
        <p v-if="error" class="form-error" role="alert">{{ error }}</p>
        <button type="submit" class="button primary wide" :disabled="busy">{{ busy ? '正在提交…' : register ? '创建账户' : '登录' }} <ArrowRight :size="19" /></button>
        <button v-if="useMock && !register" type="button" class="button outline wide" :disabled="busy" @click="demoLogin">使用演示账户</button>
      </form>
      <p class="auth-switch">{{ register ? '已有账户？' : '第一次来 NovaShop？' }} <RouterLink :to="{ name: register ? 'login' : 'register', query: { redirect } }">{{ register ? '立即登录' : '创建账户' }}</RouterLink></p>
    </div>
  </div>
</template>

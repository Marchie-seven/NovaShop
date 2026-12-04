<script setup lang="ts">
import { ChevronRight, ClipboardList, LockKeyhole, LogOut, UserRound } from 'lucide-vue-next'
import { onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { userApi } from '../api'
import StateBox from '../components/StateBox.vue'
import { useAuth } from '../stores'
import { messageOf, notify, useRequest } from '../ui'

const router = useRouter()
const auth = useAuth()
const { data: user, loading, error, load } = useRequest(userApi.me)
const section = ref<'profile' | 'password'>('profile')
const username = ref('')
const profileError = ref('')
const passwordError = ref('')
const saving = ref(false)
const values = reactive({ old_password: '', new_password: '', confirm: '' })
watch(user, (value) => { username.value = value?.username || '' })
onMounted(load)

function logout() {
  auth.logout()
  notify('已退出登录')
  router.replace({ name: 'home' })
}
async function updateProfile() {
  if (saving.value) return
  profileError.value = ''
  if (!username.value.trim()) { profileError.value = '请输入用户名。'; return }
  saving.value = true
  try {
    user.value = await userApi.update({ username: username.value.trim() })
    notify('个人信息已保存')
  } catch (cause) {
    profileError.value = messageOf(cause)
  } finally {
    saving.value = false
  }
}
async function updatePassword() {
  if (saving.value) return
  passwordError.value = ''
  if (values.new_password !== values.confirm) { passwordError.value = '两次输入的新密码不一致。'; return }
  saving.value = true
  try {
    const result = await userApi.password({ old_password: values.old_password, new_password: values.new_password })
    auth.logout()
    notify(result.message)
    await router.replace({ name: 'login', query: { redirect: '/account' } })
  } catch (cause) {
    passwordError.value = messageOf(cause)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="container page">
    <div class="breadcrumb"><RouterLink to="/">首页</RouterLink><ChevronRight :size="14" /><span>个人中心</span></div>
    <div class="page-heading"><h1>个人中心</h1></div>
    <div class="account-layout">
      <aside class="panel account-nav" aria-label="账户设置">
        <button type="button" :class="{ current: section === 'profile' }" :aria-pressed="section === 'profile'" @click="section = 'profile'"><UserRound :size="18" />个人信息</button>
        <button type="button" :class="{ current: section === 'password' }" :aria-pressed="section === 'password'" @click="section = 'password'"><LockKeyhole :size="18" />修改密码</button>
        <RouterLink to="/orders"><ClipboardList :size="18" />我的订单</RouterLink>
        <button type="button" @click="logout"><LogOut :size="18" />退出登录</button>
      </aside>
      <StateBox :loading="loading" :error="error" @retry="load">
        <section class="panel account-content" v-if="user">
          <template v-if="section === 'profile'">
            <h2>个人信息</h2>
            <form class="form-stack" @submit.prevent="updateProfile">
              <label>邮箱<input :value="user.email" type="email" readonly></label>
              <label>用户名<input v-model="username" autocomplete="nickname" required maxlength="40"></label>
              <p v-if="profileError" class="form-error" role="alert">{{ profileError }}</p>
              <button type="submit" class="button primary" :disabled="saving">{{ saving ? '保存中…' : '保存信息' }}</button>
            </form>
          </template>
          <template v-else>
            <h2>修改密码</h2>
            <form class="form-stack" @submit.prevent="updatePassword">
              <input :value="user.email" type="text" autocomplete="username" hidden>
              <label>原密码<input v-model="values.old_password" type="password" autocomplete="current-password" required></label>
              <label>新密码<input v-model="values.new_password" type="password" autocomplete="new-password" required minlength="8" placeholder="至少 8 个字符"></label>
              <label>确认新密码<input v-model="values.confirm" type="password" autocomplete="new-password" required minlength="8"></label>
              <p v-if="passwordError" class="form-error" role="alert">{{ passwordError }}</p>
              <button type="submit" class="button primary" :disabled="saving">{{ saving ? '保存中…' : '修改密码' }}</button>
            </form>
          </template>
        </section>
      </StateBox>
    </div>
  </div>
</template>

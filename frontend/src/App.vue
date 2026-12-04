<script setup lang="ts">
import { ArrowRight, ChevronDown, LayoutGrid, Search, ShoppingBag, UserRound } from 'lucide-vue-next'
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth, useCart, useCatalog } from './stores'
import { notify, toast } from './ui'

const route = useRoute()
const router = useRouter()
const auth = useAuth()
const cart = useCart()
const catalog = useCatalog()
const keyword = ref('')
const menu = ref(false)
const menuRoot = ref<HTMLElement>()

function search() {
  const value = keyword.value.trim()
  router.push({ name: 'products', query: value ? { keyword: value } : {} })
}
function logout() {
  auth.logout()
  menu.value = false
  notify('已退出登录')
  router.replace({ name: 'home' })
}
function expire() {
  auth.logout()
  if (route.meta.auth) {
    notify('登录已过期，请重新登录。')
    router.replace({ name: 'login', query: { redirect: route.fullPath } })
  }
}
function dismiss(event: PointerEvent) {
  if (!menuRoot.value?.contains(event.target as Node)) menu.value = false
}

watch(() => route.fullPath, () => {
  keyword.value = typeof route.query.keyword === 'string' ? route.query.keyword : ''
  menu.value = false
}, { immediate: true })
watch(() => auth.authenticated, (loggedIn) => {
  if (loggedIn) cart.load().catch(() => {})
  else cart.clear()
}, { immediate: true })
onMounted(() => {
  catalog.loadCategories()
  window.addEventListener('nova:session-expired', expire)
  window.addEventListener('pointerdown', dismiss)
})
onUnmounted(() => {
  window.removeEventListener('nova:session-expired', expire)
  window.removeEventListener('pointerdown', dismiss)
})
</script>

<template>
  <header class="site-header">
    <div class="topbar">
      <div class="container topbar-inner">
        <RouterLink to="/" class="brand" aria-label="NovaShop 首页"><span class="brand-icon"><ShoppingBag :size="20" :stroke-width="2.25" /></span>NovaShop<span class="brand-dot">.</span></RouterLink>
        <form class="searchbar" role="search" @submit.prevent="search">
          <Search :size="19" />
          <input v-model="keyword" type="search" aria-label="搜索商品" placeholder="搜索耳机、键盘、智能穿戴…">
          <button type="submit">搜索</button>
        </form>
        <div class="header-actions">
          <RouterLink v-if="!auth.authenticated" :to="{ name: 'login' }" class="header-action"><UserRound :size="20" /><span>登录 / 注册</span></RouterLink>
          <div v-else ref="menuRoot" class="account-menu" @keydown.esc="menu = false">
            <button type="button" class="header-action" :aria-expanded="menu" @click="menu = !menu"><UserRound :size="20" /><span>我的账户</span><ChevronDown :size="13" /></button>
            <div v-if="menu" class="dropdown">
              <RouterLink to="/account">个人中心</RouterLink>
              <RouterLink to="/orders">我的订单</RouterLink>
              <button type="button" @click="logout">退出登录</button>
            </div>
          </div>
          <RouterLink to="/cart" class="header-action header-cart" :aria-label="'购物车，' + cart.count + ' 件商品'"><ShoppingBag :size="20" /><span>购物车</span><b>{{ cart.count }}</b></RouterLink>
        </div>
      </div>
    </div>
    <nav class="navbar" aria-label="商品导航">
      <div class="container nav-inner">
        <RouterLink to="/" :class="{ active: route.name === 'home' }">首页</RouterLink>
        <RouterLink to="/products" :class="{ active: route.name === 'products' && !route.query.category_id }"><LayoutGrid :size="15" />全部商品</RouterLink>
        <RouterLink v-for="category in catalog.categories" :key="category.id" :to="{ name: 'products', query: { category_id: category.id } }" :class="{ active: route.name === 'products' && Number(route.query.category_id) === category.id }">{{ category.name }}</RouterLink>
        <RouterLink to="/orders" class="nav-orders" :class="{ active: route.name === 'orders' || route.name === 'order' }">我的订单</RouterLink>
      </div>
    </nav>
  </header>

  <main id="main-content"><RouterView /></main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <RouterLink to="/" class="brand"><span class="brand-icon"><ShoppingBag :size="18" /></span>NovaShop<span class="brand-dot">.</span></RouterLink>
      <div class="footer-links"><RouterLink to="/products">浏览商品 <ArrowRight :size="15" /></RouterLink><RouterLink to="/account"><UserRound :size="16" /> 个人中心</RouterLink></div>
      <small>© {{ new Date().getFullYear() }} NovaShop</small>
    </div>
  </footer>

  <Transition><div v-if="toast" class="toast" role="status">{{ toast }}</div></Transition>
</template>

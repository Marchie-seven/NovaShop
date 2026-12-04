import { createRouter, createWebHistory } from 'vue-router'
import { session } from './api/http'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: () => import('./views/Home.vue'), meta: { title: '数码新生活' } },
    { path: '/products', name: 'products', component: () => import('./views/Catalog.vue'), meta: { title: '全部商品' } },
    { path: '/products/:id(\\d+)', name: 'product', component: () => import('./views/Product.vue'), meta: { title: '商品详情' } },
    { path: '/login', name: 'login', component: () => import('./views/Auth.vue'), meta: { title: '登录' } },
    { path: '/register', name: 'register', component: () => import('./views/Auth.vue'), meta: { title: '注册' } },
    { path: '/account', name: 'account', component: () => import('./views/Account.vue'), meta: { title: '个人中心', auth: true } },
    { path: '/cart', name: 'cart', component: () => import('./views/Cart.vue'), meta: { title: '购物车', auth: true } },
    { path: '/orders', name: 'orders', component: () => import('./views/Orders.vue'), meta: { title: '我的订单', auth: true } },
    { path: '/orders/:id(\\d+)', name: 'order', component: () => import('./views/OrderDetail.vue'), meta: { title: '订单详情', auth: true } },
    { path: '/:pathMatch(.*)*', component: () => import('./views/NotFound.vue'), meta: { title: '页面不存在' } },
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.path === from.path && to.fullPath === from.fullPath) return
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  if (to.meta.auth && !session.get()) return { name: 'login', query: { redirect: to.fullPath } }
  if ((to.name === 'login' || to.name === 'register') && session.get()) return { name: 'account' }
})
router.afterEach((to) => { document.title = `${to.meta.title} · NovaShop` })

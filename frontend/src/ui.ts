import { onScopeDispose, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { cartApi } from './api'

import { useAuth, useCart } from './stores'

const currency = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' })
const dateTime = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeStyle: 'short' })
export const money = (value: number) => currency.format(value)
export const date = (value: string) => dateTime.format(new Date(value))
export const subtotal = (price: number, quantity: number) => Math.round(price * 100) * quantity
export const statusNames: Record<string, string> = { pending: '待处理', cancelled: '已取消' }
export const imageUrl = (value: string) => {
  if (!value) return ''
  return value
}

export const toast = ref('')
let timer: ReturnType<typeof setTimeout>
export function notify(message: string) {
  toast.value = message
  clearTimeout(timer)
  timer = setTimeout(() => { toast.value = '' }, 3500)
}

export function useRequest<T>(request: () => Promise<T>) {
  const data = ref<T>()
  const loading = ref(true)
  const error = ref('')
  let revision = 0
  onScopeDispose(() => { revision++ })

  async function load() {
    const version = ++revision
    loading.value = true
    error.value = ''
    try {
      const result = await request()
      if (version === revision) data.value = result
    } catch (cause) {
      if (version === revision) error.value = messageOf(cause)
    } finally {
      if (version === revision) loading.value = false
    }
  }
  return { data, loading, error, load }
}

export const messageOf = (cause: unknown) => cause instanceof Error ? cause.message : '操作失败，请重试。'
export function positiveInt(value: unknown) {
  const number = Number(value)
  return Number.isSafeInteger(number) && number > 0 ? number : 1
}

export function useAddToCart() {
  const auth = useAuth()
  const cart = useCart()
  const router = useRouter()
  const route = useRoute()
  const busy = ref(false)
  async function add(productId: number, quantity = 1) {
    if (busy.value) return
    if (!auth.authenticated) {
      notify('请先登录，再将商品加入购物车。')
      await router.push({ name: 'login', query: { redirect: route.fullPath } })
      return
    }
    busy.value = true
    try {
      await cartApi.add(productId, quantity)
      notify('已加入购物车')
      await cart.load().catch(() => {})
    } catch (cause) {
      notify(messageOf(cause))
    } finally {
      busy.value = false
    }
  }
  return { add, busy }
}

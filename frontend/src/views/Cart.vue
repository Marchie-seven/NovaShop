<script setup lang="ts">
import { ArrowRight, ChevronRight, Minus, Plus, Trash2 } from 'lucide-vue-next'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { cartApi, orderApi } from '../api'
import type { CartLine } from '../api/types'
import ProductImage from '../components/ProductImage.vue'
import StateBox from '../components/StateBox.vue'
import { useCart } from '../stores'
import { messageOf, money, notify, subtotal } from '../ui'

const cart = useCart()
const router = useRouter()
const loading = ref(true)
const loadError = ref('')
const actionError = ref('')
const busy = ref(false)
const checkout = ref<HTMLDialogElement>()
const selected = computed(() => cart.items.filter((item) => item.selected))
const all = computed(() => cart.items.length > 0 && selected.value.length === cart.items.length)
const partial = computed(() => selected.value.length > 0 && !all.value)
const quantity = computed(() => selected.value.reduce((count, item) => count + item.quantity, 0))
const total = computed(() => selected.value.reduce((cents, item) => cents + subtotal(item.price, item.quantity), 0) / 100)
const insufficient = computed(() => selected.value.some((item) => item.quantity > item.stock))

async function load() {
  loading.value = true
  loadError.value = ''
  try { await cart.load() } catch (cause) { loadError.value = messageOf(cause) }
  finally { loading.value = false }
}
onMounted(load)

async function change(action: () => Promise<unknown>) {
  if (busy.value) return
  busy.value = true
  actionError.value = ''
  try { await action() } catch (cause) { actionError.value = messageOf(cause) }
  try { await cart.load() } catch (cause) { loadError.value = messageOf(cause) }
  finally { busy.value = false }
}
function changeSelection(items: typeof cart.items, checked: boolean) {
  if (busy.value) return
  actionError.value = ''
  const remoteItems = items.filter((item) => !item.selectionIsLocal && item.selected !== checked)
  for (const item of items) {
    if (item.selectionIsLocal) item.selected = checked
  }
  if (!remoteItems.length) return

  change(async () => {
    const results = await Promise.allSettled(
      remoteItems.map((item) => cartApi.update(item.id, { selected: checked })),
    )
    const failure = results.find((result) => result.status === 'rejected')
    if (failure?.status === 'rejected') throw failure.reason
  })
}
function changeQuantity(item: CartLine, amount: number) {
  const next = amount < 0 ? Math.min(item.quantity - 1, item.stock) : item.quantity + 1
  if (next >= 1 && next <= item.stock) change(() => cartApi.update(item.id, { quantity: next }))
}
async function placeOrder() {
  if (busy.value || !selected.value.length || insufficient.value) return
  busy.value = true
  actionError.value = ''
  try {
    const order = await orderApi.create(selected.value.map((item) => item.id))
    checkout.value?.close()
    notify('模拟订单已创建')
    await router.push({ name: 'order', params: { id: order.id } })
    await cart.load().catch(() => {})
  } catch (cause) {
    checkout.value?.close()
    actionError.value = messageOf(cause)
    await cart.load().catch(() => {})
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="container page">
    <div class="breadcrumb"><RouterLink to="/">首页</RouterLink><ChevronRight :size="14" /><span>购物车</span></div>
    <div class="page-heading"><h1>购物车</h1></div>
    <StateBox :loading="loading" :error="loadError" :empty="!cart.items.length" empty-text="你的购物车还没有商品" @retry="load">
      <template #empty><RouterLink class="button primary" to="/products">浏览商品 <ArrowRight :size="17" /></RouterLink></template>
      <div class="cart-layout">
        <section class="panel cart-lines" aria-label="购物车商品">
          <div class="cart-top"><label><input type="checkbox" :checked="all" :indeterminate="partial" :disabled="busy" @click.prevent="changeSelection(cart.items, !all)"> 全选</label><span>{{ cart.items.length }} 种商品</span></div>
          <div v-for="item in cart.items" :key="item.id" class="cart-line">
            <input type="checkbox" :checked="item.selected" :aria-label="'勾选 ' + item.name" :disabled="busy" @click.prevent="changeSelection([item], !item.selected)">
            <RouterLink class="cart-photo" :to="{ name: 'product', params: { id: item.product_id } }"><ProductImage :src="item.image" :name="item.name" /></RouterLink>
            <div class="cart-name"><RouterLink :to="{ name: 'product', params: { id: item.product_id } }">{{ item.name }}</RouterLink><small>{{ money(item.price) }} / 件</small><small v-if="item.quantity > item.stock" class="form-error">{{ item.stock ? '当前库存 ' + item.stock + ' 件' : '暂时缺货' }}</small></div>
            <div class="stepper"><button type="button" :aria-label="'减少 ' + item.name + ' 数量'" :disabled="busy || item.quantity <= 1 || !item.stock" @click="changeQuantity(item, -1)"><Minus :size="15" /></button><output>{{ item.quantity }}</output><button type="button" :aria-label="'增加 ' + item.name + ' 数量'" :disabled="busy || item.quantity >= item.stock" @click="changeQuantity(item, 1)"><Plus :size="15" /></button></div>
            <strong class="line-total">{{ money(subtotal(item.price, item.quantity) / 100) }}</strong>
            <button type="button" class="icon-button delete-button" :aria-label="'移除 ' + item.name" :disabled="busy" @click="change(() => cartApi.remove(item.id))"><Trash2 :size="18" /></button>
          </div>
        </section>
        <aside class="panel summary">
          <h2>订单摘要</h2><div class="summary-row"><span>已选商品</span><span>{{ quantity }} 件</span></div>
          <div class="summary-row summary-total"><span>预估合计</span><strong>{{ money(total) }}</strong></div>
          <p v-if="actionError || insufficient" class="form-error" role="alert">{{ actionError || '所选商品库存不足，请调整数量。' }}</p>
          <button type="button" class="button primary wide" :disabled="busy || !quantity || insufficient" @click="checkout?.showModal()">模拟下单 <ArrowRight :size="18" /></button>
          <RouterLink to="/products" class="text-link">继续购物</RouterLink>
        </aside>
      </div>
      <dialog ref="checkout" class="panel confirmation" @cancel="busy && $event.preventDefault()">
        <h2>确认模拟下单</h2><p>已选 {{ quantity }} 件商品，预估金额 {{ money(total) }}。提交后可在「我的订单」中查看。</p>
        <div class="confirmation-actions"><button type="button" class="button outline" :disabled="busy" @click="checkout?.close()">返回购物车</button><button type="button" class="button primary" :disabled="busy" @click="placeOrder">{{ busy ? '正在提交…' : '确认下单' }}</button></div>
      </dialog>
    </StateBox>
  </div>
</template>

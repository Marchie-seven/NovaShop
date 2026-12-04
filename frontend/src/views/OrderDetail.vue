<script setup lang="ts">
import { ChevronRight } from 'lucide-vue-next'
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { orderApi } from '../api'
import StateBox from '../components/StateBox.vue'
import { date, messageOf, money, notify, statusNames, subtotal, useRequest } from '../ui'

const route = useRoute()
const id = () => Number(route.params.id)
const order = useRequest(() => orderApi.detail(id()))
const items = useRequest(() => orderApi.items(id()))
const confirmation = ref<HTMLDialogElement>()
const busy = ref(false)
const cancelError = ref('')
watch(() => route.params.id, () => {
  cancelError.value = ''
  order.load()
  items.load()
}, { immediate: true })

async function cancel() {
  if (busy.value) return
  busy.value = true
  cancelError.value = ''
  try {
    const result = await orderApi.cancel(id())
    confirmation.value?.close()
    notify(result.message)
    await order.load()
  } catch (cause) {
    confirmation.value?.close()
    cancelError.value = messageOf(cause)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="container page">
    <div class="breadcrumb"><RouterLink to="/">首页</RouterLink><ChevronRight :size="14" /><RouterLink to="/orders">我的订单</RouterLink><ChevronRight :size="14" /><span>订单详情</span></div>
    <div class="page-heading"><h1>订单详情</h1></div>

    <StateBox :loading="order.loading.value" :error="order.error.value" @retry="order.load">
      <template v-if="order.data.value">
        <section class="panel order-summary">
          <div class="order-summary-title"><div><span class="muted">订单号</span><h2>{{ order.data.value.order_no }}</h2></div><span class="status-badge" :class="order.data.value.status">{{ statusNames[order.data.value.status] || order.data.value.status }}</span></div>
          <dl><div><dt>下单时间</dt><dd>{{ date(order.data.value.created_at) }}</dd></div><div><dt>订单金额</dt><dd>{{ money(order.data.value.total_amount) }}</dd></div></dl>
          <button v-if="order.data.value.status === 'pending'" type="button" class="button outline danger" :disabled="busy" @click="confirmation?.showModal()">取消订单</button>
          <p v-if="cancelError" class="form-error" role="alert">{{ cancelError }}</p>
        </section>
        <section class="order-items">
          <h2>商品明细</h2>
          <StateBox :loading="items.loading.value" :error="items.error.value" :empty="!items.data.value?.length" empty-text="暂无商品明细" @retry="items.load">
            <div class="panel table-panel">
              <table class="order-table">
                <thead><tr><th scope="col">商品</th><th scope="col">下单单价</th><th scope="col">数量</th><th scope="col">小计</th></tr></thead>
                <tbody><tr v-for="item in items.data.value" :key="item.id">
                  <td>{{ item.product_name }}</td><td>{{ money(item.unit_price) }}</td><td>{{ item.quantity }}</td><td><strong>{{ money(subtotal(item.unit_price, item.quantity) / 100) }}</strong></td>
                </tr></tbody>
              </table>
            </div>
          </StateBox>
        </section>
      </template>
    </StateBox>
    <dialog ref="confirmation" class="panel confirmation" @cancel="busy && $event.preventDefault()">
      <h2>取消此订单？</h2><p>确认后，订单状态将更新为已取消。</p>
      <div class="confirmation-actions"><button type="button" class="button outline" :disabled="busy" @click="confirmation?.close()">保留订单</button><button type="button" class="button danger-solid" :disabled="busy" @click="cancel">{{ busy ? '正在取消…' : '确认取消' }}</button></div>
    </dialog>
  </div>
</template>

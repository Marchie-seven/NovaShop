<script setup lang="ts">
import { ArrowRight, ChevronRight } from 'lucide-vue-next'
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { orderApi } from '../api'
import Pagination from '../components/Pagination.vue'
import StateBox from '../components/StateBox.vue'
import { date, money, positiveInt, statusNames, useRequest } from '../ui'

const route = useRoute()
const router = useRouter()
const page = computed(() => positiveInt(route.query.page))
const { data, loading, error, load } = useRequest(() => orderApi.list({ page: page.value, page_size: 5 }))
watch(page, load, { immediate: true })
function setPage(number: number) {
  router.push({ name: 'orders', query: { page: number === 1 ? undefined : number } })
}
</script>

<template>
  <div class="container page">
    <div class="breadcrumb"><RouterLink to="/">首页</RouterLink><ChevronRight :size="14" /><span>我的订单</span></div>
    <div class="page-heading"><h1>我的订单</h1><p v-if="data && !loading && !error">共 {{ data.total }} 笔订单</p></div>
    <StateBox :loading="loading" :error="error" :empty="!data?.items.length" empty-text="你还没有订单" @retry="load">
      <template #empty><RouterLink class="button primary" to="/products">浏览商品 <ArrowRight :size="17" /></RouterLink></template>
      <div class="panel table-panel">
        <table class="order-table">
          <thead><tr><th scope="col">订单号</th><th scope="col">下单时间</th><th scope="col">订单金额</th><th scope="col">状态</th><th scope="col">操作</th></tr></thead>
          <tbody><tr v-for="order in data?.items" :key="order.id">
            <td><strong>{{ order.order_no }}</strong></td><td>{{ date(order.created_at) }}</td><td><strong>{{ money(order.total_amount) }}</strong></td>
            <td><span class="status-badge" :class="order.status">{{ statusNames[order.status] || order.status }}</span></td>
            <td><RouterLink class="text-link" :to="{ name: 'order', params: { id: order.id } }">查看详情 <ArrowRight :size="15" /></RouterLink></td>
          </tr></tbody>
        </table>
      </div>
    </StateBox>
    <Pagination v-if="data && !loading && !error" :page="data.page" :total="data.total" :page-size="data.page_size" @change="setPage" />
  </div>
</template>

<script setup lang="ts">
import { ChevronRight } from 'lucide-vue-next'
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { catalogApi } from '../api'
import Pagination from '../components/Pagination.vue'
import ProductCard from '../components/ProductCard.vue'
import StateBox from '../components/StateBox.vue'
import { useCatalog } from '../stores'
import { positiveInt, useRequest } from '../ui'

const route = useRoute()
const router = useRouter()
const catalog = useCatalog()
const page = computed(() => positiveInt(route.query.page))
const keyword = computed(() => typeof route.query.keyword === 'string' ? route.query.keyword : '')
const categoryId = computed(() => Number(route.query.category_id) || undefined)
const title = computed(() => catalog.categories.find((item) => item.id === categoryId.value)?.name || '全部商品')
const pageSize = 8
const { data, loading, error, load } = useRequest(() => catalogApi.list({ page: page.value, page_size: pageSize, category_id: categoryId.value, keyword: keyword.value || undefined }))
watch([page, categoryId, keyword], load, { immediate: true })
function setPage(number: number) {
  router.push({ name: 'products', query: { ...route.query, page: number === 1 ? undefined : number } })
}
function setCategory(id?: number) {
  router.push({ name: 'products', query: { ...route.query, category_id: id, page: undefined } })
}
</script>

<template>
  <div class="container page">
    <div class="breadcrumb"><RouterLink to="/">首页</RouterLink><ChevronRight :size="14" /><span>{{ title }}</span></div>
    <div class="page-heading"><h1>{{ keyword ? '搜索结果' : title }}</h1><p v-if="keyword">关键词「{{ keyword }}」 <RouterLink :to="{ name: 'products', query: { category_id: categoryId } }">清除</RouterLink></p></div>
    <div class="catalog-filters">
      <div class="chips" aria-label="筛选分类">
        <button type="button" :class="{ selected: !categoryId }" :aria-pressed="!categoryId" @click="setCategory()">全部</button>
        <button v-for="category in catalog.categories" :key="category.id" type="button" :class="{ selected: categoryId === category.id }" :aria-pressed="categoryId === category.id" @click="setCategory(category.id)">{{ category.name }}</button>
      </div>
      <span v-if="data && !loading && !error" class="muted">共 {{ data.total }} 件商品</span>
    </div>
    <StateBox :loading="loading" :error="error" :empty="!data?.items.length" empty-text="没有找到符合条件的商品" @retry="load">
      <template #empty><RouterLink v-if="keyword || categoryId" class="button outline" to="/products">查看全部商品</RouterLink></template>
      <div class="product-grid"><ProductCard v-for="item in data?.items" :key="item.id" :product="item" :category="catalog.categories.find(c => c.id === item.category_id)?.name" /></div>
    </StateBox>
    <Pagination v-if="data && !loading && !error" :page="data.page" :total="data.total" :page-size="data.page_size" @change="setPage" />
  </div>
</template>

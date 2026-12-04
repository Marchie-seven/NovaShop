<script setup lang="ts">
import { ChevronRight, Minus, Plus, ShoppingBag } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { catalogApi } from '../api'
import ProductImage from '../components/ProductImage.vue'
import StateBox from '../components/StateBox.vue'
import { useCatalog } from '../stores'
import { money, useAddToCart, useRequest } from '../ui'

const route = useRoute()
const catalog = useCatalog()
const quantity = ref(1)
const { add, busy } = useAddToCart()
const { data: product, loading, error, load } = useRequest(() => catalogApi.detail(Number(route.params.id)))
const category = computed(() => catalog.categories.find((item) => item.id === product.value?.category_id))
watch(() => route.params.id, () => { quantity.value = 1; load() }, { immediate: true })
</script>

<template>
  <div class="container page">
    <div class="breadcrumb"><RouterLink to="/">首页</RouterLink><ChevronRight :size="14" /><RouterLink to="/products">全部商品</RouterLink><ChevronRight :size="14" /><span>商品详情</span></div>
    <StateBox :loading="loading" :error="error" @retry="load">
      <div v-if="product" class="detail-layout">
        <div class="detail-photo"><ProductImage :src="product.image" :name="product.name" eager /></div>
        <section class="detail-info">
          <RouterLink v-if="category" class="section-label" :to="{ name: 'products', query: { category_id: category.id } }">{{ category.name }}</RouterLink>
          <h1>{{ product.name }}</h1>
          <p class="detail-price">{{ money(product.price) }}</p>
          <p class="stock" :class="{ unavailable: !product.stock }"><span></span>{{ product.stock ? '有货 · 库存 ' + product.stock + ' 件' : '暂时缺货' }}</p>
          <p class="product-description">{{ product.description }}</p>
          <div class="detail-quantity">
            <span>数量</span>
            <div class="stepper"><button type="button" aria-label="减少数量" :disabled="quantity <= 1 || busy" @click="quantity--"><Minus :size="16" /></button><output>{{ quantity }}</output><button type="button" aria-label="增加数量" :disabled="quantity >= product.stock || busy" @click="quantity++"><Plus :size="16" /></button></div>
          </div>
          <div class="detail-actions">
            <button type="button" class="button primary" :disabled="!product.stock || busy" @click="add(product.id, quantity)"><ShoppingBag :size="18" />{{ product.stock ? (busy ? '正在添加…' : '加入购物车') : '暂时缺货' }}</button>
            <RouterLink class="button outline" to="/cart">查看购物车</RouterLink>
          </div>
        </section>
      </div>
    </StateBox>
  </div>
</template>

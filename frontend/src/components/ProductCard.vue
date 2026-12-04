<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import type { Product } from '../api/types'
import { money, useAddToCart } from '../ui'
import ProductImage from './ProductImage.vue'

defineProps<{ product: Product; category?: string; eager?: boolean }>()
const { add, busy } = useAddToCart()
</script>

<template>
  <article class="product-card">
    <RouterLink class="product-photo" :to="{ name: 'product', params: { id: product.id } }" :aria-label="product.name">
      <ProductImage :src="product.image" :name="product.name" :eager="eager" />
      <span v-if="!product.stock" class="sold-out">暂时缺货</span>
    </RouterLink>
    <div class="product-info">
      <p v-if="category" class="product-category">{{ category }}</p>
      <RouterLink class="product-title" :to="{ name: 'product', params: { id: product.id } }">{{ product.name }}</RouterLink>
      <div class="product-bottom">
        <strong>{{ money(product.price) }}</strong>
        <button type="button" class="add-icon" :aria-label="'加入购物车 ' + product.name" :title="product.stock ? '加入购物车' : '暂时缺货'" :disabled="!product.stock || busy" @click="add(product.id)"><Plus :size="19" /></button>
      </div>
    </div>
  </article>
</template>

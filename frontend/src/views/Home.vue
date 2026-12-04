<script setup lang="ts">
import { ArrowRight, Headphones, Keyboard, LaptopMinimal, Watch } from 'lucide-vue-next'
import { onMounted } from 'vue'
import { catalogApi } from '../api'
import ProductCard from '../components/ProductCard.vue'
import StateBox from '../components/StateBox.vue'
import { useCatalog } from '../stores'
import { useRequest } from '../ui'

const catalog = useCatalog()
const icons = [Headphones, Keyboard, Watch, LaptopMinimal]
const { data, loading, error, load } = useRequest(() => catalogApi.list({ page: 1, page_size: 4 }))
onMounted(load)
</script>

<template>
  <div class="container home">
    <section class="hero">
      <div class="hero-content">
        <RouterLink class="hero-label" :to="{ name: 'products' }"><span></span> NOVASHOP 数码精选</RouterLink>
        <h1>科技好物，<br>点亮日常<span>。</span></h1>
        <p>从沉浸音频到高效桌面，发现适合你的数码装备。</p>
        <RouterLink class="button primary hero-button" to="/products">探索商品 <ArrowRight :size="19" /></RouterLink>
      </div>
    </section>

    <section class="home-section">
      <div class="section-heading">
        <h2>按分类探索</h2>
      </div>
      <StateBox :loading="catalog.loading" :error="catalog.error" :empty="!catalog.categories.length" empty-text="暂无商品分类" @retry="catalog.loadCategories">
        <div class="category-grid">
          <RouterLink v-for="(category, index) in catalog.categories" :key="category.id" class="category-card" :to="{ name: 'products', query: { category_id: category.id } }">
            <span class="category-icon" :class="'category-color-' + index % 4"><component :is="icons[index % icons.length]" :size="23" :stroke-width="1.8" /></span>
            <strong>{{ category.name }}</strong><ArrowRight class="category-arrow" :size="17" />
          </RouterLink>
        </div>
      </StateBox>
    </section>

    <section class="home-section">
      <div class="section-heading">
        <h2>精选商品</h2>
        <RouterLink class="text-link" to="/products">查看全部 <ArrowRight :size="16" /></RouterLink>
      </div>
      <StateBox :loading="loading" :error="error" :empty="!data?.items.length" empty-text="暂无在售商品" @retry="load">
        <div class="product-grid">
          <ProductCard v-for="item in data?.items" :key="item.id" :product="item" :category="catalog.categories.find(c => c.id === item.category_id)?.name" eager />
        </div>
      </StateBox>
    </section>
  </div>
</template>

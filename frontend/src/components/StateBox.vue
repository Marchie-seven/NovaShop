<script setup lang="ts">
import { CircleAlert, LoaderCircle, PackageOpen } from 'lucide-vue-next'

defineProps<{ loading?: boolean; error?: string; empty?: boolean; emptyText?: string }>()
defineEmits<{ retry: [] }>()
</script>

<template>
  <div v-if="loading || error || empty" class="state-box" :role="error ? 'alert' : 'status'">
    <LoaderCircle v-if="loading" class="spin" :size="27" />
    <CircleAlert v-else-if="error" :size="27" />
    <PackageOpen v-else :size="30" />
    <p>{{ loading ? '正在加载…' : error || emptyText || '暂无数据' }}</p>
    <button v-if="error && !loading" class="button outline" type="button" @click="$emit('retry')">重试</button>
    <slot v-else-if="empty && !loading" name="empty" />
  </div>
  <slot v-else />
</template>

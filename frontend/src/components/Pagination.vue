<script setup lang="ts">
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { computed } from 'vue'
const props = defineProps<{ page: number; total: number; pageSize: number }>()
const emit = defineEmits<{ change: [page: number] }>()
const pages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))
const visible = computed(() => {
  const first = Math.max(1, Math.min(props.page - 2, pages.value - 4))
  return Array.from({ length: Math.min(5, pages.value) }, (_, index) => first + index)
})
</script>

<template>
  <nav v-if="pages > 1" class="pagination" aria-label="分页">
    <button type="button" aria-label="上一页" :disabled="page <= 1" @click="emit('change', page - 1)"><ChevronLeft :size="17" /></button>
    <button v-for="number in visible" :key="number" type="button" :class="{ current: page === number }" :aria-current="page === number ? 'page' : undefined" @click="emit('change', number)">{{ number }}</button>
    <button type="button" aria-label="下一页" :disabled="page >= pages" @click="emit('change', page + 1)"><ChevronRight :size="17" /></button>
  </nav>
</template>

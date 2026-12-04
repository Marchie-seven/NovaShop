<script setup lang="ts">
import { ImageOff } from 'lucide-vue-next'
import { ref, watch } from 'vue'
import { imageUrl } from '../ui'
const props = withDefaults(defineProps<{ src: string; name: string; eager?: boolean }>(), { eager: false })
const failed = ref(false)
watch(() => props.src, () => { failed.value = false })
</script>

<template>
  <img v-if="src && !failed" :src="imageUrl(src)" :alt="name" :loading="eager ? 'eager' : 'lazy'" @error="failed = true">
  <span v-else class="image-fallback" role="img" :aria-label="name"><ImageOff :size="30" /></span>
</template>

<script setup lang="ts">
import StateBox from '../components/StateBox.vue'
</script>

<template>
  <div class="container page">
    <StateBox empty empty-text="找不到这个页面"><template #empty><RouterLink class="button primary" to="/">返回首页</RouterLink></template></StateBox>
  </div>
</template>

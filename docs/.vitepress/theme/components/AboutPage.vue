<script setup lang="ts">
import Comments from './Comments.vue'
</script>

<template>
  <Content class="about-intro" />
  <Comments hide-heading />
</template>

<style scoped>
.about-intro {
  padding-block: 24px;
  border-bottom: 1px dashed var(--rule);
  color: var(--body);
  line-height: 1.9;
}
</style>

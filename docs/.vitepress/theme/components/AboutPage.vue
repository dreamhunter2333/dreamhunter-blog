<script setup lang="ts">
import CommentSection from './CommentSection.vue'
</script>

<template>
  <Content class="about-intro" />
  <CommentSection hide-heading />
</template>

<style scoped>
.about-intro {
  padding-block: 24px;
  border-bottom: 1px dashed var(--rule);
  color: var(--body);
  line-height: 1.9;
}
</style>

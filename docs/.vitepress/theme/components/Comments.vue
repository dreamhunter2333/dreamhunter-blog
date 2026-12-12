<script lang="ts">
import { defineComponent } from 'vue'
import { useData } from 'vitepress'
import type { CustomThemeConfig } from '../type'
import Giscus from '@giscus/vue'

export default defineComponent({
  components: { Giscus },
  props: { hideHeading: Boolean },
  setup() {
    const { isDark, theme } = useData<CustomThemeConfig>()
    return { isDark, theme }
  }
})
</script>

<template>
  <div class="comments">
    <h2 v-if="!hideHeading">{{ theme.labels.comments }}</h2>
    <ClientOnly>
      <Giscus
        id="comments" repo="dreamhunter2333/dreamhunter-blog"
        repo-id="MDEwOlJlcG9zaXRvcnkzMzIyNTA3MTc=" category="General" category-id="DIC_kwDOE82-Xc4CgbBf"
        mapping="pathname" reactions-enabled="1" emit-metadata="0" input-position="top"
        :theme="isDark ? 'dark_dimmed' : 'light'" lang="zh-CN" loading="lazy"
      />
    </ClientOnly>
  </div>
</template>

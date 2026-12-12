<script lang="ts">
import { defineComponent, nextTick, ref } from 'vue'
import { useData, useRouter, withBase } from 'vitepress'
import type { CustomThemeConfig } from '../type'
import { archiveUrl } from '../utils/filters'
import Comments from './Comments.vue'

export default defineComponent({
  components: { Comments },
  setup() {
    const { page, theme, frontmatter } = useData<CustomThemeConfig>()
    const { posts, labels } = theme.value
    const index = posts.findIndex(post => post.regularPath === '/' + page.value.relativePath.replace(/\.md$/, '.html'))
    const router = useRouter()
    const expanded = ref(false)

    async function jump(link: string) {
      expanded.value = false
      await nextTick()
      await router.go(router.route.path + router.route.query + link)
    }

    const adjacent = index < 0 ? [] : [
      { label: labels.previous, post: posts[index + 1] },
      { label: labels.next, post: posts[index - 1] }
    ].filter(item => item.post)
    return { labels, frontmatter: posts[index]?.frontMatter ?? frontmatter.value, page, adjacent, archiveUrl, withBase, expanded, jump }
  }
})
</script>

<template>
  <div class="meta">
    <time v-if="frontmatter.date" :datetime="frontmatter.date.slice(0, 10)">{{ frontmatter.date.slice(0, 10).replaceAll('-', '.') }}</time>
    <div class="tags">
      <a v-for="tag in frontmatter.tags" :key="tag" :href="archiveUrl(tag)">{{ tag }}</a>
    </div>
    <button v-if="page.headers?.length" class="outline-toggle" :aria-expanded="expanded" @click="expanded = !expanded">
      {{ labels.outline }} <span class="vpi-chevron-down"></span>
    </button>
    <nav v-if="expanded" class="outline vp-raw" :aria-label="labels.postOutline">
      <a v-for="part in page.headers" :key="part.link" :href="part.link" @click.exact.prevent="jump(part.link)">{{ part.title }}</a>
    </nav>
  </div>
  <Content class="vp-doc post" />
  <nav class="adjacent" :aria-label="labels.readMore">
    <a v-for="{ label, post } in adjacent" :key="post.regularPath" :href="withBase(post.regularPath)">
      <small>{{ label }}</small>
      {{ post.frontMatter.title }}
    </a>
  </nav>
  <Comments />
</template>

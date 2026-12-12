<script lang="ts">
import { defineComponent } from 'vue'
import { useData, withBase } from 'vitepress'
import type { CustomThemeConfig } from '../type'
import { archiveUrl } from '../utils/filters'
import { data as excerpts } from './excerpts.data'

export default defineComponent({
  setup() {
    const { theme } = useData<CustomThemeConfig>()
    return { labels: theme.value.labels, posts: theme.value.posts, works: theme.value.recentWorks, archiveUrl, excerpts, withBase }
  }
})
</script>

<template>
  <div class="journal">
    <article v-for="{ regularPath, frontMatter: post } in posts.slice(0, 6)" :key="regularPath">
      <time :datetime="post.date.slice(0, 10)">
        <b>{{ post.date.slice(5, 10).replace('-', '.') }}</b>
        {{ post.date.slice(0, 4) }}
      </time>
      <div class="entry">
        <h2><a :href="withBase(regularPath)">{{ post.title }}</a></h2>
        <p v-if="post.description || excerpts[regularPath]">{{ post.description || excerpts[regularPath] }}</p>
        <div class="tags">
          <a v-for="name in post.tags?.slice(0, 3)" :key="name" :href="archiveUrl(name)">{{ name }}</a>
        </div>
      </div>
    </article>
  </div>
  <aside v-if="works.length" class="recent">
    <h2>{{ labels.latestWorks }}</h2>
    <a v-for="{ frontMatter: work } in works" :key="work.title" :href="work.demo || work.github" target="_blank" rel="noopener noreferrer">
      {{ work.title }} <span class="vpi-arrow-right"></span>
    </a>
  </aside>
</template>

<script lang="ts">
import { computed, defineComponent } from 'vue'
import { useData, useRouter, withBase } from 'vitepress'
import { VPNavBarSearch, VPSocialLinks } from 'vitepress/theme-without-fonts'
import type { CustomThemeConfig } from '../type'
import { archiveUrl, useFilters } from '../utils/filters'
import AboutPage from './AboutPage.vue'
import CollectionPage from './CollectionPage.vue'
import PostPage from './PostPage.vue'

const icons: Record<string, string> = {
  home: 'M12 20h9M16 4l4 4M4 16L17 3a2.83 2.83 0 0 1 4 4L8 20l-5 1z',
  posts: 'M3 4h18v4H3zM5 8v12h14V8m-9 4h4',
  projects: 'M2 6a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 10h20',
  workshops: 'M8 3h8m-6 0v7L4 19q-1 2 1 2h14q2 0 1-2l-6-9V3M7 15q2-2 5 0t5 0',
  about: 'M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2'
}

export default defineComponent({
  components: { VPNavBarSearch, VPSocialLinks, AboutPage, CollectionPage, PostPage },
  setup() {
    const { theme, site, isDark, page, frontmatter } = useData<CustomThemeConfig>()
    const router = useRouter()
    const home = withBase('/')
    const { posts, labels } = theme.value
    const layout = computed(() => {
      if (page.value.isNotFound) return 'missing'
      return frontmatter.value.layout || 'post'
    })
    const title = computed(() => {
      if (layout.value === 'home') return labels.latestPosts
      if (layout.value === 'missing') return labels.notFoundTitle
      return frontmatter.value.title
    })
    const { matches } = useFilters()
    const pool = computed(() => layout.value === 'posts' ? posts.filter(matches) : posts)

    function shuffle() {
      const post = pool.value[Math.floor(Math.random() * pool.value.length)]
      if (post) router.go(withBase(post.regularPath))
    }

    function goBack() {
      if (window.history.length > 1) return window.history.back()
      router.go(archiveUrl())
    }

    return { theme, site, isDark, page, layout, title, home, withBase, archiveUrl, posts, pool, labels, icons, shuffle, goBack }
  }
})
</script>

<template>
  <div id="top" class="blog">
    <div class="page">
      <header>
        <a class="author" :href="home">
          <span class="portrait">
            <img :src="withBase(theme.about.avatar)" width="92" height="92" alt="" />
            <svg viewBox="0 0 37 32" aria-hidden="true">
              <path d="M5 16Q7 11 9 3m4 17q6-5 14-9m-9 17 13-1" />
            </svg>
          </span>
          <span class="name">{{ theme.about.name }}</span>
          <span class="motto">{{ site.description }}</span>
        </a>
        <VPSocialLinks :links="theme.socialLinks" />
        <nav :aria-label="labels.navigation">
          <a
            v-for="item in theme.nav" :key="item.layout" :href="withBase(item.link)"
            :aria-current="item.layout === (layout === 'post' ? 'home' : layout) ? 'page' : undefined"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle v-if="item.layout === 'about'" cx="12" cy="7" r="4" />
              <path :d="icons[item.layout]" />
            </svg>
            {{ item.text }} <small v-if="item.layout === 'posts'">{{ posts.length }}</small>
          </a>
        </nav>
      </header>

      <main id="main">
        <div class="heading">
          <button v-if="layout === 'post'" class="back" @click="goBack">
            <span class="vpi-arrow-left"></span> {{ labels.back }}
          </button>
          <h1 v-else>
            {{ title }}
            <svg viewBox="0 0 100 9" aria-hidden="true"><path d="M2 6Q43 0 98 4M18 7Q56 4 86 6" /></svg>
          </h1>
          <div class="tools">
            <button :disabled="!pool.length" class="shuffle" :title="labels.shuffleTitle" :aria-label="labels.shuffleTitle" @click="shuffle">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3.5" y="3.5" width="17" height="17" rx="4" transform="rotate(-12 12 12)" />
                <path d="M7 9h.1m4.9 3h.1m4.9 3h.1" stroke-width="2.8" />
              </svg>
              <span>{{ labels.shuffle }}</span>
            </button>
            <VPNavBarSearch />
            <button :aria-label="labels.darkMode" :aria-pressed="isDark" @click="isDark = !isDark">
              <span class="vpi-sun"></span><span class="vpi-moon"></span>
            </button>
          </div>
        </div>

        <div v-if="layout === 'missing'" class="missing">
          <p>{{ labels.notFound }}</p>
          <a :href="archiveUrl()">{{ labels.archive }} <span class="vpi-arrow-right"></span></a>
        </div>
        <PostPage v-else-if="layout === 'post'" :key="page.relativePath" />
        <AboutPage v-else-if="layout === 'about'" />
        <Content v-else-if="layout === 'home'" />
        <CollectionPage v-else :key="layout" :kind="layout" />

        <footer>
          <a v-if="layout !== 'home'" :href="home"><span class="vpi-arrow-left"></span> {{ labels.latestPosts }}</a>
          <a v-else :href="archiveUrl()">{{ labels.allPosts }} · {{ posts.length }} {{ labels.postUnit }} <span class="vpi-arrow-right"></span></a>
          <a href="#top">{{ labels.backToTop }} <span class="vpi-arrow-up"></span></a>
        </footer>
      </main>
    </div>
  </div>
</template>

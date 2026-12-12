import DefaultTheme from 'vitepress/theme-without-fonts'
import type { Theme } from 'vitepress'
import { onContentUpdated, useData } from 'vitepress'
import mediumZoom from 'medium-zoom'
import BlogLayout from './components/BlogLayout.vue'
import HomePage from './components/HomePage.vue'
import './journal.css'

export default {
  extends: DefaultTheme,
  Layout: BlogLayout,
  enhanceApp({ app }) {
    app.component('HomePage', HomePage)
  },
  setup() {
    const { frontmatter } = useData()
    if (import.meta.env.SSR) return
    const zoom = mediumZoom({ background: 'var(--vp-c-bg)', margin: 24 })
    onContentUpdated(() => {
      zoom.detach()
      if (frontmatter.value.imageZoom !== false) zoom.attach('.vp-doc img')
    })
  }
} satisfies Theme

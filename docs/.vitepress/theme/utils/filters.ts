import { computed, onMounted, ref } from 'vue'
import { useRouter, withBase } from 'vitepress'
import type { Post, Project, Workshop } from '../type'

type Item = Post | Project | Workshop
type Field = 'tag' | 'category'

export function archiveUrl(tag = '') {
  return withBase('/pages/posts.html') + (tag ? '?tag=' + encodeURIComponent(tag) : '')
}

export function useFilters() {
  const { route, go } = useRouter()
  const ready = ref(false)
  onMounted(() => { ready.value = true })
  const params = computed(() => new URLSearchParams(ready.value ? route.query : ''))
  const selected = computed(() => ({
    tag: params.value.getAll('tag'),
    category: params.value.getAll('category')
  }))

  function matches(item: Item) {
    const { category, tag } = selected.value
    if (category.length && !item.frontMatter.categories.some(name => category.includes(name))) return false
    return !tag.length || item.frontMatter.tags.some(name => tag.includes(name))
  }

  function toggle(field: Field, name: string) {
    const next = new URLSearchParams(params.value)
    if (next.has(field, name)) next.delete(field, name)
    else next.append(field, name)
    go(route.path + (next.size ? '?' + next : ''))
  }

  return { selected, matches, toggle, route }
}

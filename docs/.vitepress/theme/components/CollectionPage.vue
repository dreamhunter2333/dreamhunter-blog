<script lang="ts">
import { computed, defineComponent, ref, type PropType } from 'vue'
import { useData, withBase } from 'vitepress'
import type { CustomThemeConfig, Post, Project, Workshop } from '../type'
import { useFilters } from '../utils/filters'
import { ExternalLinkIcon, GitHubIcon } from './icons'

export default defineComponent({
  components: { ExternalLinkIcon, GitHubIcon },
  props: {
    kind: { type: String as PropType<'posts' | 'projects' | 'workshops'>, required: true }
  },
  setup(props) {
    const { theme } = useData<CustomThemeConfig>()
    const { matches, selected, toggle, route } = useFilters()
    const archive = props.kind === 'posts'
    const items = theme.value[props.kind]
    const { labels } = theme.value
    const fields = [
      { key: 'category', label: labels.category, names: [...new Set(items.flatMap(item => item.frontMatter.categories))].sort() },
      { key: 'tag', label: labels.tag, names: [...new Set(items.flatMap(item => item.frontMatter.tags))].sort() }
    ] as const
    const results = computed(() => items.filter(matches))
    const works = computed(() => results.value as (Project | Workshop)[])
    const byYear = computed(() => {
      const years = new Map<string, Post[]>()
      for (const post of results.value as Post[]) {
        const year = post.frontMatter.date.slice(0, 4)
        const entries = years.get(year)
        if (entries) entries.push(post)
        else years.set(year, [post])
      }
      return years
    })
    return { labels, active: ref(''), archive, fields, results, works, byYear, selected, toggle, route, withBase }
  }
})
</script>

<template>
  <Content class="vp-doc" />
  <div class="index">
    <template v-for="field in fields" :key="field.key">
      <template v-if="field.names.length">
        <button class="filter" :aria-expanded="active === field.key" @click="active = active === field.key ? '' : field.key">
          {{ field.label }}
          <span class="vpi-chevron-down"></span>
        </button>
        <div v-if="active === field.key" class="options">
          <label v-for="name in field.names" :key="name">
            <input type="checkbox" :checked="selected[field.key].includes(name)" @change="toggle(field.key, name)" />
            {{ name }}
          </label>
        </div>
      </template>
    </template>
    <small aria-live="polite">{{ results.length }} {{ archive ? labels.postUnit : labels.workUnit }}</small>
    <nav v-if="archive && byYear.size > 1" class="years" :aria-label="labels.jumpYear">
      <a v-for="[year] in byYear" :key="year" :href="'#year-' + year">{{ year }}</a>
    </nav>
    <div v-if="selected.tag.length || selected.category.length" class="chosen">
      <template v-for="{ key, label } in fields" :key="key">
        <button v-for="name in selected[key]" :key="name" :aria-label="labels.remove + label + name" @click="toggle(key, name)">
          {{ key === 'tag' ? '#' : '' }}{{ name }} ×
        </button>
      </template>
      <a :href="route.path">{{ labels.clearFilters }}</a>
    </div>
  </div>

  <p v-if="!results.length" class="empty">{{ archive ? labels.noPosts : labels.noWorks }}</p>
  <div v-else-if="archive" class="archive">
    <section v-for="[year, entries] in byYear" :id="'year-' + year" :key="year">
      <h2>{{ year }}</h2>
      <ul>
        <li v-for="{ regularPath, frontMatter: post } in entries" :key="regularPath">
          <a :href="withBase(regularPath)">
            <span>{{ post.title }}</span>
            <time :datetime="post.date.slice(0, 10)">{{ post.date.slice(5, 10).replace('-', '.') }}</time>
          </a>
        </li>
      </ul>
    </section>
  </div>

  <div v-else class="journal works">
    <article v-for="{ regularPath, frontMatter: work } in works" :key="regularPath">
      <time :datetime="work.date">
        <b>{{ work.date.slice(5, 10).replace('-', '.') }}</b>
        {{ work.date.slice(0, 4) }}
      </time>
      <div class="entry">
        <h2><a :href="work.demo || work.github" target="_blank" rel="noopener noreferrer">{{ work.title }}</a></h2>
        <p>{{ work.description }}</p>
        <div class="tags">
          <button v-for="name in work.tags" :key="name" :aria-pressed="selected.tag.includes(name)" @click="toggle('tag', name)">{{ name }}</button>
        </div>
        <div class="actions">
          <a v-if="work.demo" :href="work.demo" target="_blank" rel="noopener noreferrer"><ExternalLinkIcon /> {{ labels.demo }}</a>
          <a v-if="work.github" :href="work.github" target="_blank" rel="noopener noreferrer"><GitHubIcon /> {{ labels.github }}</a>
        </div>
      </div>
    </article>
  </div>
</template>

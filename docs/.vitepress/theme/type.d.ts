import type { DefaultTheme } from 'vitepress'

interface Entry {
  title: string
  date: string
  categories: string[]
  tags: string[]
  description?: string
  featured?: boolean
}

interface Work extends Entry {
  description: string
  icon?: string
  github?: string
  demo?: string
}

export type Post = {
  frontMatter: Entry & { content?: string }
  regularPath: string
}

export type Project = {
  frontMatter: Work & { type: 'project' }
  regularPath: string
}

export type Workshop = {
  frontMatter: Work & { type: 'workshop' }
  regularPath: string
}

export interface CustomThemeConfig extends DefaultTheme.Config {
  posts: Post[]
  projects: Project[]
  workshops: Workshop[]
  recentWorks: (Project | Workshop)[]
  about: DefaultTheme.TeamMember
  nav: { layout: string, text: string, link: string }[]
  labels: Record<string, string>
}

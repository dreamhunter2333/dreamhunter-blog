import type { DefaultTheme } from 'vitepress'

export interface Entry {
  regularPath: string
  frontMatter: {
    title: string
    date: string
    categories: string[]
    tags: string[]
    description?: string
    content?: string
    github?: string
    demo?: string
  }
}

export interface CustomThemeConfig extends DefaultTheme.Config {
  posts: Entry[]
  projects: Entry[]
  workshops: Entry[]
  recentWorks: Entry[]
  about: DefaultTheme.TeamMember
  nav: { layout: string, text: string, link: string }[]
  labels: Record<string, string>
}

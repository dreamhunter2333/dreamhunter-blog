import path from 'node:path'
import fs from 'node:fs/promises'
import matter from 'gray-matter'
import { Feed, type FeedOptions } from 'feed'
import type { Entry } from './type'

function byDate(a: Entry, b: Entry) {
  return b.frontMatter.date.localeCompare(a.frontMatter.date)
}

function names(value: unknown): string[] {
  const list = Array.isArray(value) ? value : [value]
  return list.filter((name): name is string => typeof name === 'string' && !!name.trim())
}

async function readCollection(folder: 'posts' | 'projects' | 'workshop') {
  const entries: Entry[] = []
  for await (const file of fs.glob(`docs/${folder}/**/*.md`)) {
    if (path.basename(file) === 'README.md') continue
    const { data } = matter(await fs.readFile(file, 'utf8'))
    const date = data.date instanceof Date
      ? data.date.toISOString().slice(0, 19).replace('T', ' ')
      : data.date
    if (typeof date !== 'string' || !/^\d{4}-\d\d-\d\d( \d\d:\d\d:\d\d)?$/.test(date)) {
      throw new Error(`${file} 的 date 应为 YYYY-MM-DD 或 YYYY-MM-DD HH:mm:ss`)
    }
    const relative = path.relative('docs', file).split(path.sep).join('/')
    const frontMatter = {
      title: data.title,
      description: data.description,
      content: data.content,
      github: data.github,
      demo: data.demo,
      date,
      tags: names(data.tags),
      categories: names(data.categories ?? data.category)
    }
    entries.push({ frontMatter, regularPath: '/' + relative.replace(/\.md$/, '.html') })
  }
  return entries.sort(byDate)
}

export async function getCustomConfig() {
  const [posts, projects, workshops] = await Promise.all([
    readCollection('posts'),
    readCollection('projects'),
    readCollection('workshop')
  ])
  const recentWorks = [...projects, ...workshops].sort(byDate).slice(0, 3)
  return { posts, projects, workshops, recentWorks }
}

export async function generateRSS(hostname: string, posts: Entry[], options: FeedOptions, outDir: string) {
  const feed = new Feed(options)
  for (const { frontMatter, regularPath } of posts) {
    const { date, title } = frontMatter
    const link = hostname + regularPath
    feed.addItem({
      title,
      id: link,
      link,
      content: frontMatter.content,
      date: new Date(date.includes(' ') ? date.replace(' ', 'T') + '+08:00' : date)
    })
  }
  await fs.writeFile(path.join(outDir, 'rss.xml'), feed.rss2())
}

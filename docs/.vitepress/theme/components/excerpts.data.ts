import { createContentLoader, createMarkdownRenderer } from 'vitepress'

declare const data: Record<string, string>
export { data }

export default createContentLoader('posts/**/*.md', {
  includeSrc: true,
  async transform(pages) {
    const md = await createMarkdownRenderer('docs')
    const excerpts: Record<string, string> = {}
    for (const { url, src, frontmatter } of pages) {
      if (!src || frontmatter.description) continue
      const tokens = md.parse(src, {})
      for (const [index, token] of tokens.entries()) {
        if (token.type !== 'inline' || token.level !== 1 || tokens[index - 1]?.type !== 'paragraph_open') continue
        const paragraph = (i: number) => tokens[i]?.children?.filter(t => t.type === 'text' || t.type === 'code_inline')
          .map(t => t.content).join('').trim()
        let text = paragraph(index)
        if (!text || text.startsWith('http')) continue
        if (text.length < 60 && tokens[index + 2]?.type === 'paragraph_open') {
          text += paragraph(index + 3) ?? ''
        }
        const preview = text.slice(0, 110)
        const end = Math.max(preview.lastIndexOf('。'), preview.lastIndexOf('，'))
        excerpts[url] = text.length <= 110 ? text : preview.slice(0, end > 60 ? end : 110) + '…'
        break
      }
    }
    return excerpts
  }
})

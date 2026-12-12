import process from 'node:process'
import matter from 'gray-matter'
import { SiteConfig, defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'
import { withPwa } from '@vite-pwa/vitepress'
import { getCustomConfig, generateRSS } from './theme/serverUtils'
import { CustomThemeConfig } from './theme/type'

const { data: site } = matter.read('docs/_data/site.md')
const hostname = 'https://dreamhunter2333.com'

export default withPwa(withMermaid(defineConfig<CustomThemeConfig>({
    lang: 'zh-CN',
    ignoreDeadLinks: ['http://localhost:8089'],
    srcExclude: ['_data/**', 'projects/**/*.md', 'workshop/**/*.md'],
    markdown: { headers: { level: [2] } },
    scrollOffset: 22,
    title: site.title,
    description: site.description,
    vite: {
        ssr: { noExternal: ['mermaid', 'vitepress-plugin-mermaid'] },
        optimizeDeps: { include: ['mermaid', 'dayjs'] }
    },
    head: [
        ['link', { rel: 'icon', href: '/favicon.ico' }],
        ['meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }],
        ['meta', { name: 'mobile-web-app-capable', content: 'yes' }],
        ['meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' }],
        ['link', { rel: 'apple-touch-icon', href: site.about.avatar }],
        ['meta', { name: 'theme-color', content: '#FCFAF5', media: '(prefers-color-scheme: light)' }],
        ['meta', { name: 'theme-color', content: '#211F1D', media: '(prefers-color-scheme: dark)' }],
        // 防止页面刷新白屏闪烁 - 立即设置背景色和主题
        ['script', {}, `
            (function() {
                const theme = localStorage.getItem('vitepress-theme-appearance') || 'auto';
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                const isDark = theme === 'dark' || (theme === 'auto' && prefersDark);
                document.documentElement.classList.toggle('dark', isDark);
            })();
        `],
        ['style', {}, `
            html { background-color: #FCFAF5; }
            html.dark { background-color: #211F1D; }
        `]
    ],
    pwa: {
        registerType: 'autoUpdate',
        devOptions: {
            enabled: true
        },
        workbox: {
            globPatterns: ['{favicon.ico,vp-icons.css,assets/style.*.css}'],
            navigateFallback: null,
            disableDevLogs: true
        },
        manifest: {
            lang: 'zh-CN',
            name: site.title,
            short_name: 'DH Blog',
            description: site.description,
            theme_color: '#FCFAF5',
            background_color: '#FCFAF5',
            display: 'standalone',
            icons: [
                {
                    src: site.about.avatar,
                    sizes: '192x192'
                }
            ]
        }
    },
    buildEnd: async (siteConfig: SiteConfig<CustomThemeConfig>) => {
        await generateRSS(
            hostname,
            siteConfig.site?.themeConfig?.posts || [],
            {
                id: hostname,
                title: site.title,
                description: site.title,
                link: hostname,
                copyright: `Copyright © 2019-${new Date().getFullYear()} DreamHunter`,
            },
            siteConfig.outDir
        )
    },
    themeConfig: {
        ...await getCustomConfig(),
        about: site.about,
        nav: site.nav,
        labels: site.labels,
        search: {
            provider: 'local',
            options: { translations: site.search }
        },
        outline: {
            label: '页面导航'
        },
        lastUpdated: {
            text: '最后更新于',
            formatOptions: {
                dateStyle: 'short',
                timeStyle: 'medium'
            }
        },

        langMenuLabel: '多语言',
        returnToTopLabel: site.labels.backToTop,
        sidebarMenuLabel: '菜单',
        darkModeSwitchLabel: '主题',
        lightModeSwitchTitle: '切换到浅色模式',
        darkModeSwitchTitle: '切换到深色模式',
        socialLinks: [
            ...site.socialLinks,
            {
                icon: {
                    svg: '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 448 512"><path d="M128.081 415.959c0 35.369-28.672 64.041-64.041 64.041S0 451.328 0 415.959s28.672-64.041 64.041-64.041s64.04 28.673 64.04 64.041zm175.66 47.25c-8.354-154.6-132.185-278.587-286.95-286.95C7.656 175.765 0 183.105 0 192.253v48.069c0 8.415 6.49 15.472 14.887 16.018c111.832 7.284 201.473 96.702 208.772 208.772c.547 8.397 7.604 14.887 16.018 14.887h48.069c9.149.001 16.489-7.655 15.995-16.79zm144.249.288C439.596 229.677 251.465 40.445 16.503 32.01C7.473 31.686 0 38.981 0 48.016v48.068c0 8.625 6.835 15.645 15.453 15.999c191.179 7.839 344.627 161.316 352.465 352.465c.353 8.618 7.373 15.453 15.999 15.453h48.068c9.034-.001 16.329-7.474 16.005-16.504z" fill="currentColor"></path></svg>'
                },
                link: process.env.NODE_ENV === 'production' ? '/rss.xml' : hostname + '/rss.xml',
                ariaLabel: 'Rss'
            }
        ],
        docFooter: {
            prev: false,
            next: false
        },
        footer: {
            copyright: `Copyright © 2019-${new Date().getFullYear()} DreamHunter`
        },
    },
    sitemap: {
        hostname,
        transformItems: items => items.filter(item => !['pages/poc.html', 'pages/poc-archive.html'].includes(item.url))
    },
})))

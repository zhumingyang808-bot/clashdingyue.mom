import { defineConfig, type HeadConfig, type PageData } from 'vitepress';
import path from 'node:path';
import { TOP_NAV, GLOBAL_DOC_SIDEBAR } from '../../src/data/navigation';

const SITE_ORIGIN = 'https://clashdingyue.mom';
const SITE_NAME = 'Clash订阅指南';
const IS_INDEXABLE = process.env.PUBLIC_INDEXABLE === 'true';
const OUT_DIR = IS_INDEXABLE ? '../dist-prod' : '../dist-preview';

function toCanonicalPath(relativePath: string): string {
  if (relativePath === 'index.md') return '/';
  if (relativePath === '404.md') return '/404.html';
  const clean = relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '/');
  const prefixed = clean.startsWith('/') ? clean : `/${clean}`;
  return prefixed.endsWith('/') ? prefixed : `${prefixed}/`;
}

function buildBreadcrumbs(canonicalPath: string, title: string) {
  const items: { '@type': string; position: number; name: string; item: string }[] = [
    { '@type': 'ListItem', position: 1, name: '首页', item: `${SITE_ORIGIN}/` },
  ];
  if (canonicalPath === '/' || canonicalPath === '/404.html') return items;

  const sectionNames: Record<string, string> = {
    subscription: 'Clash订阅',
    airport: '机场推荐',
    brands: '品牌大全',
    plans: '套餐价格',
    compare: '横向比较',
    clients: '客户端百科',
    configuration: '配置教程',
    nodes: '节点知识',
    troubleshooting: '故障排查',
    guides: '新手与进阶指南',
    ai: 'AI与场景',
    tools: '选购工具',
    faq: '常见问题',
    articles: '全部文章',
    about: '关于本站',
    'editorial-policy': '编辑规范',
    'data-sources': '资料来源',
    disclosure: '推广披露',
    corrections: '信息纠错',
    privacy: '隐私政策',
    terms: '使用条款',
    changelog: '更新记录',
    sitemap: '网站地图',
  };

  const parts = canonicalPath.split('/').filter(Boolean);
  if (parts.length === 1) {
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: sectionNames[parts[0]] || title,
      item: `${SITE_ORIGIN}/${parts[0]}/`,
    });
  } else if (parts.length >= 2) {
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: sectionNames[parts[0]] || parts[0],
      item: `${SITE_ORIGIN}/${parts[0]}/`,
    });
    items.push({
      '@type': 'ListItem',
      position: 3,
      name: title,
      item: `${SITE_ORIGIN}${canonicalPath}`,
    });
  }
  return items;
}

export default defineConfig({
  lang: 'zh-CN',
  title: SITE_NAME,
  titleTemplate: ':title｜Clash订阅指南',
  description:
    'Clash订阅指南提供Clash机场推荐、订阅链接获取与导入、节点选择、套餐价格对比及配置教程，涵盖Clash Verge Rev、Mihomo、订阅更新失败与节点超时等常见问题。',
  outDir: OUT_DIR,
  cleanUrls: false,
  lastUpdated: false,
  appearance: true,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.svg' }],
    ['meta', { name: 'theme-color', content: '#2563EB' }],
    ['meta', { property: 'og:site_name', content: SITE_NAME }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { property: 'og:image', content: `${SITE_ORIGIN}/og-cover.svg` }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['link', { rel: 'alternate', type: 'application/rss+xml', title: `${SITE_NAME} RSS`, href: `${SITE_ORIGIN}/rss.xml` }],
  ],
  vite: {
    resolve: {
      alias: {
        '@data': path.resolve(__dirname, '../../src/data'),
        '@lib': path.resolve(__dirname, '../../src/lib'),
      },
    },
    define: {
      __PUBLIC_INDEXABLE__: JSON.stringify(IS_INDEXABLE),
      __SITE_ORIGIN__: JSON.stringify(SITE_ORIGIN),
    },
  },
  themeConfig: {
    siteTitle: SITE_NAME,
    logo: '/favicon.svg',
    nav: TOP_NAV.map((item) => ({
      text: item.text,
      link: item.link,
    })),
    sidebar: GLOBAL_DOC_SIDEBAR,
    outline: {
      level: [2, 3],
      label: '本文目录',
    },
    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },
    darkModeSwitchLabel: '外观切换',
    lightModeSwitchTitle: '切换到冰晶浅色模式',
    darkModeSwitchTitle: '切换到石墨深色模式',
    sidebarMenuLabel: '文档目录',
    returnToTopLabel: '返回顶部',
  },
  transformHead({ pageData }: { pageData: PageData }): HeadConfig[] {
    const canonicalPath = toCanonicalPath(pageData.relativePath);
    const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
    const is404 = pageData.relativePath === '404.md' || pageData.isNotFound;
    const isNoindex = !IS_INDEXABLE || is404 || pageData.frontmatter?.noindex === true;
    const pageTitle =
      canonicalPath === '/'
        ? 'Clash订阅指南｜Clash机场推荐、订阅链接与节点配置教程'
        : pageData.frontmatter?.seoTitle || `${pageData.title || SITE_NAME}｜${SITE_NAME}`;
    const pageDesc =
      pageData.frontmatter?.description ||
      pageData.description ||
      '提供Clash订阅链接使用指南、Clash机场推荐、节点订阅、套餐价格对比及客户端配置教程。';
    const updatedAt = pageData.frontmatter?.updatedAt || '2026-12-20';
    const isArticle = Boolean(pageData.frontmatter?.articleNum);

    const head: HeadConfig[] = [
      ['meta', { name: 'robots', content: isNoindex ? 'noindex, nofollow' : 'index, follow' }],
      ['meta', { property: 'og:title', content: pageTitle }],
      ['meta', { property: 'og:description', content: pageDesc }],
      ['meta', { property: 'og:url', content: canonicalUrl }],
      ['meta', { property: 'og:type', content: isArticle ? 'article' : 'website' }],
    ];

    if (!is404) {
      head.push(['link', { rel: 'canonical', href: canonicalUrl }]);
    }

    const graph: Record<string, unknown>[] = [
      {
        '@type': 'Organization',
        '@id': `${SITE_ORIGIN}/#organization`,
        name: SITE_NAME,
        url: `${SITE_ORIGIN}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_ORIGIN}/favicon.svg`,
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_ORIGIN}/#website`,
        url: `${SITE_ORIGIN}/`,
        name: SITE_NAME,
        inLanguage: 'zh-CN',
        publisher: { '@id': `${SITE_ORIGIN}/#organization` },
      },
    ];

    if (!is404) {
      const breadcrumbs = buildBreadcrumbs(canonicalPath, pageData.title || SITE_NAME);
      if (breadcrumbs.length > 1) {
        graph.push({
          '@type': 'BreadcrumbList',
          '@id': `${canonicalUrl}#breadcrumb`,
          itemListElement: breadcrumbs,
        });
      }

      if (isArticle) {
        graph.push({
          '@type': 'Article',
          '@id': `${canonicalUrl}#article`,
          headline: pageData.title,
          description: pageDesc,
          inLanguage: 'zh-CN',
          datePublished: updatedAt,
          dateModified: updatedAt,
          mainEntityOfPage: canonicalUrl,
          author: { '@id': `${SITE_ORIGIN}/#organization` },
          publisher: { '@id': `${SITE_ORIGIN}/#organization` },
          image: `${SITE_ORIGIN}/og-cover.svg`,
        });
      } else {
        graph.push({
          '@type': 'WebPage',
          '@id': `${canonicalUrl}#webpage`,
          url: canonicalUrl,
          name: pageData.title || SITE_NAME,
          description: pageDesc,
          inLanguage: 'zh-CN',
          isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
        });
      }
    }

    head.push([
      'script',
      { type: 'application/ld+json' },
      JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': graph,
      }),
    ]);

    return head;
  },
});

import { watch, onMounted } from 'vue';
import { useData, useRoute } from 'vitepress';

const SITE_ORIGIN = 'https://clashdingyue.mom';
const SITE_NAME = 'Clash订阅指南';

const SECTION_NAMES: Record<string, string> = {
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

function normalizePath(p: string): string {
  if (!p || p === '/' || p === '/index.html') return '/';
  const cleaned = p.replace(/index\.html$/, '');
  return cleaned.endsWith('/') || cleaned.endsWith('.html') ? cleaned : `${cleaned}/`;
}

function upsertMeta(attrName: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attrName}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * 同步 VitePress 客户端 SPA 路由切换时的 Canonical、Open Graph 与 JSON-LD，
 * 避免切换页面后残留上一页元数据或重复注入 Canonical 标签。
 */
export function useRouteSeoSync() {
  const route = useRoute();
  const { page, frontmatter } = useData();

  function syncHead() {
    if (typeof document === 'undefined') return;
    const is404 = page.value.isNotFound || route.path === '/404.html';
    const normPath = is404 ? '/404.html' : normalizePath(route.path);
    const canonicalUrl = `${SITE_ORIGIN}${normPath}`;
    const pageTitle =
      normPath === '/'
        ? 'Clash订阅指南｜Clash机场推荐、订阅链接与节点配置教程'
        : `${page.value.title || SITE_NAME}｜${SITE_NAME}`;
    const pageDesc =
      frontmatter.value?.description ||
      page.value.description ||
      'Clash订阅指南提供Clash机场推荐、订阅链接获取与导入、节点选择、套餐价格对比及配置教程。';
    const isArticle = Boolean(frontmatter.value?.articleNum);
    const updatedAt = frontmatter.value?.updatedAt || '2026-12-20';

    // 1. Canonical（确保全局唯一，404 移除）
    const existingCanonicals = [...document.head.querySelectorAll('link[rel="canonical"]')];
    if (is404) {
      existingCanonicals.forEach((el) => el.remove());
    } else {
      const target = (existingCanonicals[0] as HTMLLinkElement) || document.createElement('link');
      if (!existingCanonicals[0]) {
        target.setAttribute('rel', 'canonical');
        document.head.appendChild(target);
      }
      target.setAttribute('href', canonicalUrl);
      existingCanonicals.slice(1).forEach((dup) => dup.remove());
    }

    // 2. Open Graph & Description
    upsertMeta('name', 'description', pageDesc);
    upsertMeta('property', 'og:title', pageTitle);
    upsertMeta('property', 'og:description', pageDesc);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:type', isArticle ? 'article' : 'website');

    // 3. JSON-LD（原地更新单个脚本，避免重复堆积）
    const graph: Record<string, unknown>[] = [
      {
        '@type': 'Organization',
        '@id': `${SITE_ORIGIN}/#organization`,
        name: SITE_NAME,
        url: `${SITE_ORIGIN}/`,
        logo: { '@type': 'ImageObject', url: `${SITE_ORIGIN}/favicon.svg` },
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
      const parts = normPath.split('/').filter(Boolean);
      const crumbs = [{ '@type': 'ListItem', position: 1, name: '首页', item: `${SITE_ORIGIN}/` }];
      if (parts.length === 1) {
        crumbs.push({
          '@type': 'ListItem',
          position: 2,
          name: SECTION_NAMES[parts[0]] || page.value.title || parts[0],
          item: `${SITE_ORIGIN}/${parts[0]}/`,
        });
      } else if (parts.length >= 2) {
        crumbs.push({
          '@type': 'ListItem',
          position: 2,
          name: SECTION_NAMES[parts[0]] || parts[0],
          item: `${SITE_ORIGIN}/${parts[0]}/`,
        });
        crumbs.push({
          '@type': 'ListItem',
          position: 3,
          name: page.value.title || SITE_NAME,
          item: canonicalUrl,
        });
      }
      if (crumbs.length > 1) {
        graph.push({
          '@type': 'BreadcrumbList',
          '@id': `${canonicalUrl}#breadcrumb`,
          itemListElement: crumbs,
        });
      }

      if (isArticle) {
        graph.push({
          '@type': 'Article',
          '@id': `${canonicalUrl}#article`,
          headline: page.value.title,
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
          name: page.value.title || SITE_NAME,
          description: pageDesc,
          inLanguage: 'zh-CN',
          isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
        });
      }
    }

    const existingLd = [...document.head.querySelectorAll('script[type="application/ld+json"]')];
    const ldEl = existingLd[0] || document.createElement('script');
    if (!existingLd[0]) {
      ldEl.setAttribute('type', 'application/ld+json');
      document.head.appendChild(ldEl);
    }
    ldEl.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
    existingLd.slice(1).forEach((dup) => dup.remove());
  }

  onMounted(() => {
    syncHead();
  });

  watch(
    () => [route.path, page.value.title, page.value.isNotFound],
    () => {
      syncHead();
    },
  );
}

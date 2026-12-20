<script setup lang="ts">
import { computed } from 'vue';
import { useData, useRoute } from 'vitepress';

const { frontmatter } = useData();
const route = useRoute();

const sectionMap: Record<string, { name: string; href: string }> = {
  subscription: { name: 'Clash订阅', href: '/subscription/' },
  airport: { name: '机场推荐', href: '/airport/' },
  brands: { name: '品牌大全', href: '/brands/' },
  plans: { name: '套餐价格', href: '/plans/' },
  compare: { name: '横向比较', href: '/compare/' },
  clients: { name: '客户端百科', href: '/clients/' },
  configuration: { name: '配置教程', href: '/configuration/' },
  nodes: { name: '节点知识', href: '/nodes/' },
  troubleshooting: { name: '故障排查', href: '/troubleshooting/' },
  guides: { name: '新手与进阶指南', href: '/guides/' },
  ai: { name: 'AI与场景', href: '/ai/' },
  tools: { name: '选购工具', href: '/tools/' },
  faq: { name: '常见问题', href: '/faq/' },
  articles: { name: '全部文章', href: '/articles/' },
};

const section = computed(() => {
  const seg = route.path.split('/').filter(Boolean)[0];
  return seg ? sectionMap[seg] || null : null;
});
</script>

<template>
  <div v-if="frontmatter.layout !== 'page'" class="article-meta-bar" data-pagefind-ignore>
    <nav class="meta-crumb" aria-label="面包屑导航">
      <a href="/">首页</a>
      <template v-if="section">
        <span aria-hidden="true">/</span>
        <a :href="section.href">{{ section.name }}</a>
      </template>
      <template v-if="frontmatter.groupLabel">
        <span aria-hidden="true">/</span>
        <span class="crumb-cur">{{ frontmatter.groupLabel }}</span>
      </template>
    </nav>
    <div v-if="frontmatter.updatedAt || frontmatter.isPillar" class="meta-tags">
      <span v-if="frontmatter.isPillar" class="pillar-badge">核心支柱长文</span>
      <span v-if="frontmatter.updatedAt" class="date-badge">复核更新：{{ frontmatter.updatedAt }}</span>
    </div>
  </div>
</template>

<style scoped>
.article-meta-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--ic-border);
  font-size: 13px;
}

.meta-crumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  color: var(--ic-muted);
}

.meta-crumb a {
  color: var(--ic-muted);
  text-decoration: none;
}

.meta-crumb a:hover {
  color: var(--ic-primary);
}

.crumb-cur {
  color: var(--ic-ink);
  font-weight: 600;
}

.meta-tags {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pillar-badge {
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  background: var(--ic-ice);
  color: var(--ic-primary);
}

.date-badge {
  font-size: 12px;
  color: var(--ic-muted);
}
</style>

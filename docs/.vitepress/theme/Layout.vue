<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue';
import DefaultTheme from 'vitepress/theme';
import PagefindSearch from './components/PagefindSearch.vue';
import ArticleMetaBar from './components/ArticleMetaBar.vue';
import RightRailContext from './components/RightRailContext.vue';
import SiteFooter from './components/SiteFooter.vue';
import { useRouteSeoSync } from './composables/useRouteSeoSync';

const { Layout } = DefaultTheme;
useRouteSeoSync();

function onScroll() {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('ic-scrolled', window.scrollY > 12);
}

onMounted(() => {
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
});
</script>

<template>
  <Layout>
    <template #nav-bar-content-before>
      <div class="nav-search-slot" data-pagefind-ignore>
        <PagefindSearch mode="nav" />
      </div>
    </template>

    <template #doc-before>
      <ArticleMetaBar />
    </template>

    <!-- 放在目录上方，避免目录水合展开时推挤下方区块产生 CLS -->
    <template #aside-outline-before>
      <RightRailContext />
    </template>

    <template #not-found>
      <section class="nf-wrap">
        <div class="nf-card ic-glass-panel">
          <span class="ic-pill">HTTP 404</span>
          <h1>404 — 页面未找到</h1>
          <p>您访问的地址不存在或已被移动。可按 Ctrl+K / Command+K 搜索全站内容，或从下方核心入口继续浏览：</p>
          <div class="nf-actions">
            <a href="/" class="ic-btn-primary">返回首页</a>
            <a href="/airport/ranking/" class="ic-btn-secondary">Clash 机场排行榜</a>
            <a href="/troubleshooting/" class="ic-btn-secondary">故障排查中心</a>
            <a href="/sitemap/" class="ic-btn-secondary">HTML 网站地图</a>
          </div>
        </div>
      </section>
    </template>

    <template #layout-bottom>
      <SiteFooter />
    </template>
  </Layout>
</template>

<style scoped>
.nav-search-slot {
  display: flex;
  align-items: center;
  margin-right: 12px;
}

.nf-wrap {
  max-width: 720px;
  margin: 72px auto;
  padding: 0 20px;
}

.nf-card {
  padding: 36px 28px;
  text-align: center;
}

.nf-card h1 {
  margin: 14px 0 10px;
  font-size: 2rem;
  font-weight: 850;
  color: var(--ic-ink);
}

.nf-card p {
  margin: 0 0 22px;
  font-size: 15px;
  line-height: 1.7;
  color: var(--ic-muted);
}

.nf-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}
</style>

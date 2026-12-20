<script setup lang="ts">
import { FOOTER_COLUMNS } from '@data/navigation';
</script>

<template>
  <footer class="site-footer" aria-label="网站页脚导航" data-pagefind-ignore>
    <div class="footer-inner">
      <div class="footer-grid">
        <!-- 左栏：本站 Logo、名称与定位 -->
        <div class="footer-brand">
          <a href="/" class="footer-logo-link">
            <img src="/favicon.svg" alt="Clash订阅指南图标" width="36" height="36" loading="lazy" />
            <span>Clash订阅指南</span>
          </a>
          <p class="footer-tagline">
            专业的中文 Clash 订阅知识库、机场推荐平台、客户端使用手册与网络问题解决中心。覆盖订阅购买、多平台客户端导入、规则与 TUN 配置及全链路故障排查。
          </p>
          <p class="footer-disclaimer">
            声明：本站为独立中文技术文档与推荐指南，并非 Clash、Mihomo 或任何第三方代理客户端开发团队官方网站。
          </p>
        </div>

        <!-- 中栏：核心栏目与知识库 -->
        <div class="footer-col">
          <h3 class="footer-heading">核心栏目与知识库</h3>
          <ul class="footer-links">
            <li v-for="item in FOOTER_COLUMNS.knowledge" :key="item.link">
              <a :href="item.link">{{ item.text }}</a>
            </li>
          </ul>
        </div>

        <!-- 右栏：关于、规范与政策 -->
        <div class="footer-col">
          <h3 class="footer-heading">关于与站点规范</h3>
          <ul class="footer-links">
            <li v-for="item in FOOTER_COLUMNS.policies" :key="item.link">
              <a :href="item.link">{{ item.text }}</a>
            </li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© 2026 Clash订阅指南（clashdingyue.mom）· 保留所有权利</span>
        <div class="footer-meta-links">
          <a href="/sitemap/">HTML 地图</a>
          <a href="/sitemap.xml" target="_blank" rel="noopener">XML Sitemap</a>
          <a href="/rss.xml" target="_blank" rel="noopener">RSS 订阅</a>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  margin-top: 56px;
  border-top: 1px solid var(--ic-border);
  background: var(--ic-glass);
  backdrop-filter: blur(16px);
}

.footer-inner {
  max-width: 1320px;
  margin: 0 auto;
  padding: 44px 24px 28px;
}

.footer-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr;
  gap: 36px;
}

.footer-logo-link {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 800;
  color: var(--ic-ink);
  text-decoration: none;
}

.footer-tagline {
  margin: 14px 0 10px;
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--ic-muted);
}

.footer-disclaimer {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: var(--ic-muted);
  opacity: 0.9;
}

.footer-heading {
  margin: 0 0 14px;
  font-size: 14px;
  font-weight: 800;
  color: var(--ic-ink);
}

.footer-links {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px 16px;
}

.footer-links a {
  font-size: 13.5px;
  color: var(--ic-muted);
  text-decoration: none;
  transition: color 0.16s ease;
}

.footer-links a:hover {
  color: var(--ic-primary);
}

.footer-bottom {
  margin-top: 32px;
  padding-top: 18px;
  border-top: 1px solid var(--ic-border);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  font-size: 12.5px;
  color: var(--ic-muted);
}

.footer-meta-links {
  display: flex;
  gap: 16px;
}

.footer-meta-links a {
  color: var(--ic-muted);
  text-decoration: none;
}

.footer-meta-links a:hover {
  color: var(--ic-primary);
}

@media (max-width: 900px) {
  .footer-grid {
    grid-template-columns: 1fr;
    gap: 28px;
  }
}

@media (max-width: 480px) {
  .footer-links {
    grid-template-columns: 1fr;
  }
}
</style>

<script setup lang="ts">
import { TOP_SIX_BRANDS, BRANDS } from '@data/brands';
import { COUPON_BRANDS } from '@data/plans';
import { CLIENTS } from '@data/clients';
import { ARTICLES, ARTICLE_GROUPS } from '@data/articles';
import { formatCny } from '@lib/pricing';
import PagefindSearch from './PagefindSearch.vue';
import HeroVisual3D from './HeroVisual3D.vue';
import KuailiSpotlight from './KuailiSpotlight.vue';
import BrandLogoBadge from './BrandLogoBadge.vue';
import AffiliateLink from './AffiliateLink.vue';
import TroubleshootCenter from './TroubleshootCenter.vue';
import FaqAccordion from './FaqAccordion.vue';

const pillarArticles = ARTICLES.filter((a) => a.isPillar);
const featuredCoupons = COUPON_BRANDS.slice(0, 6);
const topClients = CLIENTS.slice(0, 6);

const ONBOARDING_STEPS = [
  { num: '01', title: '选择订阅服务', desc: '按预算与周期挑选稳定 Clash 机场', href: '/airport/' },
  { num: '02', title: '安装客户端', desc: 'Windows/macOS/Android/iOS 官方选型', href: '/clients/' },
  { num: '03', title: '导入订阅链接', desc: '一键导入、URL 粘贴与自动更新设置', href: '/subscription/how-to-get-and-use/' },
  { num: '04', title: '选择节点与分流', desc: '配置 Rule 规则、策略组与 TUN 模式', href: '/configuration/system-proxy-tun-global/' },
  { num: '05', title: '解决连接问题', desc: '403 更新报错、节点超时与 DNS 修复', href: '/troubleshooting/' },
];

const OS_GUIDES = [
  { os: 'Windows 10/11', rec: 'Clash Verge Rev · 服务模式 TUN', href: '/clients/clash-verge-rev-windows/' },
  { os: 'macOS（M 系列/Intel）', rec: 'Clash Verge Rev / Stash 原生配置', href: '/clients/macos-client-setup/' },
  { os: 'Android 手机', rec: 'CMFA / FlClash / v2rayNG 后台保活', href: '/clients/android-client-guide/' },
  { os: 'iPhone / iPad', rec: 'Shadowrocket 小火箭 / Stash 指南', href: '/clients/shadowrocket-subscription/' },
  { os: 'OpenWrt 软路由', rec: 'OpenClash 家庭多设备统一分流', href: '/ai/home-multi-device-traffic/' },
];
</script>

<template>
  <div class="home-shell">
    <!-- 01 & 02. 首屏：非对称文档入口 + 大型玻璃搜索 + 原创 3D 冰晶订阅文件装置 -->
    <section class="hero-section">
      <div class="hero-grid">
        <div class="hero-left">
          <div class="hero-kicker">
            <span class="kicker-dot"></span>
            <span>中文 Clash 订阅技术手册 · 30 家品牌实录 · 40 篇深度文档</span>
          </div>

          <h1 class="hero-h1">Clash订阅与机场推荐指南</h1>

          <p class="hero-sub">
            2027 Clash机场选购前瞻、节点订阅、套餐对比与客户端使用教程。
          </p>

          <div class="hero-search-wrap">
            <PagefindSearch mode="hero" placeholder="搜索Clash订阅、机场、节点或故障问题……" />
          </div>

          <div class="hero-actions">
            <a href="/airport/ranking/" class="ic-btn-primary">查看Clash机场推荐</a>
            <a href="/subscription/how-to-get-and-use/" class="ic-btn-secondary">订阅导入教程</a>
            <a href="/troubleshooting/" class="ic-btn-secondary">解决订阅问题</a>
          </div>

          <div class="hero-price-strip" aria-label="主流套餐价格速览">
            <a href="/brands/kuaili/" class="price-pill">
              <strong>快狸小狸</strong> 折后 ¥17.60/月 · 150GB
            </a>
            <a href="/brands/guangnianti/" class="price-pill">
              <strong>光年梯年付</strong> ¥89/年 · 月均 ¥7.42
            </a>
            <a href="/airport/2027-clash-airport-guide/" class="price-pill">
              <strong>2027 机场选购前瞻</strong> 协议与套餐趋势
            </a>
          </div>
        </div>

        <div class="hero-right">
          <HeroVisual3D />
        </div>
      </div>
    </section>

    <!-- 03. 第二屏：五步横向订阅快速入门路径 -->
    <section class="home-block" aria-label="Clash 订阅快速入门路径">
      <div class="block-head">
        <div>
          <span class="block-eyebrow">QUICKSTART PATH</span>
          <h2 class="block-title">五步跑通你的第一条 Clash 订阅</h2>
        </div>
        <a href="/tools/" class="block-more">按设备定制路径 →</a>
      </div>

      <div class="steps-rail">
        <a v-for="step in ONBOARDING_STEPS" :key="step.num" :href="step.href" class="step-node ic-glass-card">
          <div class="step-top">
            <span class="step-num">{{ step.num }}</span>
            <span class="step-arrow" aria-hidden="true">→</span>
          </div>
          <h3>{{ step.title }}</h3>
          <p>{{ step.desc }}</p>
        </a>
      </div>
    </section>

    <!-- 04. 编辑推荐第一名：快狸独立精选 -->
    <section class="home-block">
      <KuailiSpotlight />
    </section>

    <!-- 05. Clash 机场排行榜前六精选 -->
    <section class="home-block" aria-label="Clash 机场排行榜前六精选">
      <div class="block-head">
        <div>
          <span class="block-eyebrow">EDITORIAL TOP 6</span>
          <h2 class="block-title">Clash 机场推荐前六榜单</h2>
        </div>
        <div class="head-links">
          <a href="/airport/ranking/" class="block-more">查看全部 {{ BRANDS.length }} 家排行榜 →</a>
          <a href="/compare/" class="block-more-alt">横向对比工具</a>
        </div>
      </div>

      <div class="top6-grid">
        <article v-for="b in TOP_SIX_BRANDS" :key="b.id" class="t6-card ic-glass-card">
          <div class="t6-head">
            <span class="t6-rank" :class="{ isFirst: b.rank === 1 }">#{{ b.rank }}</span>
            <BrandLogoBadge :brand-id="b.id" :name="b.name" :accent-color="b.accentColor" :size="42" />
            <div class="t6-meta">
              <a :href="`/brands/${b.slug}/`" class="t6-name">{{ b.name }}</a>
              <span class="t6-price">
                {{ b.plans[0].discountedPriceLabel || `${formatCny(b.plans[0].price)}/月` }}
                <template v-if="b.plans[0].trafficGb"> · {{ b.plans[0].trafficGb }}GB</template>
              </span>
            </div>
          </div>
          <p class="t6-desc">{{ b.tagline }}</p>
          <div class="t6-tags">
            <span v-if="b.couponCode" class="t6-coupon">优惠码 {{ b.couponCode }}</span>
            <span class="t6-cycle">{{ b.plans.length }} 档收录套餐</span>
          </div>
          <div class="t6-actions">
            <AffiliateLink :brand-id="b.id" variant="compact">前往官网</AffiliateLink>
            <a :href="`/brands/${b.slug}/`" class="t6-detail">独立档案</a>
          </div>
        </article>
      </div>
    </section>

    <!-- 06. 订阅套餐与优惠码双栏速览 -->
    <section class="home-block">
      <div class="split-panel">
        <div class="split-left ic-glass-panel">
          <span class="block-eyebrow">FIXED BILLING CYCLES</span>
          <h2 class="block-title">按付费周期精准选购套餐</h2>
          <p class="split-desc">
            严格区分月付、年付折合月均与一次性不限时总流量，拒绝将总流量混淆为月流量，配套透明每 GB 与倍率核算工具。
          </p>
          <div class="cycle-links">
            <a href="/airport/cheap/" class="cycle-tile">
              <strong>20 元以内月付</strong>
              <span>逐光云 ¥15 / 光速云 ¥17 / 小狸折后 ¥17.6</span>
            </a>
            <a href="/airport/yearly/" class="cycle-tile">
              <strong>轻量省心年付</strong>
              <span>光年梯 ¥89/年 · 快狸森狸折后 ¥96/年</span>
            </a>
            <a href="/airport/unlimited/" class="cycle-tile">
              <strong>不限时永久流量</strong>
              <span>狸王 100G ¥99 · 光速云 247G ¥147 · U1S1 288G ¥168</span>
            </a>
          </div>
          <div class="split-cta">
            <a href="/plans/" class="ic-btn-primary">打开完整套餐价格表</a>
            <a href="/tools/" class="ic-btn-secondary">每 GB 成本计算器</a>
          </div>
        </div>

        <div class="split-right ic-glass-card">
          <div class="sr-head">
            <h3>最新收录机场优惠码</h3>
            <a href="/airport/coupons/">全部 {{ COUPON_BRANDS.length }} 个 →</a>
          </div>
          <div class="mini-coupons">
            <div v-for="cb in featuredCoupons" :key="cb.id" class="mc-row">
              <div>
                <a :href="`/brands/${cb.slug}/`" class="mc-brand">{{ cb.name }}</a>
                <span class="mc-plan">{{ cb.plans[0].name }}</span>
              </div>
              <div class="mc-right">
                <code>{{ cb.couponCode }}</code>
                <AffiliateLink :brand-id="cb.id" variant="text">去结算</AffiliateLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 07 & 08. 主流客户端导航 + 不同操作系统教程 -->
    <section class="home-block">
      <div class="block-head">
        <div>
          <span class="block-eyebrow">CLIENTS & PLATFORMS</span>
          <h2 class="block-title">主流代理客户端与全平台教程</h2>
        </div>
        <a href="/clients/" class="block-more">查看客户端兼容性对照表 →</a>
      </div>

      <div class="clients-bento">
        <div class="os-column ic-glass-panel">
          <h3>按操作系统直达安装手册</h3>
          <div class="os-list">
            <a v-for="item in OS_GUIDES" :key="item.os" :href="item.href" class="os-row">
              <strong>{{ item.os }}</strong>
              <span>{{ item.rec }}</span>
            </a>
          </div>
        </div>

        <div class="client-cards">
          <a v-for="c in topClients" :key="c.id" :href="c.guideHref" class="cl-card ic-glass-card">
            <div class="cl-top">
              <strong>{{ c.name }}</strong>
              <span class="cl-cat">{{ c.category }}</span>
            </div>
            <p class="cl-sum">{{ c.summary }}</p>
            <div class="cl-meta">{{ c.platforms.join(' / ') }} · 核心：{{ c.core }}</div>
          </a>
        </div>
      </div>
    </section>

    <!-- 09, 11, 12. 配置分流 / 节点线路 / AI 与流媒体三维专题 -->
    <section class="home-block">
      <div class="block-head">
        <div>
          <span class="block-eyebrow">TECHNICAL MANUAL</span>
          <h2 class="block-title">配置分流、节点线路与 AI 场景知识</h2>
        </div>
        <a href="/guides/" class="block-more">查看系统学习路线 →</a>
      </div>

      <div class="knowledge-trio">
        <div class="kt-col ic-glass-card">
          <span class="kt-badge">配置与分流</span>
          <h3>Clash 核心配置原理</h3>
          <ul>
            <li><a href="/configuration/system-proxy-tun-global/">系统代理、TUN 模式与全局模式区别</a></li>
            <li><a href="/configuration/rules-and-proxy-groups/">Clash 规则模式与策略组工作原理</a></li>
            <li><a href="/configuration/dns-fake-ip-basics/">DNS、Fake-IP 与网络解析基础</a></li>
            <li><a href="/configuration/yaml-config-guide/">YAML 配置文件如何阅读与安全覆写</a></li>
          </ul>
          <a href="/configuration/" class="kt-more">进入配置教程中心 →</a>
        </div>

        <div class="kt-col ic-glass-card">
          <span class="kt-badge badge-sky">节点与线路百科</span>
          <h3>传输专线、协议与倍率</h3>
          <ul>
            <li><a href="/nodes/iepl-iplc-bgp-diff/">IEPL、IPLC 与普通中转线路的区别</a></li>
            <li><a href="/nodes/vless-trojan-hysteria2/">VLESS、Trojan 与 Hysteria2 基础科普</a></li>
            <li><a href="/nodes/traffic-multiplier-calc/">Clash 流量倍率与真实可用流量核算</a></li>
            <li><a href="/nodes/">港/日/新/美节点地区选择指南</a></li>
          </ul>
          <a href="/nodes/" class="kt-more">进入节点与线路百科 →</a>
        </div>

        <div class="kt-col ic-glass-card">
          <span class="kt-badge badge-mint">AI 与使用场景</span>
          <h3>ChatGPT、流媒体与跨境办公</h3>
          <ul>
            <li><a href="/ai/ai-tools-network-guide/">ChatGPT / Claude / Gemini 地区与网络要点</a></li>
            <li><a href="/ai/streaming-buffering-diagnosis/">Netflix 与 YouTube 4K 卡顿质量判断</a></li>
            <li><a href="/ai/cross-border-office-plans/">跨境办公套餐规划与美国静态住宅 IP</a></li>
            <li><a href="/ai/home-multi-device-traffic/">家庭多设备流量核算与 OpenClash 方案</a></li>
          </ul>
          <a href="/ai/" class="kt-more">进入 AI 与场景专题 →</a>
        </div>
      </div>
    </section>

    <!-- 13. 网络故障排查中心 -->
    <section class="home-block">
      <div class="block-head">
        <div>
          <span class="block-eyebrow">TROUBLESHOOTING</span>
          <h2 class="block-title">按报错现象快速定位故障</h2>
        </div>
        <a href="/troubleshooting/" class="block-more">进入故障排查中心 →</a>
      </div>
      <TroubleshootCenter />
    </section>

    <!-- 14. 8 篇支柱与 40 篇原创文章矩阵入口 -->
    <section class="home-block">
      <div class="block-head">
        <div>
          <span class="block-eyebrow">ORIGINAL KNOWLEDGE BASE</span>
          <h2 class="block-title">核心支柱深度文章（40 篇原创知识库）</h2>
        </div>
        <a href="/articles/" class="block-more">浏览全部 40 篇文章 →</a>
      </div>

      <div class="pillar-grid">
        <a v-for="art in pillarArticles" :key="art.num" :href="art.url" class="pillar-card ic-glass-card">
          <div class="pc-top">
            <span class="pc-num">NO.{{ art.num }}</span>
            <span class="pc-group">{{ art.groupLabel }}</span>
          </div>
          <h3>{{ art.title }}</h3>
          <p>{{ art.description }}</p>
        </a>
      </div>

      <div class="group-strip">
        <a v-for="g in ARTICLE_GROUPS" :key="g.id" :href="g.hubUrl" class="group-pill">
          <strong>{{ g.name }}</strong>
          <span>{{ g.summary }}</span>
        </a>
      </div>
    </section>

    <!-- 10 & 15. 热门问题解答 -->
    <section class="home-block">
      <div class="block-head">
        <div>
          <span class="block-eyebrow">FREQUENT QUESTIONS</span>
          <h2 class="block-title">高频订阅与选型问题速答</h2>
        </div>
        <a href="/faq/" class="block-more">查看全部 100 个问答 →</a>
      </div>
      <FaqAccordion :only-featured="true" :show-search="false" />
    </section>
  </div>
</template>

<style scoped>
.home-shell {
  max-width: 1320px;
  margin: 0 auto;
  padding: 24px 24px 32px;
  overflow-x: clip;
}

.hero-left,
.hero-right,
.split-left,
.split-right,
.os-column,
.client-cards {
  min-width: 0;
}

/* 首屏 */
.hero-section {
  padding: 18px 0 36px;
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.18fr) minmax(0, 0.92fr);
  gap: 36px;
  align-items: center;
}

.hero-kicker {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ic-primary);
  background: var(--ic-ice);
  border: 1px solid var(--ic-border);
  margin-bottom: 16px;
}

.kicker-dot {
  width: 8px;
  height: 8px;
  border-radius: 99px;
  background: var(--ic-mint);
}

.hero-h1 {
  margin: 0 0 14px;
  font-size: clamp(2rem, 4vw, 3.05rem);
  font-weight: 850;
  line-height: 1.18;
  letter-spacing: -0.03em;
  color: var(--ic-ink);
}

.hero-sub {
  margin: 0 0 22px;
  font-size: 17px;
  line-height: 1.7;
  color: var(--ic-muted);
  max-width: 600px;
}

.hero-search-wrap {
  margin-bottom: 20px;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 18px;
}

.hero-price-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.price-pill {
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 12.5px;
  color: var(--ic-ink) !important;
  background: var(--ic-surface);
  border: 1px solid var(--ic-border);
  text-decoration: none !important;
}

.price-pill:hover {
  border-color: var(--ic-primary);
  background: var(--ic-ice);
}

/* 通用区块头 */
.home-block {
  margin-top: 48px;
}

.block-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 20px;
}

.block-eyebrow {
  display: block;
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--ic-primary);
  margin-bottom: 4px;
}

.block-title {
  margin: 0;
  font-size: clamp(1.35rem, 2.4vw, 1.75rem);
  font-weight: 850;
  letter-spacing: -0.02em;
  color: var(--ic-ink);
  border: none !important;
  padding: 0 !important;
}

.head-links {
  display: flex;
  align-items: center;
  gap: 14px;
}

.block-more,
.block-more-alt {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--ic-primary) !important;
  text-decoration: none !important;
}

.block-more-alt {
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--ic-ice);
}

/* 五步横向路径 */
.steps-rail {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 14px;
}

.step-node {
  display: flex;
  flex-direction: column;
  padding: 18px;
  text-decoration: none !important;
}

.step-node:hover {
  transform: translateY(-2px);
}

.step-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.step-num {
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  font-weight: 850;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--ic-ice);
  color: var(--ic-primary);
}

.step-arrow {
  color: var(--ic-muted);
  font-weight: 800;
}

.step-node h3 {
  margin: 0 0 6px;
  font-size: 15.5px;
  font-weight: 800;
  color: var(--ic-ink);
}

.step-node p {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: var(--ic-muted);
}

/* 前六推荐卡 */
.top6-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.t6-card {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.t6-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.t6-rank {
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  font-weight: 850;
  color: var(--ic-primary);
}

.t6-rank.isFirst {
  color: #d97706;
}

.t6-meta {
  display: flex;
  flex-direction: column;
}

.t6-name {
  font-size: 16.5px;
  font-weight: 800;
  color: var(--ic-ink) !important;
  text-decoration: none !important;
}

.t6-price {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ic-primary);
}

.t6-desc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--ic-muted);
  flex: 1;
}

.t6-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.t6-coupon,
.t6-cycle {
  font-size: 11.5px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 999px;
}

.t6-coupon {
  background: var(--ic-ice);
  color: var(--ic-primary);
}

.t6-cycle {
  background: rgba(20, 184, 166, 0.12);
  color: #0f766e;
}

.dark .t6-cycle {
  color: #5eead4;
}

.t6-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 8px;
  border-top: 1px solid var(--ic-border);
}

.t6-detail {
  font-size: 13px;
  font-weight: 700;
  color: var(--ic-muted) !important;
  text-decoration: none !important;
}

/* 套餐与优惠双栏 */
.split-panel {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.95fr);
  gap: 20px;
}

.split-left {
  padding: 26px;
}

.split-desc {
  margin: 10px 0 18px;
  font-size: 14px;
  line-height: 1.7;
  color: var(--ic-muted);
}

.cycle-links {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.cycle-tile {
  padding: 14px;
  border-radius: 16px;
  background: var(--ic-surface);
  border: 1px solid var(--ic-border);
  text-decoration: none !important;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.cycle-tile strong {
  font-size: 14px;
  color: var(--ic-ink);
}

.cycle-tile span {
  font-size: 12px;
  line-height: 1.45;
  color: var(--ic-muted);
}

.split-cta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.split-right {
  padding: 22px;
}

.sr-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.sr-head h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
}

.sr-head a {
  font-size: 13px;
  font-weight: 700;
  color: var(--ic-primary);
  text-decoration: none;
}

.mini-coupons {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mc-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 14px;
  background: var(--ic-surface);
  border: 1px solid var(--ic-border);
}

.mc-brand {
  font-weight: 800;
  font-size: 14px;
  color: var(--ic-ink) !important;
  text-decoration: none !important;
  margin-right: 8px;
}

.mc-plan {
  font-size: 12px;
  color: var(--ic-muted);
}

.mc-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mc-right code {
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  font-weight: 800;
  padding: 3px 8px;
  border-radius: 8px;
  background: var(--ic-ice);
  color: var(--ic-primary);
}

/* 客户端 Bento */
.clients-bento {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  gap: 18px;
}

.os-column {
  padding: 22px;
}

.os-column h3 {
  margin: 0 0 14px;
  font-size: 16px;
  font-weight: 800;
}

.os-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.os-row {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--ic-surface);
  border: 1px solid var(--ic-border);
  text-decoration: none !important;
}

.os-row:hover {
  border-color: var(--ic-primary);
}

.os-row strong {
  font-size: 14px;
  color: var(--ic-ink);
}

.os-row span {
  font-size: 12px;
  color: var(--ic-muted);
}

.client-cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.cl-card {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-decoration: none !important;
}

.cl-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.cl-top strong {
  font-size: 15.5px;
  color: var(--ic-ink);
}

.cl-cat {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--ic-ice);
  color: var(--ic-primary);
}

.cl-sum {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: var(--ic-muted);
  flex: 1;
}

.cl-meta {
  font-size: 12px;
  font-weight: 600;
  color: var(--ic-ink);
}

/* 三维专题 */
.knowledge-trio {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.kt-col {
  padding: 22px;
  display: flex;
  flex-direction: column;
}

.kt-badge {
  align-self: flex-start;
  font-size: 11.5px;
  font-weight: 800;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--ic-ice);
  color: var(--ic-primary);
  margin-bottom: 10px;
}

.kt-badge.badge-sky {
  background: rgba(56, 189, 248, 0.16);
  color: #0284c7;
}

.kt-badge.badge-mint {
  background: rgba(20, 184, 166, 0.15);
  color: #0f766e;
}

.dark .kt-badge.badge-sky { color: #38bdf8; }
.dark .kt-badge.badge-mint { color: #5eead4; }

.kt-col h3 {
  margin: 0 0 12px;
  font-size: 17px;
  font-weight: 800;
}

.kt-col ul {
  list-style: none;
  margin: 0 0 14px;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 9px;
  flex: 1;
}

.kt-col li a {
  font-size: 13.5px;
  color: var(--ic-ink);
  text-decoration: none;
}

.kt-col li a:hover {
  color: var(--ic-primary);
}

.kt-more {
  font-size: 13px;
  font-weight: 700;
  color: var(--ic-primary) !important;
  text-decoration: none !important;
}

/* 8 篇支柱文章 */
.pillar-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.pillar-card {
  padding: 18px;
  text-decoration: none !important;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pc-top {
  display: flex;
  justify-content: space-between;
  font-size: 11.5px;
  font-weight: 800;
}

.pc-num {
  font-family: var(--vp-font-family-mono);
  color: var(--ic-primary);
}

.pc-group {
  color: var(--ic-muted);
}

.pillar-card h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  line-height: 1.45;
  color: var(--ic-ink);
}

.pillar-card p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--ic-muted);
}

.group-strip {
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.group-pill {
  padding: 14px 16px;
  border-radius: 16px;
  background: var(--ic-surface);
  border: 1px solid var(--ic-border);
  text-decoration: none !important;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.group-pill strong {
  font-size: 14px;
  color: var(--ic-primary);
}

.group-pill span {
  font-size: 12px;
  color: var(--ic-muted);
}

@media (max-width: 1120px) {
  .hero-grid,
  .split-panel,
  .clients-bento {
    grid-template-columns: 1fr;
  }
  .steps-rail {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .top6-grid,
  .knowledge-trio,
  .pillar-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .home-shell {
    padding: 14px 16px 24px;
  }
  .steps-rail,
  .top6-grid,
  .cycle-links,
  .client-cards,
  .knowledge-trio,
  .pillar-grid,
  .group-strip {
    grid-template-columns: 1fr;
  }
}
</style>

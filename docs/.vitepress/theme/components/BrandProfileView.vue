<script setup lang="ts">
import { computed, ref } from 'vue';
import { BRAND_BY_ID } from '@data/brands';
import { calculatePlanPricing, formatCny, formatPerGb } from '@lib/pricing';
import BrandLogoBadge from './BrandLogoBadge.vue';
import AffiliateLink from './AffiliateLink.vue';

const props = defineProps<{
  brandId: string;
}>();

const brand = computed(() => BRAND_BY_ID[props.brandId]);
const peers = computed(() =>
  (brand.value?.comparePeers || []).map((id) => BRAND_BY_ID[id]).filter(Boolean),
);
const copied = ref(false);

async function copyCoupon() {
  if (!brand.value?.couponCode || typeof navigator === 'undefined') return;
  try {
    await navigator.clipboard.writeText(brand.value.couponCode);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
    copied.value = false;
  }
}

const cycleLabel: Record<string, string> = {
  monthly: '月付套餐',
  yearly: '年付套餐',
  one_time: '一次性不限时',
  unknown: '定制 / 特殊周期',
};
</script>

<template>
  <div v-if="brand" class="bp-root">
    <!-- 顶部品牌档案头卡 -->
    <section class="bp-hero ic-glass-panel">
      <div class="bp-head-left">
        <BrandLogoBadge :brand-id="brand.id" :name="brand.name" :accent-color="brand.accentColor" :size="62" />
        <div>
          <div class="bp-badges">
            <span class="ic-pill">编辑推荐 #{{ brand.rank }}</span>
            <span v-if="brand.founded" class="ic-pill">{{ brand.founded }} 年开业</span>
            <span class="ic-pill">资料复核：{{ brand.updatedAt }}</span>
          </div>
          <p class="bp-tagline">{{ brand.tagline }}</p>
        </div>
      </div>

      <div class="bp-head-right">
        <div v-if="brand.couponCode" class="bp-coupon">
          <span>专属优惠码</span>
          <div>
            <code>{{ brand.couponCode }}</code>
            <button type="button" @click="copyCoupon">{{ copied ? '已复制' : '复制' }}</button>
          </div>
        </div>
        <AffiliateLink :brand-id="brand.id" variant="primary">前往{{ brand.name }}官网</AffiliateLink>
      </div>
    </section>

    <!-- 核心事实速查卡 -->
    <section class="bp-facts-grid">
      <div class="bp-fact ic-glass-card">
        <span class="f-label">服务定位</span>
        <p>{{ brand.positioning }}</p>
      </div>
      <div class="bp-fact ic-glass-card">
        <span class="f-label">线路与地区</span>
        <p>{{ brand.lineSummary }}（{{ brand.regions.join('、') }}）</p>
      </div>
      <div class="bp-fact ic-glass-card">
        <span class="f-label">协议与客户端适配</span>
        <p>{{ brand.protocolSummary }}；{{ brand.clientSupport }}</p>
      </div>
      <div class="bp-fact ic-glass-card">
        <span class="f-label">设备限制与优惠说明</span>
        <p>{{ brand.deviceLimit }}。{{ brand.couponNote }}</p>
      </div>
    </section>

    <!-- 固定顺序套餐表：月付 → 年付 → 一次性 -->
    <section class="bp-section">
      <h2>{{ brand.name }} 套餐价格与流量明细</h2>
      <div class="bp-table-wrap">
        <table class="bp-table">
          <thead>
            <tr>
              <th>套餐名称</th>
              <th>付费周期</th>
              <th>价格参考</th>
              <th>流量与重置</th>
              <th>标称每 GB</th>
              <th>亮点说明</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="plan in brand.plans" :key="plan.id">
              <td><strong>{{ plan.name }}</strong></td>
              <td>{{ cycleLabel[plan.cycle] }}</td>
              <td>
                <template v-if="plan.discountedPriceLabel">
                  <strong class="bp-accent">{{ plan.discountedPriceLabel }}</strong>
                  <div class="bp-sub">原价 {{ formatCny(plan.price) }}</div>
                </template>
                <template v-else>
                  <strong>{{ formatCny(plan.price) }}</strong>
                  <div
                    v-if="plan.cycle === 'yearly'"
                    class="bp-sub"
                  >
                    折合月均 {{ formatCny(calculatePlanPricing({ price: plan.price, discountRate: plan.discountRate, cycle: plan.cycle, trafficGb: plan.trafficGb, yearlyResetCount: plan.yearlyResetCount }).monthlyEquivalent) }}/月
                  </div>
                </template>
              </td>
              <td>
                <div>{{ plan.trafficGb ? `${plan.trafficGb} GB` : '以官网为准' }}</div>
                <div class="bp-sub">{{ plan.resetCycle }}</div>
              </td>
              <td class="bp-mono">
                {{
                  formatPerGb(
                    calculatePlanPricing({
                      price: plan.price,
                      discountRate: plan.discountRate,
                      cycle: plan.cycle,
                      trafficGb: plan.trafficGb,
                      yearlyResetCount: plan.yearlyResetCount,
                      multiplier: plan.multiplier,
                    }).costPerGb,
                  )
                }}
              </td>
              <td>{{ plan.highlights.join(' · ') }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- 适合人群 / 优势 / 局限 -->
    <section class="bp-three-cols">
      <div class="bp-box ic-glass-card">
        <h3>适合人群</h3>
        <ul>
          <li v-for="(s, i) in brand.suitableFor" :key="i">{{ s }}</li>
        </ul>
      </div>
      <div class="bp-box ic-glass-card">
        <h3>核心优势</h3>
        <ul>
          <li v-for="(p, i) in brand.pros" :key="i">{{ p }}</li>
        </ul>
      </div>
      <div class="bp-box ic-glass-card">
        <h3>局限与购买注意事项</h3>
        <ul>
          <li v-for="(c, i) in brand.cautions" :key="i">{{ c }}</li>
        </ul>
      </div>
    </section>

    <!-- 同类比较与关联教程 -->
    <section class="bp-two-cols">
      <div class="bp-box ic-glass-card">
        <h3>同类品牌横向对比入口</h3>
        <div class="peer-links">
          <a v-for="peer in peers" :key="peer.id" :href="`/brands/${peer.slug}/`" class="peer-chip">
            #{{ peer.rank }} {{ peer.name }} 档案
          </a>
          <a href="/compare/" class="peer-chip is-primary">打开多品牌横向比较器 →</a>
        </div>
      </div>
      <div class="bp-box ic-glass-card">
        <h3>订阅使用相关教程</h3>
        <ul>
          <li v-for="g in brand.relatedGuides" :key="g.href">
            <a :href="g.href">{{ g.title }}</a>
          </li>
        </ul>
      </div>
    </section>

    <!-- 专属 FAQ -->
    <section v-if="brand.faqs.length" class="bp-section">
      <h2>{{ brand.name }} 常见问题</h2>
      <div class="bp-faqs">
        <div v-for="(f, i) in brand.faqs" :key="i" class="bp-faq ic-glass-card">
          <h4>{{ f.q }}</h4>
          <p>{{ f.a }}</p>
        </div>
      </div>
    </section>

    <!-- 底部注册入口与合规说明 -->
    <section class="bp-cta-bar ic-glass-panel">
      <div>
        <strong>准备体验 {{ brand.name }}？</strong>
        <p>所有价格、节点配置与优惠码适用规则以服务商结算页实时显示为准。本站与收录品牌存在推广合作关系，详情见 <a href="/disclosure/">推广披露</a>。</p>
      </div>
      <AffiliateLink :brand-id="brand.id" variant="primary">前往{{ brand.name }}官网注册</AffiliateLink>
    </section>
  </div>
</template>

<style scoped>
.bp-root {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.bp-hero {
  padding: 24px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 18px;
}

.bp-head-left {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  max-width: 640px;
}

.bp-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}

.bp-tagline {
  margin: 0;
  font-size: 15px;
  line-height: 1.65;
  color: var(--ic-ink);
  font-weight: 600;
}

.bp-head-right {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 210px;
}

.bp-coupon {
  padding: 9px 12px;
  border-radius: 14px;
  background: var(--ic-surface);
  border: 1px dashed var(--ic-primary);
  font-size: 12px;
}

.bp-coupon > div {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 4px;
}

.bp-coupon code {
  font-size: 15px;
  font-weight: 800;
  color: var(--ic-primary);
}

.bp-coupon button {
  padding: 3px 10px;
  border-radius: 8px;
  background: var(--ic-ice);
  color: var(--ic-primary);
  font-weight: 700;
  border: none;
  cursor: pointer;
}

.bp-facts-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.bp-fact {
  padding: 16px 18px;
}

.f-label {
  display: block;
  font-size: 12px;
  font-weight: 800;
  color: var(--ic-primary);
  margin-bottom: 6px;
}

.bp-fact p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--ic-ink);
}

.bp-table-wrap {
  width: 100%;
  overflow-x: auto;
  border-radius: 18px;
  border: 1px solid var(--ic-border);
  background: var(--ic-surface);
}

.bp-table {
  width: 100%;
  min-width: 640px;
  border-collapse: collapse;
  display: table !important;
  margin: 0 !important;
  border: none !important;
}

.bp-table th,
.bp-table td {
  padding: 12px 14px;
  font-size: 13.5px;
  border-bottom: 1px solid var(--ic-border);
  text-align: left;
}

.bp-table th {
  background: var(--ic-ice);
}

.bp-accent {
  color: var(--ic-primary);
}

.bp-sub {
  font-size: 12px;
  color: var(--ic-muted);
}

.bp-mono {
  font-family: var(--vp-font-family-mono);
}

.bp-three-cols {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.bp-two-cols {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.bp-box {
  padding: 18px;
}

.bp-box h3 {
  margin: 0 0 10px !important;
  font-size: 15.5px;
}

.bp-box ul {
  margin: 0;
  padding-left: 18px;
  font-size: 13.5px;
  line-height: 1.7;
}

.peer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.peer-chip {
  padding: 7px 12px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 700;
  background: var(--ic-ice);
  color: var(--ic-ink) !important;
  text-decoration: none !important;
}

.peer-chip.is-primary {
  background: var(--ic-primary);
  color: #ffffff !important;
}

.bp-faqs {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.bp-faq {
  padding: 16px 18px;
}

.bp-faq h4 {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 800;
}

.bp-faq p {
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
  color: var(--ic-muted);
}

.bp-cta-bar {
  padding: 20px 24px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
}

.bp-cta-bar p {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--ic-muted);
}

@media (max-width: 900px) {
  .bp-facts-grid,
  .bp-three-cols,
  .bp-two-cols {
    grid-template-columns: 1fr;
  }
}
</style>

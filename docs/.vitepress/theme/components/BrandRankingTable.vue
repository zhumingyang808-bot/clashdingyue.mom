<script setup lang="ts">
import { computed, ref } from 'vue';
import { BRANDS, type BrandRecord } from '@data/brands';
import { calculatePlanPricing, formatCny, formatPerGb } from '@lib/pricing';
import BrandLogoBadge from './BrandLogoBadge.vue';
import AffiliateLink from './AffiliateLink.vue';

const props = withDefaults(
  defineProps<{
    limit?: number;
    showFilters?: boolean;
    initialFilter?: 'all' | 'top6' | 'under20' | 'yearly' | 'onetime' | 'coupon';
  }>(),
  {
    limit: 30,
    showFilters: true,
    initialFilter: 'all',
  },
);

const activeFilter = ref<'all' | 'top6' | 'under20' | 'yearly' | 'onetime' | 'coupon'>(props.initialFilter);
const keyword = ref('');
const copiedId = ref('');

function starterPlan(b: BrandRecord) {
  return b.plans[0];
}

function starterPricing(b: BrandRecord) {
  const p = starterPlan(b);
  return calculatePlanPricing({
    price: p.price,
    discountRate: p.discountRate,
    cycle: p.cycle,
    trafficGb: p.trafficGb,
    yearlyResetCount: p.yearlyResetCount,
    multiplier: p.multiplier,
  });
}

const filteredBrands = computed(() => {
  const q = keyword.value.trim().toLowerCase();
  return BRANDS.filter((b) => {
    if (activeFilter.value === 'top6' && !b.isTopSix) return false;
    if (activeFilter.value === 'coupon' && !b.couponCode) return false;
    if (activeFilter.value === 'yearly' && !b.plans.some((p) => p.cycle === 'yearly')) return false;
    if (activeFilter.value === 'onetime' && !b.plans.some((p) => p.cycle === 'one_time')) return false;
    if (activeFilter.value === 'under20') {
      const hasUnder20 = b.plans.some((p) => {
        if (p.cycle !== 'monthly') return false;
        const pr = calculatePlanPricing({ price: p.price, discountRate: p.discountRate, cycle: p.cycle, trafficGb: p.trafficGb });
        const eff = pr.discountedPrice ?? pr.originalPrice;
        return eff !== null && eff <= 20;
      });
      if (!hasUnder20) return false;
    }
    if (q) {
      const hay = `${b.name} ${b.alias || ''} ${b.tagline} ${b.couponCode || ''} ${b.lineSummary}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }).slice(0, props.limit);
});

async function copyCode(brandId: string, code: string) {
  if (typeof navigator === 'undefined') return;
  try {
    await navigator.clipboard.writeText(code);
    copiedId.value = brandId;
    setTimeout(() => {
      if (copiedId.value === brandId) copiedId.value = '';
    }, 1800);
  } catch {
    copiedId.value = '';
  }
}
</script>

<template>
  <div class="ranking-wrap">
    <div v-if="showFilters" class="ranking-controls">
      <div class="filter-pills" role="group" aria-label="机场筛选条件">
        <button
          v-for="tab in [
            { id: 'all', label: '全部 30 家' },
            { id: 'top6', label: '编辑前六精选' },
            { id: 'under20', label: '20元以内月付' },
            { id: 'yearly', label: '含年付套餐' },
            { id: 'onetime', label: '含不限时包' },
            { id: 'coupon', label: '含优惠码' },
          ]"
          :key="tab.id"
          type="button"
          class="filter-pill"
          :class="{ active: activeFilter === tab.id }"
          :aria-pressed="activeFilter === tab.id"
          @click="activeFilter = tab.id as any"
        >
          {{ tab.label }}
        </button>
      </div>
      <input
        v-model="keyword"
        type="search"
        class="filter-input"
        placeholder="按品牌名、专线或优惠码筛选…"
        aria-label="筛选机场品牌"
      />
    </div>

    <div class="ranking-list">
      <article
        v-for="brand in filteredBrands"
        :key="brand.id"
        class="rank-card ic-glass-card"
        :class="{ 'is-top': brand.isTopSix }"
      >
        <div class="rank-left">
          <span class="rank-num" :class="{ gold: brand.rank === 1, top: brand.rank <= 6 }">
            #{{ brand.rank }}
          </span>
          <BrandLogoBadge :brand-id="brand.id" :name="brand.name" :accent-color="brand.accentColor" :size="44" />
          <div class="rank-info">
            <div class="rank-title-row">
              <a :href="`/brands/${brand.slug}/`" class="rank-name">{{ brand.name }}</a>
              <span v-if="brand.rank <= 6" class="top-tag">编辑前六</span>
              <span v-if="brand.founded" class="meta-tag">{{ brand.founded }} 年开业</span>
            </div>
            <p class="rank-tagline">{{ brand.tagline }}</p>
          </div>
        </div>

        <div class="rank-metrics">
          <div class="metric-cell">
            <span class="m-label">起步参考价</span>
            <strong class="m-val">
              <template v-if="starterPlan(brand).discountedPriceLabel">
                {{ starterPlan(brand).discountedPriceLabel }}
              </template>
              <template v-else>
                {{ formatCny(starterPlan(brand).price) }}{{ starterPlan(brand).cycle === 'one_time' ? '/一次性' : '/月' }}
              </template>
            </strong>
            <span class="m-sub">
              {{ starterPlan(brand).trafficGb ? `${starterPlan(brand).trafficGb}GB` : '流量以官网为准' }}
              <template v-if="starterPricing(brand).costPerGb">
                · {{ formatPerGb(starterPricing(brand).costPerGb) }}
              </template>
            </span>
          </div>

          <div class="metric-cell">
            <span class="m-label">专属优惠码</span>
            <div v-if="brand.couponCode" class="code-wrap">
              <code>{{ brand.couponCode }}</code>
              <button type="button" class="mini-copy" @click="copyCode(brand.id, brand.couponCode)">
                {{ copiedId === brand.id ? '已复制' : '复制' }}
              </button>
            </div>
            <span v-else class="m-none">暂无优惠码</span>
          </div>

          <div class="rank-actions">
            <AffiliateLink :brand-id="brand.id" variant="compact">前往官网</AffiliateLink>
            <a :href="`/brands/${brand.slug}/`" class="detail-link">查看档案</a>
          </div>
        </div>
      </article>

      <div v-if="filteredBrands.length === 0" class="empty-box">
        未找到符合当前筛选条件的品牌，可点击「全部 30 家」重置筛选。
      </div>
    </div>
  </div>
</template>

<style scoped>
.ranking-controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.filter-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-pill {
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  background: var(--ic-surface);
  color: var(--ic-muted);
  border: 1px solid var(--ic-border);
  cursor: pointer;
  transition: all 0.16s ease;
}

.filter-pill.active,
.filter-pill:hover {
  background: var(--ic-primary);
  color: #ffffff;
  border-color: var(--ic-primary);
}

.filter-input {
  min-width: 220px;
  height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid var(--ic-border-strong);
  background: var(--ic-surface);
  color: var(--ic-ink);
  font-size: 13.5px;
}

.ranking-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rank-card {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(0, 1.15fr);
  gap: 18px;
  align-items: center;
  padding: 16px 20px;
}

.rank-left {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.rank-num {
  min-width: 34px;
  text-align: center;
  font-weight: 850;
  font-size: 14px;
  color: var(--ic-muted);
  font-variant-numeric: tabular-nums;
}

.rank-num.top {
  color: var(--ic-primary);
}

.rank-num.gold {
  color: #d97706;
  font-size: 16px;
}

.rank-info {
  min-width: 0;
}

.rank-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.rank-name {
  font-size: 16px;
  font-weight: 800;
  color: var(--ic-ink) !important;
  text-decoration: none !important;
}

.rank-name:hover {
  color: var(--ic-primary) !important;
}

.top-tag,
.meta-tag {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
}

.top-tag {
  background: var(--ic-ice);
  color: var(--ic-primary);
}

.meta-tag {
  background: rgba(20, 184, 166, 0.12);
  color: #0f766e;
}

.dark .meta-tag {
  color: #5eead4;
}

.rank-tagline {
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--ic-muted);
}

.rank-metrics {
  display: grid;
  grid-template-columns: 1fr 0.9fr auto;
  gap: 14px;
  align-items: center;
}

.metric-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.m-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--ic-muted);
}

.m-val {
  font-size: 15.5px;
  font-weight: 800;
  color: var(--ic-ink);
  font-variant-numeric: tabular-nums;
}

.m-sub,
.m-none {
  font-size: 12px;
  color: var(--ic-muted);
}

.code-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.code-wrap code {
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 7px;
  background: var(--ic-ice);
  color: var(--ic-primary);
}

.mini-copy {
  padding: 2px 8px;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 700;
  border: 1px solid var(--ic-border);
  background: var(--ic-surface);
  color: var(--ic-ink);
  cursor: pointer;
}

.rank-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.detail-link {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ic-muted) !important;
  text-decoration: none !important;
}

.detail-link:hover {
  color: var(--ic-primary) !important;
}

.empty-box {
  padding: 32px;
  text-align: center;
  color: var(--ic-muted);
  border-radius: 20px;
  background: var(--ic-surface);
  border: 1px solid var(--ic-border);
}

@media (max-width: 960px) {
  .rank-card {
    grid-template-columns: 1fr;
  }
  .rank-metrics {
    grid-template-columns: 1fr 1fr;
    padding-top: 10px;
    border-top: 1px solid var(--ic-border);
  }
  .rank-actions {
    grid-column: 1 / -1;
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
    gap: 14px;
  }
}

@media (max-width: 540px) {
  .rank-metrics {
    grid-template-columns: 1fr;
  }
  .filter-input {
    width: 100%;
  }
}
</style>

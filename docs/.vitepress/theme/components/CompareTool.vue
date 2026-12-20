<script setup lang="ts">
import { computed, ref } from 'vue';
import { BRANDS, BRAND_BY_ID } from '@data/brands';
import { calculatePlanPricing, formatCny, formatPerGb } from '@lib/pricing';
import BrandLogoBadge from './BrandLogoBadge.vue';
import AffiliateLink from './AffiliateLink.vue';

const selectedIds = ref<string[]>(['kuaili', 'jilianyun', 'guangnianti', 'guangsuyun']);

function toggleBrand(id: string) {
  const idx = selectedIds.value.indexOf(id);
  if (idx >= 0) {
    if (selectedIds.value.length > 1) {
      selectedIds.value.splice(idx, 1);
    }
    return;
  }
  if (selectedIds.value.length < 4) {
    selectedIds.value.push(id);
  }
}

function clearAndReset() {
  selectedIds.value = ['kuaili', 'jilianyun'];
}

const selectedBrands = computed(() =>
  selectedIds.value.map((id) => BRAND_BY_ID[id]).filter(Boolean),
);

function findPlanText(brandId: string, cycle: 'monthly' | 'yearly' | 'one_time'): string {
  const b = BRAND_BY_ID[brandId];
  if (!b) return '—';
  const match = b.plans.find((p) => p.cycle === cycle);
  if (!match) return '未收录该周期';
  const priceText = match.discountedPriceLabel || formatCny(match.price);
  const trafficText = match.trafficGb ? `${match.trafficGb}GB` : '流量以官网为准';
  return `${match.name}：${priceText} / ${trafficText}`;
}

function perGbText(brandId: string): string {
  const b = BRAND_BY_ID[brandId];
  if (!b) return '—';
  const p = b.plans[0];
  const res = calculatePlanPricing({
    price: p.price,
    discountRate: p.discountRate,
    cycle: p.cycle,
    trafficGb: p.trafficGb,
    yearlyResetCount: p.yearlyResetCount,
    multiplier: p.multiplier,
  });
  return formatPerGb(res.costPerGb);
}
</script>

<template>
  <div class="compare-tool">
    <div class="selector-panel ic-glass-card">
      <div class="sel-head">
        <div>
          <h3 class="sel-title">选择要横向对比的品牌（最多 4 家，当前已选 {{ selectedIds.length }}/4）</h3>
          <p class="sel-sub">按真实静态事实对照月付、年付、一次性流量、线路、设备限制与优惠条件。</p>
        </div>
        <button type="button" class="ic-btn-secondary" @click="clearAndReset">重置默认</button>
      </div>

      <div class="brand-chips">
        <button
          v-for="b in BRANDS"
          :key="b.id"
          type="button"
          class="b-chip"
          :class="{ selected: selectedIds.includes(b.id) }"
          :disabled="!selectedIds.includes(b.id) && selectedIds.length >= 4"
          @click="toggleBrand(b.id)"
        >
          #{{ b.rank }} {{ b.name }}
        </button>
      </div>
    </div>

    <div class="compare-table-wrap">
      <table class="compare-table">
        <thead>
          <tr>
            <th class="dim-col">对比维度</th>
            <th v-for="b in selectedBrands" :key="b.id">
              <div class="th-brand">
                <BrandLogoBadge :brand-id="b.id" :name="b.name" :accent-color="b.accentColor" :size="36" />
                <div>
                  <a :href="`/brands/${b.slug}/`" class="th-name">{{ b.name }}</a>
                  <div class="th-rank">编辑序 #{{ b.rank }}</div>
                </div>
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="dim-col">月付套餐</td>
            <td v-for="b in selectedBrands" :key="b.id">{{ findPlanText(b.id, 'monthly') }}</td>
          </tr>
          <tr>
            <td class="dim-col">年付套餐</td>
            <td v-for="b in selectedBrands" :key="b.id">{{ findPlanText(b.id, 'yearly') }}</td>
          </tr>
          <tr>
            <td class="dim-col">一次性不限时</td>
            <td v-for="b in selectedBrands" :key="b.id">{{ findPlanText(b.id, 'one_time') }}</td>
          </tr>
          <tr>
            <td class="dim-col">起步标称每 GB</td>
            <td v-for="b in selectedBrands" :key="b.id" class="mono-td">{{ perGbText(b.id) }}</td>
          </tr>
          <tr>
            <td class="dim-col">线路说明</td>
            <td v-for="b in selectedBrands" :key="b.id">{{ b.lineSummary }}</td>
          </tr>
          <tr>
            <td class="dim-col">设备限制</td>
            <td v-for="b in selectedBrands" :key="b.id">{{ b.deviceLimit }}</td>
          </tr>
          <tr>
            <td class="dim-col">专属优惠码</td>
            <td v-for="b in selectedBrands" :key="b.id">
              <template v-if="b.couponCode">
                <code class="cmp-code">{{ b.couponCode }}</code>
                <div class="cmp-note">{{ b.couponNote }}</div>
              </template>
              <span v-else>暂无优惠码</span>
            </td>
          </tr>
          <tr>
            <td class="dim-col">品牌详情与入口</td>
            <td v-for="b in selectedBrands" :key="b.id">
              <div class="cmp-actions">
                <AffiliateLink :brand-id="b.id" variant="compact">前往官网</AffiliateLink>
                <a :href="`/brands/${b.slug}/`" class="cmp-profile-link">阅读档案</a>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.selector-panel {
  padding: 20px;
  margin-bottom: 20px;
}

.sel-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.sel-title {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: var(--ic-ink);
}

.sel-sub {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--ic-muted);
}

.brand-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.b-chip {
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  border: 1px solid var(--ic-border);
  background: var(--ic-surface);
  color: var(--ic-ink);
  cursor: pointer;
}

.b-chip.selected {
  background: var(--ic-primary);
  color: #ffffff;
  border-color: var(--ic-primary);
}

.b-chip:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.compare-table-wrap {
  width: 100%;
  overflow-x: auto;
  border-radius: 20px;
  border: 1px solid var(--ic-border);
  background: var(--ic-surface);
  box-shadow: var(--ic-shadow-sm);
}

.compare-table {
  width: 100%;
  min-width: 680px;
  border-collapse: collapse;
  display: table !important;
  margin: 0 !important;
  border: none !important;
}

.compare-table th,
.compare-table td {
  padding: 13px 15px;
  border-bottom: 1px solid var(--ic-border);
  font-size: 13.5px;
  vertical-align: top;
}

.compare-table th {
  background: var(--ic-ice);
  text-align: left;
}

.dim-col {
  width: 140px;
  font-weight: 700;
  color: var(--ic-ink);
  background: rgba(234, 243, 255, 0.45);
}

.dark .dim-col {
  background: rgba(21, 34, 59, 0.55);
}

.th-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.th-name {
  font-weight: 800;
  color: var(--ic-ink) !important;
  text-decoration: none !important;
}

.th-rank {
  font-size: 11.5px;
  color: var(--ic-muted);
}

.mono-td {
  font-family: var(--vp-font-family-mono);
  font-weight: 700;
}

.cmp-code {
  font-family: var(--vp-font-family-mono);
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 6px;
  background: var(--ic-ice);
  color: var(--ic-primary);
}

.cmp-note {
  margin-top: 5px;
  font-size: 12px;
  color: var(--ic-muted);
  line-height: 1.5;
}

.cmp-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}

.cmp-profile-link {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ic-primary) !important;
}
</style>

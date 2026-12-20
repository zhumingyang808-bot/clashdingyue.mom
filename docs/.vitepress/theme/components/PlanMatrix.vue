<script setup lang="ts">
import { computed, ref } from 'vue';
import { ALL_PLANS, MONTHLY_PLANS, YEARLY_PLANS, ONE_TIME_PLANS, CUSTOM_PLANS } from '@data/plans';
import { formatCny, formatPerGb } from '@lib/pricing';
import AffiliateLink from './AffiliateLink.vue';

const props = withDefaults(
  defineProps<{
    initialCycle?: 'all' | 'monthly' | 'yearly' | 'one_time';
  }>(),
  {
    initialCycle: 'all',
  },
);

const activeCycle = ref<'all' | 'monthly' | 'yearly' | 'one_time'>(props.initialCycle);

const groups = computed(() => {
  if (activeCycle.value === 'monthly') {
    return [{ id: 'monthly', title: '一、月付套餐（按月刷新）', items: MONTHLY_PLANS }];
  }
  if (activeCycle.value === 'yearly') {
    return [{ id: 'yearly', title: '二、年付套餐（标明实际年付额与折合月均）', items: YEARLY_PLANS }];
  }
  if (activeCycle.value === 'one_time') {
    return [{ id: 'one_time', title: '三、一次性不限时流量套餐（总流量用完即止）', items: ONE_TIME_PLANS }];
  }
  return [
    { id: 'monthly', title: '一、月付套餐（按月刷新）', items: MONTHLY_PLANS },
    { id: 'yearly', title: '二、年付套餐（标明实际年付额与折合月均）', items: YEARLY_PLANS },
    { id: 'one_time', title: '三、一次性不限时流量套餐（总流量用完即止）', items: ONE_TIME_PLANS },
    { id: 'custom', title: '四、定制与特殊周期产品', items: CUSTOM_PLANS },
  ].filter((g) => g.items.length > 0);
});
</script>

<template>
  <div class="plan-matrix">
    <div class="pm-tabs" role="group" aria-label="按付费周期查看套餐">
      <button
        v-for="t in [
          { id: 'all', label: `全部固定周期 (${ALL_PLANS.length})` },
          { id: 'monthly', label: `月付套餐 (${MONTHLY_PLANS.length})` },
          { id: 'yearly', label: `年付套餐 (${YEARLY_PLANS.length})` },
          { id: 'one_time', label: `一次性不限时 (${ONE_TIME_PLANS.length})` },
        ]"
        :key="t.id"
        type="button"
        class="pm-tab"
        :class="{ active: activeCycle === t.id }"
        @click="activeCycle = t.id as any"
      >
        {{ t.label }}
      </button>
    </div>

    <section v-for="group in groups" :key="group.id" class="pm-section">
      <h3 class="pm-heading">{{ group.title }}</h3>
      <div class="pm-table-scroll">
        <table class="pm-table">
          <thead>
            <tr>
              <th>品牌</th>
              <th>套餐名称</th>
              <th>实际标价 / 折后参考</th>
              <th>流量与重置周期</th>
              <th>标称每 GB 参考</th>
              <th>优惠码</th>
              <th>官网入口</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="plan in group.items" :key="plan.id">
              <td>
                <a :href="`/brands/${plan.brandSlug}/`" class="pm-brand-link">
                  #{{ plan.brandRank }} {{ plan.brandName }}
                </a>
              </td>
              <td>
                <strong>{{ plan.name }}</strong>
                <div class="pm-sub">{{ plan.lineType }}</div>
              </td>
              <td>
                <template v-if="plan.discountedPriceLabel">
                  <strong class="pm-price-accent">{{ plan.discountedPriceLabel }}</strong>
                  <div class="pm-sub">原价 {{ formatCny(plan.price) }}</div>
                </template>
                <template v-else>
                  <strong>{{ formatCny(plan.price) }}</strong>
                  <div v-if="plan.cycle === 'yearly' && plan.pricing.monthlyEquivalent" class="pm-sub">
                    折合月均 {{ formatCny(plan.pricing.monthlyEquivalent) }}/月
                  </div>
                </template>
              </td>
              <td>
                <div>{{ plan.trafficGb ? `${plan.trafficGb} GB` : '以官网为准' }}</div>
                <div class="pm-sub">{{ plan.resetCycle }}</div>
              </td>
              <td class="pm-num">{{ formatPerGb(plan.pricing.costPerGb) }}</td>
              <td>
                <code v-if="plan.couponCode" class="pm-code">{{ plan.couponCode }}</code>
                <span v-else class="pm-sub">—</span>
              </td>
              <td>
                <AffiliateLink :brand-id="plan.brandId" variant="compact">前往官网</AffiliateLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<style scoped>
.pm-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.pm-tab {
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  border: 1px solid var(--ic-border);
  background: var(--ic-surface);
  color: var(--ic-muted);
  cursor: pointer;
}

.pm-tab.active,
.pm-tab:hover {
  background: var(--ic-primary);
  color: #ffffff;
  border-color: var(--ic-primary);
}

.pm-section {
  margin-bottom: 28px;
}

.pm-heading {
  margin: 0 0 12px;
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--ic-ink);
}

.pm-table-scroll {
  width: 100%;
  overflow-x: auto;
  border-radius: 18px;
  border: 1px solid var(--ic-border);
  background: var(--ic-surface);
  box-shadow: var(--ic-shadow-sm);
}

.pm-table {
  width: 100%;
  min-width: 720px;
  border-collapse: collapse;
  margin: 0 !important;
  display: table !important;
  border: none !important;
}

.pm-table th {
  text-align: left;
  padding: 12px 14px;
  font-size: 12.5px;
  background: var(--ic-ice);
  color: var(--ic-ink);
  border-bottom: 1px solid var(--ic-border);
}

.pm-table td {
  padding: 12px 14px;
  font-size: 13.5px;
  vertical-align: middle;
  border-bottom: 1px solid var(--ic-border);
}

.pm-brand-link {
  font-weight: 700;
  color: var(--ic-primary) !important;
  text-decoration: none !important;
  white-space: nowrap;
}

.pm-price-accent {
  color: var(--ic-primary);
}

.pm-sub {
  font-size: 12px;
  color: var(--ic-muted);
  margin-top: 2px;
}

.pm-num {
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  white-space: nowrap;
}

.pm-code {
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 6px;
  background: var(--ic-ice);
  color: var(--ic-primary);
}
</style>

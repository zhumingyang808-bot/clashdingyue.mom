<script setup lang="ts">
import { computed, ref } from 'vue';
import { calculatePlanPricing, formatCny, formatPerGb, type BillingCycle } from '@lib/pricing';

const cycle = ref<BillingCycle>('monthly');
const priceInput = ref<string>('22');
const discountInput = ref<string>('80');
const trafficInput = ref<string>('150');
const multiplierInput = ref<string>('1');
const yearlyResetsInput = ref<string>('12');

function parsePositive(raw: string): number | null {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n) || n <= 0 || n > 1_000_000) return null;
  return n;
}

const calcResult = computed(() => {
  const price = parsePositive(priceInput.value);
  const discPct = parsePositive(discountInput.value);
  const discountRate = discPct !== null && discPct < 100 ? discPct / 100 : null;
  const traffic = parsePositive(trafficInput.value);
  const multiplier = parsePositive(multiplierInput.value) ?? 1;
  const resets = cycle.value === 'yearly' ? parsePositive(yearlyResetsInput.value) : null;

  return calculatePlanPricing({
    price,
    discountRate,
    cycle: cycle.value,
    trafficGb: traffic,
    yearlyResetCount: resets,
    multiplier,
  });
});

const inputError = computed(() => {
  if (parsePositive(priceInput.value) === null) return '请输入大于 0 的有效金额（不超过 1,000,000）。';
  if (parsePositive(trafficInput.value) === null) return '请输入大于 0 的有效流量数值（GB）。';
  if (parsePositive(multiplierInput.value) === null) return '节点倍率须为大于 0 的正数（如 1、1.5、2）。';
  return '';
});
</script>

<template>
  <div class="calc-card ic-glass-card">
    <h3 class="calc-title">套餐真实每 GB 成本与倍率核算器</h3>
    <p class="calc-sub">透明套用统一计费公式：支持折后价、年付折合月均以及高倍率节点实际可用流量折算。</p>

    <div class="calc-grid">
      <label class="c-field">
        <span>付款周期</span>
        <select v-model="cycle" class="c-input">
          <option value="monthly">月付（按月刷新）</option>
          <option value="yearly">年付（一次性付全年）</option>
          <option value="one_time">一次性不限时总流量</option>
        </select>
      </label>

      <label class="c-field">
        <span>套餐原价（元）</span>
        <input v-model="priceInput" type="number" step="0.01" min="0.01" class="c-input" />
      </label>

      <label class="c-field">
        <span>折扣百分比（无折扣填 100）</span>
        <input v-model="discountInput" type="number" step="1" min="1" max="100" class="c-input" />
      </label>

      <label class="c-field">
        <span>{{ cycle === 'yearly' ? '单次刷新流量（GB）' : '标称流量（GB）' }}</span>
        <input v-model="trafficInput" type="number" step="1" min="1" class="c-input" />
      </label>

      <label v-if="cycle === 'yearly'" class="c-field">
        <span>全年刷新次数</span>
        <input v-model="yearlyResetsInput" type="number" step="1" min="1" max="24" class="c-input" />
      </label>

      <label class="c-field">
        <span>常用节点倍率（如 1 / 1.5 / 2）</span>
        <input v-model="multiplierInput" type="number" step="0.1" min="0.1" class="c-input" />
      </label>
    </div>

    <div v-if="inputError" class="calc-warn" role="alert">{{ inputError }}</div>

    <div v-else class="calc-results">
      <div class="res-box">
        <span class="res-label">实付金额参考</span>
        <strong class="res-val">{{ formatCny(calcResult.discountedPrice ?? calcResult.originalPrice) }}</strong>
      </div>
      <div v-if="cycle === 'yearly'" class="res-box">
        <span class="res-label">年付折合月均</span>
        <strong class="res-val">{{ formatCny(calcResult.monthlyEquivalent) }}/月</strong>
      </div>
      <div class="res-box">
        <span class="res-label">倍率折算后实际可用流量</span>
        <strong class="res-val">{{ calcResult.effectiveTrafficGb ?? '—' }} GB</strong>
      </div>
      <div class="res-box is-accent">
        <span class="res-label">实际每 GB 成本</span>
        <strong class="res-val">{{ formatPerGb(calcResult.effectiveCostPerGb) }}</strong>
      </div>
    </div>

    <p class="calc-formula">计算口径：{{ calcResult.formulaNote }}；实际可用流量 = 标称流量 ÷ 倍率。</p>
  </div>
</template>

<style scoped>
.calc-card {
  padding: 22px;
}

.calc-title {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--ic-ink);
}

.calc-sub {
  margin: 6px 0 16px;
  font-size: 13.5px;
  color: var(--ic-muted);
}

.calc-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.c-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ic-muted);
}

.c-input {
  height: 42px;
  padding: 0 12px;
  border-radius: 12px;
  border: 1px solid var(--ic-border-strong);
  background: var(--ic-surface);
  color: var(--ic-ink);
  font-size: 14px;
}

.calc-warn {
  margin-top: 16px;
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
  font-size: 13.5px;
  font-weight: 600;
}

.calc-results {
  margin-top: 18px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 12px;
}

.res-box {
  padding: 14px 16px;
  border-radius: 16px;
  background: var(--ic-surface);
  border: 1px solid var(--ic-border);
}

.res-box.is-accent {
  background: var(--ic-ice);
  border-color: var(--ic-primary);
}

.res-label {
  display: block;
  font-size: 12px;
  color: var(--ic-muted);
}

.res-val {
  display: block;
  margin-top: 4px;
  font-size: 20px;
  font-weight: 850;
  color: var(--ic-ink);
  font-variant-numeric: tabular-nums;
}

.calc-formula {
  margin: 14px 0 0;
  font-size: 12.5px;
  color: var(--ic-muted);
}

@media (max-width: 768px) {
  .calc-grid {
    grid-template-columns: 1fr;
  }
}
</style>

export type BillingCycle = 'monthly' | 'yearly' | 'one_time' | 'unknown';

export interface PlanPricingInput {
  price: number | null;
  discountRate?: number | null;
  cycle: BillingCycle;
  trafficGb: number | null;
  yearlyResetCount?: number | null;
  multiplier?: number | null;
}

export interface PlanPricingResult {
  originalPrice: number | null;
  discountedPrice: number | null;
  monthlyEquivalent: number | null;
  effectiveTrafficGb: number | null;
  costPerGb: number | null;
  effectiveCostPerGb: number | null;
  formulaNote: string;
}

function isValidPositive(v: number | null | undefined): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v > 0;
}

export function roundMoney(v: number): number {
  return Math.round(v * 100) / 100;
}

export function roundUnitPrice(v: number): number {
  return Math.round(v * 1000) / 1000;
}

/**
 * 统一计费模块：严格区分月付、年付折合月均、一次性总价、未知流量与倍率折算。
 * - 未知流量（null 或 <=0）绝不按 0GB 计算，也不参与每 GB 单价排序。
 * - 未确认全年刷新次数的年付套餐不擅自估算全年累计流量。
 */
export function calculatePlanPricing(input: PlanPricingInput): PlanPricingResult {
  const originalPrice = isValidPositive(input.price) ? roundMoney(input.price) : null;
  const hasDiscount =
    originalPrice !== null &&
    isValidPositive(input.discountRate) &&
    input.discountRate > 0 &&
    input.discountRate < 1;

  const discountedPrice = hasDiscount
    ? roundMoney(originalPrice * (input.discountRate as number))
    : null;

  const activePrice = discountedPrice ?? originalPrice;
  const multiplier = isValidPositive(input.multiplier) ? input.multiplier : 1;

  let monthlyEquivalent: number | null = null;
  let totalCycleTraffic: number | null = null;
  let formulaNote = '';

  if (input.cycle === 'monthly') {
    monthlyEquivalent = activePrice;
    totalCycleTraffic = isValidPositive(input.trafficGb) ? input.trafficGb : null;
    formulaNote = '月付每GB成本 = 月付金额 ÷ 月度流量';
  } else if (input.cycle === 'yearly') {
    monthlyEquivalent = activePrice !== null ? roundMoney(activePrice / 12) : null;
    if (isValidPositive(input.trafficGb) && isValidPositive(input.yearlyResetCount)) {
      totalCycleTraffic = input.trafficGb * input.yearlyResetCount;
      formulaNote = `年付折合月均 = 年付金额 ÷ 12；全年累计流量 = ${input.trafficGb}GB × ${input.yearlyResetCount}次`;
    } else {
      totalCycleTraffic = null;
      formulaNote = '年付折合月均 = 年付金额 ÷ 12（未确认全年刷新次数时不推算年总流量）';
    }
  } else if (input.cycle === 'one_time') {
    monthlyEquivalent = null;
    totalCycleTraffic = isValidPositive(input.trafficGb) ? input.trafficGb : null;
    formulaNote = '一次性每GB成本 = 一次性付款金额 ÷ 总流量';
  } else {
    monthlyEquivalent = null;
    totalCycleTraffic = null;
    formulaNote = '计费周期以结算页实际显示为准，不自动折算月均成本';
  }

  const costPerGb =
    activePrice !== null && totalCycleTraffic !== null
      ? roundUnitPrice(activePrice / totalCycleTraffic)
      : null;

  const effectiveTrafficGb =
    totalCycleTraffic !== null ? roundMoney(totalCycleTraffic / multiplier) : null;

  const effectiveCostPerGb =
    activePrice !== null && effectiveTrafficGb !== null && effectiveTrafficGb > 0
      ? roundUnitPrice(activePrice / effectiveTrafficGb)
      : null;

  return {
    originalPrice,
    discountedPrice,
    monthlyEquivalent,
    effectiveTrafficGb,
    costPerGb,
    effectiveCostPerGb,
    formulaNote,
  };
}

export function formatCny(v: number | null | undefined): string {
  if (typeof v !== 'number' || !Number.isFinite(v)) return '以官网为准';
  return `¥${v % 1 === 0 ? v.toFixed(0) : v.toFixed(2)}`;
}

export function formatPerGb(v: number | null | undefined): string {
  if (typeof v !== 'number' || !Number.isFinite(v)) return '—';
  return `¥${v.toFixed(3)}/GB`;
}

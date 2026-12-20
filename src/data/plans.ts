import { BRANDS, type BrandPlan, type BrandRecord } from './brands';
import { calculatePlanPricing, type PlanPricingResult } from '../lib/pricing';

export interface EnrichedPlan extends BrandPlan {
  brandName: string;
  brandSlug: string;
  brandRank: number;
  affiliateUrl: string;
  couponCode: string | null;
  pricing: PlanPricingResult;
}

const CYCLE_ORDER: Record<string, number> = {
  monthly: 1,
  yearly: 2,
  one_time: 3,
  unknown: 4,
};

/**
 * 固定展示顺序：月付 → 年付 → 一次性 → 其他，组内按品牌编辑顺序稳定排列。
 */
export const ALL_PLANS: EnrichedPlan[] = BRANDS.flatMap((brand: BrandRecord) =>
  brand.plans.map((plan: BrandPlan) => ({
    ...plan,
    brandName: brand.name,
    brandSlug: brand.slug,
    brandRank: brand.rank,
    affiliateUrl: brand.affiliateUrl,
    couponCode: brand.couponCode,
    pricing: calculatePlanPricing({
      price: plan.price,
      discountRate: plan.discountRate,
      cycle: plan.cycle,
      trafficGb: plan.trafficGb,
      yearlyResetCount: plan.yearlyResetCount,
      multiplier: plan.multiplier,
    }),
  })),
).sort((a, b) => {
  const cDiff = (CYCLE_ORDER[a.cycle] ?? 9) - (CYCLE_ORDER[b.cycle] ?? 9);
  if (cDiff !== 0) return cDiff;
  return a.brandRank - b.brandRank;
});

export const MONTHLY_PLANS = ALL_PLANS.filter((p) => p.cycle === 'monthly');
export const YEARLY_PLANS = ALL_PLANS.filter((p) => p.cycle === 'yearly');
export const ONE_TIME_PLANS = ALL_PLANS.filter((p) => p.cycle === 'one_time');
export const CUSTOM_PLANS = ALL_PLANS.filter((p) => p.cycle === 'unknown');

export const COUPON_BRANDS = BRANDS.filter((b) => Boolean(b.couponCode));

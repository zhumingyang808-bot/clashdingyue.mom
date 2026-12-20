import fs from 'node:fs';
import path from 'node:path';
import { calculatePlanPricing, formatCny, formatPerGb } from '../src/lib/pricing.ts';

const cases = [
  {
    name: 'Kuaili Xiaoli 80% off',
    input: { price: 22, discountRate: 0.8, cycle: 'monthly', trafficGb: 150, multiplier: 1 },
    expect: (r) => r.discountedPrice === 17.6 && r.costPerGb === 0.117,
  },
  {
    name: 'Kuaili Senli yearly 80% off',
    input: { price: 120, discountRate: 0.8, cycle: 'yearly', trafficGb: 66, yearlyResetCount: 12, multiplier: 1 },
    expect: (r) => r.discountedPrice === 96 && r.monthlyEquivalent === 8 && r.effectiveTrafficGb === 792,
  },
  {
    name: 'One-time 247GB',
    input: { price: 147, cycle: 'one_time', trafficGb: 247, multiplier: 1 },
    expect: (r) => r.monthlyEquivalent === null && r.costPerGb === 0.595,
  },
  {
    name: 'Multiplier 2x doubles real cost/GB',
    input: { price: 20, cycle: 'monthly', trafficGb: 100, multiplier: 2 },
    expect: (r) => r.effectiveTrafficGb === 50 && r.effectiveCostPerGb === 0.4,
  },
  {
    name: 'Unknown traffic must NOT produce 0 or Infinity',
    input: { price: 19.9, cycle: 'monthly', trafficGb: null },
    expect: (r) => r.costPerGb === null && r.effectiveTrafficGb === null && formatPerGb(r.costPerGb) === '—',
  },
  {
    name: 'Zero/Negative/NaN safety',
    input: { price: -5, cycle: 'monthly', trafficGb: 0, multiplier: -2 },
    expect: (r) =>
      r.originalPrice === null &&
      r.costPerGb === null &&
      !JSON.stringify(r).includes('NaN') &&
      !JSON.stringify(r).includes('Infinity') &&
      formatCny(r.originalPrice) === '以官网为准',
  },
];

const results = cases.map((c) => {
  const out = calculatePlanPricing(c.input);
  const ok = c.expect(out);
  return { name: c.name, ok, out };
});

const failed = results.filter((r) => !r.ok);
const report = { totalTests: results.length, passed: results.length - failed.length, failed: failed.length, pass: failed.length === 0 };
fs.writeFileSync(path.resolve(process.cwd(), 'reports/audit-plans.json'), JSON.stringify(report, null, 2));
console.log('[audit-plans]', JSON.stringify(report));
if (!report.pass) {
  console.error(JSON.stringify(failed, null, 2));
  process.exit(1);
}

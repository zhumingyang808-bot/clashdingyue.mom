import fs from 'node:fs';
import path from 'node:path';
import { BRANDS } from '../src/data/brands.ts';
import { AFFILIATE_LINKS } from '../src/data/affiliate.ts';
import { ALL_PLANS, COUPON_BRANDS } from '../src/data/plans.ts';

const expectedTop6 = ['快狸', '极连云', '光年梯', '大佬云', '光速云', '暮光加速'];
const actualTop6 = BRANDS.slice(0, 6).map((b) => b.name);
const errors = [];

if (BRANDS.length !== 30) {
  errors.push(`Expected 30 unique brands, got ${BRANDS.length}`);
}

for (let i = 0; i < 6; i++) {
  if (actualTop6[i] !== expectedTop6[i]) {
    errors.push(`Top6 mismatch at #${i + 1}: expected ${expectedTop6[i]}, got ${actualTop6[i]}`);
  }
}

const idSet = new Set();
const urlSet = new Set();
for (const b of BRANDS) {
  if (idSet.has(b.id)) errors.push(`Duplicate brand id: ${b.id}`);
  idSet.add(b.id);
  if (!AFFILIATE_LINKS[b.id]) errors.push(`Missing affiliate entry for ${b.id}`);
  else if (AFFILIATE_LINKS[b.id].url !== b.affiliateUrl) {
    errors.push(`Affiliate URL mismatch for ${b.id}`);
  }
  if (urlSet.has(b.affiliateUrl)) errors.push(`Duplicate affiliate URL: ${b.affiliateUrl}`);
  urlSet.add(b.affiliateUrl);
}

const report = {
  uniqueBrands: BRANDS.length,
  totalPlans: ALL_PLANS.length,
  couponBrandsCount: COUPON_BRANDS.length,
  top6Order: actualTop6,
  httpProtocolBrands: Object.values(AFFILIATE_LINKS)
    .filter((a) => a.protocol === 'http')
    .map((a) => ({ brandId: a.brandId, url: a.url })),
  errors,
  pass: errors.length === 0,
};

fs.writeFileSync(path.resolve(process.cwd(), 'reports/audit-brands.json'), JSON.stringify(report, null, 2));
console.log('[audit-brands]', JSON.stringify(report));
if (!report.pass) process.exit(1);

import fs from 'node:fs';
import path from 'node:path';
import { ARTICLES } from '../src/data/articles.ts';

const prodDir = path.resolve(process.cwd(), 'dist-prod');
const requiredRoutes = [
  '/',
  '/subscription/',
  '/airport/',
  '/airport/ranking/',
  '/airport/cheap/',
  '/airport/stable/',
  '/airport/value/',
  '/airport/monthly/',
  '/airport/yearly/',
  '/airport/unlimited/',
  '/airport/coupons/',
  '/brands/',
  '/plans/',
  '/compare/',
  '/clients/',
  '/configuration/',
  '/nodes/',
  '/troubleshooting/',
  '/guides/',
  '/ai/',
  '/tools/',
  '/faq/',
  '/articles/',
  '/sitemap/',
  ...ARTICLES.map((a) => a.url),
];

const missing = [];
for (const route of requiredRoutes) {
  const rel = route === '/' ? 'index.html' : `${route.replace(/^\//, '')}index.html`;
  if (!fs.existsSync(path.join(prodDir, rel))) {
    missing.push(route);
  }
}

const report = {
  totalMappedRoutes: requiredRoutes.length,
  missingCount: missing.length,
  missing,
  pass: missing.length === 0,
};

fs.writeFileSync(path.resolve(process.cwd(), 'reports/audit-keywords.json'), JSON.stringify(report, null, 2));
console.log('[audit-keywords]', JSON.stringify(report));
if (!report.pass) process.exit(1);

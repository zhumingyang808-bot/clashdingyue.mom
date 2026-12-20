import fs from 'node:fs';
import path from 'node:path';
import { AFFILIATE_LINKS } from '../src/data/affiliate.ts';

const prodDir = path.resolve(process.cwd(), 'dist-prod');

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind' || entry.name === 'assets') continue;
      walkHtml(full, list);
    } else if (entry.name.endsWith('.html')) {
      list.push(full);
    }
  }
  return list;
}

const allowedUrls = new Set(Object.values(AFFILIATE_LINKS).map((e) => e.url));
const allowedHosts = new Set(
  Object.values(AFFILIATE_LINKS).map((e) => new URL(e.url).host.toLowerCase()),
);

const files = walkHtml(prodDir);
let totalAffiliateLinks = 0;
const uniqueAffiliateUrlsSeen = new Set();
let missingTargetBlank = 0;
let missingSponsored = 0;
let missingNofollow = 0;
let missingNoopener = 0;
let missingNoreferrer = 0;
let urlChangedCount = 0;
let internalNofollowCount = 0;
const failures = [];

for (const file of files) {
  const rel = path.relative(prodDir, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  const anchorRegex = /<a\b([^>]*)>/gi;
  let m;
  while ((m = anchorRegex.exec(html)) !== null) {
    const attrs = m[1];
    const hrefMatch = attrs.match(/\bhref="([^"]*)"/i);
    if (!hrefMatch) continue;
    const href = hrefMatch[1].replace(/&amp;/g, '&');
    const relMatch = attrs.match(/\brel="([^"]*)"/i);
    const relTokens = new Set((relMatch ? relMatch[1] : '').toLowerCase().split(/\s+/).filter(Boolean));

    if (!/^https?:\/\//i.test(href)) {
      if (relTokens.has('nofollow') || relTokens.has('sponsored')) {
        internalNofollowCount++;
        failures.push({ page: rel, href, reason: 'Internal link has nofollow/sponsored' });
      }
      continue;
    }

    let host = '';
    try {
      host = new URL(href).host.toLowerCase();
    } catch {
      continue;
    }

    const isAff = attrs.includes('data-affiliate-brand') || allowedHosts.has(host);
    if (!isAff) continue;

    totalAffiliateLinks++;
    uniqueAffiliateUrlsSeen.add(href);

    if (!allowedUrls.has(href)) {
      urlChangedCount++;
      failures.push({ page: rel, href, reason: 'Affiliate URL modified from source' });
    }
    if (!/\btarget="_blank"/i.test(attrs)) {
      missingTargetBlank++;
      failures.push({ page: rel, href, reason: 'Missing target="_blank"' });
    }
    if (!relTokens.has('sponsored')) {
      missingSponsored++;
      failures.push({ page: rel, href, reason: 'Missing sponsored' });
    }
    if (!relTokens.has('nofollow')) {
      missingNofollow++;
      failures.push({ page: rel, href, reason: 'Missing nofollow' });
    }
    if (!relTokens.has('noopener')) {
      missingNoopener++;
      failures.push({ page: rel, href, reason: 'Missing noopener' });
    }
    if (!relTokens.has('noreferrer')) {
      missingNoreferrer++;
      failures.push({ page: rel, href, reason: 'Missing noreferrer' });
    }
  }
}

const report = {
  pagesScanned: files.length,
  totalAffiliateLinks,
  uniqueAffiliateUrlsSeen: uniqueAffiliateUrlsSeen.size,
  expectedUniqueBrands: allowedUrls.size,
  missingTargetBlank,
  missingSponsored,
  missingNofollow,
  missingNoopener,
  missingNoreferrer,
  urlChangedCount,
  internalNofollowCount,
  failuresCount: failures.length,
  failures: failures.slice(0, 30),
  pass:
    totalAffiliateLinks > 0 &&
    missingTargetBlank === 0 &&
    missingSponsored === 0 &&
    missingNofollow === 0 &&
    missingNoopener === 0 &&
    missingNoreferrer === 0 &&
    urlChangedCount === 0 &&
    internalNofollowCount === 0,
};

fs.writeFileSync(path.resolve(process.cwd(), 'reports/audit-affiliate.json'), JSON.stringify(report, null, 2));
console.log('[audit-affiliate]', JSON.stringify({ ...report, failures: undefined }));
if (!report.pass) {
  console.error(JSON.stringify(report.failures, null, 2));
  process.exit(1);
}

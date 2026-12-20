import fs from 'node:fs';
import path from 'node:path';

const prodDir = path.resolve(process.cwd(), 'dist-prod');
const SITE_ORIGIN = 'https://clashdingyue.mom';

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

const expectedSet = new Set();
for (const file of walkHtml(prodDir)) {
  const rel = path.relative(prodDir, file).replace(/\\/g, '/');
  if (rel === '404.html') continue;
  const html = fs.readFileSync(file, 'utf8');
  if (/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html)) continue;
  const url = rel === 'index.html' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}/${rel.replace(/index\.html$/, '')}`;
  expectedSet.add(url);
}

const sitemapPath = path.join(prodDir, 'sitemap.xml');
const rssPath = path.join(prodDir, 'rss.xml');
const robotsPath = path.join(prodDir, 'robots.txt');

const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const sitemapSet = new Set(sitemapUrls);

const missingInSitemap = [...expectedSet].filter((u) => !sitemapSet.has(u));
const extraInSitemap = [...sitemapSet].filter((u) => !expectedSet.has(u));
const duplicatesInSitemap = sitemapUrls.length - sitemapSet.size;

const robotsTxt = fs.readFileSync(robotsPath, 'utf8');
const robotsHasSitemap = robotsTxt.includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`);
const rssXml = fs.readFileSync(rssPath, 'utf8');
const rssItemCount = (rssXml.match(/<item>/g) || []).length;

const report = {
  expectedIndexableCount: expectedSet.size,
  sitemapUrlCount: sitemapUrls.length,
  missingInSitemap,
  extraInSitemap,
  duplicatesInSitemap,
  robotsHasSitemap,
  rssItemCount,
  pass:
    missingInSitemap.length === 0 &&
    extraInSitemap.length === 0 &&
    duplicatesInSitemap === 0 &&
    robotsHasSitemap &&
    rssItemCount === 40,
};

fs.writeFileSync(path.resolve(process.cwd(), 'reports/audit-sitemap.json'), JSON.stringify(report, null, 2));
console.log('[audit-sitemap]', JSON.stringify(report));
if (!report.pass) process.exit(1);

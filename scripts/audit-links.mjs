import fs from 'node:fs';
import path from 'node:path';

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

const files = walkHtml(prodDir);
const routeToFile = new Map();
for (const file of files) {
  const rel = path.relative(prodDir, file).replace(/\\/g, '/');
  if (rel === 'index.html') routeToFile.set('/', file);
  else if (rel.endsWith('/index.html')) routeToFile.set(`/${rel.slice(0, -'index.html'.length)}`, file);
  else routeToFile.set(`/${rel}`, file);
}

let internalLinksTotal = 0;
const deadLinks = [];
const emptyLinks = [];
const internalNofollow = [];
const incomingCount = new Map([...routeToFile.keys()].map((r) => [r, 0]));

for (const file of files) {
  const rel = path.relative(prodDir, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  const anchorRegex = /<a\b([^>]*)>/gi;
  let m;
  while ((m = anchorRegex.exec(html)) !== null) {
    const attrs = m[1];
    const hrefMatch = attrs.match(/\bhref="([^"]*)"/i);
    if (!hrefMatch) continue;
    const href = hrefMatch[1].trim();
    if (href === '' || href === 'javascript:void(0)' || href === 'javascript:;') {
      emptyLinks.push({ page: rel, href });
      continue;
    }
    if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) continue;
    if (/^https?:\/\//i.test(href)) continue;

    internalLinksTotal++;
    const relMatch = attrs.match(/\brel="([^"]*)"/i);
    if (relMatch && /\b(nofollow|sponsored)\b/i.test(relMatch[1])) {
      internalNofollow.push({ page: rel, href, rel: relMatch[1] });
    }

    const cleanPath = href.split('#')[0].split('?')[0];
    if (!cleanPath) continue;
    if (cleanPath === '/sitemap.xml' || cleanPath === '/rss.xml' || cleanPath === '/robots.txt') {
      if (!fs.existsSync(path.join(prodDir, cleanPath.slice(1)))) {
        deadLinks.push({ page: rel, href });
      }
      continue;
    }

    const normalized = cleanPath.endsWith('/') || cleanPath.endsWith('.html') ? cleanPath : `${cleanPath}/`;
    if (routeToFile.has(normalized)) {
      incomingCount.set(normalized, (incomingCount.get(normalized) || 0) + 1);
    } else if (fs.existsSync(path.join(prodDir, cleanPath.replace(/^\//, '')))) {
      // static asset
    } else {
      deadLinks.push({ page: rel, href });
    }
  }
}

const orphanPages = [];
for (const [route, count] of incomingCount.entries()) {
  if (route === '/' || route === '/404.html') continue;
  if (count === 0) orphanPages.push(route);
}

const report = {
  pagesScanned: files.length,
  internalLinksTotal,
  deadLinksCount: deadLinks.length,
  emptyLinksCount: emptyLinks.length,
  internalNofollowCount: internalNofollow.length,
  orphanPagesCount: orphanPages.length,
  deadLinks: deadLinks.slice(0, 30),
  emptyLinks: emptyLinks.slice(0, 20),
  internalNofollow: internalNofollow.slice(0, 20),
  orphanPages,
  pass:
    deadLinks.length === 0 &&
    emptyLinks.length === 0 &&
    internalNofollow.length === 0 &&
    orphanPages.length === 0,
};

fs.writeFileSync(path.resolve(process.cwd(), 'reports/audit-links.json'), JSON.stringify(report, null, 2));
console.log('[audit-links]', JSON.stringify({
  pagesScanned: report.pagesScanned,
  internalLinksTotal: report.internalLinksTotal,
  deadLinksCount: report.deadLinksCount,
  emptyLinksCount: report.emptyLinksCount,
  internalNofollowCount: report.internalNofollowCount,
  orphanPagesCount: report.orphanPagesCount,
  pass: report.pass,
}));
if (!report.pass) {
  console.error(JSON.stringify({ deadLinks: report.deadLinks, orphanPages: report.orphanPages, internalNofollow: report.internalNofollow }, null, 2));
  process.exit(1);
}

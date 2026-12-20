import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ARTICLES } from '../src/data/articles.ts';

const mode = process.argv[2] === 'preview' ? 'preview' : 'prod';
const isProd = mode === 'prod';
const outDir = path.resolve(process.cwd(), isProd ? 'dist-prod' : 'dist-preview');
const SITE_ORIGIN = 'https://clashdingyue.mom';
const INDEXNOW_KEY = 'clashdingyuemom20261220indexnow01';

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

function htmlFileToUrlPath(filePath) {
  const rel = path.relative(outDir, filePath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404.html';
  if (rel.endsWith('/index.html')) return `/${rel.slice(0, -'index.html'.length)}`;
  return `/${rel}`;
}

function extractMeta(html) {
  const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const robotsMatch = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i);
  const dateMatch = html.match(/"dateModified":"(\d{4}-\d{2}-\d{2})"/);
  return {
    title: titleMatch ? titleMatch[1] : '',
    description: descMatch ? descMatch[1] : '',
    robots: robotsMatch ? robotsMatch[1].toLowerCase() : '',
    lastmod: dateMatch ? dateMatch[1] : '2026-12-20',
  };
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// 1. Apache .htaccess (directory URLs, true 404, compression, caching, security headers — NO SPA fallback!)
const htaccess = `# clashdingyue.mom Apache Static Configuration
DirectoryIndex index.html
ErrorDocument 404 /404.html
Options -Indexes

<IfModule mod_rewrite.c>
  RewriteEngine On
  # Normalize trailing slash for directories without SPA 200 fallback
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteCond %{REQUEST_URI} !/$
  RewriteRule ^(.*)$ /$1/ [R=301,L]
</IfModule>

<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
  Header always set X-Frame-Options "SAMEORIGIN"
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css application/javascript application/json application/xml image/svg+xml
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/html "access plus 10 minutes"
  ExpiresByType text/css "access plus 30 days"
  ExpiresByType application/javascript "access plus 30 days"
  ExpiresByType image/svg+xml "access plus 30 days"
  ExpiresByType image/webp "access plus 30 days"
  ExpiresByType image/avif "access plus 30 days"
</IfModule>
`;
fs.writeFileSync(path.join(outDir, '.htaccess'), htaccess, 'utf8');

// Cloudflare Pages _headers
const cfHeaders = `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-Frame-Options: SAMEORIGIN
${!isProd ? '  X-Robots-Tag: noindex, nofollow\n' : ''}
/assets/*
  Cache-Control: public, max-age=31536000, immutable
`;
fs.writeFileSync(path.join(outDir, '_headers'), cfHeaders, 'utf8');

// Ensure 404.html has static no-JS HTML fallback with H1 & navigation links without causing Vue hydration mismatch
const notFoundHtmlPath = path.join(outDir, '404.html');
if (fs.existsSync(notFoundHtmlPath)) {
  const nfRaw = fs.readFileSync(notFoundHtmlPath, 'utf8');
  if (nfRaw.includes('<div id="app"></div>') && !nfRaw.includes('404 — 页面未找到')) {
    const noscriptFallback = `<noscript data-pagefind-ignore><main style="max-width:720px;margin:72px auto;padding:32px;text-align:center;font-family:system-ui,-apple-system,sans-serif"><h1>404 — 页面未找到</h1><p>您访问的地址不存在或已被移动。请返回首页或浏览以下核心入口：</p><p><a href="/">返回首页</a> · <a href="/airport/ranking/">Clash 机场排行榜</a> · <a href="/troubleshooting/">故障排查中心</a> · <a href="/sitemap/">HTML 网站地图</a></p></main></noscript><div id="app"></div>`;
    fs.writeFileSync(notFoundHtmlPath, nfRaw.replace('<div id="app"></div>', noscriptFallback), 'utf8');
  }
}

if (!isProd) {
  // Preview environment: disallow crawling & no sitemap
  fs.writeFileSync(
    path.join(outDir, 'robots.txt'),
    `# Preview Build — Indexing Disabled\nUser-agent: *\nDisallow: /\n`,
    'utf8',
  );
  console.log(`[postbuild:preview] Generated preview robots.txt, .htaccess, _headers in ${outDir}`);
  process.exit(0);
}

// Production build: robots.txt, sitemap.xml, rss.xml, IndexNow key & dry-run payload, Pagefind index
const htmlFiles = walkHtml(outDir);
const indexableUrls = [];

for (const file of htmlFiles) {
  const urlPath = htmlFileToUrlPath(file);
  if (urlPath === '/404.html') continue;
  const html = fs.readFileSync(file, 'utf8');
  const meta = extractMeta(html);
  if (meta.robots.includes('noindex')) continue;
  indexableUrls.push({
    loc: `${SITE_ORIGIN}${urlPath}`,
    path: urlPath,
    lastmod: meta.lastmod,
    priority: urlPath === '/' ? '1.0' : urlPath.split('/').filter(Boolean).length === 1 ? '0.8' : '0.7',
  });
}

indexableUrls.sort((a, b) => a.loc.localeCompare(b.loc));

// robots.txt
const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;
fs.writeFileSync(path.join(outDir, 'robots.txt'), robotsTxt, 'utf8');

// sitemap.xml
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexableUrls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemapXml, 'utf8');

// rss.xml (40 original articles)
const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Clash订阅指南</title>
    <link>${SITE_ORIGIN}/</link>
    <description>提供Clash订阅链接使用指南、Clash机场推荐、节点订阅、套餐价格对比及客户端配置教程。</description>
    <language>zh-CN</language>
    <lastBuildDate>${new Date('2026-12-20T08:00:00+08:00').toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_ORIGIN}/rss.xml" rel="self" type="application/rss+xml" />
${ARTICLES.map(
  (a) => `    <item>
      <title>${escapeXml(a.title)}</title>
      <link>${SITE_ORIGIN}${a.url}</link>
      <guid isPermaLink="true">${SITE_ORIGIN}${a.url}</guid>
      <description>${escapeXml(a.description)}</description>
      <category>${escapeXml(a.groupLabel)}</category>
      <pubDate>${new Date(`${a.updatedAt}T08:00:00+08:00`).toUTCString()}</pubDate>
    </item>`,
).join('\n')}
  </channel>
</rss>
`;
fs.writeFileSync(path.join(outDir, 'rss.xml'), rssXml, 'utf8');

// IndexNow verification file + local dry-run payload (stored in reports/, NOT pushed!)
fs.writeFileSync(path.join(outDir, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY, 'utf8');
const reportsDir = path.resolve(process.cwd(), 'reports');
fs.mkdirSync(reportsDir, { recursive: true });
const indexNowPayload = {
  dryRun: true,
  note: '未经站长授权禁止公网推送；授权后可提交至 https://api.indexnow.org/indexnow',
  host: 'clashdingyue.mom',
  key: INDEXNOW_KEY,
  keyLocation: `${SITE_ORIGIN}/${INDEXNOW_KEY}.txt`,
  urlList: indexableUrls.map((u) => u.loc),
};
fs.writeFileSync(
  path.join(reportsDir, 'indexnow-dryrun-payload.json'),
  JSON.stringify(indexNowPayload, null, 2),
  'utf8',
);

// Pagefind indexing (exclude 404.html)
const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const pfRes = spawnSync(
  npxCmd,
  ['pagefind', '--site', outDir, '--glob', '**/*.html', '--exclude-selectors', 'nav,footer,.VPSidebar,.VPDocAside'],
  { stdio: 'inherit', shell: process.platform === 'win32' },
);
if (pfRes.status !== 0) {
  console.error('[postbuild:prod] Pagefind indexing failed');
  process.exit(pfRes.status ?? 1);
}

console.log(
  `[postbuild:prod] Complete: ${indexableUrls.length} indexable URLs in sitemap.xml, ${ARTICLES.length} items in rss.xml, Pagefind indexed.`,
);

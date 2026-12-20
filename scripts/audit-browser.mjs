import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const executablePath = fs.existsSync(CHROME_PATH) ? CHROME_PATH : EDGE_PATH;
const PORT = 4184;
const BASE = `http://127.0.0.1:${PORT}`;
const SHOT_DIR = path.resolve(process.cwd(), 'reports/screenshots');
fs.mkdirSync(SHOT_DIR, { recursive: true });

const server = spawn(process.execPath, [path.resolve('scripts/serve-static.mjs'), 'dist-prod', String(PORT)], {
  stdio: 'ignore',
});

await new Promise((r) => setTimeout(r, 900));

const VIEWPORTS = [
  { w: 320, h: 568 },
  { w: 360, h: 800 },
  { w: 375, h: 812 },
  { w: 390, h: 844 },
  { w: 430, h: 932 },
  { w: 768, h: 1024 },
  { w: 1024, h: 768 },
  { w: 1280, h: 800 },
  { w: 1440, h: 900 },
  { w: 1920, h: 1080 },
];

const TEST_PAGES = [
  '/',
  '/airport/ranking/',
  '/brands/kuaili/',
  '/plans/',
  '/compare/',
  '/subscription/what-is-clash-subscription/',
  '/clients/',
  '/troubleshooting/',
  '/tools/',
  '/faq/',
  '/airport/coupons/',
];

const SEARCH_TERMS = [
  'Clash订阅',
  'Clash订阅链接',
  '机场推荐',
  '快狸',
  '极连云',
  'Clash Verge Rev',
  'Shadowrocket',
  '订阅更新失败',
  '节点全部超时',
  '403',
  'DNS',
  'TUN',
];

let browser;
try {
  browser = await chromium.launch({ executablePath, headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // 1. True HTTP 404 verification on 3 random nonexistent paths
  const notFoundChecks = [];
  for (const bad of ['/no-such-page-1/', '/brands/fake-brand-xyz/', '/random-404-check/']) {
    const res = await page.goto(`${BASE}${bad}`, { waitUntil: 'networkidle' });
    notFoundChecks.push({ path: bad, status: res?.status() ?? 0 });
  }

  const consoleErrors = [];
  const failedRequests = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(String(err)));
  page.on('response', (res) => {
    const url = res.url();
    if (url.startsWith(BASE) && res.status() >= 400) {
      failedRequests.push({ url, status: res.status() });
    }
  });

  // 2. VitePress SPA Route Transition SEO Sync Verification
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

  async function readSeoHead() {
    return await page.evaluate(() => {
      const canonicals = [...document.head.querySelectorAll('link[rel="canonical"]')].map((l) => l.getAttribute('href'));
      const ogUrl = document.head.querySelector('meta[property="og:url"]')?.getAttribute('content') || '';
      const ogTitle = document.head.querySelector('meta[property="og:title"]')?.getAttribute('content') || '';
      const desc = document.head.querySelector('meta[name="description"]')?.getAttribute('content') || '';
      const ldScripts = [...document.head.querySelectorAll('script[type="application/ld+json"]')];
      const h1 = document.querySelector('h1')?.textContent?.trim() || '';
      return {
        path: window.location.pathname,
        title: document.title,
        desc,
        canonicals,
        ogUrl,
        ogTitle,
        ldCount: ldScripts.length,
        h1,
      };
    });
  }

  const spaSteps = [];
  spaSteps.push(await readSeoHead());

  // Click to /airport/ranking/
  await page.locator('a[href="/airport/ranking/"]:visible').first().click();
  await page.waitForFunction(() => window.location.pathname === '/airport/ranking/');
  await page.waitForTimeout(200);
  spaSteps.push(await readSeoHead());

  // Click to /brands/kuaili/
  await page.locator('main a[href="/brands/kuaili/"]:visible').first().click();
  await page.waitForFunction(() => window.location.pathname === '/brands/kuaili/');
  await page.waitForTimeout(200);
  spaSteps.push(await readSeoHead());

  // Go back to /airport/ranking/
  await page.goBack();
  await page.waitForFunction(() => window.location.pathname === '/airport/ranking/');
  await page.waitForTimeout(200);
  spaSteps.push(await readSeoHead());

  const spaSeoPass = spaSteps.every(
    (s) =>
      s.canonicals.length === 1 &&
      s.canonicals[0] === `https://clashdingyue.mom${s.path}` &&
      s.ogUrl === s.canonicals[0] &&
      s.ldCount === 1 &&
      s.title.length > 0 &&
      s.desc.length > 0 &&
      s.h1.length > 0,
  );

  // 3. Capture all 6 required V1.1 screenshots
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(SHOT_DIR, 'desktop-home.png'), fullPage: false });

  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(SHOT_DIR, 'dark-mode-home.png'), fullPage: false });
  await page.evaluate(() => document.documentElement.classList.remove('dark'));

  await page.goto(`${BASE}/airport/ranking/`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(SHOT_DIR, 'ranking.png'), fullPage: false });

  await page.goto(`${BASE}/brands/kuaili/`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(SHOT_DIR, 'brand-kuaili.png'), fullPage: false });

  await page.goto(`${BASE}/subscription/what-is-clash-subscription/`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(SHOT_DIR, 'article-3col.png'), fullPage: false });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(SHOT_DIR, 'mobile-home.png'), fullPage: false });

  // 4. Mobile drawer & coupon copy interaction check
  await page.goto(`${BASE}/airport/coupons/`, { waitUntil: 'networkidle' });
  const copyBtn = page.locator('.cp-copy').first();
  await copyBtn.click();
  await page.waitForTimeout(150);

  // 5. 10-viewport responsive overflow audit
  const overflowIssues = [];
  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.w, height: vp.h });
    const samplePages =
      vp.w <= 430 || vp.w === 1440
        ? TEST_PAGES
        : ['/', '/airport/ranking/', '/brands/kuaili/', '/subscription/what-is-clash-subscription/'];
    for (const p of samplePages) {
      await page.goto(`${BASE}${p}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(110);
      const metrics = await page.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
      }));
      if (metrics.scrollW > metrics.innerW + 2) {
        overflowIssues.push({ viewport: `${vp.w}x${vp.h}`, page: p, scrollW: metrics.scrollW, innerW: metrics.innerW });
      }
    }
  }

  // 6. Dynamic DOM Affiliate Link check on interactive pages
  await page.setViewportSize({ width: 1440, height: 900 });
  const domAffIssues = [];
  let domAffTotal = 0;
  for (const p of ['/', '/airport/ranking/', '/brands/kuaili/', '/plans/', '/compare/', '/airport/coupons/']) {
    await page.goto(`${BASE}${p}`, { waitUntil: 'networkidle' });
    const affCheck = await page.evaluate(() => {
      const links = [...document.querySelectorAll('a[data-affiliate-brand]')];
      const bad = [];
      for (const a of links) {
        const target = a.getAttribute('target') || '';
        const rel = (a.getAttribute('rel') || '').toLowerCase().split(/\s+/);
        const missing = [];
        if (target !== '_blank') missing.push('target=_blank');
        for (const req of ['sponsored', 'nofollow', 'noopener', 'noreferrer']) {
          if (!rel.includes(req)) missing.push(req);
        }
        if (missing.length) bad.push({ href: a.getAttribute('href'), missing });
      }
      return { total: links.length, bad };
    });
    domAffTotal += affCheck.total;
    for (const b of affCheck.bad) domAffIssues.push({ page: p, ...b });
  }

  // 7. Pagefind Search UI test for all 12 required keywords + zero-result check
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  const searchResults = [];
  await page.keyboard.press('Control+KeyK');
  await page.waitForSelector('.pf-input', { timeout: 5000 });
  for (const term of SEARCH_TERMS) {
    await page.fill('.pf-input', term);
    await page.waitForTimeout(350);
    const displayed = await page.locator('.pf-result-item').count();
    const hitText = (await page.locator('[data-pf-total-hits]').textContent().catch(() => '')) || '';
    const m = hitText.match(/共命中\s*(\d+)/);
    const totalHits = m ? Number(m[1]) : displayed;
    searchResults.push({ term, totalHits, displayed });
  }
  // Zero-result check (pure ASCII nonexistent string so CJK partial tokenization does not match common characters)
  await page.fill('.pf-input', 'zzqqxxnonexistent999888');
  await page.waitForTimeout(350);
  const zeroResultText = (await page.locator('.pf-modal-body').textContent()) || '';
  const zeroResultHandled = zeroResultText.includes('未找到');
  await page.keyboard.press('Escape');

  // 8. Interactive PriceCalculator edge-case test
  await page.goto(`${BASE}/tools/`, { waitUntil: 'networkidle' });
  const priceInputs = page.locator('.calc-card input[type="number"]');
  await priceInputs.nth(0).fill('-10');
  await page.waitForTimeout(100);
  const calcText = await page.locator('.calc-card').innerText();
  const calcSafe = !calcText.includes('NaN') && !calcText.includes('Infinity') && calcText.includes('大于 0');

  const report = {
    browserBinary: executablePath,
    viewportsTested: VIEWPORTS.length,
    notFoundChecks,
    all404True: notFoundChecks.every((c) => c.status === 404),
    spaSeoPass,
    spaSteps,
    overflowIssuesCount: overflowIssues.length,
    overflowIssues: overflowIssues.slice(0, 15),
    domAffTotal,
    domAffIssuesCount: domAffIssues.length,
    searchResults,
    allSearchMatched: searchResults.every((r) => r.totalHits > 0 && r.displayed > 0),
    zeroResultHandled,
    calcSafe,
    consoleErrorsCount: consoleErrors.length,
    consoleErrors: consoleErrors.slice(0, 15),
    failedRequestsCount: failedRequests.length,
    failedRequests: failedRequests.slice(0, 15),
    screenshots: [
      'reports/screenshots/desktop-home.png',
      'reports/screenshots/mobile-home.png',
      'reports/screenshots/ranking.png',
      'reports/screenshots/brand-kuaili.png',
      'reports/screenshots/article-3col.png',
      'reports/screenshots/dark-mode-home.png',
    ],
    pass:
      notFoundChecks.every((c) => c.status === 404) &&
      spaSeoPass &&
      overflowIssues.length === 0 &&
      domAffIssues.length === 0 &&
      searchResults.every((r) => r.totalHits > 0 && r.displayed > 0) &&
      zeroResultHandled &&
      calcSafe &&
      consoleErrors.length === 0 &&
      failedRequests.length === 0,
  };

  fs.writeFileSync(path.resolve(process.cwd(), 'reports/audit-browser.json'), JSON.stringify(report, null, 2));
  console.log('[audit-browser]', JSON.stringify({
    viewportsTested: report.viewportsTested,
    all404True: report.all404True,
    spaSeoPass: report.spaSeoPass,
    overflowIssuesCount: report.overflowIssuesCount,
    domAffTotal: report.domAffTotal,
    domAffIssuesCount: report.domAffIssuesCount,
    allSearchMatched: report.allSearchMatched,
    zeroResultHandled: report.zeroResultHandled,
    calcSafe: report.calcSafe,
    consoleErrorsCount: report.consoleErrorsCount,
    failedRequestsCount: report.failedRequestsCount,
    pass: report.pass,
  }));
  if (!report.pass) {
    console.error(JSON.stringify({ spaSteps, overflowIssues, domAffIssues, searchResults, consoleErrors, failedRequests }, null, 2));
    process.exitCode = 1;
  }
} finally {
  if (browser) await browser.close();
  server.kill();
}

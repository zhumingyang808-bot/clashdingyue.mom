import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import lighthouse from 'lighthouse';
import { chromium } from 'playwright-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const executablePath = fs.existsSync(CHROME_PATH) ? CHROME_PATH : EDGE_PATH;
const PORT = 4185;
const DEBUG_PORT = 9229;
const BASE = `http://127.0.0.1:${PORT}`;

const server = spawn(process.execPath, [path.resolve('scripts/serve-static.mjs'), 'dist-prod', String(PORT)], {
  stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 900));

function median(arr) {
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

let browser;
try {
  browser = await chromium.launch({
    executablePath,
    headless: true,
    args: [`--remote-debugging-port=${DEBUG_PORT}`],
  });

  async function run3(routePath, formFactor) {
    const url = `${BASE}${routePath}`;
    const perf = [];
    const acc = [];
    const bp = [];
    const seo = [];
    const lcp = [];
    const cls = [];
    for (let i = 0; i < 3; i++) {
      const res = await lighthouse(url, {
        port: DEBUG_PORT,
        output: 'json',
        logLevel: 'error',
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        formFactor,
        screenEmulation:
          formFactor === 'desktop'
            ? { mobile: false, width: 1440, height: 900, deviceScaleFactor: 1, disabled: false }
            : { mobile: true, width: 390, height: 844, deviceScaleFactor: 2, disabled: false },
        throttlingMethod: 'provided',
      });
      const lhr = res.lhr;
      perf.push(Math.round((lhr.categories.performance.score || 0) * 100));
      acc.push(Math.round((lhr.categories.accessibility.score || 0) * 100));
      bp.push(Math.round((lhr.categories['best-practices'].score || 0) * 100));
      seo.push(Math.round((lhr.categories.seo.score || 0) * 100));
      lcp.push(Math.round(lhr.audits['largest-contentful-paint']?.numericValue || 0));
      cls.push(Number((lhr.audits['cumulative-layout-shift']?.numericValue || 0).toFixed(4)));
    }
    return {
      route: routePath,
      formFactor,
      runs: 3,
      median: {
        performance: median(perf),
        accessibility: median(acc),
        bestPractices: median(bp),
        seo: median(seo),
        lcpMs: median(lcp),
        cls: median(cls),
      },
    };
  }

  const targets = [
    ['/', 'desktop'],
    ['/', 'mobile'],
    ['/subscription/what-is-clash-subscription/', 'desktop'],
    ['/subscription/what-is-clash-subscription/', 'mobile'],
    ['/brands/kuaili/', 'desktop'],
    ['/brands/kuaili/', 'mobile'],
    ['/airport/ranking/', 'desktop'],
    ['/airport/ranking/', 'mobile'],
  ];

  const results = [];
  for (const [routePath, form] of targets) {
    results.push(await run3(routePath, form));
  }

  const report = {
    environment: 'Local static server (dist-prod) · Lab data only (non-RUM), 3 runs median each',
    results,
    pass: results.every((r) => r.median.performance >= 90 && r.median.accessibility >= 95 && r.median.seo >= 95),
  };

  fs.writeFileSync(path.resolve(process.cwd(), 'reports/audit-performance.json'), JSON.stringify(report, null, 2));
  console.log('[audit-performance]', JSON.stringify(report, null, 2));
} finally {
  if (browser) await browser.close();
  server.kill();
}

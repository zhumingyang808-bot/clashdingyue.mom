import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { AFFILIATE_LINKS } from '../src/data/affiliate.ts';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const executablePath = fs.existsSync(CHROME_PATH) ? CHROME_PATH : EDGE_PATH;

const entries = Object.values(AFFILIATE_LINKS);
const httpResults = [];

// 1. 低频、只读、无登录 HTTP 可达性检查（30 家顺序执行，间隔 200ms，不绕过任何限制）
for (const entry of entries) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(entry.url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
    });
    const finalHost = new URL(res.url).host;
    httpResults.push({
      brandId: entry.brandId,
      brandName: entry.brandName,
      originalUrl: entry.url,
      protocol: entry.protocol,
      securityNote: entry.securityNote || '',
      httpStatus: res.status,
      finalHost,
      reachable: res.status >= 200 && res.status < 400,
      note:
        res.status === 403 || res.status === 429
          ? '访问受限/WAF（不判定为永久失效）'
          : res.status >= 200 && res.status < 400
            ? 'HTTP 可达'
            : `HTTP ${res.status}`,
    });
  } catch (err) {
    httpResults.push({
      brandId: entry.brandId,
      brandName: entry.brandName,
      originalUrl: entry.url,
      protocol: entry.protocol,
      securityNote: entry.securityNote || '',
      httpStatus: 0,
      finalHost: '',
      reachable: false,
      note: `网络不可达/超时/证书异常: ${String(err?.cause?.code || err?.name || err?.message).slice(0, 80)}`,
    });
  } finally {
    clearTimeout(timer);
  }
  await new Promise((r) => setTimeout(r, 200));
}

// 2. 前六名 + 特殊路由（飞猫双斜杠/榴莲云HTTP）真实浏览器只读检查（绝不登录/注册/填表提交）
const topIds = ['kuaili', 'jilianyun', 'guangnianti', 'dalaoyun', 'guangsuyun', 'muguangjiasu'];
const browserChecks = [];
let browser;
try {
  browser = await chromium.launch({ executablePath, headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  for (const id of topIds) {
    const entry = AFFILIATE_LINKS[id];
    try {
      await page.goto(entry.url, { waitUntil: 'domcontentloaded', timeout: 12000 });
      await page.waitForTimeout(2500);
      const state = await page.evaluate((code) => {
        const textLen = (document.body?.innerText || '').trim().length;
        const inputs = [...document.querySelectorAll('input')].map((i) => ({
          val: i.value || '',
          placeholder: i.placeholder || '',
        }));
        const hasCodeInInput = inputs.some((i) => i.val.includes(code));
        return {
          finalUrl: window.location.href,
          title: document.title,
          textLen,
          isBlank: textLen < 20,
          urlHasCode: window.location.href.includes(code),
          hasCodeInInput,
        };
      }, entry.inviteCode);
      browserChecks.push({
        brandId: id,
        brandName: entry.brandName,
        inviteCode: entry.inviteCode,
        loaded: true,
        ...state,
      });
    } catch (err) {
      browserChecks.push({
        brandId: id,
        brandName: entry.brandName,
        inviteCode: entry.inviteCode,
        loaded: false,
        note: `浏览器打开超时/受网络限制: ${String(err?.message || err).slice(0, 90)}`,
      });
    }
  }
} finally {
  if (browser) await browser.close();
}

const report = {
  checkedAt: new Date().toISOString(),
  mode: '低频只读公网可达性探测（不注册、不登录、不提交表单、不绕过访问限制）',
  totalChecked: httpResults.length,
  httpReachableCount: httpResults.filter((r) => r.reachable).length,
  httpRestrictedOrUnreachableCount: httpResults.filter((r) => !r.reachable).length,
  httpRiskNotes: [
    '榴莲云原始推广链接使用明文 HTTP 协议（http://853vip01.liulianyunaff.com/#/?code=3fXIMN8g），按规范原样保留并单列安全提示',
    '飞猫原始推广链接包含双斜杠（https://flycat1.flycatvipaff.cc//#/?code=8WRuZkm8），按规范原样保留',
  ],
  httpResults,
  top6BrowserChecks: browserChecks,
};

fs.mkdirSync(path.resolve(process.cwd(), 'reports'), { recursive: true });
fs.writeFileSync(path.resolve(process.cwd(), 'reports/audit-affiliate-live.json'), JSON.stringify(report, null, 2));
console.log('[audit-affiliate-live]', JSON.stringify({
  totalChecked: report.totalChecked,
  httpReachableCount: report.httpReachableCount,
  httpRestrictedOrUnreachableCount: report.httpRestrictedOrUnreachableCount,
  top6LoadedCount: browserChecks.filter((b) => b.loaded).length,
}));

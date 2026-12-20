import fs from 'node:fs';
import path from 'node:path';

const SITE_ORIGIN = 'https://clashdingyue.mom';
const INDEXNOW_HOST = 'clashdingyue.mom';
const INDEXNOW_KEY = 'clashdingyuemom20261220indexnow01';
const KEY_LOCATION = `${SITE_ORIGIN}/${INDEXNOW_KEY}.txt`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

const dryRun = process.argv.includes('--dry-run');
const sitemapPath = path.resolve(process.cwd(), 'dist-prod', 'sitemap.xml');

if (!fs.existsSync(sitemapPath)) {
  console.error(`[indexnow] Missing ${sitemapPath}. Run "npm run build:prod" first.`);
  process.exit(1);
}

const xml = fs.readFileSync(sitemapPath, 'utf8');
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());

if (urlList.length === 0) {
  console.error('[indexnow] No URLs found in sitemap.xml');
  process.exit(1);
}

const payload = {
  host: INDEXNOW_HOST,
  key: INDEXNOW_KEY,
  keyLocation: KEY_LOCATION,
  urlList,
};

if (dryRun) {
  console.log(`[indexnow] Dry-run OK: ${urlList.length} URLs ready for ${ENDPOINT}`);
  process.exit(0);
}

// Verify key file is live on the public domain before submitting
console.log(`[indexnow] Verifying public key file: ${KEY_LOCATION}`);
try {
  const keyRes = await fetch(KEY_LOCATION, { method: 'GET' });
  const keyBody = (await keyRes.text()).trim();
  if (!keyRes.ok || keyBody !== INDEXNOW_KEY) {
    console.error(`[indexnow] Key verification failed (HTTP ${keyRes.status}). Make sure ${SITE_ORIGIN} is deployed live before submitting.`);
    process.exit(1);
  }
} catch (err) {
  console.error(`[indexnow] Unable to reach ${KEY_LOCATION}: ${err.message}`);
  process.exit(1);
}

console.log(`[indexnow] Submitting ${urlList.length} URLs to ${ENDPOINT} (Bing + IndexNow partners)...`);
const res = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

const text = await res.text();
console.log(`[indexnow] Response HTTP ${res.status}: ${text || '(empty body — 200/202 means accepted)'}`);

if (res.status !== 200 && res.status !== 202) {
  process.exit(1);
}

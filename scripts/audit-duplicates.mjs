import fs from 'node:fs';
import path from 'node:path';
import { ARTICLES } from '../src/data/articles.ts';

function stripToText(md) {
  let text = md.replace(/^---[\s\S]*?---\s*/, '');
  text = text.replace(/```[\s\S]*?```/g, ' ');
  text = text.replace(/^\s*\|.*\|\s*$/gm, ' ');
  text = text.replace(/<[^>]+>/g, ' ');
  text = text.replace(/https?:\/\/\S+/g, ' ');
  return text;
}

function hanziOnly(str) {
  return (str.match(/[\u4e00-\u9fff]/g) || []).join('');
}

function makeGrams(str, n = 10) {
  const set = new Set();
  for (let i = 0; i <= str.length - n; i++) {
    set.add(str.slice(i, i + n));
  }
  return set;
}

function jaccard(a, b) {
  if (!a.size && !b.size) return 0;
  let inter = 0;
  const smaller = a.size < b.size ? a : b;
  const larger = a.size < b.size ? b : a;
  for (const g of smaller) {
    if (larger.has(g)) inter++;
  }
  const union = a.size + b.size - inter;
  return union > 0 ? inter / union : 0;
}

const docs = ARTICLES.map((art) => {
  const fullPath = path.resolve(process.cwd(), 'docs', art.url.replace(/^\//, ''), 'index.md');
  const md = fs.readFileSync(fullPath, 'utf8');
  const clean = stripToText(md);
  const hz = hanziOnly(clean);
  const paragraphs = clean
    .split(/\n{2,}/)
    .map((p) => hanziOnly(p))
    .filter((p) => p.length >= 35);

  const headings = [...md.matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => hanziOnly(m[1])).filter(Boolean);
  const faqMatches = [...md.matchAll(/^###\s+(.+[？?])\s*$/gm)].map((m) => hanziOnly(m[1])).filter(Boolean);

  // Intra-article duplicate paragraph check
  const seenPara = new Set();
  let selfDupParas = 0;
  for (const p of paragraphs) {
    if (seenPara.has(p)) selfDupParas++;
    seenPara.add(p);
  }

  return {
    num: art.num,
    url: art.url,
    title: art.title,
    grams: makeGrams(hz, 10),
    openingGrams: makeGrams(hz.slice(0, 120), 6),
    closingGrams: makeGrams(hz.slice(-120), 6),
    headingSet: new Set(headings),
    faqSet: new Set(faqMatches),
    selfDupParas,
  };
});

let totalPairs = 0;
let over8 = 0;
let over15 = 0;
let over30 = 0;
let maxSim = 0;
let maxOpeningSim = 0;
let maxClosingSim = 0;
let maxHeadingSim = 0;
let maxFaqSim = 0;
const topPairs = [];

for (let i = 0; i < docs.length; i++) {
  for (let j = i + 1; j < docs.length; j++) {
    totalPairs++;
    const sim = jaccard(docs[i].grams, docs[j].grams);
    const openSim = jaccard(docs[i].openingGrams, docs[j].openingGrams);
    const closeSim = jaccard(docs[i].closingGrams, docs[j].closingGrams);
    const headSim = jaccard(docs[i].headingSet, docs[j].headingSet);
    const faqSim = jaccard(docs[i].faqSet, docs[j].faqSet);

    if (sim > maxSim) maxSim = sim;
    if (openSim > maxOpeningSim) maxOpeningSim = openSim;
    if (closeSim > maxClosingSim) maxClosingSim = closeSim;
    if (headSim > maxHeadingSim) maxHeadingSim = headSim;
    if (faqSim > maxFaqSim) maxFaqSim = faqSim;

    if (sim > 0.08) over8++;
    if (sim > 0.15) over15++;
    if (sim > 0.3) over30++;

    topPairs.push({
      a: `#${docs[i].num} ${docs[i].url}`,
      b: `#${docs[j].num} ${docs[j].url}`,
      jaccardPct: Number((sim * 100).toFixed(3)),
    });
  }
}

topPairs.sort((x, y) => y.jaccardPct - x.jaccardPct);
const totalSelfDupParas = docs.reduce((acc, d) => acc + d.selfDupParas, 0);

const report = {
  articleCount: docs.length,
  totalPairs,
  maxSimilarityPct: Number((maxSim * 100).toFixed(3)),
  over8PctCount: over8,
  over15PctCount: over15,
  over30PctCount: over30,
  totalSelfDupParas,
  maxOpeningSimPct: Number((maxOpeningSim * 100).toFixed(2)),
  maxClosingSimPct: Number((maxClosingSim * 100).toFixed(2)),
  maxHeadingSimPct: Number((maxHeadingSim * 100).toFixed(2)),
  maxFaqSimPct: Number((maxFaqSim * 100).toFixed(2)),
  crossSiteScope: '仅本工作区站内 40 篇 780 组全量正文查重；外部历史站点仅有 2 份文字设计摘要、无历史全文源码，故未宣称完成外部跨站全文查重。',
  top10Pairs: topPairs.slice(0, 10),
  pass: totalPairs === 780 && over30 === 0 && totalSelfDupParas === 0,
};

fs.writeFileSync(path.resolve(process.cwd(), 'reports/audit-duplicates.json'), JSON.stringify(report, null, 2));
console.log('[audit-duplicates]', JSON.stringify({
  totalPairs: report.totalPairs,
  maxSimilarityPct: report.maxSimilarityPct,
  over8PctCount: report.over8PctCount,
  over15PctCount: report.over15PctCount,
  over30PctCount: report.over30PctCount,
  totalSelfDupParas: report.totalSelfDupParas,
  maxOpeningSimPct: report.maxOpeningSimPct,
  maxClosingSimPct: report.maxClosingSimPct,
  maxHeadingSimPct: report.maxHeadingSimPct,
  maxFaqSimPct: report.maxFaqSimPct,
  pass: report.pass,
}));
if (!report.pass) process.exit(1);

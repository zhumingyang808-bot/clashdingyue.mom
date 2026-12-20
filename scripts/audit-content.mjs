import fs from 'node:fs';
import path from 'node:path';
import { ARTICLES } from '../src/data/articles.ts';

function stripProse(md, includeTables = false) {
  let text = md.replace(/^---[\s\S]*?---\s*/, '');
  text = text.replace(/```[\s\S]*?```/g, ' ');
  text = text.replace(/`[^`]*`/g, ' ');
  if (!includeTables) {
    text = text.replace(/^\s*\|.*\|\s*$/gm, ' ');
  }
  text = text.replace(/<[^>]+>/g, ' ');
  text = text.replace(/https?:\/\/\S+/g, ' ');
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  return text;
}

function countHanzi(text) {
  const matches = text.match(/[\u4e00-\u9fff]/g);
  return matches ? matches.length : 0;
}

const rows = [];
const failures = [];
let totalNoTable = 0;
let totalWithTable = 0;

for (const art of ARTICLES) {
  const relFile = path.join('docs', art.url.replace(/^\//, ''), 'index.md');
  const fullPath = path.resolve(process.cwd(), relFile);
  if (!fs.existsSync(fullPath)) {
    failures.push(`Missing article file: ${relFile}`);
    continue;
  }
  const md = fs.readFileSync(fullPath, 'utf8');
  const noTable = countHanzi(stripProse(md, false));
  const withTable = countHanzi(stripProse(md, true));
  totalNoTable += noTable;
  totalWithTable += withTable;

  const minReq = art.isPillar ? 8000 : 3000;
  const pass = noTable >= minReq;
  if (!pass) {
    failures.push(`Article #${art.num} (${art.url}) below threshold: ${noTable} < ${minReq}`);
  }
  rows.push({
    num: art.num,
    group: art.group,
    url: art.url,
    title: art.title,
    isPillar: art.isPillar,
    minReq,
    zhNoTable: noTable,
    zhWithTable: withTable,
    pass,
  });
}

const counts = rows.map((r) => r.zhNoTable).sort((a, b) => a - b);
const minVal = counts[0] || 0;
const maxVal = counts[counts.length - 1] || 0;
const avgVal = counts.length ? Math.round(totalNoTable / counts.length) : 0;
const medianVal = counts.length ? counts[Math.floor(counts.length / 2)] : 0;

if (totalNoTable < 160000) {
  failures.push(`Total effective Chinese chars excluding tables ${totalNoTable} < 160000`);
}

const report = {
  articleCount: rows.length,
  totalZhNoTable: totalNoTable,
  totalZhWithTable: totalWithTable,
  minZh: minVal,
  maxZh: maxVal,
  avgZh: avgVal,
  medianZh: medianVal,
  passCount: rows.filter((r) => r.pass).length,
  failures,
  pass: failures.length === 0 && rows.length === 40,
  articles: rows,
};

fs.writeFileSync(path.resolve(process.cwd(), 'reports/audit-content.json'), JSON.stringify(report, null, 2));
console.log('[audit-content]', JSON.stringify({
  articleCount: report.articleCount,
  totalZhNoTable: report.totalZhNoTable,
  totalZhWithTable: report.totalZhWithTable,
  minZh: report.minZh,
  maxZh: report.maxZh,
  avgZh: report.avgZh,
  medianZh: report.medianZh,
  passCount: report.passCount,
  pass: report.pass,
}));
if (!report.pass) {
  console.error(failures.join('\n'));
  process.exit(1);
}

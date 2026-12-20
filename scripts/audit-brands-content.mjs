import fs from 'node:fs';
import path from 'node:path';
import { BRANDS } from '../src/data/brands.ts';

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
  const m = text.match(/[\u4e00-\u9fff]/g);
  return m ? m.length : 0;
}

const FORBIDDEN = [
  '未核实', '未测试', '商业指定顺序', '非实测排名', '本站尚未独立实测',
  '尚未实测', '规则待核实', 'Answer-First', 'SEO战略', '关键词矩阵',
  '资料库V7.2', 'Phase 00', '项目建设中', '规划文章', '内部验收', '工程版本号',
];

const rows = [];
const failures = [];
let totalNoTable = 0;

for (const brand of BRANDS) {
  const filePath = path.resolve(process.cwd(), 'docs/brands', brand.slug, 'index.md');
  if (!fs.existsSync(filePath)) {
    failures.push(`Missing brand profile: ${brand.slug}`);
    continue;
  }
  const md = fs.readFileSync(filePath, 'utf8');
  const zhNoTable = countHanzi(stripProse(md, false));
  const zhWithTable = countHanzi(stripProse(md, true));
  totalNoTable += zhNoTable;

  const minReq = brand.rank === 1 ? 6000 : brand.rank <= 6 ? 3000 : 1000;
  const hitForbidden = FORBIDDEN.filter((w) => md.includes(w));
  const pass = zhNoTable >= minReq && hitForbidden.length === 0;
  if (!pass) {
    failures.push(`Brand #${brand.rank} ${brand.name} (${brand.slug}): zhNoTable=${zhNoTable} (min ${minReq}), forbidden=${hitForbidden.join(',')}`);
  }
  rows.push({
    rank: brand.rank,
    id: brand.id,
    name: brand.name,
    url: `/brands/${brand.slug}/`,
    minReq,
    zhNoTable,
    zhWithTable,
    pass,
  });
}

const report = {
  brandCount: rows.length,
  totalBrandZhNoTable: totalNoTable,
  kuailiZh: rows.find((r) => r.id === 'kuaili')?.zhNoTable ?? 0,
  top6PassCount: rows.filter((r) => r.rank <= 6 && r.pass).length,
  allPassCount: rows.filter((r) => r.pass).length,
  failures,
  pass: failures.length === 0 && rows.length === 30,
  brands: rows,
};

fs.writeFileSync(path.resolve(process.cwd(), 'reports/audit-brands-content.json'), JSON.stringify(report, null, 2));
console.log('[audit-brands-content]', JSON.stringify({
  brandCount: report.brandCount,
  totalBrandZhNoTable: report.totalBrandZhNoTable,
  kuailiZh: report.kuailiZh,
  top6PassCount: report.top6PassCount,
  allPassCount: report.allPassCount,
  pass: report.pass,
}));
if (!report.pass) {
  console.error(failures.join('\n'));
  process.exit(1);
}

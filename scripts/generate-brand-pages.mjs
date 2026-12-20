import fs from 'node:fs';
import path from 'node:path';
import { BRANDS } from '../src/data/brands.ts';
import { KUAILI_DEEP_REVIEW } from '../src/data/brand-reviews/kuaili.ts';
import { TOP2_TO_6_REVIEWS } from '../src/data/brand-reviews/top2to6.ts';

const DOCS_BRANDS_DIR = path.resolve(process.cwd(), 'docs/brands');

function buildTailoredGeneralReview(brand) {
  const starter = brand.plans[0];
  const isOneTime = starter.cycle === 'one_time';
  const hasTraffic = typeof starter.trafficGb === 'number' && starter.trafficGb > 0;
  const perGb = hasTraffic ? (starter.price / starter.trafficGb).toFixed(3) : null;
  const dailyCost = !isOneTime ? (starter.price / 30).toFixed(2) : null;

  const foundedClause = brand.founded
    ? `该品牌于 ${brand.founded} 年上线运营，在中文代理服务市场具备明确的时间跨度与口碑沉淀。`
    : `该品牌已纳入本站统一数据台账管理，所有价格与入口均按最新独立品牌原件核对整理。`;

  const cycleAnalysis = isOneTime
    ? `**${brand.name}** 的核心起步产品「${starter.name}」采用**一次性不限时总流量**模式，一次性支付 **¥${starter.price}** 即可获得 ${hasTraffic ? `**${starter.trafficGb}GB** 总流量（折合标称单价 **¥${perGb}/GB**）` : '固定总流量（具体配额以官网结算页为准）'}。与按月清零重置的常规订阅不同，不限时总流量买完后不会因跨月失效，你可以按自己的真实节奏分半年甚至一年逐步消耗。这类计费方式尤其适合两类人群：一是海外访问频率不高、每月用量仅 10GB–30GB 的轻量用户；二是已经持有主力月付/年付机场、希望在 Clash Verge Rev 或 Shadowrocket 里多存一条“应急容灾备用线”的跨境办公用户。需要特别提醒的是，不限时总流量用完即止、不会每月自动补充，如果单月消耗经常超过 100GB，选购月付大流量档位（如 [快狸小狸](/brands/kuaili/) 或 [微风乘风](/brands/weifeng/)）的综合成本会更低。`
    : `**${brand.name}** 的核心起步档位「${starter.name}」采用标准**按月付费**模式，月费 **¥${starter.price}/月**（折合日均约 **¥${dailyCost}/天**）${hasTraffic ? `，包含 **${starter.trafficGb}GB** 月度流量，标称每 GB 成本为 **¥${perGb}/GB**` : '，具体月度流量上限与重置日规则请在官网商品详情页核实'}。对于首次尝试 ${brand.name} 的新用户，按月付费能将前期试错资金牢牢控制在单月支出之内——你可以完整体验一整周的晚间 20:00–23:00 高峰期网页首屏、高清视频与 AI 工具连接表现，确认与所在城市电信/联通/移动宽带契合后再考虑续费，避免盲目锁死长周期资金。`;

  const couponAnalysis = brand.couponCode
    ? `在优惠与结算方面，本站为 **${brand.name}** 收录了专属优惠码 \`${brand.couponCode}\`（${brand.couponNote}）。使用时请注意区分“注册邀请码”与“结算优惠码”：通过本站入口打开注册页时，邀请码通常随 URL 自动携带；而优惠码 \`${brand.couponCode}\` 需要在选定「${starter.name}」进入**确认订单 / 结算页**后，粘贴到优惠券输入框并点击「验证」，亲眼看到页面应付总价出现扣减再付款。由于原始资料中并非所有优惠码都写明了固定折扣比例或循环续费规则，本站不擅自替服务商承诺折后价，若点击验证后提示无效，可对照 [机场优惠码无效的常见原因](/airport/coupon-invalid-reasons/) 检查大小写、首尾空格与适用周期。`
    : `在优惠与结算方面，当前品牌原件中暂未收录 **${brand.name}** 的专属优惠码，所有档位均按官网实时标价透明结算。无优惠码直购的好处在于价格一眼可见，不必担心首单低价、次月续费突然翻倍或限时活动码失效的落差；下单前只需在官网核实最新标价与套餐流量配额即可。`;

  const lineAndClient = `在线路与协议特征上，${brand.name} 的公开定位为「${brand.lineSummary}」，协议与导入支持「${brand.protocolSummary}」。拿到 ${brand.name} 的订阅链接后，桌面端推荐优先使用内置 Mihomo 核心的 [Clash Verge Rev](/clients/clash-verge-rev-windows/)（Windows / macOS / Linux 全平台支持），切勿继续使用早已停止维护的原版 Clash for Windows；手机端 Android 可选 [FlClash 或 Clash Meta for Android](/clients/android-client-guide/)，iOS 用户可选非国区 App Store 的 [Shadowrocket（小火箭）](/clients/shadowrocket-subscription/) 或 [Stash](/clients/stash-basic-config/)。导入完成后，务必将代理模式设为**规则模式（Rule）**，确保国内视频网站、网盘和系统更新自动直连，不白白消耗套餐流量；日常将订阅自动更新周期设为 24–72 小时即可。`;

  const securityNote =
    brand.id === 'liulianyun'
      ? `\n\n> 重要安全提示：榴莲云原始注册入口采用明文 HTTP 协议，按本站链接保护规范原样保留。访问注册页面时请留意浏览器是否自动跳转至加密通道，切勿在未加密页面重复使用个人常用邮箱密码或支付密码。`
      : brand.id === 'feimao'
        ? `\n\n> 入口与导入提示：飞猫原始注册地址路径含双斜杠属原件正常格式，点击可正常访问；另据品牌资料，如在客户端导入订阅时遇到特殊格式问题，可直接联系官网在线客服获取协助。`
        : '';

  const peerCompare = `在同预算档位横向对照时，你可以打开本站 [多品牌横向比较器](/compare/) 将 **${brand.name}** 与编辑推荐前六品牌并排核对：如果你看重全节点 1 倍倍率、IEPL/IPLC 专线与不限同时在线设备数，建议同步对比 [快狸（#1）](/brands/kuaili/)（小狸折后参考价 ¥17.60/月 150GB、森狸年付折后 ¥96/年）；如果你更看重 18 元内月付或百元内年付，可对照 [极连云（#2）](/brands/jilianyun/) 与 [光年梯（#3）](/brands/guangnianti/)；如果你正在物色不限时备用流量包，则可重点对比 [光速云（#5）](/brands/guangsuyun/)（247GB ¥147）与 [U1S1（#29）](/brands/u1s1/)（288GB ¥168）。

## 四、${brand.name} 首月验真与日常维护建议

为了确保每一笔订阅预算都花在真实可感知的网络体验上，建议拿到 **${brand.name}** 的订阅链接后按四个步骤完成首周验真与日常维护：
1. **平峰与晚高峰对比测试**：不要只在上午 10 点网速空闲时测速就匆忙续费长周期，务必在晚间 20:00 至 23:00 的跨境网络高峰段，在自己常用的家庭宽带（电信/联通/移动）与手机 5G 网络下分别打开目标海外网页、代码仓库或视频流，观察是否存在明显卡顿或掉线。
2. **核对节点倍率与实际扣费**：记录一次连续下载约 100MB 文件前后的面板已用流量差值，即可直观验证当前常用节点是 1 倍扣费还是存在 2x/3x 高倍率；如果发现部分热门地区倍率偏高，应在策略组中优先固定 1x 节点。
3. **跨平台订阅同步与防泄露**：无论是在 Windows/macOS 的 Clash Verge Rev 还是 iOS 的 Shadowrocket/Stash 中使用，切勿将包含个人 Token 的订阅链接发进公开社群或粘贴至陌生第三方在线转换网站；若怀疑流量异常暴涨，第一时间登录官网用户中心执行「重置订阅链接」并在自有设备重新导入。`;

  return `
## 一、${brand.name} 品牌定位与核价拆解

**${brand.name}**在本站 30 家收录机场品牌中位于编辑序列第 **#${brand.rank}** 位。${foundedClause} 其核心主打卖点概括为：${brand.tagline}。

${cycleAnalysis}

## 二、优惠码核对、线路协议与 Clash 多端实操

${couponAnalysis}

${lineAndClient}${securityNote}

## 三、购买前必查注意事项与同类对比

在正式下单 **${brand.name}** 前，建议在服务商面板完成三项核查：第一，确认常用香港、日本、新加坡、美国节点的**流量倍率**（若遇 2x 或 3x 高倍率节点，可用本站 [每 GB 成本与倍率核算器](/tools/) 换算真实有效流量）；第二，确认**同时在线设备或 IP 数量上限**，避免手机、电脑与路由器并发触发风控；第三，保留工单或公告渠道，日后若遇到订阅拉取 403、导入报错或节点超时，可随时结合 [Clash订阅更新失败与403错误排查](/troubleshooting/update-failed-403/) 与 [Clash节点全部超时怎么办](/troubleshooting/all-nodes-timeout/) 快速恢复。

${peerCompare}
`;
}

fs.mkdirSync(DOCS_BRANDS_DIR, { recursive: true });

let count = 0;
for (const brand of BRANDS) {
  const dir = path.join(DOCS_BRANDS_DIR, brand.slug);
  fs.mkdirSync(dir, { recursive: true });

  const starter = brand.plans[0];
  const priceSnippet = starter.discountedPriceLabel
    ? `折后参考价${starter.discountedPriceLabel}`
    : `¥${starter.price}${starter.cycle === 'one_time' ? '/一次性' : '/月'}`;
  const desc = `${brand.name}（编辑推荐 #${brand.rank}）深度评测与独立档案：收录${starter.name}（${priceSnippet}）、线路协议特点、${brand.couponCode ? `专属优惠码 ${brand.couponCode}` : '透明定价口径'}、适合人群及 Clash 订阅导入教程。`;

  let deepSection = '';
  if (brand.id === 'kuaili') {
    deepSection = KUAILI_DEEP_REVIEW;
  } else if (TOP2_TO_6_REVIEWS[brand.id]) {
    deepSection = TOP2_TO_6_REVIEWS[brand.id];
  } else {
    deepSection = buildTailoredGeneralReview(brand);
  }

  const md = `---
title: ${brand.name}评测与套餐档案
description: ${JSON.stringify(desc)}
brandId: "${brand.id}"
updatedAt: "${brand.updatedAt}"
---

# ${brand.name}（编辑推荐 #${brand.rank}）独立档案与套餐评测

<BrandProfileView brand-id="${brand.id}" />
${deepSection}
`;

  fs.writeFileSync(path.join(dir, 'index.md'), md, 'utf8');
  count += 1;
}

console.log(`Generated ${count} upgraded brand profile pages in docs/brands/`);

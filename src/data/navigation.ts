import { ARTICLES_BY_GROUP } from './articles';
import { TOP_SIX_BRANDS } from './brands';

export interface NavLinkItem {
  text: string;
  link: string;
  badge?: string;
}

export const TOP_NAV: NavLinkItem[] = [
  { text: '首页', link: '/' },
  { text: 'Clash订阅', link: '/subscription/' },
  { text: '机场推荐', link: '/airport/', badge: '热门' },
  { text: '客户端', link: '/clients/' },
  { text: '配置教程', link: '/configuration/' },
  { text: '节点知识', link: '/nodes/' },
  { text: '故障排查', link: '/troubleshooting/' },
  { text: '品牌大全', link: '/brands/' },
  { text: '选购工具', link: '/tools/' },
];

export interface SidebarGroup {
  text: string;
  collapsed?: boolean;
  items: { text: string; link: string }[];
}

export const GLOBAL_DOC_SIDEBAR: SidebarGroup[] = [
  {
    text: 'Clash 订阅核心知识',
    collapsed: false,
    items: [
      { text: '订阅知识中心总览', link: '/subscription/' },
      ...ARTICLES_BY_GROUP.A.map((a) => ({ text: `${a.num}. ${a.shortTitle}`, link: a.url })),
    ],
  },
  {
    text: '机场推荐与套餐选购',
    collapsed: false,
    items: [
      { text: 'Clash 机场推荐总览', link: '/airport/' },
      { text: 'Clash 机场排行榜（30家）', link: '/airport/ranking/' },
      { text: '套餐价格大全', link: '/plans/' },
      { text: '多品牌横向比较', link: '/compare/' },
      { text: '机场优惠码汇总', link: '/airport/coupons/' },
      { text: '便宜机场专题', link: '/airport/cheap/' },
      { text: '稳定性选购专题', link: '/airport/stable/' },
      { text: '性价比机场专题', link: '/airport/value/' },
      { text: '月付 / 年付 / 不限时专题', link: '/airport/monthly/' },
      { text: '年付机场套餐', link: '/airport/yearly/' },
      { text: '不限时流量套餐', link: '/airport/unlimited/' },
      ...ARTICLES_BY_GROUP.B.map((a) => ({ text: `${a.num}. ${a.shortTitle}`, link: a.url })),
    ],
  },
  {
    text: '重点编辑推荐品牌',
    collapsed: true,
    items: [
      { text: '全部 30 家品牌名录', link: '/brands/' },
      ...TOP_SIX_BRANDS.map((b) => ({ text: `#${b.rank} ${b.name} 深度档案`, link: `/brands/${b.slug}/` })),
    ],
  },
  {
    text: '客户端百科与教程',
    collapsed: true,
    items: [
      { text: '客户端兼容性百科', link: '/clients/' },
      ...ARTICLES_BY_GROUP.C.map((a) => ({ text: `${a.num}. ${a.shortTitle}`, link: a.url })),
    ],
  },
  {
    text: '网络配置与节点技术',
    collapsed: true,
    items: [
      { text: 'Clash 配置教程中心', link: '/configuration/' },
      { text: '节点与线路知识百科', link: '/nodes/' },
      ...ARTICLES_BY_GROUP.D.map((a) => ({ text: `${a.num}. ${a.shortTitle}`, link: a.url })),
    ],
  },
  {
    text: '故障排查中心',
    collapsed: true,
    items: [
      { text: '按症状快速排障', link: '/troubleshooting/' },
      ...ARTICLES_BY_GROUP.E.map((a) => ({ text: `${a.num}. ${a.shortTitle}`, link: a.url })),
    ],
  },
  {
    text: 'AI 与场景指南 / 实用工具',
    collapsed: true,
    items: [
      { text: 'AI 与流媒体网络专题', link: '/ai/' },
      { text: '新手与进阶指南', link: '/guides/' },
      { text: '选购与诊断工具箱', link: '/tools/' },
      { text: '常见问题解答（100+）', link: '/faq/' },
      { text: '全部 40 篇文章归档', link: '/articles/' },
      ...ARTICLES_BY_GROUP.F.map((a) => ({ text: `${a.num}. ${a.shortTitle}`, link: a.url })),
    ],
  },
];

export const FOOTER_COLUMNS = {
  knowledge: [
    { text: 'Clash 订阅知识中心', link: '/subscription/' },
    { text: 'Clash 机场排行榜', link: '/airport/ranking/' },
    { text: '30 家品牌档案大全', link: '/brands/' },
    { text: '套餐价格与单价表', link: '/plans/' },
    { text: '多品牌横向比较', link: '/compare/' },
    { text: '客户端兼容性百科', link: '/clients/' },
    { text: '网络故障排查中心', link: '/troubleshooting/' },
    { text: '全部 40 篇深度文章', link: '/articles/' },
  ],
  policies: [
    { text: '关于 Clash订阅指南', link: '/about/' },
    { text: '编辑规范与方法', link: '/editorial-policy/' },
    { text: '资料来源说明', link: '/data-sources/' },
    { text: '推广合作披露', link: '/disclosure/' },
    { text: '信息纠错机制', link: '/corrections/' },
    { text: '隐私政策', link: '/privacy/' },
    { text: '使用条款', link: '/terms/' },
    { text: '网站更新记录', link: '/changelog/' },
    { text: 'HTML 网站地图', link: '/sitemap/' },
  ],
};

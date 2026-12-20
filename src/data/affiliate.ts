export interface AffiliateEntry {
  brandId: string;
  brandName: string;
  url: string;
  inviteCode: string;
  protocol: 'https' | 'http';
  hasHashRoute: boolean;
  securityNote?: string;
}

/**
 * 唯一商业推广地址数据源：与项目独立品牌原件逐字符一致。
 * 严格保留原始协议、域名、路径、双斜杠、Hash 路由与邀请码大小写。
 */
export const AFFILIATE_LINKS: Record<string, AffiliateEntry> = {
  kuaili: {
    brandId: 'kuaili',
    brandName: '快狸',
    url: 'https://aolaiyun01.kuailiaff.com/#/?code=OYKzjZdm',
    inviteCode: 'OYKzjZdm',
    protocol: 'https',
    hasHashRoute: true,
  },
  jilianyun: {
    brandId: 'jilianyun',
    brandName: '极连云',
    url: 'https://haozevpn02.jlyvipaff.com/#/?code=PeduYWnr',
    inviteCode: 'PeduYWnr',
    protocol: 'https',
    hasHashRoute: true,
  },
  guangnianti: {
    brandId: 'guangnianti',
    brandName: '光年梯',
    url: 'https://1579.gntaff.com/#/?code=PzvG9uPl',
    inviteCode: 'PzvG9uPl',
    protocol: 'https',
    hasHashRoute: true,
  },
  dalaoyun: {
    brandId: 'dalaoyun',
    brandName: '大佬云',
    url: 'https://liu01.dalaoyunaff.com/#/?code=2t5G89x2',
    inviteCode: '2t5G89x2',
    protocol: 'https',
    hasHashRoute: true,
  },
  guangsuyun: {
    brandId: 'guangsuyun',
    brandName: '光速云',
    url: 'https://mdlky.gsyaff.com/#/?code=vEef8x6o',
    inviteCode: 'vEef8x6o',
    protocol: 'https',
    hasHashRoute: true,
  },
  muguangjiasu: {
    brandId: 'muguangjiasu',
    brandName: '暮光加速',
    url: 'https://varnexa.twilightaff.com/#/?code=hQ6chyv1',
    inviteCode: 'hQ6chyv1',
    protocol: 'https',
    hasHashRoute: true,
  },
  xingdaomeng: {
    brandId: 'xingdaomeng',
    brandName: '星岛梦',
    url: 'https://kfccbb.xingdaomeng.com/#/?code=lzOA8uny',
    inviteCode: 'lzOA8uny',
    protocol: 'https',
    hasHashRoute: true,
  },
  zhuguangyun: {
    brandId: 'zhuguangyun',
    brandName: '逐光云',
    url: 'https://yp76688.kosingaff.com/#/register?code=KJxZyDig',
    inviteCode: 'KJxZyDig',
    protocol: 'https',
    hasHashRoute: true,
  },
  weituyun: {
    brandId: 'weituyun',
    brandName: '唯兔云',
    url: 'https://fast.v2yunvipaff.com/#/?code=NGLIDY3a',
    inviteCode: 'NGLIDY3a',
    protocol: 'https',
    hasHashRoute: true,
  },
  feimao: {
    brandId: 'feimao',
    brandName: '飞猫',
    url: 'https://flycat1.flycatvipaff.cc//#/?code=8WRuZkm8',
    inviteCode: '8WRuZkm8',
    protocol: 'https',
    hasHashRoute: true,
    securityNote: '原件路径包含双斜杠 //，按规范原样保留',
  },
  huanqiuti: {
    brandId: 'huanqiuti',
    brandName: '环球梯',
    url: 'https://123pps01.huanqiutiaff.com/#/?code=ah9JbqpX',
    inviteCode: 'ah9JbqpX',
    protocol: 'https',
    hasHashRoute: true,
  },
  shenxingjiasu: {
    brandId: 'shenxingjiasu',
    brandName: '神行加速',
    url: 'https://fugui0077.shenxingaff.com/#/?code=ah9JbqpX',
    inviteCode: 'ah9JbqpX',
    protocol: 'https',
    hasHashRoute: true,
  },
  shandianshu: {
    brandId: 'shandianshu',
    brandName: '闪电鼠',
    url: 'https://eothvip01.shandianshuaff.com/#/?code=kfF5SFIV',
    inviteCode: 'kfF5SFIV',
    protocol: 'https',
    hasHashRoute: true,
  },
  yunjiexian: {
    brandId: 'yunjiexian',
    brandName: '云界线',
    url: 'https://youxia01.yunjiexianaff.com/#/?code=EEtGfjWP',
    inviteCode: 'EEtGfjWP',
    protocol: 'https',
    hasHashRoute: true,
  },
  ermaoyun: {
    brandId: 'ermaoyun',
    brandName: '二猫云',
    url: 'https://vip.ermaoaff.com/#/?code=O5q9z8Tf',
    inviteCode: 'O5q9z8Tf',
    protocol: 'https',
    hasHashRoute: true,
  },
  quanqiuyun: {
    brandId: 'quanqiuyun',
    brandName: '全球云',
    url: 'https://sswdh.gcvipaff.com/#/?code=t8B4DkKZ',
    inviteCode: 't8B4DkKZ',
    protocol: 'https',
    hasHashRoute: true,
  },
  edgenova: {
    brandId: 'edgenova',
    brandName: 'Edgenova',
    url: 'https://everett7623.edgenovaaff.cc/#/register?code=tT3McfnN',
    inviteCode: 'tT3McfnN',
    protocol: 'https',
    hasHashRoute: true,
  },
  lingdongyun: {
    brandId: 'lingdongyun',
    brandName: '灵动云',
    url: 'https://varnexa.lingdongaff.com/#/?code=PJmSsDfJ',
    inviteCode: 'PJmSsDfJ',
    protocol: 'https',
    hasHashRoute: true,
  },
  kuajie: {
    brandId: 'kuajie',
    brandName: '跨界',
    url: 'https://vip02.kuajieaff.com/#/?code=dLp6LdHw',
    inviteCode: 'dLp6LdHw',
    protocol: 'https',
    hasHashRoute: true,
  },
  shanyue: {
    brandId: 'shanyue',
    brandName: '闪跃',
    url: 'https://jielun0227.flashleapaff.com/#/?code=uyTPETiU',
    inviteCode: 'uyTPETiU',
    protocol: 'https',
    hasHashRoute: true,
  },
  yinxingren: {
    brandId: 'yinxingren',
    brandName: '隐形人',
    url: 'https://varnexa.invisibleaff.com/#/?code=nLYV0HvD',
    inviteCode: 'nLYV0HvD',
    protocol: 'https',
    hasHashRoute: true,
  },
  liulianyun: {
    brandId: 'liulianyun',
    brandName: '榴莲云',
    url: 'http://853vip01.liulianyunaff.com/#/?code=3fXIMN8g',
    inviteCode: '3fXIMN8g',
    protocol: 'http',
    hasHashRoute: true,
    securityNote: '原件为 HTTP 明文地址，按规范原样保留并单列提示',
  },
  weifeng: {
    brandId: 'weifeng',
    brandName: '微风',
    url: 'https://edp01.breezenetaff.com/#/?code=BqigAVZu',
    inviteCode: 'BqigAVZu',
    protocol: 'https',
    hasHashRoute: true,
  },
  sujie: {
    brandId: 'sujie',
    brandName: '速界',
    url: 'https://lqy001.speedworldaff.com/#/?code=ysM6ozIh',
    inviteCode: 'ysM6ozIh',
    protocol: 'https',
    hasHashRoute: true,
  },
  feiv: {
    brandId: 'feiv',
    brandName: '飞V',
    url: 'https://varnexa.flyvaff.com/#/?code=CRqkWKf1',
    inviteCode: 'CRqkWKf1',
    protocol: 'https',
    hasHashRoute: true,
  },
  tiziyun: {
    brandId: 'tiziyun',
    brandName: '梯子云 LadderCloud',
    url: 'https://varnexa.ladderaff.com/#/?code=TrwseiPX',
    inviteCode: 'TrwseiPX',
    protocol: 'https',
    hasHashRoute: true,
  },
  wuyoulianjie: {
    brandId: 'wuyoulianjie',
    brandName: '无忧链接',
    url: 'https://vip02.worryfreeaff.com/#/?code=Ru9k7ocm',
    inviteCode: 'Ru9k7ocm',
    protocol: 'https',
    hasHashRoute: true,
  },
  langwang: {
    brandId: 'langwang',
    brandName: '浪网 WaveNet',
    url: 'https://varnexa.wavenetaff.com/#/?code=EtUa3dVc',
    inviteCode: 'EtUa3dVc',
    protocol: 'https',
    hasHashRoute: true,
  },
  u1s1: {
    brandId: 'u1s1',
    brandName: 'U1S1',
    url: 'https://pkdj7.vipaff.cc/#/?code=WmE30CMh',
    inviteCode: 'WmE30CMh',
    protocol: 'https',
    hasHashRoute: true,
  },
  lingmao: {
    brandId: 'lingmao',
    brandName: '灵猫',
    url: 'https://kuaili080.civetaff.com/#/?code=uGNaHzV7',
    inviteCode: 'uGNaHzV7',
    protocol: 'https',
    hasHashRoute: true,
  },
};

export function getAffiliateUrl(brandId: string): string {
  const entry = AFFILIATE_LINKS[brandId];
  if (!entry) {
    throw new Error(`Unknown affiliate brandId: ${brandId}`);
  }
  return entry.url;
}

<script setup lang="ts">
interface SymptomCard {
  code: string;
  title: string;
  symptom: string;
  firstCheck: string;
  href: string;
}

const SYMPTOMS: SymptomCard[] = [
  {
    code: 'IMPORT',
    title: '订阅导入失败 / 节点数为 0',
    symptom: '粘贴链接后提示解析报错、YAML 格式无效或导入后列表为空。',
    firstCheck: '核对是否为 Clash 专用链接，检查内核是否支持 VLESS/Hysteria2。',
    href: '/troubleshooting/import-failed/',
  },
  {
    code: 'HTTP 403 / 404',
    title: '订阅更新失败与 403 / 404 报错',
    symptom: '点击更新订阅返回 403 Forbidden、404 Not Found 或拉取超时。',
    firstCheck: '关闭失效系统代理后重试，检查 UA 标识及是否重置过订阅链接。',
    href: '/troubleshooting/update-failed-403/',
  },
  {
    code: 'TIMEOUT',
    title: '节点全部超时（Timeout）',
    symptom: '全部节点测速均红叉或超时，无法握手建立连接。',
    firstCheck: '优先校准系统时钟误差（需 <60 秒），核对套餐到期与流量余量。',
    href: '/troubleshooting/all-nodes-timeout/',
  },
  {
    code: 'DNS / PING',
    title: '显示有延迟却打不开网页',
    symptom: '节点测速绿灯正常，但浏览器加载转圈或报 DNS_PROBE_FINISHED。',
    firstCheck: '排查浏览器代理扩展冲突、Fake-IP 缓存残留与系统代理开关。',
    href: '/troubleshooting/low-ping-no-web/',
  },
  {
    code: 'SYS PROXY',
    title: '开启系统代理后无法正常上网',
    symptom: '打开或退出客户端后国内外网站全部断联。',
    firstCheck: '检查系统代理残留端口与本地 7897/7890 端口冲突，一键复位。',
    href: '/troubleshooting/system-proxy-no-internet/',
  },
  {
    code: 'TUN ERROR',
    title: 'TUN 模式无法启动 / 开关弹回',
    symptom: '点击开启 TUN 后自动关闭，或提示权限/驱动异常。',
    firstCheck: '确认已安装服务模式或以管理员权限启动，排查杀软拦截 Wintun。',
    href: '/troubleshooting/tun-start-failed/',
  },
  {
    code: 'PC vs 5G',
    title: '手机能用但电脑连接失败',
    symptom: '同一订阅在手机 5G 正常，电脑宽带或办公网络始终不通。',
    firstCheck: '对比宽带 DNS、本地防火墙、代理插件与公司内网策略差异。',
    href: '/troubleshooting/mobile-ok-pc-fail/',
  },
  {
    code: 'DNS LEAK',
    title: 'DNS 与 Fake-IP 解析异常',
    symptom: '内网域名无法访问、网银报错或分流误走代理。',
    firstCheck: '检查 fake-ip-filter 白名单与本地 nameserver 配置。',
    href: '/configuration/dns-fake-ip-basics/',
  },
];
</script>

<template>
  <div class="ts-grid">
    <a v-for="item in SYMPTOMS" :key="item.code" :href="item.href" class="ts-card ic-glass-card">
      <div class="ts-top">
        <span class="ts-code">{{ item.code }}</span>
        <span class="ts-arrow" aria-hidden="true">→</span>
      </div>
      <h3 class="ts-title">{{ item.title }}</h3>
      <p class="ts-desc">{{ item.symptom }}</p>
      <div class="ts-check">首选排查：{{ item.firstCheck }}</div>
    </a>
  </div>
</template>

<style scoped>
.ts-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.ts-card {
  display: flex;
  flex-direction: column;
  padding: 18px;
  text-decoration: none !important;
}

.ts-card:hover {
  transform: translateY(-2px);
}

.ts-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.ts-code {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 800;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--ic-ice);
  color: var(--ic-primary);
}

.ts-arrow {
  color: var(--ic-primary);
  font-weight: 800;
}

.ts-title {
  margin: 0 0 8px;
  font-size: 15px;
  font-weight: 800;
  color: var(--ic-ink);
  border: none !important;
  padding: 0 !important;
}

.ts-desc {
  margin: 0 0 10px;
  font-size: 13px;
  line-height: 1.55;
  color: var(--ic-muted);
  flex: 1;
}

.ts-check {
  font-size: 12px;
  line-height: 1.5;
  padding-top: 10px;
  border-top: 1px solid var(--ic-border);
  color: var(--ic-ink);
}

@media (max-width: 1080px) {
  .ts-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .ts-grid {
    grid-template-columns: 1fr;
  }
}
</style>

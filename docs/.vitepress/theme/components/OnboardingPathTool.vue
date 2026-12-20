<script setup lang="ts">
import { computed, ref } from 'vue';

type DeviceKey = 'windows' | 'macos' | 'android' | 'ios' | 'router';

const device = ref<DeviceKey>('windows');

const PATH_MAP: Record<
  DeviceKey,
  {
    label: string;
    clientName: string;
    clientGuide: string;
    importGuide: string;
    configGuide: string;
    troubleGuide: string;
    tip: string;
  }
> = {
  windows: {
    label: 'Windows 10 / 11',
    clientName: 'Clash Verge Rev（内置 Mihomo）',
    clientGuide: '/clients/clash-verge-rev-windows/',
    importGuide: '/subscription/import-to-clients/',
    configGuide: '/configuration/system-proxy-tun-global/',
    troubleGuide: '/troubleshooting/tun-start-failed/',
    tip: '建议安装服务模式后按需启用 TUN，日常优先使用规则模式（Rule）实现国内直连。',
  },
  macos: {
    label: 'macOS（Apple Silicon / Intel）',
    clientName: 'Clash Verge Rev 或 Stash',
    clientGuide: '/clients/macos-client-setup/',
    importGuide: '/subscription/import-to-clients/',
    configGuide: '/configuration/rules-and-proxy-groups/',
    troubleGuide: '/troubleshooting/system-proxy-no-internet/',
    tip: 'Apple Silicon 芯片务必核对 arm64 安装包；重度依赖原生 Clash YAML 可考虑 Stash。',
  },
  android: {
    label: 'Android 手机 / 平板',
    clientName: 'Clash Meta for Android / FlClash / v2rayNG',
    clientGuide: '/clients/android-client-guide/',
    importGuide: '/subscription/how-to-get-and-use/',
    configGuide: '/configuration/dns-fake-ip-basics/',
    troubleGuide: '/troubleshooting/all-nodes-timeout/',
    tip: '在电池设置中取消省电限制并允许后台运行，可有效避免锁屏断连。',
  },
  ios: {
    label: 'iPhone / iPad（iOS）',
    clientName: 'Shadowrocket（小火箭）或 Stash',
    clientGuide: '/clients/shadowrocket-subscription/',
    importGuide: '/clients/stash-basic-config/',
    configGuide: '/configuration/rules-and-proxy-groups/',
    troubleGuide: '/troubleshooting/update-failed-403/',
    tip: '需使用非中国大陆区 App Store 账号购买正版客户端；日常路由请选择“配置”模式。',
  },
  router: {
    label: 'OpenWrt 软路由 / 家庭网关',
    clientName: 'OpenClash（Mihomo 内核）',
    clientGuide: '/ai/home-multi-device-traffic/',
    importGuide: '/configuration/yaml-config-guide/',
    configGuide: '/configuration/dns-fake-ip-basics/',
    troubleGuide: '/troubleshooting/low-ping-no-web/',
    tip: '软路由适合家庭多设备统一透明代理，配置前请先备份原有网络与防火墙设置。',
  },
};

const current = computed(() => PATH_MAP[device.value]);
</script>

<template>
  <div class="path-tool ic-glass-card">
    <div class="pt-head">
      <h3 class="pt-title">订阅使用路径导航</h3>
      <p class="pt-sub">选择你当前使用的设备，自动匹配从客户端安装、导入订阅到排障的完整阅读路径。</p>
    </div>

    <div class="device-tabs" role="group" aria-label="选择操作系统">
      <button
        v-for="(val, key) in PATH_MAP"
        :key="key"
        type="button"
        class="dev-btn"
        :class="{ active: device === key }"
        @click="device = key as DeviceKey"
      >
        {{ val.label }}
      </button>
    </div>

    <div class="path-steps">
      <a href="/airport/" class="p-step">
        <span class="p-idx">01</span>
        <strong>选择订阅服务</strong>
        <span>按预算对比 30 家品牌与固定套餐</span>
      </a>
      <a :href="current.clientGuide" class="p-step">
        <span class="p-idx">02</span>
        <strong>安装客户端</strong>
        <span>{{ current.clientName }}</span>
      </a>
      <a :href="current.importGuide" class="p-step">
        <span class="p-idx">03</span>
        <strong>导入订阅链接</strong>
        <span>一键导入或 URL 粘贴校验</span>
      </a>
      <a :href="current.configGuide" class="p-step">
        <span class="p-idx">04</span>
        <strong>配置分流模式</strong>
        <span>规则分流、策略组与 TUN/DNS</span>
      </a>
      <a :href="current.troubleGuide" class="p-step">
        <span class="p-idx">05</span>
        <strong>排查连接问题</strong>
        <span>超时、403 与代理断网恢复</span>
      </a>
    </div>

    <p class="pt-tip">操作提示：{{ current.tip }}</p>
  </div>
</template>

<style scoped>
.path-tool {
  padding: 22px;
}

.pt-title {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--ic-ink);
}

.pt-sub {
  margin: 6px 0 16px;
  font-size: 13.5px;
  color: var(--ic-muted);
}

.device-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 18px;
}

.dev-btn {
  padding: 8px 14px;
  border-radius: 12px;
  border: 1px solid var(--ic-border);
  background: var(--ic-surface);
  color: var(--ic-ink);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.dev-btn.active,
.dev-btn:hover {
  background: var(--ic-primary);
  color: #ffffff;
  border-color: var(--ic-primary);
}

.path-steps {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
}

.p-step {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 14px;
  border-radius: 16px;
  background: var(--ic-surface);
  border: 1px solid var(--ic-border);
  text-decoration: none !important;
  transition: transform 0.16s ease, border-color 0.16s ease;
}

.p-step:hover {
  transform: translateY(-2px);
  border-color: var(--ic-primary);
}

.p-idx {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 800;
  color: var(--ic-primary);
}

.p-step strong {
  font-size: 14px;
  color: var(--ic-ink);
}

.p-step span:last-child {
  font-size: 12px;
  line-height: 1.45;
  color: var(--ic-muted);
}

.pt-tip {
  margin: 14px 0 0;
  font-size: 13px;
  color: var(--ic-muted);
}

@media (max-width: 960px) {
  .path-steps {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 520px) {
  .path-steps {
    grid-template-columns: 1fr;
  }
}
</style>

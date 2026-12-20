<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue';

const rootEl = ref<HTMLElement | null>(null);
const isVisible = ref(true);
let observer: IntersectionObserver | null = null;

onMounted(() => {
  if (typeof IntersectionObserver !== 'undefined' && rootEl.value) {
    observer = new IntersectionObserver(
      (entries) => {
        isVisible.value = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.1 },
    );
    observer.observe(rootEl.value);
  }
});

onBeforeUnmount(() => {
  observer?.disconnect();
});
</script>

<template>
  <div
    ref="rootEl"
    class="ice-stage"
    :class="{ 'is-paused': !isVisible }"
    aria-label="Clash 订阅配置文件与节点分流立体冰晶示意图"
  >
    <!-- 流动蓝色光学折射带 -->
    <div class="optical-ribbon" aria-hidden="true"></div>
    <div class="optical-glow" aria-hidden="true"></div>

    <!-- 第 1 层：底层冰晶玻璃文件夹 -->
    <div class="glass-layer layer-back" aria-hidden="true">
      <div class="folder-tab">profiles / mihomo</div>
      <div class="ghost-lines">
        <span></span><span></span><span></span>
      </div>
    </div>

    <!-- 第 2 层：中层 YAML 配置卡片 -->
    <div class="glass-layer layer-yaml">
      <div class="card-bar">
        <span class="file-chip">subscription.yaml</span>
        <span class="sync-badge">
          <span class="sync-dot"></span>
          规则已同步
        </span>
      </div>
      <div class="yaml-code" aria-hidden="true">
        <div class="yl"><span class="k">mixed-port:</span> <span class="v">7897</span></div>
        <div class="yl"><span class="k">mode:</span> <span class="v-mint">rule</span></div>
        <div class="yl"><span class="k">dns:</span> <span class="v">fake-ip</span></div>
        <div class="yl"><span class="k">tun:</span> <span class="v-sky">enable: true</span></div>
        <div class="yl"><span class="k">proxy-groups:</span> <span class="v">auto / select</span></div>
      </div>
    </div>

    <!-- 第 3 层：悬浮节点路由抽象卡片 -->
    <div class="glass-layer layer-nodes">
      <div class="nodes-head">
        <span class="nodes-title">节点策略组示意</span>
        <span class="nodes-tag">1x 标准倍率</span>
      </div>
      <div class="node-row">
        <span class="region-dot dot-sky"></span>
        <span class="node-name">香港 · IEPL 专线组</span>
        <span class="node-state">已就绪</span>
      </div>
      <div class="node-row">
        <span class="region-dot dot-blue"></span>
        <span class="node-name">日本 · 自动测速组</span>
        <span class="node-state">已就绪</span>
      </div>
      <div class="node-row">
        <span class="region-dot dot-mint"></span>
        <span class="node-name">新加坡 · AI 分流组</span>
        <span class="node-state">已就绪</span>
      </div>
    </div>

    <!-- 第 4 层：悬浮订阅更新状态胶囊 -->
    <div class="glass-pill pill-top">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2.2" aria-hidden="true">
        <path d="M21 12a9 9 0 1 1-2.64-6.36" />
        <polyline points="21 3 21 9 15 9" />
      </svg>
      <span>自动更新 · 24h</span>
    </div>

    <div class="glass-pill pill-bottom">
      <span class="status-pulse"></span>
      <span>Rule 分流 · 本地安全解析</span>
    </div>
  </div>
</template>

<style scoped>
.ice-stage {
  position: relative;
  width: 100%;
  min-height: 390px;
  display: flex;
  align-items: center;
  justify-content: center;
  perspective: 1100px;
  isolation: isolate;
  overflow: hidden;
}

.optical-ribbon {
  position: absolute;
  inset: 14% 4%;
  border-radius: 48px;
  background: linear-gradient(125deg, rgba(56, 189, 248, 0.28), rgba(37, 99, 235, 0.2), rgba(20, 184, 166, 0.24));
  filter: blur(34px);
  transform: rotate(-8deg);
  z-index: 0;
}

.optical-glow {
  position: absolute;
  width: 220px;
  height: 220px;
  top: 6%;
  right: 8%;
  border-radius: 999px;
  background: radial-gradient(circle, rgba(56, 189, 248, 0.34), transparent 72%);
  z-index: 0;
}

.glass-layer {
  position: absolute;
  border-radius: 26px;
  background: linear-gradient(155deg, rgba(255, 255, 255, 0.92), rgba(234, 243, 255, 0.76));
  backdrop-filter: blur(22px) saturate(175%);
  -webkit-backdrop-filter: blur(22px) saturate(175%);
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow: var(--ic-shadow-lg), inset 0 1px 0 rgba(255, 255, 255, 0.95);
}

.dark .glass-layer {
  background: linear-gradient(155deg, rgba(24, 38, 66, 0.86), rgba(14, 22, 40, 0.78));
  border-color: rgba(56, 189, 248, 0.34);
  box-shadow: var(--ic-shadow-lg), inset 0 1px 0 rgba(147, 197, 253, 0.22);
}

.layer-back {
  width: 280px;
  height: 210px;
  top: 34px;
  left: 24px;
  padding: 18px;
  background: var(--ic-glass-soft);
  transform: rotate(-7deg) translateZ(-30px);
  z-index: 1;
}

.folder-tab {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 999px;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 600;
  color: var(--ic-primary);
  background: rgba(255, 255, 255, 0.72);
}

.dark .folder-tab {
  background: rgba(15, 23, 42, 0.75);
  color: #38bdf8;
}

.ghost-lines {
  margin-top: 22px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ghost-lines span {
  height: 8px;
  border-radius: 99px;
  background: rgba(37, 99, 235, 0.12);
}

.ghost-lines span:nth-child(1) { width: 78%; }
.ghost-lines span:nth-child(2) { width: 56%; }
.ghost-lines span:nth-child(3) { width: 68%; }

.layer-yaml {
  width: 310px;
  top: 56px;
  right: 18px;
  padding: 20px 22px;
  z-index: 2;
  animation: floatY 7s ease-in-out infinite;
}

.card-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 14px;
}

.file-chip {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 700;
  color: var(--ic-ink);
  background: var(--ic-ice);
  padding: 4px 10px;
  border-radius: 10px;
}

.sync-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 700;
  color: #0f766e;
  background: rgba(20, 184, 166, 0.14);
  padding: 4px 10px;
  border-radius: 999px;
}

.dark .sync-badge {
  color: #5eead4;
}

.sync-dot {
  width: 7px;
  height: 7px;
  border-radius: 99px;
  background: #14b8a6;
}

.yaml-code {
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  line-height: 1.75;
  padding: 12px 14px;
  border-radius: 16px;
  background: rgba(234, 243, 255, 0.65);
  border: 1px solid var(--ic-border);
}

.dark .yaml-code {
  background: rgba(10, 16, 31, 0.72);
}

.yl .k { color: var(--ic-primary); font-weight: 600; }
.yl .v { color: var(--ic-ink); }
.yl .v-mint { color: #0f766e; font-weight: 700; }
.dark .yl .v-mint { color: #2dd4bf; }
.yl .v-sky { color: #0284c7; font-weight: 600; }
.dark .yl .v-sky { color: #38bdf8; }

.layer-nodes {
  width: 292px;
  bottom: 24px;
  left: 16px;
  padding: 16px 18px;
  z-index: 3;
  animation: floatY 8.5s ease-in-out infinite reverse;
}

.nodes-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.nodes-title {
  font-size: 12.5px;
  font-weight: 800;
  color: var(--ic-ink);
}

.nodes-tag {
  font-size: 11px;
  font-weight: 700;
  color: var(--ic-primary);
  background: var(--ic-ice);
  padding: 2px 9px;
  border-radius: 999px;
}

.node-row {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 7px 10px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.66);
  border: 1px solid var(--ic-border);
  margin-top: 7px;
  font-size: 12.5px;
}

.dark .node-row {
  background: rgba(15, 23, 42, 0.62);
}

.region-dot {
  width: 8px;
  height: 8px;
  border-radius: 99px;
  flex-shrink: 0;
}

.dot-sky { background: #38bdf8; }
.dot-blue { background: #2563eb; }
.dot-mint { background: #14b8a6; }

.node-name {
  flex: 1;
  font-weight: 600;
  color: var(--ic-ink);
}

.node-state {
  font-size: 11px;
  font-weight: 700;
  color: #0f766e;
}

.dark .node-state {
  color: #5eead4;
}

.glass-pill {
  position: absolute;
  z-index: 4;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 14px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  color: var(--ic-ink);
  background: var(--ic-glass);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow: var(--ic-shadow-md);
}

.dark .glass-pill {
  border-color: rgba(56, 189, 248, 0.3);
}

.pill-top {
  top: 12px;
  right: 8px;
}

.pill-bottom {
  bottom: 12px;
  right: 12px;
}

.status-pulse {
  width: 8px;
  height: 8px;
  border-radius: 99px;
  background: #2563eb;
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.18);
}

.is-paused .layer-yaml,
.is-paused .layer-nodes {
  animation-play-state: paused;
}

@keyframes floatY {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-7px); }
}

@media (max-width: 960px) {
  .ice-stage {
    min-height: 340px;
  }
  .layer-back {
    width: 220px;
    left: 6px;
  }
  .layer-yaml {
    width: 268px;
    right: 4px;
    top: 44px;
  }
  .layer-nodes {
    width: 256px;
    left: 4px;
    bottom: 16px;
  }
}

@media (max-width: 480px) {
  .ice-stage {
    min-height: 310px;
  }
  .layer-back {
    display: none;
  }
  .layer-yaml {
    width: 92%;
    right: 4%;
    top: 36px;
  }
  .layer-nodes {
    width: 90%;
    left: 5%;
    bottom: 10px;
  }
  .pill-top {
    top: 0;
    right: 6px;
  }
  .pill-bottom {
    display: none;
  }
}
</style>

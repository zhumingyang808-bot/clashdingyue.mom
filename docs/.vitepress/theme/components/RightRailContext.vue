<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue';
import { useRoute } from 'vitepress';

const route = useRoute();
const progress = ref(0);

function updateProgress() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const scrollTop = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.value = max > 0 ? Math.min(100, Math.max(0, Math.round((scrollTop / max) * 100))) : 0;
}

onMounted(() => {
  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateProgress);
});

// 场景化右侧推荐：排障文章优先推荐排障与客户端，价格/选购类优先推荐套餐与对比，不机械堆推广
const contextCard = computed(() => {
  const p = route.path;
  if (p.startsWith('/troubleshooting/')) {
    return {
      title: '排障关联工具与教程',
      links: [
        { text: '按症状快速故障排查中心', href: '/troubleshooting/' },
        { text: 'Clash节点全部超时全链路排障', href: '/troubleshooting/all-nodes-timeout/' },
        { text: '系统代理、TUN与全局模式区别', href: '/configuration/system-proxy-tun-global/' },
        { text: '客户端兼容性对照表', href: '/clients/' },
      ],
    };
  }
  if (p.startsWith('/clients/') || p.startsWith('/configuration/') || p.startsWith('/nodes/')) {
    return {
      title: '配置与客户端速查',
      links: [
        { text: '订阅使用路径导航工具', href: '/tools/' },
        { text: 'Clash Verge Rev Windows 指南', href: '/clients/clash-verge-rev-windows/' },
        { text: 'YAML 配置文件阅读与维护', href: '/configuration/yaml-config-guide/' },
        { text: 'DNS 与 Fake-IP 解析基础', href: '/configuration/dns-fake-ip-basics/' },
      ],
    };
  }
  return {
    title: '选购决策与核价参考',
    links: [
      { text: 'Clash 机场排行榜（30家）', href: '/airport/ranking/' },
      { text: '套餐价格大全与每GB核算', href: '/plans/' },
      { text: '多品牌横向比较器', href: '/compare/' },
      { text: '编辑推荐 #1 快狸完整档案', href: '/brands/kuaili/' },
    ],
  };
});
</script>

<template>
  <aside class="right-context" aria-label="阅读进度与关联内容" data-pagefind-ignore>
    <div class="progress-box">
      <div class="progress-head">
        <span>阅读进度</span>
        <span class="progress-num">{{ progress }}%</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" :style="{ width: `${progress}%` }"></div>
      </div>
    </div>

    <div class="context-box">
      <p class="context-title">{{ contextCard.title }}</p>
      <ul class="context-list">
        <li v-for="item in contextCard.links" :key="item.href">
          <a :href="item.href">{{ item.text }}</a>
        </li>
      </ul>
    </div>
  </aside>
</template>

<style scoped>
.right-context {
  margin: 0 0 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.progress-box,
.context-box {
  padding: 14px;
  border-radius: 16px;
  background: var(--ic-glass);
  border: 1px solid var(--ic-border);
}

.progress-head {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 700;
  color: var(--ic-muted);
  margin-bottom: 8px;
}

.progress-num {
  color: var(--ic-primary);
  font-variant-numeric: tabular-nums;
}

.progress-track {
  height: 6px;
  border-radius: 99px;
  background: var(--ic-ice);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 99px;
  background: linear-gradient(90deg, #38bdf8, #2563eb);
  transition: width 0.12s linear;
}

.context-title {
  margin: 0 0 10px;
  font-size: 12.5px;
  font-weight: 800;
  color: var(--ic-ink);
}

.context-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.context-list a {
  display: block;
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--ic-muted);
  text-decoration: none;
}

.context-list a:hover {
  color: var(--ic-primary);
}
</style>

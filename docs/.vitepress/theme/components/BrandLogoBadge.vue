<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    brandId: string;
    name: string;
    accentColor?: string;
    size?: number;
  }>(),
  {
    accentColor: '#2563EB',
    size: 44,
  },
);

const isKuaili = computed(() => props.brandId === 'kuaili');
const initial = computed(() => props.name.slice(0, 1));
</script>

<template>
  <span
    class="brand-emblem"
    :style="{
      width: `${size}px`,
      height: `${size}px`,
      '--emblem-accent': accentColor,
    }"
    :title="`${name} 编辑识别徽标`"
    aria-hidden="true"
  >
    <!-- 快狸专属原创圆润琥珀金狐狸识别图形（编辑自制图形，不冒充官方Logo） -->
    <svg
      v-if="isKuaili"
      :width="size"
      :height="size"
      viewBox="0 0 64 64"
      fill="none"
    >
      <defs>
        <linearGradient id="kuaili-amber-bg" x1="8" y1="6" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FEF3C7" />
          <stop offset="55%" stop-color="#F59E0B" />
          <stop offset="100%" stop-color="#B45309" />
        </linearGradient>
        <linearGradient id="kuaili-fox-face" x1="18" y1="16" x2="46" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFBEB" />
          <stop offset="100%" stop-color="#FDE68A" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#kuaili-amber-bg)" />
      <rect x="3" y="3" width="58" height="58" rx="17" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="1.5" />
      <!-- 圆润狐耳 -->
      <path d="M18 28L16 14.5C15.8 12.8 17.6 11.7 19.1 12.6L29 19" fill="#92400E" />
      <path d="M46 28L48 14.5C48.2 12.8 46.4 11.7 44.9 12.6L35 19" fill="#92400E" />
      <path d="M19.5 25.5L18.4 16.5L26 21" fill="#FDE68A" />
      <path d="M44.5 25.5L45.6 16.5L38 21" fill="#FDE68A" />
      <!-- 圆润狐脸 -->
      <path d="M15 31C15 22.5 22.2 17.5 32 17.5C41.8 17.5 49 22.5 49 31C49 41.2 40.2 49.5 32 51C23.8 49.5 15 41.2 15 31Z" fill="url(#kuaili-fox-face)" />
      <!-- 额头琥珀纹 -->
      <path d="M26 19.5C28.2 21.8 30.2 23 32 23C33.8 23 35.8 21.8 38 19.5C36.2 18.2 34.2 17.6 32 17.6C29.8 17.6 27.8 18.2 26 19.5Z" fill="#D97706" />
      <!-- 双眼与鼻尖 -->
      <circle cx="25.2" cy="32.5" r="2.4" fill="#101C34" />
      <circle cx="38.8" cy="32.5" r="2.4" fill="#101C34" />
      <circle cx="25.9" cy="31.7" r="0.8" fill="#FFFFFF" />
      <circle cx="39.5" cy="31.7" r="0.8" fill="#FFFFFF" />
      <ellipse cx="32" cy="40.5" rx="3.4" ry="2.4" fill="#101C34" />
      <path d="M29 44.5C30.4 45.8 33.6 45.8 35 44.5" stroke="#92400E" stroke-width="1.8" stroke-linecap="round" />
    </svg>

    <!-- 其余品牌采用冰晶几何编辑识别卡 -->
    <span v-else class="geo-badge">
      <span class="geo-initial">{{ initial }}</span>
    </span>
  </span>
</template>

<style scoped>
.brand-emblem {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 14px;
  overflow: hidden;
}

.geo-badge {
  width: 100%;
  height: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  background: linear-gradient(145deg, color-mix(in srgb, var(--emblem-accent) 18%, #ffffff), color-mix(in srgb, var(--emblem-accent) 32%, #eaf3ff));
  border: 1px solid color-mix(in srgb, var(--emblem-accent) 28%, transparent);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.dark .geo-badge {
  background: linear-gradient(145deg, color-mix(in srgb, var(--emblem-accent) 28%, #0f172a), color-mix(in srgb, var(--emblem-accent) 44%, #1e293b));
  border-color: color-mix(in srgb, var(--emblem-accent) 45%, transparent);
}

.geo-initial {
  font-weight: 800;
  font-size: 18px;
  color: var(--emblem-accent);
  letter-spacing: -0.02em;
}

.dark .geo-initial {
  color: #eef4ff;
}
</style>

<script setup lang="ts">
import { computed } from 'vue';
import { AFFILIATE_LINKS } from '@data/affiliate';

const props = withDefaults(
  defineProps<{
    brandId: string;
    variant?: 'primary' | 'secondary' | 'text' | 'compact';
    ariaLabel?: string;
  }>(),
  {
    variant: 'primary',
    ariaLabel: '',
  },
);

const entry = computed(() => AFFILIATE_LINKS[props.brandId]);
const computedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel;
  return entry.value ? `前往${entry.value.brandName}官网（新标签页打开）` : '前往品牌官网';
});
</script>

<template>
  <a
    v-if="entry"
    :href="entry.url"
    target="_blank"
    rel="sponsored nofollow noopener noreferrer"
    :data-affiliate-brand="entry.brandId"
    :aria-label="computedAria"
    :class="[
      'ic-aff-link',
      variant === 'primary' && 'ic-btn-primary',
      variant === 'secondary' && 'ic-btn-secondary',
      variant === 'compact' && 'ic-aff-compact',
      variant === 'text' && 'ic-aff-text',
    ]"
  >
    <slot>前往{{ entry.brandName }}官网</slot>
    <svg
      class="ic-aff-icon"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M7 17 17 7" />
      <path d="M7 7h10v10" />
    </svg>
  </a>
</template>

<style scoped>
.ic-aff-icon {
  flex-shrink: 0;
  opacity: 0.9;
}

.ic-aff-compact {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 36px;
  padding: 6px 13px;
  border-radius: 12px;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #ffffff !important;
  font-size: 13px;
  font-weight: 700;
  text-decoration: none !important;
  white-space: nowrap;
  transition: transform 0.16s ease, filter 0.16s ease;
}

.ic-aff-compact:hover {
  transform: translateY(-1px);
  filter: brightness(1.06);
}

.ic-aff-text {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--ic-primary);
  font-weight: 700;
  text-decoration: none;
}

.ic-aff-text:hover {
  text-decoration: underline;
}
</style>

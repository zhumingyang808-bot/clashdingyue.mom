<script setup lang="ts">
import { ref } from 'vue';
import { COUPON_BRANDS } from '@data/plans';
import BrandLogoBadge from './BrandLogoBadge.vue';
import AffiliateLink from './AffiliateLink.vue';

const copiedId = ref('');

async function copy(id: string, code: string) {
  if (typeof navigator === 'undefined') return;
  try {
    await navigator.clipboard.writeText(code);
    copiedId.value = id;
    setTimeout(() => {
      if (copiedId.value === id) copiedId.value = '';
    }, 2000);
  } catch {
    copiedId.value = '';
  }
}
</script>

<template>
  <div class="coupon-grid">
    <article v-for="b in COUPON_BRANDS" :key="b.id" class="cp-card ic-glass-card">
      <div class="cp-head">
        <BrandLogoBadge :brand-id="b.id" :name="b.name" :accent-color="b.accentColor" :size="40" />
        <div>
          <a :href="`/brands/${b.slug}/`" class="cp-name">#{{ b.rank }} {{ b.name }}</a>
          <div class="cp-plan">{{ b.plans[0].name }}</div>
        </div>
      </div>

      <div class="cp-code-bar">
        <code class="cp-code">{{ b.couponCode }}</code>
        <button type="button" class="cp-copy" @click="copy(b.id, b.couponCode!)">
          {{ copiedId === b.id ? '已复制' : '复制优惠码' }}
        </button>
      </div>

      <p class="cp-note">{{ b.couponNote }}</p>

      <div class="cp-foot">
        <AffiliateLink :brand-id="b.id" variant="compact">前往官网结算</AffiliateLink>
        <a :href="`/brands/${b.slug}/`" class="cp-detail">查看品牌档案</a>
      </div>
    </article>
  </div>
</template>

<style scoped>
.coupon-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.cp-card {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cp-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.cp-name {
  font-size: 16px;
  font-weight: 800;
  color: var(--ic-ink) !important;
  text-decoration: none !important;
}

.cp-plan {
  font-size: 12px;
  color: var(--ic-muted);
}

.cp-code-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 14px;
  background: var(--ic-ice);
  border: 1px dashed var(--ic-primary);
}

.cp-code {
  font-family: var(--vp-font-family-mono);
  font-size: 16px;
  font-weight: 800;
  color: var(--ic-primary);
}

.cp-copy {
  padding: 5px 12px;
  border-radius: 10px;
  background: var(--ic-surface);
  color: var(--ic-ink);
  font-size: 12px;
  font-weight: 700;
  border: 1px solid var(--ic-border);
  cursor: pointer;
}

.cp-note {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--ic-muted);
  flex: 1;
}

.cp-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.cp-detail {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ic-muted) !important;
  text-decoration: none !important;
}

@media (max-width: 960px) {
  .coupon-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .coupon-grid {
    grid-template-columns: 1fr;
  }
}
</style>

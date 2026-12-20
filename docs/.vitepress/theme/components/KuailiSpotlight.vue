<script setup lang="ts">
import { ref } from 'vue';
import { BRAND_BY_ID } from '@data/brands';
import BrandLogoBadge from './BrandLogoBadge.vue';
import AffiliateLink from './AffiliateLink.vue';

const kuaili = BRAND_BY_ID.kuaili;
const copied = ref(false);

async function copyCoupon() {
  if (!kuaili.couponCode || typeof navigator === 'undefined') return;
  try {
    await navigator.clipboard.writeText(kuaili.couponCode);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2200);
  } catch {
    copied.value = false;
  }
}
</script>

<template>
  <section class="kuaili-card ic-glass-panel" aria-label="编辑推荐第一名：快狸精选">
    <div class="kuaili-head">
      <div class="kuaili-identity">
        <BrandLogoBadge brand-id="kuaili" name="快狸" accent-color="#D97706" :size="58" />
        <div>
          <div class="kuaili-badges">
            <span class="badge-gold">编辑推荐 #1</span>
            <span class="badge-ice">2023 开业 · IEPL / IPLC 专线</span>
            <span class="badge-mint">全节点 1 倍倍率 · 不限设备</span>
          </div>
          <h2 class="kuaili-title">快狸（狸系）· 全场景多周期 Clash 订阅首选</h2>
          <p class="kuaili-desc">{{ kuaili.summary }}</p>
        </div>
      </div>

      <div class="kuaili-cta-col">
        <div class="coupon-box">
          <span class="coupon-label">专属 8 折优惠码</span>
          <div class="coupon-row">
            <code class="coupon-code">{{ kuaili.couponCode }}</code>
            <button type="button" class="copy-btn" @click="copyCoupon">
              {{ copied ? '已复制' : '复制' }}
            </button>
          </div>
        </div>
        <div class="cta-actions">
          <AffiliateLink brand-id="kuaili" variant="primary">前往快狸官网</AffiliateLink>
          <a href="/brands/kuaili/" class="ic-btn-secondary">查看完整档案</a>
        </div>
      </div>
    </div>

    <!-- 固定套餐顺序：月付 → 年付 → 一次性 -->
    <div class="kuaili-plans">
      <article class="k-plan is-featured">
        <div class="kp-tag">月付 · 日常均衡</div>
        <h3 class="kp-name">小狸基础版</h3>
        <div class="kp-price-row">
          <span class="kp-price">¥17.60</span>
          <span class="kp-unit">/月（8折参考价）</span>
        </div>
        <div class="kp-orig">原价 ¥22/月 · 150GB/30天 · IEPL 专线</div>
      </article>

      <article class="k-plan">
        <div class="kp-tag">月付 · 进阶畅享</div>
        <h3 class="kp-name">灵狸标准版</h3>
        <div class="kp-price-row">
          <span class="kp-price">¥28</span>
          <span class="kp-unit">/月（8折参考价）</span>
        </div>
        <div class="kp-orig">原价 ¥35/月 · 300GB/30天 · 晚高峰不限速</div>
      </article>

      <article class="k-plan">
        <div class="kp-tag">年付 · 长期轻量</div>
        <h3 class="kp-name">森狸年付小套餐</h3>
        <div class="kp-price-row">
          <span class="kp-price">¥96</span>
          <span class="kp-unit">/年（折合月均 ¥8）</span>
        </div>
        <div class="kp-orig">原价 ¥120/年 · 每30天刷新 66GB</div>
      </article>

      <article class="k-plan">
        <div class="kp-tag">一次性 · 永久流量</div>
        <h3 class="kp-name">狸王 100G / 300G</h3>
        <div class="kp-price-row">
          <span class="kp-price">¥99</span>
          <span class="kp-unit">起 / 一次性</span>
        </div>
        <div class="kp-orig">100GB ¥99 · 300GB ¥296 · 全 IPLC 专线</div>
      </article>
    </div>

    <p class="kuaili-note">
      提示：优惠码 <code>kl888</code> 适用于符合活动条件的周期套餐，折后价为参考金额；狸王一次性流量包与美国静态家宽（标价 ¥700 / 500GB）的折扣适用及计费周期以结算页实际显示为准。
    </p>
  </section>
</template>

<style scoped>
.kuaili-card {
  padding: 28px;
  border: 1.5px solid rgba(217, 119, 6, 0.24);
  background: linear-gradient(135deg, rgba(255, 251, 235, 0.86), rgba(255, 255, 255, 0.9) 48%, rgba(234, 243, 255, 0.86));
}

.dark .kuaili-card {
  border-color: rgba(245, 158, 11, 0.34);
  background: linear-gradient(135deg, rgba(45, 32, 16, 0.72), rgba(17, 26, 46, 0.88) 55%, rgba(16, 30, 56, 0.85));
}

.kuaili-head {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 24px;
  align-items: start;
}

.kuaili-identity {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.kuaili-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}

.badge-gold,
.badge-ice,
.badge-mint {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
}

.badge-gold {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  color: #ffffff;
}

.badge-ice {
  background: var(--ic-ice);
  color: var(--ic-primary);
}

.badge-mint {
  background: rgba(20, 184, 166, 0.14);
  color: #0f766e;
}

.dark .badge-mint {
  color: #5eead4;
}

.kuaili-title {
  margin: 0 0 8px;
  font-size: 1.38rem;
  font-weight: 800;
  color: var(--ic-ink);
  border: none !important;
  padding: 0 !important;
}

.kuaili-desc {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.65;
  color: var(--ic-muted);
}

.kuaili-cta-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  width: 100%;
  max-width: 260px;
}

.coupon-box {
  padding: 10px 14px;
  border-radius: 16px;
  background: var(--ic-surface);
  border: 1px dashed rgba(217, 119, 6, 0.48);
}

.coupon-label {
  display: block;
  font-size: 11.5px;
  font-weight: 700;
  color: #b45309;
  margin-bottom: 4px;
}

.dark .coupon-label {
  color: #fbbf24;
}

.coupon-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.coupon-code {
  font-family: var(--vp-font-family-mono);
  font-size: 16px;
  font-weight: 800;
  color: var(--ic-ink);
}

.copy-btn {
  padding: 4px 12px;
  border-radius: 10px;
  background: var(--ic-ice);
  color: var(--ic-primary);
  font-size: 12px;
  font-weight: 700;
  border: 1px solid var(--ic-border);
  cursor: pointer;
}

.cta-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.kuaili-plans {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-top: 22px;
}

.k-plan {
  padding: 16px;
  border-radius: 18px;
  background: var(--ic-surface);
  border: 1px solid var(--ic-border);
}

.k-plan.is-featured {
  border-color: rgba(37, 99, 235, 0.38);
  box-shadow: 0 8px 24px rgba(37, 99, 235, 0.08);
}

.kp-tag {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--ic-primary);
  margin-bottom: 6px;
}

.kp-name {
  margin: 0 0 8px;
  font-size: 15px;
  font-weight: 800;
  color: var(--ic-ink);
}

.kp-price-row {
  display: flex;
  align-items: baseline;
  gap: 4px;
  flex-wrap: wrap;
}

.kp-price {
  font-size: 24px;
  font-weight: 850;
  color: var(--ic-ink);
  font-variant-numeric: tabular-nums;
}

.kp-unit {
  font-size: 12px;
  color: var(--ic-muted);
}

.kp-orig {
  margin-top: 6px;
  font-size: 12px;
  color: var(--ic-muted);
  line-height: 1.5;
}

.kuaili-note {
  margin: 16px 0 0;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--ic-muted);
}

@media (max-width: 1024px) {
  .kuaili-head {
    grid-template-columns: 1fr;
  }
  .kuaili-plans {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 540px) {
  .kuaili-card {
    padding: 18px;
  }
  .kuaili-identity {
    flex-direction: column;
  }
  .kuaili-plans {
    grid-template-columns: 1fr;
  }
}
</style>

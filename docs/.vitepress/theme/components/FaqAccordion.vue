<script setup lang="ts">
import { computed, ref } from 'vue';
import { FAQ_ITEMS } from '@data/faq';

const props = withDefaults(
  defineProps<{
    onlyFeatured?: boolean;
    showSearch?: boolean;
  }>(),
  {
    onlyFeatured: false,
    showSearch: true,
  },
);

const categories = ['全部', '订阅基础', '选购与价格', '优惠与结算', '客户端使用', '配置与节点', '故障排查', '场景与安全'];
const activeCat = ref('全部');
const query = ref('');

const visibleItems = computed(() => {
  const q = query.value.trim().toLowerCase();
  return FAQ_ITEMS.filter((item) => {
    if (props.onlyFeatured && !item.featuredOnHome) return false;
    if (!props.onlyFeatured && activeCat.value !== '全部' && item.category !== activeCat.value) return false;
    if (q) {
      return `${item.question} ${item.answer} ${item.category}`.toLowerCase().includes(q);
    }
    return true;
  });
});
</script>

<template>
  <div class="faq-wrap">
    <div v-if="!onlyFeatured && showSearch" class="faq-controls">
      <div class="faq-cats" role="group" aria-label="按分类筛选常见问题">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          class="faq-cat"
          :class="{ active: activeCat === cat }"
          @click="activeCat = cat"
        >
          {{ cat }}
        </button>
      </div>
      <input
        v-model="query"
        type="search"
        class="faq-search"
        placeholder="搜索 100 个常见问题…"
        aria-label="搜索常见问题"
      />
    </div>

    <div class="faq-list">
      <details v-for="(item, idx) in visibleItems" :key="item.id" class="faq-item ic-glass-card" :open="idx < 3">
        <summary class="faq-q">
          <span class="faq-cat-pill">{{ item.category }}</span>
          <span class="faq-q-text">{{ item.question }}</span>
          <span class="faq-chevron" aria-hidden="true">+</span>
        </summary>
        <div class="faq-a">
          <p>{{ item.answer }}</p>
          <a :href="item.relatedHref" class="faq-more">查看完整专题教程 →</a>
        </div>
      </details>
    </div>
  </div>
</template>

<style scoped>
.faq-controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.faq-cats {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.faq-cat {
  padding: 6px 13px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 700;
  border: 1px solid var(--ic-border);
  background: var(--ic-surface);
  color: var(--ic-muted);
  cursor: pointer;
}

.faq-cat.active,
.faq-cat:hover {
  background: var(--ic-primary);
  color: #ffffff;
  border-color: var(--ic-primary);
}

.faq-search {
  min-width: 220px;
  height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid var(--ic-border-strong);
  background: var(--ic-surface);
  color: var(--ic-ink);
  font-size: 13.5px;
}

.faq-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.faq-item {
  padding: 0;
  overflow: hidden;
}

.faq-q {
  list-style: none;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 15px 18px;
  cursor: pointer;
  font-weight: 750;
  font-size: 15px;
  color: var(--ic-ink);
}

.faq-q::-webkit-details-marker {
  display: none;
}

.faq-cat-pill {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--ic-ice);
  color: var(--ic-primary);
  white-space: nowrap;
}

.faq-q-text {
  flex: 1;
}

.faq-chevron {
  font-size: 18px;
  color: var(--ic-primary);
  transition: transform 0.16s ease;
}

.faq-item[open] .faq-chevron {
  transform: rotate(45deg);
}

.faq-a {
  padding: 0 18px 16px;
  font-size: 14px;
  line-height: 1.7;
  color: var(--ic-muted);
  border-top: 1px solid var(--ic-border);
}

.faq-a p {
  margin: 12px 0 8px;
}

.faq-more {
  font-size: 13px;
  font-weight: 700;
  color: var(--ic-primary) !important;
  text-decoration: none !important;
}

@media (max-width: 540px) {
  .faq-search {
    width: 100%;
  }
}
</style>

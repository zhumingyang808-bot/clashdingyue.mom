<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, nextTick, watch } from 'vue';
import { useRouter } from 'vitepress';
import { BRANDS } from '@data/brands';
import { ARTICLES } from '@data/articles';
import { CLIENTS } from '@data/clients';
import { FAQ_ITEMS } from '@data/faq';

interface SearchResultItem {
  title: string;
  url: string;
  excerpt: string;
  tag: string;
}

const props = withDefaults(
  defineProps<{
    mode?: 'nav' | 'hero';
    placeholder?: string;
  }>(),
  {
    mode: 'nav',
    placeholder: '搜索Clash订阅、机场、节点或故障问题……',
  },
);

const router = useRouter();
const isOpen = ref(false);
const query = ref('');
const results = ref<SearchResultItem[]>([]);
const totalHits = ref(0);
const activeIndex = ref(0);
const isLoading = ref(false);
const inputRef = ref<HTMLInputElement | null>(null);
const engineName = ref<'pagefind' | 'local'>('local');

let pagefindApi: any = null;
let pagefindTried = false;

const QUICK_TERMS = [
  'Clash订阅链接',
  '机场推荐',
  '订阅更新失败',
  '节点全部超时',
  'Clash Verge Rev',
  'TUN模式',
];

async function ensurePagefind() {
  if (pagefindTried) return pagefindApi;
  pagefindTried = true;
  if (typeof window === 'undefined') return null;
  try {
    const pfUrl = '/pagefind/pagefind.js';
    const mod = await import(/* @vite-ignore */ pfUrl);
    if (mod && typeof mod.search === 'function') {
      pagefindApi = mod;
      engineName.value = 'pagefind';
    }
  } catch {
    pagefindApi = null;
    engineName.value = 'local';
  }
  return pagefindApi;
}

function localFallbackSearch(q: string): SearchResultItem[] {
  const term = q.trim().toLowerCase();
  if (!term) return [];
  const hits: SearchResultItem[] = [];

  for (const b of BRANDS) {
    const hay = `${b.name} ${b.alias || ''} ${b.tagline} ${b.couponCode || ''} ${b.lineSummary}`.toLowerCase();
    if (hay.includes(term)) {
      hits.push({
        title: `${b.name}（编辑推荐 #${b.rank}）`,
        url: `/brands/${b.slug}/`,
        excerpt: b.tagline,
        tag: '品牌档案',
      });
    }
  }

  for (const c of CLIENTS) {
    const hay = `${c.name} ${c.core} ${c.platforms.join(' ')} ${c.summary}`.toLowerCase();
    if (hay.includes(term)) {
      hits.push({
        title: `${c.name}（${c.platforms.join(' / ')}）`,
        url: c.guideHref,
        excerpt: c.summary,
        tag: '客户端',
      });
    }
  }

  for (const a of ARTICLES) {
    const hay = `${a.title} ${a.description} ${a.keywords.join(' ')} ${a.groupLabel}`.toLowerCase();
    if (hay.includes(term)) {
      hits.push({
        title: a.title,
        url: a.url,
        excerpt: a.description,
        tag: a.groupLabel,
      });
    }
  }

  for (const f of FAQ_ITEMS) {
    const hay = `${f.question} ${f.answer} ${f.category}`.toLowerCase();
    if (hay.includes(term)) {
      hits.push({
        title: f.question,
        url: f.relatedHref,
        excerpt: f.answer.slice(0, 96) + (f.answer.length > 96 ? '…' : ''),
        tag: '常见问题',
      });
    }
  }

  const seen = new Set<string>();
  return hits.filter((h) => {
    const key = `${h.url}::${h.title}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 14);
}

async function runSearch(q: string) {
  const trimmed = q.trim();
  if (!trimmed) {
    results.value = [];
    totalHits.value = 0;
    activeIndex.value = 0;
    return;
  }
  isLoading.value = true;
  try {
    const pf = await ensurePagefind();
    if (pf) {
      const searchRes = await pf.search(trimmed);
      const rawTotal = searchRes.results.length;
      const top = searchRes.results.slice(0, 12);
      const loaded = await Promise.all(top.map((r: any) => r.data()));
      const pfHits: SearchResultItem[] = loaded.map((d: any) => ({
        title: (d.meta?.title || d.url).replace(/｜Clash订阅指南$/, ''),
        url: d.url,
        excerpt: String(d.excerpt || '').replace(/<[^>]+>/g, ''),
        tag: d.url.startsWith('/brands/')
          ? '品牌档案'
          : d.url.startsWith('/troubleshooting/')
            ? '故障排查'
            : d.url.startsWith('/clients/')
              ? '客户端'
              : '知识文档',
      }));
      if (pfHits.length > 0) {
        totalHits.value = rawTotal;
        results.value = pfHits;
      } else {
        const fb = localFallbackSearch(trimmed);
        totalHits.value = fb.length;
        results.value = fb;
      }
    } else {
      const fb = localFallbackSearch(trimmed);
      totalHits.value = fb.length;
      results.value = fb;
    }
    activeIndex.value = 0;
  } finally {
    isLoading.value = false;
  }
}

watch(query, (val) => {
  void runSearch(val);
});

function openModal(initialTerm = '') {
  isOpen.value = true;
  if (initialTerm) {
    query.value = initialTerm;
  }
  if (typeof document !== 'undefined') {
    document.body.style.overflow = 'hidden';
  }
  nextTick(() => {
    inputRef.value?.focus();
    void ensurePagefind();
  });
}

function closeModal() {
  isOpen.value = false;
  if (typeof document !== 'undefined') {
    document.body.style.overflow = '';
  }
}

function navigateTo(url: string) {
  closeModal();
  router.go(url);
}

function onKeyDown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (props.mode === 'nav') {
      if (isOpen.value) closeModal();
      else openModal();
    }
  } else if (isOpen.value) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (results.value.length > 0) {
        activeIndex.value = (activeIndex.value + 1) % results.value.length;
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.value.length > 0) {
        activeIndex.value = (activeIndex.value - 1 + results.value.length) % results.value.length;
      }
    } else if (e.key === 'Enter' && results.value[activeIndex.value]) {
      e.preventDefault();
      navigateTo(results.value[activeIndex.value].url);
    }
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown);
  if (typeof document !== 'undefined') {
    document.body.style.overflow = '';
  }
});

defineExpose({ openModal });
</script>

<template>
  <div class="pf-search-root">
    <!-- 顶部导航栏按钮 -->
    <button
      v-if="mode === 'nav'"
      type="button"
      class="pf-nav-trigger"
      aria-label="全站搜索（Ctrl K）"
      @click="openModal()"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <span class="pf-nav-label">全站搜索</span>
      <kbd class="pf-kbd">Ctrl K</kbd>
    </button>

    <!-- 首页大型玻璃搜索框 -->
    <div v-else class="pf-hero-wrap">
      <button
        type="button"
        class="pf-hero-box"
        aria-label="打开全站中文搜索"
        @click="openModal()"
      >
        <svg class="pf-hero-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <span class="pf-hero-placeholder">{{ placeholder }}</span>
        <kbd class="pf-kbd">Ctrl K</kbd>
      </button>

      <div class="pf-quick-row" aria-label="快捷搜索建议">
        <span class="pf-quick-label">热门搜索：</span>
        <button
          v-for="term in QUICK_TERMS"
          :key="term"
          type="button"
          class="pf-quick-chip"
          @click="openModal(term)"
        >
          {{ term }}
        </button>
      </div>
    </div>

    <!-- 搜索弹窗 -->
    <Teleport to="body">
      <div
        v-if="isOpen"
        class="pf-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label="全站中文搜索"
        @click.self="closeModal"
      >
        <div class="pf-modal">
          <div class="pf-modal-head">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              ref="inputRef"
              v-model="query"
              type="search"
              class="pf-input"
              :placeholder="placeholder"
              autocomplete="off"
              aria-label="输入关键词搜索"
            />
            <button
              v-if="query"
              type="button"
              class="pf-clear-btn"
              aria-label="清空搜索词"
              @click="query = ''"
            >
              清空
            </button>
            <button
              type="button"
              class="pf-close-btn"
              aria-label="关闭搜索窗口"
              @click="closeModal"
            >
              Esc
            </button>
          </div>

          <div class="pf-modal-body">
            <div v-if="!query.trim()" class="pf-empty-suggest">
              <p class="pf-suggest-title">试试直接检索高频主题</p>
              <div class="pf-suggest-grid">
                <button
                  v-for="term in ['快狸', '极连云', 'Clash订阅', '订阅更新失败', 'Clash Verge Rev', 'Shadowrocket', '节点超时', 'DNS', 'TUN', '机场优惠码']"
                  :key="term"
                  type="button"
                  class="pf-quick-chip"
                  @click="query = term"
                >
                  {{ term }}
                </button>
              </div>
            </div>

            <div v-else-if="isLoading" class="pf-status">正在检索全站中文索引…</div>

            <div v-else-if="results.length === 0" class="pf-status">
              <p>未找到与「{{ query }}」直接匹配的页面。</p>
              <p class="pf-sub">建议缩短关键词（如「快狸」「403」「TUN」「优惠码」），或前往 <a href="/faq/" @click.prevent="navigateTo('/faq/')">常见问题中心</a>。</p>
            </div>

            <div v-else class="pf-results-wrap">
              <div class="pf-hit-bar" data-pf-total-hits="true">
                共命中 <strong>{{ totalHits }}</strong> 篇文档，当前展示前 <strong>{{ results.length }}</strong> 条
              </div>
              <ul class="pf-result-list" role="listbox">
              <li
                v-for="(item, idx) in results"
                :key="`${item.url}-${idx}`"
                role="option"
                :aria-selected="idx === activeIndex"
              >
                <a
                  :href="item.url"
                  class="pf-result-item"
                  :class="{ active: idx === activeIndex }"
                  @mouseenter="activeIndex = idx"
                  @click.prevent="navigateTo(item.url)"
                >
                  <div class="pf-result-top">
                    <span class="pf-result-title">{{ item.title }}</span>
                    <span class="pf-result-tag">{{ item.tag }}</span>
                  </div>
                  <p class="pf-result-excerpt">{{ item.excerpt }}</p>
                </a>
              </li>
              </ul>
            </div>
          </div>

          <div class="pf-modal-foot">
            <span>↑↓ 选择 · Enter 打开 · Esc 关闭</span>
            <span>{{ engineName === 'pagefind' ? 'Pagefind 全文索引' : '本地即时索引' }}</span>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.pf-nav-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 12px;
  border-radius: 999px;
  background: var(--ic-surface);
  border: 1px solid var(--ic-border-strong);
  color: var(--ic-muted);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.18s ease, color 0.18s ease, background-color 0.18s ease;
}

.pf-nav-trigger:hover {
  border-color: var(--ic-primary);
  color: var(--ic-ink);
  background: var(--ic-ice);
}

.pf-kbd {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 6px;
  background: var(--ic-ice);
  color: var(--ic-muted);
  border: 1px solid var(--ic-border);
}

.pf-hero-wrap {
  width: 100%;
}

.pf-hero-box {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 56px;
  padding: 0 18px;
  border-radius: 999px;
  background: var(--ic-glass);
  backdrop-filter: blur(18px);
  border: 1.5px solid var(--ic-border-strong);
  box-shadow: var(--ic-shadow-md);
  color: var(--ic-muted);
  font-size: 15px;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.pf-hero-box:hover {
  border-color: var(--ic-primary);
  box-shadow: var(--ic-shadow-lg);
}

.pf-hero-icon {
  color: var(--ic-primary);
  flex-shrink: 0;
}

.pf-hero-placeholder {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pf-quick-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
}

.pf-quick-label {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ic-muted);
}

.pf-quick-chip {
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ic-ink);
  background: var(--ic-surface);
  border: 1px solid var(--ic-border);
  cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease;
}

.pf-quick-chip:hover {
  background: var(--ic-ice);
  border-color: var(--ic-primary);
  color: var(--ic-primary);
}

.pf-backdrop {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(10, 16, 31, 0.56);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 72px 16px 24px;
}

.pf-modal {
  width: 100%;
  max-width: 680px;
  max-height: 82vh;
  display: flex;
  flex-direction: column;
  border-radius: 24px;
  background: var(--ic-surface);
  border: 1px solid var(--ic-border-strong);
  box-shadow: 0 28px 80px rgba(10, 16, 31, 0.35);
  overflow: hidden;
}

.pf-modal-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--ic-border);
  color: var(--ic-primary);
}

.pf-input {
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  color: var(--ic-ink);
  font-size: 16px;
  outline: none;
}

.pf-clear-btn,
.pf-close-btn {
  padding: 5px 10px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 700;
  background: var(--ic-ice);
  color: var(--ic-muted);
  border: 1px solid var(--ic-border);
  cursor: pointer;
}

.pf-modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 14px 16px;
}

.pf-empty-suggest {
  padding: 10px 6px;
}

.pf-suggest-title {
  margin: 0 0 12px;
  font-size: 13px;
  font-weight: 700;
  color: var(--ic-muted);
}

.pf-suggest-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.pf-status {
  padding: 28px 16px;
  text-align: center;
  color: var(--ic-muted);
  font-size: 14px;
}

.pf-sub {
  margin-top: 8px;
  font-size: 13px;
}

.pf-hit-bar {
  font-size: 12px;
  color: var(--ic-muted);
  padding: 2px 6px 10px;
}

.pf-hit-bar strong {
  color: var(--ic-primary);
  font-variant-numeric: tabular-nums;
}

.pf-result-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.pf-result-item {
  display: block;
  padding: 12px 14px;
  border-radius: 14px;
  border: 1px solid transparent;
  text-decoration: none;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

.pf-result-item.active,
.pf-result-item:hover {
  background: var(--ic-ice);
  border-color: var(--ic-border-strong);
}

.pf-result-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.pf-result-title {
  font-size: 14.5px;
  font-weight: 700;
  color: var(--ic-ink);
}

.pf-result-tag {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--ic-surface);
  color: var(--ic-primary);
  border: 1px solid var(--ic-border);
  white-space: nowrap;
}

.pf-result-excerpt {
  margin: 5px 0 0;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--ic-muted);
}

.pf-modal-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 18px;
  font-size: 12px;
  color: var(--ic-muted);
  background: var(--ic-bg);
  border-top: 1px solid var(--ic-border);
}

@media (max-width: 768px) {
  .pf-nav-label,
  .pf-kbd {
    display: none;
  }
  .pf-backdrop {
    padding: 12px;
  }
  .pf-modal {
    max-height: 92vh;
    border-radius: 18px;
  }
}
</style>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { CLIENTS } from '@data/clients';

const platformFilter = ref<string>('全部');
const platforms = ['全部', 'Windows', 'macOS', 'Android', 'iOS', 'Linux', 'OpenWrt'];

const filteredClients = computed(() => {
  if (platformFilter.value === '全部') return CLIENTS;
  return CLIENTS.filter((c) => c.platforms.includes(platformFilter.value as any));
});
</script>

<template>
  <div class="client-matrix">
    <div class="cm-tabs" role="group" aria-label="按操作系统筛选客户端">
      <button
        v-for="pf in platforms"
        :key="pf"
        type="button"
        class="cm-tab"
        :class="{ active: platformFilter === pf }"
        @click="platformFilter = pf"
      >
        {{ pf }}
      </button>
    </div>

    <div class="cm-table-wrap">
      <table class="cm-table">
        <thead>
          <tr>
            <th>客户端 / 内核</th>
            <th>类型与支持平台</th>
            <th>底层核心</th>
            <th>支持的配置格式</th>
            <th>维护状态</th>
            <th>官方渠道与教程</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in filteredClients" :key="c.id">
            <td>
              <strong class="cm-name">{{ c.name }}</strong>
              <div class="cm-dev">{{ c.developer }}</div>
            </td>
            <td>
              <span class="cm-cat">{{ c.category }}</span>
              <div class="cm-plats">{{ c.platforms.join(' / ') }}</div>
            </td>
            <td>{{ c.core }}</td>
            <td>{{ c.configFormats.join(' · ') }}</td>
            <td>
              <span class="cm-status">{{ c.maintenanceStatus }}</span>
              <div class="cm-date">核查：{{ c.checkedDate }}</div>
            </td>
            <td>
              <div class="cm-links">
                <a :href="c.guideHref" class="cm-guide">阅读教程</a>
                <a :href="c.officialUrl" target="_blank" rel="noopener noreferrer" class="cm-official">
                  官方项目/商店 ↗
                </a>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.cm-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.cm-tab {
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  border: 1px solid var(--ic-border);
  background: var(--ic-surface);
  color: var(--ic-muted);
  cursor: pointer;
}

.cm-tab.active,
.cm-tab:hover {
  background: var(--ic-primary);
  color: #ffffff;
  border-color: var(--ic-primary);
}

.cm-table-wrap {
  width: 100%;
  overflow-x: auto;
  border-radius: 18px;
  border: 1px solid var(--ic-border);
  background: var(--ic-surface);
  box-shadow: var(--ic-shadow-sm);
}

.cm-table {
  width: 100%;
  min-width: 760px;
  border-collapse: collapse;
  display: table !important;
  margin: 0 !important;
  border: none !important;
}

.cm-table th,
.cm-table td {
  padding: 12px 14px;
  font-size: 13.5px;
  border-bottom: 1px solid var(--ic-border);
  vertical-align: top;
}

.cm-table th {
  background: var(--ic-ice);
  text-align: left;
  font-size: 12.5px;
}

.cm-name {
  color: var(--ic-ink);
}

.cm-dev,
.cm-date,
.cm-plats {
  font-size: 12px;
  color: var(--ic-muted);
  margin-top: 3px;
}

.cm-cat,
.cm-status {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  background: var(--ic-ice);
  color: var(--ic-primary);
}

.cm-links {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.cm-guide {
  font-weight: 700;
  color: var(--ic-primary) !important;
  text-decoration: none !important;
}

.cm-official {
  font-size: 12px;
  color: var(--ic-muted) !important;
  text-decoration: none !important;
}

.cm-official:hover {
  color: var(--ic-ink) !important;
}
</style>

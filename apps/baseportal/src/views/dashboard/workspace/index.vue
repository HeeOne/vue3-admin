<script lang="ts" setup>
import type { MenuApi } from '#/api';

import { onMounted, ref } from 'vue';

import { openWindow } from '@vben/utils';

import { getWorkspaceMenusApi } from '#/api';

const groupedMenus = ref<MenuApi.WorkspaceMenuItem[]>([]);
const loading = ref(false);

async function fetchMenus() {
  try {
    loading.value = true;
    const { rows: data } = await getWorkspaceMenusApi();

    const groupsMap: Record<string, MenuApi.WorkspaceMenuItem[]> = {};
    const groupsInfoMap: Record<string, MenuApi.WorkspaceMenuItem> = {};
    data.forEach((item) => {
      // 1. 识别组 (type 1)
      if (item.type === '1') {
        groupsInfoMap[item.menuid] = item;
      } else if (item.type === '2') {
        const parentId = item.parentid;
        groupsMap[parentId] = groupsMap[parentId] || [];
        groupsMap[parentId].push(item);
      }
    });

    // 3. 组合分组信息和子项，并进行排序
    const result = Object.values(groupsInfoMap)
      .map((group) => ({
        ...group,
        subMenus: (groupsMap[group.menuid] || []).toSorted(
          (a, b) => a.sort - b.sort,
        ),
      }))
      .toSorted((a, b) => a.sort - b.sort);

    groupedMenus.value = result;
  } catch (error) {
    console.error('Failed to fetch workspace menus:', error);
  } finally {
    loading.value = false;
  }
}

function navTo(url: string) {
  if (url?.startsWith('http')) {
    openWindow(url);
  } else if (url) {
    // 处理内部跳转逻辑（如果需要）
    console.warn('Internal navigation not implemented:', url);
  }
}

onMounted(() => {
  fetchMenus();
});
</script>

<template>
  <div class="p-5">
    <div v-loading="loading" class="mt-5 space-y-6">
      <div v-for="group in groupedMenus" :key="group.menuid" class="space-y-3">
        <!-- 分组标题 -->
        <div class="flex items-center space-x-2 px-1">
          <div class="h-4 w-1 rounded-full bg-primary"></div>
          <h2 class="text-lg font-bold text-foreground">{{ group.name }}</h2>
        </div>

        <!-- 子项网格 -->
        <div
          class="grid grid-cols-1 gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
        >
          <div
            v-for="item in group.subMenus"
            :key="item.menuid"
            class="group relative flex cursor-pointer items-center space-x-3 rounded-xl border border-border bg-card/50 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:bg-card hover:shadow-lg dark:hover:bg-zinc-900"
            @click="navTo(item.url)"
          >
            <!-- 图标容器 -->
            <div
              class="flex h-12 w-12 flex-shrink-0 items-center justify-center text-primary"
            >
              <!-- 如果有 icon 路径且为 http 链接则显示图片，否则显示首字母 -->
              <img
                v-if="item.icon && item.icon.startsWith('http')"
                :src="item.icon"
                class="h-10 w-10 object-contain"
                alt=""
              />
              <div
                v-else
                class="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-lg font-bold uppercase transition-colors group-hover:bg-primary/20"
              >
                {{ item.name?.charAt(0) || '?' }}
              </div>
            </div>

            <!-- 文字内容 -->
            <div class="min-w-0 flex-1">
              <p
                class="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary"
                :title="item.name"
              >
                {{ item.name }}
              </p>
            </div>

            <!-- 外部链接小图标 -->
            <div
              v-if="item.url && item.url.startsWith('http')"
              class="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100"
            >
              <span
                class="iconify text-muted-foreground"
                data-icon="ion:open-outline"
              ></span>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div
        v-if="!loading && groupedMenus.length === 0"
        class="flex h-64 flex-col items-center justify-center text-muted-foreground"
      >
        <span
          class="iconify mb-2 h-12 w-12"
          data-icon="ion:folder-open-outline"
        ></span>
        <p>暂无工作系统菜单</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bg-card {
  background-color: var(--card);
}

.text-foreground {
  color: var(--foreground);
}

.text-muted-foreground {
  color: var(--muted-foreground);
}

.border-border {
  border-color: #a8a8a8;
}
</style>

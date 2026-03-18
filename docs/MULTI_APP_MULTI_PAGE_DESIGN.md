# 多应用多页面架构设计方案

## 1. 架构概述

### 1.1 核心概念

```
应用（App）
  ├── 页面1（Page）
  │     └── 组件列表（ComponentData[]）
  ├── 页面2（Page）
  │     └── 组件列表（ComponentData[]）
  └── 页面N（Page）
        └── 组件列表（ComponentData[]）
```

### 1.2 用户流程

1. **应用列表页** → 创建/选择应用
2. **应用详情页** → 显示应用下的所有页面
3. **页面编辑器** → 拖拽组件设计页面（现有 Home.vue 改造）
4. **页面预览** → 查看最终效果

---

## 2. 数据模型设计

### 2.1 应用数据（App）

```typescript
// src/types/app.ts
export interface AppData {
  id: string // 应用唯一标识
  name: string // 应用名称
  description?: string // 应用描述
  icon?: string // 应用图标
  status: 'draft' | 'published' | 'archived' // 应用状态
  createTime: number // 创建时间
  updateTime: number // 更新时间
  pages: PageData[] // 页面列表
  config?: AppConfig // 应用级配置
}

export interface AppConfig {
  theme?: string // 主题
  defaultPageId?: string // 默认页面
  navigation?: NavigationConfig // 导航配置
}

export interface NavigationConfig {
  type: 'sidebar' | 'topbar' | 'none'
  items: NavItem[]
}

export interface NavItem {
  id: string
  label: string
  pageId: string
  icon?: string
}
```

### 2.2 页面数据（Page）

```typescript
// src/types/page.ts
export interface PageData {
  id: string // 页面唯一标识
  appId: string // 所属应用ID
  name: string // 页面名称
  route: string // 路由路径（如：/home, /about）
  description?: string // 页面描述
  status: 'draft' | 'published'
  createTime: number
  updateTime: number
  canvasData: CanvasData // 画布数据（原 componentData）
  canvasStyle: CanvasStyleData // 画布样式
}

export interface CanvasData {
  componentData: ComponentData[]
  curComponent: ComponentData | null
  curComponentIndex: number | null
}
```

### 2.3 存储结构

```typescript
// src/store/modules/app.ts
interface AppState {
  apps: AppData[] // 所有应用列表
  currentApp: AppData | null // 当前选中应用
  currentPage: PageData | null // 当前编辑页面
}
```

---

## 3. 状态管理设计

### 3.1 Store 模块划分

```
store/
├── index.ts                   # 根 store（现有）
├── modules/
│   ├── app.ts                 # 应用管理模块（新增）
│   ├── page.ts                # 页面管理模块（新增）
│   ├── editor.ts              # 编辑器状态模块（从 index.ts 拆分）
│   ├── animation.ts           # 动画模块（现有）
│   ├── compose.ts             # 组合模块（现有）
│   ├── ...                    # 其他现有模块
```

### 3.2 App Store 模块

```typescript
// src/store/modules/app.ts
import type { AppData, PageData } from '@/types'

export default {
  state: {
    apps: [] as AppData[],
    currentApp: null as AppData | null,
  },

  mutations: {
    // 应用管理
    setApps(state, apps: AppData[]) {
      state.apps = apps
    },

    addApp(state, app: AppData) {
      state.apps.push(app)
    },

    updateApp(state, app: AppData) {
      const index = state.apps.findIndex((a) => a.id === app.id)
      if (index > -1) {
        state.apps.splice(index, 1, app)
      }
    },

    deleteApp(state, appId: string) {
      const index = state.apps.findIndex((a) => a.id === appId)
      if (index > -1) {
        state.apps.splice(index, 1)
      }
    },

    setCurrentApp(state, app: AppData | null) {
      state.currentApp = app
    },

    // 页面管理（在应用内操作）
    addPage(state, { appId, page }: { appId: string; page: PageData }) {
      const app = state.apps.find((a) => a.id === appId)
      if (app) {
        app.pages.push(page)
        app.updateTime = Date.now()
      }
    },

    updatePage(state, { appId, page }: { appId: string; page: PageData }) {
      const app = state.apps.find((a) => a.id === appId)
      if (app) {
        const index = app.pages.findIndex((p) => p.id === page.id)
        if (index > -1) {
          app.pages.splice(index, 1, page)
          app.updateTime = Date.now()
        }
      }
    },

    deletePage(state, { appId, pageId }: { appId: string; pageId: string }) {
      const app = state.apps.find((a) => a.id === appId)
      if (app) {
        const index = app.pages.findIndex((p) => p.id === pageId)
        if (index > -1) {
          app.pages.splice(index, 1)
          app.updateTime = Date.now()
        }
      }
    },
  },

  actions: {
    // 从后端加载应用列表
    async loadApps({ commit }) {
      // API 调用
      const apps = await api.getApps()
      commit('setApps', apps)
    },

    // 创建应用
    async createApp({ commit }, appData: Partial<AppData>) {
      const app = await api.createApp(appData)
      commit('addApp', app)
      return app
    },

    // 保存应用（包含所有页面）
    async saveApp({ state, commit }) {
      if (state.currentApp) {
        await api.saveApp(state.currentApp)
        commit('updateApp', state.currentApp)
      }
    },
  },
}
```

### 3.3 Page Store 模块

```typescript
// src/store/modules/page.ts
export default {
  state: {
    currentPage: null as PageData | null,
    pageHistory: [] as PageData[], // 页面历史记录（用于撤销）
    historyIndex: -1,
  },

  mutations: {
    setCurrentPage(state, page: PageData | null) {
      state.currentPage = page
      // 重置历史记录
      if (page) {
        state.pageHistory = [JSON.parse(JSON.stringify(page))]
        state.historyIndex = 0
      }
    },

    // 保存页面状态到历史记录
    savePageState(state) {
      if (state.currentPage) {
        // 删除当前索引之后的历史记录
        state.pageHistory = state.pageHistory.slice(0, state.historyIndex + 1)
        // 添加新状态
        state.pageHistory.push(JSON.parse(JSON.stringify(state.currentPage)))
        state.historyIndex++
        // 限制历史记录数量
        if (state.pageHistory.length > 50) {
          state.pageHistory.shift()
          state.historyIndex--
        }
      }
    },

    // 撤销
    undoPageState(state) {
      if (state.historyIndex > 0) {
        state.historyIndex--
        state.currentPage = JSON.parse(JSON.stringify(state.pageHistory[state.historyIndex]))
      }
    },

    // 重做
    redoPageState(state) {
      if (state.historyIndex < state.pageHistory.length - 1) {
        state.historyIndex++
        state.currentPage = JSON.parse(JSON.stringify(state.pageHistory[state.historyIndex]))
      }
    },

    // 更新页面画布数据
    updatePageCanvas(state, canvasData: CanvasData) {
      if (state.currentPage) {
        state.currentPage.canvasData = canvasData
        state.currentPage.updateTime = Date.now()
      }
    },

    // 更新页面样式
    updatePageStyle(state, style: CanvasStyleData) {
      if (state.currentPage) {
        state.currentPage.canvasStyle = style
        state.currentPage.updateTime = Date.now()
      }
    },
  },
}
```

---

## 4. 路由设计

### 4.1 路由结构

```typescript
// src/router/index.ts
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard'),
    meta: { title: '工作台' },
  },
  {
    path: '/apps',
    name: 'AppList',
    component: () => import('@/views/AppList'),
    meta: { title: '应用列表' },
  },
  {
    path: '/app/:appId',
    name: 'AppDetail',
    component: () => import('@/views/AppDetail'),
    meta: { title: '应用详情' },
    children: [
      {
        path: 'pages',
        name: 'PageList',
        component: () => import('@/views/PageList'),
        meta: { title: '页面列表' },
      },
      {
        path: 'page/:pageId/edit',
        name: 'PageEditor',
        component: () => import('@/views/PageEditor'),
        meta: { title: '页面编辑' },
      },
      {
        path: 'page/:pageId/preview',
        name: 'PagePreview',
        component: () => import('@/views/PagePreview'),
        meta: { title: '页面预览' },
      },
      {
        path: 'settings',
        name: 'AppSettings',
        component: () => import('@/views/AppSettings'),
        meta: { title: '应用设置' },
      },
    ],
  },
  {
    path: '/preview/:appId/:pageId',
    name: 'Preview',
    component: () => import('@/views/Preview'),
    meta: { title: '预览' },
  },
]
```

### 4.2 路由说明

| 路由                               | 功能       | 说明                         |
| ---------------------------------- | ---------- | ---------------------------- |
| `/`                                | 工作台     | 显示最近编辑的应用和页面     |
| `/apps`                            | 应用列表   | 所有应用的列表，可创建新应用 |
| `/app/:appId`                      | 应用详情   | 应用概览，包含页面列表入口   |
| `/app/:appId/pages`                | 页面列表   | 管理应用下的所有页面         |
| `/app/:appId/page/:pageId/edit`    | 页面编辑器 | 拖拽设计页面（原 Home.vue）  |
| `/app/:appId/page/:pageId/preview` | 页面预览   | 预览单个页面效果             |
| `/preview/:appId/:pageId`          | 独立预览   | 独立的预览页面，无编辑器UI   |

---

## 5. 页面结构设计

### 5.1 应用列表页（AppList.vue）

```vue
<template>
  <div class="app-list">
    <header>
      <h1>我的应用</h1>
      <n-button type="primary" @click="createApp">创建应用</n-button>
    </header>

    <div class="app-grid">
      <AppCard
        v-for="app in apps"
        :key="app.id"
        :app="app"
        @click="goToApp(app)"
        @delete="deleteApp(app)"
        @edit="editApp(app)"
      />

      <!-- 创建应用卡片 -->
      <CreateAppCard @click="createApp" />
    </div>
  </div>
</template>
```

### 5.2 页面列表页（PageList.vue）

```vue
<template>
  <div class="page-list">
    <header>
      <h2>{{ currentApp?.name }} - 页面管理</h2>
      <n-space>
        <n-button @click="goBack">返回应用</n-button>
        <n-button type="primary" @click="createPage">创建页面</n-button>
      </n-space>
    </header>

    <n-data-table :columns="columns" :data="pages" :row-key="(row) => row.id">
      <template #action="{ row }">
        <n-space>
          <n-button size="small" @click="editPage(row)">编辑</n-button>
          <n-button size="small" @click="previewPage(row)">预览</n-button>
          <n-button size="small" type="error" @click="deletePage(row)">删除</n-button>
        </n-space>
      </template>
    </n-data-table>
  </div>
</template>
```

### 5.3 页面编辑器（PageEditor.vue）

改造现有的 Home.vue：

```vue
<template>
  <div class="page-editor">
    <!-- 顶部工具栏 -->
    <Toolbar :page="currentPage" @save="savePage" @preview="previewPage" @back="goBack" />

    <div class="editor-container">
      <!-- 左侧组件库 -->
      <ComponentList />

      <!-- 中间画布 -->
      <Editor
        :component-data="currentPage?.canvasData.componentData"
        :canvas-style="currentPage?.canvasStyle"
        @update="updateCanvas"
      />

      <!-- 右侧属性面板 -->
      <AttrList />
    </div>

    <!-- 底部页面切换器（多页面快速切换） -->
    <PageSwitcher :pages="currentApp?.pages" :current-page="currentPage" @switch="switchPage" />
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'

const route = useRoute()
const router = useRouter()
const store = useStore()

const appId = computed(() => route.params.appId)
const pageId = computed(() => route.params.pageId)

const currentApp = computed(() => store.state.app.currentApp)
const currentPage = computed(() => store.state.page.currentPage)

onMounted(() => {
  // 加载应用和页面数据
  store.dispatch('loadApp', appId.value)
  store.dispatch('loadPage', { appId: appId.value, pageId: pageId.value })
})

const updateCanvas = (data) => {
  store.commit('page/updatePageCanvas', data)
}

const savePage = async () => {
  await store.dispatch('savePage', {
    appId: appId.value,
    page: currentPage.value,
  })
  message.success('保存成功')
}

const switchPage = (page) => {
  router.push(`/app/${appId.value}/page/${page.id}/edit`)
}
</script>
```

---

## 6. 存储方案

### 6.1 本地存储（LocalStorage）

适用于小型应用或演示：

```typescript
// src/utils/storage.ts
const STORAGE_KEY = 'visual_drag_apps'

export const storage = {
  // 保存所有应用
  saveApps(apps: AppData[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(apps))
  },

  // 加载所有应用
  loadApps(): AppData[] {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  },

  // 保存单个应用
  saveApp(app: AppData) {
    const apps = this.loadApps()
    const index = apps.findIndex((a) => a.id === app.id)
    if (index > -1) {
      apps[index] = app
    } else {
      apps.push(app)
    }
    this.saveApps(apps)
  },

  // 导出应用为 JSON 文件
  exportApp(appId: string) {
    const apps = this.loadApps()
    const app = apps.find((a) => a.id === appId)
    if (app) {
      const blob = new Blob([JSON.stringify(app, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${app.name}.json`
      a.click()
    }
  },

  // 从 JSON 文件导入应用
  importApp(file: File): Promise<AppData> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const app = JSON.parse(e.target?.result as string)
          // 验证数据结构
          if (this.validateApp(app)) {
            this.saveApp(app)
            resolve(app)
          } else {
            reject(new Error('无效的应用数据格式'))
          }
        } catch (err) {
          reject(err)
        }
      }
      reader.readAsText(file)
    })
  },
}
```

### 6.2 后端 API 接口

适用于生产环境：

```typescript
// src/api/app.ts
import request from '@/utils/request'

export const appApi = {
  // 获取应用列表
  getApps() {
    return request.get('/api/apps')
  },

  // 获取单个应用详情
  getApp(appId: string) {
    return request.get(`/api/apps/${appId}`)
  },

  // 创建应用
  createApp(data: Partial<AppData>) {
    return request.post('/api/apps', data)
  },

  // 更新应用
  updateApp(appId: string, data: Partial<AppData>) {
    return request.put(`/api/apps/${appId}`, data)
  },

  // 删除应用
  deleteApp(appId: string) {
    return request.delete(`/api/apps/${appId}`)
  },

  // 获取页面详情
  getPage(appId: string, pageId: string) {
    return request.get(`/api/apps/${appId}/pages/${pageId}`)
  },

  // 创建页面
  createPage(appId: string, data: Partial<PageData>) {
    return request.post(`/api/apps/${appId}/pages`, data)
  },

  // 更新页面
  updatePage(appId: string, pageId: string, data: Partial<PageData>) {
    return request.put(`/api/apps/${appId}/pages/${pageId}`, data)
  },

  // 删除页面
  deletePage(appId: string, pageId: string) {
    return request.delete(`/api/apps/${appId}/pages/${pageId}`)
  },

  // 发布应用
  publishApp(appId: string) {
    return request.post(`/api/apps/${appId}/publish`)
  },
}
```

---

## 7. 组件复用方案

### 7.1 跨页面复制组件

```typescript
// src/store/modules/copy.ts 扩展示例
export default {
  state: {
    ...existingState,
    clipboard: null as ComponentData | ComponentData[] | null,
    clipboardSource: null as { appId: string; pageId: string } | null,
  },

  mutations: {
    // 复制组件（记录来源）
    copyComponent(
      state,
      {
        component,
        source,
      }: {
        component: ComponentData | ComponentData[]
        source: { appId: string; pageId: string }
      },
    ) {
      state.clipboard = JSON.parse(JSON.stringify(component))
      state.clipboardSource = source
    },

    // 粘贴组件
    pasteComponent(state, targetPageId: string) {
      if (state.clipboard) {
        // 生成新的 ID
        const newComponents = Array.isArray(state.clipboard)
          ? state.clipboard.map((c) => ({ ...c, id: generateId() }))
          : [{ ...state.clipboard, id: generateId() }]

        return newComponents
      }
      return null
    },
  },
}
```

### 7.2 模板库

```typescript
// src/types/template.ts
export interface PageTemplate {
  id: string
  name: string
  description?: string
  thumbnail?: string
  category: string
  canvasData: CanvasData
  canvasStyle: CanvasStyleData
}

// 使用模板创建页面
export const createPageFromTemplate = (template: PageTemplate, appId: string): PageData => {
  return {
    id: generateId(),
    appId,
    name: `${template.name} - 副本`,
    route: `/page-${Date.now()}`,
    status: 'draft',
    createTime: Date.now(),
    updateTime: Date.now(),
    canvasData: JSON.parse(JSON.stringify(template.canvasData)),
    canvasStyle: JSON.parse(JSON.stringify(template.canvasStyle)),
  }
}
```

---

## 8. 关键功能实现

### 8.1 页面切换时保存状态

```vue
<!-- PageEditor.vue -->
<script setup>
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'

// 路由离开前保存
onBeforeRouteLeave(async (to, from, next) => {
  const hasUnsavedChanges = store.getters['page/hasUnsavedChanges']

  if (hasUnsavedChanges) {
    const confirmed = await confirm('有未保存的更改，是否保存？')
    if (confirmed) {
      await store.dispatch('savePage')
    }
  }
  next()
})

// 路由更新时切换页面（不离开编辑器）
onBeforeRouteUpdate(async (to, from) => {
  // 保存当前页面
  await store.dispatch('savePage')

  // 加载新页面
  const newPageId = to.params.pageId
  await store.dispatch('loadPage', {
    appId: to.params.appId,
    pageId: newPageId,
  })
})
</script>
```

### 8.2 多页面间共享组件

```typescript
// 创建共享组件库（应用级别）
export interface SharedComponent {
  id: string
  appId: string
  name: string
  description?: string
  thumbnail?: string
  canvasData: CanvasData
}

// Store mutations
addSharedComponent(state, component: SharedComponent) {
  const app = state.apps.find(a => a.id === component.appId)
  if (app) {
    if (!app.sharedComponents) {
      app.sharedComponents = []
    }
    app.sharedComponents.push(component)
  }
}
```

---

## 9. 目录结构规划

```
src/
├── api/                       # API 接口
│   ├── app.ts
│   ├── page.ts
│   └── request.ts
├── components/                # 组件
│   ├── App/                   # 应用相关组件
│   │   ├── AppCard.vue
│   │   ├── AppForm.vue
│   │   └── AppList.vue
│   ├── Page/                  # 页面相关组件
│   │   ├── PageCard.vue
│   │   ├── PageForm.vue
│   │   ├── PageList.vue
│   │   └── PageSwitcher.vue
│   └── ...
├── router/
│   └── index.ts               # 更新路由配置
├── store/
│   ├── index.ts
│   └── modules/
│       ├── app.ts             # 应用管理模块
│       ├── page.ts            # 页面管理模块
│       └── ...
├── types/
│   ├── app.ts                 # 应用类型定义
│   ├── page.ts                # 页面类型定义
│   └── component.ts           # 组件类型定义（现有）
├── utils/
│   └── storage.ts             # 本地存储工具
└── views/                     # 页面
    ├── Dashboard.vue          # 工作台
    ├── AppList.vue            # 应用列表
    ├── AppDetail.vue          # 应用详情
    ├── PageList.vue           # 页面列表
    ├── PageEditor.vue         # 页面编辑器（原 Home.vue）
    ├── PagePreview.vue        # 页面预览
    └── AppSettings.vue        # 应用设置
```

---

## 10. 实施步骤建议

### 阶段一：基础架构（1-2 天）

1. 创建类型定义文件（app.ts, page.ts）
2. 创建 App Store 和 Page Store 模块
3. 更新路由配置

### 阶段二：应用管理（2-3 天）

1. 创建应用列表页（AppList.vue）
2. 创建应用卡片组件
3. 实现应用 CRUD 操作
4. 集成本地存储

### 阶段三：页面管理（2-3 天）

1. 创建页面列表页（PageList.vue）
2. 创建页面编辑器（PageEditor.vue，改造 Home.vue）
3. 实现页面 CRUD 操作
4. 添加页面切换器

### 阶段四：优化完善（2 天）

1. 页面切换自动保存
2. 跨页面复制粘贴
3. 导入导出功能
4. UI 优化和交互完善

---

## 11. 总结

这个方案提供了：

1. **清晰的层次结构**：应用 → 页面 → 组件
2. **独立的状态管理**：应用状态、页面状态、编辑器状态分离
3. **灵活的路由设计**：支持应用管理和页面编辑两种模式
4. **多种存储方案**：本地存储（演示）和 后端 API（生产）
5. **良好的扩展性**：支持模板库、共享组件等高级功能

是否需要我帮你实现其中某个部分？

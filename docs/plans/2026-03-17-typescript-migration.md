# TypeScript 迁移实施计划

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 将 Vue 3 + JavaScript 项目完整迁移到 TypeScript，包括类型定义、组件类型化和 Store 类型化。

**Architecture:**

- 渐进式迁移：先配置 TypeScript 环境，再按模块迁移
- 核心类型先定义（组件、Store、Utils），再迁移业务代码
- 保持原有功能不变，仅添加类型安全

**Tech Stack:** TypeScript 5.x, Vue 3.4, Vuex 4, Naive UI 2.x

---

## 项目统计

- Vue 文件: 47 个
- JavaScript 文件: 33 个
- 预计工作量: 中等偏上（约 15-20 个任务）

---

## Phase 1: TypeScript 环境配置

### Task 1: 安装 TypeScript 依赖

**Files:**

- Modify: `package.json`
- Create: `tsconfig.json`

**Step 1: 安装 TypeScript 相关依赖**

```bash
npm install -D typescript vue-tsc @types/node
```

**Step 2: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "preserve",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*.ts", "src/**/*.tsx", "src/**/*.vue"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

**Step 3: 创建 tsconfig.node.json**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vue.config.js"]
}
```

**Step 4: 更新 package.json 脚本**

```json
{
  "scripts": {
    "type-check": "vue-tsc --noEmit",
    "build": "vue-tsc --noEmit && vue-cli-service build"
  }
}
```

**Step 5: Commit**

```bash
git add package.json tsconfig.json tsconfig.node.json
git commit -m "chore(typescript): 添加 TypeScript 基础配置"
```

---

### Task 2: 创建全局类型定义文件

**Files:**

- Create: `src/types/index.ts`
- Create: `src/types/component.ts`
- Create: `src/types/store.ts`

**Step 1: 创建 src/types/index.ts**

```typescript
// 类型导出入口
export * from './component'
export * from './store'
```

**Step 2: 创建 src/types/component.ts**

```typescript
// 组件相关类型

export interface ComponentStyle {
  width?: number
  height?: number
  top?: number
  left?: number
  right?: number
  bottom?: number
  rotate?: number
  fontSize?: number
  fontWeight?: string
  lineHeight?: number
  letterSpacing?: number
  textAlign?: string
  color?: string
  backgroundColor?: string
  borderColor?: string
  borderWidth?: number
  borderRadius?: number
  borderStyle?: string
  opacity?: number
  padding?: number
  zIndex?: number
  [key: string]: any
}

export interface ComponentRequest {
  url: string
  method: string
  paramType: string
  data: any[]
  series: boolean
  time: number
  requestCount: number
}

export interface ComponentLinkage {
  duration: number
  data: Array<{
    id: string
    label: string
    event: string
    style: Array<{ key: string; value: any }>
  }>
}

export interface ComponentAnimation {
  label: string
  value: string
}

export interface ComponentData {
  id: string
  component: string
  label?: string
  propValue?: any
  style: ComponentStyle
  animations?: ComponentAnimation[]
  events?: Record<string, any>
  request?: ComponentRequest
  linkage?: ComponentLinkage
  collapseName?: string
  groupStyle?: any
  isLock?: boolean
  icon?: string
}

export interface CanvasStyleData {
  width: number
  height: number
  scale: number
  color: string
  opacity: number
  background: string
  fontSize: number
}

export interface ContextMenuState {
  show: boolean
  top: number
  left: number
}
```

**Step 3: 创建 src/types/store.ts**

```typescript
// Store 相关类型
import type { ComponentData, CanvasStyleData, ContextMenuState } from './component'

export interface EditorState {
  componentData: ComponentData[]
  curComponent: ComponentData | null
  curComponentIndex: number | null
  canvasStyleData: CanvasStyleData
  editor: HTMLElement | null
  isClickComponent: boolean
  rightList: boolean
  isDarkMode: boolean
  isInEditor: boolean
  snapshotData: ComponentData[][]
  snapshotIndex: number
  menuTop: number
  menuLeft: number
  menuShow: boolean
}

export interface RootState {
  [key: string]: any
}
```

**Step 4: Commit**

```bash
git add src/types/
git commit -m "types: 添加核心类型定义文件"
```

---

### Task 3: 创建 Vue 类型声明文件

**Files:**

- Create: `src/shims-vue.d.ts`
- Create: `src/shims-store.d.ts`

**Step 1: 创建 src/shims-vue.d.ts**

```typescript
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

declare module '*.scss' {
  const content: { [className: string]: string }
  export default content
}

declare module '*.css' {
  const content: { [className: string]: string }
  export default content
}
```

**Step 2: 创建 src/shims-store.d.ts**

```typescript
import { Store } from 'vuex'
import { EditorState } from './types/store'

declare module '@vue/runtime-core' {
  interface ComponentCustomProperties {
    $store: Store<EditorState>
  }
}

declare module 'vuex' {
  export function useStore<S = EditorState>(): Store<S>
}

declare global {
  interface Window {
    $message: {
      success: (msg: string) => void
      error: (msg: string) => void
      warning: (msg: string) => void
      info: (msg: string) => void
    }
  }
}

export {}
```

**Step 3: Commit**

```bash
git add src/*.d.ts
git commit -m "types: 添加 Vue 和 Store 类型声明文件"
```

---

## Phase 2: 工具函数类型化

### Task 4: 迁移 utils/utils.ts

**Files:**

- Rename: `src/utils/utils.js` → `src/utils/utils.ts`

**Step 1: 重命名文件**

```bash
git mv src/utils/utils.js src/utils/utils.ts
```

**Step 2: 添加类型**

```typescript
// src/utils/utils.ts
export function deepCopy<T>(obj: T): T {
  // 原有实现
}

export function swap<T>(arr: T[], i: number, j: number): T[] {
  // 原有实现
}

export function $(selector: string): Element | null {
  return document.querySelector(selector)
}

export function $$(selector: string): NodeListOf<Element> {
  return document.querySelectorAll(selector)
}

export function toLine(value: string): string {
  return value.replace(/([A-Z])/g, '-$1').toLowerCase()
}
```

**Step 3: Commit**

```bash
git add src/utils/utils.ts
git commit -m "refactor(utils): 迁移 utils.ts 到 TypeScript"
```

---

### Task 5: 迁移 utils/generateID.ts

**Files:**

- Rename: `src/utils/generateID.js` → `src/utils/generateID.ts`

**Step 1: 重命名并添加类型**

```typescript
// src/utils/generateID.ts
export default function generateID(): string {
  return Math.random().toString(36).substr(2, 9)
}
```

**Step 2: Commit**

```bash
git mv src/utils/generateID.js src/utils/generateID.ts
git add src/utils/generateID.ts
git commit -m "refactor(utils): 迁移 generateID.ts 到 TypeScript"
```

---

### Task 6: 迁移 utils/attr.ts

**Files:**

- Rename: `src/utils/attr.js` → `src/utils/attr.ts`

**Step 1: 重命名并添加类型**

```typescript
// src/utils/attr.ts
export interface StyleDataItem {
  key: string
  label: string
}

export const styleData: StyleDataItem[] = [
  // 原有数据
]

export const textAlignOptions = [
  { label: '左对齐', value: 'left' },
  { label: '居中', value: 'center' },
  { label: '右对齐', value: 'right' },
]

export const borderStyleOptions = [
  { label: '实线', value: 'solid' },
  { label: '虚线', value: 'dashed' },
]

export const verticalAlignOptions = [
  { label: '顶部对齐', value: 'top' },
  { label: '居中对齐', value: 'middle' },
  { label: '底部对齐', value: 'bottom' },
]

export const selectKey = ['textAlign', 'borderStyle', 'verticalAlign']

export const optionMap: Record<string, Array<{ label: string; value: string }>> = {
  textAlign: textAlignOptions,
  borderStyle: borderStyleOptions,
  verticalAlign: verticalAlignOptions,
}
```

**Step 2: Commit**

```bash
git mv src/utils/attr.js src/utils/attr.ts
git add src/utils/attr.ts
git commit -m "refactor(utils): 迁移 attr.ts 到 TypeScript"
```

---

### Task 7: 迁移其余工具函数

**Files:**

- Rename: `src/utils/eventBus.js` → `src/utils/eventBus.ts`
- Rename: `src/utils/toast.js` → `src/utils/toast.ts`
- Rename: `src/utils/shortcutKey.js` → `src/utils/shortcutKey.ts`

**逐个迁移每个文件，添加类型后提交**

```bash
git mv src/utils/eventBus.js src/utils/eventBus.ts
# 添加类型...
git add src/utils/eventBus.ts
git commit -m "refactor(utils): 迁移 eventBus.ts 到 TypeScript"

# 继续其他文件...
```

---

## Phase 3: Store 类型化

### Task 8: 迁移 store/index.ts

**Files:**

- Rename: `src/store/index.js` → `src/store/index.ts`

**Step 1: 创建类型化的 store**

```typescript
// src/store/index.ts
import { createStore, Store } from 'vuex'
import type { EditorState } from '@/types/store'
import type { ComponentData, CanvasStyleData } from '@/types/component'
import compose from './compose'
import copy from './copy'
import contextmenu from './contextmenu'
import snapshot from './snapshot'
import animation from './animation'
import align from './align'
import layer from './layer'
import lock from './lock'
import event from './event'

const editorModule = {
  state: (): EditorState => ({
    componentData: [],
    curComponent: null,
    curComponentIndex: null,
    canvasStyleData: {
      width: 1200,
      height: 740,
      scale: 100,
      color: '#000',
      opacity: 1,
      background: '#fff',
      fontSize: 14,
    },
    editor: null,
    isClickComponent: false,
    rightList: true,
    isDarkMode: false,
    isInEditor: false,
    snapshotData: [],
    snapshotIndex: 0,
    menuTop: 0,
    menuLeft: 0,
    menuShow: false,
  }),

  mutations: {
    // ... 原有 mutations
  },
}

export default createStore({
  modules: {
    editor: editorModule,
    compose,
    copy,
    contextmenu,
    snapshot,
    animation,
    align,
    layer,
    lock,
    event,
  },
})
```

**Step 2: Commit**

```bash
git mv src/store/index.js src/store/index.ts
git add src/store/index.ts
git commit -m "refactor(store): 迁移 store/index.ts 到 TypeScript"
```

---

### Task 9: 迁移所有 store 模块

**Files:**

- Rename: `src/store/compose.js` → `src/store/compose.ts`
- Rename: `src/store/copy.js` → `src/store/copy.ts`
- Rename: `src/store/contextmenu.js` → `src/store/contextmenu.ts`
- Rename: `src/store/snapshot.js` → `src/store/snapshot.ts`
- Rename: `src/store/animation.js` → `src/store/animation.ts`
- Rename: `src/store/align.js` → `src/store/align.ts`
- Rename: `src/store/layer.js` → `src/store/layer.ts`
- Rename: `src/store/lock.js` → `src/store/lock.ts`
- Rename: `src/store/event.js` → `src/store/event.ts`

**逐个迁移，每个文件迁移后提交**

---

## Phase 4: 组件类型化

### Task 10: 迁移基础组件

**Files:**

- Rename: `src/components/Modal.vue` → `src/components/Modal.vue` (添加 `<script setup lang="ts">`)
- Rename: `src/components/Toolbar.vue` → `src/components/Toolbar.vue`

**示例：迁移 Modal.vue**

```vue
<template>
  <!-- 原有模板 -->
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'

interface Props {
  visible: boolean
  title?: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'close'): void
}>()

const handleClose = () => {
  emit('update:visible', false)
  emit('close')
}
</script>
```

**每个组件迁移后提交**

---

### Task 11: 迁移编辑器组件

**Files:**

- Rename: `src/components/Editor/index.vue` → 添加 TypeScript
- Rename: `src/components/Editor/Shape.vue` → 添加 TypeScript
- Rename: `src/components/Editor/ContextMenu.vue` → 添加 TypeScript
- 以及其他 Editor 子组件...

---

### Task 12: 迁移自定义组件

**Files:**

- Rename: `src/custom-component/VText/Component.vue` → 添加 TypeScript
- Rename: `src/custom-component/VText/Attr.vue` → 添加 TypeScript
- 以及其他所有自定义组件...

---

### Task 13: 迁移视图页面

**Files:**

- Rename: `src/views/Home.vue` → 添加 TypeScript

---

## Phase 5: 入口文件和路由

### Task 14: 迁移路由配置

**Files:**

- Rename: `src/router/index.js` → `src/router/index.ts`

```typescript
// src/router/index.ts
import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import Home from '@/views/Home.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: Home,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
```

---

### Task 15: 迁移主入口文件

**Files:**

- Rename: `src/main.js` → `src/main.ts`

```typescript
// src/main.ts
import { createApp } from 'vue'
import App from './App.vue'
import store from './store'
import router from './router'

const app = createApp(App)

app.use(store)
app.use(router)

app.mount('#app')
```

---

## Phase 6: 清理和验证

### Task 16: 删除旧文件并更新配置

**Files:**

- Delete: `jsconfig.json`
- Modify: `vue.config.js` (更新为 TypeScript 配置)
- Modify: `.eslintrc.js` (添加 TypeScript 支持)

**Step 1: 更新 ESLint 配置**

```bash
npm install -D @typescript-eslint/parser @typescript-eslint/eslint-plugin
```

**Step 2: 更新 .eslintrc.js**

```javascript
module.exports = {
  parser: 'vue-eslint-parser',
  parserOptions: {
    parser: '@typescript-eslint/parser',
    sourceType: 'module',
  },
  extends: ['plugin:@typescript-eslint/recommended', 'plugin:vue/vue3-recommended'],
  rules: {
    // 原有规则...
  },
}
```

---

### Task 17: 运行类型检查

**Step 1: 执行类型检查**

```bash
npm run type-check
```

**Step 2: 修复所有类型错误**

**Step 3: 最终提交**

```bash
git commit -m "chore(typescript): 完成 TypeScript 迁移"
```

---

## 总结

完成以上所有任务后，项目将：

1. 完全使用 TypeScript 编写
2. 拥有完整的类型定义
3. 通过类型检查
4. 保持原有功能不变

**建议：** 按 Phase 顺序执行，每个 Task 完成后进行测试，确保功能正常。

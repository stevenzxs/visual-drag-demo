# Vue 3 Element Plus 迁移到 Naive UI 计划

> **目标**: 将项目从 Element Plus 迁移到 Naive UI，保持功能完整性

**架构**:

- 项目已经是 Vue 3 + Element Plus 架构
- 需要将 Element Plus 组件逐个替换为 Naive UI 等效组件
- Naive UI 使用 Options API，与现有代码风格兼容

**组件映射关系**:

| Element Plus                   | Naive UI                       |
| ------------------------------ | ------------------------------ |
| el-button                      | n-button                       |
| el-input                       | n-input                        |
| el-form / el-form-item         | n-form / n-form-item           |
| el-select / el-option          | n-select / n-option            |
| el-tabs / el-tab-pane          | n-tabs / n-tab-pane            |
| el-switch                      | n-switch                       |
| el-checkbox                    | n-checkbox                     |
| el-dialog                      | n-modal                        |
| el-collapse / el-collapse-item | n-collapse / n-collapse-item   |
| el-dropdown                    | n-dropdown                     |
| el-message                     | useMessage()                   |
| el-icon-\*                     | @vicons/ionicons5 或其他图标库 |

---

## Task 1: 安装 Naive UI 依赖并移除 Element Plus

**Files:**

- Modify: `package.json`
- Modify: `src/main.js`

**步骤:**

### 1.1 安装 Naive UI

```bash
npm install naive-ui
```

### 1.2 更新 package.json

移除 Element Plus 相关依赖，确保只有 Naive UI：

```json
"dependencies": {
  "naive-ui": "^2.39.0",
  // ... 保留其他依赖
  // 移除 "element-plus": "^2.5.0"
}
```

### 1.3 更新 main.js

将 Element Plus 替换为 Naive UI:

```javascript
import { createApp } from 'vue'
import naive from 'naive-ui'
import App from './App.vue'
import store from './store'
import router from './router'
import '@/custom-component'

import '@/assets/iconfont/iconfont.css'
import '@/styles/animate.scss'
// 移除 Element Plus CSS
// import 'element-plus/dist/index.css'
import '@/styles/reset.css'
import '@/styles/global.scss'
import '@/styles/dark.scss'

const app = createApp(App)
app.use(naive)
app.use(store)
app.use(router)
app.mount('#app')
```

**测试:**

- 运行 `npm install`
- 运行 `npm run dev` 验证无报错

---

## Task 2: 迁移 views/Home.vue

**Files:**

- Modify: `src/views/Home.vue`

**组件映射:**

- `<el-button>` → `<n-button>`
- `<el-tabs>` / `<el-tab-pane>` → `<n-tabs>` / `<n-tab-pane>`
- `<el-icon-*>` → 使用 @vicons/ionicons5

**步骤:**

1. 导入 Naive UI 组件
2. 替换所有 Element Plus 组件标签
3. 更新事件绑定（visible.sync → v-model:show）
4. 更新样式选择器

---

## Task 3: 迁移自定义组件的 Attr 面板

**Files:**

- Modify: `src/custom-component/VText/Attr.vue`
- Modify: `src/custom-component/VTable/Attr.vue`
- Modify: `src/custom-component/VChart/Attr.vue`
- Modify: `src/custom-component/VButton/Attr.vue`
- Modify: `src/custom-component/Picture/Attr.vue`
- Modify: `src/custom-component/RectShape/Attr.vue`
- Modify: `src/custom-component/CircleShape/Attr.vue`
- Modify: `src/custom-component/LineShape/Attr.vue`
- Modify: `src/custom-component/Group/Attr.vue`
- Modify: `src/custom-component/svgs/SVGTriangle/Attr.vue`
- Modify: `src/custom-component/svgs/SVGStar/Attr.vue`
- Modify: `src/custom-component/common/Request.vue`
- Modify: `src/custom-component/common/CommonAttr.vue`
- Modify: `src/custom-component/common/OnEvent.vue`
- Modify: `src/custom-component/common/Linkage.vue`
- Modify: `src/custom-component/VTable/EditTable.vue`

**通用映射:**

- `el-form` → `n-form`
- `el-form-item` → `n-form-item`
- `el-input` → `n-input`
- `el-switch` → `n-switch`
- `el-select` / `el-option` → `n-select` / `n-option`
- `el-button` → `n-button`
- `el-collapse-item` → `n-collapse-item`
- `el-dropdown` → `n-dropdown`
- `el-checkbox` → `n-checkbox`

---

## Task 4: 迁移 Toolbar 组件

**Files:**

- Modify: `src/components/Toolbar.vue`

---

## Task 5: 迁移其他 UI 组件

**Files:**

- Modify: `src/components/Modal.vue`
- Modify: `src/components/ComponentList.vue`
- Modify: `src/components/CanvasAttr.vue`
- Modify: `src/components/AnimationList.vue`
- Modify: `src/components/AnimationSettingModal.vue`
- Modify: `src/components/EventList.vue`
- Modify: `src/components/RealTimeComponentList.vue`
- Modify: `src/components/Editor/ContextMenu.vue`
- Modify: `src/components/Editor/AceEditor.vue`

---

## Task 6: 更新全局样式

**Files:**

- Modify: `src/styles/global.scss`
- Modify: `src/styles/dark.scss`

**注意:**

- 将 Element Plus 的 CSS 变量替换为 Naive UI 的主题配置
- 可能需要调整自定义样式以适配 Naive UI 的 DOM 结构

---

## Task 7: 消息提示和图标处理

**注意:**

- Element Plus 的 `this.$message` 需要替换为 Naive UI 的 `useMessage()`
- Element Plus 的图标需要替换为 @vicons/ionicons5 或其他图标

**使用方式:**

```javascript
import { useMessage } from 'naive-ui'

export default {
  setup() {
    const message = useMessage()
    return { message }
  },
  methods: {
    showMessage() {
      this.message.success('成功消息')
    },
  },
}
```

---

## Task 8: 测试验证

**Files:**

- All Vue files

**验证清单:**

- [ ] 项目启动无报错
- [ ] 所有组件面板正常显示
- [ ] 表单交互正常
- [ ] 模态框/对话框正常
- [ ] 消息提示正常
- [ ] 样式布局正常
- [ ] 暗色模式正常（如果使用）
- [ ] 导出/导入功能正常

---

## 备注

1. **Naive UI 与 Element Plus 的主要差异:**
   - 事件名: `visible.sync` → `v-model:show`
   - 插槽: `slot` → `#default`, `#header`, `#footer`
   - 图标: 需要单独安装图标库
2. **已安装的相关依赖:**

   - @vicons/ionicons5 (用于图标)

3. **样式适配:**

   - Naive UI 的组件结构可能与 Element Plus 不同
   - 需要检查并调整自定义 CSS 选择器

4. **渐进式迁移:**
   - 可以逐个文件迁移
   - 每次迁移后测试确保功能正常

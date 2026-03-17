# 可视化拖拽低代码平台 - 开发文档

## 1. 项目概述

### 1.1 项目简介

本项目是一个基于 Vue 3 + TypeScript 的可视化拖拽式页面构建工具（低代码平台），通过拖拽组件到画布、配置属性、绑定事件和动画来快速生成页面。

### 1.2 技术栈

- **框架**：Vue 3.4+ + TypeScript 5.x
- **状态管理**：Vuex 4
- **UI 组件库**：Naive UI 2.x
- **图表库**：ECharts 5.x + vue-echarts
- **事件总线**：mitt
- **代码编辑器**：ace-builds
- **构建工具**：Vue CLI 5.x

---

## 2. 项目架构

### 2.1 目录结构

```
src/
├── assets/                 # 静态资源
│   └── iconfont/          # 图标字体
├── components/            # 通用组件
│   ├── Editor/           # 编辑器相关组件
│   │   ├── index.vue     # 编辑器主组件
│   │   ├── Shape.vue     # 组件包装器（拖拽、旋转、缩放）
│   │   ├── MarkLine.vue  # 吸附对齐线
│   │   ├── ContextMenu.vue # 右键菜单
│   │   ├── Preview.vue   # 预览组件
│   │   └── ...
│   ├── Toolbar.vue       # 顶部工具栏
│   ├── ComponentList.vue # 左侧组件列表
│   ├── AnimationList.vue # 动画列表
│   ├── EventList.vue     # 事件列表
│   └── ...
├── custom-component/      # 可拖拽的自定义组件
│   ├── common/           # 通用属性面板
│   │   ├── CommonAttr.vue
│   │   ├── OnEvent.vue
│   │   └── Linkage.vue
│   ├── VText/           # 文本组件
│   ├── VButton/         # 按钮组件
│   ├── Picture/         # 图片组件
│   ├── VChart/          # 图表组件
│   ├── VTable/          # 表格组件
│   ├── Group/           # 组合组件
│   └── ...
├── router/               # 路由配置
├── store/                # Vuex 状态管理
│   ├── index.ts         # 主 store
│   ├── compose.ts       # 组合/拆分模块
│   ├── copy.ts          # 复制粘贴模块
│   ├── snapshot.ts      # 撤销重做模块
│   ├── align.ts         # 对齐模块
│   └── ...
├── types/                # TypeScript 类型定义
│   ├── component.ts     # 组件相关类型
│   └── store.ts         # Store 相关类型
├── utils/                # 工具函数
│   ├── style.ts         # 样式计算工具
│   ├── utils.ts         # 通用工具
│   ├── eventBus.ts      # 事件总线
│   ├── shortcutKey.ts   # 快捷键
│   └── ...
├── views/                # 页面视图
│   └── Home.vue         # 主页面
└── App.vue              # 根组件
```

### 2.2 架构图

```
┌─────────────────────────────────────────────────────────────┐
│                        用户界面层                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │ Toolbar  │  │ Component│  │  Editor  │  │  Attr    │    │
│  │          │  │  List    │  │  Canvas  │  │  Panel   │    │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘    │
└─────────────────────────┬───────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────┐
│                        业务逻辑层                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                     Vuex Store                        │  │
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐        │  │
│  │  │Editor  │ │Compose │ │ Snapshot│ │ Align  │        │  │
│  │  │State   │ │Module  │ │ Module  │ │Module  │        │  │
│  │  └────────┘ └────────┘ └────────┘ └────────┘        │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │ Drag     │  │ Animation│  │  Event   │  │ Request  │    │
│  │ Handler  │  │ Handler  │  │ Handler  │  │ Handler  │    │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘    │
└─────────────────────────┬───────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────┐
│                        组件层                                │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐    │
│  │ VText  │ │VButton │ │ Picture│ │ VChart │ │ Group  │    │
│  └────────┘ └────────┘ └────────┘ └────────┘ └────────┘    │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. 核心模块详解

### 3.1 Store 模块

#### 3.1.1 Editor State（编辑器状态）

**文件：** `src/store/index.ts`

**核心 State：**

```typescript
interface EditorState {
  componentData: ComponentData[] // 画布上的所有组件
  curComponent: ComponentData | null // 当前选中的组件
  curComponentIndex: number | null // 当前组件索引
  canvasStyleData: CanvasStyleData // 画布配置
  snapshotData: ComponentData[][] // 历史记录（用于撤销重做）
  snapshotIndex: number // 当前历史记录索引
}
```

**核心 Mutations：**

- `setCurComponent` - 设置当前选中组件
- `setShapeStyle` - 设置组件样式
- `addComponent` - 添加组件到画布
- `deleteComponent` - 删除组件
- `recordSnapshot` - 记录历史快照

#### 3.1.2 Snapshot Module（撤销重做）

**文件：** `src/store/snapshot.ts`

**实现原理：**

- 使用数组存储组件状态的历史记录
- 每次操作后调用 `recordSnapshot` 保存当前状态
- 撤销：恢复到 `snapshotIndex - 1`
- 重做：恢复到 `snapshotIndex + 1`
- 最大历史记录数：20 条

```typescript
// 记录快照
recordSnapshot(state: EditorState) {
  // 如果当前不是最新状态，删除后面的历史
  if (state.snapshotIndex < state.snapshotData.length - 1) {
    state.snapshotData = state.snapshotData.slice(0, state.snapshotIndex + 1)
  }
  // 添加新快照
  state.snapshotData.push(deepCopy(state.componentData))
  state.snapshotIndex++

  // 限制最大历史记录数
  if (state.snapshotData.length > 20) {
    state.snapshotData.shift()
    state.snapshotIndex--
  }
}
```

#### 3.1.3 Compose Module（组合拆分）

**文件：** `src/store/compose.ts`

**组合流程：**

1. 选中多个组件
2. 点击"组合"按钮
3. 创建一个新的 Group 组件
4. 将被选中的组件作为 Group 的子组件
5. 从 componentData 中删除原子组件，添加 Group 组件

**拆分流程：**

1. 选中 Group 组件
2. 点击"拆分"按钮
3. 将 Group 的子组件恢复到 componentData
4. 删除 Group 组件

#### 3.1.4 Align Module（对齐）

**文件：** `src/store/align.ts`

**支持的对齐方式：**

- 单组件对齐：左对齐、水平居中、右对齐、顶对齐、垂直居中、底对齐
- 多组件对齐：左对齐、水平居中、右对齐、顶对齐、垂直居中、底对齐
- 等间距：水平等间距、垂直等间距

**实现原理：**

- 计算所有选中组件的旋转后位置（getComponentRotatedStyle）
- 找到最小/最大边界值
- 计算偏移量并应用到每个组件

### 3.2 拖拽系统

#### 3.2.1 组件拖拽（Shape.vue）

**文件：** `src/components/Editor/Shape.vue`

**拖拽流程：**

1. `mousedown` 事件触发 `handleMouseDownOnShape`
2. 记录初始位置和鼠标坐标
3. `mousemove` 事件计算位移差
4. 考虑画布缩放比例：`位移 = (当前鼠标 - 初始鼠标) / 缩放比例`
5. 提交 `setShapeStyle` 更新组件位置
6. 触发 `eventBus.emit('move')` 显示对齐线
7. `mouseup` 事件结束拖拽，记录历史快照

**代码示例：**

```typescript
const move = (moveEvent: MouseEvent) => {
  const curX = moveEvent.clientX
  const curY = moveEvent.clientY
  // 考虑画布缩放比例计算位移
  pos.top = (curY - startY) / this.scale + startTop
  pos.left = (curX - startX) / this.scale + startLeft

  this.$store.commit('setShapeStyle', pos)
  eventBus.emit('move', {
    isDownward: curY - startY > 0,
    isRightward: curX - startX > 0,
  })
}
```

#### 3.2.2 缩放控制点

**实现方式：**

- 8 个控制点分布在组件四周和四个角
- 每个控制点对应不同的缩放方向
- `handleMouseDownOnPoint` 处理控制点拖拽
- 根据旋转角度计算新的宽高和位置

#### 3.2.3 旋转功能

**实现方式：**

- 通过旋转图标触发 `handleRotate`
- 计算鼠标相对于组件中心的角度
- 更新组件的 `rotate` 样式属性
- 使用 CSS `transform: rotate()` 实现旋转效果

### 3.3 组件系统

#### 3.3.1 组件注册

**文件：** `src/custom-component/component-list.js`

**组件数据结构：**

```javascript
{
  component: 'VText',           // 组件类型标识
  label: '文字',               // 显示名称
  propValue: '默认文本',       // 默认值
  icon: 'wenben',              // 图标
  style: {                     // 默认样式
    width: 200,
    height: 28,
    fontSize: 14,
    // ...
  },
  animations: [],              // 默认动画
  events: {},                  // 默认事件
}
```

#### 3.3.2 组件渲染

**文件：** `src/components/Editor/index.vue`

**动态组件渲染：**

```vue
<Shape
  v-for="(item, index) in componentData"
  :key="item.id"
  :default-style="item.style"
  :style="getShapeStyle(item.style)"
  :active="item.id === (curComponent || {}).id"
  :element="item"
  :index="index"
>
  <component
    :is="item.component"
    :prop-value="item.propValue"
    :element="item"
  />
</Shape>
```

#### 3.3.3 属性面板

**文件：** `src/custom-component/common/CommonAttr.vue`

**属性编辑：**

- 根据组件的 style 对象动态生成表单
- 支持 input、color-picker、select 等输入类型
- 实时更新组件样式（双向绑定）

### 3.4 动画系统

**文件：** `src/utils/runAnimation.ts`

**实现方式：**

- 使用 animate.css 动画库
- 组件添加 `animated` 类和具体的动画类名
- 支持设置动画时长、延迟、循环次数

**动画触发时机：**

- 页面加载时自动播放
- 事件触发时播放
- 支持手动预览

### 3.5 事件系统

**文件：** `src/custom-component/common/OnEvent.vue`

**实现方式：**

- 通过 eventBus 监听事件
- 事件触发时执行配置的动作
- 支持联动修改其他组件样式

**事件类型：**

- click - 点击
- dblclick - 双击
- mouseenter - 鼠标进入
- mouseleave - 鼠标离开

### 3.6 吸附对齐系统

**文件：** `src/components/Editor/MarkLine.vue`

**吸附逻辑：**

1. 组件移动时触发 `eventBus.on('move')`
2. 遍历画布上其他组件，计算相对位置
3. 如果距离小于阈值（3px），显示对齐线
4. 自动吸附到对齐位置

**对齐位置：**

- 上中对齐、上边缘对齐、下边缘对齐
- 左中对齐、左边缘对齐、右边缘对齐

---

## 4. 关键技术实现

### 4.1 样式计算

**文件：** `src/utils/style.ts`

#### 4.1.1 旋转后的位置计算

```typescript
export function getComponentRotatedStyle(style: Style): RotatedStyle {
  const newStyle = { ...style, right: 0, bottom: 0 }

  if (style.rotate !== 0) {
    // 计算旋转后的宽高
    const newWidth = style.width * cos(style.rotate) + style.height * sin(style.rotate)
    const newHeight = style.height * cos(style.rotate) + style.width * sin(style.rotate)

    // 计算偏移量
    const diffX = (style.width - newWidth) / 2
    const diffY = (newHeight - style.height) / 2

    newStyle.left += diffX
    newStyle.top -= diffY
    newStyle.width = newWidth
    newStyle.height = newHeight
    newStyle.right = newStyle.left + newWidth
    newStyle.bottom = newStyle.top + newHeight
  }

  return newStyle
}
```

#### 4.1.2 样式单位处理

```typescript
export function getShapeStyle(style: Style): ShapeStyle {
  const result: ShapeStyle = {}

  ;['width', 'height', 'top', 'left', 'rotate'].forEach((attr) => {
    if (attr !== 'rotate') {
      result[attr] = `${style[attr]}px`
    } else {
      result.transform = `rotate(${style.rotate}deg)`
    }
  })

  return result
}
```

### 4.2 快捷键实现

**文件：** `src/utils/shortcutKey.ts`

**实现方式：**

- 监听 window 的 keydown 事件
- 判断按下的键和修饰键（Ctrl、Shift、Alt）
- 执行对应的操作

```typescript
export function listenGlobalKeyDown() {
  window.onkeydown = (e) => {
    const { key, ctrlKey, shiftKey } = e

    if (ctrlKey) {
      switch (key) {
        case 'c':
          copyComponent()
          break
        case 'v':
          pasteComponent()
          break
        case 'x':
          cutComponent()
          break
        case 'z':
          undo()
          break
        case 'y':
          redo()
          break
      }
    } else if (key === 'Delete') {
      deleteComponent()
    }
  }
}
```

### 4.3 事件总线

**文件：** `src/utils/eventBus.ts`

**实现方式：**

- 使用 mitt 库实现轻量级事件总线
- 用于组件间的松耦合通信

```typescript
import mitt from 'mitt'
type Events = { [key: string]: any }
export default mitt<Events>()
```

**使用场景：**

- 编辑器组件间通信
- 动画触发
- 对齐线显示/隐藏
- 历史记录操作

---

## 5. 开发规范

### 5.1 代码规范

- **语言**：TypeScript（所有新代码必须使用 TS）
- **代码风格**：使用 ESLint + Prettier
- **命名规范**：
  - 组件：PascalCase（如 `ComponentList.vue`）
  - 变量：camelCase（如 `curComponent`）
  - 常量：camelCase（如 `commonStyle`）
  - 类型：PascalCase（如 `ComponentData`）

### 5.2 组件开发规范

#### 5.2.1 新组件开发步骤

1. 在 `src/custom-component/` 下创建组件目录
2. 创建 `Component.vue` - 组件实现
3. 创建 `Attr.vue` - 属性面板（可选）
4. 在 `component-list.js` 中注册组件

#### 5.2.2 组件结构模板

```vue
<template>
  <div class="component-name">
    <!-- 组件内容 -->
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue'
import type { ComponentData } from '@/types'

export default defineComponent({
  props: {
    propValue: {
      type: [String, Object],
      default: '',
    },
    element: {
      type: Object as PropType<ComponentData>,
      default: () => ({}),
    },
  },
  // ...
})
</script>

<style lang="scss" scoped>
.component-name {
  // 组件样式
}
</style>
```

### 5.3 类型定义规范

- 所有公共类型定义在 `src/types/` 目录
- 组件相关的类型在 `component.ts`
- Store 相关的类型在 `store.ts`
- 工具函数的类型就近定义

### 5.4 Git 提交规范

- **格式**：`type(scope): subject`
- **类型**：
  - feat: 新功能
  - fix: Bug 修复
  - docs: 文档更新
  - style: 代码格式（不影响功能）
  - refactor: 重构
  - test: 测试相关
  - chore: 构建过程或辅助工具的变动
- **示例**：`feat(component): 添加表格组件`

---

## 6. 常见问题

### 6.1 类型错误

**问题**：`Cannot read properties of undefined (reading 'style')`
**原因**：访问组件的 style 属性时，组件或 style 为 null/undefined
**解决**：添加空值检查

```typescript
if (!curComponent?.style) return
```

### 6.2 拖拽偏移

**问题**：拖拽组件时位置计算不准确
**原因**：没有考虑画布缩放比例
**解决**：位移计算时除以 scale

```typescript
pos.left = (curX - startX) / this.scale + startLeft
```

### 6.3 撤销重做异常

**问题**：撤销后组件状态不正确
**原因**：直接修改了状态而不是深拷贝
**解决**：使用 deepCopy 保存和恢复状态

```typescript
import { deepCopy } from '@/utils/utils'
state.snapshotData.push(deepCopy(state.componentData))
```

### 6.4 性能问题

**问题**：组件多时页面卡顿
**原因**：频繁更新 DOM 或计算
**解决**：

- 使用 `v-show` 替代 `v-if` 保持 DOM 稳定
- 使用 `will-change` 优化动画性能
- 避免在 `mousemove` 中频繁提交 mutation

---

## 7. 调试技巧

### 7.1 Vue DevTools

- 使用 Vue DevTools 查看组件树
- 检查 Vuex state 变化
- 追踪 mutations 和 actions

### 7.2 日志调试

```typescript
// 在关键位置添加日志
console.log('Current component:', this.curComponent)
console.log('Component data:', this.componentData)
```

### 7.3 断点调试

- 在 Chrome DevTools Sources 面板设置断点
- 重点关注 Shape.vue 的拖拽逻辑
- 关注 Store 的 mutations

---

## 8. 扩展开发

### 8.1 添加新组件

1. 复制现有组件目录作为模板
2. 修改组件名称和默认值
3. 实现组件渲染逻辑
4. 可选：实现属性面板
5. 在 component-list.js 中注册

### 8.2 添加新动画

1. 在 `animationClassData.ts` 中添加动画配置
2. 确保 animate.css 支持该动画
3. 在 AnimationList.vue 中显示

### 8.3 添加新事件

1. 在 EventList.vue 中添加事件类型
2. 在 OnEvent.vue 中实现事件处理逻辑
3. 绑定到组件的 DOM 事件

---

## 9. 部署发布

### 9.1 构建命令

```bash
# 开发模式
npm run dev

# 生产构建
npm run build

# 代码检查
npm run lint

# 代码格式化
npm run format
```

### 9.2 部署配置

- 静态资源部署到 CDN
- 配置跨域支持（如需调用外部 API）
- 配置 HTTPS

### 9.3 环境变量

```bash
# .env.development
VUE_APP_BASE_API=http://localhost:3000

# .env.production
VUE_APP_BASE_API=https://api.example.com
```

---

## 10. 参考资源

### 10.1 官方文档

- [Vue 3 文档](https://vuejs.org/)
- [Vuex 4 文档](https://vuex.vuejs.org/)
- [Naive UI 文档](https://www.naiveui.com/)
- [ECharts 文档](https://echarts.apache.org/)

### 10.2 技术文章

- [可视化拖拽组件库技术要点分析](https://github.com/woai3c/Front-end-articles/issues/19)
- [Vue 3 Composition API 最佳实践](https://vuejs.org/guide/extras/composition-api-faq.html)

### 10.3 开源参考

- 本项目 GitHub: https://github.com/woai3c/visual-drag-demo
- Vue 3 官方示例
- Naive UI 组件示例

---

**文档版本：** v1.0  
**最后更新：** 2026-03-17  
**作者：** AI Assistant

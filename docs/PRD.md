# 可视化拖拽低代码平台 - 需求文档 (PRD)

## 1. 项目概述

### 1.1 产品定位

一个基于 Vue 3 的可视化拖拽式页面构建工具（低代码平台），允许用户通过拖拽组件到画布、配置属性、绑定事件和动画来快速生成页面，无需编写代码。

### 1.2 目标用户

- **运营人员**：快速制作活动页面、H5 页面
- **产品经理**：快速原型设计、演示
- **前端开发者**：快速搭建页面框架
- **设计师**：可视化调整布局和样式

### 1.3 核心价值

- **零代码**：通过拖拽和配置完成页面构建
- **可视化**：实时预览所见即所得
- **高效率**：相比手写代码，构建速度提升 10 倍以上
- **可扩展**：支持自定义组件和动态数据

---

## 2. 功能需求

### 2.1 核心功能模块

#### 2.1.1 组件库

| 组件类型 | 组件名称              | 功能描述                                   |
| -------- | --------------------- | ------------------------------------------ |
| 基础组件 | VText（文本）         | 支持富文本编辑，可设置字体、颜色、对齐方式 |
| 基础组件 | VButton（按钮）       | 可点击按钮，支持文本、样式、边框圆角       |
| 基础组件 | Picture（图片）       | 图片展示，支持翻转、圆角                   |
| 图形组件 | RectShape（矩形）     | 矩形图形，支持背景色、边框                 |
| 图形组件 | CircleShape（圆形）   | 圆形图形                                   |
| 图形组件 | LineShape（直线）     | 直线图形                                   |
| 图形组件 | SVGStar（星形）       | SVG 星形图形                               |
| 图形组件 | SVGTriangle（三角形） | SVG 三角形图形                             |
| 数据组件 | VChart（图表）        | ECharts 图表，支持柱状图、折线图、散点图   |
| 数据组件 | VTable（表格）        | 可编辑表格，支持动态数据                   |
| 容器组件 | Group（组合）         | 多个组件组合成一个整体                     |

#### 2.1.2 编辑器画布

**功能要求：**

- [x] 支持拖拽组件从左侧列表到画布
- [x] 支持在画布内拖拽移动组件
- [x] 支持组件选中（点击选中，点击空白处取消）
- [x] 支持组件拖拽旋转（0-360度）
- [x] 支持组件缩放（8个方向控制点）
- [x] 支持画布缩放（10%-200%）
- [x] 支持网格线显示
- [x] 支持吸附对齐线（MarkLine）
- [x] 支持右键菜单操作

**性能指标：**

- 画布加载时间 < 1s
- 拖拽帧率 > 30fps
- 同时支持 50+ 组件不卡顿

#### 2.1.3 属性配置

**样式属性：**

- 位置和大小：x, y, width, height
- 变换：rotate（旋转）
- 外观：backgroundColor, borderColor, borderWidth, borderRadius, opacity
- 文本：fontSize, fontWeight, lineHeight, letterSpacing, textAlign, color
- 布局：padding

**高级属性：**

- 锁定状态（isLock）
- 组合样式（groupStyle）
- 折叠面板状态（collapseName）

#### 2.1.4 动画系统

**动画类型（14种）：**

1. 进入动画：bounce, flash, pulse, rubberBand, shake, swing, tada, wobble
2. 强调动画：bounceIn, bounceInDown, bounceInLeft, bounceInRight, bounceInUp
3. 退出动画：fadeIn, fadeInDown, fadeInLeft, fadeInRight, fadeInUp

**动画配置：**

- 动画类型选择
- 动画时长（毫秒）
- 动画延迟（毫秒）
- 循环次数

#### 2.1.5 事件系统

**支持事件：**

- 点击事件（click）
- 双击事件（dblclick）
- 鼠标进入（mouseenter）
- 鼠标离开（mouseleave）

**事件动作：**

- 跳转链接
- 触发组件联动
- 执行自定义脚本

#### 2.1.6 组件联动

**功能描述：**
当一个组件触发事件时，可以修改其他组件的样式属性。

**配置项：**

- 目标组件选择
- 监听事件类型
- 要修改的样式属性
- 属性值
- 过渡动画时长

#### 2.1.7 接口请求

**功能要求：**

- 支持 HTTP 请求（GET/POST）
- 支持定时轮询（间隔时间配置）
- 支持请求参数配置
- 支持数据映射到组件属性
- 支持请求次数限制

**数据源：**

- RESTful API
- JSON 数据

#### 2.1.8 组件操作

**基础操作：**
| 操作 | 快捷键 | 功能描述 |
|-----|-------|---------|
| 复制 | Ctrl+C | 复制选中组件 |
| 粘贴 | Ctrl+V | 粘贴组件到画布 |
| 剪切 | Ctrl+X | 剪切选中组件 |
| 删除 | Delete | 删除选中组件 |
| 撤销 | Ctrl+Z | 撤销上一步操作 |
| 重做 | Ctrl+Y | 重做上一步操作 |

**层级操作：**

- 置顶
- 置底
- 上移一层
- 下移一层

**对齐操作（多选时）：**

- 左对齐
- 水平居中
- 右对齐
- 顶对齐
- 垂直居中
- 底对齐
- 水平等间距
- 垂直等间距

#### 2.1.9 组合功能

**组合：**

- 选中多个组件 -> 点击组合 -> 生成 Group 组件
- 组合内组件保持相对位置
- 组合可整体移动、缩放、旋转

**拆分：**

- 选中 Group 组件 -> 点击拆分 -> 恢复为独立组件
- 拆分后保持位置和样式

### 2.2 非功能需求

#### 2.2.1 性能要求

- 首次加载时间 < 3s
- 操作响应时间 < 100ms
- 内存占用 < 200MB（50个组件）
- 支持导出 JSON 数据 < 10MB

#### 2.2.2 兼容性

- 浏览器：Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- 分辨率：支持 1920x1080 及以上
- 移动端：预览模式支持移动端适配

#### 2.2.3 可用性

- 界面语言：中文
- 主题模式：支持亮色/暗色切换
- 快捷键提示：提供快捷键说明

---

## 3. 用户故事

### 3.1 核心用户流程

#### 用户故事 1：创建页面

```
作为：运营人员
我想：通过拖拽组件快速创建一个活动页面
以便：在 30 分钟内上线一个营销活动页

验收标准：
- 可以从组件库拖拽组件到画布
- 可以调整组件位置和大小
- 可以配置组件样式
- 可以预览和保存页面
```

#### 用户故事 2：配置动画

```
作为：产品经理
我想：为组件添加进入动画
以便：制作更生动的原型演示

验收标准：
- 可以选择动画类型
- 可以设置动画时长和延迟
- 可以预览动画效果
- 支持多个动画顺序执行
```

#### 用户故事 3：组件联动

```
作为：前端开发者
我想：配置按钮点击时修改其他组件的样式
以便：实现简单的交互逻辑

验收标准：
- 可以选择触发组件和事件
- 可以选择目标组件和要修改的属性
- 可以设置过渡动画时长
- 联动效果实时生效
```

#### 用户故事 4：动态数据

```
作为：数据分析师
我想：绑定图表到 API 数据源
以便：展示实时数据

验收标准：
- 可以配置 API 地址和请求方式
- 可以设置定时刷新间隔
- 数据格式自动映射到图表
- 请求失败时有错误提示
```

---

## 4. 界面设计

### 4.1 布局结构

```
┌─────────────────────────────────────────────────────────────┐
│  Toolbar（工具栏）                                           │
│  [JSON] [导入] [导出] [撤销] [重做] [预览] [保存] [清空]       │
└─────────────────────────────────────────────────────────────┘
┌──────────┬───────────────────────────────┬──────────────────┐
│          │                               │                  │
│  Left    │                               │   Right          │
│  Sidebar │         Canvas（画布）         │  Sidebar         │
│  组件列表  │                               │  属性面板         │
│          │                               │                  │
│  - 文本   │      ┌───────────┐           │  - 样式          │
│  - 图片   │      │ Component │           │  - 动画          │
│  - 按钮   │      │           │           │  - 事件          │
│  - ...    │      └───────────┘           │                  │
│          │                               │                  │
└──────────┴───────────────────────────────┴──────────────────┘
```

### 4.2 颜色主题

**亮色模式：**

- 背景色：#fff（白色）
- 主色调：#409EFF（蓝色）
- 文字色：#606266（深灰）
- 边框色：#DCDFE6（浅灰）

**暗色模式：**

- 背景色：#1e1e1e（深黑）
- 主色调：#70c0ff（亮蓝）
- 文字色：#e0e0e0（浅灰）
- 边框色：#4c4c4c（中灰）

---

## 5. 技术栈

### 5.1 前端框架

- **Vue 3.4+** - 渐进式 JavaScript 框架
- **TypeScript 5.x** - 类型安全的 JavaScript 超集
- **Vuex 4** - 状态管理
- **Vue Router 4** - 路由管理

### 5.2 UI 组件库

- **Naive UI 2.x** - Vue 3 组件库

### 5.3 可视化与图形

- **ECharts 5.x** - 图表库
- **vue-echarts** - ECharts Vue 组件

### 5.4 工具库

- **mitt** - 事件总线
- **ace-builds** - 代码编辑器
- **html-to-image** - DOM 转图片
- **nanoid** - 唯一 ID 生成

### 5.5 样式

- **SCSS** - CSS 预处理器
- **CSS Variables** - 主题变量

---

## 6. 数据模型

### 6.1 组件数据结构

```typescript
interface ComponentData {
  id: string // 唯一标识
  component: string // 组件类型
  label: string // 显示名称
  icon?: string // 图标
  propValue?: any // 组件值
  style: ComponentStyle // 样式对象
  animations?: ComponentAnimation[] // 动画列表
  events?: Record<string, any> // 事件配置
  request?: ComponentRequest // 接口请求配置
  linkage?: ComponentLinkage // 联动配置
  collapseName?: string // 折叠面板状态
  groupStyle?: any // 组合样式
  isLock?: boolean // 是否锁定
}

interface ComponentStyle {
  width?: number
  height?: number
  top?: number
  left?: number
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
}
```

### 6.2 画布配置

```typescript
interface CanvasStyleData {
  width: number // 画布宽度（默认 1200px）
  height: number // 画布高度（默认 740px）
  scale: number // 缩放比例（默认 100%）
  color: string // 默认文字颜色
  opacity: number // 默认透明度
  background: string // 背景色
  fontSize: number // 默认字体大小
}
```

### 6.3 存储结构

```typescript
interface EditorState {
  componentData: ComponentData[] // 组件列表
  curComponent: ComponentData | null // 当前选中组件
  curComponentIndex: number | null // 当前组件索引
  canvasStyleData: CanvasStyleData // 画布配置
  editor: HTMLElement | null // 编辑器元素
  isClickComponent: boolean // 是否点击组件
  rightList: boolean // 右侧面板显示状态
  isDarkMode: boolean // 暗色模式
  isInEdiotr: boolean // 是否在编辑器中
  snapshotData: ComponentData[][] // 历史快照
  snapshotIndex: number // 当前快照索引
  menuTop: number // 右键菜单 Y 坐标
  menuLeft: number // 右键菜单 X 坐标
  menuShow: boolean // 右键菜单显示状态
}
```

---

## 7. 接口规范

### 7.1 数据导入/导出

**导出格式：**

```json
{
  "componentData": [...],
  "canvasStyleData": {...}
}
```

**导入验证：**

- 检查 JSON 格式有效性
- 验证必要字段存在
- 类型检查

---

## 8. 测试策略

### 8.1 单元测试

- 工具函数测试
- Store mutations 测试
- 组件逻辑测试

### 8.2 集成测试

- 拖拽流程测试
- 撤销/重做测试
- 组合/拆分测试

### 8.3 手动测试清单

- [ ] 所有组件类型都能正常拖拽和渲染
- [ ] 所有样式属性都能正常修改和预览
- [ ] 撤销/重做功能正常
- [ ] 复制/粘贴/剪切功能正常
- [ ] 组合/拆分功能正常
- [ ] 动画配置和预览正常
- [ ] 导出/导入 JSON 正常
- [ ] 暗色/亮色主题切换正常

---

## 9. 发布计划

### 9.1 版本规划

**v2.0.0（当前）**

- TypeScript 迁移完成
- 所有基础功能稳定
- 修复已知 Bug

### 9.2 后续版本（可选）

**v2.1.0**

- 支持更多图表类型
- 支持自定义组件注册
- 支持模板库

**v2.2.0**

- 支持页面模板
- 支持版本管理
- 支持协作编辑

---

## 10. 附录

### 10.1 快捷键列表

| 快捷键       | 功能             |
| ------------ | ---------------- |
| Ctrl + C     | 复制组件         |
| Ctrl + V     | 粘贴组件         |
| Ctrl + X     | 剪切组件         |
| Ctrl + Z     | 撤销             |
| Ctrl + Y     | 重做             |
| Delete       | 删除组件         |
| ↑↓←→         | 微调位置（1px）  |
| Shift + ↑↓←→ | 调整位置（10px） |

### 10.2 术语表

- **画布（Canvas）**：页面编辑区域
- **组件（Component）**：可拖拽的页面元素
- **属性（Attr）**：组件的配置项
- **联动（Linkage）**：组件间的交互关系
- **快照（Snapshot）**：历史记录
- **组合（Group）**：多个组件的组合体

---

**文档版本：** v1.0  
**最后更新：** 2026-03-17  
**作者：** AI Assistant

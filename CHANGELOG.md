# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- **TypeScript 迁移完成**
  - 将项目从 JavaScript 完全迁移到 TypeScript
  - 所有 47 个 Vue 组件添加 TypeScript 支持
  - 所有 33 个工具函数添加类型定义
  - 所有 10 个 Store 模块类型化
  - 创建核心类型定义（ComponentData, EditorState 等）
  - 添加 TypeScript 配置文件（tsconfig.json, tsconfig.node.json）
  - 更新 ESLint 配置支持 TypeScript

### Fixed

- **UI 修复**

  - 修复右侧属性面板无法滚动的问题（添加 `overflow-y: auto`）
  - 修复右侧属性面板表单内容对齐方式，统一改为左对齐

- **TypeScript 迁移修复**

  - 修复 webpack entry 配置指向 main.ts
  - 修复所有 TypeScript 类型错误
  - 修复 Vue 3 Options API 类型问题
  - 修复 Store 模块类型定义

- **空值访问错误修复**

  - 修复 `MarkLine.vue` 中 `lines` ref 访问导致的空值错误
  - 修复 `Shape.vue` 中 `curComponent.style` 空值访问错误
  - 修复 `Editor/index.vue` 中 `component.style` 空值访问错误
  - 修复 `store/index.ts` 中 `setShapeStyle` 和 `setShapeSingleStyle` 空值检查
  - 修复 `store/compose.ts` 中组合/拆分功能的空值检查
  - 修复 `store/align.ts` 中对齐功能的空值检查
  - 修复 `utils/style.ts` 中 `getComponentRotatedStyle` 等函数的参数检查
  - 修复 `utils/decomposeComponent.ts` 中的空值检查
  - 修复 `Linkage.vue` 和 `OnEvent.vue` 中的空值访问
  - 修复 `CommonAttr.vue` 和 `VChart/Attr.vue` 中的空值访问

- **布局抖动修复**

  - 修复选中/取消选中组件时的页面抖动问题
  - 使用 `box-shadow` 替代 `outline` 避免布局变化
  - 使用 `visibility: hidden` 替代 `v-show` 保持元素占位
  - 修复 Toolbar 对齐按钮显示/隐藏导致的抖动
  - 添加 `min-height` 固定 Toolbar 高度
  - 清理 Home.vue 中重复的样式定义

- **文档完善**
  - 添加完整的需求文档（PRD.md），包含功能需求、用户故事、数据模型等
  - 添加开发文档（DEVELOPMENT.md），包含架构说明、模块详解、开发规范等

## [2.0.0] - 2026-03-16

### Added

- Vue 3 feature flags in `vue.config.js` to eliminate console warnings
- Drag and drop support with scale awareness for canvas components
- `user-select: none` and `-webkit-user-drag: element` CSS properties to component list items

### Fixed

- **Drag and Drop Issues**

  - Fixed eventBus migration from Vue 2 `$on/$off/$emit` to mitt `on/off/emit`
  - Fixed component placement offset when dragging from left sidebar to canvas
  - Fixed component dragging offset during mouse move with canvas scale
  - Fixed drag start event binding on individual component items instead of parent container
  - Removed CSS transition delay that caused 1-second unresponsive period after page refresh
  - Fixed `n-input-number` type validation by providing default value of 0

- **Component Rendering Issues**

  - Fixed `component.style` undefined error in `handleDrop` method
  - Fixed `[object Promise]` display issue by converting async component imports to synchronous
  - Fixed `this.$set is not a function` error by using direct property assignment
  - Fixed `element.style` undefined error in VText component with optional chaining

- **UI Positioning Issues**

  - Fixed `show-list` button positioning by changing `margin-left` to `left` for absolute positioning
  - Fixed right button position from `right: 0; margin-right: 288px` to `right: 288px`
  - Fixed button positioning when left/right panels are collapsed

- **Event Handling**
  - Added `emits` option declarations to components using `v-model`
  - Fixed Modal component `v-model` event declaration
  - Fixed AnimationSettingModal, AceEditor, Preview, VText component emits

### Changed

- **MAJOR**: Migrated from Element Plus to Naive UI
  - Replaced all Element Plus components with Naive UI equivalents
  - Updated component names: `el-*` → `n-*`
  - Migrated form components, buttons, dialogs, tabs, and more
  - Updated styling to match Naive UI structure

### Breaking Changes

- **UI Library**: Completely replaced Element Plus with Naive UI
  - Component API changes (e.g., `v-model` → `v-model:value` for some components)
  - Different theming approach using CSS variables
  - Updated icon system to use `@vicons/ionicons5`

### Technical Details

#### Component Mappings

| Element Plus       | Naive UI          |
| ------------------ | ----------------- |
| `el-button`        | `n-button`        |
| `el-input`         | `n-input`         |
| `el-form`          | `n-form`          |
| `el-form-item`     | `n-form-item`     |
| `el-select`        | `n-select`        |
| `el-option`        | `n-option`        |
| `el-tabs`          | `n-tabs`          |
| `el-tab-pane`      | `n-tab-pane`      |
| `el-switch`        | `n-switch`        |
| `el-dialog`        | `n-modal`         |
| `el-collapse`      | `n-collapse`      |
| `el-collapse-item` | `n-collapse-item` |
| `el-color-picker`  | `n-color-picker`  |
| `el-input-number`  | `n-input-number`  |
| `el-tag`           | `n-tag`           |
| `el-checkbox`      | `n-checkbox`      |
| `el-dropdown`      | `n-dropdown`      |
| `el-upload`        | `n-upload`        |
| `el-scrollbar`     | `n-scrollbar`     |
| `this.$message`    | `window.$message` |

#### Files Modified

- `package.json`: Removed `element-plus`, added `naive-ui`
- `src/main.js`: Updated to use Naive UI and create global message API
- All Vue components in `src/components/` and `src/custom-component/`
- `src/styles/global.scss` and `src/styles/dark.scss`: Updated CSS selectors
- `src/utils/request.js` and `src/utils/toast.js`: Updated message handling

### Added

- Global message API using `createDiscreteApi` from Naive UI
- New migration plan documentation in `docs/plans/`

### Fixed

- Vue 3 compatibility issues with component registration
- Optional chaining (`?.`) for null safety in component property access
- ESLint warnings about reserved HTML component names

## [1.0.0] - Previous

- Initial release with Vue 3 and Element Plus

# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0] - 2026-03-16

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

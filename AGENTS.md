# AGENTS.md - Coding Guidelines for AI Agents

> Project: visual-drag-demo - A Vue 2 low-code platform with drag-and-drop page generation

## Build & Development Commands

```bash
# Development server
npm run dev

# Production build
npm run build

# Lint with auto-fix
npm run lint

# Format with Prettier
npm run format

# Git hooks (prepare)
npm run prepare
```

**Note:** No test framework is configured in this project.

## Code Style Guidelines

### JavaScript/Vue Style

- **Quotes**: Single quotes (`'`) for strings
- **Semicolons**: Do NOT use semicolons
- **Line width**: 120 characters
- **Indentation**: 2 spaces (no tabs)
- **Trailing commas**: Always add trailing commas
- **Line endings**: LF (`\n`)

### Naming Conventions

- **Components**: PascalCase (e.g., `Toolbar.vue`, `ComponentList.vue`)
- **Files**: PascalCase for components, camelCase for utilities
- **Variables**: camelCase
- **Constants**: Use regular camelCase (not SCREAMING_SNAKE_CASE)
- **Vuex mutations/actions**: camelCase (e.g., `setCurComponent`, `recordSnapshot`)

### Import Organization

Order imports as follows:

1. Third-party libraries (Vue, Vuex, Element UI)
2. Internal utilities (`@/utils/*`)
3. Components (`@/components/*`)
4. Store modules or other internal modules

```javascript
import { mapState } from 'vuex'
import toast from '@/utils/toast'
import Preview from '@/components/Editor/Preview'
import { commonStyle } from '@/custom-component/component-list'
```

### Vue Component Structure

Use **Vue 2 Options API** (NOT Composition API):

```vue
<template>
  <!-- Template content -->
</template>

<script>
export default {
  components: {
    /* ... */
  },
  data() {
    return {
      /* ... */
    }
  },
  computed: {
    /* ... */
  },
  created() {
    /* ... */
  },
  methods: {
    /* ... */
  },
}
</script>

<style lang="scss" scoped>
/* Component styles */
</style>
```

### ESLint Rules (Relaxed from Airbnb)

The following rules are disabled (overridden from Airbnb):

- `no-console` - Console logs are allowed
- `no-shadow` - Shadow variables allowed
- `no-unused-vars` - Shows warnings only
- `no-param-reassign` - Parameter reassignment allowed
- `prefer-const` - Not enforced
- `import/order` - Import order not enforced
- `vue/multi-word-component-names` - Single-word component names allowed
- `vue/no-mutating-props` - Props mutation allowed
- `no-underscore-dangle` - Leading underscores allowed
- `no-nested-ternary` - Nested ternaries allowed
- `no-return-assign` - Return assignments allowed

### Error Handling

Use `try/catch` for JSON parsing and async operations. Use `this.$message` from Element UI for user feedback.

### State Management

Use Vuex with namespaced modules. Access state with `mapState` and commit mutations directly.

### CSS/Styling

- Use SCSS (`lang="scss"`)
- Use scoped styles by default
- CSS variables are defined for theming (e.g., `--main-bg-color`, `--text-color`)

### Project Structure

```
src/
├── components/          # Vue components
│   ├── Editor/         # Editor-specific components
│   └── ...
├── custom-component/   # Draggable component definitions
├── store/              # Vuex store modules
├── utils/              # Utility functions
├── views/              # Page views
├── App.vue
└── main.js
```

### Key Dependencies

- Vue 2.7.14 (Options API)
- Vuex 3.6.2
- Vue Router 3.5.1
- Element UI 2.14.1
- ECharts 5.4.1
- html-to-image 1.9.0

### Custom Component Pattern

Each draggable component has:

- `Component.vue` - The component itself
- `Attr.vue` - Attribute editor panel
- Registered in `src/custom-component/component-list.js`

### Git Workflow

- Husky pre-commit hooks run linting and formatting
- lint-staged processes staged files only
- No specific branch naming conventions enforced

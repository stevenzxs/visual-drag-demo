<template>
  <div class="component-list">
    <!-- 基础组件库 -->
    <div class="category-section">
      <div class="category-header" @click="toggleBasic">
        <span class="arrow" :class="{ expanded: basicExpanded }">▶</span>
        <span class="category-title">基础组件库</span>
      </div>
      <div v-show="basicExpanded" class="category-content">
        <div
          v-for="(item, index) in basicComponents"
          :key="'basic-' + index"
          class="list-item"
          draggable
          :data-index="getOriginalIndex(item)"
          @dragstart="handleDragStart"
        >
          <span v-if="item.icon.substr(0, 2) === 'el'" :class="item.icon"></span>
          <span v-else class="iconfont" :class="'icon-' + item.icon"></span>
          <span class="item-label">{{ item.label }}</span>
        </div>
      </div>
    </div>

    <!-- 高级组件库 -->
    <div class="category-section">
      <div class="category-header" @click="toggleAdvanced">
        <span class="arrow" :class="{ expanded: advancedExpanded }">▶</span>
        <span class="category-title">高级组件库</span>
      </div>
      <div v-show="advancedExpanded" class="category-content">
        <div
          v-for="(item, index) in advancedComponents"
          :key="'advanced-' + index"
          class="list-item"
          draggable
          :data-index="getOriginalIndex(item)"
          @dragstart="handleDragStart"
        >
          <span v-if="item.icon.substr(0, 2) === 'el'" :class="item.icon"></span>
          <span v-else class="iconfont" :class="'icon-' + item.icon"></span>
          <span class="item-label">{{ item.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import componentList from '@/custom-component/component-list'

export default {
  data(): {
    componentList: any[]
    basicExpanded: boolean
    advancedExpanded: boolean
  } {
    return {
      componentList: componentList as any[],
      basicExpanded: true,
      advancedExpanded: false,
    }
  },
  computed: {
    basicComponents() {
      return this.componentList.filter((item) => item.category === 'basic')
    },
    advancedComponents() {
      return this.componentList.filter((item) => item.category === 'advanced')
    },
  },
  methods: {
    handleDragStart(e: DragEvent): void {
      const target = e.target as HTMLElement
      e.dataTransfer?.setData('index', target.dataset.index || '')
    },
    toggleBasic() {
      this.basicExpanded = !this.basicExpanded
    },
    toggleAdvanced() {
      this.advancedExpanded = !this.advancedExpanded
    },
    getOriginalIndex(item: any) {
      return this.componentList.indexOf(item)
    },
  },
}
</script>

<style lang="scss" scoped>
.component-list {
  opacity: 1;
  height: 65%;
  padding: 8px;
  overflow-y: auto;

  .category-section {
    margin-bottom: 8px;
  }

  .category-header {
    display: flex;
    align-items: center;
    padding: 8px 12px;
    background-color: #f5f7fa;
    border: 1px solid #e4e7ed;
    border-radius: 4px;
    cursor: pointer;
    user-select: none;
    transition: background-color 0.3s;

    &:hover {
      background-color: #e4e7ed;
    }

    .arrow {
      margin-right: 8px;
      font-size: 12px;
      transition: transform 0.3s;

      &.expanded {
        transform: rotate(90deg);
      }
    }

    .category-title {
      font-size: 14px;
      font-weight: 500;
      color: #303133;
    }
  }

  .category-content {
    padding: 8px 4px;
    display: grid;
    grid-gap: 10px;
    grid-template-columns: repeat(2, 1fr);
  }

  .list-item {
    width: 100%;
    height: 40px;
    border: 1px solid #ddd;
    cursor: grab;
    text-align: center;
    padding: 2px 5px;
    display: flex;
    align-items: center;
    justify-content: center;
    user-select: none;
    -webkit-user-drag: element;
    background-color: #fff;
    border-radius: 4px;
    transition: all 0.3s;

    &:hover {
      border-color: #409eff;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    &:active {
      cursor: grabbing;
    }

    .iconfont {
      margin-right: 4px;
      font-size: 16px;
    }

    .item-label {
      font-size: 12px;
      color: #606266;
    }

    .icon-wenben,
    .icon-biaoge {
      font-size: 14px;
    }

    .icon-tupian {
      font-size: 12px;
    }
  }
}
</style>

<template>
  <n-collapse-item title="组件联动（预览生效）" name="linkage" class="linkage-container">
    <n-form>
      <div v-for="(item, index) in linkage.data" :key="index" class="linkage-component">
        <div class="component-header">
          <span class="arrow">▶</span>
          <span class="component-title">联动组件 {{ index + 1 }}</span>
          <div class="div-guanbi" @click.stop="deleteLinkageData(index)">
            <span class="iconfont icon-guanbi"></span>
          </div>
        </div>
        <div class="component-content">
          <n-select
            v-model:value="item.id"
            placeholder="请选择联动组件"
            :options="componentData.map((c, i) => ({ label: c.label, value: c.id, index: i }))"
            @update:value="(val, option) => onEnter(option.index)"
            @blur="onOut"
          >
          </n-select>
          <n-select v-model:value="item.event" placeholder="请选择监听事件" :options="eventOptions" />
          <div class="attr-label">事件触发时，当前组件要修改的属性</div>
          <div class="attr-container">
            <div v-for="(e, i) in item.style" :key="i" class="attr-item">
              <div class="attr-name">{{ styleMap[e.key] || '选择属性' }}</div>
              <n-select
                v-model:value="e.key"
                :options="
                  Object.keys(curComponent?.style || {}).map((attr) => ({ label: styleMap[attr], value: attr }))
                "
                @update:value="e.value = ''"
              />
              <n-color-picker v-if="isIncludesColor(e.key)" v-model:value="e.value" show-alpha></n-color-picker>
              <n-select v-else-if="selectKey.includes(e.key)" v-model:value="e.value" :options="optionMap[e.key]" />
              <n-input-number
                v-else
                :value="Number(e.value)"
                placeholder="请输入"
                @update:value="(val) => (e.value = val)"
              />
              <span class="iconfont icon-shanchu" @click="deleteData(item.style, i as number)"></span>
            </div>
          </div>
          <n-button class="add-attr-btn" @click="addAttr(item.style)">添加属性</n-button>
        </div>
      </div>
      <n-button class="add-component-btn" @click="addComponent">添加组件</n-button>
      <div class="duration-section">
        <p class="duration-label">过渡时间（秒）</p>
        <n-input
          :value="String(linkage.duration)"
          class="input-duration"
          placeholder="请输入"
          @update:value="(val) => (linkage.duration = Number(val))"
        />
      </div>
    </n-form>
  </n-collapse-item>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { styleMap, optionMap, selectKey } from '@/utils/attr'
import type { ComponentData, ComponentStyle } from '@/types/component'

export default defineComponent({
  data(): {
    optionMap: Record<string, { label: string; value: string }[]>
    selectKey: string[]
    styleMap: Record<string, string>
    eventOptions: { label: string; value: string }[]
    oldOpacity: string
    oldBackgroundColor: string
  } {
    return {
      optionMap,
      selectKey,
      styleMap,
      eventOptions: [
        { label: '点击', value: 'v-click' },
        { label: '悬浮', value: 'v-hover' },
      ],
      oldOpacity: '',
      oldBackgroundColor: '',
    }
  },
  computed: {
    linkage(): {
      duration: number
      data: Array<{ id: string; label: string; event: string; style: Array<{ key: string; value: any }> }>
    } {
      return this.$store.state.curComponent?.linkage || { duration: 0, data: [] }
    },
    componentData(): ComponentData[] {
      return this.$store.state.componentData
    },
    curComponent(): ComponentData | null {
      return this.$store.state.curComponent
    },
  },
  methods: {
    onEnter(index: number) {
      const component = this.componentData[index]
      if (!component || !component.style) return
      this.oldOpacity = component.style.opacity || ''
      this.oldBackgroundColor = component.style.backgroundColor || ''
      component.style.opacity = '.3'
      component.style.backgroundColor = '#409EFF'
    },

    onOut(index: number) {
      const component = this.componentData[index]
      if (!component || !component.style) return
      component.style.opacity = this.oldOpacity
      component.style.backgroundColor = this.oldBackgroundColor
    },

    isIncludesColor(str: string) {
      return str.toLowerCase().includes('color')
    },

    addAttr(style: Array<{ key: string; value: any }>) {
      style.push({ key: '', value: '' })
    },

    addComponent() {
      this.linkage.data.push({
        id: '',
        label: '',
        event: '',
        style: [{ key: '', value: '' }],
      })
    },

    deleteData(style: Array<{ key: string; value: any }>, index: number) {
      style.splice(index, 1)
    },

    deleteLinkageData(index: number) {
      this.linkage.data.splice(index, 1)
    },
  },
})
</script>

<style lang="scss" scoped>
.linkage-container {
  :deep(.n-collapse-item__content) {
    padding: 8px 4px;
    background-color: #fff;
  }

  .linkage-component {
    margin-bottom: 8px;
    border: 1px solid #e4e7ed;
    border-radius: 4px;
    overflow: hidden;

    &:last-child {
      margin-bottom: 0;
    }

    .component-header {
      display: flex;
      align-items: center;
      padding: 8px 12px;
      background-color: #f5f7fa;
      border-bottom: 1px solid #e4e7ed;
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
      }

      .component-title {
        font-size: 14px;
        font-weight: 500;
        color: #303133;
      }

      .div-guanbi {
        margin-left: auto;
        cursor: pointer;
        color: #606266;
        transition: color 0.3s;

        &:hover {
          color: #409eff;
        }

        .iconfont {
          font-size: 12px;
        }
      }
    }

    .component-content {
      padding: 8px 4px;

      .n-select {
        margin-bottom: 8px;
        width: 100%;

        &:last-of-type {
          margin-bottom: 0;
        }

        .n-base-selection {
          min-height: 32px;
          font-size: 12px;
        }
      }

      .attr-label {
        padding: 8px 12px;
        background-color: #f5f7fa;
        border: 1px solid #e4e7ed;
        border-radius: 4px;
        font-size: 14px;
        font-weight: 500;
        color: #303133;
        cursor: pointer;
        user-select: none;
        transition: background-color 0.3s;
        margin: 10px 0 8px;
        text-align: left;

        &:hover {
          background-color: #e4e7ed;
        }
      }

      .attr-container {
        display: flex;
        flex-direction: column;
        gap: 8px;

        .attr-item {
          width: 100%;
          min-height: 70px;
          height: auto;
          border: 1px solid #ddd;
          border-radius: 4px;
          background-color: #fff;
          padding: 4px;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          cursor: pointer;
          transition: all 0.3s;
          user-select: none;
          position: relative;

          &:hover {
            border-color: #409eff;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          }

          &:active {
            cursor: grabbing;
          }

          .attr-name {
            font-size: 10px;
            font-weight: 500;
            color: #606266;
            margin-bottom: 2px;
            line-height: 1.2;
            text-align: center;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .n-select,
          .n-color-picker,
          .n-input-number {
            width: 100%;
            margin-bottom: 2px;

            &:last-child {
              margin-bottom: 0;
            }
          }

          .n-color-picker .n-color-picker-trigger {
            height: 16px;
          }

          .n-input-number .n-input__input-el {
            text-align: center;
            font-size: 11px;
            padding: 0 2px;
            height: 16px;
          }

          .n-base-selection {
            min-height: 16px;
            font-size: 11px;
          }

          .icon-shanchu {
            position: absolute;
            top: 2px;
            right: 2px;
            font-size: 10px;
            color: #909399;
            cursor: pointer;
            padding: 2px;

            &:hover {
              color: #f56c6c;
            }
          }
        }
      }

      .add-attr-btn {
        margin: 8px 0 4px;
        width: 100%;
        height: 32px;
        font-size: 12px;
      }
    }
  }

  .add-component-btn {
    margin: 10px 0;
    width: 100%;
    height: 40px;
    font-size: 13px;
    font-weight: 500;
    border: 1px solid #ddd;
    background-color: #fff;
    border-radius: 4px;
    transition: all 0.3s;
    cursor: pointer;
    user-select: none;

    &:hover {
      border-color: #409eff;
      color: #409eff;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    &:active {
      cursor: grabbing;
    }
  }

  .duration-section {
    margin-top: 10px;
    padding: 8px;
    background-color: #f5f7fa;
    border: 1px solid #e4e7ed;
    border-radius: 4px;

    .duration-label {
      font-size: 12px;
      font-weight: 500;
      color: #303133;
      margin: 0 0 6px;
    }

    .input-duration {
      width: 100%;

      .n-input__input-el {
        height: 32px;
      }
    }
  }
}
</style>

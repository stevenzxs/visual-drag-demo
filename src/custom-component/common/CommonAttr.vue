<template>
  <div v-if="curComponent?.style" class="v-common-attr" @mousedown="setInitial(curComponent.style)">
    <n-collapse v-model:expanded-names="activeNames" accordion @update:expanded-names="onChange">
      <n-collapse-item title="通用样式" name="style">
        <n-form>
          <n-form-item v-for="({ key, label }, index) in styleKeys" :key="index" :label="label">
            <n-color-picker
              v-if="isIncludesColor(key)"
              v-model:value="curComponent.style[key]"
              show-alpha
            ></n-color-picker>
            <n-select
              v-else-if="selectKey.includes(key)"
              v-model:value="curComponent.style[key]"
              :options="optionMap[key]"
            />
            <n-input-number
              v-else-if="key == 'fontSize' && curComponent?.component == 'VText'"
              v-model:value="curComponent.style[key]"
              style="width: 100%"
              @update:value="setFontSize()"
            />
            <n-input-number
              v-else
              :value="curComponent.style[key] || 0"
              style="width: 100%"
              @update:value="(val) => (curComponent.style[key] = val)"
            />
          </n-form-item>
        </n-form>
      </n-collapse-item>
      <ImageSource v-if="curComponent?.component === 'Picture'"></ImageSource>
      <IconSource v-if="curComponent?.component === 'SVGIcon'"></IconSource>
      <Request v-if="curComponent?.request"></Request>
      <Linkage v-if="curComponent?.linkage"></Linkage>
    </n-collapse>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import {
  styleData,
  textAlignOptions,
  borderStyleOptions,
  verticalAlignOptions,
  selectKey,
  optionMap,
} from '@/utils/attr'
import Request from './Request.vue'
import Linkage from './Linkage.vue'
import ImageSource from './ImageSource.vue'
import IconSource from './IconSource.vue'
import type { ComponentData } from '@/types/component'

export default defineComponent({
  components: { Request, Linkage, ImageSource, IconSource },
  data(): {
    optionMap: Record<string, { label: string; value: string }[]>
    styleData: { key: string; label: string }[]
    textAlignOptions: { label: string; value: string }[]
    borderStyleOptions: { label: string; value: string }[]
    verticalAlignOptions: { label: string; value: string }[]
    selectKey: string[]
    activeNames: string[]
    initialStyle?: Record<string, any>
  } {
    return {
      optionMap,
      styleData,
      textAlignOptions,
      borderStyleOptions,
      verticalAlignOptions,
      selectKey,
      activeNames: [],
    }
  },
  computed: {
    styleKeys(): { key: string; label: string }[] {
      if (this.curComponent?.style) {
        const curComponentStyleKeys = Object.keys(this.curComponent.style)
        return this.styleData.filter((item) => curComponentStyleKeys.includes(item.key))
      }

      return []
    },
    curComponent(): ComponentData | null {
      return this.$store.state.curComponent
    },
  },
  watch: {
    curComponent() {
      this.activeNames = this.curComponent?.collapseName ? [this.curComponent.collapseName] : []
    },
  },
  created() {
    this.activeNames = this.curComponent?.collapseName ? [this.curComponent.collapseName] : []
  },
  methods: {
    setInitial(style: Record<string, any>) {
      this.initialStyle = JSON.parse(JSON.stringify(style))
    },
    setFontSize() {
      const proportion = this.curComponent!.style.fontSize! / this.initialStyle!.fontSize
      const updatedStyle = {
        width: parseFloat((proportion * this.initialStyle!.width).toFixed(4)),
        height: parseFloat((proportion * this.initialStyle!.height).toFixed(4)),
        padding: parseFloat((proportion * this.initialStyle!.padding).toFixed(4)),
      }
      this.curComponent!.style = { ...this.curComponent!.style, ...updatedStyle }
      this.$store.commit('setShapeStyle', this.curComponent!.style)
      this.$store.commit('recordSnapshot')
    },
    onChange(names: string[]) {
      this.curComponent!.collapseName = names[0]
    },

    isIncludesColor(str: string) {
      return str.toLowerCase().includes('color')
    },
  },
})
</script>

<style lang="scss">
.v-common-attr {
  padding: 8px;
  max-height: calc(100vh - 200px);
  overflow-y: auto;

  :deep(.n-collapse-item__content) {
    padding: 8px 4px;
    background-color: #fff;
    max-height: 400px;
    overflow-y: auto;
  }

  :deep(.n-form) {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    grid-gap: 10px;

    .n-form-item {
      width: 100%;
      min-height: 40px;
      height: auto;
      margin-bottom: 0;
      border: 1px solid #ddd;
      border-radius: 4px;
      background-color: #fff;
      padding: 2px 5px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      cursor: grab;
      text-align: center;
      user-select: none;
      transition: all 0.3s;

      &:hover {
        border-color: #409eff;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      }

      &:active {
        cursor: grabbing;
      }

      .n-form-item-label {
        font-size: 12px;
        font-weight: 500;
        color: #606266;
        margin-bottom: 2px;
        line-height: 1.2;
        text-align: center;
      }

      .n-form-item-blank {
        min-height: auto;
      }

      .n-input-number,
      .n-select {
        width: 100%;
      }

      .n-color-picker {
        width: 100%;
        position: relative;
        z-index: 1;

        .n-color-picker-trigger {
          width: 100%;
          height: 20px;
          padding: 0 4px;
        }

        .n-color-picker-panel {
          z-index: 100;
        }
      }

      .n-input-number {
        .n-input__input-el {
          text-align: center;
          font-size: 12px;
          padding: 0 2px;
          height: 18px;
        }
      }

      .n-base-selection {
        min-height: 20px;
        font-size: 12px;
      }
    }
  }
}
</style>

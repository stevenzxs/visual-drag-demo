<template>
  <div class="attr-container">
    <p class="title">画布属性</p>
    <n-form style="padding: 20px">
      <n-form-item v-for="(key, index) in Object.keys(options)" :key="index" :label="options[key]">
        <n-color-picker v-if="isIncludesColor(key)" v-model:value="canvasStyleData[key]" show-alpha></n-color-picker>
        <n-input-number v-else v-model:value="canvasStyleData[key]" style="width: 100%" />
      </n-form-item>
    </n-form>
  </div>
</template>

<script lang="ts">
import { mapState } from 'vuex'
import type { CanvasStyleData } from '@/types/component'
import type { EditorState } from '@/types/store'

interface OptionsMap {
  [key: string]: string
}

export default {
  data(): {
    options: OptionsMap
  } {
    return {
      options: {
        color: '颜色',
        opacity: '不透明度',
        backgroundColor: '背景色',
        fontSize: '字体大小',
      },
    }
  },
  computed: {
    ...mapState({
      canvasStyleData: (state: EditorState): CanvasStyleData => state.canvasStyleData,
    }),
  },
  methods: {
    isIncludesColor(str: string): boolean {
      return str.toLowerCase().includes('color')
    },
  },
}
</script>

<style lang="scss">
.attr-container {
  .title {
    text-align: center;
    margin-bottom: 10px;
    height: 40px;
    line-height: 40px;
    border-bottom: 2px solid #e4e7ed;
    font-size: 14px;
    font-weight: 500;
    color: var(--text-color);
  }
}
</style>

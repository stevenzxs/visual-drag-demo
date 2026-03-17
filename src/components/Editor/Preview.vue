<template>
  <div ref="container" class="bg">
    <n-button v-if="!isScreenshot" class="close" @click="close">关闭</n-button>
    <n-button v-else class="close" @click="htmlToImage">确定</n-button>
    <div class="canvas-container">
      <div
        class="canvas"
        :style="{
          ...getCanvasStyle(canvasStyleData),
          width: changeStyleWithScale(canvasStyleData.width) + 'px',
          height: changeStyleWithScale(canvasStyleData.height) + 'px',
        }"
      >
        <ComponentWrapper v-for="(item, index) in copyData" :key="index" :config="item" />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { getCanvasStyle } from '@/utils/style'
import { changeStyleWithScale } from '@/utils/translate'
import ComponentWrapper from './ComponentWrapper.vue'
import { deepCopy } from '@/utils/utils'
import { toPng } from 'html-to-image'
import type { ComponentData, CanvasStyleData } from '@/types'

export default defineComponent({
  components: { ComponentWrapper },
  props: {
    isScreenshot: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['close'],
  data() {
    return {
      copyData: [] as ComponentData[],
    }
  },
  computed: {
    componentData(): ComponentData[] {
      return (this.$store.state as any).componentData
    },
    canvasStyleData(): CanvasStyleData {
      return (this.$store.state as any).canvasStyleData
    },
  },
  created() {
    this.copyData = deepCopy(this.componentData)
  },
  methods: {
    getCanvasStyle,
    changeStyleWithScale,

    close(): void {
      this.$emit('close')
    },

    htmlToImage(): void {
      const canvas = (this.$refs.container as HTMLElement).querySelector('.canvas') as HTMLElement
      toPng(canvas)
        .then((dataUrl) => {
          const a = document.createElement('a')
          a.setAttribute('download', 'screenshot')
          a.href = dataUrl
          a.click()
        })
        .catch((error) => {
          console.error('oops, something went wrong!', error)
        })
        .finally(this.close)
    },
  },
})
</script>

<style lang="scss" scoped>
.bg {
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  position: fixed;
  background: rgb(0, 0, 0, 0.5);
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: auto;
  padding: 20px;

  .canvas-container {
    width: calc(100% - 40px);
    height: calc(100% - 120px);
    overflow: auto;

    .canvas {
      background: #fff;
      position: relative;
      margin: auto;
    }
  }

  .close {
    position: absolute;
    right: 20px;
    top: 20px;
  }
}
</style>

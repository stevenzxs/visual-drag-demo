<template>
  <div style="overflow: hidden; width: 100%; height: 100%" @dblclick="handleDoubleClick">
    <canvas v-if="hasImage" ref="canvas"></canvas>
    <div v-else class="empty-placeholder">
      <div class="placeholder-content">
        <svg class="placeholder-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2" />
          <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
          <path
            d="M3 15L8 10L13 15L18 10L21 13V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V15Z"
            fill="currentColor"
            fill-opacity="0.3"
            stroke="currentColor"
            stroke-width="2"
          />
        </svg>
      </div>
    </div>
    <input ref="fileInput" type="file" accept="image/*" style="display: none" @change="handleFileChange" />
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue'
import OnEvent from '../common/OnEvent.vue'
import type { ComponentData } from '@/types/component'
import { readImageFile, getFileFromEvent } from '@/utils/fileUtils'

export default {
  extends: OnEvent,
  props: {
    propValue: {
      type: Object as PropType<{ url: string; flip: { vertical: boolean; horizontal: boolean } }>,
      required: true,
      default: () => ({}),
    },
    element: {
      type: Object as PropType<ComponentData>,
      default: () => ({}),
    },
  },
  data(): {
    width: number
    height: number
    img: HTMLImageElement | null
    canvas: HTMLCanvasElement | null
    ctx: CanvasRenderingContext2D | null
  } {
    return {
      width: 0,
      height: 0,
      img: null,
      canvas: null,
      ctx: null,
    }
  },
  computed: {
    hasImage(): boolean {
      return !!this.propValue.url
    },
  },
  watch: {
    'element.style.width': function () {
      this.drawImage()
    },
    'element.style.height': function () {
      this.drawImage()
    },
    'propValue.flip.vertical': function () {
      this.mirrorFlip()
    },
    'propValue.flip.horizontal': function () {
      this.mirrorFlip()
    },
    propValue: {
      deep: true,
      handler() {
        this.$nextTick(() => {
          this.canvas = this.$refs.canvas as HTMLCanvasElement
          if (this.canvas) {
            this.ctx = this.canvas.getContext('2d')
          }
          this.drawImage()
        })
      },
    },
  },
  mounted() {
    this.canvas = this.$refs.canvas as HTMLCanvasElement
    if (this.canvas) {
      this.ctx = this.canvas.getContext('2d')
    }
    this.drawImage()
  },
  methods: {
    handleDoubleClick(): void {
      ;(this.$refs.fileInput as HTMLInputElement)?.click()
    },

    async handleFileChange(e: Event): Promise<void> {
      const file = getFileFromEvent(e)
      if (!file) return

      try {
        const url = await readImageFile(file)
        this.$store.commit('setComponentPropValue', {
          propValue: {
            ...this.propValue,
            url,
          },
        })
        this.$store.commit('recordSnapshot')
      } catch (error) {
        window.$message?.error(error instanceof Error ? error.message : '图片读取失败')
      }
    },

    drawImage() {
      if (!this.hasImage || !this.canvas) return

      const { width, height } = this.element.style
      this.canvas.width = width
      this.canvas.height = height

      // 重新创建 img 对象以加载新图片
      this.img = document.createElement('img')
      this.img.src = this.propValue.url
      this.img.onload = () => {
        this.ctx?.drawImage(this.img!, 0, 0, width, height)
        this.mirrorFlip()
      }
    },

    mirrorFlip() {
      if (!this.hasImage || !this.ctx || !this.img) return

      const { vertical, horizontal } = this.propValue.flip
      const { width, height } = this.element.style
      const hvalue = horizontal ? -1 : 1
      const vValue = vertical ? -1 : 1

      // 清除图片
      this.ctx.clearRect(0, 0, width, height)
      // 平移图片
      this.ctx.translate(width / 2 - (width * hvalue) / 2, height / 2 - (height * vValue) / 2)
      // 对称镜像
      this.ctx.scale(hvalue, vValue)
      this.ctx.drawImage(this.img, 0, 0, width, height)
      // 还原坐标点
      this.ctx.setTransform(1, 0, 0, 1, 0, 0)
    },
  },
}
</script>

<style lang="scss" scoped>
.empty-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--placeholder-bg-color, #f5f7fa);
  border: 2px dashed var(--border-color, #dcdfe6);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    border-color: var(--actived-bg-color, #409eff);
    background: var(--actived-bg-color-light, #ecf5ff);
  }
}

.placeholder-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: var(--placeholder-text-color, #909399);
}

.placeholder-icon {
  width: 48px;
  height: 48px;
  opacity: 0.6;
}

.placeholder-text {
  font-size: 14px;
  font-weight: 500;
}
</style>

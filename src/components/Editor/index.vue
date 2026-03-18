<template>
  <div
    id="editor"
    class="editor"
    :class="{ edit: isEdit }"
    :style="{
      ...getCanvasStyle(canvasStyleData),
      width: changeStyleWithScale(canvasStyleData.width) + 'px',
      height: changeStyleWithScale(canvasStyleData.height) + 'px',
    }"
    @contextmenu="handleContextMenu"
    @mousedown="handleMouseDown"
  >
    <!-- 网格线 -->
    <Grid :is-dark-mode="isDarkMode" />

    <!--页面组件列表展示-->
    <Shape
      v-for="(item, index) in componentData"
      :key="item.id"
      :default-style="item.style"
      :style="getShapeStyle(item.style)"
      :active="item.id === (curComponent || {}).id || selectedComponents.some((c) => c.id === item.id)"
      :element="item"
      :index="index"
      :class="{ lock: item.isLock }"
    >
      <component
        :is="item.component"
        v-if="item.component?.startsWith('SVG')"
        :id="'component' + item.id"
        :style="getSVGStyle(item.style)"
        class="component"
        :prop-value="item.propValue"
        :element="item"
        :request="item.request"
      />

      <component
        :is="item.component"
        v-else-if="item.component !== 'VText'"
        :id="'component' + item.id"
        class="component"
        :style="getComponentStyle(item.style)"
        :prop-value="item.propValue"
        :element="item"
        :request="item.request"
      />

      <component
        :is="item.component"
        v-else
        :id="'component' + item.id"
        class="component"
        :style="getComponentStyle(item.style)"
        :prop-value="item.propValue"
        :element="item"
        :request="item.request"
        @input="handleInput"
      />
    </Shape>
    <!-- 右击菜单 -->
    <ContextMenu />
    <!-- 标线 -->
    <MarkLine />
    <!-- 选中区域 -->
    <AreaComponent v-show="isShowArea" :start="start" :width="width" :height="height" />
    <!-- 选择的组件包裹层 -->
    <GroupComponentBox v-if="areaData?.components?.length" v-bind="areaData.style" />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import Shape from './Shape.vue'
import { getStyle, getComponentRotatedStyle, getShapeStyle, getSVGStyle, getCanvasStyle } from '@/utils/style'
import { $, isPreventDrop } from '@/utils/utils'
import ContextMenu from './ContextMenu.vue'
import MarkLine from './MarkLine.vue'
import AreaComponent from './Area.vue'
import GroupComponentBox from './GroupComponentBox.vue'
import eventBus from '@/utils/eventBus'
import Grid from './Grid.vue'
import { changeStyleWithScale } from '@/utils/translate'
import type { ComponentData, ComponentStyle, CanvasStyleData } from '@/types'
import type { Point } from '@/utils/translate'

interface AreaDataState {
  style: {
    left: number
    top: number
    width: number
    height: number
  }
  components: ComponentData[]
}

export default defineComponent({
  components: { Shape, ContextMenu, MarkLine, AreaComponent, Grid, GroupComponentBox },
  props: {
    isEdit: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      editorX: 0,
      editorY: 0,
      start: {
        // 选中区域的起点
        x: 0,
        y: 0,
      } as Point,
      width: 0,
      height: 0,
      isShowArea: false,
      svgFilterAttrs: ['width', 'height', 'top', 'left', 'rotate'],
    }
  },
  computed: {
    componentData(): ComponentData[] {
      return (this.$store.state as any).componentData
    },
    curComponent(): ComponentData | null {
      return (this.$store.state as any).curComponent
    },
    canvasStyleData(): CanvasStyleData {
      return (this.$store.state as any).canvasStyleData
    },
    editor(): HTMLElement | null {
      return (this.$store.state as any).editor
    },
    isDarkMode(): boolean {
      return (this.$store.state as any).isDarkMode
    },
    areaData(): { components: ComponentData[]; style: any } {
      return (this.$store.state as any).areaData
    },
    scale(): number {
      return ((this.$store.state as any).canvasStyleData.scale as number) / 100
    },
    selectedComponents(): ComponentData[] {
      return (this.$store.state as any).selectedComponents
    },
  },
  mounted() {
    // 获取编辑器元素
    this.$store.commit('getEditor')

    eventBus.on('hideArea', () => {
      this.hideArea()
    })
  },
  methods: {
    getShapeStyle,
    getCanvasStyle,
    changeStyleWithScale,

    handleMouseDown(e: MouseEvent): void {
      // 如果没有选中组件 在画布上点击时需要调用 e.preventDefault() 防止触发 drop 事件
      if (!this.curComponent || isPreventDrop((this.curComponent as ComponentData).component)) {
        e.preventDefault()
      }

      this.hideArea()

      // 获取编辑器的位移信息，每次点击时都需要获取一次。主要是为了方便开发时调试用。
      const rectInfo = (this.editor as HTMLElement).getBoundingClientRect()
      this.editorX = rectInfo.x
      this.editorY = rectInfo.y

      const startX = e.clientX
      const startY = e.clientY
      this.start.x = (startX - this.editorX) / this.scale
      this.start.y = (startY - this.editorY) / this.scale
      // 展示选中区域
      this.isShowArea = true

      const move = (moveEvent: MouseEvent) => {
        this.width = Math.abs(moveEvent.clientX - startX) / this.scale
        this.height = Math.abs(moveEvent.clientY - startY) / this.scale
        if (moveEvent.clientX < startX) {
          this.start.x = (moveEvent.clientX - this.editorX) / this.scale
        }

        if (moveEvent.clientY < startY) {
          this.start.y = (moveEvent.clientY - this.editorY) / this.scale
        }
      }

      const up = (upEvent: MouseEvent) => {
        document.removeEventListener('mousemove', move)
        document.removeEventListener('mouseup', up)

        if (upEvent.clientX == startX && upEvent.clientY == startY) {
          this.hideArea()
          return
        }
        this.createGroup()
      }

      document.addEventListener('mousemove', move)
      document.addEventListener('mouseup', up)
    },

    hideArea(): void {
      this.isShowArea = false
      this.width = 0
      this.height = 0

      this.$store.commit('setAreaData', {
        style: {
          left: 0,
          top: 0,
          width: 0,
          height: 0,
        },
        components: [],
      })
    },

    createGroup(): void {
      // 获取选中区域的组件数据
      const areaData = this.getSelectArea()
      if (areaData.length <= 1) {
        this.hideArea()
        return
      }

      // 根据选中区域和区域中每个组件的位移信息来创建 Group 组件
      // 要遍历选择区域的每个组件，获取它们的 left top right bottom 信息来进行比较
      let top = Infinity,
        left = Infinity
      let right = -Infinity,
        bottom = -Infinity
      areaData.forEach((component) => {
        let style: Record<string, number> = {}
        if (component.component == 'Group') {
          ;(component.propValue as ComponentData[]).forEach((item) => {
            const rectInfo = $(`#component${item.id}`).getBoundingClientRect()
            style.left = (rectInfo.left - this.editorX) / this.scale
            style.top = (rectInfo.top - this.editorY) / this.scale
            style.right = (rectInfo.right - this.editorX) / this.scale
            style.bottom = (rectInfo.bottom - this.editorY) / this.scale

            if (style.left < left) left = style.left
            if (style.top < top) top = style.top
            if (style.right > right) right = style.right
            if (style.bottom > bottom) bottom = style.bottom
          })
        } else {
          style = getComponentRotatedStyle(component.style) as unknown as Record<string, number>
        }

        if (style.left < left) left = style.left
        if (style.top < top) top = style.top
        if (style.right > right) right = style.right
        if (style.bottom > bottom) bottom = style.bottom
      })

      this.start.x = left
      this.start.y = top
      this.width = right - left
      this.height = bottom - top

      // 设置选中区域位移大小信息和区域内的组件数据
      this.$store.commit('setAreaData', {
        style: {
          left,
          top,
          width: this.width,
          height: this.height,
        },
        components: areaData,
      })
      this.isShowArea = false // 关闭选框
    },

    getSelectArea(): ComponentData[] {
      const result: ComponentData[] = []
      // 区域起点坐标
      const { x, y } = this.start
      // 计算所有的组件数据，判断是否在选中区域内
      ;(this.componentData as ComponentData[]).forEach((component) => {
        if (component.isLock || !component.style) return

        const { left, top, width, height } = getComponentRotatedStyle(component.style)
        if (x <= left && y <= top && left + width <= x + this.width && top + height <= y + this.height) {
          result.push(component)
        }
      })

      // 返回在选中区域内的所有组件
      return result
    },

    handleContextMenu(e: MouseEvent): void {
      e.stopPropagation()
      e.preventDefault()

      // 获取旋转后的实际位置
      // const targetRect = e.target.getBoundingClientRect();
      const editor = document.querySelector('.editor') as HTMLElement

      const editorRect = editor.getBoundingClientRect()

      // 计算相对编辑器的精确位置（考虑旋转）
      const left = e.clientX - editorRect.left
      const top = e.clientY - editorRect.top

      const adjustedLeft = left > editorRect.width ? editorRect.width : left
      const adjustedTop = top > editorRect.height ? editorRect.height : top
      this.$store.commit('showContextMenu', { top: adjustedTop, left: adjustedLeft })
    },

    getComponentStyle(style: ComponentStyle): Record<string, string | number> {
      return getStyle(style, this.svgFilterAttrs)
    },

    getSVGStyle(style: ComponentStyle): Record<string, string | number> {
      return getSVGStyle(style, this.svgFilterAttrs)
    },

    handleInput(element: ComponentData, value: string): void {
      // 根据文本组件高度调整 shape 高度
      this.$store.commit('setShapeStyle', { height: this.getTextareaHeight(element, value) })
    },

    getTextareaHeight(element: ComponentData, text: string): number {
      let { lineHeight, fontSize, height } = element.style
      const lineHeightValue = lineHeight ?? 1.5
      const fontSizeValue = fontSize ?? (this.canvasStyleData as { fontSize: number }).fontSize

      const newHeight = (text.split('<br>').length - 1) * Number(lineHeightValue) * Number(fontSizeValue)
      return (height || 0) > newHeight ? height || 0 : newHeight
    },
  },
})
</script>

<style lang="scss" scoped>
.editor {
  position: relative;
  background: #fff;
  margin: auto;

  .lock {
    opacity: 0.5;

    &:hover {
      cursor: not-allowed;
    }
  }
}

.edit {
  .component {
    outline: none;
    width: 100%;
    height: 100%;
  }
}
</style>

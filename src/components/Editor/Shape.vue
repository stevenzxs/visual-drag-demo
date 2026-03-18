<template>
  <div
    class="shape"
    :class="{ active: active || isSelected }"
    @click="selectCurComponent"
    @mousedown="handleMouseDownOnShape"
  >
    <span
      :class="['iconfont', 'icon-xiangyouxuanzhuan', { 'control-hidden': !isActive() }]"
      @mousedown="handleRotate"
    ></span>
    <span v-show="element.isLock" class="iconfont icon-suo"></span>
    <div
      v-for="item in getPointList()"
      :key="item"
      class="shape-point"
      :class="{ 'control-hidden': !isActive() }"
      :style="getPointStyle(item)"
      @mousedown="handleMouseDownOnPoint(item, $event)"
    ></div>
    <slot></slot>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue'
import { mapState } from 'vuex'
import eventBus from '@/utils/eventBus'
import runAnimation from '@/utils/runAnimation'
import calculateComponentPositonAndSize from '@/utils/calculateComponentPositonAndSize'
import { mod360 } from '@/utils/translate'
import { isPreventDrop } from '@/utils/utils'
import type { ComponentData, ComponentStyle } from '@/types'
import type { Style } from '@/utils/translate'
import type { PointInfo } from '@/utils/calculateComponentPositonAndSize'

interface CursorItem {
  start: number
  end: number
  cursor: string
}

interface CursorsMap {
  [key: string]: string
}

export default defineComponent({
  props: {
    active: {
      type: Boolean,
      default: false,
    },
    element: {
      required: true,
      type: Object as PropType<ComponentData>,
      default: () => ({}),
    },
    defaultStyle: {
      required: true,
      type: Object as PropType<ComponentStyle>,
      default: () => ({}),
    },
    index: {
      required: true,
      type: [Number, String] as PropType<number | string>,
      default: 0,
    },
  },
  data() {
    return {
      pointList: ['lt', 't', 'rt', 'r', 'rb', 'b', 'lb', 'l'] as string[], // 八个方向
      pointList2: ['r', 'l'] as string[], // 左右两个方向
      initialAngle: {
        // 每个点对应的初始角度
        lt: 0,
        t: 45,
        rt: 90,
        r: 135,
        rb: 180,
        b: 225,
        lb: 270,
        l: 315,
      } as Record<string, number>,
      angleToCursor: [
        // 每个范围的角度对应的光标
        { start: 338, end: 23, cursor: 'nw' },
        { start: 23, end: 68, cursor: 'n' },
        { start: 68, end: 113, cursor: 'ne' },
        { start: 113, end: 158, cursor: 'e' },
        { start: 158, end: 203, cursor: 'se' },
        { start: 203, end: 248, cursor: 's' },
        { start: 248, end: 293, cursor: 'sw' },
        { start: 293, end: 338, cursor: 'w' },
      ] as CursorItem[],
      cursors: {} as CursorsMap,
    }
  },
  computed: {
    ...mapState(['curComponent', 'editor', 'showRight', 'selectedComponents']),
    scale(): number {
      return (this.$store.state.canvasStyleData.scale as number) / 100
    },
    isSelected(): boolean {
      return this.selectedComponents.some((c: ComponentData) => c.id === this.element.id)
    },
  },
  mounted() {
    // 用于 Group 组件
    if (this.curComponent) {
      this.cursors = this.getCursor() // 根据旋转角度获取光标位置
    }
    eventBus.on('runAnimation', () => {
      if (this.element == (this.curComponent as ComponentData)) {
        runAnimation(this.$el as HTMLElement, (this.curComponent as ComponentData).animations)
      }
    })
    eventBus.on('stopAnimation', () => {
      ;(this.$el as HTMLElement).classList.remove('animated', 'infinite')
    })
  },
  methods: {
    getPointList(): string[] {
      return this.element.component === 'line-shape' ? this.pointList2 : this.pointList
    },

    isActive(): boolean {
      return this.active && !this.element.isLock
    },

    // 处理旋转
    handleRotate(e: MouseEvent): void {
      this.$store.commit('setClickComponentStatus', true)
      e.preventDefault()
      e.stopPropagation()
      // 初始坐标和初始角度
      const pos = { ...this.defaultStyle }
      const startY = e.clientY
      const startX = e.clientX
      const startRotate = pos.rotate || 0

      // 获取元素中心点位置
      const rect = (this.$el as HTMLElement).getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2

      // 旋转前的角度
      const rotateDegreeBefore = Math.atan2(startY - centerY, startX - centerX) / (Math.PI / 180)

      // 如果元素没有移动，则不保存快照
      let hasMove = false
      const move = (moveEvent: MouseEvent) => {
        hasMove = true
        const curX = moveEvent.clientX
        const curY = moveEvent.clientY
        // 旋转后的角度
        const rotateDegreeAfter = Math.atan2(curY - centerY, curX - centerX) / (Math.PI / 180)
        // 获取旋转的角度值
        pos.rotate = startRotate + rotateDegreeAfter - rotateDegreeBefore
        // 修改当前组件样式
        this.$store.commit('setShapeStyle', pos)
      }

      const up = () => {
        hasMove && this.$store.commit('recordSnapshot')
        document.removeEventListener('mousemove', move)
        document.removeEventListener('mouseup', up)
        this.cursors = this.getCursor() // 根据旋转角度获取光标位置
      }

      document.addEventListener('mousemove', move)
      document.addEventListener('mouseup', up)
    },

    getPointStyle(point: string): Record<string, string> {
      const { width, height } = this.defaultStyle as ComponentStyle
      const hasT = /t/.test(point)
      const hasB = /b/.test(point)
      const hasL = /l/.test(point)
      const hasR = /r/.test(point)
      let newLeft = 0
      let newTop = 0

      // 四个角的点
      if (point.length === 2) {
        newLeft = hasL ? 0 : width || 0
        newTop = hasT ? 0 : height || 0
      } else {
        // 上下两点的点，宽度居中
        if (hasT || hasB) {
          newLeft = (width || 0) / 2
          newTop = hasT ? 0 : height || 0
        }

        // 左右两边的点，高度居中
        if (hasL || hasR) {
          newLeft = hasL ? 0 : width || 0
          newTop = Math.floor((height || 0) / 2)
        }
      }

      const style = {
        marginLeft: '-4px',
        marginTop: '-4px',
        left: `${newLeft}px`,
        top: `${newTop}px`,
        cursor: this.cursors[point],
      }

      return style
    },

    getCursor(): CursorsMap {
      const { angleToCursor, initialAngle, pointList, curComponent } = this
      if (!curComponent?.style) return {}
      const rotate = mod360((curComponent.style.rotate as number) || 0) // 取余 360
      const result: CursorsMap = {}
      let lastMatchIndex = -1 // 从上一个命中的角度的索引开始匹配下一个，降低时间复杂度

      pointList.forEach((point) => {
        const angle = mod360(initialAngle[point] + rotate)
        const len = angleToCursor.length
        // eslint-disable-next-line no-constant-condition
        while (true) {
          lastMatchIndex = (lastMatchIndex + 1) % len
          const angleLimit = angleToCursor[lastMatchIndex]
          if (angle < 23 || angle >= 338) {
            result[point] = 'nw-resize'

            return
          }

          if (angleLimit.start <= angle && angle < angleLimit.end) {
            result[point] = `${angleLimit.cursor}-resize`

            return
          }
        }
      })

      return result
    },

    handleMouseDownOnShape(e: MouseEvent): void {
      // 将当前点击组件的事件传播出去，目前的消费是 VText 组件 https://github.com/woai3c/visual-drag-demo/issues/90
      this.$nextTick(() => eventBus.emit('componentClick'))

      this.$store.commit('setInEditorStatus', true)
      this.$store.commit('setClickComponentStatus', true)
      if (isPreventDrop(this.element.component)) {
        e.preventDefault()
      }

      e.stopPropagation()

      // Ctrl+点击 多选功能
      if (e.ctrlKey || e.metaKey) {
        if (this.isSelected) {
          // 如果已选中，则取消选中
          this.$store.commit('removeSelectedComponent', this.element.id)
          // 如果取消的是当前主选组件，需要更新主选组件
          if (this.curComponent?.id === this.element.id) {
            const lastSelected = this.selectedComponents[this.selectedComponents.length - 1]
            this.$store.commit('setCurComponent', {
              component: lastSelected || null,
              index: lastSelected
                ? this.$store.state.componentData.findIndex((c: ComponentData) => c.id === lastSelected.id)
                : null,
            })
          }
        } else {
          // 添加到多选列表
          this.$store.commit('addSelectedComponent', this.element)
          this.$store.commit('setCurComponent', { component: this.element, index: this.index })
        }
      } else {
        // 普通点击，清空多选列表，只选中当前组件
        this.$store.commit('clearSelectedComponents')
        this.$store.commit('addSelectedComponent', this.element)
        this.$store.commit('setCurComponent', { component: this.element, index: this.index })
      }

      if (this.element.isLock) return

      this.cursors = this.getCursor() // 根据旋转角度获取光标位置

      const pos = { ...this.defaultStyle } as ComponentStyle
      const startY = e.clientY
      const startX = e.clientX
      // 如果直接修改属性，值的类型会变为字符串，所以要转为数值型
      const startTop = Number(pos.top)
      const startLeft = Number(pos.left)

      // 如果元素没有移动，则不保存快照
      let hasMove = false
      const move = (moveEvent: MouseEvent) => {
        hasMove = true
        const curX = moveEvent.clientX
        const curY = moveEvent.clientY
        // 考虑画布缩放比例计算位移
        pos.top = (curY - startY) / this.scale + startTop
        pos.left = (curX - startX) / this.scale + startLeft

        // 修改当前组件样式
        this.$store.commit('setShapeStyle', pos)
        // 等更新完当前组件的样式并绘制到屏幕后再判断是否需要吸附
        // 如果不使用 $nextTick，吸附后将无法移动
        this.$nextTick(() => {
          // 触发元素移动事件，用于显示标线、吸附功能
          // 后面两个参数代表鼠标移动方向
          // curY - startY > 0 true 表示向下移动 false 表示向上移动
          // curX - startX > 0 true 表示向右移动 false 表示向左移动
          eventBus.emit('move', { isDownward: curY - startY > 0, isRightward: curX - startX > 0 })
        })
      }

      const up = () => {
        hasMove && this.$store.commit('recordSnapshot')
        // 触发元素停止移动事件，用于隐藏标线
        eventBus.emit('unmove')
        document.removeEventListener('mousemove', move)
        document.removeEventListener('mouseup', up)
      }

      document.addEventListener('mousemove', move)
      document.addEventListener('mouseup', up)
    },

    selectCurComponent(e: MouseEvent): void {
      // 阻止向父组件冒泡
      e.stopPropagation()
      e.preventDefault()
      this.$store.commit('hideContextMenu')
      // 打开右侧组件列表
      if (!this.$store.state.rightList) {
        this.$store.commit('isShowRightList')
      }
    },

    handleMouseDownOnPoint(point: string, e: MouseEvent): void {
      this.$store.commit('setInEditorStatus', true)
      this.$store.commit('setClickComponentStatus', true)
      e.stopPropagation()
      e.preventDefault()

      const style = { ...this.defaultStyle } as ComponentStyle

      // 组件宽高比
      const proportion = (style.width || 0) / (style.height || 1)

      // 组件中心点
      const center = {
        x: (style.left || 0) + (style.width || 0) / 2,
        y: (style.top || 0) + (style.height || 0) / 2,
      }

      // 获取画布位移信息
      const editorRectInfo = (this.editor as HTMLElement).getBoundingClientRect()

      // 获取 point 与实际拖动基准点的差值 @justJokee
      // fix https://github.com/woai3c/visual-drag-demo/issues/26#issue-937686285
      const pointRect = (e.target as HTMLElement).getBoundingClientRect()
      // 当前点击圆点相对于画布的中心坐标
      const curPoint = {
        x: Math.round(pointRect.left - editorRectInfo.left + (e.target as HTMLElement).offsetWidth / 2),
        y: Math.round(pointRect.top - editorRectInfo.top + (e.target as HTMLElement).offsetHeight / 2),
      }

      // 获取对称点的坐标
      const symmetricPoint = {
        x: center.x - (curPoint.x - center.x),
        y: center.y - (curPoint.y - center.y),
      }

      // 是否需要保存快照
      let needSave = false
      let isFirst = true

      const needLockProportion = this.isNeedLockProportion()
      const move = (moveEvent: MouseEvent) => {
        // 第一次点击时也会触发 move，所以会有"刚点击组件但未移动，组件的大小却改变了"的情况发生
        // 因此第一次点击时不触发 move 事件
        if (isFirst) {
          isFirst = false
          return
        }

        needSave = true
        const curPositon = {
          x: moveEvent.clientX - Math.round(editorRectInfo.left),
          y: moveEvent.clientY - Math.round(editorRectInfo.top),
        }

        calculateComponentPositonAndSize(point, style as Style, curPositon, proportion, needLockProportion, {
          center,
          curPoint,
          symmetricPoint,
        } as PointInfo)

        this.$store.commit('setShapeStyle', style)
      }

      const up = () => {
        document.removeEventListener('mousemove', move)
        document.removeEventListener('mouseup', up)
        needSave && this.$store.commit('recordSnapshot')
      }

      document.addEventListener('mousemove', move)
      document.addEventListener('mouseup', up)
    },

    isNeedLockProportion(): boolean {
      if (this.element.component != 'Group') return false
      const ratates = [0, 90, 180, 360]
      for (const component of this.element.propValue as ComponentData[]) {
        if (!ratates.includes(mod360(parseInt(String(component?.style?.rotate || '0'))))) {
          return true
        }
      }

      return false
    },
  },
})
</script>

<style lang="scss" scoped>
.shape {
  position: absolute;

  &:hover {
    cursor: move;
  }

  // 确保控制点在布局中占位，避免显示/隐藏时抖动
  .icon-xiangyouxuanzhuan,
  .shape-point {
    will-change: visibility;
  }
}

.active {
  // 使用 box-shadow 代替 outline，避免 outline 占用额外空间导致布局抖动
  box-shadow: 0 0 0 1px #70c0ff;
  user-select: none;
}

// 使用 visibility 替代 v-show 的 display:none，避免布局抖动
.control-hidden {
  visibility: hidden !important;
  pointer-events: none;
}

.shape-point {
  position: absolute;
  background: #fff;
  border: 1px solid #59c7f9;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  z-index: 1;
}

.icon-xiangyouxuanzhuan {
  position: absolute;
  top: -34px;
  left: 50%;
  transform: translateX(-50%);
  cursor: grab;
  color: #59c7f9;
  font-size: 20px;
  font-weight: 600;

  &:active {
    cursor: grabbing;
  }
}

.icon-suo {
  position: absolute;
  top: 0;
  right: 0;
}
</style>

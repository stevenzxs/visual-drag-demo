<template>
  <div class="mark-line">
    <div
      v-for="line in lines"
      v-show="lineStatus[line] || false"
      :key="line"
      :ref="line"
      class="line"
      :class="line.includes('x') ? 'xline' : 'yline'"
    ></div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { mapState } from 'vuex'
import eventBus from '@/utils/eventBus'
import { getComponentRotatedStyle } from '@/utils/style'
import type { ComponentData, ComponentStyle } from '@/types'
import type { RotatedStyle } from '@/utils/style'
import type { ComponentPublicInstance } from 'vue'

interface LineStatus {
  xt: boolean
  xc: boolean
  xb: boolean
  yl: boolean
  yc: boolean
  yr: boolean
}

interface LineCondition {
  isNearly: boolean
  lineNode: HTMLElement | null
  line: string
  dragShift: number
  lineShift: number
}

interface LineConditions {
  top: LineCondition[]
  left: LineCondition[]
}

export default defineComponent({
  data() {
    return {
      lines: ['xt', 'xc', 'xb', 'yl', 'yc', 'yr'] as string[], // 分别对应三条横线和三条竖线
      diff: 3, // 相距 dff 像素将自动吸附
      lineStatus: {
        xt: false,
        xc: false,
        xb: false,
        yl: false,
        yc: false,
        yr: false,
      } as LineStatus,
    }
  },
  computed: {
    curComponent(): ComponentData | null {
      return (this.$store.state as any).curComponent
    },
    componentData(): ComponentData[] {
      return (this.$store.state as any).componentData
    },
  },
  mounted() {
    // 监听元素移动和不移动的事件
    eventBus.on('move', (payload: { isDownward: boolean; isRightward: boolean }) => {
      this.showLine(payload.isDownward, payload.isRightward)
    })

    eventBus.on('unmove', () => {
      this.hideLine()
    })
  },
  methods: {
    hideLine(): void {
      Object.keys(this.lineStatus).forEach((line) => {
        this.lineStatus[line as keyof LineStatus] = false
      })
    },

    showLine(isDownward: boolean, isRightward: boolean): void {
      const lines = this.$refs as Record<string, ComponentPublicInstance[]>
      const components = this.componentData as ComponentData[]
      if (!this.curComponent?.style) return
      const curComponentStyle = getComponentRotatedStyle(this.curComponent.style)
      if (!curComponentStyle.width || !curComponentStyle.height) return
      const curComponentHalfwidth = curComponentStyle.width / 2
      const curComponentHalfHeight = curComponentStyle.height / 2

      // 辅助函数：安全获取 line node
      const getLineNode = (lineName: string): HTMLElement | null => {
        const lineArray = lines[lineName]
        if (!lineArray || !lineArray.length) return null
        return lineArray[0].$el as HTMLElement
      }

      this.hideLine()
      components.forEach((component) => {
        if (component == this.curComponent || !component.style) return
        const componentStyle = getComponentRotatedStyle(component.style)
        if (!componentStyle.width || !componentStyle.height) return
        const { top, left, bottom, right } = componentStyle
        const componentHalfwidth = componentStyle.width / 2
        const componentHalfHeight = componentStyle.height / 2
        if (!top || !left || !bottom || !right) return

        const conditions: LineConditions = {
          top: [
            {
              isNearly: this.isNearly(curComponentStyle.top, top),
              lineNode: getLineNode('xt'),
              line: 'xt',
              dragShift: top,
              lineShift: top,
            },
            {
              isNearly: this.isNearly(curComponentStyle.bottom, top),
              lineNode: getLineNode('xt'),
              line: 'xt',
              dragShift: top - curComponentStyle.height,
              lineShift: top,
            },
            {
              // 组件与拖拽节点的中间是否对齐
              isNearly: this.isNearly(curComponentStyle.top + curComponentHalfHeight, top + componentHalfHeight),
              lineNode: getLineNode('xc'),
              line: 'xc',
              dragShift: top + componentHalfHeight - curComponentHalfHeight,
              lineShift: top + componentHalfHeight,
            },
            {
              isNearly: this.isNearly(curComponentStyle.top, bottom),
              lineNode: getLineNode('xb'),
              line: 'xb',
              dragShift: bottom,
              lineShift: bottom,
            },
            {
              isNearly: this.isNearly(curComponentStyle.bottom, bottom),
              lineNode: getLineNode('xb'),
              line: 'xb',
              dragShift: bottom - curComponentStyle.height,
              lineShift: bottom,
            },
          ],
          left: [
            {
              isNearly: this.isNearly(curComponentStyle.left, left),
              lineNode: getLineNode('yl'),
              line: 'yl',
              dragShift: left,
              lineShift: left,
            },
            {
              isNearly: this.isNearly(curComponentStyle.right, left),
              lineNode: getLineNode('yl'),
              line: 'yl',
              dragShift: left - curComponentStyle.width,
              lineShift: left,
            },
            {
              // 组件与拖拽节点的中间是否对齐
              isNearly: this.isNearly(curComponentStyle.left + curComponentHalfwidth, left + componentHalfwidth),
              lineNode: getLineNode('yc'),
              line: 'yc',
              dragShift: left + componentHalfwidth - curComponentHalfwidth,
              lineShift: left + componentHalfwidth,
            },
            {
              isNearly: this.isNearly(curComponentStyle.left, right),
              lineNode: getLineNode('yr'),
              line: 'yr',
              dragShift: right,
              lineShift: right,
            },
            {
              isNearly: this.isNearly(curComponentStyle.right, right),
              lineNode: getLineNode('yr'),
              line: 'yl',
              dragShift: right - curComponentStyle.width,
              lineShift: right,
            },
          ],
        }

        const needToShow: string[] = []
        const { rotate } = this.curComponent?.style || {}
        Object.keys(conditions).forEach((key) => {
          // 遍历符合的条件并处理
          conditions[key as keyof LineConditions].forEach((condition) => {
            if (!condition.isNearly) return
            // 修改当前组件位移
            this.$store.commit('setShapeSingleStyle', {
              key,
              value:
                rotate != 0 ? this.translatecurComponentShift(key, condition, curComponentStyle) : condition.dragShift,
            })
            if (condition.lineNode) {
              ;(condition.lineNode.style as any)[key] = `${condition.lineShift}px`
            }
            needToShow.push(condition.line)
          })
        })

        // 同一方向上同时显示三条线可能不太美观，因此才有了这个解决方案
        // 同一方向上的线只显示一条，例如多条横条只显示一条横线
        if (needToShow.length) {
          this.chooseTheTureLine(needToShow, isDownward, isRightward)
        }
      })
    },

    translatecurComponentShift(key: string, condition: LineCondition, curComponentStyle: RotatedStyle): number {
      if (!this.curComponent?.style) return 0
      const { width, height } = this.curComponent.style
      if (key == 'top') {
        return Math.round(condition.dragShift - ((height || 0) - curComponentStyle.height) / 2)
      }

      return Math.round(condition.dragShift - ((width || 0) - curComponentStyle.width) / 2)
    },

    chooseTheTureLine(needToShow: string[], isDownward: boolean, isRightward: boolean): void {
      // 如果鼠标向右移动 则按从右到左的顺序显示竖线 否则按相反顺序显示
      // 如果鼠标向下移动 则按从下到上的顺序显示横线 否则按相反顺序显示
      if (isRightward) {
        if (needToShow.includes('yr')) {
          this.lineStatus.yr = true
        } else if (needToShow.includes('yc')) {
          this.lineStatus.yc = true
        } else if (needToShow.includes('yl')) {
          this.lineStatus.yl = true
        }
      } else {
        // eslint-disable-next-line no-lonely-if
        if (needToShow.includes('yl')) {
          this.lineStatus.yl = true
        } else if (needToShow.includes('yc')) {
          this.lineStatus.yc = true
        } else if (needToShow.includes('yr')) {
          this.lineStatus.yr = true
        }
      }

      if (isDownward) {
        if (needToShow.includes('xb')) {
          this.lineStatus.xb = true
        } else if (needToShow.includes('xc')) {
          this.lineStatus.xc = true
        } else if (needToShow.includes('xt')) {
          this.lineStatus.xt = true
        }
      } else {
        // eslint-disable-next-line no-lonely-if
        if (needToShow.includes('xt')) {
          this.lineStatus.xt = true
        } else if (needToShow.includes('xc')) {
          this.lineStatus.xc = true
        } else if (needToShow.includes('xb')) {
          this.lineStatus.xb = true
        }
      }
    },

    isNearly(dragValue: number, targetValue: number): boolean {
      return Math.abs(dragValue - targetValue) <= this.diff
    },
  },
})
</script>

<style lang="scss" scoped>
.mark-line {
  height: 100%;
}

.line {
  background: #59c7f9;
  position: absolute;
  z-index: 1000;
}

.xline {
  width: 100%;
  height: 1px;
}

.yline {
  width: 1px;
  height: 100%;
}
</style>

<template>
  <div class="svg-icon-component" v-html="svgContent"></div>
</template>

<script lang="ts">
import type { PropType } from 'vue'
import OnEvent from '../common/OnEvent.vue'
import type { ComponentData } from '@/types/component'

export default {
  extends: OnEvent,
  props: {
    propValue: {
      type: Object as PropType<{ svgCode: string; iconColor: string }>,
      required: true,
      default: () => ({}),
    },
    element: {
      type: Object as PropType<ComponentData>,
      default: () => ({}),
    },
  },
  computed: {
    svgContent(): string {
      const svgCode = this.propValue.svgCode?.trim() || ''
      const iconColor = this.propValue.iconColor || '#909399'

      // 检查是否是有效的 SVG 代码
      if (!svgCode || !svgCode.startsWith('<svg') || !svgCode.endsWith('</svg>')) {
        // 返回默认空图标
        return this.getDefaultIcon(iconColor)
      }

      try {
        // 尝试解析 SVG 确保它是有效的
        const parser = new DOMParser()
        const doc = parser.parseFromString(svgCode, 'image/svg+xml')
        const svgElement = doc.querySelector('svg')

        if (!svgElement) {
          return this.getDefaultIcon(iconColor)
        }

        // 设置 SVG 适应容器
        svgElement.setAttribute('width', '100%')
        svgElement.setAttribute('height', '100%')
        svgElement.style.display = 'block'
        svgElement.style.color = iconColor

        // 应用颜色到所有子元素
        const allElements = svgElement.querySelectorAll('*')
        allElements.forEach((el) => {
          const element = el as SVGElement
          // 如果元素有 fill 属性且不是 none，则应用颜色
          const fill = element.getAttribute('fill')
          if (fill && fill !== 'none') {
            element.setAttribute('fill', iconColor)
          }
          // 如果元素有 stroke 属性且不是 none，则应用颜色
          const stroke = element.getAttribute('stroke')
          if (stroke && stroke !== 'none') {
            element.setAttribute('stroke', iconColor)
          }
        })

        return svgElement.outerHTML
      } catch (error) {
        console.error('SVG 解析错误:', error)
        return this.getDefaultIcon(iconColor)
      }
    },
  },
  methods: {
    getDefaultIcon(color: string): string {
      return `
        <svg viewBox="0 0 24 24" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="10" stroke="${color}" stroke-width="2" fill="none"/>
          <circle cx="8" cy="9" r="1.5" fill="${color}"/>
          <circle cx="16" cy="9" r="1.5" fill="${color}"/>
          <path d="M7 14C7 14 9 17 12 17C15 17 17 14 17 14" stroke="${color}" stroke-width="2" stroke-linecap="round" fill="none"/>
        </svg>
      `
    },
  },
}
</script>

<style lang="scss" scoped>
.svg-icon-component {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;

  >>> svg {
    width: 100%;
    height: 100%;
  }
}
</style>

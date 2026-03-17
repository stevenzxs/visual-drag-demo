import { sin, cos, toPercent } from '@/utils/translate'
import type { Style } from '@/utils/translate'

export interface ShapeStyle {
  width?: string
  height?: string
  top?: string
  left?: string
  transform?: string
}

export function getShapeStyle(style: Style | null | undefined): ShapeStyle {
  if (!style) return {}
  const result: ShapeStyle = {}
  ;['width', 'height', 'top', 'left', 'rotate'].forEach((attr) => {
    if (attr != 'rotate') {
      result[attr as keyof ShapeStyle] = `${style[attr as keyof Style]}px`
    } else {
      result.transform = `rotate(${style.rotate}deg)`
    }
  })

  return result
}

const needUnit = ['fontSize', 'width', 'height', 'top', 'left', 'borderWidth', 'letterSpacing', 'borderRadius']

export interface SVGStyle extends Record<string, string | number | undefined> {
  opacity?: number
  width?: string
  height?: string
  top?: string
  left?: string
  transform?: string
  fontSize?: string
  fontWeight?: number | string
  lineHeight?: number | string
  letterSpacing?: string
  textAlign?: string
  color?: string
}

export function getSVGStyle(style: Record<string, unknown> | null | undefined, filter: string[] = []): SVGStyle {
  if (!style) return {}
  const result: SVGStyle = {}

  ;[
    'opacity',
    'width',
    'height',
    'top',
    'left',
    'rotate',
    'fontSize',
    'fontWeight',
    'lineHeight',
    'letterSpacing',
    'textAlign',
    'color',
  ].forEach((key) => {
    if (!filter.includes(key)) {
      if (key != 'rotate') {
        if (style[key] !== '') {
          result[key] = style[key] as string | number

          if (needUnit.includes(key)) {
            result[key] += 'px'
          }
        }
      } else {
        result.transform = `${key}(${style[key]}deg)`
      }
    }
  })

  return result
}

export function getStyle(
  style: Record<string, unknown> | null | undefined,
  filter: string[] = [],
): Record<string, string | number> {
  if (!style) return {}
  const result: Record<string, string | number> = {}
  Object.keys(style).forEach((key) => {
    if (!filter.includes(key)) {
      if (key != 'rotate') {
        if (style[key] !== '') {
          result[key] = style[key] as string | number

          if (needUnit.includes(key)) {
            result[key] += 'px'
          }
        }
      } else {
        result.transform = `${key}(${style[key]}deg)`
      }
    }
  })

  return result
}

export interface RotatedStyle extends Style {
  right: number
  bottom: number
}

// 获取一个组件旋转 rotate 后的样式
export function getComponentRotatedStyle(style: Style | null | undefined): RotatedStyle {
  if (!style) {
    return {
      width: 0,
      height: 0,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      rotate: 0,
    } as RotatedStyle
  }
  const newStyle: RotatedStyle = { ...style, right: 0, bottom: 0 }
  if (style.rotate != 0) {
    const newWidth = style.width * cos(style.rotate) + style.height * sin(style.rotate)
    const diffX = (style.width - newWidth) / 2 // 旋转后范围变小是正值，变大是负值
    newStyle.left += diffX
    newStyle.right = newStyle.left + newWidth

    const newHeight = style.height * cos(style.rotate) + style.width * sin(style.rotate)
    const diffY = (newHeight - style.height) / 2 // 始终是正
    newStyle.top -= diffY
    newStyle.bottom = newStyle.top + newHeight

    newStyle.width = newWidth
    newStyle.height = newHeight
  } else {
    newStyle.bottom = newStyle.top + newStyle.height
    newStyle.right = newStyle.left + newStyle.width
  }

  return newStyle
}

const filterKeys = ['width', 'height', 'scale']

export interface CanvasStyleData {
  width: number
  height: number
  scale: number
  color: string
  opacity: number
  background: string
  fontSize: number
}

export function getCanvasStyle(canvasStyleData: CanvasStyleData): Record<string, string | number> {
  const result: Record<string, string | number> = {}
  Object.keys(canvasStyleData)
    .filter((key) => !filterKeys.includes(key))
    .forEach((key) => {
      result[key] = (canvasStyleData as unknown as Record<string, string | number>)[key]
      if (key === 'fontSize') {
        result[key] += 'px'
      }
    })

  return result
}

export interface GroupComponent {
  style: Style
  propValue: Array<{
    style: Style
    groupStyle: Record<string, string>
    component: string
  }>
}

export function createGroupStyle(groupComponent: GroupComponent): void {
  const parentStyle = groupComponent.style
  if (!parentStyle) return
  groupComponent.propValue.forEach((component) => {
    // component.groupStyle 的 top left 是相对于 group 组件的位置
    // 如果已存在 component.groupStyle，说明已经计算过一次了。不需要再次计算
    if (!Object.keys(component.groupStyle).length && component.style) {
      const style = { ...component.style }
      if (component.component.startsWith('SVG')) {
        component.groupStyle = getSVGStyle(style) as Record<string, string>
      } else {
        component.groupStyle = getStyle(style) as Record<string, string>
      }

      component.groupStyle.left = toPercent((style.left - parentStyle.left) / parentStyle.width)
      component.groupStyle.top = toPercent((style.top - parentStyle.top) / parentStyle.height)
      component.groupStyle.width = toPercent(style.width / parentStyle.width)
      component.groupStyle.height = toPercent(style.height / parentStyle.height)
    }
  })
}

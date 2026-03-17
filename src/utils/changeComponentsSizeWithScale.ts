import { deepCopy } from '@/utils/utils'
import store from '@/store'
import { divide, multiply } from 'mathjs'
import type { Style } from '@/utils/translate'

export interface ComponentData {
  style: Style
  [key: string]: unknown
}

const needToChangeAttrs = ['top', 'left', 'width', 'height', 'fontSize', 'padding']

// 根据比例缩放组件尺寸
export default function changeComponentsSizeWithScale(
  scale: number,
  snapshotData: ComponentData[] | null = null,
): ComponentData[] | void {
  const componentData = (snapshotData || deepCopy(store.state.componentData)) as ComponentData[]
  componentData.forEach((component) => {
    Object.keys(component.style).forEach((key) => {
      if (needToChangeAttrs.includes(key)) {
        let newKey: number
        if (snapshotData) {
          // 根据比例计算新的属性值
          newKey =
            ((component.style[key as keyof Style] as number)
              / (snapshotData[0] as unknown as { lastScale: number }).lastScale)
            * scale
          newKey = parseFloat(newKey.toFixed(4))
        } else {
          // 否则根据当前画布的比例计算新的属性值
          newKey = ((component.style[key as keyof Style] as number) / store.state.canvasStyleData.scale) * scale
          newKey = parseFloat(newKey.toFixed(4))
        }

        if (key == 'top' || key == 'left') {
          component.style[key as keyof Style] = newKey as never
        } else {
          component.style[key as keyof Style] = (newKey == 0 ? 1 : newKey) as never
        }
      }
    })
  })

  if (snapshotData) {
    return componentData
  }

  store.commit('setComponentData', componentData)
  // 更新后的组件数据
  store.commit('setCurComponent', {
    component: componentData[store.state.curComponentIndex],
    index: store.state.curComponentIndex,
  })

  // 更新画布的比例
  store.commit('setCanvasStyle', {
    ...store.state.canvasStyleData,
    scale,
  })
}

const needToChangeAttrs2 = ['width', 'height', 'fontSize', 'padding']

export function changeComponentSizeWithScale(component: ComponentData): void {
  Object.keys(component.style).forEach((key) => {
    if (needToChangeAttrs2.includes(key)) {
      if (key === 'fontSize' && component.style[key as keyof Style] === ('' as never)) return

      component.style[key as keyof Style] = format(
        component.style[key as keyof Style] as number,
        store.state.canvasStyleData.scale,
      ) as never
    }
  })
}

function format(value: number, scale: number): number {
  return multiply(value, divide(parseFloat(String(scale)), 100))
}

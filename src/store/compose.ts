import store from './index'
import generateID from '@/utils/generateID'
import eventBus from '@/utils/eventBus'
import decomposeComponent from '@/utils/decomposeComponent'
import { $ } from '@/utils/utils'
import { commonStyle, commonAttr } from '@/custom-component/component-list'
import { createGroupStyle } from '@/utils/style'
import type { ComponentData, ComponentStyle } from '@/types/component'

interface AreaData {
  style: {
    top: number
    left: number
    width: number
    height: number
  }
  components: ComponentData[]
}

interface ComposeState {
  areaData: AreaData
  editor: HTMLElement | null
  componentData: ComponentData[]
  curComponent: ComponentData | null
  curComponentIndex: number | null
}

export default {
  state: {
    areaData: {
      // 选中区域包含的组件以及区域位移信息
      style: {
        top: 0,
        left: 0,
        width: 0,
        height: 0,
      },
      components: [],
    } as AreaData,
    editor: null as HTMLElement | null,
  },
  mutations: {
    getEditor(state: ComposeState) {
      state.editor = $('#editor') as HTMLElement
    },

    setAreaData(state: ComposeState, data: AreaData) {
      state.areaData = data
    },

    compose({ componentData, areaData, editor }: ComposeState) {
      const components: ComponentData[] = []
      areaData.components.forEach((component) => {
        if (component.component !== 'Group') {
          components.push(component)
        } else {
          // 如果要组合的组件中，已经存在组合数据，则需要提前拆分
          if (!component.style) return
          const parentStyle = { ...component.style }
          const subComponents = component.propValue as ComponentData[]
          const editorRect = editor!.getBoundingClientRect()

          subComponents.forEach((component) => {
            decomposeComponent(component as any, editorRect, parentStyle)
          })

          components.push(...(component.propValue as ComponentData[]))
        }
      })

      const groupComponent: ComponentData = {
        id: generateID(),
        component: 'Group',
        label: '组合',
        icon: 'zuhe',
        ...commonAttr,
        style: {
          ...commonStyle,
          ...areaData.style,
        },
        propValue: components,
      }

      createGroupStyle(groupComponent as any)

      store.commit('addComponent', {
        component: groupComponent,
      })

      eventBus.emit('hideArea')

      store.commit('batchDeleteComponent', areaData.components)
      store.commit('setCurComponent', {
        component: componentData[componentData.length - 1],
        index: componentData.length - 1,
      })

      areaData.components = []
    },

    // 将已经放到 Group 组件数据删除，也就是在 componentData 中删除，因为它们已经从 componentData 挪到 Group 组件中了
    batchDeleteComponent({ componentData }: ComposeState, deleteData: ComponentData[]) {
      deleteData.forEach((component) => {
        for (let i = 0, len = componentData.length; i < len; i++) {
          if (component.id === componentData[i].id) {
            componentData.splice(i, 1)
            break
          }
        }
      })
    },

    decompose({ curComponent, editor }: ComposeState) {
      if (!curComponent?.style) return

      const parentStyle = { ...curComponent.style }
      const components = curComponent.propValue as ComponentData[]
      const editorRect = editor!.getBoundingClientRect()

      store.commit('deleteComponent')
      components.forEach((component) => {
        decomposeComponent(component as any, editorRect, parentStyle)
        store.commit('addComponent', { component })
      })
    },
  },
}

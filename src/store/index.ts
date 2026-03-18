import { createStore } from 'vuex'
import type { EditorState } from '@/types/store'
import type { ComponentData, CanvasStyleData } from '@/types/component'
import animation from './animation'
import compose from './compose'
import contextmenu from './contextmenu'
import copy from './copy'
import event from './event'
import layer from './layer'
import snapshot from './snapshot'
import lock from './lock'
import align from './align'

interface StoreState extends EditorState {
  areaData: {
    style: {
      top: number
      left: number
      width: number
      height: number
    }
    components: ComponentData[]
  }
  editor: HTMLElement | null
  copyData: {
    data: ComponentData
    index: number
  } | null
  isCut: boolean
  selectedComponents: ComponentData[]
}

const data = {
  state: {
    ...animation.state,
    ...compose.state,
    ...contextmenu.state,
    ...copy.state,
    ...event.state,
    ...layer.state,
    ...snapshot.state,
    ...lock.state,
    lastScale: 100, // 记录快照上次的缩放比例，用于判断是否需要更新快照
    editMode: 'edit', // 编辑器模式 edit preview
    canvasStyleData: {
      // 页面全局数据
      width: 1200,
      height: 740,
      scale: 100,
      color: '#000',
      opacity: 1,
      background: '#fff',
      fontSize: 14,
    } as CanvasStyleData,
    isInEditor: false, // 是否在编辑器中，用于判断复制、粘贴组件时是否生效，如果在编辑器外，则无视这些操作
    componentData: [] as ComponentData[], // 画布组件数据
    curComponent: null as ComponentData | null,
    curComponentIndex: null as number | null,
    // 点击画布时是否点中组件，主要用于取消选中组件用。
    // 如果没点中组件，并且在画布空白处弹起鼠标，则取消当前组件的选中状态
    isClickComponent: false,
    rightList: true,
    isDarkMode: false,
    selectedComponents: [] as ComponentData[], // 多选组件列表
  } as StoreState,
  mutations: {
    ...animation.mutations,
    ...compose.mutations,
    ...contextmenu.mutations,
    ...copy.mutations,
    ...event.mutations,
    ...layer.mutations,
    ...snapshot.mutations,
    ...lock.mutations,
    ...align.mutations,
    aceSetCanvasData(state: StoreState, value: CanvasStyleData) {
      state.canvasStyleData = value
    },
    setLastScale(state: StoreState, value: number) {
      state.lastScale = value
    },
    // 通过json设置组件
    aceSetcurComponent(state: StoreState, value: ComponentData) {
      for (let i = 0; i < state.componentData.length; i++) {
        if (state.componentData[i].id === value.id) {
          state.componentData.splice(i, 1)
        }
      }
      state.componentData.push(value)
      state.curComponent = value
    },

    setClickComponentStatus(state: StoreState, status: boolean) {
      state.isClickComponent = status
    },

    isShowRightList(state: StoreState) {
      state.rightList = !state.rightList
    },

    toggleDarkMode(state: StoreState, status: boolean) {
      state.isDarkMode = status
      state.canvasStyleData.background = status ? '#817f7f' : '#fff'
      localStorage.setItem('isDarkMode', JSON.stringify(state.isDarkMode))
    },

    setEditMode(state: StoreState, mode: string) {
      state.editMode = mode
    },

    setInEditorStatus(state: StoreState, status: boolean) {
      state.isInEditor = status
    },

    setCanvasStyle(state: StoreState, style: CanvasStyleData) {
      state.canvasStyleData = style
    },

    setCurComponent(
      state: StoreState,
      { component, index }: { component: ComponentData | null; index: number | null },
    ) {
      state.curComponent = component
      state.curComponentIndex = index
    },

    // 多选组件相关 mutations
    addSelectedComponent(state: StoreState, component: ComponentData) {
      const exists = state.selectedComponents.find((c) => c.id === component.id)
      if (!exists) {
        state.selectedComponents.push(component)
      }
    },

    removeSelectedComponent(state: StoreState, componentId: string) {
      const index = state.selectedComponents.findIndex((c) => c.id === componentId)
      if (index > -1) {
        state.selectedComponents.splice(index, 1)
      }
    },

    clearSelectedComponents(state: StoreState) {
      state.selectedComponents = []
    },

    setShapeStyle(
      { curComponent }: StoreState,
      {
        top,
        left,
        width,
        height,
        rotate,
        padding,
      }: { top?: number; left?: number; width?: number; height?: number; rotate?: number; padding?: number },
    ) {
      if (!curComponent?.style) return
      if (top !== undefined) curComponent.style.top = Math.round(top)
      if (left !== undefined) curComponent.style.left = Math.round(left)
      if (width) curComponent.style.width = Math.round(width)
      if (padding !== undefined) curComponent.style.padding = Math.round(padding)
      if (height) curComponent.style.height = Math.round(height)
      if (rotate) curComponent.style.rotate = Math.round(rotate)
    },

    setShapeSingleStyle({ curComponent }: StoreState, { key, value }: { key: string; value: any }) {
      if (curComponent?.style) {
        curComponent.style[key] = value
      }
    },

    setComponentPropValue({ curComponent }: StoreState, { propValue }: { propValue: any }) {
      if (curComponent) {
        curComponent.propValue = propValue
      }
    },

    setComponentData(state: StoreState, componentData: ComponentData[] = []) {
      state.componentData = componentData
    },

    addComponent(state: StoreState, { component, index }: { component: ComponentData; index?: number }) {
      if (index !== undefined) {
        state.componentData.splice(index, 0, component)
      } else {
        state.componentData.push(component)
      }
    },

    deleteComponent(state: StoreState, index?: number) {
      if (index === undefined) {
        index = state.curComponentIndex ?? undefined
      }

      if (index === state.curComponentIndex) {
        state.curComponentIndex = null
        state.curComponent = null
      }

      if (typeof index === 'number') {
        state.componentData.splice(index, 1)
      }
    },
  },
}

export default createStore(data)

import store from './index'
import { deepCopy } from '@/utils/utils'
import changeComponentsSizeWithScale from '@/utils/changeComponentsSizeWithScale'
import type { ComponentData } from '@/types/component'

// 设置画布默认数据 https://github.com/woai3c/visual-drag-demo/issues/92
let defaultcomponentData: ComponentData[] = []
function getDefaultcomponentData(): ComponentData[] {
  return JSON.parse(JSON.stringify(defaultcomponentData))
}

export function setDefaultcomponentData(data: ComponentData[] = []) {
  defaultcomponentData = data
}

interface SnapshotState {
  snapshotData: ComponentData[][]
  snapshotIndex: number
  componentData: ComponentData[]
  curComponent: ComponentData | null
  lastScale: number
}

export default {
  state: {
    snapshotData: [], // 编辑器快照数据
    snapshotIndex: -1, // 快照索引
  } as Pick<SnapshotState, 'snapshotData' | 'snapshotIndex'>,
  mutations: {
    undo(state: SnapshotState) {
      if (state.snapshotIndex >= 0) {
        state.snapshotIndex--
        let componentData = deepCopy(state.snapshotData[state.snapshotIndex]) || getDefaultcomponentData()

        componentData = changeComponentsSizeWithScale(state.lastScale, componentData) as ComponentData[]
        store.commit('setComponentData', componentData)
        // 更新当前选中组件的引用
        const curComponent = componentData.find((component) => component.id === state.curComponent?.id)
        const index = curComponent ? componentData.indexOf(curComponent) : null
        store.commit('setCurComponent', { component: curComponent, index })
      }
    },

    redo(state: SnapshotState) {
      if (state.snapshotIndex < state.snapshotData.length - 1) {
        state.snapshotIndex++
        let componentData = changeComponentsSizeWithScale(
          state.lastScale,
          deepCopy(state.snapshotData[state.snapshotIndex]),
        )
        store.commit('setComponentData', componentData)
      }
    },

    recordSnapshot(state: SnapshotState) {
      // 添加新的快照
      let copyData = deepCopy(state.componentData)
      copyData.forEach((v: any) => (v.lastScale = state.lastScale))
      state.snapshotData[++state.snapshotIndex] = copyData
      // 在 undo 过程中，添加新的快照时，要将它后面的快照清理掉
      if (state.snapshotIndex < state.snapshotData.length - 1) {
        state.snapshotData = state.snapshotData.slice(0, state.snapshotIndex + 1)
      }
    },
  },
}

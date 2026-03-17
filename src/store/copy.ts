import store from './index'
import toast from '@/utils/toast'
import generateID from '@/utils/generateID'
import { deepCopy } from '@/utils/utils'
import type { ComponentData } from '@/types/component'

interface CopyData {
  data: ComponentData
  index: number
}

interface CopyState {
  copyData: CopyData | null
  isCut: boolean
  curComponent: ComponentData | null
  curComponentIndex: number | null
  menuTop: number
  menuLeft: number
}

export default {
  state: {
    copyData: null, // 复制粘贴剪切
    isCut: false,
  } as Pick<CopyState, 'copyData' | 'isCut'>,
  mutations: {
    copy(state: CopyState) {
      if (!state.curComponent) {
        toast('请选择组件')
        return
      }

      // 如果有剪切的数据，需要先还原
      restorePreCutData(state)
      copyData(state)

      state.isCut = false
    },

    paste(state: CopyState, isMouse: boolean) {
      if (!state.copyData) {
        toast('请选择组件')
        return
      }

      const data = state.copyData.data

      if (isMouse) {
        data.style.top = state.menuTop
        data.style.left = state.menuLeft
      } else {
        data.style.top = (data.style.top || 0) + 10
        data.style.left = (data.style.left || 0) + 10
      }

      store.commit('addComponent', { component: deepCopyHelper(data) })
      if (state.isCut) {
        state.copyData = null
      }
    },

    cut(state: CopyState) {
      if (!state.curComponent) {
        toast('请选择组件')
        return
      }

      // 如果重复剪切，需要恢复上一次剪切的数据
      restorePreCutData(state)
      copyData(state)

      store.commit('deleteComponent')
      state.isCut = true
    },
  },
}

// 恢复上一次剪切的数据
function restorePreCutData(state: CopyState) {
  if (state.isCut && state.copyData) {
    const data = deepCopy(state.copyData.data)
    const index = state.copyData.index
    store.commit('addComponent', { component: data, index })
    if (state.curComponentIndex !== null && state.curComponentIndex >= index) {
      // 如果当前组件索引大于等于插入索引，需要加一，因为当前组件往后移了一位
      state.curComponentIndex++
    }
  }
}

function copyData(state: CopyState) {
  state.copyData = {
    data: deepCopy(state.curComponent!),
    index: state.curComponentIndex!,
  }
}

function deepCopyHelper(data: ComponentData): ComponentData {
  const result = deepCopy(data)
  result.id = generateID()
  if (result.component === 'Group') {
    result.propValue = (result.propValue as ComponentData[]).map((component) => {
      return deepCopyHelper(component)
    })
  }

  return result
}

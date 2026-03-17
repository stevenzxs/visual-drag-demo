import type { ComponentData } from '@/types/component'

interface LockState {
  curComponent: ComponentData | null
}

export default {
  state: {},
  mutations: {
    lock({ curComponent }: LockState) {
      if (curComponent) {
        curComponent.isLock = true
      }
    },

    unlock({ curComponent }: LockState) {
      if (curComponent) {
        curComponent.isLock = false
      }
    },
  },
}

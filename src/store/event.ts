import type { ComponentData } from '@/types/component'

interface EventState {
  curComponent: ComponentData | null
}

export default {
  state: {},
  mutations: {
    addEvent({ curComponent }: EventState, { event, param }: { event: string; param: any }) {
      if (curComponent) {
        if (!curComponent.events) {
          curComponent.events = {}
        }
        curComponent.events[event] = param
      }
    },

    removeEvent({ curComponent }: EventState, event: string) {
      if (curComponent?.events) {
        delete curComponent.events[event]
      }
    },
  },
}

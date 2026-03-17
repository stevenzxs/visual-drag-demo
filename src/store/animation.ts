import type { ComponentData, ComponentAnimation } from '@/types/component'

interface AnimationState {
  curComponent: ComponentData | null
}

export default {
  state: {},
  mutations: {
    addAnimation({ curComponent }: AnimationState, animation: ComponentAnimation) {
      curComponent?.animations?.push(animation)
    },

    removeAnimation({ curComponent }: AnimationState, index: number) {
      curComponent?.animations?.splice(index, 1)
    },

    alterAnimation(
      { curComponent }: AnimationState,
      { index, data = {} }: { index: number; data?: Partial<ComponentAnimation> },
    ) {
      if (typeof index === 'number' && curComponent?.animations) {
        const original = curComponent.animations[index]
        curComponent.animations[index] = { ...original, ...data }
      }
    },
  },
}

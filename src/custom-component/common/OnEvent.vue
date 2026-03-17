<script lang="ts">
import type { PropType } from 'vue'
import eventBus from '@/utils/eventBus'
import type { ComponentData, ComponentLinkage, ComponentStyle } from '@/types/component'

export default {
  props: {
    linkage: {
      type: Object as PropType<ComponentLinkage>,
      default: () => ({}),
    },
    element: {
      type: Object as PropType<ComponentData>,
      default: () => ({}),
    },
  },
  created() {
    if (this.linkage?.data?.length) {
      eventBus.on('v-click', this.onClick)
      eventBus.on('v-hover', this.onHover)
    }
  },
  mounted() {
    const { data, duration } = this.linkage || {}
    if (data?.length) {
      this.$el.style.transition = `all ${duration}s`
    }
  },
  beforeUnmount() {
    if (this.linkage?.data?.length) {
      eventBus.off('v-click', this.onClick)
      eventBus.off('v-hover', this.onHover)
    }
  },
  methods: {
    changeStyle(data: Array<{ style: Array<{ key: keyof ComponentStyle; value: any }> }> = []) {
      if (!this.element?.style) return
      data.forEach((item) => {
        item.style.forEach((e) => {
          if (e.key) {
            this.element.style[e.key] = e.value
          }
        })
      })
    },

    onClick(componentId: string) {
      const data = this.linkage.data.filter((item) => item.id === componentId && item.event === 'v-click')
      this.changeStyle(data)
    },

    onHover(componentId: string) {
      const data = this.linkage.data.filter((item) => item.id === componentId && item.event === 'v-hover')
      this.changeStyle(data)
    },
  },
}
</script>

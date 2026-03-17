<template>
  <div @click="onClick" @mouseenter="onMouseEnter">
    <component
      :is="config.component"
      v-if="config.component?.startsWith('SVG')"
      ref="component"
      class="component"
      :style="getSVGStyle(config.style)"
      :prop-value="config.propValue"
      :element="config"
      :request="config.request"
      :linkage="config.linkage"
    />

    <component
      :is="config.component"
      v-else
      ref="component"
      class="component"
      :style="getStyle(config.style)"
      :prop-value="config.propValue"
      :element="config"
      :request="config.request"
      :linkage="config.linkage"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue'
import { getStyle, getSVGStyle } from '@/utils/style'
import runAnimation from '@/utils/runAnimation'
import { mixins } from '@/utils/events'
import eventBus from '@/utils/eventBus'
import type { ComponentData } from '@/types'
import type { ComponentPublicInstance } from 'vue'

export default defineComponent({
  mixins: [mixins],
  props: {
    config: {
      type: Object as PropType<ComponentData>,
      required: true,
      default: () => ({}),
    },
  },
  mounted() {
    runAnimation((this.$refs.component as ComponentPublicInstance).$el, this.config.animations)
  },
  methods: {
    getStyle,
    getSVGStyle,

    onClick(): void {
      const events = this.config.events
      if (events) {
        Object.keys(events).forEach((event) => {
          ;(this as any)[event](events[event])
        })
      }

      eventBus.emit('v-click', this.config.id)
    },

    onMouseEnter(): void {
      eventBus.emit('v-hover', this.config.id)
    },
  },
})
</script>

<style lang="scss" scoped>
.component {
  position: absolute;
}
</style>

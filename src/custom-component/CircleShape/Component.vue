<template>
  <div class="circle-shape">
    <v-text :prop-value="element.propValue" :element="element" />
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue'
import OnEvent from '../common/OnEvent.vue'
import type { ComponentData } from '@/types/component'

export default {
  extends: OnEvent,
  props: {
    propValue: {
      type: String,
      required: true,
      default: '',
    },
    element: {
      type: Object as PropType<ComponentData>,
      default: () => {},
    },
  },
}
</script>

<style lang="scss" scoped>
.circle-shape {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  overflow: auto;
}
</style>

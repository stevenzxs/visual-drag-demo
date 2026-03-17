<template>
  <div class="group">
    <div>
      <template v-for="item in propValue" :key="item.id">
        <component
          :is="item.component"
          v-if="item.component"
          :id="'component' + item.id"
          class="component"
          :style="item.groupStyle"
          :prop-value="item.propValue"
          :element="item"
          :request="item.request"
        />
      </template>
    </div>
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
      type: Array as PropType<ComponentData[]>,
      default: () => [],
    },
    element: {
      type: Object as PropType<ComponentData>,
      default: () => ({}),
    },
  },
}
</script>

<style lang="scss" scoped>
.group {
  & > div {
    position: relative;
    width: 100%;
    height: 100%;

    .component {
      position: absolute;
    }
  }
}
</style>

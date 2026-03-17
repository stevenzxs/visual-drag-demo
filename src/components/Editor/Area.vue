<template>
  <div
    :style="{
      left: start.x + 'px',
      top: start.y + 'px',
      width: width + 'px',
      height: height + 'px',
    }"
    class="area"
  ></div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue'

interface Point {
  x: number
  y: number
}

export default defineComponent({
  props: {
    start: {
      type: Object as PropType<Point>,
      default: (): Point => ({ x: 0, y: 0 }),
    },
    width: {
      type: Number,
      default: 0,
    },
    height: {
      type: Number,
      default: 0,
    },
  },
})
</script>

<style lang="scss" scoped>
.area {
  border: 1px solid #70c0ff;
  position: absolute;
}
</style>

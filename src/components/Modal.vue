<template>
  <div v-if="show" class="modal-bg" @click="hide">
    <div class="fadeInLeft animated modal" @click="stopPropagation">
      <slot></slot>
    </div>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue'

export default {
  model: {
    prop: 'show',
    event: 'change',
  },
  props: {
    show: {
      type: Boolean as PropType<boolean>,
      default: false,
    },
  },
  emits: ['change'],
  methods: {
    hide(): void {
      this.$emit('change')
    },

    stopPropagation(e: MouseEvent): void {
      e.stopPropagation()
    },
  },
}
</script>

<style lang="scss" scoped>
.modal-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1001;

  .modal {
    width: 400px;
    background: var(--main-bg-color);
    height: 100%;
  }
}
</style>

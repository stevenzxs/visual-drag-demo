<template>
  <div v-if="modelValue" class="modal-bg" @click="hide">
    <div class="slideInRight animated modal" @click="stopPropagation">
      <slot></slot>
    </div>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue'

export default {
  props: {
    modelValue: {
      type: Boolean as PropType<boolean>,
      default: false,
    },
  },
  emits: ['update:modelValue'],
  methods: {
    hide(): void {
      this.$emit('update:modelValue', false)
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
    margin-left: auto;
    padding: 16px;
    box-sizing: border-box;
    overflow: hidden;
    display: flex;
    flex-direction: column;

    :deep(.n-tabs) {
      display: flex;
      flex-direction: column;
      height: 100%;
    }

    :deep(.n-tabs-nav) {
      flex-shrink: 0;
    }

    :deep(.n-tabs-pane-wrapper) {
      flex: 1;
      overflow: hidden;
    }

    :deep(.n-tab-pane) {
      height: 100%;
      overflow: hidden;
    }

    :deep(.n-scrollbar) {
      height: 100%;
    }

    :deep(.n-scrollbar-container) {
      height: 100%;
      max-height: none !important;
    }
  }
}
</style>

<template>
  <table class="v-table">
    <tbody>
      <tr
        v-for="(item, index) in propValue.data"
        :key="index"
        :class="{
          stripe: propValue.stripe && Boolean(Number(index) % 2),
          bold: propValue.thBold && Number(index) === 0,
        }"
      >
        <td v-for="(e, i) in item" :key="i">{{ e }}</td>
      </tr>
    </tbody>
  </table>
</template>

<script lang="ts">
import type { PropType } from 'vue'
import request from '@/utils/request'
import OnEvent from '../common/OnEvent.vue'
import type { ComponentData, ComponentRequest } from '@/types/component'

export default {
  extends: OnEvent,
  props: {
    propValue: {
      type: Object as PropType<Record<string, any>>,
      default: () => ({}),
    },
    request: {
      type: Object as PropType<ComponentRequest>,
      default: () => ({}),
    },
    element: {
      type: Object as PropType<ComponentData>,
      default: () => ({}),
    },
  },
  data(): { cancelRequest: (() => void) | null } {
    return {
      cancelRequest: null,
    }
  },
  created() {
    if (this.request) {
      this.cancelRequest = request(this.request, this.propValue, 'data')
    }
  },
  beforeUnmount() {
    this.request && this.cancelRequest()
  },
}
</script>

<style lang="scss" scoped>
.v-table {
  border-collapse: collapse;
  table-layout: fixed;
  word-break: break-all;
  word-wrap: break-word;

  td {
    border: 1px solid #ebeef5;
    height: 40px;
    width: 60px;
    padding: 10px;
  }

  .bold {
    font-weight: bold;
  }

  .stripe {
    background-color: #fafafa;
  }
}
</style>

<template>
  <v-chart ref="chart" class="chart" :option="propValue.option" autoresize />
</template>

<script lang="ts">
import type { PropType } from 'vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { ScatterChart, BarChart, LineChart } from 'echarts/charts'
import OnEvent from '../common/OnEvent.vue'
import { TitleComponent, TooltipComponent, LegendComponent, GridComponent } from 'echarts/components'
import VChart from 'vue-echarts'
import type { ComponentData } from '@/types/component'

use([
  CanvasRenderer,
  ScatterChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  BarChart,
  LineChart,
])

export default {
  components: {
    VChart,
  },
  extends: OnEvent,
  props: {
    propValue: {
      type: Object,
      require: true,
      default: () => {},
    },
    element: {
      type: Object as PropType<ComponentData>,
      default: () => {},
    },
  },
}
</script>

<style scoped>
.chart {
  height: 400px;
}
</style>

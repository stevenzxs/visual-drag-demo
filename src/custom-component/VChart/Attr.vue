<template>
  <div class="attr">
    <CommonAttr></CommonAttr>
    <n-form>
      <n-form-item label="标题">
        <n-switch v-model:value="option.title.show">
          <template #checked>显示标题</template>
          <template #unchecked>隐藏标题</template>
        </n-switch>
        <n-input v-model:value="option.title.text" placeholder="请输入内容" style="margin-top: 8px"> </n-input>
      </n-form-item>
      <n-form-item label="工具提示">
        <n-switch v-model:value="option.tooltip.show">
          <template #checked>显示提示</template>
          <template #unchecked>隐藏提示</template>
        </n-switch>
      </n-form-item>
      <n-form-item label="图例">
        <n-switch v-model:value="option.legend.show">
          <template #checked>显示图例</template>
          <template #unchecked>隐藏图例</template>
        </n-switch>
      </n-form-item>
      <n-form-item label="横坐标">
        <n-switch v-model:value="option.xAxis.show">
          <template #checked>显示横坐标</template>
          <template #unchecked>隐藏横坐标</template>
        </n-switch>
      </n-form-item>
      <n-form-item>
        <n-dropdown :options="chartOptions" @select="selectChart">
          <n-button>
            更换图表类型
            <template #icon>
              <n-icon>
                <ChevronDownOutline />
              </n-icon>
            </template>
          </n-button>
        </n-dropdown>
      </n-form-item>
      <n-form-item label="静态数据源">
        <n-button @click="openStaticDialog">修改数据</n-button>
      </n-form-item>
    </n-form>

    <n-modal v-model:show="dialogVisible" title="数据修改" preset="card" style="width: 75%">
      <div ref="ace" class="ace"></div>
      <template #footer>
        <n-space justify="end">
          <n-button type="primary" @click="updatedata">更新数据</n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import ace from 'ace-builds'
import 'ace-builds/src-min-noconflict/theme-chrome'
import 'ace-builds/src-min-noconflict/mode-json5'
import CommonAttr from '@/custom-component/common/CommonAttr.vue'
import type { ComponentData } from '@/types/component'
import type { AceEditor } from '@/types'

export default defineComponent({
  components: { CommonAttr },
  data(): {
    dialogVisible: boolean
    chartOptions: { key: string; label: string }[]
    editor?: AceEditor
  } {
    return {
      dialogVisible: false,
      chartOptions: [
        {
          key: 'bar',
          label: '柱状图',
        },
        {
          key: 'scatter',
          label: '散点图',
        },
        {
          key: 'line',
          label: '折线图',
        },
      ],
    }
  },
  computed: {
    curComponent(): ComponentData | null {
      return this.$store.state.curComponent
    },
    option(): Record<string, any> {
      return this.$store.state.curComponent?.propValue?.option || {}
    },
  },
  methods: {
    openStaticDialog() {
      this.dialogVisible = !this.dialogVisible
      this.$nextTick(() => {
        ace.config.set('basePath', 'https://cdnjs.cloudflare.com/ajax/libs/ace/1.4.14/')
        this.editor = ace.edit(this.$refs.ace as HTMLElement, {
          maxLines: 28,
          minLines: 28,
          fontSize: 14,
          theme: 'ace/theme/chrome',
          mode: 'ace/mode/json5',
          tabSize: 4,
          readOnly: false,
          enableBasicAutocompletion: true,
          enableLiveAutocompletion: true,
          enableSnippets: true,
        })
        // 初始化图表数据在editor中
        if (!this.curComponent?.propValue?.option) return
        const data = JSON.stringify(this.curComponent.propValue.option.series?.data || [])
        const xAxis = JSON.stringify(this.curComponent.propValue.option.xAxis?.data || [])
        this.editor.setValue(`${data}\n${xAxis}`)
      })
    },

    // 寻找数组[]
    findstring(str: string, ch1: string, ch2: string) {
      return str.substr(str.indexOf(ch1), str.indexOf(ch2) + 1)
    },

    // 更新数据editor中的数据修改
    updatedata() {
      if (!this.curComponent?.propValue?.option) return
      const str = this.editor!.getValue()
      const Arrdata = this.findstring(str, '[', ']')
      const ArrXAxis = this.findstring(str.substr(str.indexOf(']') + 1), '[', ']')
      this.curComponent.propValue.option.series.data = JSON.parse(Arrdata)
      this.curComponent.propValue.option.xAxis.data = JSON.parse(ArrXAxis)
      window.$message.success('更新成功')
      this.dialogVisible = !this.dialogVisible
    },

    // 更换表格类型
    selectChart(chart: string) {
      if (this.curComponent?.propValue?.option?.series) {
        this.curComponent.propValue.option.series.type = chart
      }
    },
  },
})
</script>

<style>
.ace {
  margin: 5px;
  margin-top: -20px;
  height: 600px;
  width: 100%;
}

.attr {
  margin: 13px;
}
</style>

<template>
  <n-collapse-item title="图片来源" name="imageSource">
    <n-form>
      <n-form-item v-if="curComponent.propValue.imageSource === 'upload'">
        <n-button type="primary" @click="handleInsertClick">插入图片</n-button>
        <input ref="fileInput" type="file" accept="image/*" hidden @change="handleFileChange" />
      </n-form-item>

      <n-form-item v-if="curComponent.propValue.imageSource === 'icon'" label="选择图标">
        <n-select
          v-model:value="curComponent.propValue.selectedIcon"
          placeholder="请选择图标"
          :options="iconOptions"
          @update:value="onIconSelect"
        />
      </n-form-item>

      <n-form-item v-if="curComponent.propValue.imageSource === 'custom'" label="图片地址">
        <n-input
          v-model:value="curComponent.propValue.customUrl"
          type="textarea"
          placeholder="请输入图片URL地址"
          :rows="3"
          @blur="onCustomUrlChange"
        />
      </n-form-item>
    </n-form>
  </n-collapse-item>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import type { ComponentData } from '@/types/component'
import { readImageFile } from '@/utils/fileUtils'

export default defineComponent({
  data() {
    return {
      iconOptions: [
        { label: '首页', value: 'icon-shouye' },
        { label: '用户', value: 'icon-yonghu' },
        { label: '设置', value: 'icon-shezhi' },
        { label: '搜索', value: 'icon-sousuo' },
        { label: '菜单', value: 'icon-caidan' },
        { label: '返回', value: 'icon-fanhui' },
        { label: '更多', value: 'icon-gengduo' },
        { label: '关闭', value: 'icon-guanbi' },
        { label: '添加', value: 'icon-tianjia' },
        { label: '删除', value: 'icon-shanchu' },
        { label: '编辑', value: 'icon-bianji' },
        { label: '收藏', value: 'icon-shoucang' },
        { label: '分享', value: 'icon-fenxiang' },
        { label: '下载', value: 'icon-xiazai' },
        { label: '上传', value: 'icon-shangchuan' },
        { label: '图片', value: 'icon-tupian' },
        { label: '文件', value: 'icon-wenjian' },
        { label: '文件夹', value: 'icon-wenjianjia' },
        { label: '日历', value: 'icon-rili' },
        { label: '时间', value: 'icon-shijian' },
      ],
    }
  },
  computed: {
    curComponent(): ComponentData {
      return this.$store.state.curComponent
    },
  },
  methods: {
    handleInsertClick(): void {
      ;(this.$refs.fileInput as HTMLInputElement)?.click()
    },

    async handleFileChange(e: Event): Promise<void> {
      const target = e.target as HTMLInputElement
      const file = target.files?.[0]

      if (!file) {
        console.log('没有选择文件')
        return
      }

      console.log('选择的文件:', file.name, file.type, file.size)

      try {
        const url = await readImageFile(file)
        console.log('读取的URL长度:', url.length)
        console.log('当前组件:', this.curComponent?.component, this.curComponent?.id)

        // 使用 Vue.set 或直接赋值确保响应式更新
        const newPropValue = { ...this.curComponent.propValue, url }
        console.log('新的 propValue:', newPropValue)

        this.$store.commit('setComponentPropValue', {
          propValue: newPropValue,
        })

        // 强制触发更新
        this.$forceUpdate()

        this.$store.commit('recordSnapshot')
        window.$message?.success('图片插入成功')

        console.log('提交 mutation 成功')
      } catch (error) {
        console.error('处理文件错误:', error)
        window.$message?.error(error instanceof Error ? error.message : '图片读取失败')
      }

      // 重置 input
      target.value = ''
    },

    onIconSelect(value: string) {
      this.$store.commit('setComponentPropValue', {
        propValue: {
          ...this.curComponent.propValue,
          url: `icon://${value}`,
        },
      })
      this.$store.commit('recordSnapshot')
    },

    onCustomUrlChange() {
      const url = this.curComponent.propValue.customUrl
      if (url) {
        this.$store.commit('setComponentPropValue', {
          propValue: {
            ...this.curComponent.propValue,
            url,
          },
        })
        this.$store.commit('recordSnapshot')
      }
    },
  },
})
</script>

<style lang="scss" scoped>
:deep(.n-collapse-item__content) {
  padding: 8px 4px;
  background-color: #fff;
}

.n-form-item {
  margin-bottom: 12px;
}

.n-radio-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>

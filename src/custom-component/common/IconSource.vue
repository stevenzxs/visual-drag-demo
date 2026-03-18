<template>
  <n-collapse-item title="图标来源" name="iconSource">
    <n-form>
      <n-form-item label="图标颜色">
        <n-color-picker v-model:value="curComponent.propValue.iconColor" show-alpha @update:value="onIconColorChange" />
      </n-form-item>
      <n-form-item label="SVG 代码">
        <n-input
          v-model:value="curComponent.propValue.svgCode"
          type="textarea"
          placeholder="请输入 SVG 代码，例如：<svg viewBox='0 0 24 24'>...</svg>"
          :rows="8"
          @update:value="onSvgCodeChange"
        />
      </n-form-item>
      <n-form-item>
        <div class="svg-tips">
          <p>提示：</p>
          <ul>
            <li>支持标准 SVG 代码</li>
            <li>图标将自动适应组件大小</li>
            <li>代码无效时将显示默认图标</li>
          </ul>
        </div>
      </n-form-item>
    </n-form>
  </n-collapse-item>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import type { ComponentData } from '@/types/component'

export default defineComponent({
  computed: {
    curComponent(): ComponentData {
      return this.$store.state.curComponent
    },
  },
  methods: {
    onSvgCodeChange() {
      this.$store.commit('setComponentPropValue', {
        propValue: this.curComponent.propValue,
      })
      this.$store.commit('recordSnapshot')
    },
    onIconColorChange() {
      this.$store.commit('setComponentPropValue', {
        propValue: this.curComponent.propValue,
      })
      this.$store.commit('recordSnapshot')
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

.svg-tips {
  font-size: 12px;
  color: #909399;
  padding: 8px;
  background-color: #f5f7fa;
  border-radius: 4px;

  p {
    margin: 0 0 4px 0;
    font-weight: 500;
  }

  ul {
    margin: 0;
    padding-left: 16px;

    li {
      margin-bottom: 2px;
    }
  }
}
</style>

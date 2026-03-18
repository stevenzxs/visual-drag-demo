<template>
  <div class="attr-list">
    <CommonAttr></CommonAttr>
    <n-form>
      <n-form-item label="镜像翻转">
        <div style="clear: both">
          <n-checkbox v-model:checked="curComponent.propValue.flip.horizontal">水平翻转</n-checkbox>
          <n-checkbox v-model:checked="curComponent.propValue.flip.vertical">垂直翻转</n-checkbox>
        </div>
      </n-form-item>
    </n-form>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import CommonAttr from '@/custom-component/common/CommonAttr.vue'
import type { ComponentData } from '@/types/component'

export default defineComponent({
  components: { CommonAttr },
  computed: {
    curComponent(): ComponentData {
      return this.$store.state.curComponent
    },
  },
})
</script>

<style lang="scss" scoped>
.attr-list {
  .n-form-item {
    margin-bottom: 12px;
  }
}
</style>

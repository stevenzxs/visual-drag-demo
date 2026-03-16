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

<script>
import CommonAttr from '@/custom-component/common/CommonAttr.vue'

export default {
  components: { CommonAttr },
  computed: {
    curComponent() {
      return this.$store.state.curComponent
    },
  },
}
</script>

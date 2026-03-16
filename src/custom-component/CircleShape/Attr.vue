<template>
  <div class="attr-list">
    <CommonAttr></CommonAttr>
    <n-form>
      <n-form-item label="内容">
        <n-input v-model:value="curComponent.propValue" type="textarea" :rows="3" />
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

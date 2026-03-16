<template>
  <div class="attr-list v-talbe-attr">
    <CommonAttr></CommonAttr>
    <EditTable></EditTable>
    <n-form>
      <n-form-item label="斑马纹">
        <n-switch v-model:value="propValue.stripe"></n-switch>
      </n-form-item>
      <n-form-item label="表头加粗">
        <n-switch v-model:value="propValue.thBold"></n-switch>
      </n-form-item>
    </n-form>
  </div>
</template>

<script>
import CommonAttr from '@/custom-component/common/CommonAttr'
import EditTable from './EditTable'

export default {
  components: { EditTable, CommonAttr },
  computed: {
    propValue() {
      return this.$store.state.curComponent.propValue
    },
  },
}
</script>

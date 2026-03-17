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

<script lang="ts">
import { defineComponent } from 'vue'
import CommonAttr from '@/custom-component/common/CommonAttr.vue'
import EditTable from './EditTable.vue'

export default defineComponent({
  components: { EditTable, CommonAttr },
  computed: {
    propValue(): Record<string, any> {
      return this.$store.state.curComponent.propValue
    },
  },
})
</script>

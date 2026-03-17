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

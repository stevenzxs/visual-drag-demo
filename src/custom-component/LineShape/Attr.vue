<template>
  <div class="attr-list">
    <CommonAttr></CommonAttr>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import CommonAttr from '@/custom-component/common/CommonAttr.vue'

export default defineComponent({
  components: { CommonAttr },
})
</script>

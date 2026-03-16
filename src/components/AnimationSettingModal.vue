<template>
  <n-modal
    v-model:show="centerDialogVisible"
    :title="`${config.label} 动画配置`"
    preset="card"
    style="width: 30%"
    :mask-closable="false"
    @update:show="handleCloseModal"
  >
    <div class="time">
      动画时长：<n-input-number
        v-model:value="config.animationTime"
        :min="0.1"
        :precision="2"
        :step="0.01"
        style="width: 150px"
      />
    </div>
    <div class="loop">
      是否循环：<n-switch v-model:value="config.isLoop" :disabled="isDisabled">
        <template #checked>是</template>
        <template #unchecked>否</template>
      </n-switch>
    </div>
    <template #footer>
      <n-space justify="end">
        <n-button @click="handleCloseModal">取 消</n-button>
        <n-button type="primary" @click="handleSaveSetting">确 定</n-button>
      </n-space>
    </template>
  </n-modal>
</template>

<script>
import { mapState } from 'vuex'
import eventBus from '@/utils/eventBus'

export default {
  name: 'AnimationSettingModal',
  props: {
    curIndex: {
      type: Number,
      default: 0,
    },
  },
  emits: ['close'],
  data() {
    return {
      centerDialogVisible: true,
      config: {},
    }
  },
  computed: {
    ...mapState(['curComponent']),
    isDisabled() {
      return this.curComponent.animations.length > 1
    },
  },
  created() {
    const { label, animationTime, isLoop = false, value } = this.curComponent.animations[this.curIndex] || {}
    this.config = {
      animationTime,
      label,
      isLoop,
      value,
    }
  },
  methods: {
    handleCloseModal() {
      this.$emit('close')
    },
    handleSaveSetting() {
      const { isLoop } = this.config
      this.$store.commit('alterAnimation', {
        index: this.curIndex,
        data: {
          animationTime: this.config.animationTime,
          isLoop,
        },
      })
      eventBus.emit('stopAnimation')
      this.handleCloseModal()
    },
  },
}
</script>

<style scoped lang="scss">
.loop {
  margin-top: 10px;
}
</style>

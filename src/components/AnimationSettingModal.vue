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

<script lang="ts">
import { mapState } from 'vuex'
import eventBus from '@/utils/eventBus'
import type { ComponentData, ComponentAnimation } from '@/types/component'
import type { EditorState } from '@/types/store'

interface ConfigData {
  label?: string
  animationTime?: number
  isLoop?: boolean
  value?: string
}

export default {
  name: 'AnimationSettingModal',
  props: {
    curIndex: {
      type: Number,
      default: 0,
    },
  },
  emits: ['close'],
  data(): {
    centerDialogVisible: boolean
    config: ConfigData
  } {
    return {
      centerDialogVisible: true,
      config: {},
    }
  },
  computed: {
    ...mapState({
      curComponent: (state: EditorState): ComponentData | null => state.curComponent,
    }),
    isDisabled(): boolean {
      return (this.curComponent?.animations?.length || 0) > 1
    },
  },
  created(): void {
    const animation = this.curComponent?.animations?.[this.curIndex] as ComponentAnimation & {
      animationTime?: number
      isLoop?: boolean
    }
    const { label, animationTime, isLoop = false, value } = animation || {}
    this.config = {
      animationTime,
      label,
      isLoop,
      value,
    }
  },
  methods: {
    handleCloseModal(): void {
      this.$emit('close')
    },
    handleSaveSetting(): void {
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

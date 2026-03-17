<template>
  <div class="animation-list">
    <div class="div-animation">
      <n-button @click="isShowAnimation = true">添加动画</n-button>
      <n-button @click="previewAnimate">预览动画</n-button>
      <div>
        <n-tag
          v-for="(tag, index) in (curComponent as ComponentData)?.animations || []"
          :key="index"
          closable
          @close="removeAnimation(index)"
          @click="handleAnimationSetting(index)"
        >
          {{ tag.label }}
          <template #icon>
            <n-icon><SettingsOutline /></n-icon>
          </template>
        </n-tag>
      </div>
    </div>

    <!-- 选择动画 -->
    <Modal v-model="isShowAnimation">
      <n-tabs v-model:value="animationActiveName">
        <n-tab-pane v-for="item in animationClassData" :key="item.label" :name="item.label" :tab="item.label">
          <n-scrollbar class="animate-container">
            <div
              v-for="animate in item.children"
              :ref="animate.value"
              :key="animate.value"
              class="animate"
              @mouseenter="runAnimation(animate)"
              @click="addAnimation(animate)"
            >
              <div>
                {{ animate.label }}
              </div>
            </div>
          </n-scrollbar>
        </n-tab-pane>
      </n-tabs>
    </Modal>
    <!-- 编辑动画配置 -->
    <AnimationSettingModal
      v-if="isShowAnimationSetting"
      :cur-index="curIndex"
      @close="isShowAnimationSetting = false"
    />
  </div>
</template>

<script lang="ts">
import type { ComponentPublicInstance } from 'vue'
import { SettingsOutline } from '@vicons/ionicons5'
import Modal from '@/components/Modal'
import eventBus from '@/utils/eventBus'
import animationClassData, { type AnimationClassCategory } from '@/utils/animationClassData'
import { mapState } from 'vuex'
import runAnimation from '@/utils/runAnimation'
import AnimationSettingModal from './AnimationSettingModal.vue'
import type { ComponentData, ComponentAnimation } from '@/types/component'
import type { EditorState } from '@/types/store'

interface AnimationWithPending extends ComponentAnimation {
  pending?: boolean
}

export default {
  components: {
    Modal,
    AnimationSettingModal,
    SettingsOutline,
  },
  data(): {
    isShowAnimation: boolean
    hoverPreviewAnimate: string
    animationActiveName: string
    animationClassData: AnimationClassCategory[]
    showAnimatePanel: boolean
    timer: ReturnType<typeof setTimeout> | null
    isShowAnimationSetting: boolean
    curIndex: number
  } {
    return {
      isShowAnimation: false,
      hoverPreviewAnimate: '',
      animationActiveName: '进入',
      animationClassData: animationClassData as AnimationClassCategory[],
      showAnimatePanel: false,
      timer: null,
      isShowAnimationSetting: false,
      curIndex: 0,
    }
  },
  computed: {
    ...mapState({
      curComponent: (state: EditorState): ComponentData | null => state.curComponent,
    }),
  },
  methods: {
    addAnimation(animate: ComponentAnimation): void {
      this.$store.commit('addAnimation', animate)
      this.isShowAnimation = false
    },

    previewAnimate(): void {
      eventBus.emit('runAnimation')
    },

    removeAnimation(index: number): void {
      this.$store.commit('removeAnimation', index)
      if (!this.curComponent?.animations?.length) {
        eventBus.emit('stopAnimation')
      }
    },

    handleAnimationSetting(index: number): void {
      this.isShowAnimationSetting = true
      this.curIndex = index
    },

    async runAnimation(animate: AnimationWithPending): Promise<void> {
      if (animate.pending) return

      animate.pending = true
      const refs = this.$refs[animate.value] as ComponentPublicInstance[]
      if (refs && refs.length > 0) {
        await runAnimation(refs[0].$el, [animate])
      }

      setTimeout(() => {
        animate.pending = false
      }, 100)
    },
  },
}
</script>

<style lang="scss">
.animation-list {
  .cursor {
    cursor: pointer;
  }

  .div-animation {
    text-align: center;

    & > div {
      margin-top: 20px;
    }

    .n-tag {
      display: block;
      width: 50%;
      margin: auto;
      margin-bottom: 10px;
      cursor: pointer;
    }
  }

  .n-scrollbar-container {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    padding-left: 10px;

    .animate {
      cursor: pointer;
    }

    .animate > div {
      width: 100px;
      height: 60px;
      background: #f5f8fb;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 12px;
      margin-bottom: 10px;
      font-size: 12px;
      color: #333;
      border-radius: 3px;
      user-select: none;
      cursor: pointer;
    }
  }
}
</style>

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
import { SettingsOutline } from '@vicons/ionicons5'
import Modal from '@/components/Modal'
import eventBus from '@/utils/eventBus'
import animationClassData, { type AnimationClassCategory } from '@/utils/animationClassData'
import { mapState } from 'vuex'
import runAnimation from '@/utils/runAnimation'
import AnimationSettingModal from './AnimationSettingModal.vue'
import type { ComponentData, ComponentAnimation } from '@/types/component'
import type { EditorState } from '@/types/store'
import { deepCopy } from '@/utils/utils'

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
      // 深拷贝动画对象，避免引用问题
      const animation = deepCopy(animate)
      this.$store.commit('addAnimation', animation)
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
      // 在 v-for 中使用 :ref，返回的是 HTMLElement 数组
      const refs = this.$refs[animate.value] as HTMLElement[]
      if (refs && refs.length > 0) {
        await runAnimation(refs[0], [animate])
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
  padding: 16px;

  .div-animation {
    .n-button {
      margin-right: 8px;
      margin-bottom: 12px;

      &:last-child {
        margin-right: 0;
      }
    }

    & > div {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 12px;
    }

    .n-tag {
      display: inline-flex;
      justify-content: center;
      align-items: center;
      margin: 0;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        transform: translateY(-1px);
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      }
    }
  }

  .animate-container {
    height: 100%;

    :deep(.n-scrollbar-content) {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      padding: 16px;
    }

    .animate {
      cursor: pointer;
      transition: all 0.2s;
      width: 100%;

      &:hover {
        transform: translateY(-2px);
      }

      > div {
        height: 60px;
        background: var(--placeholder-bg-color, #f5f8fb);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        color: var(--text-color, #333);
        border-radius: 6px;
        user-select: none;
        cursor: pointer;
        border: 1px solid var(--border-color, #e0e0e0);
        transition: all 0.2s;

        &:hover {
          background: var(--actived-bg-color-light, #ecf5ff);
          border-color: var(--actived-bg-color, #409eff);
        }
      }
    }
  }
}
</style>

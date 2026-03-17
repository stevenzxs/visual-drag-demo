<template>
  <div :class="!isDarkMode ? 'home' : 'home dark'">
    <Toolbar />

    <main>
      <!-- 左侧组件列表 -->
      <section :class="leftList ? 'left active' : 'left inactive'">
        <ComponentList />
        <RealTimeComponentList />
      </section>
      <n-button title="show-list-btn" class="btn show-list left-btn" @click="isShowLeft">
        <template #icon>
          <n-icon>
            <ChevronBack v-if="leftList" />
            <ChevronForward v-else />
          </n-icon>
        </template>
      </n-button>
      <!-- 中间画布 -->
      <section class="center" :style="rightList ? 'margin-right:288px' : 'margin-right:10px'">
        <div
          class="content"
          @drop="handleDrop"
          @dragover="handleDragOver"
          @mousedown="handleMouseDown"
          @mouseup="deselectCurComponent"
        >
          <Editor />
        </div>
      </section>
      <!-- 右侧属性列表 -->
      <section :class="rightList ? 'right active' : 'right inactive'">
        <n-tabs v-if="curComponent" v-model:value="activeName">
          <n-tab-pane name="attr" tab="属性">
            <component :is="curComponent.component + 'Attr'" v-if="curComponent?.component" />
          </n-tab-pane>
          <n-tab-pane name="animation" tab="动画" style="padding-top: 20px">
            <AnimationList />
          </n-tab-pane>
          <n-tab-pane name="events" tab="事件" style="padding-top: 20px">
            <EventList />
          </n-tab-pane>
        </n-tabs>
        <CanvasAttr v-else></CanvasAttr>
      </section>
      <n-button title="show-list-btn" class="btn show-list right-btn" @click="isShowRight">
        <template #icon>
          <n-icon>
            <ChevronForward v-if="rightList" />
            <ChevronBack v-else />
          </n-icon>
        </template>
      </n-button>
    </main>
  </div>
</template>

<script>
import { ChevronBack, ChevronForward } from '@vicons/ionicons5'
import Editor from '@/components/Editor/index'
import ComponentList from '@/components/ComponentList' // 左侧列表组件
import AnimationList from '@/components/AnimationList' // 右侧动画列表
import EventList from '@/components/EventList' // 右侧事件列表
import componentList from '@/custom-component/component-list' // 左侧列表数据
import Toolbar from '@/components/Toolbar'
import { deepCopy } from '@/utils/utils'
import { mapState } from 'vuex'
import generateID from '@/utils/generateID'
import { listenGlobalKeyDown } from '@/utils/shortcutKey'
import RealTimeComponentList from '@/components/RealTimeComponentList'
import CanvasAttr from '@/components/CanvasAttr'
import { changeComponentSizeWithScale } from '@/utils/changeComponentsSizeWithScale'
import { setDefaultcomponentData } from '@/store/snapshot'

export default {
  components: {
    Editor,
    ComponentList,
    AnimationList,
    EventList,
    Toolbar,
    RealTimeComponentList,
    CanvasAttr,
    ChevronBack,
    ChevronForward,
  },
  data() {
    return {
      activeName: 'attr',
      reSelectAnimateIndex: undefined,
      leftList: true,
    }
  },
  computed: {
    ...mapState([
      'componentData',
      'curComponent',
      'isClickComponent',
      'canvasStyleData',
      'editor',
      'rightList',
      'isDarkMode',
    ]),
    scale() {
      return this.canvasStyleData.scale / 100
    },
  },
  created() {
    this.restore()
    // 全局监听按键事件
    listenGlobalKeyDown()
    const savedMode = localStorage.getItem('isDarkMode')
    if (savedMode !== null) {
      this.$store.commit('toggleDarkMode', JSON.parse(savedMode))
    } else {
      this.$store.isDarkMode = false
    }
  },
  methods: {
    restore() {
      // 用保存的数据恢复画布
      if (localStorage.getItem('canvasData')) {
        setDefaultcomponentData(JSON.parse(localStorage.getItem('canvasData')))
        this.$store.commit('setComponentData', JSON.parse(localStorage.getItem('canvasData')))
      }

      if (localStorage.getItem('canvasStyle')) {
        this.$store.commit('setCanvasStyle', JSON.parse(localStorage.getItem('canvasStyle')))
      }
    },

    handleDrop(e) {
      e.preventDefault()
      e.stopPropagation()

      const index = e.dataTransfer.getData('index')
      const rectInfo = this.editor.getBoundingClientRect()
      if (index && componentList[index]) {
        const component = deepCopy(componentList[index])
        if (!component.style) {
          component.style = {}
        }
        component.style.top = (e.clientY - rectInfo.y) / this.scale
        component.style.left = (e.clientX - rectInfo.x) / this.scale
        component.id = generateID()

        // 根据画面比例修改组件样式比例
        changeComponentSizeWithScale(component)

        this.$store.commit('addComponent', { component })
        this.$store.commit('recordSnapshot')
      }
    },

    handleDragOver(e) {
      e.preventDefault()
      e.dataTransfer.dropEffect = 'copy'
    },

    handleMouseDown(e) {
      e.stopPropagation()
      this.$store.commit('setClickComponentStatus', false)
      this.$store.commit('setInEditorStatus', true)
    },

    deselectCurComponent(e) {
      if (!this.isClickComponent) {
        this.$store.commit('setCurComponent', { component: null, index: null })
      }

      // 0 左击 1 滚轮 2 右击
      if (e.button != 2) {
        this.$store.commit('hideContextMenu')
      }
    },
    isShowLeft() {
      let newleftList = !this.leftList
      this.leftList = newleftList
    },
    isShowRight() {
      this.$store.commit('isShowRightList')
    },
  },
}
</script>

<style lang="scss">
.home {
  height: 100vh;
  background: var(--main-bg-color);

  main {
    height: calc(100% - 64px);
    position: relative;
    background: var(--secondary-bg-color);

    .show-list {
      position: absolute;
      z-index: 9;
      top: 40%;
      transition: all 0.3s;
    }

    .left-btn,
    .right-btn {
      background: var(--main-bg-color);
      color: var(--button-text-color);
      border: 1px;
    }

    .left-btn {
      left: 200px;
      border-radius: 0 50% 50% 0;
      padding: 9px 4px 9px 2px;
    }

    .right-btn {
      right: 288px;
      border-radius: 50% 0 0 50%;
      padding: 9px 2px 9px 4px;
    }

    .left,
    .right {
      position: absolute;
      height: 100%;
      top: 0;
      transition: all 0.3s;
      background: var(--main-bg-color);
      color: var(--text-color);
    }

    .left {
      width: 200px;
      left: 0;

      .real-time-component-list .list:hover {
        color: var(--text-color);
      }

      .real-time-component-list .actived.list {
        color: var(--actived-text-color);
        background-color: var(--actived-bg-color);
      }

      .real-time-component-list .list {
        color: var(--text-color);
      }

      > div {
        overflow: auto;

        > :first-child {
          border-bottom: 1px solid var(--border-color);
        }
      }
    }

    .center {
      margin: 0 288px 0 200px;
      background: var(--secondary-bg-color);
      height: 100%;
      overflow: auto;
      padding: 20px;
      transition: all 0.3s;
    }

    .placeholder {
      text-align: center;
      color: var(--placeholder-text-color);
    }

    .left.inactive {
      width: 10px;
      overflow: hidden;

      div {
        opacity: 0;
      }
    }

    .left.inactive ~ .center {
      margin-left: 10px;
    }

    .left.inactive ~ .btn.left-btn {
      left: 10px;
    }

    .right {
      position: absolute;
      height: 100%;
      width: 288px;
      right: 0;
      top: 0;
      transition: all 0.3s;
      overflow-y: auto;
      background-color: var(--main-bg-color);

      .n-select {
        width: 100%;
      }

      .n-form-item-label {
        color: var(--text-color);
      }

      .n-tabs-tab {
        color: var(--text-color);

        &.n-tabs-tab--active {
          color: var(--actived-text-color);
        }
      }

      .n-input .n-input__input-el,
      .n-input .n-input__textarea-el {
        background-color: var(--placeholder-bg-color);
        color: var(--text-color);
      }

      .n-input {
        background-color: var(--placeholder-bg-color);
        color: var(--text-color);
        --n-border-color: var(--border-color);
      }

      .n-input-number .n-input__input-el,
      .n-input .n-input__input-el,
      .n-input .n-input__textarea-el {
        text-align: left;
      }

      .n-select .n-base-selection-input {
        text-align: left;
      }

      .n-select-dropdown__option {
        color: var(--text-color);
      }

      .linkage-container .linkage-component {
        border-color: var(--border-color);

        .div-guanbi {
          color: var(--border-color);
          border-color: var(--border-color);
        }
      }
    }

    .right.inactive {
      width: 10px;
      overflow: hidden;

      div {
        opacity: 0;
      }
    }

    .right.inactive ~ .btn.right-btn {
      right: 10px;
    }

    .center {
      margin-left: 200px;
      margin-right: 288px;
      background: var(--secondary-bg-color);
      height: 100%;
      overflow: auto;
      padding: 20px;
      transition: all 0.3s;

      .content {
        width: 100%;
        height: 100%;
        overflow: auto;
      }
    }
  }

  .placeholder {
    text-align: center;
    color: var(--placeholder-text-color);
  }

  .global-attr {
    padding: 10px;
  }

  .n-collapse {
    --n-divider-color: var(--border-color);
  }

  .n-collapse-item__header,
  .n-collapse-item__content {
    border-color: var(--border-color);
    background-color: var(--main-bg-color);
    color: var(--text-color);
  }

  .n-collapse-item__header--active {
    border-bottom-color: transparent !important;
  }

  .n-tabs-tab {
    color: var(--text-color);
  }

  .animation-list {
    .n-tabs.n-tabs--top {
      background-color: var(--main-bg-color);
    }

    .n-scrollbar-container {
      margin-top: 30px;
    }
  }

  .ace {
    background: var(--ace-bg-color);
    border-color: var(--main-bg-color);

    .ace_editor,
    .ace_gutter {
      background-color: var(--main-bg-color);
      color: var(--text-color);
    }
  }
}
</style>

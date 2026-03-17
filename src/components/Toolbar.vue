<template>
  <div>
    <div :class="isDarkMode ? 'dark toolbar' : 'toolbar'">
      <n-button @click="onAceEditorChange">JSON</n-button>
      <n-button @click="onImportJSON">导入</n-button>
      <n-button @click="onExportJSON">导出</n-button>
      <n-button @click="undo">撤消</n-button>
      <n-button @click="redo">重做</n-button>
      <label for="input" class="insert">
        插入图片
        <input id="input" type="file" hidden @change="handleFileChange" />
      </label>

      <n-button style="margin-left: 10px" @click="preview(false)"> 预览 </n-button>
      <n-button @click="save">保存</n-button>
      <n-button @click="clearCanvas">清空画布</n-button>
      <n-button :disabled="!areaData?.components?.length" @click="compose"> 组合 </n-button>
      <n-button
        :disabled="!curComponent || curComponent.isLock || curComponent.component != 'Group'"
        @click="decompose"
      >
        拆分
      </n-button>

      <n-button :disabled="!curComponent || curComponent.isLock" @click="lock"> 锁定 </n-button>
      <n-button :disabled="!curComponent || !curComponent.isLock" @click="unlock"> 解锁 </n-button>
      <n-button @click="preview(true)">截图</n-button>

      <div class="canvas-config">
        <span>画布大小</span>
        <input v-model="canvasStyleData.width" />
        <span>*</span>
        <input v-model="canvasStyleData.height" />
      </div>
      <div class="canvas-config">
        <span>画布比例</span>
        <input v-model="scale" @input="handleScaleChange" />
        %
      </div>
      <n-switch v-model:value="switchValue" class="dark-mode-switch" @update:value="handleToggleDarkMode">
        <template #checked-icon>
          <n-icon><SunnyOutline /></n-icon>
        </template>
        <template #unchecked-icon>
          <n-icon><MoonOutline /></n-icon>
        </template>
      </n-switch>
      <div class="align-dropdown-wrapper">
        <n-dropdown
          v-if="showComponentAlign"
          :options="alignOptions"
          class="align-dropdown"
          trigger="click"
          @select="handleComponentAlign"
        >
          <n-button type="primary">
            对齐方式
            <template #icon>
              <n-icon>
                <ChevronDownOutline />
              </n-icon>
            </template>
          </n-button>
        </n-dropdown>
        <n-button v-else type="primary" disabled class="align-placeholder">
          对齐方式
          <template #icon>
            <n-icon>
              <ChevronDownOutline />
            </n-icon>
          </template>
        </n-button>
      </div>
    </div>

    <!-- 预览 -->
    <Preview v-if="isShowPreview" :is-screenshot="isScreenshot" @close="handlePreviewChange" />
    <AceEditor v-if="isShowAceEditor" @close-editor="closeEditor" />

    <n-modal
      v-model:show="isShowDialog"
      :title="isExport ? '导出数据' : '导入数据'"
      preset="card"
      style="width: 600px"
      :mask-closable="false"
    >
      <n-input v-model:value="jsonData" type="textarea" :rows="20" placeholder="请输入 JSON 数据"></n-input>
      <template #footer>
        <n-space justify="end">
          <n-button @click="isShowDialog = false">取 消</n-button>
          <n-upload v-show="!isExport" :show-file-list="false" accept="application/json" @before-upload="beforeUpload">
            <n-button type="primary">选择 JSON 文件</n-button>
          </n-upload>
          <n-button type="primary" @click="processJSON">确 定</n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<script lang="ts">
import type { ComponentInternalInstance } from 'vue'
import { SunnyOutline, MoonOutline, ChevronDownOutline } from '@vicons/ionicons5'
import generateID from '@/utils/generateID'
import toast from '@/utils/toast'
import Preview from '@/components/Editor/Preview'
import AceEditor from '@/components/Editor/AceEditor.vue'
import { commonStyle, commonAttr } from '@/custom-component/component-list'
import eventBus from '@/utils/eventBus'
import { $ } from '@/utils/utils'
import changeComponentsSizeWithScale, { changeComponentSizeWithScale } from '@/utils/changeComponentsSizeWithScale'
import { getComponentRotatedStyle } from '@/utils/style'
import type { ComponentData, CanvasStyleData } from '@/types/component'
import type { EditorState } from '@/types/store'

interface AlignItem {
  label: string
  value: string
  isDisabled?: boolean
}

interface AlignOption {
  label: string
  key: string
  disabled: boolean
}

export default {
  components: {
    Preview,
    AceEditor,
    SunnyOutline,
    MoonOutline,
    ChevronDownOutline,
  },
  data(): {
    isShowPreview: boolean
    isShowAceEditor: boolean
    timer: ReturnType<typeof setTimeout> | null
    isScreenshot: boolean
    scale: number
    switchValue: boolean
    isShowDialog: boolean
    jsonData: string
    isExport: boolean
    alignList: AlignItem[]
  } {
    return {
      isShowPreview: false,
      isShowAceEditor: false,
      timer: null,
      isScreenshot: false,
      scale: 100,
      switchValue: false,
      isShowDialog: false,
      jsonData: '',
      isExport: false,
      alignList: [
        { label: '左对齐', value: 'leftAlign' },
        { label: '水平居中', value: 'centerAlign' },
        { label: '右对齐', value: 'rightAlign' },
        { label: '顶对齐', value: 'topAlign' },
        { label: '垂直居中', value: 'middleAlign' },
        { label: '底对齐', value: 'bottomAlign' },
        { label: '水平等间距', value: 'horizontalSpacing', isDisabled: true },
        { label: '垂直等间距', value: 'verticalSpacing', isDisabled: true },
      ],
    }
  },
  computed: {
    componentData(): ComponentData[] {
      return (this.$store.state as any).componentData
    },
    canvasStyleData(): CanvasStyleData {
      return (this.$store.state as any).canvasStyleData
    },
    areaData(): { components?: ComponentData[] } {
      return (this.$store.state as any).areaData
    },
    curComponent(): ComponentData | null {
      return (this.$store.state as any).curComponent
    },
    curComponentIndex(): number | null {
      return (this.$store.state as any).curComponentIndex
    },
    isDarkMode(): boolean {
      return (this.$store.state as any).isDarkMode
    },
    showComponentAlign(): boolean {
      return (this.curComponent && !this.curComponent.isLock) || this.areaData?.components?.length > 1
    },
    alignOptions(): AlignOption[] {
      return this.alignList.map((item) => ({
        label: item.label,
        key: item.value,
        disabled: item.isDisabled && this.areaData?.components?.length < 3,
      }))
    },
  },
  created(): void {
    eventBus.on('preview', this.preview)
    eventBus.on('save', this.save)
    eventBus.on('clearCanvas', this.clearCanvas)

    this.scale = this.canvasStyleData.scale
    const savedMode = JSON.parse(localStorage.getItem('isDarkMode') || 'false')
    if (savedMode) {
      this.handleToggleDarkMode(savedMode)
    }
  },
  methods: {
    handleComponentAlign(command: string): void {
      this.$store.commit(command)
      this.$store.commit('recordSnapshot')
      let top = Infinity
      let left = Infinity
      let right = -Infinity
      let bottom = -Infinity
      if (this.areaData?.components?.length > 1) {
        this.areaData.components.forEach((component: ComponentData) => {
          let style = getComponentRotatedStyle(component.style)
          if (style.left < left) left = style.left
          if (style.top < top) top = style.top
          if (style.right > right) right = style.right
          if (style.bottom > bottom) bottom = style.bottom
        })
        this.$store.commit('setAreaData', {
          style: { left, top, width: right - left, height: bottom - top },
          components: this.areaData.components,
        })
      }
    },
    handleToggleDarkMode(value: boolean): void {
      if (value !== null) {
        this.$store.commit('toggleDarkMode', value)
        this.switchValue = value
      }
    },
    handleScaleChange(): void {
      if (this.timer) {
        clearTimeout(this.timer)
      }
      this.$store.commit('setLastScale', this.scale)
      this.timer = setTimeout(() => {
        this.scale = ~~this.scale || 1
        changeComponentsSizeWithScale(this.scale)
      }, 1000)
    },

    onAceEditorChange(): void {
      this.isShowAceEditor = !this.isShowAceEditor
    },

    closeEditor(): void {
      this.onAceEditorChange()
    },

    lock(): void {
      this.$store.commit('lock')
    },

    unlock(): void {
      this.$store.commit('unlock')
    },

    compose(): void {
      this.$store.commit('compose')
      this.$store.commit('recordSnapshot')
    },

    decompose(): void {
      this.$store.commit('decompose')
      this.$store.commit('recordSnapshot')
    },

    undo(): void {
      this.$store.commit('undo')
    },

    redo(): void {
      this.$store.commit('redo')
    },

    handleFileChange(e: Event): void {
      const target = e.target as HTMLInputElement
      const file = target.files?.[0]
      if (!file) return

      if (!file.type.includes('image')) {
        toast('只能插入图片')
        return
      }

      const reader = new FileReader()
      reader.onload = (res) => {
        const fileResult = res.target?.result as string
        const img = new Image()
        img.onload = () => {
          const component: ComponentData = {
            ...commonAttr,
            id: generateID(),
            component: 'Picture',
            label: '图片',
            icon: '',
            propValue: { url: fileResult, flip: { horizontal: false, vertical: false } },
            style: { ...commonStyle, top: 0, left: 0, width: img.width, height: img.height },
          }
          changeComponentSizeWithScale(component)
          this.$store.commit('addComponent', { component })
          this.$store.commit('recordSnapshot')
          $('#input').setAttribute('type', 'text')
          $('#input').setAttribute('type', 'file')
        }
        img.src = fileResult
      }
      reader.readAsDataURL(file)
    },

    preview(isScreenshot: boolean): void {
      this.isScreenshot = isScreenshot
      this.isShowPreview = true
      this.$store.commit('setEditMode', 'preview')
    },

    save(): void {
      localStorage.setItem('canvasData', JSON.stringify(this.componentData))
      localStorage.setItem('canvasStyle', JSON.stringify(this.canvasStyleData))
      window.$message.success('保存成功')
    },

    clearCanvas(): void {
      this.$store.commit('setCurComponent', { component: null, index: null })
      this.$store.commit('setComponentData', [])
      this.$store.commit('recordSnapshot')
    },

    handlePreviewChange(): void {
      this.isShowPreview = false
      this.$store.commit('setEditMode', 'edit')
    },

    onImportJSON(): void {
      this.jsonData = ''
      this.isExport = false
      this.isShowDialog = true
    },

    processJSON(): void {
      try {
        const data = JSON.parse(this.jsonData)

        if (this.isExport) {
          this.downloadFileUtil(this.jsonData, 'application/json', 'data.json')
        } else if (Array.isArray(data)) {
          this.$store.commit('setComponentData', data)
        } else if (data && typeof data === 'object') {
          if (data.componentData && Array.isArray(data.componentData)) {
            this.$store.commit('setComponentData', data.componentData)
          }
          if (data.canvasStyleData && typeof data.canvasStyleData === 'object') {
            this.$store.commit('setCanvasStyle', data.canvasStyleData)
          }
        } else {
          window.$message.error('数据格式错误，请传入合法的 JSON 格式数据')
          return
        }

        this.isShowDialog = false
      } catch (error) {
        window.$message.error('数据格式错误，请传入合法的 JSON 格式数据')
      }
    },

    onExportJSON(): void {
      this.isShowDialog = true
      this.isExport = true
      const exportData = {
        componentData: this.componentData,
        canvasStyleData: this.canvasStyleData,
      }
      this.jsonData = JSON.stringify(exportData, null, 4)
    },

    downloadFileUtil(data: string, type: string, fileName: string = ''): void {
      const url = window.URL.createObjectURL(new Blob([data], { type }))
      const link = document.createElement('a')
      link.style.display = 'none'
      link.href = url
      link.setAttribute('download', fileName)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },

    beforeUpload(e: File): boolean {
      const reader = new FileReader()
      reader.readAsText(e)
      const self = this as ComponentInternalInstance
      reader.onload = function () {
        ;(self as any).jsonData = this.result
      }
      return false
    },
  },
}
</script>

<style lang="scss" scoped>
.toolbar {
  padding: 15px 10px;
  white-space: nowrap;
  overflow-x: auto;
  background: var(--main-bg-color);
  border-color: var(--ace-bg-color);
  border-bottom: 1px solid var(--border-color);
  min-height: 64px;
  box-sizing: border-box;

  .align-dropdown-wrapper {
    display: inline-block;
    margin-left: 10px;
    vertical-align: middle;

    .align-dropdown,
    .align-placeholder {
      margin-left: 0;
    }
  }

  .canvas-config {
    display: inline-block;
    margin-left: 10px;
    font-size: 14px;
    color: var(--text-color);

    input {
      width: 50px;
      margin-left: 4px;
      outline: none;
      padding: 0 5px;
      border: 1px solid var(--border-color);
      color: #606266;
    }

    span {
      margin-left: 10px;
    }
  }

  .n-button {
    background: var(--main-bg-color);
    border: 1px solid var(--toolbar-border-color);
    color: var(--button-text-color);
  }

  .n-button:hover {
    background: var(--button-active-text-color);
    border-color: var(--actived-bg-color);
    color: var(--main-bg-color);
  }

  .insert {
    display: inline-block;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    border: 1px solid var(--toolbar-border-color);
    color: var(--text-color);
    appearance: none;
    text-align: center;
    box-sizing: border-box;
    outline: 0;
    margin: 0;
    transition: 0.1s;
    font-weight: 500;
    padding: 9px 15px;
    font-size: 12px;
    border-radius: 3px;
    margin-left: 10px;
  }

  .insert {
    background: var(--main-bg-color);
    border: 1px solid var(--toolbar-border-color);
    color: var(--button-text-color);

    &:active {
      background: var(--button-active-text-color);
      border-color: var(--actived-bg-color);
      color: var(--main-bg-color);
    }

    &:hover {
      background: var(--button-active-text-color);
      border-color: var(--actived-bg-color);
      color: var(--main-bg-color);
    }
  }

  .n-button.n-button--disabled {
    color: var(--disable-text-color);
    border-color: var(--disable-border-color);
    background: var(--main-bg-color);

    &:hover {
      background: var(--main-bg-color);
    }
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;

  & > * {
    margin-left: 10px;
  }
}
</style>

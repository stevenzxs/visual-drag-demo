<template>
  <div class="ace">
    <div class="header">
      <n-button class="btn" @click="openSearchBox">
        <template #icon
          ><n-icon><SearchOutline /></n-icon>
        </template>
        查找
      </n-button>
      <n-button class="btn" @click="closeEditor">
        <template #icon
          ><n-icon><CloseOutline /></n-icon>
        </template>
        关闭
      </n-button>
    </div>
    <div class="ace-editor">
      <div ref="ace" class="editor" />
    </div>
    <div class="footer">
      <n-button type="primary" @click="setCode"> 重置代码 </n-button>
      <n-button type="success" @click="getCode"> 保存提交 </n-button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { mapState } from 'vuex'
import { SearchOutline, CloseOutline } from '@vicons/ionicons5'
import ace from 'ace-builds'
import 'ace-builds/src-min-noconflict/theme-one_dark'
import 'ace-builds/src-min-noconflict/ext-searchbox'
import 'ace-builds/src-min-noconflict/mode-json5'
import 'ace-builds/src-min-noconflict/ext-language_tools'
import type { ComponentData, CanvasStyleData } from '@/types'

type AceEditor = ReturnType<typeof ace.edit>

export default defineComponent({
  name: 'AceEditor',
  components: {
    SearchOutline,
    CloseOutline,
  },
  emits: ['closeEditor'],
  data() {
    return {
      editor: null as AceEditor | null,
      obj: null as ComponentData | CanvasStyleData | null,
    }
  },
  computed: {
    ...mapState(['canvasStyleData', 'curComponent']),
  },
  watch: {
    curComponent() {
      this.setCode()
    },
    canvasStyleData() {
      this.setCode()
    },
  },
  mounted() {
    ace.config.set('basePath', 'https://cdnjs.cloudflare.com/ajax/libs/ace/1.4.14/')
    this.editor = ace.edit(this.$refs.ace as HTMLElement, {
      maxLines: 40,
      minLines: 40,
      fontSize: 14,
      theme: 'ace/theme/one_dark',
      mode: 'ace/mode/json5',
      tabSize: 4,
      readOnly: false,
      enableBasicAutocompletion: true,
      enableLiveAutocompletion: true,
      enableSnippets: true,
    })

    this.obj = (this.curComponent as ComponentData) || (this.canvasStyleData as CanvasStyleData)
    this.editor.setValue(JSON.stringify(this.obj, null, 4))
  },
  methods: {
    setCode(): void {
      this.obj = (this.curComponent as ComponentData) || (this.canvasStyleData as CanvasStyleData)
      if (this.editor) {
        this.editor.setValue(JSON.stringify(this.obj, null, 4))
      }
    },

    getCode(): void {
      if (this.editor) {
        const str = this.editor.getValue()
        if (!this.curComponent) {
          this.$store.commit('aceSetCanvasData', JSON.parse(str))
        } else {
          this.$store.commit('aceSetcurComponent', JSON.parse(str))
        }
      }
    },

    updateEditorTheme(theme: string): void {
      if (this.editor) {
        this.editor.setTheme(theme)
      }
    },

    openSearchBox(): void {
      if (this.editor) {
        this.editor.execCommand('find')
      }
    },

    closeEditor(): void {
      this.$emit('closeEditor')
    },
  },
})
</script>

<style lang="scss" scoped>
.ace {
  position: absolute;
  height: calc(100% - 80px);
  width: 550px;
  top: 63px;
  background-color: #fff;
  border: 1px solid #ddd;
  z-index: 100;
  padding: 10px;

  .header,
  .footer {
    display: flex;
    justify-content: flex-end;
  }

  .ace-editor {
    height: calc(100% - 80px);
    overflow: auto;
  }
}

.editor {
  margin: 10px 0;
}
</style>

<template>
  <n-collapse-item title="组件联动（预览生效）" name="linkage" class="linkage-container">
    <n-form>
      <div v-for="(item, index) in linkage.data" :key="index" class="linkage-component">
        <div class="div-guanbi" @click="deleteLinkageData(index)">
          <span class="iconfont icon-guanbi"></span>
        </div>
        <n-select v-model:value="item.id" placeholder="请选择联动组件" class="testtest">
          <n-option
            v-for="(component, i) in componentData"
            :key="component.id"
            :value="component.id"
            :label="component.label"
          >
            <div @mouseenter="onEnter(i)" @mouseleave="onOut(i)">{{ component.label }}</div>
          </n-option>
        </n-select>
        <n-select v-model:value="item.event" placeholder="请选择监听事件">
          <n-option v-for="e in eventOptions" :key="e.value" :value="e.value" :label="e.label"></n-option>
        </n-select>
        <p>事件触发时，当前组件要修改的属性</p>
        <div v-for="(e, i) in item.style" :key="i" class="attr-container">
          <n-select v-model:value="e.key" @update:value="e.value = ''">
            <n-option
              v-for="attr in Object.keys(curComponent?.style || {})"
              :key="attr"
              :value="attr"
              :label="styleMap[attr]"
            ></n-option>
          </n-select>
          <n-color-picker v-if="isIncludesColor(e.key)" v-model:value="e.value" show-alpha></n-color-picker>
          <n-select v-else-if="selectKey.includes(e.key)" v-model:value="e.value">
            <n-option
              v-for="option in optionMap[e.key]"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            ></n-option>
          </n-select>
          <n-input-number
            v-else
            :value="Number(e.value)"
            placeholder="请输入"
            style="width: 97px"
            @update:value="(val) => (e.value = val)"
          />
          <span class="iconfont icon-shanchu" @click="deleteData(item.style, i as number)"></span>
        </div>
        <n-button @click="addAttr(item.style)">添加属性</n-button>
      </div>
      <n-button style="margin-bottom: 10px" @click="addComponent">添加组件</n-button>
      <p>过渡时间（秒）</p>
      <n-input
        :value="String(linkage.duration)"
        class="input-duration"
        placeholder="请输入"
        @update:value="(val) => (linkage.duration = Number(val))"
      ></n-input>
    </n-form>
  </n-collapse-item>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { styleMap, optionMap, selectKey } from '@/utils/attr'
import type { ComponentData, ComponentStyle } from '@/types/component'

export default defineComponent({
  data(): {
    optionMap: Record<string, { label: string; value: string }[]>
    selectKey: string[]
    styleMap: Record<string, string>
    eventOptions: { label: string; value: string }[]
    oldOpacity: string
    oldBackgroundColor: string
  } {
    return {
      optionMap,
      selectKey,
      styleMap,
      eventOptions: [
        { label: '点击', value: 'v-click' },
        { label: '悬浮', value: 'v-hover' },
      ],
      oldOpacity: '',
      oldBackgroundColor: '',
    }
  },
  computed: {
    linkage(): {
      duration: number
      data: Array<{ id: string; label: string; event: string; style: Array<{ key: string; value: any }> }>
    } {
      return this.$store.state.curComponent?.linkage || { duration: 0, data: [] }
    },
    componentData(): ComponentData[] {
      return this.$store.state.componentData
    },
    curComponent(): ComponentData | null {
      return this.$store.state.curComponent
    },
  },
  methods: {
    onEnter(index: number) {
      const component = this.componentData[index]
      if (!component || !component.style) return
      this.oldOpacity = component.style.opacity || ''
      this.oldBackgroundColor = component.style.backgroundColor || ''
      component.style.opacity = '.3'
      component.style.backgroundColor = '#409EFF'
    },

    onOut(index: number) {
      const component = this.componentData[index]
      if (!component || !component.style) return
      component.style.opacity = this.oldOpacity
      component.style.backgroundColor = this.oldBackgroundColor
    },

    isIncludesColor(str: string) {
      return str.toLowerCase().includes('color')
    },

    addAttr(style: Array<{ key: string; value: any }>) {
      style.push({ key: '', value: '' })
    },

    addComponent() {
      this.linkage.data.push({
        id: '',
        label: '',
        event: '',
        style: [{ key: '', value: '' }],
      })
    },

    deleteData(style: Array<{ key: string; value: any }>, index: number) {
      style.splice(index, 1)
    },

    deleteLinkageData(index: number) {
      this.linkage.data.splice(index, 1)
    },
  },
})
</script>

<style lang="scss" scoped>
.linkage-container {
  .linkage-component {
    margin: 10px 0;
    border: 1px solid #ddd;
    padding: 10px;
    position: relative;
    padding-top: 24px;

    .div-guanbi {
      cursor: pointer;
      position: absolute;
      right: 10px;
      top: 3px;
      color: #888;
      border: 1px solid #ddd;
      border-radius: 50%;
      width: 18px;
      height: 18px;
      display: flex;
      align-items: center;
      justify-content: center;

      .iconfont {
        font-size: 12px;
      }
    }
  }

  .n-select {
    margin-bottom: 10px;
  }

  .attr-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 10px 0;

    .n-select {
      margin-bottom: 0;
    }

    > div {
      width: 97px;
    }

    .icon-shanchu {
      cursor: pointer;
    }
  }
}
</style>

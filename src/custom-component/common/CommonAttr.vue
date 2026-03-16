<template>
  <div v-if="curComponent" class="v-common-attr" @mousedown="setInitial(curComponent.style)">
    <n-collapse v-model:expanded-names="activeNames" accordion @update:expanded-names="onChange">
      <n-collapse-item title="通用样式" name="style">
        <n-form>
          <n-form-item v-for="({ key, label }, index) in styleKeys" :key="index" :label="label">
            <n-color-picker
              v-if="isIncludesColor(key)"
              v-model:value="curComponent.style[key]"
              show-alpha
            ></n-color-picker>
            <n-select v-else-if="selectKey.includes(key)" v-model:value="curComponent.style[key]">
              <n-option
                v-for="item in optionMap[key]"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              ></n-option>
            </n-select>
            <n-input-number
              v-else-if="key == 'fontSize' && curComponent?.component == 'VText'"
              v-model:value="curComponent.style[key]"
              style="width: 100%"
              @update:value="setFontSize(curComponent)"
            />
            <n-input-number
              v-else
              :value="curComponent.style[key] || 0"
              style="width: 100%"
              @update:value="(val) => (curComponent.style[key] = val)"
            />
          </n-form-item>
        </n-form>
      </n-collapse-item>
      <Request v-if="curComponent?.request"></Request>
      <Linkage v-if="curComponent?.linkage"></Linkage>
    </n-collapse>
  </div>
</template>

<script>
import {
  styleData,
  textAlignOptions,
  borderStyleOptions,
  verticalAlignOptions,
  selectKey,
  optionMap,
} from '@/utils/attr'
import Request from './Request'
import Linkage from './Linkage'

export default {
  components: { Request, Linkage },
  data() {
    return {
      optionMap,
      styleData,
      textAlignOptions,
      borderStyleOptions,
      verticalAlignOptions,
      selectKey,
      activeNames: [],
    }
  },
  computed: {
    styleKeys() {
      if (this.curComponent) {
        const curComponentStyleKeys = Object.keys(this.curComponent.style)
        return this.styleData.filter((item) => curComponentStyleKeys.includes(item.key))
      }

      return []
    },
    curComponent() {
      return this.$store.state.curComponent
    },
  },
  watch: {
    curComponent() {
      this.activeNames = this.curComponent.collapseName ? [this.curComponent.collapseName] : []
    },
  },
  created() {
    this.activeNames = this.curComponent.collapseName ? [this.curComponent.collapseName] : []
  },
  methods: {
    setInitial(style) {
      this.initialStyle = JSON.parse(JSON.stringify(style))
    },
    setFontSize() {
      const proportion = this.curComponent.style.fontSize / this.initialStyle.fontSize
      const updatedStyle = {
        width: (proportion * this.initialStyle.width).toFixed(4),
        height: (proportion * this.initialStyle.height).toFixed(4),
        padding: (proportion * this.initialStyle.padding).toFixed(4),
      }
      this.curComponent.style = { ...this.curComponent.style, ...updatedStyle }
      this.$store.commit('setShapeStyle', this.curComponent.style)
      this.$store.commit('recordSnapshot')
    },
    onChange(names) {
      this.curComponent.collapseName = names[0]
    },

    isIncludesColor(str) {
      return str.toLowerCase().includes('color')
    },
  },
}
</script>

<style lang="scss">
.v-common-attr {
  .n-input__prefix {
    padding: 0 10px;
  }
}
</style>

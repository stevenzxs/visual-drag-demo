<template>
  <div class="attr-list">
    <el-collapse v-model="activeNames">
      <el-collapse-item title="状态文本" name="status">
        <el-form label-width="80px" size="small">
          <el-form-item label="状态标签">
            <el-input v-model="curComponent.propValue.statusLabel" />
          </el-form-item>
          <el-form-item label="开启文本">
            <el-input v-model="curComponent.propValue.statusOn" />
          </el-form-item>
          <el-form-item label="关闭文本">
            <el-input v-model="curComponent.propValue.statusOff" />
          </el-form-item>
          <el-form-item label="显示图标">
            <el-switch v-model="curComponent.propValue.showIcon" />
          </el-form-item>
        </el-form>
      </el-collapse-item>

      <el-collapse-item title="按钮文本" name="buttons">
        <el-form label-width="80px" size="small">
          <el-form-item label="关闭按钮">
            <el-input v-model="curComponent.propValue.closeText" />
          </el-form-item>
          <el-form-item label="升起按钮">
            <el-input v-model="curComponent.propValue.upText" />
          </el-form-item>
          <el-form-item label="暂停按钮">
            <el-input v-model="curComponent.propValue.pauseText" />
          </el-form-item>
          <el-form-item label="降下按钮">
            <el-input v-model="curComponent.propValue.downText" />
          </el-form-item>
        </el-form>
      </el-collapse-item>

      <el-collapse-item title="颜色设置" name="colors">
        <el-form label-width="80px" size="small">
          <el-form-item label="标签颜色">
            <el-color-picker v-model="curComponent.propValue.statusColor" show-alpha />
          </el-form-item>
          <el-form-item label="开启颜色">
            <el-color-picker v-model="curComponent.propValue.onColor" show-alpha />
          </el-form-item>
          <el-form-item label="关闭颜色">
            <el-color-picker v-model="curComponent.propValue.offColor" show-alpha />
          </el-form-item>
          <el-form-item label="关闭按钮背景">
            <el-color-picker v-model="curComponent.propValue.closeBtnBg" show-alpha />
          </el-form-item>
          <el-form-item label="关闭按钮文字">
            <el-color-picker v-model="curComponent.propValue.closeBtnColor" show-alpha />
          </el-form-item>
        </el-form>
      </el-collapse-item>

      <el-collapse-item title="事件" name="events">
        <el-form label-width="80px" size="small">
          <el-form-item label="点击事件">
            <el-select v-model="curComponent.events.click" placeholder="选择事件">
              <el-option label="无" value="" />
              <el-option label="关闭投影仪" value="close" />
              <el-option label="升起幕布" value="up" />
              <el-option label="暂停" value="pause" />
              <el-option label="降下幕布" value="down" />
            </el-select>
          </el-form-item>
        </el-form>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script lang="ts">
import { mapState } from 'vuex'

export default {
  data() {
    return {
      activeNames: ['status', 'buttons'],
    }
  },
  computed: mapState(['curComponent']),
}
</script>

<style lang="scss" scoped>
.attr-list {
  padding: 8px;
}
</style>

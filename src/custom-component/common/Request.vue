<template>
  <div class="request-container category-section">
    <div class="category-header" @click="toggleRequest">
      <span class="arrow" :class="{ expanded: requestExpanded }">▶</span>
      <span class="category-title">数据来源（预览生效）</span>
    </div>
    <div v-show="requestExpanded" class="category-content">
      <n-form>
        <n-form-item label="请求地址">
          <n-input v-model:value="request.url" @blur="validateURL">
            <template #prefix>HTTPS://</template>
          </n-input>
        </n-form-item>
        <n-form-item label="请求方法">
          <n-select v-model:value="request.method">
            <n-option v-for="item in methodOptions" :key="item" :label="item" :value="item"></n-option>
          </n-select>
        </n-form-item>
        <n-form-item label="请求参数">
          <n-select v-model:value="request.paramType" placeholder="参数类型" @update:value="onChange">
            <n-option v-for="item in dataOptions" :key="item" :label="item" :value="item"></n-option>
          </n-select>
          <div v-if="request.paramType === 'array'" class="param-container">
            <p>数据项</p>
            <div v-for="(item, index) in request.data" :key="index" class="div-delete">
              <n-input v-model:value="request.data[index]" placeholder="请输入参数值"></n-input>
              <span class="iconfont icon-shanchu" @click="deleteData(index)"></span>
            </div>

            <n-button @click="addArrayData">添加</n-button>
          </div>
          <div v-else-if="request.paramType === 'string' || request.paramType === 'object'" class="param-container">
            <p>数据项</p>
            <div v-for="(item, index) in request.data" :key="index" class="param-object-container">
              <n-input v-model:value="item[0]" placeholder="参数名"></n-input>
              <n-input v-model:value="item[1]" placeholder="参数值"></n-input>
              <span class="iconfont icon-shanchu" @click="deleteData(index)"></span>
            </div>
            <n-button @click="addData">添加</n-button>
          </div>
        </n-form-item>
        <n-form-item label="定时触发">
          <n-switch v-model:value="request.series"></n-switch>
          <template v-if="request.series">
            <p>触发间隔（毫秒）</p>
            <n-input v-model:value="request.time" type="number"></n-input>
            <p>触发次数（0 为无限）</p>
            <n-input v-model:value="request.requestCount" type="number"></n-input>
          </template>
        </n-form-item>
      </n-form>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { urlRE, getURL } from '@/utils/request'
import type { ComponentRequest } from '@/types/component'

export default defineComponent({
  data(): { methodOptions: string[]; dataOptions: string[]; requestExpanded: boolean } {
    return {
      methodOptions: ['GET', 'POST', 'PUT', 'DELETE'],
      dataOptions: ['object', 'array', 'string'],
      requestExpanded: false,
    }
  },
  computed: {
    request(): ComponentRequest {
      return this.$store.state.curComponent.request
    },
  },
  methods: {
    toggleRequest() {
      this.requestExpanded = !this.requestExpanded
    },
    addArrayData() {
      this.request.data.push('')
    },

    addData() {
      this.request.data.push(['', ''])
    },

    deleteData(index: number) {
      this.request.data.splice(index, 1)
    },

    onChange() {
      if (this.request.paramType === 'array') {
        this.request.data = ['']
      } else {
        this.request.data = [['', '']]
      }
    },

    validateURL() {
      const url = this.request.url
      if ((url && /^\d+$/.test(url)) || !urlRE.test(getURL(url))) {
        window.$message.error('请输入正确的 URL')
      }
    },
  },
})
</script>

<style lang="scss" scoped>
.request-container {
  .category-header {
    display: flex;
    align-items: center;
    padding: 8px 12px;
    background-color: #f5f7fa;
    border: 1px solid #e4e7ed;
    border-radius: 4px;
    cursor: pointer;
    user-select: none;
    transition: background-color 0.3s;

    &:hover {
      background-color: #e4e7ed;
    }

    .arrow {
      margin-right: 8px;
      font-size: 12px;
      transition: transform 0.3s;

      &.expanded {
        transform: rotate(90deg);
      }
    }

    .category-title {
      font-size: 14px;
      font-weight: 500;
      color: #303133;
    }
  }

  .category-content {
    padding: 8px 4px;
    border: 1px solid #e4e7ed;
    border-top: none;
    border-radius: 0 0 4px 4px;
    background-color: #fff;
  }

  .param-container {
    margin-top: 10px;

    .n-button {
      margin-top: 10px;
    }

    .param-object-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 4px;

      .n-input {
        width: 98px;
      }

      .n-button {
        margin: 0;
        margin-left: 8px;
      }
    }

    .div-delete {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 4px;

      .n-button {
        margin: 0;
        margin-left: 8px;
      }
    }
  }

  .icon-shanchu {
    cursor: pointer;
    margin-left: 10px;
  }
}
</style>

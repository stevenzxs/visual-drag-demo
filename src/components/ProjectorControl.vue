<template>
  <div class="projector-control">
    <!-- 主状态卡片 -->
    <n-card class="status-card" :bordered="false">
      <div class="status-content">
        <n-text class="status-label">投影仪状态</n-text>
        <n-text class="status-value" :style="{ color: '#1c82ef' }">
          {{ isOn ? '已开启' : '已关闭' }}
        </n-text>
        <div class="projector-icon">
          <img src="@/assets/projector-icon.png" alt="投影仪" />
        </div>
      </div>
    </n-card>

    <!-- 关闭按钮 -->
    <n-button class="close-btn" type="error" size="large" @click="handleClose">
      <template #icon>
        <n-icon><power-off-icon /></n-icon>
      </template>
      关闭投影仪
    </n-button>

    <!-- 控制按钮组 -->
    <div class="control-buttons">
      <n-button class="control-btn" :class="{ active: currentAction === 'up' }" @click="handleAction('up')">
        <template #icon>
          <n-icon size="20"><arrow-up-icon /></n-icon>
        </template>
        <span class="btn-text">升起幕布</span>
      </n-button>

      <n-button class="control-btn" :class="{ active: currentAction === 'pause' }" @click="handleAction('pause')">
        <template #icon>
          <n-icon size="20"><pause-icon /></n-icon>
        </template>
        <span class="btn-text">暂停</span>
      </n-button>

      <n-button class="control-btn" :class="{ active: currentAction === 'down' }" @click="handleAction('down')">
        <template #icon>
          <n-icon size="20"><arrow-down-icon /></n-icon>
        </template>
        <span class="btn-text">降下幕布</span>
      </n-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { NCard, NButton, NText, NIcon, useMessage } from 'naive-ui'
import {
  PoweroffOutlined as PowerOffIcon,
  ArrowUpOutlined as ArrowUpIcon,
  PauseOutlined as PauseIcon,
  ArrowDownOutlined as ArrowDownIcon,
} from '@vicons/antd'

const message = useMessage()

// 状态
const isOn = ref(true)
const currentAction = ref<string | null>(null)

// 关闭投影仪
const handleClose = () => {
  isOn.value = false
  message.success('投影仪已关闭')
}

// 处理控制动作
const handleAction = (action: string) => {
  if (!isOn.value) {
    message.warning('投影仪未开启')
    return
  }

  currentAction.value = action

  const actionMap: Record<string, string> = {
    up: '幕布正在升起...',
    pause: '已暂停',
    down: '幕布正在降下...',
  }

  message.info(actionMap[action])
}
</script>

<style scoped lang="scss">
.projector-control {
  padding: 20px;
  max-width: 726px;
  margin: 0 auto;
}

.status-card {
  background: #f6f7fa;
  border-radius: 28px;
  margin-bottom: 24px;

  :deep(.n-card__content) {
    padding: 40px;
  }
}

.status-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.status-label {
  font-size: 21px;
  color: #838485;
  font-weight: normal;
}

.status-value {
  font-size: 42px;
  font-weight: 600;
}

.projector-icon {
  width: 151px;
  height: 151px;
  margin-top: 20px;

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
}

.close-btn {
  width: 100%;
  height: 73px;
  border-radius: 36px;
  font-size: 24px;
  font-weight: 500;
  margin-bottom: 24px;
  background: #f5212c;

  &:hover {
    background: #d4343e;
  }
}

.control-buttons {
  display: flex;
  gap: 20px;
  justify-content: space-between;
}

.control-btn {
  flex: 1;
  height: 150px;
  border-radius: 22px;
  background: #f7f9fa;
  border: 2px solid #e1e1e3;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  transition: all 0.3s ease;

  &:hover {
    background: #eef1f3;
    border-color: #d0d0d2;
  }

  &.active {
    background: #e8f4fd;
    border-color: #1c82ef;
  }

  :deep(.n-button__content) {
    flex-direction: column;
    gap: 8px;
  }

  .btn-text {
    font-size: 23px;
    color: #626164;
    font-weight: normal;
  }
}
</style>

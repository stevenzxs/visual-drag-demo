<template>
  <div class="projector-control">
    <!-- 状态显示区 -->
    <div class="status-area" :style="statusAreaStyle">
      <div class="status-label" :style="statusLabelStyle">
        {{ propValue.statusLabel || '投影仪状态' }}
      </div>
      <div class="status-value" :style="statusValueStyle">
        {{ isOn ? propValue.statusOn || '已开启' : propValue.statusOff || '已关闭' }}
      </div>
      <div v-if="propValue.showIcon !== false" class="projector-icon">
        <svg viewBox="0 0 24 24" width="100%" height="100%">
          <path
            fill="currentColor"
            d="M20 6h-8l-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z"
          />
          <circle cx="12" cy="14" r="3" fill="currentColor" />
        </svg>
      </div>
    </div>

    <!-- 关闭按钮 -->
    <button class="close-btn" :style="closeBtnStyle" @click="handleClose">
      <svg class="btn-icon" viewBox="0 0 24 24" width="20" height="20">
        <path
          fill="currentColor"
          d="M13 3h-2v10h2V3zm4.83 2.17l-1.42 1.42C17.99 7.86 19 9.81 19 12c0 3.87-3.13 7-7 7s-7-3.13-7-7c0-2.19 1.01-4.14 2.58-5.42L6.17 5.17C4.23 6.82 3 9.26 3 12c0 4.97 4.03 9 9 9s9-4.03 9-9c0-2.74-1.23-5.18-3.17-6.83z"
        />
      </svg>
      <span>{{ propValue.closeText || '关闭投影仪' }}</span>
    </button>

    <!-- 控制按钮组 -->
    <div class="control-buttons">
      <button
        class="control-btn"
        :class="{ active: currentAction === 'up' }"
        :style="controlBtnStyle"
        @click="handleAction('up')"
      >
        <svg class="btn-icon" viewBox="0 0 24 24" width="20" height="20">
          <path fill="currentColor" d="M7 14l5-5 5 5z" />
        </svg>
        <span>{{ propValue.upText || '升起幕布' }}</span>
      </button>

      <button
        class="control-btn"
        :class="{ active: currentAction === 'pause' }"
        :style="controlBtnStyle"
        @click="handleAction('pause')"
      >
        <svg class="btn-icon" viewBox="0 0 24 24" width="20" height="20">
          <path fill="currentColor" d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
        </svg>
        <span>{{ propValue.pauseText || '暂停' }}</span>
      </button>

      <button
        class="control-btn"
        :class="{ active: currentAction === 'down' }"
        :style="controlBtnStyle"
        @click="handleAction('down')"
      >
        <svg class="btn-icon" viewBox="0 0 24 24" width="20" height="20">
          <path fill="currentColor" d="M7 10l5 5 5-5z" />
        </svg>
        <span>{{ propValue.downText || '降下幕布' }}</span>
      </button>
    </div>
  </div>
</template>

<script lang="ts">
import type { PropType, CSSProperties } from 'vue'
import OnEvent from '../common/OnEvent.vue'
import type { ComponentData } from '@/types/component'

export default {
  extends: OnEvent,
  props: {
    propValue: {
      type: Object as PropType<{
        statusLabel?: string
        statusOn?: string
        statusOff?: string
        closeText?: string
        upText?: string
        pauseText?: string
        downText?: string
        showIcon?: boolean
        statusColor?: string
        onColor?: string
        offColor?: string
        closeBtnColor?: string
        closeBtnBg?: string
      }>,
      default: () => ({
        statusLabel: '投影仪状态',
        statusOn: '已开启',
        statusOff: '已关闭',
        closeText: '关闭投影仪',
        upText: '升起幕布',
        pauseText: '暂停',
        downText: '降下幕布',
        showIcon: true,
        statusColor: '#838485',
        onColor: '#1c82ef',
        offColor: '#999',
        closeBtnColor: '#f8c0c4',
        closeBtnBg: '#f5212c',
      }),
    },
    element: {
      type: Object as PropType<ComponentData>,
      default: () => ({}),
    },
  },
  emits: ['close', 'action'],
  data() {
    return {
      isOn: true,
      currentAction: null as string | null,
    }
  },
  computed: {
    statusAreaStyle(): CSSProperties {
      return {
        backgroundColor: '#f6f7fa',
        borderRadius: '28px',
        padding: '40px',
        display: 'flex',
        flexDirection: 'column' as const,
        alignItems: 'center',
        gap: '16px',
        marginBottom: '24px',
        border: '1px solid #dbe8f6',
      }
    },
    statusLabelStyle(): CSSProperties {
      return {
        fontSize: '21px',
        color: this.propValue.statusColor || '#838485',
        fontWeight: 'normal',
      }
    },
    statusValueStyle(): CSSProperties {
      return {
        fontSize: '42px',
        fontWeight: '600',
        color: this.isOn ? this.propValue.onColor || '#1c82ef' : this.propValue.offColor || '#999',
      }
    },
    closeBtnStyle(): CSSProperties {
      return {
        width: '100%',
        height: '73px',
        borderRadius: '36px',
        fontSize: '24px',
        fontWeight: '500',
        marginBottom: '24px',
        backgroundColor: this.propValue.closeBtnBg || '#f5212c',
        color: this.propValue.closeBtnColor || '#f8c0c4',
        border: '1px solid #d4343e',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        transition: 'all 0.3s ease',
      }
    },
    controlBtnStyle(): CSSProperties {
      return {
        flex: '1',
        height: '150px',
        borderRadius: '22px',
        backgroundColor: '#f7f9fa',
        border: '2px solid #e1e1e3',
        display: 'flex',
        flexDirection: 'column' as const,
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        fontSize: '23px',
        color: '#626164',
      }
    },
  },
  methods: {
    handleClose() {
      this.isOn = false
      this.$emit('close')
    },
    handleAction(action: string) {
      if (!this.isOn) return
      this.currentAction = action
      this.$emit('action', action)
    },
  },
}
</script>

<style lang="scss" scoped>
.projector-control {
  width: 100%;
  height: 100%;
  padding: 20px;
  box-sizing: border-box;
}

.projector-icon {
  width: 80px;
  height: 80px;
  color: #666;
  margin-top: 10px;
}

.close-btn {
  &:hover {
    opacity: 0.9;
    transform: translateY(-1px);
  }

  &:active {
    transform: translateY(0);
  }
}

.control-buttons {
  display: flex;
  gap: 20px;
}

.control-btn {
  .btn-icon {
    width: 24px;
    height: 24px;
  }

  &:hover {
    background-color: #eef1f3 !important;
    border-color: #d0d0d2 !important;
  }

  &.active {
    background-color: #e8f4fd !important;
    border-color: #1c82ef !important;
    color: #1c82ef !important;
  }
}

.btn-icon {
  width: 20px;
  height: 20px;
}
</style>

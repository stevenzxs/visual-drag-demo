<template>
  <div class="event-list">
    <div class="div-events">
      <n-button @click="isShowEvent = true">添加事件</n-button>
      <div>
        <n-tag v-for="event in Object.keys(curComponent.events)" :key="event" closable @close="removeEvent(event)">
          {{ event }}
        </n-tag>
      </div>
    </div>

    <!-- 选择事件 -->
    <Modal v-model="isShowEvent">
      <n-tabs v-model:value="eventActiveName">
        <n-tab-pane
          v-for="item in eventList"
          :key="item.key"
          :tab="item.label"
          :name="item.key"
          style="padding: 40px 20px 0"
        >
          <n-input
            v-if="item.key == 'redirect'"
            v-model:value="item.param"
            type="textarea"
            placeholder="请输入完整的 URL"
            @keydown.stop
          />
          <n-input
            v-if="item.key == 'alert'"
            v-model:value="item.param"
            type="textarea"
            placeholder="请输入要 alert 的内容"
            @keydown.stop
          />
          <n-button style="margin-top: 20px" @click="addEvent(item.key, item.param)">确定</n-button>
        </n-tab-pane>
      </n-tabs>
    </Modal>
  </div>
</template>

<script lang="ts">
import { mapState } from 'vuex'
import Modal from '@/components/Modal'
import { eventList } from '@/utils/events'
import type { ComponentData } from '@/types/component'
import type { EditorState } from '@/types/store'

interface EventItem {
  key: string
  label: string
  param?: string
}

export default {
  components: { Modal },
  data(): {
    isShowEvent: boolean
    eventURL: string
    eventActiveName: string
    eventList: EventItem[]
  } {
    return {
      isShowEvent: false,
      eventURL: '',
      eventActiveName: 'redirect',
      eventList,
    }
  },
  computed: {
    ...mapState({
      curComponent: (state: EditorState): ComponentData | null => state.curComponent,
    }),
  },
  methods: {
    addEvent(event: string, param?: string): void {
      this.isShowEvent = false
      this.$store.commit('addEvent', { event, param })
    },

    removeEvent(event: string): void {
      this.$store.commit('removeEvent', event)
    },
  },
}
</script>

<style lang="scss" scoped>
.event-list {
  .div-events {
    text-align: center;
    padding: 0 20px;

    .n-button {
      display: inline-block;
      margin-bottom: 10px;
    }

    .n-tag {
      display: block;
      width: 50%;
      margin: auto;
      margin-bottom: 10px;
    }
  }
}
</style>

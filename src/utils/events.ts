// 编辑器自定义事件
export interface EventHandler {
  (param: string): void
}

export interface EventItem {
  key: string
  label: string
  event: EventHandler
  param: string
}

const events: Record<string, EventHandler> = {
  redirect(url: string) {
    if (url) {
      window.location.href = url
    }
  },

  alert(msg: string) {
    if (msg) {
      // eslint-disable-next-line no-alert
      alert(msg)
    }
  },
}

const mixins = {
  methods: events,
}

const eventList: EventItem[] = [
  {
    key: 'redirect',
    label: '跳转事件',
    event: events.redirect,
    param: '',
  },
  {
    key: 'alert',
    label: 'alert 事件',
    event: events.alert,
    param: '',
  },
]

export { mixins, events, eventList }

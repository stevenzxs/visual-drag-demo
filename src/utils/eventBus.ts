import mitt from 'mitt'

// 用于监听、触发事件
type Events = {
  [key: string]: unknown
}

export default mitt<Events>()

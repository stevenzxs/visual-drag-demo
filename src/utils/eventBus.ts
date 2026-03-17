import mitt from 'mitt'

// 用于监听、触发事件
type Events = {
  [key: string]: any
}

export default mitt<Events>()

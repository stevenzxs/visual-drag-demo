import { createApp } from 'vue'
import type { App as VueApp } from 'vue'
import naive, { createDiscreteApi } from 'naive-ui'
import App from './App.vue'
import store from './store'
import router from './router'
import { registerCustomComponents } from '@/custom-component'

import '@/assets/iconfont/iconfont.css'
import '@/styles/animate.scss'
import '@/styles/reset.css'
import '@/styles/global.scss'
import '@/styles/dark.scss'

const app: VueApp = createApp(App)

// 注册自定义组件
registerCustomComponents(app)

app.use(naive)
app.use(store)
app.use(router)

// 创建全局消息 API
const { message, notification, dialog, loadingBar } = createDiscreteApi([
  'message',
  'notification',
  'dialog',
  'loadingBar',
])
window.$message = message
window.$notification = notification
window.$dialog = dialog
window.$loadingBar = loadingBar

app.mount('#app')

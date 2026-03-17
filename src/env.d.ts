/// <reference types="vite/client" />

import { DefineComponent } from 'vue'
import { NotificationApi, DialogApi, LoadingBarApi } from 'naive-ui'

declare module '*.vue' {
  const component: DefineComponent<{}, {}, any>
  export default component
}

declare module '*.scss' {
  const content: { [className: string]: string }
  export default content
}

declare module '*.css' {
  const content: { [className: string]: string }
  export default content
}

declare global {
  interface Window {
    $notification: NotificationApi
    $dialog: DialogApi
    $loadingBar: LoadingBarApi
  }
}

export {}

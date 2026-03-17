import { Store } from 'vuex'
import { EditorState } from './types/store'

declare module '@vue/runtime-core' {
  interface ComponentCustomProperties {
    $store: Store<EditorState>
  }
}

declare module 'vuex' {
  export function useStore<S = EditorState>(): Store<S>
}

declare module '@/store' {
  import { Store } from 'vuex'
  import { EditorState } from './types/store'
  const store: Store<EditorState>
  export default store
}

export interface MessageOptions {
  duration?: number
}

declare global {
  interface Window {
    $message: {
      success: (msg: string, options?: MessageOptions) => void
      error: (msg: string, options?: MessageOptions) => void
      warning: (msg: string, options?: MessageOptions) => void
      info: (msg: string, options?: MessageOptions) => void
    }
  }
}

export {}

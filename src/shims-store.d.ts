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

declare global {
  interface Window {
    $message: {
      success: (msg: string) => void
      error: (msg: string) => void
      warning: (msg: string) => void
      info: (msg: string) => void
    }
  }
}

export {}

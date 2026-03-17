// Temporary shim for store module until it's migrated to TypeScript
import { Store } from 'vuex'
import type { EditorState } from './types/store'

declare const store: Store<EditorState>
export default store

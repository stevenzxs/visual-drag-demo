// Store 相关类型
import type { ComponentData, CanvasStyleData } from './component'

export interface EditorState {
  componentData: ComponentData[]
  curComponent: ComponentData | null
  curComponentIndex: number | null
  canvasStyleData: CanvasStyleData
  editor: HTMLElement | null
  isClickComponent: boolean
  rightList: boolean
  isDarkMode: boolean
  isInEditor: boolean
  editMode: string
  lastScale: number
  snapshotData: ComponentData[][]
  snapshotIndex: number
  menuTop: number
  menuLeft: number
  menuShow: boolean
}

export interface RootState {
  [key: string]: any
}

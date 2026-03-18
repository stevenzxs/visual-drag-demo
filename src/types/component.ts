// 组件相关类型

export interface ComponentStyle {
  width?: number
  height?: number
  top?: number
  left?: number
  right?: number
  bottom?: number
  rotate?: number
  fontSize?: number
  fontWeight?: string
  lineHeight?: number
  letterSpacing?: number
  textAlign?: string
  color?: string
  backgroundColor?: string
  borderColor?: string
  borderWidth?: number
  borderRadius?: number
  borderStyle?: string
  opacity?: number
  padding?: number
  zIndex?: number
  [key: string]: any
}

export interface ComponentRequest {
  url: string
  method: string
  paramType: string
  data: any[]
  series: boolean
  time: number
  requestCount: number
}

export interface ComponentLinkage {
  duration: number
  data: Array<{
    id: string
    label: string
    event: string
    style: Array<{ key: string; value: any }>
  }>
}

export interface ComponentAnimation {
  label: string
  value: string
  animationTime?: number
  isLoop?: boolean
}

export interface ComponentData {
  id: string
  component: string
  label?: string
  propValue?: any
  style: ComponentStyle
  animations?: ComponentAnimation[]
  events?: Record<string, any>
  request?: ComponentRequest
  linkage?: ComponentLinkage
  collapseName?: string
  groupStyle?: any
  isLock?: boolean
  icon?: string
  [key: string]: any
}

export interface CanvasStyleData {
  width: number
  height: number
  scale: number
  color: string
  opacity: number
  background: string
  fontSize: number
}

export interface ContextMenuState {
  show: boolean
  top: number
  left: number
}

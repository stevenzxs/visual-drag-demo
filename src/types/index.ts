// 类型导出入口
export * from './component'
export * from './store'

// Ace Editor 类型
export interface AceEditor {
  getValue(): string
  setValue(value: string): void
}

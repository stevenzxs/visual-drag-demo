import store from '@/store'
import eventBus from '@/utils/eventBus'

const ctrlKey = 17
const commandKey = 91 // mac command
const vKey = 86 // 粘贴
const cKey = 67 // 复制
const xKey = 88 // 剪切
const yKey = 89 // 重做
const zKey = 90 // 撤销
const gKey = 71 // 组合
const bKey = 66 // 拆分
const lKey = 76 // 锁定
const uKey = 85 // 解锁
const sKey = 83 // 保存
const pKey = 80 // 预览
const dKey = 68 // 删除
const deleteKey = 46 // 删除
const eKey = 69 // 清空画布

export const keycodes = [66, 67, 68, 69, 71, 76, 80, 83, 85, 86, 88, 89, 90]

// 与组件状态无关的操作
const basemap: Record<number, () => void> = {
  [vKey]: paste,
  [yKey]: redo,
  [zKey]: undo,
  [sKey]: save,
  [pKey]: preview,
  [eKey]: clearCanvas,
}

// 组件锁定状态下可以执行的操作
const lockMap: Record<number, () => void> = {
  ...basemap,
  [uKey]: unlock,
}

// 组件未锁定状态下可以执行的操作
const unlockMap: Record<number, () => void> = {
  ...basemap,
  [cKey]: copy,
  [xKey]: cut,
  [gKey]: compose,
  [bKey]: decompose,
  [dKey]: deleteComponent,
  [deleteKey]: deleteComponent,
  [lKey]: lock,
}

let isCtrlOrCommandDown = false

// 全局监听按键操作并执行相应命令
export function listenGlobalKeyDown(): void {
  window.onkeydown = (e: KeyboardEvent) => {
    if (!store.state.isInEditor) return

    const { curComponent } = store.state
    const { keyCode } = e
    if (keyCode === ctrlKey || keyCode === commandKey) {
      isCtrlOrCommandDown = true
    } else if (keyCode == deleteKey && curComponent) {
      store.commit('deleteComponent')
      store.commit('recordSnapshot')
    } else if (isCtrlOrCommandDown) {
      if (unlockMap[keyCode] && (!curComponent || !curComponent.isLock)) {
        e.preventDefault()
        unlockMap[keyCode]()
      } else if (lockMap[keyCode] && curComponent && curComponent.isLock) {
        e.preventDefault()
        lockMap[keyCode]()
      }
    }
  }

  window.onkeyup = (e: KeyboardEvent) => {
    if (e.keyCode === ctrlKey || e.keyCode === commandKey) {
      isCtrlOrCommandDown = false
    }
  }

  window.onmousedown = () => {
    store.commit('setInEditorStatus', false)
  }
}

function copy(): void {
  store.commit('copy')
}

function paste(): void {
  store.commit('paste')
  store.commit('recordSnapshot')
}

function cut(): void {
  store.commit('cut')
}

function redo(): void {
  store.commit('redo')
}

function undo(): void {
  store.commit('undo')
}

function compose(): void {
  if (store.state.areaData.components.length) {
    store.commit('compose')
    store.commit('recordSnapshot')
  }
}

function decompose(): void {
  const curComponent = store.state.curComponent
  if (curComponent && !curComponent.isLock && curComponent.component == 'Group') {
    store.commit('decompose')
    store.commit('recordSnapshot')
  }
}

function save(): void {
  eventBus.emit('save')
}

function preview(): void {
  eventBus.emit('preview')
}

function deleteComponent(): void {
  if (store.state.curComponent) {
    store.commit('deleteComponent')
    store.commit('recordSnapshot')
  }
}

function clearCanvas(): void {
  eventBus.emit('clearCanvas')
}

function lock(): void {
  store.commit('lock')
}

function unlock(): void {
  store.commit('unlock')
}

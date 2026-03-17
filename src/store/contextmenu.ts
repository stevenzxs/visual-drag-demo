interface ContextMenuState {
  menuTop: number
  menuLeft: number
  menuShow: boolean
}

export default {
  state: {
    menuTop: 0, // 右击菜单数据
    menuLeft: 0,
    menuShow: false,
  } as ContextMenuState,
  mutations: {
    showContextMenu(state: ContextMenuState, { top, left }: { top: number; left: number }) {
      state.menuShow = true
      state.menuTop = top
      state.menuLeft = left
    },

    hideContextMenu(state: ContextMenuState) {
      state.menuShow = false
    },
  },
}

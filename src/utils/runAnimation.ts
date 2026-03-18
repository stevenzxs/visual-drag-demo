export interface Animation {
  animationTime?: number
  value?: string
  isLoop?: boolean
}

export default async function runAnimation($el: HTMLElement, animations: Animation[] = []): Promise<void> {
  const play = (animation: Animation): Promise<void> =>
    new Promise((resolve) => {
      const { animationTime = 1, value = '', isLoop } = animation
      $el.style.setProperty('--time', `${animationTime}s`)

      // 构建要添加的类名数组
      const classesToAdd = ['animated', value]
      if (isLoop) {
        classesToAdd.push('infinite')
      }
      $el.classList.add(...classesToAdd)

      const removeAnimation = () => {
        $el.removeEventListener('animationend', removeAnimation)
        $el.removeEventListener('animationcancel', removeAnimation)

        // 构建要移除的类名数组
        const classesToRemove = ['animated', value]
        if (isLoop) {
          classesToRemove.push('infinite')
        }
        $el.classList.remove(...classesToRemove)
        $el.style.removeProperty('--time')
        resolve()
      }

      $el.addEventListener('animationend', removeAnimation)
      $el.addEventListener('animationcancel', removeAnimation)
    })

  for (let i = 0, len = animations.length; i < len; i++) {
    await play(animations[i])
  }
}

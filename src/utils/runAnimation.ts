export interface Animation {
  animationTime?: number
  value?: string
  isLoop?: boolean
}

export default async function runAnimation($el: HTMLElement, animations: Animation[] = []): Promise<void> {
  const play = (animation: Animation): Promise<void> =>
    new Promise((resolve) => {
      const { animationTime, value = '', isLoop } = animation
      $el.style.setProperty('--time', `${animationTime}s`)
      $el.classList.add(value, 'animated', utilsHandle(isLoop))
      const removeAnimation = () => {
        $el.removeEventListener('animationend', removeAnimation)
        $el.removeEventListener('animationcancel', removeAnimation)
        $el.classList.remove(value, 'animated', utilsHandle(isLoop))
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

function utilsHandle(isLoop?: boolean): string {
  return isLoop ? 'infinite' : 'no-infinite'
}

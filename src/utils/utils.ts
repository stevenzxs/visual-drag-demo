export function deepCopy<T>(target: T): T {
  if (typeof target === 'object' && target !== null) {
    const result: any = Array.isArray(target) ? [] : {}
    for (const key in target as any) {
      if (typeof (target as any)[key] === 'object' && (target as any)[key] !== null) {
        result[key] = deepCopy((target as any)[key])
      } else {
        result[key] = (target as any)[key]
      }
    }
    return result
  }

  return target
}

export function swap<T>(arr: T[], i: number, j: number): void {
  const temp = arr[i]
  arr[i] = arr[j]
  arr[j] = temp
}

export function $(selector: string): Element | null {
  return document.querySelector(selector)
}

const components = ['VText', 'RectShape', 'CircleShape']

export function isPreventDrop(component: string): boolean {
  return !components.includes(component) && !component.startsWith('SVG')
}

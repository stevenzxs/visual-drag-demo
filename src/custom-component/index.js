// 在 Vue 3 中，全局组件需要在 main.js 中通过 app.component() 注册
// 这里导出一个函数供 main.js 使用

const components = ['CircleShape', 'Picture', 'VText', 'VButton', 'Group', 'RectShape', 'LineShape', 'VTable', 'VChart']
const svgs = ['SVGStar', 'SVGTriangle']

export function registerCustomComponents(app) {
  components.forEach((key) => {
    app.component(key, () => import(`@/custom-component/${key}/Component`))
    app.component(`${key}Attr`, () => import(`@/custom-component/${key}/Attr`))
  })

  svgs.forEach((key) => {
    app.component(key, () => import(`@/custom-component/svgs/${key}/Component`))
    app.component(`${key}Attr`, () => import(`@/custom-component/svgs/${key}/Attr`))
  })
}

// 为了保持兼容性，默认导出空对象
export default {}

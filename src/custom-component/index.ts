// 在 Vue 3 中，全局组件需要在 main.js 中通过 app.component() 注册
// 这里导出一个函数供 main.js 使用

import type { App } from 'vue'
import VTextComponent from '@/custom-component/VText/Component'
import VTextAttr from '@/custom-component/VText/Attr'
import VButtonComponent from '@/custom-component/VButton/Component'
import VButtonAttr from '@/custom-component/VButton/Attr'
import PictureComponent from '@/custom-component/Picture/Component'
import PictureAttr from '@/custom-component/Picture/Attr'
import SVGIconComponent from '@/custom-component/SVGIcon/Component'
import SVGIconAttr from '@/custom-component/SVGIcon/Attr'
import RectShapeComponent from '@/custom-component/RectShape/Component'
import RectShapeAttr from '@/custom-component/RectShape/Attr'
import CircleShapeComponent from '@/custom-component/CircleShape/Component'
import CircleShapeAttr from '@/custom-component/CircleShape/Attr'
import LineShapeComponent from '@/custom-component/LineShape/Component'
import LineShapeAttr from '@/custom-component/LineShape/Attr'
import GroupComponent from '@/custom-component/Group/Component'
import GroupAttr from '@/custom-component/Group/Attr'
import VTableComponent from '@/custom-component/VTable/Component'
import VTableAttr from '@/custom-component/VTable/Attr'
import VChartComponent from '@/custom-component/VChart/Component'
import VChartAttr from '@/custom-component/VChart/Attr'
import SVGStarComponent from '@/custom-component/svgs/SVGStar/Component'
import SVGStarAttr from '@/custom-component/svgs/SVGStar/Attr'
import SVGTriangleComponent from '@/custom-component/svgs/SVGTriangle/Component'
import SVGTriangleAttr from '@/custom-component/svgs/SVGTriangle/Attr'
import ProjectorControlComponent from '@/custom-component/ProjectorControl/Component'
import ProjectorControlAttr from '@/custom-component/ProjectorControl/Attr'

interface ComponentMap {
  [key: string]: {
    component: any
    attr: any
  }
}

const componentMap: ComponentMap = {
  VText: { component: VTextComponent, attr: VTextAttr },
  VButton: { component: VButtonComponent, attr: VButtonAttr },
  Picture: { component: PictureComponent, attr: PictureAttr },
  SVGIcon: { component: SVGIconComponent, attr: SVGIconAttr },
  RectShape: { component: RectShapeComponent, attr: RectShapeAttr },
  CircleShape: { component: CircleShapeComponent, attr: CircleShapeAttr },
  LineShape: { component: LineShapeComponent, attr: LineShapeAttr },
  Group: { component: GroupComponent, attr: GroupAttr },
  VTable: { component: VTableComponent, attr: VTableAttr },
  VChart: { component: VChartComponent, attr: VChartAttr },
  SVGStar: { component: SVGStarComponent, attr: SVGStarAttr },
  SVGTriangle: { component: SVGTriangleComponent, attr: SVGTriangleAttr },
  ProjectorControl: { component: ProjectorControlComponent, attr: ProjectorControlAttr },
}

export function registerCustomComponents(app: App): void {
  Object.keys(componentMap).forEach((key) => {
    app.component(key, componentMap[key].component)
    app.component(`${key}Attr`, componentMap[key].attr)
  })
}

// 为了保持兼容性，默认导出空对象
export default {}

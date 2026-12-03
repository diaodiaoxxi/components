import LtsAgGrid from './src/index.vue'
import { useLtsAgComponent } from './src/componentsRegistry'
import PackageInstall from '@hui/shared-utils/lib/package-config'

// 静态方法：注册公共单元格渲染器/编辑器插件（可插拔，替代 pms 内网 LtsAGComponents）
// 用法：LtsAgGrid.use('MyRenderer', comp) 或 LtsAgGrid.use({ MyRenderer, MyEditor })
LtsAgGrid.use = useLtsAgComponent

export const components = { LtsAgGrid }

LtsAgGrid.install = function (Vue, options) {
  const c = new PackageInstall({ components, Vue, installOptions: options })
  c.install()
}

export default LtsAgGrid
export { LtsAgGrid }

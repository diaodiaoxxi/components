/**
 * 可插拔的公共单元格渲染器/编辑器注册表
 * （替代 pms 内网项目的 LtsAGComponents 静态注册，
 *   使用方可通过 LtsAgGrid.use() 注入自己的公共单元格组件，解除编译期耦合）
 */
const ltsAgComponents = {}

/**
 * 注册公共单元格组件，支持两种签名：
 * - use('MyRenderer', MyRenderer)  单个注册
 * - use({ MyRenderer, MyEditor })  批量注册
 * @param {string | Record<string, import('vue').Component>} name 组件名或组件映射表
 * @param {import('vue').Component} [component] 单个注册时的组件
 */
export function useLtsAgComponent(name, component) {
  if (typeof name === 'string') {
    ltsAgComponents[name] = component
  } else if (name && typeof name === 'object') {
    Object.assign(ltsAgComponents, name)
  } else {
    console.warn('[lts-ag-grid] LtsAgGrid.use 参数需为 (name, component) 或组件映射表对象')
  }
}

/** 获取当前已注册的公共单元格组件（保持对象引用，便于运行时动态读取） */
export function getLtsAgComponents() {
  return ltsAgComponents
}

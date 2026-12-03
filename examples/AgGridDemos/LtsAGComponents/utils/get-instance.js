// 从 pms src/utils/get-instance.js 拷贝的组件查找工具（保持与源码一致）

// Find components upward
export function findComponentUpward(context, componentName) {
  let componentNames = []
  if (typeof componentName === 'string') {
    componentNames = [componentName]
  }
  if (Array.isArray(componentName)) {
    componentNames = componentName
  }

  let parent = context.$parent
  let name = parent.$options.name
  while (parent && (!name || componentNames.indexOf(name) < 0)) {
    parent = parent.$parent
    if (parent) name = parent.$options.name
  }
  return parent
}

export const findComponentParent = findComponentUpward

// Find component downward
export function findComponentDownward(context, componentName) {
  const childrens = context.$children
  let children = null

  if (childrens.length) {
    for (const child of childrens) {
      const name = child.$options.name
      if (name === componentName) {
        children = child
        break
      } else {
        children = findComponentDownward(child, componentName)
        if (children) break
      }
    }
  }
  return children
}

// 查找子组件
export const findComponentChildren = findComponentDownward

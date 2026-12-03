// 占位组件：原 packages/Menu 未包含在本仓库中
// 被 examples/demos 下的 cookPopper.vue / cookmenu.vue 引用（named export: CookPopper）
export const CookPopper = {
  name: 'UCookPopperPlaceholder',
  render (h) {
    return h('div', this.$slots.default || [])
  }
}

export default { CookPopper }

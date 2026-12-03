// 占位组件：原 packages/Poptip 未包含在本仓库中
// 被 packages/BaseSelector 的 MultiSelectHead.vue 引用
export default {
  name: 'UPoptipPlaceholder',
  methods: {
    // 外部通过 $refs 调用 updatePopper 更新弹层位置，这里提供空实现避免报错
    updatePopper () {}
  },
  // 透传默认插槽，保证选中内容可正常渲染（content 插槽的弹层功能缺失）
  render (h) {
    return h('span', this.$slots.default || [])
  }
}

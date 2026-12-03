// 从 pms src/components/upload/popper.js 拷贝（仅改 lang import 路径，复用 demo 的 vue-i18n 实例）
import Vue from 'vue'
import i18n from '../../lang'

export function renderPopper(params) {
  const { PopperComponent, container, props, on } = params
  if (!PopperComponent) {
    return
  }
  // 动态挂载弹层组件到指定容器（如 body）
  const Comp = Vue.extend({
    i18n,
    components: { PopperComponent },
    render: h =>
      h(PopperComponent, {
        props,
        on: {
          ...on,
          close: () => {
            // 弹层关闭时移除挂载的 dom
            if (dom.$el.parentNode) {
              dom.$el.parentNode.removeChild(dom.$el)
            }
          },
        },
      }),
  })
  const dom = new Comp({}).$mount()
  container.appendChild(dom.$el)
}

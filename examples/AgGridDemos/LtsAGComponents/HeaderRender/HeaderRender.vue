<template>
  <div class="ag-cell-label-container" role="presentation">
    <span
      ref="eMenu"
      class="ag-header-icon ag-header-cell-menu-button"
      aria-hidden="true"
      @click="onMenuClicked($event)"
    >
      <span class="ag-icon ag-icon-menu" unselectable="on" role="presentation"> </span>
    </span>
    <div class="customHeaderLabel">
      <!-- 修复：把 $createElement 作为 h 显式传入 headerRender。
           pms 原版只传 params，而 headerRender 内部用 JSX（编译为 h(...) 调用），
           函数签名里没有 h 会抛 "h is not defined" 导致表头渲染空白 -->
      <template v-if="params.headerRender">
        <VNodes
          :vnodes="$utils.isFunction(params.headerRender) ? params.headerRender($createElement, params) : params.headerRender"
        />
      </template>
      <template v-else>
        <span>{{ params.displayName }}</span>
      </template>
    </div>
  </div>
</template>
<script>
import { getValue, isValidElement } from '../utils/util'

export default {
  name: 'LtsHeaderRender',
  components: {
    VNodes: {
      functional: true,
      render(h, ctx) {
        const text = ctx.props.vnodes
        if (isValidElement(text)) {
          return text
        }
        return <span>{text}</span>
      },
    },
  },
  data() {
    this.getValue = getValue
    return {}
  },
  created() {},
  methods: {
    refresh(params) {},
    onMenuClicked() {
      this.params.showColumnMenu(this.$refs.eMenu)
    },
  },
}
</script>

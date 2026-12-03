<template>
  <a-input
    ref="ltsInputEditorRender"
    v-model="value"
    v-bind="props"
    v-enter-new-line
    v-paste-to-parse="pasteConfig"
    v-on="listeners"
  />
</template>
<script>
export default {
  name: 'LtsInputEditorRender',
  components: {},
  computed: {
    // 粘贴规范化配置（Vue 2.6 模板不支持 ?.，收敛到 computed）
    pasteConfig() {
      return { maxLength: this.cellEditorParams?.props?.maxLength }
    },
  },
  data() {
    return {
      value: undefined,
      cellEditorParams: {},
      props: {
        placeholder: this.$t('form.placeholder.input'),
        autoFocus: true,
        type: 'textarea',
        style: 'resize: none; height: 100%',
      },
      listeners: {},
    }
  },
  created() {
    this.setData(this.params)
  },
  methods: {
    listenersEvent() {
      const { change = () => {}, blur = () => {} } = this.cellEditorParams?.listeners ?? {}
      this.listeners = {
        ...this.cellEditorParams?.listeners,
        change: event => {
          this.$emit('change', this.value)
          change(event)
        },
        blur: (...args) => {
          this.stopEditing()
          blur(...args)
        },
      }
    },
    setData(params) {
      this.cellEditorParams = params?.colDef?.cellEditorParams ?? {}
      this.listenersEvent()
      this.value = params.value
      const { maxLength } = this.cellEditorParams?.props ?? {}
      const otherProps = {}
      if (maxLength > 0) {
        otherProps.placeholder = this.$t('form.placeholder.inputMaxLength', { value: maxLength })
      }
      Object.assign(this.props, otherProps, this.cellEditorParams?.props ?? {})
    },
    getValue() {
      return this.value
    },
    isCancelBeforeStart() {
      return false
    },
    isCancelAfterEnd() {
      return false
    },
    // 刷新当前行
    refreshCells() {
      const rowNode = this.params.node
      setTimeout(() => {
        // 刷新单元格
        this.params.api.refreshCells({
          force: true,
          rowNodes: [rowNode],
          // columns: [this.field],
        })
      }, 10)
    },
    stopEditing() {
      this.params.stopEditing()
    },
    refresh(params) {
      this.setData(params)
    },
    onValueChanged(cb) {
      this.$on('change', cb)
      return () => this.$off('change', cb)
    },
  },
}
</script>
<style lang="less" scoped>
.edit-cell {
  width: 100%;
}
</style>

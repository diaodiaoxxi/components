<template>
  <a-modal
    class="custom-confirm"
    :getContainer="$getContainer"
    :width="900"
    :maskClosable="false"
    :visible="true"
    title=" "
    :closable="false"
    @cancel="stopEditing"
  >
    <div class="mb16">
      <a-input
        v-model="inputValue"
        v-bind="props"
        v-paste-to-parse="pasteConfig"
        v-on="listeners"
        :autosize="{ minRows: 18 }"
      />
    </div>
    <template slot="footer">
      <a-button @click="stopEditing"> {{ $t('common.cancel') }} </a-button>
      <a-button class="ml16" type="primary" @click="confirm"> {{ $t('common.confirm') }} </a-button>
    </template>
  </a-modal>
</template>

<script>
export default {
  name: 'LtsInputEditorRenderModal',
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
      inputValue: undefined,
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
    confirm() {
      this.value = this.inputValue
      this.stopEditing()
    },
    listenersEvent() {
      this.listeners = this.cellEditorParams?.listeners ?? {}
    },
    setData(params) {
      this.cellEditorParams = params?.colDef?.cellEditorParams ?? {}
      this.listenersEvent()
      this.value = params.value
      this.inputValue = params.value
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

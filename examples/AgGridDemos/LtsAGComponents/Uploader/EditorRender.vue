<template>
  <Uploader v-model="value" @close="stopEditing" :params="cellEditorParams" />
</template>
<script>
import { getValue } from '../utils/util'
import Uploader from './Uploader'

export default {
  name: 'LtsUploaderEditorRender',
  components: { Uploader },
  computed: {},
  data() {
    this.noop = () => {}
    this.getDataValue = getValue
    return {
      value: undefined,
      field: undefined,
      cellEditorParams: {},
    }
  },
  created() {
    this.setValue(this.params)
  },
  mounted() {},
  methods: {
    setValue(params) {
      this.value = params.value
      this.field = params.column.userProvidedColDef.field
      this.cellEditorParams = params?.colDef?.cellEditorParams
    },
    getValue() {
      const { getValue } = this.cellEditorParams
      if (this.$utils.isFunction(getValue)) {
        return getValue(this.value)
      }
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

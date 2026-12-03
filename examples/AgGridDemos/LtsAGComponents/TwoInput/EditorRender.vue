<template>
  <div class="flex-center" style="width: 100%; height: 100%">
    <!-- 搭配对应的CellRender 同步更新 本来的字段 -->
    <two-input
      v-model="value"
      @change="
        data => {
          $emit('change', data)
        }
      "
      @blur="stopEditing"
    >
      <template v-if="separatorSlot">
        <VNodes :vnodes="$utils.isFunction(separatorSlot) ? separatorSlot(params) : separatorSlot" />
      </template>
    </two-input>
  </div>
</template>
<script>
import { isValidElement } from '../utils/util'
import TwoInput from './TwoInput'

export default {
  name: 'LtsTwoInputEditorRender',
  components: {
    TwoInput,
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
  computed: {},
  data() {
    this.separatorSlot = null
    return {
      value: undefined,
    }
  },
  created() {
    this.setData(this.params)
  },
  methods: {
    setData(params) {
      this.separatorSlot = params?.colDef?.ltsTwoInputParams?.separatorSlot
      this.value = params.value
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

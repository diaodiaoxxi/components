<script>
/**
 * 注意：
 * 修复在大数据量场景下，数据同步来不及执行syncRowData同步filed数据
 * field前后同步 如果涉及表单提交 提交data数据遍历同步一遍
 */
import { isValidElement } from '../utils/util'
export default {
  name: 'LtsTwoInputCellRender',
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
    this.separatorSlot = null
    return {
      value: [],
      firstValue: '',
      lastValue: '',
    }
  },
  computed: {},
  created() {
    this.setData(this.params)
  },
  methods: {
    // 同步对应行数据
    syncRowData() {
      const { firstValue, lastValue, params } = this
      const { field } = params?.colDef?.ltsTwoInputParams
      const firstField = field[0]
      const lastField = field[1]
      const { [firstField]: firstValueRow, [lastField]: lastValueRow } = params?.data
      //  行数据 不等于 当前单元格value
      // 第一个输入框值
      if (firstValueRow !== firstValue) {
        this.$set(params?.data, firstField, this.firstValue)
      }
      // 第二个输入框值
      if (lastValueRow !== lastValue) {
        this.$set(params?.data, lastField, this.lastValue)
      }
    },
    async setData(params) {
      this.params = params
      this.value = params?.value
      // 跟分隔符 符号
      this.separatorSlot = params?.colDef?.ltsTwoInputParams?.separatorSlot
      // 值为空 || 值是数组
      if (!this.value || this.$utils.isArray(this.value)) {
        this.firstValue = params?.value?.[0] ?? null
        this.lastValue = params?.value?.[1] ?? null
        this.syncRowData()
        this.$forceUpdate()
      }
    },
    refreshCells() {
      setTimeout(() => {
        // 刷新单元格
        this.params.api.refreshCells({
          force: true,
          rowNodes: [this.params.data],
        })
      }, 10)
    },
    refresh(params) {
      this.setData(params)
    },
  },
  render() {
    const { firstValue, lastValue, separatorSlot, params, value } = this
    const { diff } = params?.colDef?.ltsTwoInputParams
    const { isFunction, isArray } = this.$utils
    // value有值 但不是数组类型 直接显示value值
    if (value && !isArray(value)) {
      return <span>{value}</span>
    }
    // 对比模式  相同则显示一个值
    if (diff && firstValue === lastValue) {
      return <span>{lastValue}</span>
    }
    return (
      <span>
        {firstValue || ''}
        {(firstValue || lastValue) &&
          (separatorSlot ? (
            <span class="mr4 ml4">
              <VNodes vnodes={isFunction(separatorSlot) ? separatorSlot(params) : separatorSlot} />
            </span>
          ) : (
            <span class="mr4 ml4">
              <span style="display: none">-&gt;</span>
              <a-icon type="arrow-right" />
            </span>
          ))}
        {lastValue || ''}
      </span>
    )
  },
}
</script>

<style></style>

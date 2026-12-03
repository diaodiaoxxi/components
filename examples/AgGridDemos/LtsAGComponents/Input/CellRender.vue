<script>
export default {
  name: 'LtsInputCellRender',
  components: {},
  data() {
    return {
      value: null,
    }
  },
  inject: ['agCellRendererContext'],
  created() {
    this.setData(this.params)
  },
  computed: {
    // 是否有换行符
    newline() {
      return (this.value ?? '').includes('<br>')
    },
  },
  methods: {
    checkOverflow(overflowElem) {
      return (
        overflowElem?.scrollWidth > overflowElem?.clientWidth || overflowElem?.scrollHeight > overflowElem?.clientHeight
      )
    },
    setData(params) {
      this.params = params
      const { isString } = this.$utils
      if (isString(params?.value)) {
        this.value = params?.value.replace(/\n/g, '<br>')
      } else {
        this.value = ''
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
  watch: {
    // 通过是否有换行符设置换行逻辑
    newline: {
      immediate: true,
      handler(newline) {
        // 外部强制设置换行
        const { wrap } = this.params?.colDef?.cellRendererParams ?? {}
        /**
         * 外部强制设置换行 优先级最高
         * 有换行符 需要自定义单元格换行规则
         *
         */
        if (wrap || newline) {
          this.agCellRendererContext.setWrap(true)
          this.agCellRendererContext.setCheckOverflow(this.checkOverflow)
        } else {
          // 不存在换行符 重置换行规则
          this.agCellRendererContext.setWrap(false)
          this.agCellRendererContext.setCheckOverflow(null)
        }
      },
    },
  },
  render() {
    const { newline, value } = this
    // 外部强制设置换行
    const { wrap } = this.params?.colDef?.cellRendererParams ?? {}
    // 当不存在换行符且没有设置强制换行
    if (!newline && !wrap) {
      return <span domPropsInnerHTML={value}></span>
    }
    // lts-input-cellRender
    return (
      <div
        {...{
          class: 'pt6 pb6',
          style: 'line-height: 1.5',
          domProps: { innerHTML: value },
        }}
      ></div>
    )
  },
}
</script>

<script>
export default {
  name: 'LtsImageCellRender',
  components: {},
  data() {
    return {
      value: null,
    }
  },
  inject: ['agCellRendererContext'],
  created() {
    this.setData(this.params)
    this.agCellRendererContext.setWrap(true)
    this.agCellRendererContext.setCheckOverflow(false)
  },
  computed: {},
  methods: {
    async setData(params) {
      this.params = params
      this.value = params?.value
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
  watch: {},
  render() {
    const { value } = this
    const { isString, isArray, isObject } = this.$utils
    const {
      width = '100%',
      height = '100%',
      format: { fileUrl = 'fileUrl', fileName = 'fileName' } = {},
      mode,
    } = this.params?.colDef?.cellRendererParams ?? {}

    if (!value) {
      return <span></span>
    }
    if (isString(value)) {
      // 修复：pms 原版此处为 scr（拼写错误），字符串图片 src 不生效，已改为 src
      return <img src={value} width={width} height={height} />
    }
    if (isObject(value)) {
      return <ImageV width={width} height={height} url={value[fileUrl]} fileName={value[fileName]} />
    }
    if (isArray(value) && value.length > 0) {
      return (
        <div class={mode}>
          {value.map(img => {
            return (
              <div>
                <ImageV width={width} height={height} url={img[fileUrl]} fileName={img[fileName]} />
              </div>
            )
          })}
        </div>
      )
    }
    return <span></span>
  },
}
</script>

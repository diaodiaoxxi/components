<template>
  <div
    ref="twoInput"
    tabindex="-1"
    @focusin="activeKey = true"
    @focusout="activeKey = null"
    class="double-input flex-center"
  >
    <a-input
      autoFocus
      ref="before"
      class="double-input-item"
      v-model="firstValue"
      @change="change"
      @keydown.enter.stop="keydownEnter"
    />
    <span class="mr4 ml4">
      <slot>
        <!-- 默认变更箭头→ -->
        <a-icon type="arrow-right" />
      </slot>
    </span>

    <a-input ref="after" class="double-input-item" v-model="lastValue" @change="change" />
  </div>
</template>

<script>
// 双输入框
export default {
  name: 'TwoInput',
  components: {},
  props: {
    value: {
      type: Array,
      default: () => [],
    },
  },
  model: {
    prop: 'value',
    event: 'change',
  },
  data() {
    return {
      firstValue: undefined,
      lastValue: undefined,
      activeKey: null,
    }
  },
  created() {
    const { value } = this
    // 传入的值不是数组类型 直接阻断
    if (!this.$utils.isArray(value)) return
    this.firstValue = this.value.length >= 1 ? this.value[0] : undefined
    this.lastValue = this.value.length >= 2 ? this.value[1] : undefined
  },
  mounted() {
    // 默认聚焦input
    // this.$nextTick(() => {
    //   const inputEl = this.$refs.twoInput.querySelector('input')
    //   if (inputEl) {
    //     inputEl.focus()
    //   }
    // })
  },
  methods: {
    change() {
      this.$emit('change', [this.firstValue, this.lastValue])
    },
    // 第一个输入框 enter 自动跳转下一个输入框
    keydownEnter() {
      // 默认聚焦input
      setTimeout(() => {
        const inputEl = this.$refs.after.$el
        if (inputEl) {
          inputEl.focus()
        }
      }, 10)
    },
  },
  watch: {
    activeKey: {
      handler() {
        // 防抖逻辑一致
        setTimeout(() => {
          if (this.activeKey === null) {
            this.$emit('blur')
          }
        }, 10)
      },
    },
  },
}
</script>

<style lang="less" scoped>
.double-input {
  .double-input-item {
    width: calc(50% - 11px);
    min-width: 80px;
  }
}
</style>

<template>
  <!-- 日期选择器 包含N/A -->
  <a-date-picker v-model="timeValue" v-bind="params" ref="datePicker" class="date-picker">
    <template slot="renderExtraFooter" slot-scope="mode">
      <div class="flex-between">
        <div class="na" @click="handleClick(mode)">{{ NA }}</div>
      </div>
    </template>
  </a-date-picker>
</template>

<script>
import { findComponentChildren } from '../utils/get-instance'
const NA = 'N/A'

export default {
  name: 'DatePickerNA',
  model: {
    prop: 'value',
    event: 'change',
  },
  props: {
    value: {
      type: String,
    },
    params: {
      type: Object,
    },
  },
  computed: {
    timeValue: {
      get() {
        const { value } = this
        if (value === NA) return null
        return this.value
      },
      set(value) {
        if (this.triggerFrom === NA) {
          this.$emit('change', NA)
          this.triggerFrom = null
          return
        }
        this.$emit('change', value)
      },
    },
  },
  data() {
    this.NA = NA
    return {
      panelOpen: undefined,
      triggerFrom: null,
    }
  },
  mounted() {},
  methods: {
    // 时间选择器 选择n/a
    handleClick(mode) {
      console.log('mode', mode, this.$refs.datePicker)
      const picker = findComponentChildren(this.$refs.datePicker, 'Picker')
      this.triggerFrom = NA
      this.timeValue = null
      picker.setOpen(false)
    },
  },
}
</script>

<style lang="less" scoped>
.date-picker {
  width: 100%;
}
</style>

<template>
  <LtsUpload
    class="lts-uploader-cell-render"
    :fileList="value"
    readonly
    :suppressPreview="suppressPreview"
    v-bind="uploadProps"
  />
</template>

<script>
import { convertFileInfo } from '../utils/uploadFile'

export default {
  name: 'LtsUploaderCellRender',
  data() {
    return {
      value: [],
      suppressPreview: true, // 是否禁止预览功能
      uploadProps: {},
    }
  },
  created() {
    this.setData(this.params)
  },
  methods: {
    setData(params) {
      this.params = params
      console.log('LtsUploaderCellRender params.value', params?.value)
      this.value = convertFileInfo({ file: params?.value })
      const { editable } = params?.colDef
      // 是否处于编辑态
      let isEdit = null
      if (this.$utils.isFunction(editable)) {
        isEdit = editable(params)
      } else {
        isEdit = !!editable
      }
      // 编辑状态下默认禁用预览功能 与 双击进入编辑态重复
      this.suppressPreview = isEdit
      const { uploadProps = {} } = params?.colDef?.cellRendererParams ?? {}
      // 遍历对象的所有属性
      Object.keys(uploadProps).forEach(key => {
        const value = uploadProps[key]
        // 检查属性是否为函数类型
        if (typeof value === 'function') {
          // 创建一个新函数，该函数包含原始函数和新的参数
          uploadProps[key] = this.formatUploadProps(value, { params, editable: isEdit })
        }
      })
      this.uploadProps = uploadProps
    },
    formatUploadProps(originalFunc, params) {
      return async function (...args) {
        const data = await originalFunc(...args, params)
        return data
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
}
</script>

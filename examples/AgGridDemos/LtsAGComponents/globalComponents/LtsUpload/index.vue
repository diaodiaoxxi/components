<template>
  <span class="lts-upload">
    <LocaleReceiver v-bind="localeReceiverProps">
      <template>
        <div style="display: contents">
          <vc-upload
            v-if="!readonly"
            class="lts-rc-upload"
            ref="uploadRef"
            v-bind="uploadBindProps"
            v-on="{
              start: onStart,
              error: onError,
              progress: onProgress,
              success: onSuccess,
              reject: onReject,
            }"
          >
            <slot v-bind="slotContext">
              <a-tooltip :title="slotContext.maxReached ? $t('form.uploadMaxCountTips') : undefined">
                <a-button class="lts-upload-btn" :disabled="disabled || slotContext.maxReached">
                  <a-icon type="upload" /> {{ uploadText }}
                  {{
                    Number.isFinite(slotContext.maxCount)
                      ? `(${slotContext.fileList.length}/${slotContext.maxCount})`
                      : ''
                  }}
                </a-button>
              </a-tooltip>
            </slot>
          </vc-upload>
          <div v-if="!readonly && tips" class="lts-upload-tips">{{ tips }}</div>
          <div class="lts-upload-list">
            <div
              class="lts-upload-item"
              :class="{ 'lts-upload-table-cell': useType === 'table-cell' }"
              v-for="item of sFileList"
              :key="item.uid"
              @click="handleClick($event, item)"
            >
              <div class="lts-upload-item-main">
                <!-- 图片 -->
                <div class="lts-upload-item-image" v-if="isImage(item)">
                  <img width="32" height="32" :src="item.thumbUrl || item.url" :alt="item.name" />
                </div>
                <!-- 视频 -->
                <div class="lts-upload-item-video" v-else-if="supportVideo && isVideo(item)">
                  <video
                    width="32"
                    height="32"
                    :poster="item.thumbUrl || undefined"
                    :src="item.url"
                    preload="none"
                    muted
                  ></video>
                </div>
                <!-- 其他类型文件 -->
                <div
                  v-else
                  :class="{
                    'lts-upload-item-icon': true,
                    [`type-${normalizeFileType(item)}`]: true,
                  }"
                ></div>
                <div class="lts-upload-item-content" :style="{ width: itemContentWidth(item) }">
                  <a-tooltip :title="item.name">
                    <div class="lts-upload-item-name">
                      <span class="lts-upload-item-name-main">{{ parseName(item.name).name }}</span>
                      <span class="lts-upload-item-name-ext">{{ parseName(item.name).ext }}</span>
                    </div>
                  </a-tooltip>

                  <div
                    v-if="typeof item.size === 'number' && useType !== 'table-cell'"
                    :class="{
                      'lts-upload-item-desc': true,
                      'lts-upload-item-desc-error': item.status === 'error',
                    }"
                  >
                    <a-tooltip v-if="item.status === 'error'" :title="getFileErrorMessage(item)">
                      {{ $t('form.uploadFailed') }}
                    </a-tooltip>
                    <template v-else>
                      {{ formatSize(item.size) }}
                    </template>
                  </div>
                </div>
                <div class="lts-upload-item-actions">
                  <!-- 删除 -->
                  <a-icon
                    v-if="!readonly || (useType === 'table-cell' && tableCellIsEditable)"
                    class="lts-upload-item-action"
                    type="delete"
                    @click="handleManualRemove($event, item)"
                  />
                  <!-- 下载 -->
                  <a-icon
                    v-if="readonly"
                    @click="handleDownLoad($event, item)"
                    class="lts-upload-item-action"
                    type="download"
                  />
                </div>
              </div>

              <a-progress
                v-if="!readonly && item.status === 'uploading'"
                class="lts-upload-item-progress"
                stroke-linecap="square"
                :stroke-width="4"
                style="height: 4px"
                stroke-color="rgba(0, 0, 0, 0.9)"
                :percent="item.percent"
                :showInfo="false"
              />
            </div>
          </div>
        </div>
      </template>
    </LocaleReceiver>
  </span>
</template>

<script>
// 改造说明：geely-design-vue（吉利私有包）→ ant-design-vue（API 完全兼容）
import VcUpload from 'ant-design-vue/es/vc-upload'
import axios from 'axios'
import { getFileItem, removeFileItem } from 'ant-design-vue/es/upload/utils'
import LocaleReceiver from 'ant-design-vue/es/locale-provider/LocaleReceiver'
import defaultLocale from 'ant-design-vue/es/locale-provider/default'
import findIndex from 'lodash/findIndex'
import uniqBy from 'lodash/uniqBy'
import omit from 'lodash/omit'
import { UploadProps } from 'ant-design-vue/es/upload/interface'
import { initDefaultProps } from 'ant-design-vue/es/_util/props-util'
import request from '../../utils/request'
// import { openFileLink } from '@/utils/util'
import PreviewImg from '../../components/upload/PreviewImg.vue'
import { renderPopper } from '../../components/upload/popper'
import isFunction from 'lodash/isFunction'
import { previewFile } from '../../api/common.js'

function isVideoFileType(type) {
  return !!type && type.indexOf('video/') === 0
}

function isImageFileType(type) {
  return !!type && type.indexOf('image/') === 0
}

const extname = (url = '') => {
  const temp = url.split('/')
  const filename = temp[temp.length - 1]
  const filenameWithoutSuffix = filename.split(/#|\?/)[0]
  return (/\.[^./\\]*$/.exec(filenameWithoutSuffix) || [''])[0]
}

function isImage(file) {
  if (isImageFileType(file.type)) {
    return true
  }
  const url = file.thumbUrl || file.url
  const extension = extname(file.name)
  if (/^data:image\//.test(url) || /(webp|svg|png|gif|jpg|jpeg|jfif|bmp|dpg|ico)$/i.test(extension)) {
    return true
  }
  return false
}

function isVideo(file) {
  // 如果是视频文件类型直接返回 true
  if (isVideoFileType(file.type)) {
    return true
  }

  // 获取 URL 和扩展名
  const url = file.url
  const extension = extname(file.name)

  // 判断是否为视频 URL
  if (/^data:video\//.test(url) || /(webm|mp4|ogg|ogv|avi|flv|mov|wmv|mpg|mpeg|3gp)$/i.test(extension)) {
    return true
  }
  return false
}

function matchAccept(file, acceptedFiles) {
  if (file && acceptedFiles) {
    var acceptedFilesArray = Array.isArray(acceptedFiles) ? acceptedFiles : acceptedFiles.split(',')
    var fileName = file.name || ''
    var mimeType = file.type || ''
    var baseMimeType = mimeType.replace(/\/.*$/, '')

    return acceptedFilesArray.some(function (type) {
      var validType = type.trim()
      if (validType.charAt(0) === '.') {
        return fileName.toLowerCase().endsWith(validType.toLowerCase())
      } else if (/\/\*$/.test(validType)) {
        // This is something like a image/* mime type
        return baseMimeType === validType.replace(/\/.*$/, '')
      }
      return mimeType === validType
    })
  }
  return true
}

export default {
  name: 'LtsUpload',
  inheritAttrs: false,
  components: {
    VcUpload,
    LocaleReceiver,
  },
  props: {
    ...initDefaultProps(
      omit(UploadProps, 'defaultFileList', 'fileList', 'supportServerRender', 'prefixCls', 'previewFile', 'listType'),
      {
        type: 'select',
        multiple: false,
        action: '',
        data: {},
        accept: '',
        beforeUpload: () => true,
        showUploadList: true,
        disabled: false,
      },
    ),
    fileList: {
      type: Array,
    },
    defaultFileList: {
      type: Array,
    },
    tips: {
      type: String,
      default: '',
    },
    maxCount: {
      type: Number,
    },
    maxSize: {
      type: Number, // byte
      default: Infinity,
    },
    uploadBtnText: {
      type: String,
    },
    readonly: {
      type: Boolean,
    },
    // 使用类型：table-cell：在ag表格单元格中使用显示
    useType: {
      type: String,
    },
    // 单元格是否可编辑，和useType=table-cell 配合使用
    tableCellIsEditable: {
      type: Boolean,
    },
    // 点击handleClick的前置事件
    // 支持promise 返回false 则点击下载事件阻断
    beforeHandleClick: {
      type: Function,
    },
    /**
     * 目前交互方式
     * 点击下载图标下载文件
     * 点击其他位置自动启动预览功能
     * 预览功能：
     * 图片 默认调用本地弹窗预览
     * 其他类型文件  默认下载
     */
    // 禁止预览功能
    suppressPreview: {
      type: Boolean,
    },
    // 自定义文件预览方式
    customPreviewFile: {
      type: Function,
    },
    // 是否自定义预览图片 搭配customPreviewFile使用
    isCustomPreviewImage: {
      type: Boolean,
    },
  },
  model: {
    prop: 'fileList',
    event: 'file-list-change',
  },
  watch: {
    fileList: function fileList(val) {
      this.sFileList = val || []
    },
  },
  data() {
    return {
      // 目前暂不支持 video 类型，将其视为 unknown 类型
      supportVideo: false,
      defaultLocale: {
        ...defaultLocale.Upload,
      },
      sFileList: this.fileList || this.defaultFileList || [],
      dragState: 'drop',
    }
  },
  computed: {
    // LocaleReceiver 参数（Vue 2.6 模板不支持对象简写，收敛到 computed）
    localeReceiverProps() {
      return {
        componentName: 'Upload',
        defaultLocale: this.defaultLocale,
      }
    },
    // vc-upload 透传 props（Vue 2.6 模板不支持展开/??，收敛到 computed）
    uploadBindProps() {
      return {
        ...this.$props,
        // 外部传入 customRequest 优先，否则用组件内置实现
        customRequest: this.$props.customRequest ?? this.request,
        beforeUpload: this.reBeforeUpload,
        // 达到数量上限后禁止点击弹开文件选择框
        openFileDialogOnClick: this.slotContext.maxReached ? false : this.$props.openFileDialogOnClick,
      }
    },
    // 上传按钮文案（外部传入优先）
    uploadText() {
      return this.uploadBtnText ?? this.$t('form.uploadFile')
    },
    // 是否受控
    controlled() {
      const propsData = this.$options.propsData ?? {}
      return 'fileList' in propsData
    },
    listeners() {
      return {
        ...this.$listeners,
        change: this.onChange,
      }
    },
    slotContext() {
      return {
        fileList: this.sFileList,
        maxCount: this.finalMaxCount,
        maxReached: this.sFileList.length >= this.finalMaxCount,
      }
    },
    finalMaxCount() {
      return this.maxCount ?? Infinity
    },
  },
  methods: {
    isImage,
    isVideo,
    request(options) {
      const controller = new AbortController()
      const CancelToken = axios.CancelToken
      const source = CancelToken.source()
      const { action, filename, data, file, headers, withCredentials, method, onProgress, onSuccess, onError } = options
      const formData = new FormData()
      if (data) {
        Object.keys(data).forEach(key => {
          const value = data[key]
          if (Array.isArray(value)) {
            value.forEach(item => {
              formData.append(`${key}[]`, item)
            })
          } else {
            formData.append(key, value)
          }
        })
      }
      formData.append(filename, file)
      request
        .request({
          cancelToken: source.token,
          signal: controller.signal,
          method,
          url: action,
          headers: {
            'Content-Type': 'multipart/form-data',
            ...headers,
          },
          data: formData,
          withCredentials,
          onUploadProgress(e) {
            if (e.lengthComputable && e.total > 0) {
              e.percent = (e.loaded / e.total) * 100
            }
            onProgress(e)
          },
        })
        .then(response => {
          onSuccess(response)
        })
        .catch(error => {
          onError(error, error?.response)
        })
      return {
        abort() {
          controller.abort()
          source.cancel()
        },
      }
    },
    checkFile(file, fileList) {
      if (!matchAccept(file, this.accept)) {
        this.$emit('file-type-invalid', {
          file,
          accept: this.accept,
          tips: this.$props.tips,
          fileList,
        })
        return false
      }
      if (file.size > this.maxSize) {
        this.$emit('max-size-exceed', {
          file,
          maxSize: this.maxSize,
          formattedMaxSize: this.formatSize(this.maxSize),
          fileList,
        })
        return false
      }
      const stateFileList = this.$data.sFileList
      const capibility = this.finalMaxCount - stateFileList.length
      if (fileList.length > capibility) {
        const removedFileList = fileList.slice(capibility)
        if (removedFileList.includes(file)) {
          this.$emit('max-count-exceed', {
            file,
            maxCount: this.maxCount,
            fileList,
          })
          return false
        }
      }
      return true
    },
    itemContentWidth(file) {
      const actionsCount = this.useType === 'table-cell' && this.tableCellIsEditable ? 2 : 1
      const actionsWidth = actionsCount * 24 + (actionsCount - 1) * 10
      return `calc(100% - 32px - 8px - 8px - ${actionsWidth}px)`
    },
    getFileErrorMessage(file) {
      let message = ''
      if (file.status !== 'error') {
        return message
      }
      if (file.response && typeof file.response === 'string') {
        message = file.response
      } else {
        message = (file.error && file.error.statusText) || this.defaultLocale.uploadError
      }
      return message
    },

    parseName(name) {
      const ext = name.split('.').pop() ?? ''
      return {
        name: name.split('.').slice(0, -1).join('.'),
        ext: ext ? `.${ext}` : '',
      }
    },

    formatSize(size) {
      if (typeof size !== 'number') {
        return ''
      }
      if (size < 1024) {
        return `${size}B`
      } else if (size < 1024 * 1024) {
        return `${(size / 1024).toFixed(2)}KB`
      } else {
        return `${(size / 1024 / 1024).toFixed(2)}MB`
      }
    },

    // 目前暂时不支持 video，将其视为 unknown 类型
    normalizeFileType(file) {
      const ext = extname(file.name)?.slice(1).toLowerCase() ?? 'unknown'
      switch (ext) {
        case 'txt':
          return 'txt'
        case 'jpeg':
        case 'jpg':
          return 'jpeg'
        case 'png':
          return 'png'
        case 'xlsx':
        case 'xls':
          return 'excel'
        case 'pptx':
        case 'ppt':
          return 'ppt'
        case 'pdf':
          return 'pdf'
        case 'zip':
          return 'zip'
        case 'docx':
        case 'doc':
          return 'doc'
        case 'mp3':
          return 'mp3'
        default:
          return 'unknown'
      }
    },

    async handleClick(event, file) {
      // 点击事件的前置方法
      if (isFunction(this.beforeHandleClick)) {
        const data = await this.beforeHandleClick({ event, file })
        if (data === false) return
      }
      // 只读 && suppressPreview = true 禁止预览
      if (this.readonly && this.suppressPreview) return
      this.previewFile(file)
    },
    // 点击下载图标触发下载
    handleDownLoad(event, file) {
      event.stopPropagation()
      this.downloadFile(file.url, file.name)
    },
    // 下载文件
    downloadFile(url, fileName) {
      const x = new XMLHttpRequest()
      x.open('GET', url, true)
      x.responseType = 'blob'
      x.onload = () => {
        const url = window.URL.createObjectURL(x.response)
        const a = document.createElement('a')
        a.href = url
        a.download = `${fileName}`
        a.click()
      }
      x.send()
    },
    // 预览文件功能
    previewFile(file) {
      const { customPreviewFile, isCustomPreviewImage } = this
      const type = this.normalizeFileType(file)
      // 本地预览图片
      if (!isCustomPreviewImage && (type === 'jpeg' || type === 'png')) {
        renderPopper({
          PopperComponent: PreviewImg,
          container: this.$getContainer(),
          props: {
            imgItem: { fileUrl: file.url, fileName: file.name },
            downloadFn: (url, name) => {
              return this.downloadFile(url, name)
            },
          },
        })
      } else if (isFunction(customPreviewFile)) {
        // 外部自定义预览方式
        customPreviewFile({ file, type })
      } else if (file.status === 'done') {
        // 文件上传成功后，支持第三方直接预览
        // 系统默认的预览方式
        previewFile(file?.response?.data?.key ?? file?.uid)
          .then(({ data }) => {
            data.url && window.open(data.url)
          })
          .catch(() => {
            this.downloadFile(file.url, file.name)
          })
      } else {
        // 默认点击下载预览方式
        this.downloadFile(file.url, file.name)
      }
    },

    reBeforeUpload(file, fileList) {
      const beforeUpload = this.$props.beforeUpload
      const stateFileList = this.$data.sFileList

      const checkFileResult = this.checkFile(file, fileList)
      if (checkFileResult === false) {
        return false
      }

      if (!beforeUpload) {
        return true
      }
      const result = beforeUpload(file, fileList)
      if (result === false) {
        this.onChange({
          file: file,
          fileList: uniqBy(stateFileList.concat(fileList), function (item) {
            return item.uid
          }),
        })
        return false
      }
      if (result && result.then) {
        return result
      }
      return true
    },
    onStart(file) {
      file.local = true
      var targetItem = file
      targetItem.status = 'uploading'
      var nextFileList = this.sFileList.concat()
      var fileIndex = findIndex(nextFileList, function (_ref) {
        var uid = _ref.uid
        return uid === targetItem.uid
      })
      if (fileIndex === -1) {
        nextFileList.push(targetItem)
      } else {
        nextFileList[fileIndex] = targetItem
      }
      this.onChange({
        file: targetItem,
        fileList: nextFileList,
      })
    },
    onSuccess(response, file) {
      try {
        if (typeof response === 'string') {
          response = JSON.parse(response)
        }
      } catch (e) {
        /* do nothing */
      }
      var fileList = this.sFileList
      var targetItem = getFileItem(file, fileList)
      // removed
      if (!targetItem) {
        return
      }
      targetItem.status = 'done'
      targetItem.response = response
      this.onChange({
        file: targetItem,
        fileList: fileList,
      })
    },
    onProgress(e, file) {
      var fileList = this.sFileList
      var targetItem = getFileItem(file, fileList)
      // removed
      if (!targetItem) {
        return
      }
      targetItem.percent = e.percent
      this.onChange({
        event: e,
        file: targetItem,
        fileList: this.sFileList,
      })
    },
    onError(error, response, file) {
      var fileList = this.sFileList
      var targetItem = getFileItem(file, fileList)
      // removed
      if (!targetItem) {
        return
      }
      targetItem.error = error
      targetItem.response = response
      targetItem.status = 'error'
      this.onChange({
        file: targetItem,
        fileList: fileList,
      })
    },
    onReject(fileList) {
      this.$emit('reject', fileList)
    },

    onChange(info) {
      const newFileList = [...info.fileList]
      newFileList.forEach(file => {
        file.url = file.url || URL.createObjectURL(file)
      })
      if (!this.controlled) {
        this.sFileList = newFileList
      }
      this.$emit('change', { ...info, fileList: newFileList })
      this.$emit('file-list-change', newFileList.filter(Boolean))
    },

    onFileDrop(e) {
      this.dragState = e.type
    },
    handleRemove(file) {
      var onRemove = this.remove
      var fileList = this.$data.sFileList

      Promise.resolve(typeof onRemove === 'function' ? onRemove(file) : onRemove).then(ret => {
        // Prevent removing file
        if (ret === false) {
          return
        }

        var removedFileList = removeFileItem(file, fileList)

        if (removedFileList) {
          file.status = 'removed'

          if (this.upload) {
            this.upload.abort(file)
          }

          this.onChange({
            file: file,
            fileList: removedFileList,
          })
        }
      })
    },
    handleManualRemove(event, file) {
      event.stopPropagation()
      if (this.$refs.uploadRef) {
        this.$refs.uploadRef.abort(file)
      }
      this.handleRemove(file)
    },
  },
}
</script>
<style lang="less" scoped>
.has-error {
  .lts-upload-btn {
    border-color: #ff4d4f;
  }
}
.lts-upload {
  .lts-upload-tips {
    margin-top: 2px;
    font-size: 12px;
    color: rgba(0, 0, 0, 0.3);
    font-weight: 400;
  }
  .lts-upload-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
    max-height: 200px;
    overflow-y: auto;
    overflow-y: overlay;
    overflow-x: hidden;
    &::-webkit-scrollbar {
      width: 6px;
      background-color: #f5f5f5;
    }
    /*定义滚动条轨道：内阴影+圆角*/
    &::-webkit-scrollbar-track {
      background-color: #f5f5f5;
    }
    /*定义滑块：内阴影+圆角*/
    &::-webkit-scrollbar-thumb {
      border-radius: 10px;
      background-color: rgba(196, 9, 9, 0.05);
    }
    .lts-upload-item {
      display: flex;
      flex-direction: column;
      min-width: 200px;
      gap: 8px;
      padding: 8px 12px 8px 12px;
      background-color: rgba(0, 0, 0, 0.03);
      cursor: pointer;
      .lts-upload-item-main {
        display: flex;
        align-items: center;
        gap: 8px;
        .lts-upload-item-image {
          width: 32px;
          height: 32px;
          img {
            display: block;
          }
        }
        .lts-upload-item-video {
          width: 32px;
          height: 32px;
        }
        .lts-upload-item-icon {
          width: 32px;
          height: 32px;
          flex: 0 0 32px;
          background: url('../../assets/upload/unknown.svg');
          // 根据不同类型显示不同的 icon
          &.type-doc {
            background: url('../../assets/upload/doc.svg');
          }
          &.type-excel {
            background: url('../../assets/upload/xlsx.svg');
          }
          &.type-ppt {
            background: url('../../assets/upload/ppt.svg');
          }
          &.type-pdf {
            background: url('../../assets/upload/pdf.svg');
          }
          &.type-zip {
            background: url('../../assets/upload/zip.svg');
          }
          &.type-txt {
            background: url('../../assets/upload/txt.svg');
          }
          &.type-mp3 {
            background: url('../../assets/upload/mp3.svg');
          }
        }
        .lts-upload-item-content {
          display: flex;
          flex-direction: column;
        }
        .lts-upload-item-name {
          flex-grow: 0;
          flex-shrink: 0;
          flex-basis: 22px;
          display: flex;
          .lts-upload-item-name-main {
            flex-grow: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            text-wrap: nowrap;
          }
          .lts-upload-item-name-ext {
            flex-shrink: 0;
          }
        }
        .lts-upload-item-desc {
          flex-grow: 0;
          flex-shrink: 0;
          flex-basis: 16px;
          font-size: 12px;
          font-weight: 400;
          color: rgba(0, 0, 0, 0.3);
          overflow: hidden;
          text-overflow: ellipsis;
          text-wrap: nowrap;
          &.lts-upload-item-desc-error {
            color: rgba(255, 59, 48, 1);
          }
        }
      }
      .lts-upload-item-actions {
        margin-left: auto;
        color: rgba(0, 0, 0, 1);
      }
      .lts-upload-item-progress {
        flex-shrink: 0;
        flex-grow: 0;
        line-height: 0;
      }

      &.lts-upload-table-cell {
        padding: 0;
        background-color: transparent;
      }
      .lts-upload-item-actions {
        i + i {
          padding-left: 10px;
        }
      }
    }
  }
}
</style>

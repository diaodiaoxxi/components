import il8n from '../lang'
import { isArray } from '../utils/type'
import { formatSize } from '../utils/uploadFile'

export const uploaderLegal = {
  maxCount: function (maxCount) {
    return function (rule, value, callback, source, options, params) {
      // value字符串 且 value 有值不为空
      if (isArray(value) && value.length > 0) {
        const count = value.length
        if (count > maxCount) {
          callback(new Error(il8n.t('form.uploadMaxCount', { value: maxCount })))
          return
        }
      }
      callback()
    }
  },
  accept: function ({ accept, acceptType } = {}) {
    return function (rule, value, callback, source, options, params) {
      // accept为空
      if (!accept) {
        callback()
        return
      }
      // value字符串 且 value 有值不为空
      if (isArray(value) && value.length > 0) {
        for (let i = 0; i < value.length; i++) {
          const { fileName } = value[i]
          const type = fileName.includes('.') ? fileName.split('.').pop().toLowerCase() : null
          // type不存在
          if (!type) {
            callback(new Error(il8n.t('form.uploadAccept', { type: acceptType ?? accept })))
            return
          }
          const acceptedFilesArray = isArray(accept)
            ? accept
            : accept.split(',').map(item => item.slice(1).toLowerCase())
          // 不存在accpet里面
          if (!acceptedFilesArray.includes(type)) {
            callback(new Error(il8n.t('form.uploadAccept', { type: acceptType ?? accept })))
            return
          }
        }
      }
      callback()
    }
  },
  maxSize: function (size) {
    return function (rule, value, callback, source, options, params) {
      // value字符串 且 value 有值不为空
      if (isArray(value) && value.length > 0) {
        for (let i = 0; i < value.length; i++) {
          const { size: fileSize } = value[i]
          if (fileSize > size) {
            callback(new Error(il8n.t('form.uploadMaxSizeTips', { size: formatSize(size) })))
            return
          }
        }
      }
      callback()
    }
  },
}

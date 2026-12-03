// 从 pms src/utils/uploadFile.js 拷贝（保持与源码一致）

/**
 * 根据file文件模拟数据服务端返的文件信息response
 * @param {Object | Array} file
 * @returns
 */
export function convertFileInfo({ file, status = 'done' } = {}) {
  function formatFile(file) {
    return {
      name: file.fileName,
      url: file.fileUrl,
      uid: file.key,
      size: Number(file.size),
      status: status,
      response: { data: file },
    }
  }
  if (Object.prototype.toString.call(file) === '[object Object]') {
    return formatFile(file)
  }
  if (Object.prototype.toString.call(file) === '[object Array]') {
    return file.map(formatFile)
  }
  return null
}

// 将上传的文件转换为服务端需要的数据格式
export function convertUploadFileToServer(fileList) {
  return fileList
    .filter(file => file.status === 'done')
    .map(file => {
      return {
        // 上传接口返回的数据
        ...file.response.data,
        origin: location.origin, // 服务端需要 origin
      }
    })
}

export function formatSize(size) {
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
}

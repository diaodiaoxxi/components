// mock 版请求工具（替代 pms 的 @/utils/request，仅用于 demo）
// 上传场景：将 FormData 转成本地 URL 模拟上传成功，返回 { data: { fileName, fileUrl, key, size } }
import axios from 'axios'

function createFileResponse(file) {
  return {
    fileName: file.name,
    // 用本地 blob URL 模拟服务端文件地址（demo 无真实后端）
    fileUrl: URL.createObjectURL(file),
    key: `mock-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    size: file.size,
  }
}

const requestInstance = axios.create()

// 统一请求入口：文件上传走 mock，其他请求透传 axios
export default {
  request(config) {
    const isUpload = config.data instanceof FormData
    if (!isUpload) {
      return requestInstance.request(config)
    }
    // 从 FormData 中取出第一个文件做 mock 响应
    const file = config.data.values().next().value
    return new Promise(resolve => {
      // 模拟上传耗时
      setTimeout(() => {
        resolve({ data: createFileResponse(file) })
      }, 600)
    })
  },
}

// mock 版通用接口（替代 pms 的 @/api/common.js，仅用于 demo）

// 文件预览：mock 返回一个可打开的 url（直接用原文件地址）
export function previewFile(key) {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({ data: { url: key } })
    }, 200)
  })
}

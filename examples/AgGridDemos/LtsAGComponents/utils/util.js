// 从 pms src/utils/util.js 提取的必要工具函数（仅保留 LtsAGComponents 依赖的部分）
import get from 'lodash/get'

// 读取对象路径值：针对后端返回 null 的场景做兜底（pms 同名函数保持一致）
export function getValue(object, path, defaultValue) {
  const data = get(object, path, defaultValue)
  // 针对数据 针对后端处理数据时，经常找不到数据返回null场景做优化处理
  if (data === null) {
    return defaultValue
  }
  return data
}

// 判断是否为合法的 Vue vnode（pms 同名函数保持一致）
export function isValidElement(element) {
  return (
    element &&
    typeof element === 'object' &&
    'componentOptions' in element &&
    'context' in element &&
    element.tag !== undefined
  )
}

// 节流函数（pms 同名函数保持一致，moment.now 改为 Date.now 去除 moment 依赖）
export function throttle(func, wait, options = { leading: false }) {
  let context, args, result
  let timeout = null
  // 上次执行时间点
  let previous = 0
  if (!options) options = {}
  // 延迟执行函数
  const later = function () {
    // 若设定了开始边界不执行选项，上次执行时间始终为0
    previous = options.leading === false ? 0 : Date.now()
    timeout = null
    result = func.apply(context, args)
    if (!timeout) context = args = null
  }
  return function () {
    const now = Date.now()
    if (!previous && options.leading === false) previous = now
    // 剩余等待时间
    const remaining = wait - (now - previous)
    context = this
    args = arguments
    // 剩余时间<=0 或 等待时间超过系统时间窗口（系统时间被调整过）
    if (remaining <= 0 || remaining > wait) {
      if (timeout) {
        clearTimeout(timeout)
        timeout = null
      }
      previous = now
      result = func.apply(context, args)
      if (!timeout) context = args = null
    } else if (!timeout && options.trailing !== false) {
      timeout = setTimeout(later, remaining)
    }
    return result
  }
}

// 触发浏览器下载（LtsUpload / PreviewImg 使用）
export function downloadImg(url, fileName) {
  const x = new XMLHttpRequest()
  x.open('GET', url, true)
  x.responseType = 'blob'
  x.onload = () => {
    const url = URL.createObjectURL(x.response)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.click()
    URL.revokeObjectURL(url)
  }
  x.send()
}

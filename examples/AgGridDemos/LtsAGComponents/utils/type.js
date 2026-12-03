// 从 pms src/utils/type.js 拷贝的类型判断工具（保持与源码一致）
export function dataType(target) {
  // 使用 Object.prototype.toString.call 获取数据类型的字符串表示
  const dataType = Object.prototype.toString.call(target)
  // 从返回的字符串中提取数据类型
  const type = dataType.slice(8, -1).toLowerCase()
  return type
}

export function isObject(target) {
  return dataType(target) === 'object'
}

export function isArray(target) {
  return dataType(target) === 'array'
}

export function isString(target) {
  return dataType(target) === 'string'
}

export function isNumber(target) {
  return dataType(target) === 'number'
}

export function isBoolean(target) {
  return dataType(target) === 'boolean'
}

export function isDate(target) {
  return dataType(target) === 'date'
}

export function isFunction(target) {
  return dataType(target) === 'function'
}

export function isNull(target) {
  return dataType(target) === 'null'
}

export function isUndefined(target) {
  return dataType(target) === 'undefined'
}

export function isRegExp(target) {
  return dataType(target) === 'regexp'
}

export function isError(target) {
  return dataType(target) === 'error'
}

export function isSymbol(target) {
  return dataType(target) === 'symbol'
}

// 类型判断方法聚合对象（组件内通过 this.$utils.xxx 调用）
export const DataOfType = {
  dataType,
  isObject,
  isArray,
  isString,
  isNumber,
  isBoolean,
  isDate,
  isFunction,
  isNull,
  isUndefined,
  isRegExp,
  isError,
  isSymbol,
}

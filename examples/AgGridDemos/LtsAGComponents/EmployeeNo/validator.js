import il8n from '../lang'
import { isString } from '../utils/type'
import { getValue } from '../utils/util'
const NA = 'N/A'
// 工号是否合法
export function employeeNoLegal(rule, value, callback, source, options, params) {
  // value字符串 且 value 有值不为空
  if (isString(value) && value) {
    const { isNA: isNAEmpty } = params?.column?.colDef?.ltsEmployeeNoParams ?? {}
    // isNAEmpty表示N/A代表空 值为N/A时按null处理（跳过校验）
    // 注意：pms 原版此处为 value !== NA（条件写反），导致 isNA 列的所有工号都被判为
    // null 而永不报错，此处已修正为 value === NA
    const employeeNo = isNAEmpty && value === NA ? null : value
    const { field } = params?.column?.colDef
    const employeeInfo = getValue(params.data, `${field}Info`, null)
    // employeeNo 有值 且  employeeInfo=false 表示当前输入的工号未能在员工中心匹配
    if (employeeNo && employeeInfo === false) {
      callback(new Error(il8n.t('form.rules.characters')))
      return
    }
  }

  callback()
}

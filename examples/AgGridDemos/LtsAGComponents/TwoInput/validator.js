import il8n from '../lang'
import { isArray } from '../utils/type'

export function twoInputReruired(rule, value, callback, source, options, params) {
  if (value === undefined || value === null) {
    callback(new Error(il8n.t('form.rules.required')))
    return
  }
  if (isArray(value)) {
    const firstValue = value[0]
    const secondValue = value[1]
    if (!secondValue || !firstValue) {
      callback(new Error(il8n.t('form.rules.required')))
      return
    }
  }
  callback()
}

import { BaseService } from './baseService'
import _ from 'lodash'
import AsyncValidator from 'async-validator'
import zhCN from './locale/asyncValidator.zh-CN'

export class ValidateService extends BaseService {
  validateOnRowDataUpdated = true
  validatingStackCounter = 0
  constructor(compInstance) {
    super(compInstance)
    this.whenAgGridReady().then(() => {
      this.compInstance.params.api.addEventListener('rowDataUpdated', this._handleRowDataUpdated.bind(this))
      this.compInstance.params.api.addEventListener('cellValueChanged', this._handleCellValueChanged.bind(this))
    })
  }

  startValidating() {
    this.validatingStackCounter++
  }

  stopValidating() {
    this.validatingStackCounter--
    if (this.validatingStackCounter === 0) {
      this.emit('validateDone')
    }
  }

  isValidating() {
    return this.validatingStackCounter > 0
  }

  whenValidateDone() {
    if (this.isValidating()) {
      return new Promise(resolve => {
        this.once('validateDone', resolve)
      })
    } else {
      return Promise.resolve()
    }
  }

  _filterRule(rule, trigger) {
    let userTriggers = rule.trigger ?? ['cellValueChanged', 'editorChanged']
    userTriggers = !_.isArray(userTriggers) ? [userTriggers] : userTriggers
    if (!['rowDataUpdated', 'api'].includes(trigger) && !userTriggers.includes(trigger)) {
      return false
    }
    return true
  }

  _getRules(validateParams, colDef) {
    let rules = colDef.ltsExtends?.rules
    if (_.isFunction(rules)) {
      rules = rules(validateParams)
    }
    if (rules && !_.isArray(rules)) {
      rules = [rules]
    } else if (_.isArray(rules)) {
      rules = rules.filter(i => i)
    }
    return rules
  }
  /**
   *
   * @param {import('./typeDefs').LtsValidateParams} validateParams
   * @param {(errors: import('async-validator').ErrorList, fields: import('async-validator').FieldErrorList) => void} cb
   */
  validate(validateParams, cb) {
    /**
     * @type {import('./typeDefs').LtsColumnDef}
     */
    validateParams.api = validateParams.api ?? this.compInstance.proxedApi
    const column = validateParams.column
    const colDef = column.getColDef()
    const trigger = validateParams.trigger
    const rules = this._getRules(validateParams, colDef)
    if (_.isUndefined(rules)) {
      return
    }
    const field = colDef.field ?? column.getColId()
    const proxyedRules = []
    rules.forEach(rule => {
      if (!this._filterRule(rule, trigger)) {
        return
      }
      // 兼容 async-validator 的函数式规则（rule 直接是 validator 函数）：
      // { ...fn } 展开函数会得到空对象，导致 validator 丢失，
      // async-validator 随即回退到默认 type='string' 的类型校验，
      // 数组值会被误判报错 "xxx is not a string"（pms 原版缺陷，此处修复）
      const originRule = _.isFunction(rule) ? { validator: rule } : rule
      const result = { ...originRule }
      if (_.isFunction(originRule.validator)) {
        result.validator = (...args) => originRule.validator(...args, Object.freeze(validateParams))
      }
      proxyedRules.push(result)
    })
    const validator = new AsyncValidator({ [field]: proxyedRules })
    if (this.compInstance.getLocale() === 'zh-CN') {
      validator.messages(zhCN)
    }

    const model = { [field]: validateParams.newValue }
    validator.validate(model, { firstFields: true }, (errors, fields) => {
      cb(errors, fields)
    })
  }

  /**
   * 清除校验状态
   * @param {{rowNodes?: import('./typeDefs').ILtsRowNode[], columns?: import('./typeDefs').LtsColumn[]}} [params]
   */
  clearValidateState(params) {
    /** @type {(cellData: import('./cellService').ICellData, cellNode: import('./cellService').CellNode) => boolean} */
    let filterFunc
    if (params && (params.columns || params.rowNodes)) {
      filterFunc = (item, node) => {
        let passed = true
        if (params.rowNodes && !params.rowNodes.includes(node.rowNode)) {
          passed = false
        }
        if (params.columns && !params.columns.includes(node.column)) {
          passed = false
        }
        return passed
      }
    }
    const rowNodesNeedRefresh = []
    const columnsNeedRefresh = []
    this.cellService.forEachCellNode((data, node) => {
      if (data.validateState === 'error') {
        rowNodesNeedRefresh.push(node.rowNode)
        columnsNeedRefresh.push(node.column)
      }
      delete data.validateState
      delete data.validateMessage
    }, filterFunc)
    this.compInstance.params.api.refreshCells({
      force: true,
      rowNodes: rowNodesNeedRefresh,
      columns: columnsNeedRefresh,
    })
  }

  /**
   * 重新校验目前验证失败的 cell
   */
  _reValidate() {
    const allFailedCells = this.cellService.getCellNodeFiltered(d => d.validateState === 'error')
    this.startValidating()
    Promise.all(
      allFailedCells.map(item => {
        // const field = item.column.getColDef().field
        // if (!field) return
        const value = item.rowNode.getValueFromValueService(item.column)
        return this.validateCell({
          node: item.rowNode,
          column: item.column,
          data: item.rowNode.data,
          value,
          newValue: value,
          context: this.context,
          api: this.compInstance.proxedApi,
          trigger: 'rowDataUpdated',
        })
      }),
    ).finally(() => {
      this.stopValidating()
    })
  }
  /**
   *
   * @param {import('./typeDefs').LtsValidateParams} validateParams
   */
  validateCell(validateParams) {
    const column = validateParams.column
    this.startValidating()
    return new Promise(resolve => {
      this.validate(validateParams, errors => {
        const oldCellNode = this.cellService.getCellNodeData(validateParams.node, column)
        const oldValidateState = oldCellNode?.validateState ?? ''
        const oldValidateMessage = oldCellNode?.validateMessage ?? ''
        let newValidateState = ''
        let newValidateMessage = ''
        if (errors) {
          newValidateState = 'error'
          newValidateMessage = errors ? errors[0].message : ''
          this.cellService.setCellData(validateParams.node, column, {
            validateState: newValidateState,
            validateMessage: newValidateMessage,
          })
        } else {
          newValidateState = 'success'
          this.cellService.setCellData(validateParams.node, column, { validateState: newValidateState })
        }
        let needRefresh = false

        if (!oldValidateState || oldValidateState === 'success') {
          needRefresh = newValidateState === 'error'
        } else {
          needRefresh = newValidateState === 'success' || oldValidateMessage !== newValidateMessage
        }
        if (needRefresh) {
          this.compInstance.params.api.refreshCells({
            columns: [column],
            rowNodes: [validateParams.node],
            force: true,
          })
        }
        resolve({
          validateState: newValidateState,
          validateMessage: newValidateMessage,
        })
      })
    }).finally(() => {
      this.stopValidating()
    })
  }

  /**
   * @type {import('@ag-grid-community/core').RowDataUpdatedEvent} event
   */
  _handleRowDataUpdated(event) {
    this._reValidate()
  }
  _handleCellValueChanged(event) {
    const validateParams = {
      node: event.node,
      data: event.data,
      newValue: event.newValue,
      oldValue: event.oldValue,
      column: event.column,
      context: event.context,
      trigger: 'cellValueChanged',
    }

    this.validateCell(validateParams)
  }
}

import { EventEmitter } from 'eventemitter3'
import { getConfig } from './config'
import _ from 'lodash'
export class BaseService extends EventEmitter {
  /**
   * @protected
   * @type {import("./typeDefs").LtsAgGridInstance}
   */
  compInstance
  /**
   * @private
   * @member {Function | null}
   */
  _agGridReadyPromiseResolver
  /**
   * @private
   * @member {Promise<void>}
   */
  _agGridReadyPromise
  // eslint-disable-next-line camelcase
  __v_skip = true
  constructor(compInstance) {
    super()
    this.compInstance = compInstance
    this._agGridReadyPromise = new Promise(resolve => {
      this._agGridReadyPromiseResolver = () => {
        resolve()
        this._agGridReadyPromiseResolver = null
      }
    })
    this.compInstance.$once('raw-grid-ready', () => {
      if (this._agGridReadyPromiseResolver) {
        this._agGridReadyPromiseResolver()
      }
    })
  }
  get cellService() {
    return this.compInstance.cellService
  }

  get context() {
    return this.compInstance.ltsContext
  }

  get validateService() {
    return this.compInstance.validateService
  }

  get ltsExtendsOptions() {
    return this.compInstance.$props.ltsExtends ?? {}
  }

  get locateService() {
    return this.compInstance.locateService
  }

  get semiServerSideService() {
    return this.compInstance.semiServerSideService
  }

  get gridId() {
    return this.compInstance.params.api ? this.compInstance.params.api.getGridId() : null
  }

  get ltsApi() {
    return this.compInstance.ltsApi
  }

  get userGridID() {
    return this.compInstance.$props.gridId
  }

  get gridApi() {
    return this.compInstance.proxedApi
  }
  get columnSettingsService() {
    return this.compInstance.columnSettingsService
  }

  emitComponentEvent(eventName, ...args) {
    const kebabCaseKey = _.kebabCase(eventName).toLowerCase()
    if (this.compInstance.$listeners[kebabCaseKey]) {
      this.compInstance.$emit(kebabCaseKey, ...args)
    } else if (this.compInstance.$listeners[eventName]) {
      this.compInstance.$emit(eventName, ...args)
    }
  }

  destroy() {
    this.removeAllListeners()
  }

  hasColumnPinedLeft() {
    const columns = this.compInstance.params.columnApi.getColumns()
    return columns.some(column => column.isPinnedLeft())
  }

  hasColumnPinedRight() {
    const columns = this.compInstance.params.columnApi.getColumns()
    return columns.some(column => column.isPinnedRight())
  }

  /**
   * 检查 ag-grid 是否已经准备好
   * @returns {boolean}
   */
  checkAgGridReady() {
    if (!this.compInstance.params.api) {
      return false
    }
    return true
  }

  /**
   *
   * @returns {Promise<void>}
   */
  whenAgGridReady() {
    return this._agGridReadyPromise
  }

  /**
   *
   * @returns {Required<import('./typeDefs').LtsAgGridGlobalOptions>}
   */
  getGlobalConfig() {
    return getConfig()
  }
}

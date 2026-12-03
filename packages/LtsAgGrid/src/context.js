import { BaseService } from './baseService'
/**
 * 传递给 ag-grid 的 context，用于扩展 ag-grid 的功能
 */
export class LtsAgContext extends BaseService {
  /**
   * @private
   * @member {any}
   */
  userContext

  get cellService() {
    return this.compInstance.cellService
  }
  /**
   * 设置用户提供的上下文
   * @param {any} userContext
   */
  setUserContext(userContext) {
    this.userContext = userContext
  }
  getUserContext() {
    return this.userContext
  }
}

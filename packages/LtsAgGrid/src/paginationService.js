import { BaseService } from './baseService'
import { DEFAUTL_PAGENATION_PARAMS, WARN } from './helper'
import isNumber from 'lodash/isNumber'
import isFunction from 'lodash/isFunction'

export class PaginationService extends BaseService {
  disposeList = []
  paginationEnabled() {
    return Boolean(this.compInstance.$props.pagination)
  }
  constructor(component) {
    super(component)
    this.whenAgGridReady().then(() => {
      this.gridApi.addEventListener('paginationChanged', this.onAgGridPaginationChange.bind(this))
      // 兜底：grid-ready 前初始 rowData 已设置，初始 paginationChanged 事件可能早于监听注册，
      // 此处主动同步一次分页状态，避免 total 等字段停留在初始值 0
      this.onAgGridPaginationChange({ api: this.gridApi })
    })
  }
  getPaginationParams() {
    return { ...DEFAUTL_PAGENATION_PARAMS, ...this.compInstance?.$props.ltsExtends?.paginationParams }
  }
  onCustomPaginationChange(currentPage, pageSize) {
    if (!this.paginationEnabled()) return
    // semi-serverSide 模式，不需要把自定义分页器的状态同步给 ag-grid，因为状态在 ltsAgGrid 组件层管理
    const beforeEach = this.getPaginationParams().beforeEach
    const runBeforeEach = async to => {
      if (isFunction(beforeEach)) {
        const from = this.gridApi.paginationGetCurrentPage()
        const isFirst = to === 0
        const isLast = to === this.gridApi.paginationGetTotalPages() - 1
        const result = await beforeEach({
          from,
          to,
          isFirst,
          isLast,
        })
        if (result === false) {
          WARN('pagination beforeEach return false, abort pagination change')
        }
        return result
      } else {
        return true
      }
    }
    this.whenAgGridReady().then(() => {
      if (isNumber(pageSize)) {
        this.gridApi.paginationSetPageSize(pageSize)
        if (!this.compInstance.isSemiServerSide) {
          this.compInstance.setAgCacheBlockSize(pageSize)
        }
      }
      if (isNumber(currentPage)) {
        const agPage = currentPage - 1 // 二者的page base不一样
        runBeforeEach(agPage).then(res => {
          if (res === false) {
            return
          }
          this.gridApi.paginationGoToPage(agPage)
          if (this.compInstance.isSemiServerSide) {
            this.semiServerSideService.callDatasource()
          }
        })
      }
    })
  }
  /**
   * @param {import('@ag-grid-community/core').PaginationChangedEvent} event
   */
  onAgGridPaginationChange(event) {
    // semi-serverSide 模式，不需要把 ag-grid 分页器的状态同步给自定义分页器，因为状态在 ltsAgGrid 组件层管理
    if (this.compInstance.isSemiServerSide) {
      return
    }
    if (!this.paginationEnabled()) return
    this.whenAgGridReady().then(() => {
      const { api } = event
      const params = {}
      const customPage = api.paginationGetCurrentPage() + 1
      params.current = customPage
      const customPageSize = api.paginationGetPageSize()
      params.pageSize = customPageSize
      params.total = api.paginationGetRowCount()
      this.compInstance.setCustomPaginationState(params)
    })
  }
  destroy() {
    super.destroy()
    this.disposeList.forEach(dispose => dispose())
  }
}

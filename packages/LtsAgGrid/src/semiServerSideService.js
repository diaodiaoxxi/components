import _ from 'lodash'
import { BaseService } from './baseService'

class AbortSignal {
  _aborted = false
  abort() {
    this._aborted = true
  }
}

export class SemiServerSideService extends BaseService {
  datasource
  paginationChangedEvents = []
  paginationEmitTimmer
  currentGetRowsAbortSignal = new AbortSignal()
  _getProxyApiDescription(gridApi, fn, method) {
    return {
      value: (...args) => {
        if (!this.compInstance.isSemiServerSide) {
          return gridApi[method](...args)
        }
        return fn(...args)
      },
      writable: true,
      enumerable: true,
      configurable: true,
    }
  }
  proxyDatasource(datasource) {
    if (!datasource) return datasource
    const self = this
    const proxyedDatasource = {
      getRows: (params, abortSignal) => {
        self.gridApi.showLoadingOverlay()
        return datasource.getRows({
          ...params,
          success: params => {
            if (abortSignal._aborted) return
            const { rowData, rowCount } = params
            self.gridApi.setRowData(rowData)
            self.compInstance.setCustomPaginationTotal(rowCount)
            self.gridApi.hideOverlay()
          },
          fail: () => {
            if (abortSignal._aborted) return
            self.gridApi.showNoRowsOverlay()
          },
        })
      },
      destroy: () => {
        return datasource?.destroy()
      },
    }
    this.datasource = proxyedDatasource
    return proxyedDatasource
  }
  _emitPaginationChange() {
    const events = this.paginationChangedEvents
    this.paginationChangedEvents = []
    const event = {
      api: this.gridApi,
      type: 'paginationChanged',
      context: this.context,
      newPageSize: events.some(e => e.newPageSize),
      newPage: events.some(e => e.newPage),
      __override: true,
    }
    this.emitComponentEvent('paginationChanged', event)
  }

  emitPaginationChangeAsync(params) {
    this.paginationChangedEvents.push(params)
    if (this.paginationEmitTimmer != null) {
      clearTimeout(this.paginationEmitTimmer)
    }
    this.paginationEmitTimmer = setTimeout(() => {
      this._emitPaginationChange()
    }, 0)
  }

  callDatasource() {
    this.whenAgGridReady().then(() => {
      if (!this.datasource) return
      this.currentGetRowsAbortSignal.abort()
      this.currentGetRowsAbortSignal = new AbortSignal()
      const currentPage = this.compInstance.getCustomPaginationCurrentPage()
      const pageSize = this.compInstance.getCustomPaginationPageSize()
      const params = {
        currentPage,
        pageSize,
        startRow: currentPage * pageSize,
        endRow: (currentPage + 1) * pageSize,
        api: this.gridApi,
        context: this.context,
      }
      return this.datasource.getRows(params, this.currentGetRowsAbortSignal)
    })
  }

  /**
   *
   * @param {import('@ag-grid-community/core').GridApi} gridApi
   */
  proxyAPI(gridApi) {
    const proxyedApis = {
      refreshServerSide: () => {
        this.callDatasource()
      },
      paginationIsLastPageFound: () => {
        return false
      },
      paginationGetPageSize: () => {
        return this.compInstance.getCustomPaginationPageSize()
      },
      paginationGetCurrentPage: () => {
        return this.compInstance.getCustomPaginationCurrentPage()
      },
      paginationGetTotalPages: () => {
        const pageSize = this.compInstance.getCustomPaginationPageSize()
        const total = this.compInstance.getCustomPaginationTotal()
        const totalPages = Math.ceil(total / pageSize)
        return totalPages
      },
      paginationGetRowCount: () => {
        return this.compInstance.getCustomPaginationTotal()
      },
      paginationGoToPage: page => {
        const totalPages = proxyedApis.paginationGetTotalPages()
        const currentPage = this.compInstance.getCustomPaginationCurrentPage()
        const targetPage = totalPages === 0 ? 0 : Math.max(Math.min(totalPages - 1, page), 0)
        this.compInstance.gotoCustomPaginationPage(targetPage)
        this.emitPaginationChangeAsync({
          newPage: targetPage !== currentPage,
        })
      },
      paginationSetPageSize: pageSize => {
        const currentPageSize = this.compInstance.getCustomPaginationPageSize()
        this.compInstance.setCustomPaginationPageSize(pageSize)
        this.emitPaginationChangeAsync({
          newPageSize: pageSize !== currentPageSize,
        })
      },
      paginationGoToNextPage: () => {
        const currentPage = this.compInstance.getCustomPaginationCurrentPage()
        return proxyedApis.paginationGoToPage(currentPage + 1)
      },
      paginationGoToPreviousPage: () => {
        const currentPage = this.compInstance.getCustomPaginationCurrentPage()
        return proxyedApis.paginationGoToPage(currentPage - 1)
      },
      paginationGoToFirstPage: () => {
        return proxyedApis.paginationGoToPage(0)
      },
      paginationGoToLastPage: () => {
        const totalPages = proxyedApis.paginationGetTotalPages()
        return proxyedApis.paginationGoToPage(totalPages - 1)
      },
    }
    return _.mapValues(proxyedApis, (fn, method) => {
      return this._getProxyApiDescription(gridApi, fn, method)
    })
  }
}

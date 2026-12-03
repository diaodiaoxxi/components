import { BaseService } from './baseService'

export class LocateService extends BaseService {
  locateRowId
  constructor(compInstance) {
    super(compInstance)
    this.whenAgGridReady().then(() => {
      this._addPinedClassToCenterContainer()
      this.compInstance.params.api.addEventListener('columnPinned', () => {
        this._addPinedClassToCenterContainer()
      })
    })
  }
  _addPinedClassToCenterContainer() {
    const centerContainer = this.compInstance.$el.querySelector('.ag-center-cols-container')
    if (!centerContainer) {
      return
    }
    if (this.hasColumnPinedLeft()) {
      centerContainer.classList.add('lts-has-pined-left-sibling')
    } else {
      centerContainer.classList.remove('lts-has-pined-left-sibling')
    }
    if (this.hasColumnPinedRight()) {
      centerContainer.classList.add('lts-has-pined-right-sibling')
    } else {
      centerContainer.classList.remove('lts-has-pined-right-sibling')
    }
  }
  /**
   * @param {import('./typeDefs').LocateParams} params
   */
  locate(params) {
    const { rowId } = params

    const api = this.compInstance.params.api
    const lastLocateRowId = this.locateRowId
    let lastLocateRowNode
    this.locateRowId = rowId
    const rowNode = api.getRowNode(rowId)
    const refreshRowNodes = []

    if (rowNode) {
      refreshRowNodes.push(rowNode)
    }
    if (lastLocateRowId !== undefined) {
      lastLocateRowNode = api.getRowNode(lastLocateRowId)
      if (lastLocateRowNode) {
        refreshRowNodes.push(lastLocateRowNode)
      }
    }
    this.ensureCellVisible(params)
    setTimeout(() => {
      api.redrawRows({
        rowNodes: refreshRowNodes,
      })
    }, 0)
  }

  ensureCellVisible(params) {
    const { rowId, colId, rowPosition = 'middle', colPosition } = params
    const api = this.compInstance.params.api
    const rowNode = api.getRowNode(rowId)
    if (rowNode?.parent) {
      api.setRowNodeExpanded(rowNode.parent, true, true)
    }
    setTimeout(() => {
      rowNode && api.ensureNodeVisible(rowNode, rowPosition)
      if (colId != null) {
        api.ensureColumnVisible(colId, colPosition)
      }
    }, 0)
  }
  /**
   * @type {import('@ag-grid-community/core').RowClassParams} params
   */
  getRowClassFunc(params) {
    if (params.node.id != null && params.node.id === this.locateRowId) {
      return 'lts-grid-row-located'
    }
  }
}

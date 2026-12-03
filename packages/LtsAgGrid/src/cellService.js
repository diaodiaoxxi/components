import { BaseService } from './baseService'

/**
 * @typedef ICellData
 * @type {object}
 * @property {string} rowId
 * @property {string} colId
 * @property {'error' | 'success'} [validateState]
 * @property {string} [validateMessage]
 */

/**
 * @typedef {{data: ICellData, rowNode: import('./typeDefs').ILtsRowNode, column: import('./typeDefs').LtsColumn}} CellNode
 */

export class CellService extends BaseService {
  constructor(component) {
    super(component)
    this.whenAgGridReady().then(() => {
      this.compInstance.params.api.addEventListener('newColumnsLoaded', this.shakeOffCellNodes.bind(this))
      this.compInstance.params.api.addEventListener('rowDataUpdated', this.shakeOffCellNodes.bind(this))
    })
  }
  /**
   * @private
   * @member
   * @type {Map<string, CellNode}>}
   */
  cellNodeMap = new Map()

  shakeOffCellNodes() {
    const removedKeys = []
    for (const [key, node] of this.cellNodeMap) {
      if (!this.compInstance.params.api.getRowNode(node.rowNode.id)) {
        removedKeys.push(key)
        continue
      }
      if (!this.compInstance.params.columnApi.getColumn(node.column.colId)) {
        removedKeys.push(key)
        continue
      }
    }
    removedKeys.forEach(k => {
      this.cellNodeMap.delete(k)
    })
  }

  /**
   * 添加数据到 cellNode
   * @param {import('@ag-grid-community/core').IRowNode} rowNode
   * @param {import('@ag-grid-community/core').Column} column
   * @param {{validateState?: 'error' | 'success', validateMessage?: string}} dataPart
   */
  setCellData(rowNode, column, dataPart) {
    const rowId = rowNode.id
    const colId = column.getColId()
    const cellKey = this._genCellKey(rowId, colId)
    let cellNode = this.cellNodeMap.get(cellKey)
    if (!cellNode) {
      cellNode = {
        data: {
          rowId,
          colId,
          ...dataPart,
        },
        rowNode,
        column,
        dom: null,
      }
    } else {
      cellNode.rowNode = rowNode
      cellNode.column = column
      cellNode.data = {
        ...cellNode.data,
        ...dataPart,
      }
    }
    this.cellNodeMap.set(cellKey, cellNode)
  }
  /**
   * @param {(cellData: ICellData, cellNode: CellNode) => void} [cb]
   * @param {(cellData: ICellData, cellNode: CellNode) => boolean} [filterFunc]
   */
  forEachCellNode(cb, filterFunc) {
    for (const node of this.cellNodeMap.values()) {
      if (filterFunc) {
        if (!filterFunc(node.data, node)) {
          continue
        }
      }
      cb(node.data, node)
    }
  }

  /**
   *
   * @param {*} rowNode
   * @param {*} column
   * @returns {ICellData | undefined}
   */
  getCellNodeData(rowNode, column) {
    if (!column.isCellEditable(rowNode)) {
      this.setCellData(rowNode, column, {
        validateState: undefined,
        validateMessage: undefined,
      })
    }
    const cellKey = this._genCellKey(rowNode.id, column.getColId())
    const cellNode = this.cellNodeMap.get(cellKey)
    return cellNode?.data
  }

  clearCellNodeMap() {
    this.cellNodeMap.clear()
  }

  /**
   * @param {(cellData: ICellData, cellNode: CellNode) => boolean} filterFunc
   * @returns {CellNode[]}
   */
  getCellNodeFiltered(filterFunc) {
    const result = []
    for (const node of this.cellNodeMap.values()) {
      if (filterFunc(node.data, node)) {
        result.push(node)
      }
    }
    return result
  }

  getAllCellNodes() {
    return [...this.cellNodeMap.values()]
  }

  /**
   * @param {(params: ICellData, cellNode: CellNode)) => boolean} filterFunc
   * @returns {boolean}
   */
  hasCellNodeFiltered(filterFunc) {
    let result = false
    for (const node of this.cellNodeMap.values()) {
      if (filterFunc(node.data, node)) {
        result = true
        break
      }
    }
    return result
  }

  /**
   * @private
   * @param {string} rowId
   * @param {string} colId
   * @returns {string}
   */
  _genCellKey(rowId, colId) {
    return `${rowId}-${colId}`
  }
}

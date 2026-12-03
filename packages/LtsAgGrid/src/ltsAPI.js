/* eslint-disable no-unused-vars */
import { BaseService } from './baseService'
import { ERROR, forEachNodeDisplayed } from './helper'

// 所有公共方法需要使用 箭头函数来 bind this，以便外部使用时 this 正确指向
export class LtsAPIService extends BaseService {
  /**
   * 获取所有状态为校验失败的 cell
   * @returns {Array<import('./typeDefs').LtsCellItem>}
   */
  getAllValidateFailedCells = filter => {
    return this.cellService
      .getCellNodeFiltered((d, cell) => (filter ? filter(cell) : true) && d.validateState === 'error')
      .map(i => {
        return {
          rowNode: i.rowNode,
          column: i.column,
        }
      })
  }

  /**
   * 是否有状态为校验失败的 cell
   * @returns {boolean}
   */
  hasValidateFailedCells = () => {
    return this.cellService.hasCellNodeFiltered(d => d.validateState === 'error')
  }

  /**
   * 清除校验状态
   * @param {{rowNodes?: import('./typeDefs').ILtsRowNode[], columns?: import('./typeDefs').LtsColumn[]}} [params]
   */
  clearValidateState = params => {
    return this.validateService.clearValidateState(params)
  }

  /**
   * 当前是否有单元格正在校验
   */
  isValidating = () => {
    return this.validateService.isValidating()
  }

  /**
   * 返回一个 Promise，当目前所有的校验任务都完成时 resolved；若当前没有校验任务，则直接返回一个 resolved Promise
   * 主要应对 asyncValidator 的场景
   * @returns {Promise<void>}
   */
  whenValidateDone = () => {
    return this.validateService.whenValidateDone()
  }

  /**
   * 触发校验
   * @param {import('./typeDefs').LtsValidateApiParams} [params]
   * @returns {Promise<import('./typeDefs').LtsValidateApiResult>}
   */
  validate = params => {
    const {
      allRow,
      cells,
      selectedRow,
      displayedRow,
      rowNodes,
      columns,
      onlyEditable = true,
      autoLocate = true,
      autoLocateColPosition,
      autoLocateRowPosition,
    } = params ?? {}
    let iterator = () => {}
    const api = this.compInstance.params?.api
    if (allRow) {
      iterator = cb =>
        api.forEachNode(node => {
          cb(node, columns)
        })
    } else if (cells) {
      iterator = cb =>
        cells.forEach(cell => {
          cb(cell.rowNode, [cell.column])
        })
    } else if (rowNodes) {
      iterator = cb =>
        rowNodes.forEach(node => {
          cb(node, columns)
        })
    } else if (selectedRow) {
      const selectedRows = api.getSelectedNodes()
      iterator = cb =>
        selectedRows.forEach(node => {
          cb(node, columns)
        })
    } else if (displayedRow) {
      iterator = cb => {
        forEachNodeDisplayed(api, node => {
          cb(node, columns)
        })
      }
    } else {
      ERROR('validate: invalid params')
      return Promise.reject(new Error('validate: invalid params'))
    }
    let validateCellCount = 0
    const promises = []
    const validateCellsMap = {}
    iterator((rowNode, columns) => {
      const finalColumns = columns ?? this.compInstance.params.columnApi.getColumns()
      const columnsWithRules = finalColumns.filter(c => c.getColDef().ltsExtends?.rules)
      columnsWithRules.forEach(column => {
        if (onlyEditable && !column.isCellEditable(rowNode)) {
          return
        }
        validateCellsMap[`${rowNode.id}-${column.getColId()}`] = true
        const value = rowNode.getValueFromValueService(column)
        promises.push(
          this.validateService
            .validateCell({
              node: rowNode,
              column,
              data: rowNode.data,
              value,
              newValue: value,
              context: this.context,
              api: this.compInstance.proxedApi,
              trigger: 'api',
            })
            .then(() => {
              validateCellCount++
            }),
        )
      })
    })
    this.validateService.startValidating()
    return Promise.all(promises)
      .then(_ => {
        const validateFailedCells = this.getAllValidateFailedCells(cell => {
          return validateCellsMap[`${cell.rowNode.id}-${cell.column.getColId()}`]
        })
        const result = {
          success: true,
        }
        if (validateFailedCells.length > 0) {
          result.success = false
          result.failedCells = validateFailedCells
        }
        return result
      })
      .finally(() => {
        this.validateService.stopValidating()
        if (autoLocate) {
          const validateFailedCells = this.getAllValidateFailedCells()
          const firstCell = validateFailedCells[0]
          if (firstCell) {
            this.locateService.ensureCellVisible({
              rowId: firstCell.rowNode.id,
              colId: firstCell.column.getColId(),
              rowPosition: autoLocateRowPosition,
              colPosition: autoLocateColPosition,
            })
          }
        }
      })
  }

  /**
   * @param {import('./typeDefs').LocateParams} params
   */
  locate = params => {
    return this.locateService.locate(params)
  }

  /**
   * ag-grid 没有提供获取所有行数据的方法，这里提供一个
   * ! 注意这里的实现需要遍历所有行，当数据量非常大的时候可能性能不佳
   * 默认的迭代器是 gridApi.forEachNode，你可以根据需要传入更合适的迭代器，如 gridApi.forEachNodeAfterFilter
   * @param {(callback: (rowNode: import('./typeDefs').ILtsRowNode, index: number) => void) => void} [interator]
   * @returns
   */
  getAllRowDatas = interator => {
    interator = interator ?? this.gridApi.forEachNode.bind(this.gridApi)
    const rowData = []
    interator(node => rowData.push(node.data))
    return rowData
  }

  /**
   * 手动加载从缓存的列设置恢复
   * 组件在加载时会自动调用，因此通常情况不需要手动调用
   * @returns {Promise<void>}
   */
  restoreColumnSettings = () => {
    return this.columnSettingsService.restore()
  }
}

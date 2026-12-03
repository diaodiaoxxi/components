/* eslint-disable no-unused-expressions */
import { BaseService } from './baseService'
import _ from 'lodash'
import { ERROR } from './helper'

export class ColumnSettingsService extends BaseService {
  columnStateList = null
  columnStateListMap = new Map()
  constructor(component) {
    super(component)
    if (this.isCacheEnabled()) {
      this.compInstance.addBeforeGridReadyHook(() => {
        return this.restore()
      })
      this.whenAgGridReady().then(() => {
        if (!this.gridId) {
          console.error('[lts-ag-grid] grid Id is required!')
          return
        }

        this.compInstance.params.api.addEventListener('firstDataRendered', () => {
          this.restore()
        })
        this.compInstance.params.api.addEventListener('columnPinned', this.handleColumnPinned.bind(this))
        this.compInstance.params.api.addEventListener('columnMoved', this.handleColumnMoved.bind(this))
        this.compInstance.params.api.addEventListener('columnVisible', this.handleColumnVisible.bind(this))
        this.compInstance.params.api.addEventListener('columnResized', this.handleColumnResized.bind(this))
      })
    }
  }

  /**
   * @param {import('@ag-grid-community/core').ColumnPinnedEvent} event
   */
  handleColumnPinned(event) {
    this._persistDebounce()
  }

  /**
   * @param {import('@ag-grid-community/core').ColumnMovedEvent} event
   */
  handleColumnMoved(event) {
    if (event.finished) {
      this._persistDebounce()
    }
  }

  /**
   * @param {import('@ag-grid-community/core').ColumnVisibleEvent} event
   */
  handleColumnVisible(event) {
    if (event.source === 'toolPanelUi') {
      this._persistDebounce()
    }
  }

  handleColumnResized(event) {
    if (event.finished) {
      this._persistDebounce()
    }
  }

  /**
   * @public
   * 获取缓存的列状态，并 apply
   */
  restore() {
    return this._load().then(() => {
      this._apply()
    })
  }

  isCacheEnabled() {
    return this.ltsExtendsOptions?.enableColumnSettingCache
  }

  _genColumnStateKey(userId) {
    return `__lts_ag_col_states_${this.userGridID ?? ''}_${userId}`
  }

  _getUserId() {
    const globalConfig = this.getGlobalConfig()
    const { getUserId } = globalConfig
    return Promise.resolve(getUserId())
  }

  async _persist() {
    const globalConfig = this.getGlobalConfig()
    const { storage } = globalConfig
    const userId = await this._getUserId()
    const { columnApi } = this.compInstance.params
    const columnStateList = columnApi.getColumnState().map(i => {
      return _.pick(i, ['colId', 'pinned', 'width', 'flex'])
    })
    return storage.setItem(this._genColumnStateKey(userId), columnStateList)
  }

  _persistDebounce = _.debounce(this._persist.bind(this), 250, {
    leading: false,
    trailing: true,
  })

  async _load() {
    try {
      const globalConfig = this.getGlobalConfig()
      const { storage } = globalConfig
      const userId = await this._getUserId()
      const columnStateListMap = new Map()
      this.columnStateList = (await storage.getItem(this._genColumnStateKey(userId)))?.map(i => {
        const item = _.pick(i, ['colId', 'pinned', 'width', 'flex'])
        columnStateListMap.set(item?.colId, item)
        return item
      })
      this.columnStateListMap = columnStateListMap
    } catch (error) {
      ERROR('load persited columns state error', error)
    }
  }
  _apply() {
    if (this.columnStateList) {
      const { columnApi } = this.compInstance.params
      // 外面配置的全量列
      const currentColumnStateList = columnApi.getAllColumns()
      const { columnStateListMap, columnStateList } = this
      // 若两列不一致，则不使用缓存数据
      // 找到用户配置列中存在indexDB中未缓存的列（即新增列、更新列）
      if (
        columnStateList.length !== currentColumnStateList.length ||
        currentColumnStateList.some(item => {
          return !columnStateListMap.has(item?.colId)
        })
      ) {
        this._persistDebounce()
        return
      }

      columnApi.applyColumnState({
        state: this.columnStateList,
        applyOrder: true,
      })
    }
  }
}

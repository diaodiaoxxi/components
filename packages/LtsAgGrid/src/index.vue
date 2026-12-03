<template>
  <div ref="agGridWrapperDom" class="lts-ag-grid-wrapper">
    <ag-grid-vue
      ref="agGrid"
      :style="style"
      v-show="visible"
      v-bind="{
        ...this.$props,
      }"
      class="lts-ag-grid ag-theme-alpine"
      :localeText="proxedLocaleText"
      :getRowClass="proxyedGetRowClass"
      :suppressColumnVirtualisation="false"
      :modules="modules"
      :context="ltsContext"
      :columnDefs="proxyedColumnDefs"
      :components="proxedComponents"
      :suppressExcelExport="true"
      :suppressCsvExport="true"
      :suppressPaginationPanel="true"
      :paginationPageSize="paginationParams.defaultPageSize"
      :cacheBlockSize="proxedCacheBlockSize"
      :rowModelType="proxedRowModelType"
      :serverSideDatasource="proxedServerSideDatasource"
      :processDataFromClipboard="proxedProcessDataFromClipboard"
      :pagination="proxedPagination"
      v-on="{ ...listeners }"
    >
    </ag-grid-vue>
    <!-- 自定义分页器：h_ui Page 组件（替代 pms 中的 geely-design-vue a-pagination） -->
    <Page
      v-if="customPaginationEnabled"
      ref="pagination"
      class="lts-ag-grid-pagination"
      v-bind="proxedPaginationParams"
      :page-size="pageSize"
      :current="current"
      :total="total"
      @on-change="onPaginationChange"
      @on-page-size-change="onPaginationSizeChange"
    />
  </div>
</template>
<script>
import '@ag-grid-community/styles/ag-grid.css'
import '@ag-grid-community/styles/ag-theme-alpine.css'
import { AgGridVue } from '@ag-grid-community/vue'
import { ClientSideRowModelModule } from '@ag-grid-community/client-side-row-model'
import { ColumnsToolPanelModule } from '@ag-grid-enterprise/column-tool-panel'
import { FiltersToolPanelModule } from '@ag-grid-enterprise/filter-tool-panel'
import { MasterDetailModule } from '@ag-grid-enterprise/master-detail'
import { MenuModule } from '@ag-grid-enterprise/menu'
import { MultiFilterModule } from '@ag-grid-enterprise/multi-filter'
import { RangeSelectionModule } from '@ag-grid-enterprise/range-selection'
import { RichSelectModule } from '@ag-grid-enterprise/rich-select'
import { RowGroupingModule } from '@ag-grid-enterprise/row-grouping'
import { SetFilterModule } from '@ag-grid-enterprise/set-filter'
import { SideBarModule } from '@ag-grid-enterprise/side-bar'
import { StatusBarModule } from '@ag-grid-enterprise/status-bar'
import { ClipboardModule } from '@ag-grid-enterprise/clipboard'
import { ServerSideRowModelModule } from '@ag-grid-enterprise/server-side-row-model'
import LtsCellRenderer from './LtsCellRenderer.vue'
import LtsCellEditor from './LtsCellEditor.vue'
import { LtsAgContext } from './context'
import { getAgGridProps } from './gridOptions'
import { CellService } from './cellService'
import { ValidateService } from './validateService'
import { LocateService } from './locateService'
import { ColumnSettingsService } from './columnSettings'
import { PaginationService } from './paginationService'
import { SemiServerSideService } from './semiServerSideService'
import { LtsAPIService } from './ltsAPI'
import zhCN from './locale/zh-CN'
import _ from 'lodash'
import {
  agCellRendererMap,
  agCellEditorMap,
  LTS_EXTENDS_FIELD,
  getAgCellRendererByDataType,
  CLS_CELL_CHECKBOX_DISABLED,
  CLS_CELL_CHECKBOX_HIDDEN,
  PROXY_CELL_EDITOR_NAME,
  PROXY_CELL_RENDERER_NAME,
  CLS_CELL_VALUE_EDITABLE,
  CLS_CELL_CHECKBOX,
  DEFAUTL_PAGENATION_PARAMS,
  ERROR,
} from './helper'
import { LtsHeaderComp } from './header'
import setLicense from './license'
import { config, getConfig } from './config'
import 'floating-vue/dist/style.css'
import './style.less'

// 可插拔的公共单元格组件注册表（替代 pms 内网的 LtsAGComponents）
import { getLtsAgComponents } from './componentsRegistry'

setLicense()

export default {
  /**
   * 全局配置组件
   * @param {import('./typeDefs').LtsAgGridGlobalOptions} options
   */
  config(options) {
    config(options)
  },

  inheritAttrs: false,
  name: 'LtsAgGrid',
  props: {
    ...getAgGridProps(),
    /**
     * 用于索引表格持久化的状态
     */
    gridId: {
      type: String,
    },
    rowBuffer: {
      type: Number,
      default: 75,
    },
    ltsExtends: {
      type: Object,
    },
    locale: {
      type: String,
      default: 'zh-CN',
      validator: function (value) {
        return ['zh-CN', 'en-US'].includes(value)
      },
    },
    height: {
      validator: function (value) {
        return typeof value === 'number' || typeof value === 'string'
      },
    },
  },
  provide() {
    const self = this
    return {
      getAgGridWrapperDom() {
        return self.$refs.agGridWrapperDom
      },
    }
  },
  watch: {
    $props: {
      immediate: true,
      handler() {
        this.validateProps()
      },
    },
    'ltsExtends.paginationParams': {
      immediate: true,
      handler(params) {
        if (params && this.paginationService) {
          this.setPaginationParams(this.paginationService.getPaginationParams())
        }
      },
    },
  },
  computed: {
    isSemiServerSide() {
      return this.$props.rowModelType === 'semi-serverSide'
    },
    proxedProcessDataFromClipboard() {
      return this.$props.processDataFromClipboard ?? this._processDataFromClipboard
    },
    proxedPagination() {
      // semi-serverSide 模式，接管分页，不开启 ag-grid 的分页
      return this.isSemiServerSide ? false : this.$props.pagination
    },
    proxedRowModelType() {
      if (this.isSemiServerSide) {
        return 'clientSide'
      } else {
        return this.$props.rowModelType
      }
    },
    proxedServerSideDatasource() {
      if (this.isSemiServerSide) {
        return undefined
      } else {
        return this.$props.serverSideDatasource
      }
    },
    proxedCacheBlockSize() {
      return this.$props.pagination && this.$props.rowModelType === 'serverSide'
        ? this.agCacheBlockSize
        : this.$props.cacheBlockSize
    },
    proxedComponents() {
      return {
        agColumnHeader: LtsHeaderComp,
        ...this.$props.components,
      }
    },
    proxyedColumnDefs() {
      const result = this.$props.columnDefs?.map(colDef => this._proxyColDef(colDef)) ?? []
      return result
    },
    style: function () {
      return {
        height: typeof this.height === 'number' ? `${this.height}px` : this.height,
      }
    },
    getRowClassFunc: function () {
      const func = this.locateService.getRowClassFunc.bind(this.locateService)
      const forceHideDiabledCheckboxForRow = this.$props.ltsExtends?.forceHideDiabledCheckboxForRow
      return params => {
        const proxyResult = func(params)
        const resultArr = _.isArray(proxyResult) ? proxyResult : [proxyResult]
        if (_.isFunction(forceHideDiabledCheckboxForRow) && forceHideDiabledCheckboxForRow(params)) {
          resultArr.push('lts-ag-row-checkbox-force-hide')
        }
        return resultArr
      }
    },
    proxyedGetRowClass: function (fn) {
      const func = this.getRowClassFunc.bind(this)
      if (!_.isFunction(fn)) {
        return func
      } else {
        return (...args) => {
          const proxyResult = func(...args)
          let result = _.isArray(proxyResult) ? proxyResult : [proxyResult]
          try {
            const userResult = fn(...args)
            result = (_.isArray(userResult) ? userResult : [userResult]).concat(result)
          } catch (err) {}
          return result
        }
      }
    },
    proxyedGetCellClass: function (fn) {
      const func = this.cellService.getCellClassFunc.bind(this.cellService)
      if (!_.isFunction(fn)) {
        return func
      } else {
        return (...args) => {
          const proxyResult = func(...args)
          let result = _.isArray(proxyResult) ? proxyResult : [proxyResult]
          try {
            const userResult = fn(...args)
            result = (_.isArray(userResult) ? userResult : [userResult]).concat(result)
          } catch (err) {}
          return result
        }
      }
    },
    proxedLocaleText: function () {
      return this._getLocaleText()
    },
    // 将内部分页参数协议（antd 风格字段名）转换为 h_ui Page 组件的 props
    proxedPaginationParams: function () {
      const params = this.$data.paginationParams ?? {}
      const pageSizeOptions = params.pageSizeOptions ?? []
      return {
        size: params.size,
        showElevator: params.showQuickJumper !== false,
        showSizer: params.showSizeChanger !== false,
        showTotal: params.showTotal !== false,
        pageSizeOpts: pageSizeOptions.map(Number),
      }
    },
  },
  data() {
    return {
      /**
       * @type {import("@ag-grid-community/core").GridReadyEvent}
       */
      params: null,
      /**
       * @type {Record<string, string>}
       */
      listeners: {},
      beforeGridReadyHooks: [],
      modules: Object.freeze([
        ClientSideRowModelModule,
        ColumnsToolPanelModule,
        FiltersToolPanelModule,
        MasterDetailModule,
        MenuModule,
        MultiFilterModule,
        RangeSelectionModule,
        RichSelectModule,
        RowGroupingModule,
        SetFilterModule,
        SideBarModule,
        StatusBarModule,
        ClipboardModule,
        ServerSideRowModelModule,
      ]),
      /**
       * @type {LtsAPIService}
       */
      ltsApi: null,
      ltsContext: null,
      /**
       * @type {import('./gridOptions').AgGridOptions}
       */

      agGridVueProps: {},
      /**
       * @type {CellService}
       */
      cellService: null,
      /**
       * @type {ValidateService}
       */
      validateService: null,
      /**
       * 组件是否可见
       * 初识时组件不可见，给模块一些时间做可见之前的必要工作
       */
      visible: false,
      paginationParams: null,
      customPaginationEnabled: false,
      pageSize: 0,
      current: 1,
      total: 0,
      agCacheBlockSize: DEFAUTL_PAGENATION_PARAMS.defaultPageSize,
      semiServerSideRowData: [],
      proxedApi: null,
    }
  },
  components: {
    AgGridVue,
    LtsCellRenderer,
    LtsCellEditor,
  },
  beforeCreate() {
    // 动态合并使用方通过 LtsAgGrid.use() 注册的公共单元格渲染器/编辑器
    // （在 beforeCreate 时机读取注册表，保证注册晚于模块加载时也能生效）
    const extraComponents = getLtsAgComponents()
    if (Object.keys(extraComponents).length) {
      this.$options.components = { ...this.$options.components, ...extraComponents }
    }
  },
  created() {
    this.ltsContext = new LtsAgContext(this)
    this.cellService = new CellService(this)
    this.validateService = new ValidateService(this)
    this.ltsApi = new LtsAPIService(this)
    this.locateService = new LocateService(this)
    this.columnSettingsService = new ColumnSettingsService(this)
    this.paginationService = new PaginationService(this)
    this.semiServerSideService = new SemiServerSideService(this)
    this.semiServerSideService.proxyDatasource(this.$props.serverSideDatasource)
    this.$data.customPaginationEnabled = this.paginationService.paginationEnabled()
    this.setPaginationParams(this.paginationService.getPaginationParams(), true)
    this.ltsContext.setUserContext(this.$props.context)
    this._proxyListeners()
  },
  beforeDestroy() {
    this.ltsContext.destroy()
    this.cellService.destroy()
    this.validateService.destroy()
    this.ltsApi.destroy()
    this.locateService.destroy()
    this.columnSettingsService.destroy()
    this.paginationService.destroy()
  },
  methods: {
    _processDataFromClipboard(params) {
      const { ltsExtends } = this.$props
      const { onlyPasteOneCell } = ltsExtends ?? {}
      const { data } = params
      const mergeData = () => {
        const clipboardDelimiter = this.$props.clipboardDelimiter ?? '\t'
        const result = data.map(row => row.join(clipboardDelimiter)).join('\n')
        return [[result]]
      }
      return onlyPasteOneCell ? mergeData() : data
    },
    getCustomPaginationPageSize() {
      return this.$data.pageSize
    },
    // h_ui Page 页码变化（1 基）；不传 pageSize，避免与 on-page-size-change 重复设置
    onPaginationChange(page) {
      this.paginationService.onCustomPaginationChange(page)
    },
    // h_ui Page 每页条数变化，重置到第一页
    onPaginationSizeChange(size) {
      this.paginationService.onCustomPaginationChange(1, size)
    },
    setCustomPaginationPageSize(pageSize) {
      this.$data.pageSize = pageSize
    },
    getCustomPaginationCurrentPage() {
      return this.$data.current - 1
    },
    gotoCustomPaginationPage(page) {
      this.$data.current = page + 1
    },
    setCustomPaginationTotal(total) {
      this.$data.total = total
    },
    getCustomPaginationTotal() {
      return this.$data.total
    },
    validateProps() {
      const { gridId, ltsExtends } = this.$props
      const { enableColumnSettingCache } = ltsExtends ?? {}
      if (enableColumnSettingCache && !gridId) {
        ERROR('gridId is required')
      }
    },
    getLocale() {
      return this.$props.ltsExtends?.locale ?? getConfig().locale
    },
    getPaginationInstance() {
      return this.$refs.pagination
    },
    getAgGridInstance() {
      return this.$refs.agGrid
    },
    setSemiServerSideRowData(data) {
      this.$data.semiServerSideRowData = Object.freeze(data)
    },
    setPaginationParams(params, init) {
      this.$data.paginationParams = { ...DEFAUTL_PAGENATION_PARAMS, ...params }
      if (init) {
        this.pageSize =
          this.$data.paginationParams.defaultPageSize ?? Number(this.$data.paginationParams.pageSizeOptions[0])
        this.current =
          typeof this.$data.paginationParams.defaultCurrent === 'number'
            ? this.$data.paginationParams.defaultCurrent + 1
            : 1
      }
      if (this.isSemiServerSide) {
        this.semiServerSideService.callDatasource()
      }
    },
    /**
     * @param {{current?: number; pageSize?: number; total?: number}} params
     */
    setCustomPaginationState(params) {
      const { current, pageSize, total } = params
      if (typeof current === 'number') {
        this.$data.current = current
      }
      if (typeof pageSize === 'number') {
        this.$data.pageSize = pageSize
      }
      if (typeof total === 'number') {
        this.$data.total = total
      }
    },
    setAgCacheBlockSize(size) {
      this.$data.agCacheBlockSize = size
    },
    _getLocaleText() {
      return this.getLocale() === 'zh-CN' ? zhCN : undefined
    },
    _proxyListeners() {
      const listeners = { ...this.$listeners }
      Object.keys(listeners).forEach(key => {
        const kebabCaseKey = _.kebabCase(key).toLowerCase()
        if (['grid-ready'].includes(kebabCaseKey)) {
          delete listeners[key]
        }
        const originListener = listeners[key]
        listeners[key] = (event, ...args) => {
          // 对于 pagination-changed，如果是 semi-serverSide 模式，且不是由 semiServerSideService 触发的，则不触发
          // 因为在该模式下，ag-grid 原生的分页事件参数不正确
          if (kebabCaseKey === 'pagination-changed') {
            if (this.isSemiServerSide && !event.__override) {
              return
            }
          }
          event = _.omit({ ...event }, '__override')
          if (event?.api) {
            const proxedEvent = this._proxedEvent(event)
            return originListener(proxedEvent, ...args)
          }
          return originListener(event, ...args)
        }
      })

      this.listeners = {
        ...listeners,
        'grid-ready': this.onAgGridReady.bind(this),
      }
    },
    _proxyColDefCheckbox(newColDef) {
      const checkboxStyles = newColDef.ltsExtends?.checkboxStyles
      const checkboxStylesSpecified = checkboxStyles?.nonSelectable || _.isFunction(checkboxStyles)
      if (checkboxStylesSpecified) {
        // 当指定了 checkboxStyles 时，代理 cellClass，来控制 checkbox 的样式
        // 此时 showDisabledCheckboxes 已经无意义，统一设置为 true 来获得一致性的行为
        newColDef.showDisabledCheckboxes = true
      }
      return params => {
        const { node, column, colDef } = params
        let checkboxSelectionEnabled = false
        if (!_.isFunction(colDef.checkboxSelection)) {
          checkboxSelectionEnabled = colDef.checkboxSelection
        } else {
          checkboxSelectionEnabled = colDef.checkboxSelection(column.createColumnFunctionCallbackParams(node))
        }
        checkboxSelectionEnabled = Boolean(checkboxSelectionEnabled)
        if (checkboxSelectionEnabled) {
          // checkboxSelectionEnabled 为 true 时，展示 checkbox，目前暂无相关样式处理
          return CLS_CELL_CHECKBOX
        }
        if (checkboxStylesSpecified) {
          const finalCheckboxStyles = _.isFunction(checkboxStyles) ? checkboxStyles(params) : checkboxStyles
          const nonSelectableStyle = finalCheckboxStyles.nonSelectable
          // checkboxSelectionEnabled 为 false 时，根据配置决定隐藏还是禁用 checkbox
          if (nonSelectableStyle === 'hidden') {
            return CLS_CELL_CHECKBOX_HIDDEN
          } else if (nonSelectableStyle === 'disabled') {
            return CLS_CELL_CHECKBOX_DISABLED
          }
        }
      }
    },
    _proxyColDefCellRenderer(newColDef) {
      // 代理 cellRenderer

      const userCellRenderer = newColDef.cellRenderer
      newColDef.originalCellRenderer = userCellRenderer
      if (userCellRenderer !== PROXY_CELL_RENDERER_NAME) {
        const userCellRendererParams = newColDef.cellRendererParams
        newColDef.cellRenderer = PROXY_CELL_RENDERER_NAME
        newColDef.cellRendererParams = {
          ...userCellRendererParams,
        }
        if (_.isString(userCellRenderer) && agCellRendererMap[userCellRenderer]) {
          newColDef.cellRendererParams[LTS_EXTENDS_FIELD] = {
            agCellRenderer: agCellRendererMap[userCellRenderer],
          }
        } else {
          newColDef.cellRendererParams[LTS_EXTENDS_FIELD] = {
            userCellRenderer,
          }
        }
      }
    },
    _proxyColDefCellEditor(newColDef) {
      // 代理 cellEditor
      const userCellEditor = newColDef.cellEditor
      newColDef.originalCellEditor = userCellEditor
      if (userCellEditor !== PROXY_CELL_EDITOR_NAME) {
        const userCellEditorParams = newColDef.cellEditorParams
        newColDef.cellEditor = PROXY_CELL_EDITOR_NAME
        newColDef.cellEditorParams = {
          ...userCellEditorParams,
        }
        if (_.isString(userCellEditor) && agCellEditorMap[userCellEditor]) {
          newColDef.cellEditorParams[LTS_EXTENDS_FIELD] = {
            agCellEditor: agCellEditorMap[userCellEditor],
          }
        } else if (!userCellEditor) {
          newColDef.cellEditorParams[LTS_EXTENDS_FIELD] = {
            agCellEditor: getAgCellRendererByDataType(newColDef.cellDataType),
          }
        } else {
          newColDef.cellEditorParams[LTS_EXTENDS_FIELD] = {
            userCellEditor,
          }
        }
      }
    },
    // 暂时没用到
    _proxyColDefFilter(newColDef) {
      const proxyFilterParams = options => {
        const { filter } = options ?? {}
        const filterParams = options?.filterParams ?? {}
        if (filterParams.__PROXYED__) {
          return
        }
        // multi filter
        if (filter === 'agMultiColumnFilter' && _.isArray(filterParams.filters)) {
          const setFilter = filterParams.filters.find(filter => filter?.filter === 'agSetColumnFilter')
          if (setFilter) {
            proxyFilterParams(setFilter)
          }
        } else if (filter === 'agSetColumnFilter') {
          filterParams.valueFormatter =
            filterParams.valueFormatter ??
            (params => {
              // 在 set filter 中展示时，把换行符替换为空格
              const { value } = params
              return value?.replace?.(/\n/g, ' ')
            })
          options.filterParams = filterParams
          filterParams.__PROXYED__ = true
        }
      }
      proxyFilterParams(newColDef)
    },
    _proxyColDefCellClass(newColDef, ...extraClassCbs) {
      // 代理 cellClass
      const userCellClass = newColDef.cellClass
      if (_.isFunction(userCellClass) && userCellClass.__PROXYED__) {
        return
      }
      const proxedCellClass = params => {
        const resolveCellClass = cellClass => {
          if (!cellClass) return []
          let result = []
          if (_.isFunction(cellClass)) {
            result = cellClass(params)
          } else {
            result = cellClass
          }
          if (_.isString(result)) {
            return [result]
          } else if (_.isArray(result)) {
            return result
          }
          return result
        }
        const defaultColDef = this.$props.defaultColDef
        const result = ['lts-scrollbar']
        if (defaultColDef?.cellClass) {
          result.push(...resolveCellClass(defaultColDef.cellClass))
        }

        result.push(...resolveCellClass(userCellClass))
        if (params.column.isCellEditable(params.node)) {
          result.push(CLS_CELL_VALUE_EDITABLE)
        }
        extraClassCbs.forEach(cb => {
          if (!_.isFunction(cb)) {
            return
          }
          const extraClasses = cb(params)
          if (_.isString(extraClasses)) {
            result.push(extraClasses)
          } else if (_.isArray(extraClasses)) {
            result.push(...extraClasses)
          }
        })
        return result
      }
      proxedCellClass.__PROXYED__ = true
      newColDef.cellClass = proxedCellClass
    },
    _proxyColDef(colDef) {
      const newColDef = {
        ...colDef,
      }
      const children = newColDef.children
      if (_.isArray(children)) {
        newColDef.children = children.map(child => this._proxyColDef(child))
      }
      this._proxyColDefCellRenderer(newColDef)
      this._proxyColDefCellEditor(newColDef)
      const cellClassForCheckbox = this._proxyColDefCheckbox(newColDef)
      this._proxyColDefCellClass(newColDef, cellClassForCheckbox)
      // proxy editable
      // if (!newColDef.__PROXYED_EDITABLE__) {
      //   newColDef.editable = this.composeEditable(this.$props.ltsExtends?.editable ?? true, newColDef.editable)
      //   newColDef.__PROXYED_EDITABLE__ = true
      // }
      return newColDef
    },
    /**
     *
     * @param {import('@ag-grid-community/core').GridApi} api
     * @returns {import('@ag-grid-community/core').GridApi}
     */
    _proxyAPI(api) {
      const originSetColumnDefs = api.setColumnDefs.bind(api)
      return {
        setColumnDefs: {
          value: (colDefs, source) => {
            const newColDefs = colDefs.map(colDef => this._proxyColDef(colDef))
            return originSetColumnDefs(newColDefs, source)
          },
          writable: true,
          enumerable: true,
          configurable: true,
        },
        ...this.semiServerSideService.proxyAPI(api),
      }
    },
    composeEditable(...args) {
      return params => args.every(item => (_.isFunction(item) ? item(params) : item))
    },
    runBeforeGridReadyHooks() {
      const hooks = this.$data.beforeGridReadyHooks
      return Promise.all(hooks.map(hook => hook(this.params)))
    },
    /**
     * 添加一个在 gridReady 之前执行的钩子
     */
    addBeforeGridReadyHook(hook) {
      this.$data.beforeGridReadyHooks.push(hook)
    },
    proxeEventApi(event) {
      if (this.proxedApi) return this.proxedApi
      if (event.api && event.api[LTS_EXTENDS_FIELD]) {
        return event.api
      }
      const extendAPIs = this._proxyAPI(event.api)
      const proxedApi = Object.create(event.api, extendAPIs)
      proxedApi.__v_skip = true
      proxedApi[LTS_EXTENDS_FIELD] = this.ltsApi
      this.proxedApi = proxedApi
      return proxedApi
    },
    _proxedEvent(event) {
      const proxedApi = this.proxeEventApi(event)
      return {
        ...event,
        api: proxedApi,
      }
    },
    /**
     * @param {import('@ag-grid-community/core').GridReadyEvent} params
     */
    onAgGridReady(params) {
      this.$emit('raw-grid-ready', params)
      this.params = params
      this.proxeEventApi(params)
      this.runBeforeGridReadyHooks().then(() => {
        // 在 gridReady 之后展示组件
        // 下一个 tick 再显示，主要是避免刚渲染完表格，就因为持久化列状态的恢复导致列的重排
        setTimeout(() => {
          this.visible = true
        }, 0)
        this.$emit('grid-ready', {
          ...params,
          api: this.proxedApi,
        })
      })
    },
  },
}
</script>

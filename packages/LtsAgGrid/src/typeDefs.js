/**
 * @typedef {import("@ag-grid-community/core").GridOptions} AgGridOptions
 */

/**
 * @typedef {import("@ag-grid-community/core").GridApi} AgGridApi
 */

/**
 * @typedef {import("@ag-grid-community/core").ColumnApi} AgGridColumnApi
 */

/**
 * @typedef {'cellValueChanged' | 'editorChanged' | 'rowDataUpdated' | 'api'} LtsRuleItemTriggerInternal
 *  - cellValueChanged: 对应 ag-grid 的 cellValueChanged 事件触发。包括复制粘贴、fill handle 导致的单元格值改变
 *  - editorChanged: 处于编辑态时 editor 的值发生改变
 *  - rowDataUpdated: 对应 ag-grid 的 rowDataUpdated 事件触发。此时会重新校验目前处于校验失败状态的单元格
 */

/**
 * @typedef LtsValidateParams
 * @type {object}
 * @property {import("@ag-grid-community/core").IRowNode} node 行节点对象
 * @property {import("@ag-grid-community/core").Column} column 列对象
 * @property {any} data 行数据
 * @property {any} value 单元格值
 * @property {any} oldValue 单元格旧值
 * @property {any} newValue 单元格新值
 * @property {import('./context').LtsAgContext} context 上下文对象
 * @property {LtsGridAPI} api
 * @property {LtsRuleItemTriggerInternal} trigger 数据验证的来源
 */

/**
 * 校验函数
 * @typedef LtsValidateFunction
 * @type {(params: LtsValidateParams)=>boolean}
 */

/**
 * 外部可指定的 trigger
 * rowDataUpdated 仅内部使用
 * @typedef {Pick<LtsRuleItemTriggerInternal, 'cellValueChanged' | 'editorChanged'>} LtsRuleItemTrigger
 */

/**
 * 将 async-validator 的 validator 扩展了，其函数的最后一个参数为 LtsValidateParams
 * TODO: 补充这里的类型声明
 * trigger 若未指定，则默认值为 [...LtsRuleItemTrigger]
 * @typedef LtsRuleItem
 * @type {import('async-validator').RuleItem & {trigger?: LtsRuleItemTrigger| LtsRuleItemTrigger[]}}}
 */

/**
 * 对 ColDef.checkboxSelection 的扩展。这里定义为一个 Object，方便后续扩展更多样式
 * @typedef CheckboxStyles
 * @type {object}
 * @property {'hidden' | 'disabled'} [nonSelectable] 指定 ColDef.checkboxSelection 返回 false 时的样式，hidden 为隐藏，disabled 为禁用。优先级高于 ColDef.showDisabledCheckboxes
 */
/**
 * @typedef CheckboxStylesCb
 * @type {(params: import('@ag-grid-community/core').CheckboxSelectionCallbackParams) => CheckboxStyles}
 */

/**
 * LtsAgGrid 的 ColumnDef 扩展
 * @typedef LtsColumnDefMixin
 * @type {object}
 * @property {LtsRuleItem[] | (params: LtsValidateParams) => LtsRuleItem[]} [rules] 校验规则
 * @property {boolean} [showHeaderRequiredIcon] 是否显示表头的必选icon @default false
 * @property {CheckboxStyles | CheckboxStylesCb} [checkboxStyles] checkbox 样式
 * @property {import('vue').Component} [headerPreTextComponent] 自定义header标题文本前的 slot
 * @property {import('vue').Component} [headerPostTextComponent] 自定义header标题文本后的 slot
 */

/**
 * LtsAgGrid 的 ColumnDef
 * @typedef LtsColumnDef
 * @type {import('@ag-grid-community/core').ColDef & {ltsExtends: LtsColumnDefMixin}}
 */

/**
 * showTooltipType 的Callback类型
 * @typedef LtsShowTooltipTypeCb
 * @type {(params: import('@ag-grid-community/core').ICellRendererParams) => 'always' | 'overflow' | undefined}
 */

/**
 * @typedef LtsPaginationGuardParams
 * @type {object}
 * @property {number} [from] 当前页的页码
 * @property {number} to 要跳转的页码
 * @property {boolean} isLast 要跳转的页码是否为最后一页
 * @property {boolean} isFirst 要跳转的页码是否为第一页
 */

/**
 * @typedef LtsPaginationGuard
 * @type {(params: LtsPaginationGuardParams) => boolean | undefined | Promise<boolean | undefined>}
 *  - 返回 false 时，不会跳转
 *  - 无返回，或返回 undefined，或返回 true 时，正常跳转
 *  - 返回 promise 时，会等待 promise resolve 后再做上述判断
 */

/**
 * @typedef LtsPaginationParams
 * @type {object}
 * @property {number} [defaultCurrent] 默认的当前页数 default: 0    !注意，ag-grid 页码是从 0 开始计数的
 * @property {number} [defaultPageSize] 默认的每页条数 default: 20
 * @property {boolean} [disabled] 禁用分页
 * @property {boolean} [hideOnSinglePage] 只有一页时是否隐藏分页器	default: false
 * @property {string[]} [pageSizeOptions] 指定每页可以显示多少条	default: ['20', '50', '100']
 * @property {boolean} [showLessItems]
 * @property {boolean} [showQuickJumper]
 * @property {boolean} [showSizeChanger]
 * @property {Function(total, range)} [showTotal]
 * @property {boolean} [simple]
 * @property {string} [size]
 * @property {LtsPaginationGuard} [beforeEach]
 */

/**
 * LtsAgGrid 扩展的 options
 * @typedef LtsExtendsOptions
 * @type {object}
 * - 当列定义的 showDisabledCheckboxes=true 时，如果行不可被选中，ag-grid 会展示一个 disabled checkbox；通过该选项来指定行是否强制隐藏该 checkbox
 * @property {(params: import('@ag-grid-community/core').RowClassParams) => boolean} [forceHideDiabledCheckboxForRow]
 * @property {'always' | 'overflow' | LtsShowTooltipTypeCb} [showTooltipType] 控制单元格内容的展示。
 * @property {'zh-CN'|'en-US'} [locale] 控制单元格内容的展示。
 * @property {boolean} [suppressColumnSettingCache] @deprecated 已废弃，默认禁用列设置功能的本地缓存，请使用 enableColumnSettingCache 开启。
 * @property {boolean} [enableColumnSettingCache] 是否开启列设置功能的本地缓存，默认为 false。 当开启时，gridID 是必选的
 * @property {LtsPaginationParams} [paginationParams] 分页器的配置参数
 *   - always 总是展示
 *   - overflow 仅 overflow 时展示
 *   - 该配置缺失则不展示
 * @property {(params) => boolean | boolean} [editable] 表格是否可编辑，会与列定义的 editable 属性做 AND 合并 @default true
 * @property {boolean} [onlyPasteOneCell] @default false ag-grid 为了和 excel 兼容，默认在复制粘贴时会解析剪贴板文本，通过判断换行符和制表符，将其划分为 N * M 的二维数组，进而粘贴到 N * M 的单元格范围中。该选项可以禁掉这个行为，将全部内容粘贴到一个单元格中
 *
 */

/**
 * LtsAgGrid 的 Props
 * @typedef ILtsAgGridOptions
 * @type {object}
 * @property {LtsColumnDef[]} columnDefs 列定义
 * @property {AgGridOptions['defaultColDef']} defaultColDef 默认列定义，会与 columnDefs 合并，columnDefs 优先级更高
 * @property {AgGridOptions['getRowId']} getRowId 获取行 id 的函数
 * @property {AgGridOptions['treeData']} treeData 是否为树形数据
 * @property {AgGridOptions['getDataPath']} getDataPath 获取树形数据的路径
 * @property {AgGridOptions['groupDisplayType']} groupDisplayType 分组显示类型，通过设置为 custom 并将自定义列的 cellRenderer 设置为 'agGroupCellRenderer'，来自定义分组列
 * @property {AgGridOptions['readOnlyEdit']} readOnlyEdit 是否开启只读编辑。开启后，编辑操作将不会自动生效，而是触发 cellEditRequest 事件，自行处理编辑逻辑
 * @property {AgGridOptions['enableRangeSelection']} enableRangeSelection 是否开启区域选择
 * @property {AgGridOptions['enableFillHandle']} enableFillHandle 是否开启填充手柄。即可以通过鼠标拖动来批量复制粘贴
 * @property {AgGridOptions['fillHandleDirection']} fillHandleDirection 设置填充手柄允许填充的方向(水平或垂直)
 * @property {AgGridOptions['rowSelection']} rowSelection 行选择模式。multiple 允许多选
 * @property {AgGridOptions['suppressRowClickSelection']} suppressRowClickSelection 是否禁止点击行选择
 * @property {AgGridOptions['animateRows']} animateRows 是否开启行动画
 * @property {AgGridOptions['groupSelectsChildren']} groupSelectsChildren 若为 true，则选中父级时，子级也会被选中
 * @property {AgGridOptions['undoRedoCellEditing']} undoRedoCellEditing 是否开启单元格编辑撤销重做（当 readOnlyEdit=true 时无效）
 * @property {AgGridOptions['undoRedoCellEditingLimit']} undoRedoCellEditingLimit 单元格编辑撤销重做的最大次数
 * @property {AgGridOptions['suppressMenuHide']} suppressMenuHide 是否禁止菜单隐藏，为 true 时，菜单将一直显示
 * @property {AgGridOptions['rowHeight']} rowHeight 行高
 * @property {AgGridOptions['excludeChildrenWhenTreeDataFiltering']} excludeChildrenWhenTreeDataFiltering 是否在树形数据过滤时排除子节点。
 * @property {AgGridOptions['columnTypes']} columnTypes 列类型。可以在此处定义列类型，然后在 columnDefs 中通过 type 引用，目的是减少重复代码
 * @property {AgGridOptions['stopEditingWhenCellsLoseFocus']} stopEditingWhenCellsLoseFocus 开启后，当表格失去焦点时，停止编辑
 * @property {AgGridOptions['rowBuffer']}  rowBuffer 在可视区域外渲染的行数，在虚拟滚动技术中用于提前渲染行，以防止用户滚动时出现空白行
 * @property {AgGridOptions['editType']}  editType 设置为 'fullRow' 时，开启行编辑；否则为单元格编辑
 * @property {AgGridOptions['rowClass']}  rowClass 添加到所有行的 CSS 类
 * @property {AgGridOptions['getRowClass']}  getRowClass rowClass 的回调版本，可以根据行数据动态设置 CSS 类
 * @property {AgGridOptions['rowStyle']}  rowStyle 添加到所有行的 CSS 样式
 * @property {AgGridOptions['getRowStyle']}  getRowStyle rowStyle 的回调版本，可以根据行数据动态设置 CSS 样式
 * @property {LtsExtendsOptions} [ltsExtends]
 */

/**
 * AgGrid 暴露的的 APIs
 * @typedef AgGridAPIsExposed
 * @type {object}
 * @property {AgGridApi['sizeColumnsToFit']} 使当前可见的列适应屏幕。列会根据可用的宽度进行缩放（增长或收缩），以适应屏幕。
 * @property {AgGridApi['addEventListener']} 监听事件。
 * @property {AgGridApi['removeEventListener']} 移除事件监听。
 * @property {AgGridApi['showLoadingOverlay']} 显示加载中遮罩。
 * @property {AgGridApi['hideOverlay']} 隐藏遮罩。
 * @property {AgGridApi['applyTransaction']} 更新行数据。传递一个带有添加、删除和更新列表的事务对象
 * @property {AgGridApi['getSelectedRows']} 返回一个未排序的选定行的列表（提供的原始行数据）。
 * @property {AgGridApi['getSelectedNodes']} 返回一个未排序的选定节点（原始行数据的包装对象）的列表。
 * @property {AgGridApi['refreshCells']} 刷新所有单元格。将使用变更检测来仅刷新显示值与实际值不同步的单元格。如果使用具有 refresh 方法的cellRenderer，则会调用刷新方法。
 * @property {AgGridApi['redrawRows']} 从DOM中移除行，并从头开始重新绘制它们。单元格将从头开始重新创建。不进行任何变更检测。通常应该优先使用 refreshCells。
 * @property {AgGridApi['stopEditing']} 如果单元格正在编辑中，则停止编辑。如果要取消编辑（即不接受更改），请传递true。
 * @property {AgGridApi['selectAll']} 选择所有行，无论是过滤掉的，还是未展开的行
 * @property {AgGridApi['deselectAll']} 取消选择所有行，无论是过滤掉的，还是未展开的行
 * @property {AgGridApi['selectAllFiltered']} 选择所有经过过滤后的行
 * @property {AgGridApi['deselectAllFiltered']} 取消选择所有经过过滤后的行
 * @property {AgGridApi['setNodesSelected']} 将提供的所有行节点的选择状态设置为提供的值。
 * @property {AgGridApi['startEditingCell']} 开始编辑所提供的单元格。如果另一个单元格正在编辑中，则会停止该另一个单元格的编辑。
 * @property {AgGridApi['forEachNode']} 遍历行节点
 */

/**
 * LtsAg-Grid 组件暴露的 api，在 ag-grid 原有 api 的基础上加了 ltsExtends 对象
 * @typedef LtsGridAPI
 * @type {AgGridAPIsExposed & { ltsExtends: import('./ltsAPI').LtsAPIService}}
 */

/**
 * @typedef LtsGridReadyEvent
 * @type {import('@ag-grid-community/core').GridReadyEvent & {api: LtsGridAPI} }
 */

/**
 * LtsAgGrid 的 Events
 * @typedef ILtsAgGridEvents
 * @type {object}
 * @property {(event: LtsGridReadyEvent) => void} 表格已初始化并准备好进行大多数API调用，但可能尚未完全渲染。通过该事件的参数可以获取到 AgGrid 的 APIs 和 ColumnAPIs，以及 lts 扩展的 api
 * @property {AgGridOptions['onCellEditRequest']} 单元格的值在编辑后改变。仅 readOnlyEdit=true 时生效
 * @property {AgGridOptions['onSelectionChanged']} 行选中发生变化。使用 API getSelectedNodes() 或 getSelectedRows() 去获取新的选中的行
 * @property {AgGridOptions['onRowDragEnter']} 行拖拽开始，或拖拽出表格返回后，鼠标再次进入表格时触发
 * @property {AgGridOptions['rowDragLeave']} 行拖拽鼠标离开表格时触发
 * @property {AgGridOptions['onRowDragMove']} 行拖拽移动时触发
 * @property {AgGridOptions['onRowDragEnd']} 行拖拽结束时触发
 */

/**
 * LtsAgGrid 的 ColumnAPIs
 * @typedef ILtsAgGridColumnAPIs
 * @type {object}
 * @property {AgGridColumnApi['getColumns']} 返回所有列，无论是否可见。
 */

/**
 * @typedef LtsAgGridInstanceMixin
 * @type {object}
 * @property {import("./validateService").ValidateService} validateService
 * @property {import("./cellService").CellService} cellService
 * @property {import("./locateService").LocateService} locateService
 * @property {import("@ag-grid-community/core").GridReadyEvent} [params]
 * @property {Function} whenAgGridReady
 * @property {Function} getLocale
 */

/**
 * @typedef VueComponentInstance
 * @type {import("vue").ComponentPublicInstance<{locale: 'zh-CN'|'en-US', ltsExtends: LtsExtendsOptions}, {}, {ltsGridOptions: ILtsAgGridOptions}>}
 */

/**
 * @typedef LtsAgGridInstance
 * @type {LtsAgGridInstanceMixin & VueComponentInstance}
 */

/**
 * @typedef LtsCellRendererParamsMixin
 * @type {object}
 * @property {import("vue").Component | string} [userCellRenderer]
 */

/**
 * @typedef LtsCellRendererParams
 * @type  {import('@ag-grid-community/core').ICellRendererParams<any, any, import('./context').LtsAgContext> & {ltsExtends: LtsCellRendererParamsMixin}}
 */

/**
 * @typedef LtsCellEditorParamsMixin
 * @type {object}
 * @property {import("vue").Component | string} [userCellRenderer]
 */

/**
 * @typedef LtsCellEditorParams
 * @type  {import('@ag-grid-community/core').ICellEditorParams<any, any, import('./context').LtsAgContext> & {ltsExtends: LtsCellEditorParamsMixin}}
 */

/**
 * @typedef LtsCellItem
 * @type  {object}
 * @property {import('@ag-grid-community/core').IRowNode} rowNode
 * @property {import('@ag-grid-community/core').Column} column
 */

/**
 * @typedef ILtsRowNode
 * @type  {import('@ag-grid-community/core').IRowNode}
 */

/**
 * @typedef LtsColumn
 * @type  {import('@ag-grid-community/core').Column}
 */

/**
 * @typedef {TData | import('./typeDefs').ILtsRowNode<TData> | ((row: import('./typeDefs').ILtsRowNode<TData>) => boolean)} LtsNodeSelector
 */

/**
 * @typedef LtsLocateBacktrackFn
 * @type {Function}
 * @param {string} [id] 要回溯到的行 id
 * @param {'top' | 'bottom' | 'middle' | null} [position] 要回溯到的行应该出现在表格视口的位置
 */

/**
 * @typedef LocateParams
 * @type  {object}
 * @property {string | null} rowId 要定位的行 id，传 null 则清除定位状态
 * @property {string} [colId] 要定位的列 id
 * @property {'top' | 'bottom' | 'middle' | null} [rowPosition] 定位后，行应该出现在表格视口的位置 default 'middle'
 * @property {'auto' | 'start' | 'middle' | 'end'} [colPosition] 定位后，列应该出现在表格视口的位置 default 'auto'
 */

/**
 * LtsApi.validate 接口的参数
 * @typedef LtsValidateApiParams
 * @type {object}
 * @property {boolean} [allRow] 是否校验所有行，@default false
 * @property {boolean} [displayedRow] 是否仅校验 displayed=true 的行，@default true
 * @property {boolean} [selectedRow] 是否仅校验 selected=true 的行，若同时 displayedRow=true，则 displayedRow 将被忽略。default: false
 * @property {ILtsRowNode[]} [rowNodes] 需要校验的行节点列表，当指定了该字段， displayedRow 和 selectedRow 会被忽略; 当指定了 allRow=true 时，该选项将被忽略
 * @property {Columns[]} [columns] 需要校验的列列表，默认为校验所有定义了校验规则的列，若同时指定了 cells，则该选项被忽略，只校验 cells 中的列
 * @property {LtsCellItem[]} [cells] 需要校验的单元格，当指定了该字段，rowNodes、displayedRow、selectedRow 会被忽略
 * @property {boolean} [onlyEditable] 是否仅校验可编辑的单元格，default 为 true
 * @property {boolean} [autoLocate] 当出现校验失败时，是否自动定位到第一个失败的单元格处, default 为 true
 * @property {'top' | 'bottom' | 'middle'} [autoLocateRowPosition] 当出现校验失败时，自动定位的 rowPosition
 * @property {'auto' | 'start' | 'middle' | 'end'} [autoLocateColPosition] 当出现校验失败时，自动定位到 colPosition
 */

/**
 * LtsApi.validate 接口的返回类型
 * @typedef LtsValidateApiResult
 * @type {object}
 * @property {boolean} success 是否全部校验成功
 * @property {LtsCellItem[]} [failedCells] 校验失败的单元格列表
 */

/**
 * abstract Storage
 * @typedef {object} AbstractStorage
 * @property {(key: string, value: any) => Promise<void>} setItem
 * @property {(key: string) => Promise<any | null>} getItem
 * @property {(key: string) => Promise<void>} removeItem
 * @property {() => Promise<void>} clear
 */

/**
 * 组件全局配置
 * @typedef {object} LtsAgGridGlobalOptions
 * @property {string} bizName 业务名称，将会用于拼接持久化存储的 key 值
 * @property {() => Promise<string | void> | string | void} [getUserId] 获取用户唯一标识的函数，将会用于拼接持久化存储的 key 值。
 * @property {AbstractStorage} [storage] 内置了默认的 storage 实现，外部可以传入自定义的 storage
 * @property {'zh-CN' | 'en-US' | string} [locale]
 */

/**
 * 对在 cellRenderer 的 params 的扩展
 * @typedef {object} LtsCellRendererParamsMixin
 * @property {'error' | 'success'} [validateState]
 * @property {string} [validateMessage]
 */

/**
 * @typedef {import("@ag-grid-community/core").ICellRendererParams & LtsCellRendererParamsMixin} LtsCellRendererParams
 */
export {}

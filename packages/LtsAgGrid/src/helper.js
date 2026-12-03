import {
  AnimateShowChangeCellRenderer,
  AnimateSlideCellRenderer,
  GroupCellRenderer,
  CheckboxCellRenderer,
  TextCellEditor,
  SelectCellEditor,
  LargeTextCellEditor,
  NumberCellEditor,
  DateCellEditor,
  DateStringCellEditor,
  CheckboxCellEditor,
} from '@ag-grid-community/core'
import { LoadingCellRenderer } from '@ag-grid-community/core/dist/esm/es6/rendering/cellRenderers/loadingCellRenderer'
import { editorMixin } from './editorMixin'
import _ from 'lodash'
/**
 *
 * @param {import('vue').ComponentPublicInstance} parent
 * @param {string} component
 * @param {number} [maxDepth]
 * @param {boolean} [suppressError]
 * @returns
 */
export function searchForComponent(parent, component, maxDepth = 10, suppressError = false) {
  let componentInstance = null

  let currentParent = parent.$parent
  let depth = 0
  while (!componentInstance && currentParent && currentParent.$options && ++depth < maxDepth) {
    componentInstance = currentParent.$options.components[component]
    currentParent = currentParent.$parent
  }

  if (!componentInstance && !suppressError) {
    ERROR(`Could not find component with name of ${component}. Is it in Vue.components?`)
    return null
  }
  return componentInstance
}

export const agCellRendererMap = {
  agAnimateShowChangeCellRenderer: AnimateShowChangeCellRenderer,
  agAnimateSlideCellRenderer: AnimateSlideCellRenderer,
  agGroupCellRenderer: GroupCellRenderer,
  agLoadingCellRenderer: LoadingCellRenderer,
  agCheckboxCellRenderer: CheckboxCellRenderer,
}

// agRichSelectCellEditor 的 EVENT_FIELD_VALUE_CHANGED 是有 bug 的，给它修复后再放开
export const agCellEditorMap = {
  agTextCellEditor: editorMixin(TextCellEditor, 'eInput'),
  agSelectCellEditor: editorMixin(SelectCellEditor, 'eSelect'),
  // agRichSelectCellEditor: editorMixin(RichSelectCellEditor, 'richSelect', Events.EVENT_FIELD_PICKER_VALUE_SELECTED),
  agLargeTextCellEditor: editorMixin(LargeTextCellEditor, 'eTextArea'),
  agNumberCellEditor: editorMixin(NumberCellEditor, 'eInput'),
  agDateCellEditor: editorMixin(DateCellEditor, 'eInput'),
  agDateStringCellEditor: editorMixin(DateStringCellEditor, 'eInput'),
  agCheckboxCellEditor: editorMixin(CheckboxCellEditor, 'eCheckbox'),
}

const _map = {
  text: agCellEditorMap.agTextCellEditor,
  number: agCellEditorMap.agNumberCellEditor,
  boolean: agCellEditorMap.agCheckboxCellEditor,
  date: agCellEditorMap.agDateCellEditor,
  dateString: agCellEditorMap.agDateStringCellEditor,
}
/**
 *
 * @param {'text' | 'number' | 'boolean' | 'date' | 'dateString' | 'object' | boolean} dataType
 */
export function getAgCellRendererByDataType(dataType) {
  let result
  if (_.isString(dataType)) {
    result = _map[dataType]
  }
  return result ?? agCellEditorMap.agTextCellEditor
}

export const LTS_EXTENDS_FIELD = 'ltsExtends'

export function WARN(...args) {
  console.warn('[lts-ag-grid]', ...args)
}

export function ERROR(...args) {
  console.error('[lts-ag-grid]', ...args)
}

export const AG_TOOLTIP_FIELDS = [
  'enableBrowserTooltips',
  'tooltipShowDelay',
  'tooltipHideDelay',
  'tooltipMouseTrack',
  'tooltipTrigger',
  'tooltipInteraction',
]

/**
 *
 * @param {import('@ag-grid-community/core').GridApi} api
 */
function getRowbuffer(api) {
  return api.getModel().gridOptionsService.getNum('rowBuffer') ?? 10
}

/**
 *
 * @param {import('@ag-grid-community/core').GridApi} api
 */
export function getFirstVisibleRowIndex(api) {
  const firstVirtualIndex = api.getFirstDisplayedRow()
  if (!_.isNumber(firstVirtualIndex)) {
    return
  }
  const rowBuffer = getRowbuffer(api)
  const visibleRowIndex = firstVirtualIndex + rowBuffer / 2
  return visibleRowIndex
}

/**
 * @param {import('@ag-grid-community/core').GridApi} api
 * @param {(node: import('@ag-grid-community/core').IRowNode) => void} cb
 */
export function forEachNodeDisplayed(api, cb) {
  const count = api.getDisplayedRowCount()
  for (let idx = 0; idx < count; idx++) {
    const node = api.getDisplayedRowAtIndex(idx)
    if (node) {
      cb(node)
    }
  }
}

/**
 *
 * @param {string} source
 * @param {string} target
 * @returns {string | undefined}
 */
export function excludeStr(source, target) {
  return source === target ? undefined : source
}

export const CLS_CELL_CHECKBOX = 'lts-ag-cell-with-checkbox'
export const CLS_CELL_CHECKBOX_DISABLED = 'lts-ag-cell-checkbox-disabled'
export const CLS_CELL_CHECKBOX_HIDDEN = 'lts-ag-cell-checkbox-hidden'
export const CLS_CELL_VALUE_EDITABLE = 'lts-ag-cell-value-editable'
export const PROXY_CELL_EDITOR_NAME = 'LtsCellEditor'
export const PROXY_CELL_RENDERER_NAME = 'LtsCellRenderer'

/**
 * 默认分页参数（内部协议，字段名与 pms 版保持一致，便于存量业务迁移；
 * 组件模板层会将该协议转换为 h_ui Page 组件的 props）
 */
export const DEFAUTL_PAGENATION_PARAMS = {
  size: 'small',
  defaultCurrent: 0,
  defaultPageSize: 20,
  pageSizeOptions: [20, 50, 100],
  showQuickJumper: true,
  showSizeChanger: true,
  showTotal: true,
}

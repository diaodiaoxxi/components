// import Vue from 'vue'

import LtsEmployeeNoCellRender from './EmployeeNo/CellRender'
import LtsMulEmployeeNoCellRender from './EmployeeNo/MulCellRender'

import LtsHeaderRender from './HeaderRender/HeaderRender'

import LtsInputCellRender from './Input/CellRender.vue'
import LtsInputEditorRender from './Input/EditorRender'
import LtsInputEditorRenderModal from './Input/EditorRenderModal'

import LtsTwoInputCellRender from './TwoInput/CellRender'
import LtsTwoInputEditorRender from './TwoInput/EditorRender'

import LtsUploaderCellRender from './Uploader/CellRender'
import LtsUploaderEditorRender from './Uploader/EditorRender'

import LtsImageCellRender from './Image/CellRender'

// Vue.component(EmployeeNoCellRender.name, EmployeeNoCellRender)
// Vue.component(HeaderRender.name, HeaderRender)
// Vue.component(InputCellRender.name, InputCellRender)
// Vue.component(InputEditorRender.name, InputEditorRender)
// Vue.component(TwoInputCellRender.name, TwoInputCellRender)
// Vue.component(TwoInputEditorRender.name, TwoInputEditorRender)

const agComponents = {
  LtsEmployeeNoCellRender,
  LtsMulEmployeeNoCellRender,
  LtsHeaderRender,
  LtsInputCellRender,
  LtsInputEditorRender,
  LtsInputEditorRenderModal,
  LtsTwoInputCellRender,
  LtsTwoInputEditorRender,
  LtsUploaderCellRender,
  LtsUploaderEditorRender,
  LtsImageCellRender,
}

export default agComponents

export {
  LtsEmployeeNoCellRender,
  LtsMulEmployeeNoCellRender,
  LtsHeaderRender,
  LtsInputCellRender,
  LtsInputEditorRender,
  LtsInputEditorRenderModal,
  LtsTwoInputCellRender,
  LtsTwoInputEditorRender,
  LtsUploaderCellRender,
  LtsUploaderEditorRender,
  LtsImageCellRender,
}

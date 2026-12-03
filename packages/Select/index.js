// 占位组件：原 packages/Select 未包含在本仓库中
// packages/Hui/index.js 通过默认导出使用，并访问 SelectBlock / CheckAllCtrl 等子组件
const Select2 = {
  name: 'USelect2Placeholder',
  // 渲染提示文案，便于在页面上识别该组件为占位
  render: h => h('div', { style: 'padding:4px 8px;color:#999' }, 'Select2 组件未包含在本仓库')
}

// 补齐 Hui/index.js 中用到的子组件引用，避免取值为 undefined
Select2.SelectBlock = Select2
Select2.CheckAllCtrl = Select2
Select2.CreateOptionCtrl = Select2
Select2.Option = Select2
Select2.OptionGroup = Select2

export default Select2

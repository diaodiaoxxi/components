<template>
  <div class="ag-grid-demo">
    <p>单元格编辑：双击单元格进入编辑（text / number / boolean 编辑器由 cellDataType 自动代理）</p>
    <p>批量编辑：框选单元格后拖动右下角填充柄，可批量复制/填充数值（需同时开启 enableRangeSelection + enableFillHandle）</p>
    <uLtsAgGrid
      class="demo-grid"
      :height="400"
      gridId="AgGridDemoEditable"
      :columnDefs="columnDefs"
      :rowData="rowData"
      :defaultColDef="defaultColDef"
      :enableRangeSelection="true"
      :enableFillHandle="true"
      :ltsExtends="{ showTooltipType: 'overflow' }"
      @cell-value-changed="onCellValueChanged"
    />
    <p class="demo-tip">{{ lastChanged || '（尚未编辑任何单元格）' }}</p>
  </div>
</template>

<script>
import { createRowData, BASE_COLUMNS } from './data'

export default {
  name: 'AgGridDemoEditable',
  data () {
    return {
      rowData: createRowData(10),
      lastChanged: '',
      // 可编辑列：editable 开启编辑，cellDataType 决定编辑器类型
      //（number → 数字输入框、boolean → 复选框、缺省 → 文本输入框）
      columnDefs: [
        ...BASE_COLUMNS,
        { headerName: '数量', field: 'quantity', width: 110, editable: true, cellDataType: 'number' },
        { headerName: '单价(元)', field: 'price', width: 120, editable: true, cellDataType: 'number' },
        { headerName: '是否启用', field: 'enabled', width: 110, editable: true, cellDataType: 'boolean' },
        { headerName: '更新日期', field: 'updatedAt', width: 130, editable: true }
      ],
      defaultColDef: {
        sortable: true,
        resizable: true,
        filter: true
      }
    }
  },
  methods: {
    onCellValueChanged (params) {
      const { oldValue, newValue, colDef, rowIndex } = params
      this.lastChanged = `第 ${rowIndex + 1} 行【${colDef.headerName}】：${oldValue} → ${newValue}`
    }
  }
}
</script>

<style lang="scss">
.ag-grid-demo {
  width: 90%;
  .demo-grid {
    width: 100%;
  }
  > p {
    font-weight: 600;
    font-size: 14px;
    margin: 12px 0;
  }
  .demo-tip {
    font-weight: 400;
    color: #666;
  }
}
</style>

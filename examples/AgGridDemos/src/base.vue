<template>
  <div class="ag-grid-demo">
    <p>基础使用：复选框多选、排序、过滤（表头菜单）、列宽拖动</p>
    <uLtsAgGrid
      ref="agGrid"
      class="demo-grid"
      :height="400"
      gridId="AgGridDemoBase"
      :columnDefs="columnDefs"
      :rowData="rowData"
      rowSelection="multiple"
      :rowBuffer="5"
      :defaultColDef="defaultColDef"
      :ltsExtends="{ showTooltipType: 'overflow' }"
      @grid-ready="onGridReady"
      @selection-changed="onSelectionChanged"
    />
    <p class="demo-tip">已选 {{ selectedCount }} 行</p>
  </div>
</template>

<script>
import { createRowData, BASE_COLUMNS } from './data'

export default {
  name: 'AgGridDemoBase',
  data () {
    return {
      rowData: createRowData(20),
      selectedCount: 0,
      // 表格列定义：valueGetter 动态序号 + 数量/单价数字列 + 启用状态文本列
      columnDefs: [
        ...BASE_COLUMNS,
        { headerName: '数量', field: 'quantity', width: 100 },
        {
          headerName: '单价(元)',
          field: 'price',
          width: 120,
          valueFormatter: params => (params.value == null ? '' : `¥ ${params.value.toFixed(2)}`)
        },
        {
          headerName: '是否启用',
          field: 'enabled',
          width: 100,
          valueFormatter: params => (params.value ? '是' : '否')
        },
        { headerName: '更新日期', field: 'updatedAt', width: 120 }
      ],
      // 所有列默认可排序、可过滤、可拖宽（过滤走表头菜单）
      defaultColDef: {
        sortable: true,
        resizable: true,
        filter: true
      }
    }
  },
  methods: {
    onGridReady (params) {
      // 保存 gridApi，可用于主动取数/刷新等操作
      this.gridApi = params.api
    },
    onSelectionChanged (params) {
      this.selectedCount = params.api.getSelectedRows().length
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

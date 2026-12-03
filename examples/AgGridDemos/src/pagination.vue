<template>
  <div class="ag-grid-demo">
    <p>自定义分页：pagination 开启后由 h_ui Page 组件接管分页条（页码跳转 / 每页条数切换）</p>
    <uLtsAgGrid
      class="demo-grid"
      :height="400"
      gridId="AgGridDemoPagination"
      :columnDefs="columnDefs"
      :rowData="rowData"
      :pagination="true"
      :defaultColDef="defaultColDef"
      :ltsExtends="ltsExtends"
    />
    <p class="demo-tip">共 {{ rowData.length }} 条数据，默认每页 8 条，可切换 8 / 16 / 32</p>
  </div>
</template>

<script>
import { createRowData, BASE_COLUMNS } from './data'

export default {
  name: 'AgGridDemoPagination',
  data () {
    return {
      rowData: createRowData(60),
      columnDefs: [
        ...BASE_COLUMNS,
        { headerName: '数量', field: 'quantity', width: 100 },
        { headerName: '单价(元)', field: 'price', width: 120 },
        {
          headerName: '是否启用',
          field: 'enabled',
          width: 100,
          valueFormatter: params => (params.value ? '是' : '否')
        },
        { headerName: '更新日期', field: 'updatedAt', width: 120 }
      ],
      defaultColDef: {
        sortable: true,
        resizable: true,
        filter: true
      },
      // ltsExtends.paginationParams 覆盖默认分页参数（内部协议与 h_ui Page props 由组件层转换）
      ltsExtends: {
        showTooltipType: 'overflow',
        paginationParams: {
          defaultPageSize: 8,
          pageSizeOptions: [8, 16, 32],
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: true
        }
      }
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

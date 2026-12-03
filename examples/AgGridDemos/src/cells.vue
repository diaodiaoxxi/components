<template>
  <div class="ag-grid-demo">
    <p>LtsAGComponents 高频单元格组件集成：工号（单选 / 多选）、双字段输入、多行文本、附件上传、图片渲染 + 自定义表头</p>
    <p class="demo-tip">
      双击单元格进入编辑：负责人输入工号（G0001 有效 / X9999 无效触发校验红框）、协作人弹窗编辑逗号分割工号、
      附件列弹窗上传（mock 接口，约 600ms）；表头 i 图标悬浮可查看填写说明
    </p>
    <uLtsAgGrid
      class="demo-grid"
      :height="420"
      :rowHeight="88"
      gridId="AgGridDemoCells"
      :columnDefs="columnDefs"
      :rowData="rowData"
      :defaultColDef="defaultColDef"
      :ltsExtends="{ showTooltipType: 'overflow' }"
    />
    <p>DatePickerNA：带 N/A 选项的日期选择器（非表格单元格组件，可独立使用）</p>
    <div class="date-picker-demo">
      <DatePickerNA v-model="planDate" style="width: 260px" placeholder="请选择计划日期" format="YYYY-MM-DD" />
      <span class="demo-tip">当前值：{{ planDateText }}</span>
    </div>
  </div>
</template>

<script>
// 副作用导入：注册 antd 组件、$utils、全局组件与编辑指令（demo 环境装配）
import '../LtsAGComponents/demoSetup'
import agComponents from '../LtsAGComponents'
import DatePickerNA from '../LtsAGComponents/DatePicker/DatePickerNA'
import { CELLS_COLUMN_DEFS, CELLS_ROW_DATA } from './cellsData'

export default {
  name: 'AgGridDemoCells',
  components: { DatePickerNA, ...agComponents },
  data () {
    return {
      columnDefs: CELLS_COLUMN_DEFS,
      rowData: CELLS_ROW_DATA,
      // 行高 88：容纳 44px 缩略图与两行换行文本
      defaultColDef: {
        sortable: true,
        resizable: true
      },
      planDate: null
    }
  },
  computed: {
    // DatePickerNA 的值：null（空）/ moment 对象 / 字符串 'N/A'
    planDateText () {
      const { planDate } = this
      if (!planDate) return '（空）'
      if (planDate === 'N/A') return 'N/A（表示空）'
      return planDate.format ? planDate.format('YYYY-MM-DD') : String(planDate)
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
  .date-picker-demo {
    display: flex;
    align-items: center;
    gap: 12px;
  }
}
</style>

<template>
  <span>
    <template v-if="employeeNoInfo && !employeeNoEmpty">
      <UserCard style="display: inline-flex" :userInfo="employeeNoInfo" showName />
    </template>
    <template v-else>
      {{ employeeNo }}
    </template>
  </span>
</template>
<script>
// ag表格适配人员组件 单选
import { getValue } from '../utils/util'
import { getByEmpNo } from '../api/userCenter/user'
const NA = 'N/A'

export default {
  name: 'LtsEmployeeNoCellRender',
  components: {},
  data() {
    return {
      employeeNo: null,
      employeeNoInfo: null,
      ltsEmployeeNoParams: {},
    }
  },
  computed: {
    // 工号为空
    employeeNoEmpty() {
      const { employeeNo, isNAEmpty } = this
      return !employeeNo || (isNAEmpty && employeeNo === NA)
    },
    // 判断NA是否合法支持下拉选择 代表空的意思
    isNAEmpty() {
      return this.ltsEmployeeNoParams?.isNA
    },
  },
  created() {
    this.setData(this.params)
  },
  methods: {
    async setData(params) {
      this.params = params
      this.ltsEmployeeNoParams = this.params?.colDef?.ltsEmployeeNoParams ?? {}
      this.employeeNo = params?.value
      this.employeeNoInfo = await this.getEmployeeNoInfo()
    },
    getEmployeeNoInfo() {
      return new Promise(async (resolve, reject) => {
        const { employeeNo, employeeNoEmpty, isNAEmpty } = this
        // 外部自定义需要同步的对象的属性名称
        const { employeeNoInfoField } = this.params?.colDef?.cellRendererParams ?? {}
        const fieldInfo = employeeNoInfoField || `${this.params?.colDef?.field}Info`
        let employeeNoInfo = getValue(this.params?.data, fieldInfo, null)
        // 工号 === info对应的工号表示 工号字段跟info对象一一对应
        // employeeNoEmpty 为空 employeeNoInfo === null 都为空
        const isSame = (employeeNoEmpty && employeeNoInfo === null) || employeeNo === employeeNoInfo?.employeeNo
        // console.log('isSame===>', isSame)
        try {
          // 工号一致 无需触发请求
          if (isSame) return
          // 工号为空或者N/A
          if (!employeeNo || (isNAEmpty && employeeNo === NA)) {
            // 员工信息同步清空
            employeeNoInfo = null
            return
          }
          // 工号和当前缓存的数据不一致 请求数据
          const { data } = await getByEmpNo({ employeeNo })
          if (!data) {
            // 找不到当前员工 则fieldInfo=false 用于校验单元格
            employeeNoInfo = false
          } else {
            employeeNoInfo = data
          }
        } catch (error) {
          // 异常请求，单元格报错
          employeeNoInfo = false
        } finally {
          resolve(employeeNoInfo)
          // 同步data数据
          this.$set(this.params?.data, fieldInfo, employeeNoInfo)
          // 数据不一致，触发单元格校验
          if (!isSame) {
            // console.log('trigger validate')
            // 触发单元格校验
            const { node: rowNode, column } = this.params
            // 单个单元格校验 禁止定位
            this.params.api.ltsExtends.validate({ cells: [{ rowNode, column }], autoLocate: false })
          }
        }
      })
    },
    refreshCells() {
      setTimeout(() => {
        // 刷新单元格
        this.params.api.refreshCells({
          force: true,
          rowNodes: [this.params.data],
        })
      }, 10)
    },
    refresh(params) {
      this.setData(params)
    },
  },
}
</script>

<style></style>

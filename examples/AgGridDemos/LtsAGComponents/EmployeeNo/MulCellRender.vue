<template>
  <div class="flex-start" style="flex-wrap: wrap; gap: 4px">
    <!-- <template v-if="employeeNoInfos.length > 0">
      <UserCard v-for="item in employeeNoInfos" :key="item.employeeNo" :userInfo="item" showName />
    </template>
    <template v-else>
      {{ employeeNos.join(',') }}
    </template> -->
    <!-- <div v-for="employeeNo in employeeNos" :key="employeeNo" class="mr4">
      <UserCard v-if="employeeNoInfosMap.has(employeeNo)" :userInfo="employeeNoInfosMap.get(employeeNo)" showName />
      <span v-else>{{ employeeNo }}</span>
    </div> -->
    <UserCardList :userList="employeeNoInfos || []" />
  </div>
</template>
<script>
import UserCardList from '../globalComponents/UserCard/UserCardList.vue'
// ag表格适配人员组件 单选
import { getValue } from '../utils/util'
import { listByEmpNos } from '../api/userCenter/user'
const NA = 'N/A'

// 返回的人员列表排序
async function getListByEmpNos(employeeNos) {
  const res = await listByEmpNos(employeeNos)
  const { data } = res ?? {}
  const map = new Map()
  if (data?.length) {
    data.forEach(item => {
      map.set(item?.employeeNo, item)
    })
  }
  const arr = []
  employeeNos.forEach(employeeNo => {
    const obj = map.get(employeeNo)
    obj && arr.push(obj)
  })
  res.data = arr
  return res
}

export default {
  name: 'LtsMulEmployeeNoCellRender',
  components: { UserCardList },
  inject: ['agCellRendererContext'],
  data() {
    return {
      employeeNos: [],
      employeeNoInfos: [],
      employeeNoInfosMap: new Map(),
      errorEmployeeNoInfos: [], // 通过工号从接口找不到具体员工信息
      ltsEmployeeNoParams: {},
    }
  },
  computed: {
    // 判断NA是否合法支持下拉选择 代表空的意思
    isNAEmpty() {
      return this.ltsEmployeeNoParams?.isNA
    },
  },
  created() {
    this.setData(this.params)
  },
  mounted() {
    // this.agCellRendererContext.setWrap(true)
    // this.agCellRendererContext.setCheckOverflow(true)
  },
  methods: {
    async setData(params) {
      this.params = params
      // 初始化同步值
      this.initSetData(params)
      // 对比后的employeeNoInfos值，如果不一致需要同步接口人员数据
      const { employeeNoInfos, isSame } = await this.getEmployeeNoInfo()
      // 如果工号和info数组数据对比不一致 则同步触发接口请求
      if (!isSame) {
        this.employeeNoInfos = employeeNoInfos
        this.setEmployeeNoInfosMap()
      }
    },
    /**
     * 初始化同步值
     * 同步设置工号
     * 同步工号对应的info数组
     * 根据数组同步当前map数据
     */
    initSetData(params) {
      const { isNAEmpty } = this
      const { isString } = this.$utils
      this.ltsEmployeeNoParams = this.params?.colDef?.ltsEmployeeNoParams ?? {}
      const dataType = this.ltsEmployeeNoParams?.dataType ?? 'string'
      // 空场景
      if (params.value === null || params.value === undefined || (NA === params.value && isNAEmpty)) {
        this.employeeNos = []
      } else if (params?.value && dataType === 'string' && isString(params?.value)) {
        // 字符串场景
        this.employeeNos = params?.value?.split(',')
      } else {
        // 数组
        this.employeeNos = params?.value
      }
      // 获取外部对应的info数据
      const fieldInfoValue = this.getFieldInfoValue()
      // console.log('initSetData===>', fieldInfoValue, this.employeeNoInfos, fieldInfoValue !== this.employeeNoInfos)
      // 对比本地缓存的employeeNoInfos 和 fieldInfoValue 不一致 则同步外部的数据到本地缓存
      if (fieldInfoValue !== this.employeeNoInfos) {
        // 初始化设置employeeNoInfos为数据的值
        this.employeeNoInfos = this.getFieldInfoValue()
        // 同步map值
        this.setEmployeeNoInfosMap()
      }
    },
    getFieldInfoName() {
      // 外部自定义需要同步的对象的属性名称
      const { employeeNoInfoField } = this.params?.colDef?.cellRendererParams
      return employeeNoInfoField || `${this.params?.colDef?.field}Info`
    },
    getFieldInfoValue() {
      const fieldName = this.getFieldInfoName()
      return getValue(this.params?.data, fieldName, null)
    },
    // 对比employeeNos和employeeNoInfosMap中的工号是否全部一致
    comparedEmployeeNos(cb = () => {}, isBreak = true) {
      const { employeeNos, employeeNoInfosMap } = this
      const employeeNosSet = new Set(employeeNos)
      // 长度不一致
      if (employeeNosSet.size !== employeeNoInfosMap.size) return false
      let same = true
      for (let i = 0; i < employeeNos.length; i++) {
        if (!employeeNoInfosMap.has(employeeNos[i])) {
          same = false
          // 找不到员工信息的回调
          cb(employeeNos[i])
          if (isBreak) break
        }
      }
      return same
    },
    getEmployeeNoInfo() {
      return new Promise(async (resolve, reject) => {
        const { employeeNos } = this
        const fieldName = this.getFieldInfoName()
        let employeeNoInfos = getValue(this.params?.data, fieldName, null)
        const isSame = this.comparedEmployeeNos()
        // console.log('isSame===>', isSame)
        try {
          // 工号一致 无需触发请求
          if (isSame) return
          // 工号为空或者N/A
          if (employeeNos.length === 0) {
            // 员工信息同步清空
            employeeNoInfos = []
            return
          }
          // TODO 工号和当前缓存的数据不一致 请求数据
          const { data } = await getListByEmpNos(employeeNos)
          if (!data) {
            // 找不到当前员工 则fieldInfo=false 用于校验单元格
            employeeNoInfos = false
          } else {
            employeeNoInfos = data
          }
        } catch (error) {
          // 异常请求，单元格报错
          employeeNoInfos = false
        } finally {
          resolve({ employeeNoInfos, isSame })
          // 同步data对应的info数组数据
          this.$set(this.params?.data, fieldName, employeeNoInfos)
          // 数据不一致，触发单元格校验
          if (!isSame) {
            // 触发单元格校验
            const { node: rowNode, column } = this.params
            this.params.api.ltsExtends.validate({ cells: [{ rowNode, column }], autoLocate: false })
          }
        }
      })
    },
    setEmployeeNoInfosMap() {
      const { employeeNoInfos } = this
      const employeeNoInfosMap = new Map()
      if (employeeNoInfos && this.$utils.isArray(employeeNoInfos)) {
        employeeNoInfos.forEach(item => {
          employeeNoInfosMap.set(item.employeeNo, item)
        })
      }
      this.employeeNoInfosMap = employeeNoInfosMap
      const fieldName = this.getFieldInfoName()
      // 同步data数据
      this.$set(this.params?.data, `${fieldName}Map`, employeeNoInfosMap)
      // 工号和员工信息是否对应的校验值
      this.$set(this.params?.data, `${fieldName}Validate`, this.comparedEmployeeNos())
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

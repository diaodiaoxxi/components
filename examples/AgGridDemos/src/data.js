/**
 * AgGridDemos 模拟数据工厂
 * 生成 BOM 零件明细风格的行数据，供各 demo 共用
 */

// 零件名称素材池
const PART_NAMES = [
  '前保险杠总成', '前大灯左总成', '前大灯右总成', '发动机舱盖', '前翼子板左',
  '前翼子板右', '车门内饰板', '仪表板总成', '转向盘总成', '座椅骨架',
  '后视镜左总成', '后视镜右总成', '后保险杠总成', '尾灯左总成', '尾灯右总成',
  '后备箱盖', '排气管总成', '消声器总成', '悬架弹簧', '制动盘'
]

/**
 * 生成模拟行数据
 * @param {number} count 行数
 * @returns {Array<Object>} rowData
 */
export function createRowData (count = 20) {
  return Array.from({ length: count }, (_, index) => ({
    id: String(index + 1),
    partNumber: `P-${String(100001 + index)}`,          // 零件号
    partName: PART_NAMES[index % PART_NAMES.length],     // 零件名称
    quantity: ((index % 5) + 1) * 2,                     // 数量
    price: Number((Math.random() * 900 + 100).toFixed(2)), // 单价
    owner: ['张工', '李工', '王工', '赵工'][index % 4],   // 负责人
    enabled: index % 3 !== 0,                            // 是否启用
    updatedAt: `2024-0${(index % 9) + 1}-1${index % 9}` // 更新日期
  }))
}

// 通用列定义：序号列 + 零件号 + 零件名称 + 负责人
export const BASE_COLUMNS = [
  {
    headerName: '序号',
    valueGetter: 'node.rowIndex + 1',
    width: 80,
    pinned: 'left',
    sortable: false,
    filter: false
  },
  { headerName: '零件号', field: 'partNumber', width: 120, pinned: 'left' },
  { headerName: '零件名称', field: 'partName', width: 160 },
  { headerName: '负责人', field: 'owner', width: 100 }
]

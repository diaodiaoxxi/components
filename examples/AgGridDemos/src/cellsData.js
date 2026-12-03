/**
 * cells demo 的列定义与示例数据
 * 将 LtsAGComponents 的高频单元格组件集成在同一张表格中：
 * 工号单选/多选、双字段输入、多行文本、附件上传、图片渲染 + 自定义表头
 */
import { employeeNoLegal } from '../LtsAGComponents/EmployeeNo/validator'
import { twoInputReruired } from '../LtsAGComponents/TwoInput/validator'
import { uploaderLegal } from '../LtsAGComponents/Uploader/validator'
import { headerRenderTips } from '../LtsAGComponents/HeaderRender/utils'

// 附件上传约束（LtsUpload 的 props 与 uploaderLegal 校验共用）
const UPLOAD_LIMITS = {
  maxCount: 3,
  maxSize: 2 * 1024 * 1024,
  accept: '.pdf,.doc,.xlsx,.txt,.zip',
}

// 按项目规范生成 demo 图片地址
function genImage (prompt) {
  return `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(prompt)}&image_size=square_hd`
}

const EXTERIOR_IMG = genImage('silver modern electric car exterior design render, studio lighting')
const COCKPIT_IMG = genImage('minimalist smart cockpit interior design, dark theme')
const WIREFRAME_IMG = genImage('car side view engineering wireframe sketch, blueprint style')
// isString 模式用图：单元格值为单个图片 URL 字符串
const SINGLE_IMG = genImage('compact suv marketing poster, blue sky background')

// 集成表格的示例数据
export const CELLS_ROW_DATA = [
  {
    name: '新能源整车项目',
    owner: 'G0001', // 有效工号 → 自动请求 mock 员工信息并渲染 UserCard
    participants: 'G0001,G0002', // 多工号：逗号分割字符串
    remark: '项目整体进展顺利\n下季度进入 B 样阶段', // 含换行符 → 单元格自动换行展示
    startDate: '2026-01-05',
    endDate: '2026-06-30',
    dateRange: ['2026-01-05', '2026-06-30'], // 双输入框的单元格值为数组
    attachments: [
      // png 类型：点击后本地弹层预览（走 fileUrl）
      { fileName: '效果图预览.png', fileUrl: EXTERIOR_IMG, key: 'mock-key-1', size: 356800 },
      // 非 png 类型：点击后 window.open(key)（mock 场景为示例链接）
      { fileName: '项目立项书.pdf', fileUrl: 'https://example.com/demo/lixiang.pdf', key: 'https://example.com/demo/lixiang.pdf', size: 204800 },
    ],
    images: [
      { fileUrl: EXTERIOR_IMG, fileName: '外观效果图' },
      { fileUrl: COCKPIT_IMG, fileName: '座舱设计图' },
      { fileUrl: WIREFRAME_IMG, fileName: '侧视线框图' },
    ],
  },
  {
    name: '智能座舱项目',
    owner: 'X9999', // 无效工号 → mock 接口匹配失败，单元格校验报错（红框提示）
    participants: 'G0003',
    remark: '重点交付项目',
    startDate: null,
    endDate: null,
    dateRange: null, // 缺失必填值 → 双输入必填校验报错
    attachments: [],
    images: [{ fileUrl: COCKPIT_IMG, fileName: '内饰方案' }],
  },
  {
    name: '底盘调校项目',
    owner: 'N/A', // isNA 模式下 N/A 表示空
    participants: '',
    remark: '',
    startDate: '2026-03-01',
    endDate: '2026-09-30',
    dateRange: ['2026-03-01', '2026-09-30'],
    // size 5MB 超过 maxSize(2MB) → 全表校验时 maxSize 规则报错
    attachments: [{ fileName: '调校记录.zip', fileUrl: 'https://example.com/demo/tiaojiao.zip', key: 'https://example.com/demo/tiaojiao.zip', size: 5242880 }],
    images: [],
  },
  {
    name: '渠道运营项目',
    owner: 'G0003', // 有效工号（另一员工）
    participants: 'G0002,G0004',
    remark: '重点区域推广',
    startDate: '2026-05-10',
    endDate: '2026-05-10',
    // diff 模式：起止相同 → 双输入框渲染只显示一个值
    dateRange: ['2026-05-10', '2026-05-10'],
    attachments: [],
    // LtsImageCellRender 的 isString 模式：单元格值为图片 URL 字符串
    images: SINGLE_IMG,
  },
  {
    name: '海外工厂项目',
    owner: 'G0004',
    participants: '',
    remark: '',
    // 起始日期缺失 → 全表校验时 twoInputReruired 必填规则报错
    startDate: '',
    endDate: '2026-12-31',
    dateRange: ['', '2026-12-31'],
    attachments: [],
    // LtsImageCellRender 的 isObject 模式：单元格值为单个 { fileUrl, fileName } 对象
    images: { fileUrl: WIREFRAME_IMG, fileName: '工厂布局图' },
  },
]

// 集成表格的列定义：每列注释标注对应的 LtsAGComponents 组件
export const CELLS_COLUMN_DEFS = [
  { headerName: '#', valueGetter: 'node.rowIndex + 1', width: 60, pinned: 'left' },
  {
    headerName: '项目名称',
    field: 'name',
    width: 140,
    pinned: 'left',
    // LtsHeaderRender：表头自定义渲染（字符串 tips）
    headerComponent: 'LtsHeaderRender',
    headerComponentParams: {
      // h 由 LtsHeaderRender 传入（$createElement），headerRenderTips 需要它渲染 JSX
      headerRender: (h, params) => headerRenderTips(h, params, '普通文本展示列（不可编辑）'),
    },
  },
  {
    headerName: '负责人',
    field: 'owner',
    width: 180,
    editable: true,
    // LtsEmployeeNoCellRender：工号单选渲染（自动请求员工信息渲染 UserCard）
    cellRenderer: 'LtsEmployeeNoCellRender',
    // LtsInputEditorRender：行内文本编辑（输入工号后失焦触发渲染刷新 + 校验）
    cellEditor: 'LtsInputEditorRender',
    cellEditorParams: { props: { maxLength: 20 } },
    ltsEmployeeNoParams: { isNA: true },
    // LtsHeaderRender：数组 tips（多行提示列表）
    headerComponent: 'LtsHeaderRender',
    headerComponentParams: {
      // h 由 LtsHeaderRender 传入（$createElement）
      headerRender: (h, params) => headerRenderTips(h, params, [
        '输入工号后自动匹配员工信息（demo 约定：G + 3~6 位数字有效，如 G0001）',
        '输入无效工号（如 X9999）时单元格校验报错',
        'N/A 表示空值',
      ]),
    },
    ltsExtends: {
      showHeaderRequiredIcon: true, // 表头必填 * 标识
      rules: [{ validator: employeeNoLegal }],
    },
  },
  {
    headerName: '协作人',
    field: 'participants',
    width: 220,
    editable: true,
    // LtsMulEmployeeNoCellRender：多工号渲染（UserCardList）
    cellRenderer: 'LtsMulEmployeeNoCellRender',
    // LtsInputEditorRenderModal：弹窗文本编辑（逗号分割多工号）
    cellEditor: 'LtsInputEditorRenderModal',
    cellEditorParams: { props: { maxLength: 200 } },
    ltsEmployeeNoParams: { dataType: 'string' },
  },
  {
    headerName: '起止日期',
    field: 'dateRange',
    width: 210,
    editable: true,
    // LtsTwoInputCellRender / LtsTwoInputEditorRender：双输入框渲染与编辑
    cellRenderer: 'LtsTwoInputCellRender',
    cellEditor: 'LtsTwoInputEditorRender',
    // 单元格值（数组）自动同步到 startDate / endDate 两个字段
    // separatorSlot：自定义分隔符（支持字符串或返回 vnode 的函数），不配置时默认显示箭头图标
    // diff：起止日期相同时只显示一个值
    ltsTwoInputParams: { field: ['startDate', 'endDate'], separatorSlot: '~', diff: true },
    ltsExtends: { rules: [{ validator: twoInputReruired }] },
  },
  {
    headerName: '备注',
    field: 'remark',
    width: 220,
    editable: true,
    // LtsInputCellRender：文本渲染（\n 自动换行展示）
    cellRenderer: 'LtsInputCellRender',
    // LtsInputEditorRender：行内 textarea 编辑（Enter 换行、粘贴自动截断）
    cellEditor: 'LtsInputEditorRender',
    cellEditorParams: { props: { maxLength: 100 } },
  },
  {
    headerName: '附件',
    field: 'attachments',
    width: 260,
    editable: true,
    // LtsUploaderCellRender：附件渲染（按文件类型展示图标，点击预览）
    cellRenderer: 'LtsUploaderCellRender',
    // LtsUploaderEditorRender：弹窗上传编辑（mock 上传接口，600ms 延迟）
    cellEditor: 'LtsUploaderEditorRender',
    cellEditorParams: {
      title: '上传项目附件',
      upload: { props: { ...UPLOAD_LIMITS } },
    },
    ltsExtends: {
      rules: [
        uploaderLegal.maxCount(UPLOAD_LIMITS.maxCount),
        uploaderLegal.accept({ accept: UPLOAD_LIMITS.accept, acceptType: 'pdf / doc / xlsx / txt / zip' }),
        uploaderLegal.maxSize(UPLOAD_LIMITS.maxSize),
      ],
    },
  },
  {
    headerName: '效果图',
    field: 'images',
    width: 180,
    // LtsImageCellRender：图片渲染（值支持字符串 / 对象 / 数组，此处为数组）
    cellRenderer: 'LtsImageCellRender',
    cellRendererParams: {
      width: 44,
      height: 44,
      mode: 'row', // 横向排列
      format: { fileUrl: 'fileUrl', fileName: 'fileName' },
    },
  },
]

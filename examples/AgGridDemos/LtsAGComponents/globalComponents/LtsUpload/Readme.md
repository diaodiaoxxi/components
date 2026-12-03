## LtsUpload

该组件仅仅是对 antd-vue (geely-design) 中的 a-upload 组件的简单封装。主要目的是修改 a-upload 的样式，以适应 PMS 的设计规范


## **注意⚠️**
**该组件为基础组件，长期看是需要移到基础组件库中。尽量不要在该组件中耦合业务逻辑**

## API
与 antd-vue 的 a-upload 的 API 基本相同，不同点在于：
- 增加了 v-model 双向绑定:
  - antd-vue 的 a-upload 使用 fileList 属性和 change 事件实现受控。
  - 该组件新增了 v-model，仅仅是基于 Vue 的 model 语法糖对 fileList 属性和 change 事件的封装
    - model 选项为： model: { prop: 'fileList', event: 'file-list-updated' }。
  - 原有的 fileList 属性和 change 事件仍然可以使用。
- 替换了 a-upload 默认的 xhr 上传实现，改为项目 @/utils/request 封装的 axios 进行上传
  - 因此享受项目通用的拦截器等配置，在使用 lts-upload 时不需要再重复配置。例如 Authorization 头不用再重复添加
  - 各个事件传递出的 file 参数不再有 xhr 字段
- 默认的上传按钮
  - 原组件的需要传递一个 button 组件到默认插槽，该组件渲染一个默认的 a-button，并可通过 ```uploadBtnText``` 属性置顶按钮文案
- 新增的 Props
  - tips
    - 提示语
  - maxCount
    - 文件数量最大值
  - maxSize
    - 文件 size 最大值
  - readonly
    - 只读模式，仅展示 fileList
- 删除的 Props
  - supportServerRender
  - prefixCls
  - previewFile
    - 文件预览逻辑目前是固定的
  - listType
   - 上传列表的样式目前仅一种，因此不需要该字段
- 新增的事件
  - max-size-exceed
    - 文件达到最大 size 限制，此时该文件不会被组件接收
    - 参数:
      ```
      {
        file: File
        maxSize: 1024,
        formattedMaxSize: '1KB',
        fileList: File[]
      }
      ```
  - max-count-exceed
    - 文件达到最大数量限制，此时该文件不会被组件接收
    - 参数:
      ```
      {
        file: File
        maxCount: 5,
        fileList: File[]
      }
      ```
- 样式
  - 文件列表只有一种样式
  - 目前暂不支持 video 类型（video 类型按照 unknown 类型对待）

- 拖拽上传目前还未支持

- TODO
  - 支持拖拽上传
  - 考虑是否要对于外界通过 v-model / fileList 传入的文件对象，也进行校验 ，maxSize 和 maxCount，对于未通过校验的文件，将会被过滤掉，如果有文件被过滤掉，会立即触发一次 ```file-list-updated``` 事件以更新 v-model 绑定
    - 目前先假设外界传入的 v-model / fileList 是符合要求的，这种假设符合绝大多数正常场景
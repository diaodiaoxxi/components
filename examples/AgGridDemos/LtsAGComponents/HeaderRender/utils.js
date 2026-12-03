import { isString, isArray, isObject } from '../utils/type'
// import il8n from '@/lang/lang'

// h 由调用方传入的 $createElement（修复 JSX 中 h 未声明的问题）
function renderTitle(h, params) {
  const title = params.displayName
  const { showHeaderRequiredIcon } = params?.column?.colDef?.ltsExtends ?? {}
  return (
    <span class="mr8">
      {title}
      {showHeaderRequiredIcon && (
        <span style="display: hidden" class="lts-ag-header-cell-required-icon" aria-hidden="true">
          *
        </span>
      )}
    </span>
  )
}

/**
 * h createElement（由 LtsHeaderRender 模板传入 $createElement）
 * params ag注入参数
 * config tips提示内容 支持字符串，数组类型
 * isEdit false 则编辑态下不暂时tips
 */
export function headerRenderTips(h, params, config, { isEdit = true } = {}) {
  if (!isEdit) return renderTitle(h, params)
  const title = params.displayName
  // toolTips为空
  if (!config) {
    return renderTitle(h, params)
  }
  if (isString(config)) {
    return (
      <span title={title}>
        {renderTitle(h, params)}
        <a-tooltip placement="topLeft" overlayStyle={{ maxWidth: '500px' }} title={config}>
          <a-icon type="info-circle" class="circle" />
        </a-tooltip>
      </span>
    )
  }
  function renderList(list, level) {
    return list.map(item => {
      if (isString(item)) return <li>{item}</li>
      if (isObject(item)) {
        const { title, children } = item
        return (
          <li>
            <div>{title}</div>
            {children && children.length > 0 && (
              <ul style={{ paddingLeft: `${(level - 2) * 12}px` }}>{renderList(children, ++level)}</ul>
            )}
          </li>
        )
      }
    })
  }
  if (isArray(config)) {
    const title = params.displayName
    return (
      <span title={title}>
        {renderTitle(h, params)}
        <a-popover
          placement="topLeft"
          destroyTooltipOnHide
          overlayStyle={{ maxWidth: '500px' }}
          scopedSlots={{
            content: () => {
              return (
                <div>
                  <ul
                    style={{
                      color: 'rgba(0, 0, 0, 0.50)',
                      'list-style-type': config.length > 1 ? 'decimal' : 'none',
                      'padding-left': config.length > 1 ? '16px' : '0px',
                    }}
                  >
                    {renderList(config, 1)}
                  </ul>
                </div>
              )
            },
          }}
        >
          <a-icon type="info-circle" class="circle" />
        </a-popover>
      </span>
    )
  }
}

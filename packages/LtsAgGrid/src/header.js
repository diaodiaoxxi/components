import { HeaderComp } from '@ag-grid-community/core/dist/esm/es6/headerRendering/cells/column/headerComp'
import { RefSelector } from '@ag-grid-community/core'
import isString from 'lodash/isString'
import Vue from 'vue'

/**
 * 对 ag-grid 的 HeaderComp 的简单封装，增加了一个必填项的标记
 */
export class LtsHeaderComp extends HeaderComp {
  static TEMPLATE = `
  <div class="ag-cell-label-container" role="presentation">
      <span ref="eMenu" class="ag-header-icon ag-header-cell-menu-button" aria-hidden="true"></span>
      <div ref="eLabel" class="ag-header-cell-label" role="presentation">
          <span ref="ePreTextSlot"  class="lts-ag-header-cell-text-before"></span>
          <span ref="eText" class="ag-header-cell-text"></span>
          <span ref="eRequiredIcon" style="display: hidden" class="lts-ag-header-cell-required-icon" aria-hidden="true">*</span>
          <span ref="ePostTextSlot" class="lts-ag-header-cell-text-after"></span>
          <span ref="eFilter" class="ag-header-icon ag-header-label-icon ag-filter-icon" aria-hidden="true"></span>
          <ag-sort-indicator ref="eSortIndicator"></ag-sort-indicator>
      </div>
  </div>
  `

  /**
   * RefSelector 本来是个装饰器，但是整个工程没有引入编译装饰器的 babel 插件，考虑贸然引入可能引发其他问题，所以这里直接当普通函数调用了
   * @type {HTMLSpanElement}
   */
  eRequiredIcon = RefSelector('eRequiredIcon')(Object.getPrototypeOf(this), 'eRequiredIcon')

  preTextVM = null
  postTextVM = null
  proxyedParams = null

  _proxyParams(params) {
    const result = {
      ...params,
      api: params.context?.compInstance?.proxedApi ?? params.api,
    }
    if (!isString(result.template)) {
      result.template = LtsHeaderComp.TEMPLATE
    }
    return result
  }
  _renderRequiredIcon(params) {
    if (this.eRequiredIcon) {
      const { column } = params
      let showRequired = column.getColDef()?.ltsExtends?.showHeaderRequiredIcon ?? false
      if (typeof showRequired === 'function') {
        showRequired = showRequired(params)
      }
      let display = ''
      if (!showRequired) {
        display = 'none'
      }
      this.eRequiredIcon.style.display = display
    }
  }
  _createSlotVM(params, component) {
    const ComponentConstructor = Vue.extend({
      ...component,
      mixins: [
        ...(component.mixins ?? []),
        {
          data: () => {
            return {
              params: Object.freeze(params),
            }
          },
        },
      ],
    })
    return new ComponentConstructor()
  }
  _renderSlots(params) {
    const { column } = params
    const ltsExtends = column.getColDef()?.ltsExtends
    const headerPreTextComponent = ltsExtends?.headerPreTextComponent
    const headerPostTextComponent = ltsExtends?.headerPostTextComponent
    const rootDom = this.getGui()
    if (headerPreTextComponent) {
      const preTextSlotDom = rootDom.querySelector('[ref="ePreTextSlot"]')
      if (!preTextSlotDom) {
        return
      }
      if (headerPreTextComponent instanceof HTMLElement) {
        preTextSlotDom.appendChild(headerPreTextComponent)
      } else {
        this.preTextVM = this._createSlotVM(params, headerPreTextComponent)
        const vmDom = this.preTextVM.$mount()
        preTextSlotDom.appendChild(vmDom.$el)
      }
    }
    if (headerPostTextComponent) {
      const postTextSlotDom = rootDom.querySelector('[ref="ePostTextSlot"]')
      if (!postTextSlotDom) {
        return
      }
      if (headerPostTextComponent instanceof HTMLElement) {
        postTextSlotDom.appendChild(headerPostTextComponent)
      } else {
        this.postTextVM = this._createSlotVM(params, headerPostTextComponent)
        const vmDom = this.postTextVM.$mount()
        postTextSlotDom.appendChild(vmDom.$el)
      }
    }
  }
  _refreshSlots(params) {
    const freezeedParams = Object.freeze(params)
    if (this.preTextVM?.refresh) {
      this.preTextVM.refresh(freezeedParams)
    }
    if (this.postTextVM?.refresh) {
      this.postTextVM.refresh(freezeedParams)
    }
  }
  _shouldRedraw(proxyedParams) {
    const newColDef = proxyedParams.column?.getColDef()
    const oldColDef = this.proxyedParams?.column?.getColDef()
    if (newColDef?.ltsExtends?.headerPreTextComponent !== oldColDef?.ltsExtends?.headerPreTextComponent) {
      return true
    }
    if (newColDef?.ltsExtends?.headerPostTextComponent !== oldColDef?.ltsExtends?.headerPostTextComponent) {
      return true
    }
    return false
  }
  init(params) {
    const proxyedParams = this._proxyParams(params)
    super.init(proxyedParams)
    this.proxyedParams = proxyedParams
    this._renderRequiredIcon(proxyedParams)
    this._renderSlots(proxyedParams)
  }
  refresh(params) {
    const proxyedParams = this._proxyParams(params)
    if (this._shouldRedraw(proxyedParams)) {
      // retrun false tell ag-grid to redraw header
      return false
    }
    const result = super.refresh(proxyedParams)
    this.proxyedParams = proxyedParams
    this._renderRequiredIcon(proxyedParams)
    this._refreshSlots(proxyedParams)
    return result
  }
  destroy() {
    super.destroy()
    if (this.preTextVM) {
      this.preTextVM.$destroy()
      this.preTextVM = null
    }
    if (this.postTextVM) {
      this.postTextVM.$destroy()
      this.postTextVM = null
    }
  }
}

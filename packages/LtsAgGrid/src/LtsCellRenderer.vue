<template>
  <div
    ref="wrapperDivRef"
    :class="cellClass"
    @mouseenter="_handleMouseEnter"
    @mouseleave="_handleMouseLeave"
  >
    <VTooltip
      v-if="mouseover && tooltipMessage"
      placement="auto"
      ref="tooltipRef"
      :shown="showTooltipState"
      :triggers="[]"
      :boundary="getOverflowBoundary()"
      :prevent-overflow="true"
      :distance="10"
      class="lts-cell-renderer-tooltip"
      :popperClass="tooltipClass"
      :arrow-padding="10"
      :delay="0"
      shift
      shift-cross-axis
    >
      <template #popper>
        <div style="word-wrap: break-word">{{ tooltipMessage }}</div>
      </template>
      <div class="tooltip-proxy-box"></div>
    </VTooltip>
    <div class="lts-cell-renderer-scroll-box" ref="scrollBox">
      <template v-if="userCellRenderer && params">
        <component :is="userCellRenderer" ref="userCellRendererVm"></component>
      </template>
      <template v-else-if="agCellRendererInstance"></template>
      <template v-else>
        {{ value }}
      </template>
    </div>
  </div>
</template>
<script>
// 注意：本组件库基于 Vue 2.6（无 ESM 命名导出），nextTick 需从 Vue.default 上取
import Vue from "vue";
import _ from "lodash";
import { Tooltip } from "floating-vue";
import { searchForComponent } from "./helper";
let globalTooltipId = 0;
export default {
  name: "LtsCellRenderer",
  components: {
    VTooltip: Tooltip,
  },
  inject: ["getAgGridWrapperDom"],
  data() {
    return {
      mouseover: false,
      showTooltipState: false,
      vNodes: null,
      /**
       * @type {'error' | 'success'}
       */
      validateState: "",
      validateMessage: "",
      value: "",
      /**
       * @type {import('vue').Component}
       */
      userCellRenderer: null,
      /**
       * @type {import('@ag-grid-community/core').ICellRendererComp}
       */
      agCellRendererInstance: null,
      toolTipMessageForRender: "",
      tooltipId: globalTooltipId++,
      // 是否换行
      wrap: null,
      // 自定义的校验溢出函数
      checkOverflowFunc: null,
    };
  },
  provide() {
    return {
      agCellRendererContext: {
        setWrap: (val) => {
          this.wrap = val;
        },
        setCheckOverflow: (val) => {
          this.checkOverflowFunc = val;
        },
      },
    };
  },
  computed: {
    cellClass: function() {
      // 是否换行
      const wrap = this.wrap ?? this.params.colDef?.ltsExtends?.wrap;
      const finalWrap = _.isFunction(wrap) ? wrap(this.params) : wrap;
      return {
        "lts-ag-cell-value": true,
        "lts-ag-cell-value-error": this.validateState === "error",
        "lts-ag-cell-value-wrap": finalWrap,
      };
    },
    showValidateTooltip: function() {
      return this.validateState === "error";
    },
    tooltipMessage: function() {
      return this.validateState === "error"
        ? this.validateMessage
        : this.toolTipMessageForRender;
    },
    tooltipClass: function() {
      return (
        `${this._getTooltipPopupClassId()} lts-ag-cell-renderer-tooltip` +
        (this.showValidateTooltip ? ` lts-ag-cell-renderer-tooltip-error` : "")
      );
    },
  },
  watch: {
    tooltipMessage: {
      handler: function(value, oldValue) {
        this._onTooltipResize();
      },
    },
  },
  created() {
    const params = (this.params = this._renderParams(this.params));
    const userCellRenderer = this.params.colDef?.cellRendererParams?.ltsExtends
      ?.userCellRenderer;
    let userCellRendererComponent = null;
    if (typeof userCellRenderer === "object") {
      userCellRendererComponent = userCellRenderer;
    } else if (_.isString(userCellRenderer)) {
      const component = searchForComponent(this, userCellRenderer);
      if (component) {
        userCellRendererComponent = component;
      }
    }
    if (userCellRendererComponent) {
      this.userCellRenderer = Vue.extend({
        ...userCellRendererComponent,
        mixins: [
          ...(userCellRendererComponent.mixins ?? []),
          {
            data: () => {
              return {
                params,
              };
            },
          },
        ],
      });
    }
    const AgCellRenderer = this.params.colDef?.cellRendererParams?.ltsExtends
      ?.agCellRenderer;
    if (AgCellRenderer) {
      this.agCellRendererInstance = this.params.api.context.createBean(
        new AgCellRenderer(),
      );
      this._postCellRendererInstantiated(this.agCellRendererInstance, true);
    }
  },
  mounted() {
    if (this.agCellRendererInstance) {
      const gui = this.agCellRendererInstance.getGui();
      this.$refs.scrollBox.appendChild(gui);
    } else if (this.$refs.userCellRendererVm) {
      this._postCellRendererInstantiated(this.$refs.userCellRendererVm);
    }
  },
  deactivated() {
    this._hideTooltip();
  },
  beforeDestroy() {
    this._hideTooltip();
  },
  methods: {
    // 返回表格包裹容器作为 tooltip 溢出边界（不以 $ 开头，避免与 Vue 原型方法冲突）
    getOverflowBoundary() {
      return this.getAgGridWrapperDom() || document.body;
    },
    _onTooltipResize() {
      Vue.nextTick(() => {
        // eslint-disable-next-line no-unused-expressions
        this.$refs.tooltipRef?.onResize?.();
      });
    },
    _getTooltipPopupClassId() {
      return `__lts_ag_cell_renderer_tooltip_${this.tooltipId}`;
    },
    _checkParams(params) {
      return Boolean((params ?? this.params)?.context);
    },
    _handleMouseEnter(event) {
      this.mouseover = true;
      if (!this._checkParams()) {
        return;
      }
      this._refreshTooltip(this.$refs.scrollBox);
    },
    _getShowTooltipType(params) {
      // 全局定义
      const showTooltipType = this.params?.context?.ltsExtendsOptions
        ?.showTooltipType;
      // columnsDef 优先级高
      const selfShowTooltipType = this.params?.colDef?.ltsExtends
        ?.showTooltipType;
      const tooltipType =
        selfShowTooltipType !== undefined
          ? selfShowTooltipType
          : showTooltipType;
      if (_.isFunction(tooltipType)) {
        return tooltipType(params);
      } else {
        return tooltipType;
      }
    },
    _refreshTooltip(overflowElem) {
      if (this.showValidateTooltip) {
        this.showTooltipState = true;
      } else {
        const showTooltipType = this._getShowTooltipType(this.params);
        if (showTooltipType === "overflow") {
          this.showTooltipState = this._checkOverflow(overflowElem);
        } else if (showTooltipType === "always") {
          this.showTooltipState = true;
        }
      }
      this.toolTipMessageForRender = this._getOverflowTooltip(overflowElem);
    },
    _hideTooltip() {
      this.showTooltipState = false;
    },
    _getTooltipPopupDomNode() {
      return document.querySelector(`.${this._getTooltipPopupClassId()}`);
    },
    _handleMouseLeave(event) {
      // 如果 leave 到了 tooltip 中，则不隐藏
      if (event.relatedTarget) {
        const tooltipPopupDomNode = this._getTooltipPopupDomNode();
        if (
          tooltipPopupDomNode &&
          this._checkContains(tooltipPopupDomNode, event.relatedTarget)
        ) {
          const handler = (e) => {
            this._handleTooltipMouseLeave(e, handler);
          };
          tooltipPopupDomNode.addEventListener("mouseleave", handler);
          return;
        }
      }
      this.mouseover = false;
      this.showTooltipState = false;
    },
    _handleTooltipMouseLeave(event, handler) {
      event.currentTarget.removeEventListener("mouseleave", handler);
      // 如果 leave 到了 cell 中，则不隐藏
      if (event.relatedTarget) {
        if (
          this._checkContains(this.$refs.wrapperDivRef, event.relatedTarget)
        ) {
          return;
        }
      }
      this.mouseover = false;
      this.showTooltipState = false;
    },
    _checkContains(parent, target) {
      return parent && parent.contains(target);
    },
    /**
     * checkOverflow
     * all 垂直+水平移除
     * vertical 垂直溢出校验
     * 默认不传 水平校验
     * function(overflowElem) 自定义
     */
    _checkOverflow(overflowElem) {
      const checkOverflow = this.params?.colDef?.ltsExtends?.checkOverflow;
      if (this.userCellRenderer && _.isFunction(this.checkOverflowFunc)) {
        return this.checkOverflowFunc(overflowElem);
      } else if (this.agCellRendererInstance) {
        return false;
      } else if (_.isFunction(checkOverflow)) {
        return checkOverflow(overflowElem);
      } else if (checkOverflow === "all") {
        return (
          overflowElem.scrollWidth > overflowElem.clientWidth ||
          overflowElem.scrollHeight > overflowElem.clientHeight
        );
      } else if (checkOverflow === "vertical") {
        return overflowElem.scrollHeight > overflowElem.clientHeight;
      } else {
        return overflowElem.scrollWidth > overflowElem.clientWidth;
      }
    },
    _getOverflowTooltip(overflowElem) {
      if (this.userCellRenderer || this.agCellRendererInstance) {
        return (
          this.$refs.userCellRendererVm?.getTooltipText?.() ??
          overflowElem?.textContent.trim() ??
          ""
        );
      } else {
        return this.value;
      }
    },
    /**
     * @param {import('./typeDefs').LtsCellRendererParams} params
     */
    _renderParams(params) {
      if (!this._checkParams(params)) {
        return params;
      }
      this.params.context.compInstance.proxeEventApi({ api: params.api });
      this.value = params.valueFormatted ?? params.value;
      const cellNodeData = params.context.cellService.getCellNodeData(
        params.node,
        params.column,
      );
      if (cellNodeData) {
        this.validateState = cellNodeData.validateState ?? "";
        this.validateMessage = cellNodeData.validateMessage ?? "";
      } else {
        this.validateState = "";
        this.validateMessage = "";
      }
      const validateParams = _.omitBy(
        {
          validateState: this.validateState,
          validateMessage: this.validateMessage,
        },
        (i) => !i,
      );
      return Object.freeze({
        ...params,
        ...validateParams,
        api: params.context.gridApi,
      });
    },
    _postCellRendererInstantiated(cellRenderer, isAg) {
      this._proxyMethods(cellRenderer);
      if (isAg) {
        if (cellRenderer && _.isFunction(cellRenderer.init)) {
          if (!this._checkParams()) {
            return;
          }
          // 调用 ICellEditorComp 的 init 方法
          cellRenderer.init(this.params);
        }
      }
    },
    /**
     * @param {import('./typeDefs').LtsCellRendererParams} params
     */
    refresh(params) {
      this.params = this._renderParams(params);
      if (this.mouseover) {
        this._refreshTooltip(this.$refs.scrollBox);
      }
      const cellRenderer =
        this.agCellRendererInstance ?? this.$refs.userCellRendererVm;
      if (_.isFunction(cellRenderer?.refresh)) {
        cellRenderer.refresh(this.params);
      }
    },
    /**
     * 代理 ICellRendererComp 的方法
     */
    _proxyMethods(cellRenderer) {
      ["destroy"].forEach((i) => {
        if (cellRenderer && _.isFunction(cellRenderer[i])) {
          Object.defineProperty(this, i, {
            value: (...args) => {
              const result = cellRenderer[i].apply(cellRenderer, args);
              return result;
            },
          });
        }
      });
    },
  },
};
</script>
<style scoped lang="less">
.lts-ag-cell-value {
  position: relative;
}
.lts-cell-renderer-tooltip,
.tooltip-proxy-box {
  position: absolute;
  left: 0;
  top: 0;
  padding: inherit;
  width: 100%;
  height: 100%;
  pointer-events: none;
  background-color: transparent;
}
</style>

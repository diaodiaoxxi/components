<template>
  <div
    ref="wrapperDivRef"
    :class="cellClass"
    @mouseenter="_handleMouseEnter"
    @mouseleave="_handleMouseLeave"
  >
    <VTooltip
      placement="auto"
      ref="tooltipRef"
      :shown="showTooltipState && mouseover"
      :triggers="[]"
      :boundary="getOverflowBoundary()"
      :prevent-overflow="true"
      :distance="10"
      class="lts-editor-tooltip-target"
      :popperClass="tooltipClass"
      :arrow-padding="10"
      :hideTriggers="[]"
      :delay="0"
      shift
      shift-cross-axis
    >
      <template #popper>
        <div>{{ validateMessage }}</div>
      </template>
      <template v-if="userCellEditor && params">
        <component :is="userCellEditor" ref="userCellEditorVm"></component>
      </template>
      <template v-else-if="agCellEditorInstance"></template>
      <template v-else> ERROR: no editor provided </template>
    </VTooltip>
  </div>
</template>
<script>
import _ from "lodash";
// 注意：本组件库基于 Vue 2.6（无 ESM 命名导出），nextTick 需从 Vue.default 上取
import Vue from "vue";
import { Tooltip } from "floating-vue";
import { searchForComponent } from "./helper";
let globalTooltipId = 0;
const UserCellEditorWrapper = Vue.component("UserCellEditorWrapper", {
  props: {
    /**
     * @type {import('vue').Component | string}
     */
    component: {},
    /**
     * @type {import('./typeDefs').LtsCellEditorParams>}
     */
    params: {},
  },
  render(h) {
    const params = this.$props.params;
    return h(this.$props.component, {
      ref: "userCellEditorInstance",
      props: {
        params,
      },
    });
  },
  methods: {
    getUserCellEditorInstance() {
      return this.$refs.userCellEditorInstance;
    },
  },
});
export default {
  name: "LtsCellEditor",
  components: {
    UserCellEditorWrapper,
    VTooltip: Tooltip,
  },
  inject: ["getAgGridWrapperDom"],
  data() {
    return {
      mouseover: false,
      showTooltipState: false,
      /**
       * @type {import('./typeDefs').LtsCellEditorParams>}
       */
      params: {},
      vNodes: null,
      /**
       * @type {'error' | 'success'}
       */
      validateState: "",
      validateMessage: "",
      /**
       * @type {import('vue').ComponentPublicInstance}
       */
      userCellEditorInstance: null,
      /**
       * @type {import('vue').Component}
       */
      userCellEditor: null,
      /**
       * @type {import('@ag-grid-community/core').ICellEditorComp}
       */
      agCellEditorInstance: null,
      displayedInGrid: false,
      disposeFnList: [],
      lastEditValue: undefined,
      tooltipId: globalTooltipId++,
    };
  },
  computed: {
    cellClass: function() {
      return {
        [`lts-ag-cell-editor-wrapper`]: true,
        [`lts-ag-cell-editor-wrapper-error`]: this.validateState === "error",
      };
    },
    tooltipClass: function() {
      return (
        `${this._getTooltipPopupClassId()} lts-ag-cell-editor-tooltip` +
        (this.validateState === "error"
          ? ` lts-ag-cell-editor-tooltip-error`
          : "")
      );
    },
  },
  watch: {
    validateState: {
      handler: function(value, oldValue) {
        this.showTooltipState = value === "error";
      },
      immediate: true,
    },
    validateMessage: {
      handler: function(value, oldValue) {
        this._onTooltipResize();
      },
    },
  },
  created() {
    const userCellEditor = this.params.colDef?.cellEditorParams?.ltsExtends
      ?.userCellEditor;
    const params = this.params;
    let userCellEditorComponent = null;
    if (typeof userCellEditor === "object") {
      userCellEditorComponent = userCellEditor;
    } else if (_.isString(userCellEditor)) {
      const component = searchForComponent(this, userCellEditor);
      if (component) {
        userCellEditorComponent = component;
      }
    }
    if (userCellEditorComponent) {
      this.userCellEditor = Vue.extend({
        ...userCellEditorComponent,
        mixins: [
          ...(userCellEditorComponent.mixins ?? []),
          {
            data: () => {
              return {
                params: Object.freeze({
                  ...params,
                  api: params.context.gridApi,
                }),
              };
            },
          },
        ],
      });
    }

    const AgCellEditor = this.params.colDef?.cellEditorParams?.ltsExtends
      ?.agCellEditor;
    if (AgCellEditor) {
      this.agCellEditorInstance = this.params.api.context.createBean(
        new AgCellEditor(),
      );
      this._postCellEditorInstantiated(this.agCellEditorInstance, true);
    }
  },
  mounted() {
    if (this.agCellEditorInstance) {
      const gui = this.agCellEditorInstance.getGui();
      this.$refs.tooltipRef.$el.appendChild(gui);
    } else if (this.$refs.userCellEditorVm) {
      this._postCellEditorInstantiated(this.$refs.userCellEditorVm);
    }
    this._validate(this.params.value);
  },
  deactivated() {
    this._hideTooltip();
  },
  beforeDestroy() {
    this._hideTooltip();
    this.lastEditValue = undefined;
    this.disposeFnList.forEach((i) => {
      if (_.isFunction(i)) {
        i();
      }
    });
  },
  methods: {
    // 返回表格包裹容器作为 tooltip 溢出边界（与 LtsCellRenderer 同名方法保持一致，
    // 模板调用 getOverflowBoundary()；不以 $ 开头，避免与 Vue 原型方法冲突）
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
      return `__lts_ag_cell_editor_tooltip_${this.tooltipId}`;
    },
    _hideTooltip() {
      this.showTooltipState = false;
    },
    _postCellEditorInstantiated(cellEditor, isAg) {
      this._proxyMethods(cellEditor);
      if (isAg) {
        if (cellEditor && _.isFunction(cellEditor.init)) {
          // 调用 ICellEditorComp 的 init 方法
          cellEditor.init(this.params);
        }
      }
      if (_.isFunction(cellEditor.onValueChanged)) {
        this.disposeFnList.push(
          cellEditor.onValueChanged((newValue) => {
            this.lastEditValue = newValue;
            this._validate(newValue);
          }),
        );
      }
    },
    _handleMouseEnter() {
      this.mouseover = true;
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
    },
    _checkContains(parent, target) {
      return parent && parent.contains(target);
    },
    _validate(value) {
      this.params.context.validateService.validate(
        {
          node: this.params.node,
          column: this.params.column,
          data: this.params.data,
          value: this.params.value,
          oldValue: this.lastEditValue, // 即上一次 ValueChanged 的值
          newValue: value,
          context: this.params.context,
          trigger: "editorChanged",
        },
        (errors, fields) => {
          this.validateState = errors ? "error" : "success";
          this.validateMessage = errors ? errors[0].message : "";
        },
      );
    },
    /**
     * 代理 ICellEditorComp 的方法
     */
    _proxyMethods(cellEditor) {
      [
        "getValue",
        "isPopup",
        "getPopupPosition",
        "isCancelBeforeStart",
        "isCancelAfterEnd",
        "focusIn",
        "focusOut",
        "afterGuiAttached",
        "destroy",
        "refresh",
      ].forEach((i) => {
        if (cellEditor && _.isFunction(cellEditor[i])) {
          Object.defineProperty(this, i, {
            value: (...args) => {
              const result = cellEditor[i].apply(cellEditor, args);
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
.lts-ag-cell-editor-wrapper {
  height: 100% !important;
  width: 100% !important;
  overflow: hidden;
  .lts-editor-tooltip-target {
    height: 100% !important;
    width: 100% !important;
  }
  &.lts-ag-cell-editor-wrapper-error {
    --ag-input-focus-box-shadow: 0 0 0 0 transparent;
    --ag-input-focus-border-color: var(--lts-grid-error-border-color);
    --ag-input-border-color: var(--lts-grid-error-border-color);
  }
}
</style>

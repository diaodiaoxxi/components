/**
 * demo 环境装配脚本：为 LtsAGComponents 补齐 pms 里的全局环境依赖
 * - ant-design-vue 组件库（替代 pms 私有包 geely-design-vue）
 * - $utils（类型判断聚合）/ $getContainer（弹层挂载容器）
 * - v-enter-new-line / v-paste-to-parse 指令（pms 由外部包全局注册，此处本地实现）
 * - 全局组件：UserCard / UserCardList / ImageV / LtsUpload
 */
import Vue from "vue";
import Antd from "ant-design-vue";
import "ant-design-vue/dist/antd.css";
import { DataOfType } from "./utils/type";
import UserCard from "./globalComponents/UserCard/index.vue";
import UserCardList from "./globalComponents/UserCard/UserCardList.vue";
import ImageV from "./globalComponents/ImageV/index.vue";
import LtsUpload from "./globalComponents/LtsUpload/index.vue";
import "./style.less";

// 注册 antd 全套组件（a-input/a-modal/a-popover/a-icon/a-tooltip/a-date-picker 等）
Vue.use(Antd);

// 类型判断工具（组件内 this.$utils.isString/isArray/isFunction 等）
Vue.prototype.$utils = DataOfType;
// 弹层/弹窗挂载容器（antd getContainer 约定）
Vue.prototype.$getContainer = () => document.body;

// 注册全局组件（与 pms 全局注册保持一致）
// 注意：UserCard 等仅在组件模板内以 <UserCard> 形式引用，Vue 模板解析对
// 全局注册（已 extend 成构造器）兼容，全局注册即可
Vue.component("UserCard", UserCard);
Vue.component("UserCardList", UserCardList);
Vue.component("ImageV", ImageV);
Vue.component("LtsUpload", LtsUpload);

// 注意：11 个 ag-grid 单元格组件（LtsEmployeeNoCellRender 等）【不能】在此全局注册！
// LtsCellRenderer 通过 searchForComponent 沿 $parent 链查 $options.components
// （原型链查找），全局注册的构造器会在第一层抢先命中；而内部用
// { ...component } 展开会丢失 render，导致渲染成空壳。
// 正确用法：在使用处（如 cells.vue）局部注册，保留组件原始选项对象。

/**
 * Enter 换行指令：阻止 keydown 冒泡到 ag-grid（避免 Enter 触发停止编辑），
 * 让 textarea 内按 Enter 正常换行
 */
Vue.directive("enter-new-line", {
  inserted(el) {
    el.__enterNewLineHandler = (e) => {
      if (e.key === "Enter") {
        // 停止冒泡，ag-grid 收不到该事件
        e.stopPropagation();
      }
    };
    el.addEventListener("keydown", el.__enterNewLineHandler);
  },
  unbind(el) {
    el.removeEventListener("keydown", el.__enterNewLineHandler);
  },
});

/**
 * 粘贴解析指令：粘贴时规范化换行符（\r\n → \n），并按 maxLength 截断超长文本
 * 用法：v-paste-to-parse="{ maxLength: 100 }"
 */
Vue.directive("paste-to-parse", {
  inserted(el, binding) {
    el.__pasteToParseHandler = (e) => {
      const { maxLength } = binding.value ?? {};
      const text = e.clipboardData?.getData("text") || "";
      if (!text) return;
      // 规范化换行符
      let parsed = text.replace(/\r\n/g, "\n");
      if (maxLength > 0) {
        parsed = parsed.slice(0, maxLength);
      }
      e.preventDefault();
      // 以可撤销方式插入文本（保留浏览器撤销栈）
      document.execCommand("insertText", false, parsed);
    };
    el.addEventListener("paste", el.__pasteToParseHandler);
  },
  unbind(el) {
    el.removeEventListener("paste", el.__pasteToParseHandler);
  },
});

export default { UserCard, UserCardList, ImageV, LtsUpload };

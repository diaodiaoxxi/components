<template>
  <!-- 占位首页：examples/views 目录下的入口页（对应默认路由 /entry） -->
  <div style="padding: 24px; font-family: sans-serif">
    <h2>HUI 2.0 组件库 Demo</h2>
    <p style="color: #666">仓库中实际包含的组件示例：</p>
    <ul style="line-height: 2">
      <li><router-link to="/selectDemo">Select 下拉选择示例</router-link></li>
      <li><router-link to="/treeDemo">Tree 树形控件示例</router-link></li>
      <li><router-link to="/selectTreeDemo">SelectTree 树选择示例</router-link></li>
      <li><router-link to="/agGridDemo">LtsAgGrid 高性能表格示例</router-link></li>
      <li><router-link to="/Menu/src/base">Menu 菜单示例</router-link></li>
    </ul>
    <p style="color: #999">说明：Date / Table / TreeTable 组件源码未包含在本仓库中，对应路由为占位页。</p>
  </div>
</template>

<template>
  <div class="demo-ag-grid">
    <h2>AgGrid-demo</h2>
    <div class="demo-wrap">
      <router-link
        v-for="f in demos"
        :key="f.name"
        :to="`/agGridDemo/${f.name}`"
      >{{ f.description || f.name }}</router-link>
    </div>
    <router-view class="demo-content"></router-view>
  </div>
</template>
<script>
import demos from './_agGrid.json'

export default {
  name: 'AgGridDemos',
  data () {
    return {
      demos
    }
  }
}
</script>
<style lang="scss">
.demo-ag-grid,
.demo-ag-grid .demo-content {
  display: flex;
  flex-direction: column;
  align-items: center;
}
</style>

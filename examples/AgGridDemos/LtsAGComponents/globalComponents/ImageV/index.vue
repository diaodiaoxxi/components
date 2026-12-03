<!-- 简化版 ImageV 组件（pms 中为外部包全局组件，demo 本地实现） -->
<!-- 功能：缩略图展示 + hover 显示文件名 + 点击弹窗放大预览 -->
<template>
  <div class="lts-image-v" @click="visible = true">
    <a-tooltip :title="fileName">
      <img class="lts-image-v__thumb" :style="imgStyle" :src="url" :alt="fileName" />
    </a-tooltip>
    <!-- 点击放大预览 -->
    <div v-if="visible" class="lts-image-v__preview" @click="visible = false">
      <img :src="url" :alt="fileName" />
      <div class="lts-image-v__name">{{ fileName }}</div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ImageV',
  props: {
    url: {
      type: String,
      default: '',
    },
    fileName: {
      type: String,
      default: '',
    },
    width: {
      type: [String, Number],
      default: '100%',
    },
    height: {
      type: [String, Number],
      default: '100%',
    },
  },
  data() {
    return {
      visible: false,
    }
  },
  computed: {
    imgStyle() {
      return {
        width: typeof this.width === 'number' ? `${this.width}px` : this.width,
        height: typeof this.height === 'number' ? `${this.height}px` : this.height,
      }
    },
  },
}
</script>

<style lang="less" scoped>
.lts-image-v {
  display: inline-block;
  &__thumb {
    object-fit: cover;
    border-radius: 2px;
    cursor: zoom-in;
    background-color: #f5f5f5;
  }
  &__preview {
    position: fixed;
    left: 0;
    top: 0;
    right: 0;
    bottom: 0;
    z-index: 9999;
    background: rgba(0, 0, 0, 0.75);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: zoom-out;
    img {
      max-width: 80vw;
      max-height: 80vh;
      object-fit: contain;
    }
  }
  &__name {
    color: #fff;
    margin-top: 12px;
  }
}
</style>

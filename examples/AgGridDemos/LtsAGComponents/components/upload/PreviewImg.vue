<!--
组件参数说明
imgUrl: 要展示的图片地址
closeModal: 点击关闭按钮的回调
-->
<!-- 从 pms src/components/upload/PreviewImg.vue 拷贝（仅改 import 路径） -->
<template>
  <div class="geely_preview_img" @mousewheel="mousewheel">
    <div class="img_header">
      <span></span>
      <a @click="handleDownload">
        <a-icon class="btn" type="download" />
      </a>
      <a-icon @click="closeModal" class="btn mr12" type="close" />
    </div>
    <div class="img_box_wrap">
      <div class="img_box" id="imgBox" :style="{ transform: `scale(${curScale})` }">
        <img id="curImg" :src="imgItem.fileUrl" alt="" @load="imgReload" :style="style" />
      </div>
    </div>
    <div class="img_btn">
      <div class="btn_box">
        <p class="btn_small" @click="curScale > 0.2 ? zoomImg(1) : null">{{ $t('common.image.zoomOut') }}</p>
        <p class="btn_rotate" @click="rotateImg">{{ $t('common.image.rotate') }}</p>
        <p class="btn_big" @click="curScale < 2 ? zoomImg(2) : null">{{ $t('common.image.zoomIn') }}</p>
      </div>
    </div>
  </div>
</template>
<script>
import { downloadImg } from '../../utils/util'
export default {
  name: 'PreviewImg',
  props: {
    imgItem: {
      type: Object,
      default: () => {},
    },
    downloadFn: {
      type: Function,
    },
  },
  data() {
    this.downloadImg = downloadImg
    return {
      imgBoxWidth: 0, // 屏幕宽度
      imgBoxHeight: 0, // 屏幕高度
      imgWidth: 0, // 图片原始宽度
      imgHeight: 0, // 图片原始高度
      style: {}, // 图片样式
      curRotate: 0, // 当前旋转度数
      curScale: 1, // 当前缩放比例
    }
  },
  mounted() {
    // keydown事件
    document.addEventListener('keydown', this.closeModalOnEscape)
    // 屏幕变化函数
    window.addEventListener('resize', this.imgReload)
  },
  beforeDestroy() {
    // keydown事件
    document.removeEventListener('keydown', this.closeModalOnEscape)
    // 移除屏幕变化函数
    window.removeEventListener('resize', this.imgReload)
  },
  methods: {
    // 下载图片（外部传入下载函数优先）
    handleDownload() {
      const download = this.downloadFn ?? this.downloadImg
      download(this.imgItem.fileUrl, this.imgItem.fileName)
    },
    // ESC健 关闭弹框
    closeModalOnEscape(event) {
      // 检查是否按下 ESC 键（键码 27）
      if (event.keyCode === 27) {
        this.closeModal()
      }
    },
    // 关闭弹框
    closeModal() {
      this.$emit('close')
    },
    // 阻止弹框上的鼠标滚轮事件   防止底部页面滚动
    mousewheel(e) {
      e.stopPropagation()
      e.preventDefault()
    },
    // 图片加载完成时函数
    imgReload() {
      const imgBox = document.getElementById('imgBox')
      const img = document.getElementById('curImg')
      this.imgBoxWidth = imgBox?.clientWidth
      this.imgBoxHeight = imgBox?.clientHeight
      this.imgWidth = img?.naturalWidth
      this.imgHeight = img?.naturalHeight
      this.setImgStyle(this.curRotate)
    },
    // 获取以curAttr（宽/高）为主进行缩放的情况下，旋转之后的样式
    getRorateStyle(curAttr) {
      const { imgBoxWidth, imgBoxHeight, curRotate } = this
      const style = {}
      if (curRotate) {
        const isEven = (curRotate / 90) % 2 === 0
        if (curAttr === 'width') {
          // 可理解为图片未旋转
          if (isEven) {
            style.width = '100%'
          } else {
            // 图片旋转90度 宽高颠倒
            style.height = `${(imgBoxWidth / imgBoxHeight) * 100}%`
          }
        } else if (curAttr === 'height') {
          // 可理解为图片未旋转
          if (isEven) {
            style.height = '100%'
          } else {
            // 图片旋转90度 宽高颠倒
            style.width = `${(imgBoxHeight / imgBoxWidth) * 100}%`
          }
        }
        style.transform = `rotate(${curRotate}deg)`
      } else {
        style[curAttr] = '100%'
      }
      return style
    },
    // 计算宽高比 设置图片样式
    setImgStyle() {
      const { imgBoxWidth, imgBoxHeight, imgWidth, imgHeight } = this
      let style = {}
      if (imgBoxWidth > imgBoxHeight) {
        // 横屏
        // 图片宽高比大于 图片盒子宽高比 以宽为主进行缩放
        if (imgWidth / imgHeight > imgBoxWidth / imgBoxHeight) {
          style = this.getRorateStyle('width')
        } else {
          style = this.getRorateStyle('height')
        }
      } else {
        // 竖屏
        // 图片高宽比大于 图片盒子高宽比 以高为主进行缩放
        if (imgHeight / imgWidth > imgBoxHeight / imgBoxWidth) {
          style = this.getRorateStyle('height')
        } else {
          style = this.getRorateStyle('width')
        }
      }
      this.style = style
    },
    // 旋转按钮点击函数
    rotateImg() {
      const { imgWidth, imgHeight } = this
      this.curRotate += 90
      this.imgWidth = imgHeight
      this.imgHeight = imgWidth
      this.setImgStyle()
    },
    // 缩放图片 type: 缩放类型，1~缩小 2~放大
    zoomImg(type) {
      if (type === 1) {
        this.curScale -= 0.1
      } else {
        this.curScale += 0.1
      }
    },
  },
}
</script>
<style lang="less" scoped>
::-webkit-scrollbar {
  display: none;
}
.geely_preview_img {
  position: fixed;
  width: 100%;
  height: 100%;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  background: rgba(0, 0, 0, 0.8);
  color: #fff;
  display: flex;
  flex-flow: column nowrap;
  border: 1px solid #eee;
  margin: auto;
  .img_header {
    background: rgba(0, 0, 0, 0.3);
    width: 100%;
    height: 48px;
    display: flex;
    flex-flow: row nowrap;
    align-items: center;
    justify-content: space-between;
    a {
      color: #fff;
    }
    .btn {
      font-size: 18px;
      cursor: pointer;
    }
  }
  .img_box_wrap {
    flex: 1;
    overflow: auto;
    .img_box {
      padding: 0 20px;
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      overflow: hidden;
      img {
        user-select: none;
      }
    }
  }
  .img_btn {
    width: 100%;
    height: 40px;
    overflow: hidden;
    display: flex;
    flex-flow: row nowrap;
    justify-content: center;
    align-items: center;
    .btn_box {
      display: flex;
      flex-flow: row nowrap;
      width: 400px;
      justify-content: space-around;
      align-items: center;
      p {
        height: 30px;
        line-height: 30px;
        cursor: pointer;
        user-select: none;
        margin: 0 0;
      }
      img {
        width: 100%;
        height: 100%;
      }
    }
  }
}
</style>

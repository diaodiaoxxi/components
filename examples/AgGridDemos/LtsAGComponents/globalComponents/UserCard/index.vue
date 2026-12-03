<template>
  <a-popover
    v-if="Object.entries(userInfo).length > 0"
    class="user-card"
    :overlayStyle="{ zIndex: 1051, 'min-width': '320px' }"
    :trigger="trigger"
    :placement="placement"
    :getPopupContainer="popupContainer"
    :destroyTooltipOnHide="true"
    v-bind="$attrs"
  >
    <div class="trigger-btn">
      <slot>
        <img
          v-if="userInfo.picture"
          class="avatar"
          :src="userInfo.picture"
          :style="{ width: `${size}px`, height: `${size}px` }"
          @error="imageLoadFailed"
        />
        <DefaultAvatar v-else class="default-avatar" :width="`${size}px`" :height="`${size}px`" />
        <span v-if="showName" class="user-name">{{ userInfo.name }}</span>
        <span v-if="orgName" class="ml4"> {{ userInfo.orgName }}</span>
        <span v-if="userInfo.currentStatus === 0 && showClosed" class="ml4 font"> {{ $t('common.closed') }}</span>
      </slot>
    </div>
    <template slot="content">
      <!-- 鼠标移入时的显示内容 -->
      <div class="user-info-more">
        <div class="user-info-cont">
          <div class="user-avatar">
            <img v-if="userInfo.picture" class="avatar-img" :src="userInfo.picture" />
            <DefaultAvatar v-else class="default-avatar" width="48px" height="48px" />
          </div>
          <div class="user-info">
            <div class="user-info__name">
              <span class="name">{{ userInfo.name }}</span>
              <span class="email">
                {{ userInfo.email }}
              </span>
            </div>
            <div class="user-info__orgName">
              {{ userInfo.orgName }}
            </div>
          </div>
        </div>
      </div>
    </template>
  </a-popover>
</template>

<script>
// 改造说明：DefaultAvatar 由 svg?inline 改为本地组件；飞书名片逻辑（依赖 $store 与 window.webComponent）已移除
import DefaultAvatar from './DefaultAvatar.vue'
export default {
  name: 'UserCard',
  inheritAttrs: false,
  components: {
    DefaultAvatar,
  },
  props: {
    // 用户数据
    userInfo: {
      type: Object,
      required: true,
      default: () => {},
    },
    // 头像旁是否展示名称
    showName: {
      type: Boolean,
      default: false,
    },
    // 是否显示部门名称
    orgName: {
      type: Boolean,
      default: false,
    },
    // 是否显示员工状态 在职/已离职
    showClosed: {
      type: Boolean,
      default: true,
    },
    placement: {
      type: String,
      default: 'bottomLeft',
    },
    trigger: {
      type: String,
      default: 'hover',
    },
    // 头像大小size
    size: {
      type: Number,
      default: 20,
    },
    getPopupContainer: {
      type: Function,
      required: false,
    },
  },
  data() {
    return {}
  },
  computed: {
    // 弹层挂载容器（外部传入优先；Vue 2.6 模板不支持 ??，收敛到 computed）
    popupContainer() {
      return this.getPopupContainer ?? this.$getContainer
    },
  },
  methods: {
    // 头像加载失败
    imageLoadFailed() {
      this.userInfo.picture = undefined
    },
  },
}
</script>

<style lang="less" scoped>
.trigger-btn {
  cursor: pointer;
  display: flex;
  overflow-x: hidden;
  align-items: center;
  .avatar {
    width: 20px;
    height: 20px;
    object-fit: cover;
    border-radius: 50%;
    background-color: #eee;
  }
  .user-name {
    margin-left: 4px;
  }
}

.user-info-cont {
  position: relative;
  display: flex;
  align-items: center;
  // padding: 16px;

  .user-avatar {
    .avatar-img {
      width: 48px;
      height: 48px;
      border-radius: 50%;
    }
  }

  .user-info {
    margin-left: 12px;
    &__name {
      color: #000;
      font-weight: bold;
      display: flex;
      flex-wrap: wrap;
      flex-direction: column;
      .email {
        color: rgba(0, 0, 0, 0.7);
        font-size: 12px;
        font-weight: 400;
      }
      .name {
        padding-right: 3px;
      }
    }
    &__orgName {
      color: rgba(0, 0, 0, 0.7);
      margin-top: 2px;
    }
  }
}
.default-avatar {
  background-color: #fef200;
  border-radius: 50%;
}
.feishu-user-info {
  &::-webkit-scrollbar {
    width: 0;
    height: 0;
  }
  background-image: linear-gradient(rgba(0, 0, 0, 0.16), rgba(0, 0, 0, 0.04));
  border-radius: 0 0 8px 8px;
  position: relative;
  width: 320px;
  height: 400px;
  margin: -12px -16px;
  overflow-x: hidden;
  overflow-y: auto;
}
/deep/.larkw-userprofile__profile {
  height: 400px;
}
.font {
  color: #7a7a7a;
  font-size: 12px;
}
</style>

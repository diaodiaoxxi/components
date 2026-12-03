<template>
  <div class="container" ref="container">
    <UserCard v-for="(item, index) in showUserlist" :key="index" :userInfo="item" :showName="true" />
    <a-popover v-if="moreNumber > 0" placement="top" autoAdjustOverflow trigger="hover">
      <template slot="content">
        <div class="more-user-list-container" v-for="(itemX, indexX) in moreUserList" :key="indexX">
          <UserCard
            style="min-width: 75px"
            v-for="(itemY, indexY) in itemX"
            :key="indexY"
            :userInfo="itemY"
            :showName="true"
          />
        </div>
      </template>
      <div class="more-number">+{{ moreNumber }}</div>
    </a-popover>
  </div>
</template>

<script>
// 改造说明：UserCard 由全局组件改为本地注册（demo 环境），throttle 改相对路径
import { throttle } from '../../utils/util'
import UserCard from './index.vue'
export default {
  name: 'UserCardList',
  components: { UserCard },
  props: {
    userList: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      // 人员列表显示个数
      showNumber: 0,
      containerWidth: 0,
    }
  },
  computed: {
    showUserlist() {
      return this.userList.slice(0, this.showNumber)
    },
    moreNumber() {
      return this.userList.length - this.showNumber
    },
    moreUserList() {
      // 将多余的人员列表按照每行3个分组并返回
      const moreUserList = []
      for (let i = 0; i < this.moreNumber; i++) {
        if (i % 3 === 0) {
          moreUserList.push([])
        }
        moreUserList[moreUserList.length - 1].push(this.userList[i + this.showNumber])
      }
      return moreUserList
    },
  },
  watch: {
    userList() {
      this.renderUserList()
    },
  },
  mounted() {
    // 监听container的宽度变化，计算显示个数
    this.$nextTick(() => {
      const container = this.$refs.container
      this.observer = new ResizeObserver(entries => {
        throttle(() => {
          const { width } = entries[0].contentRect
          this.containerWidth = width
          this.renderUserList()
        }, 100)()
      })
      this.observer.observe(container)
    })
  },
  beforeDestroy() {
    this.observer.unobserve(this.$refs.container)
    this.observer.disconnect()
  },
  methods: {
    renderUserList() {
      const moreNumberWidth = 30 + 8
      const userListWidth = this.containerWidth - moreNumberWidth

      const userIconWidth = 20
      const nameUserIconMargin = 4
      const userGap = 8

      this.showNumber = 0
      let totalWidth = 0
      // 双字符正则，判断是中文还是英文
      const doubleCharReg = /[\u4e00-\u9fa5]/g
      this.userList.forEach(userInfo => {
        const name = userInfo.name || ''
        // 中文14px，英文10px，计算name占据的宽度
        const nameWidth = name.replace(doubleCharReg, 'a').length * 10 + (name.match(doubleCharReg)?.length ?? 0) * 4
        totalWidth += nameWidth + userIconWidth + nameUserIconMargin + userGap
        if (totalWidth < userListWidth) {
          this.showNumber++
        }
      })
    },
  },
}
</script>

<style lang="less" scoped>
.container {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  overflow: hidden;
  width: 100%;
  height: 100%;
  .more-number {
    width: 30px;
    cursor: pointer;
    color: #007aff;
    user-select: none;
  }
  /deep/ .user-name {
    word-break: keep-all;
  }
}
.more-user-list-container {
  display: flex;
  margin-top: 8px;
  gap: 8px;
}
</style>

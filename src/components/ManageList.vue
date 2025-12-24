<template>
  <main class="content">
    <!-- 标题头含搜索框 -->
    <div class="header">
      <h1 v-if="listType === 'user'">用户列表</h1>
      <h1 v-else>项目列表</h1>

      <div class="container">
        <!-- 排序选择器 -->
        <div
          class="sort-container"
          @mouseover="showSortOptions = true"
          @mouseleave="showSortOptions = false"
        >
          <span class="filter-label">
            {{ sortText }}
            <i class="iconfont icon-shunxu2"></i>
          </span>
          <div v-show="showSortOptions" class="sort-options">
            <button @click="sortByDate(true)">时间顺序</button>
            <button @click="sortByDate(false)">时间逆序</button>
          </div>
        </div>

        <!-- 状态选择器 -->
        <div
          class="status-container"
          @mouseover="showStatusOptions = true"
          @mouseleave="showStatusOptions = false"
        >
          <span class="filter-label">
            {{ statusText }}
            <i class="iconfont icon-shunxu2"></i>
          </span>
          <div v-show="showStatusOptions" class="status-options">
            <button @click="filterByStatus('')">状态</button>
            <button @click="filterByStatus(0)">待审核</button>
            <button @click="filterByStatus(2)">已拒绝</button>
          </div>
        </div>

        <!-- 搜索框 -->
        <div class="search-container">
          <select v-model="searchType" class="search-type">
            <option v-if="listType === 'project'" value="title">标题</option>
            <option value="email">邮箱</option>
          </select>
          <input
            type="text"
            v-model="searchQuery"
            placeholder="请输入以进行搜索..."
            class="search-box"
          />
          <i class="iconfont icon-search" @click="search"></i>
        </div>
      </div>
    </div>
    <!-- 显示搜索结果为空时的提示 -->
    <div v-if="noResults" class="no-results">
      <p>没有满足条件的项，请更换条件查询！</p>
    </div>

    <!-- 用户列表 -->
    <div v-if="listType === 'user'">
      <div class="project">
        <li class="area" v-for="(user, index) in userList" :key="index">
          <!-- 上方区域：问卷标题 + 问卷信息 -->
          <div class="project-top">
            <div class="project-title">
              <a>{{ user.email }}</a>
            </div>
            <div class="project-info">
              <span class="project-id" @click="copyToClipboard(user.userId)">
                ID:{{ user.userId }}
              </span>
              <span
                :class="{
                  accepted: user.status === 1,
                  pending: user.status === 0,
                  rejected: user.status === 2
                }"
              >
                ● {{ getStatusText(user.status) }}
              </span>
              <!-- 最后要改成Time -->
              <span>注册时间: {{ user.createdTime }}</span>
            </div>
          </div>
          <!-- 下方区域：问卷操作按钮 -->
          <div class="project-bottom">
            <!-- 左侧三个按钮 暂时没有 -->
            <div class="left-buttons"></div>
            <div class="toggle-container">
              <span>拒绝</span>
              <label class="toggle">
                <input
                  type="checkbox"
                  :checked="user.status === 1"
                  @change="toggleUserStatus(user)"
                />
                <span class="slider"></span>
              </label>
              <span>通过</span>
            </div>
          </div>
        </li>
      </div>
    </div>

    <!-- 项目列表 -->
    <div v-if="listType === 'project'">
      <div class="project">
        <li class="area" v-for="(project, index) in projectList" :key="index">
          <!-- 上方区域：问卷标题 + 问卷信息 -->
          <div class="project-top">
            <div class="project-title">
              <a @click="viewDetails(project.encodedId)">{{ project.title }}</a>
            </div>
            <div class="project-info">
              <span>所属用户：{{ project.email }}</span>
              <span
                class="project-id"
                @click="copyToClipboard(project.projectId)"
              >
                ID:{{ project.projectId }}
              </span>
              <span
                :class="{
                  published: project.status === 1,
                  unpublished: project.status === 3,
                  pending: project.status === 0,
                  rejected: project.status === 2,
                  completed: project.status === 4
                }"
              >
                ● {{ getStatusText(project.status) }}
              </span>
              <span>创建时间：{{ project.createdTime }}</span>
            </div>
          </div>
          <!-- 下方区域：问卷操作按钮 -->
          <div class="project-bottom">
            <!-- 左侧三个按钮 暂时没有 -->
            <div class="left-buttons"></div>
            <div class="toggle-container">
              <span>拒绝</span>
              <label class="toggle">
                <input
                  type="checkbox"
                  :checked="
                    project.status === 1 ||
                    project.status === 3 ||
                    project.status === 4
                  "
                  @change="toggleProjectStatus(project)"
                />
                <span class="slider"></span>
              </label>
              <span>通过</span>
            </div>
          </div>
        </li>
      </div>
    </div>

    <!-- 每页显示项数选择 -->
    <div class="select-area">
      <div class="items-per-page">
        <label for="itemsPerPage">每页</label>
        <select
          v-model="itemsPerPage"
          id="itemsPerPage"
          @change="updateItemsPerPage"
        >
          <option value="4">4</option>
          <option value="8">8</option>
          <option value="10">10</option>
          <option value="15">15</option>
          <option value="30">30</option>
        </select>
        <span>项</span>
      </div>

      <div class="pagination">
        <button @click="changePage(1)" :disabled="currentPage === 1">
          <i class="iconfont icon-arrow-double-left"></i>
        </button>
        <button
          @click="changePage(currentPage - 1)"
          :disabled="currentPage === 1"
        >
          <i class="iconfont icon-arrow-left"></i>
        </button>
        <span>{{ currentPage }}/{{ totalPages }}</span>
        <button
          @click="changePage(currentPage + 1)"
          :disabled="currentPage === totalPages"
        >
          <i class="iconfont icon-arrow-right"></i>
        </button>
        <button
          @click="changePage(totalPages)"
          :disabled="currentPage === totalPages"
        >
          <i class="iconfont icon-arrow-double-right"></i>
        </button>
        <span>
          到第
          <input
            type="number"
            v-model="goToPage"
            @keydown.enter="jumpToPage"
            min="1"
            :max="totalPages"
          />
          页
          <button @click="jumpToPage">确定</button>
        </span>
      </div>
    </div>
  </main>
</template>

<script>
export default {
  props: {
    projectList: {
      type: Array
    },
    userList: {
      type: Array
    },
    listType: {
      type: String,
      default: 'project'
    },
    totalPages: {
      type: Number,
      default: 4
    }
  },
  data() {
    return {
      itemsPerPage: 4,
      currentPage: 1,
      searchQuery: '', // 用于存储搜索框的内容
      goToPage: '', // 跳转页码的输入框绑定值
      noResults: false, // 控制是否显示没有结果的提示
      showSortOptions: false,
      showStatusOptions: false,
      sortText: '时间逆序',
      statusText: '状态',
      searchType: this.listType === 'user' ? 'email' : 'title'
    }
  },
  watch: {
    listType(newVal) {
      // 当 listType 变化时，重置排序和状态文本
      this.sortText = '时间逆序'
      this.statusText = '状态'
      this.getLists()
      this.searchType = newVal === 'user' ? 'email' : 'title'
    },
    userList(newVal) {
      this.updateNoResults(newVal)
    },
    projectList(newVal) {
      this.updateNoResults(newVal)
    }
  },
  created() {
    // 在组件加载时恢复之前保存的状态
    this.restoreState()
    this.getLists()
  },
  methods: {
    updateNoResults(list) {
      // 检查列表是否为空，或者列表的长度是否为0
      this.noResults = !list || list.length === 0
    },

    // 保存当前状态到 localStorage
    saveState() {
      const state = {
        // searchQuery: this.searchQuery,刷新暂时不保留搜索框
        sortText: this.sortText,
        statusText: this.statusText,
        currentPage: this.currentPage,
        itemsPerPage: this.itemsPerPage
      }
      sessionStorage.setItem('componentState', JSON.stringify(state))
    },

    // 恢复之前保存的状态
    restoreState() {
      const savedState = sessionStorage.getItem('componentState')
      if (savedState) {
        const state = JSON.parse(savedState)
        // this.searchQuery = state.searchQuery || '';
        this.sortText = state.sortText || '时间逆序'
        this.statusText = state.statusText || '状态'
        this.currentPage = state.currentPage || 1
        this.itemsPerPage = state.itemsPerPage || 4
      }
    },

    // 排序
    sortByDate(isAscending) {
      this.sortText = isAscending ? '时间顺序' : '时间逆序'
      this.saveState() // 每次状态变更时保存
      this.getLists() // 调用获取项目列表的函数
    },
    // 状态过滤
    filterByStatus(status) {
      if (status === '') {
        this.statusText = '状态' // 默认状态
      } else if (status === 0) {
        this.statusText = '待审核'
      } else if (status === 2) {
        this.statusText = '已拒绝'
      }
      this.saveState() // 每次状态变更时保存
      this.getLists() // 调用获取项目列表的函数
    },

    //获取项目状态
    getStatusText(status) {
      // 判断 listType 类型，根据不同类型返回不同状态文案
      if (this.listType === 'user') {
        switch (status) {
          case 0:
            return '待审核' // 状态为 0 显示 "待审核"
          case 1:
            return '已通过' // 状态为 1 显示 "已通过"
          case 2:
            return '已拒绝' // 状态为 2 显示 "已拒绝"
          default:
            return '未知状态' // 如果状态不在预期范围内
        }
      } else if (this.listType === 'project') {
        switch (status) {
          case 0:
            return '审核中' // 状态为 0 显示 "审核中"
          case 1:
            return '已发布' // 状态为 1 显示 "已发布"
          case 2:
            return '已拒绝' // 状态为 2 显示 "已拒绝"
          case 3:
            return '未发布' // 状态为 3 显示 "未发布"
          case 4:
            return '已结束' // 状态为 4 显示 "已结束"
          default:
            return '未知状态' // 如果状态不在预期范围内
        }
      }
    },

    // 搜索方法，向后端请求数据
    search() {
      this.$emit('update:currentPage', 1) // 重置为第一页 // 重置为第一页
      this.saveState() // 每次状态变更时保存
      this.getLists() // 调用获取项目列表的函数
    },

    // 点击标题触发 preview 操作
    viewDetails(encodedId) {
      this.$emit('preview', encodedId)
      console.log('点击标题触发 preview 操作')
    },

    // 分页跳转方法
    changePage(page) {
      if (page >= 1 && page <= this.totalPages) {
        this.currentPage = page
        this.saveState() // 每次状态变更时保存
        this.getLists() // 发请求获取相应页面的数据
      }
    },

    // 跳转到指定页面
    jumpToPage() {
      this.currentPage = Math.min(Math.max(this.goToPage, 1), this.totalPages) // 确保页码在有效范围内
      this.saveState() // 每次状态变更时保存
      this.getLists()
      this.goToPage = ''
    },
    // 更新每页显示的项数
    updateItemsPerPage() {
      this.currentPage = 1
      this.saveState() // 每次状态变更时保存
      this.getLists() // 发请求获取第一页的数据
    },

    // 复制ID到剪贴板
    copyToClipboard(text) {
      // 使用现代 Clipboard API 来复制文本
      navigator.clipboard
        .writeText(text)
        .then(() => {
          alert('ID 已复制到剪贴板！')
        })
        .catch((err) => {
          console.error('复制失败:', err)
        })
    },

    // 获取用户/项目列表
    getLists() {
      let params = {}
      params.currentPage = this.currentPage
      params.pageSize = this.itemsPerPage

      // 非空检测
      if (this.searchQuery.trim()) {
        if (this.searchType === 'email') {
          params.email = this.searchQuery
        } else {
          params.title = this.searchQuery
        }
      }

      // 添加排序相关参数到params
      if (this.sortText !== '时间逆序') {
        params.sortField = 'created_time' // 设置排序字段（示例：时间）
        params.sortOrderAsc = this.sortText === '时间顺序' // 判断排序方式
      }

      // 添加状态过滤相关参数到params
      if (this.statusText !== '状态') {
        if (this.statusText === '待审核') {
          params.status = 0 // 设置为待审核状态
        } else if (this.statusText === '已拒绝') {
          params.status = 2 // 设置为已拒绝状态
        }
      }

      // 模拟请求数据
      this.$emit('getInfo', params)
    },

    //修改用户状态 懒得合并了
    toggleUserStatus(user) {
      if (user.status === 2 || user.status === 0) {
        // 点击通过，设置为通过状态
        user.status = 1
      } else if (user.status === 1) {
        // 点击拒绝，设置为拒绝状态
        user.status = 2
      } else {
        user.status = 1
      }
      const params = {
        userId: user.userId,
        status: user.status
      }
      console.log(params)
      this.$emit(`fixStatus`, params)
    },
    //修改项目状态
    toggleProjectStatus(project) {
      if (project.status === 2 || project.status === 0) {
        // 点击通过，设置为通过状态
        project.status = 1
      } else if (project.status === 1) {
        // 点击拒绝，设置为拒绝状态
        project.status = 2
      } else {
        project.status = 1
      }
      const params = {
        projectId: project.projectId,
        status: project.status
      }
      console.log(params)
      this.$emit(`fixStatus`, params)
    }
  }
}
</script>

<style scoped>
.content {
  margin-top: 4rem; 
  padding: 1.25rem;
  width: 65vw;
  min-width: 40rem;
  min-height: 40rem;
}

/* 顶部标题及搜索区 */
.content .header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.content h1 {
  /* width: 12%; */
  text-align: left;
}

.container {
  /* border: 2px solid black; */
  width: 80%;
  display: flex;
  flex-direction: row;
  justify-content: right;
  align-items: center;
}

.container i {
  font-size: 1.25rem;
  font-weight: bold;
  color: var(--mint-dark);
}

.container .sort-container {
  margin-right: 15px;
  position: relative;
  /* 确保下拉菜单基于该容器进行定位 */
  border-radius: 10px;
  border: 2px solid var(--mint-grey);
}

.container .status-container {
  margin-right: 25px;
  position: relative;
  /* 确保下拉菜单基于该容器进行定位 */
  border-radius: 10px;
  border: 2px solid var(--mint-grey);
}

.filter-label {
  cursor: pointer;
  padding: 7px;
  border-radius: 5px;
  display: flex;
  align-items: center;
  /* 垂直居中 */
  justify-content: center;
  /* 水平居中 */
  line-height: 1rem;
  font-size: 0.9rem;
}
.filter-label i {
  font-size: 0.9rem;
}

.sort-options,
.status-options {
  position: absolute;
  /* 绝对定位 */
  top: 105%;
  /* 将菜单显示在父元素的下方 */
  left: 50%;
  /* 水平居中对齐 */
  transform: translateX(-50%);
  /* 使其完全居中 */
  padding: 10px;
  background-color: var(--white);
  border-radius: 10px;
  box-shadow: 2px 2px 10px rgba(0, 0, 0, 0.1);
  /* 添加灰色阴影 */
  z-index: 10;
  /* 确保在其他元素上面显示 */
}

.sort-options button,
.status-options button {
  display: block;
  margin-bottom: 10px;
  color: var(--white);
  min-width: 80px;
  padding: 5px 5px;
  background-color: var(--mint);
  border: 3px solid var(--mint);
  border-radius: 5px;
}

.status-options button {
  min-width: 60px;
}

/* 移除最后一个按钮的 margin-bottom */
.sort-options button:last-child,
.status-options button:last-child {
  margin-bottom: 0;
}

.sort-options button:hover,
.status-options button:hover {
  background-color: var(--mint-light);
}

.container .search-container {
  margin-right: 25px;
  display: flex;
  align-items: center;
  padding: 0.3125rem;
  width: 30%;
  border-radius: 1.25rem;
  border: 2px solid var(--mint-grey);
}
.search-container .search-type {
  margin-left: 5px;
  padding: 3px 0;
  border: 1px solid var(--mint-grey);
  background-color: var(--white);
  border-radius: 5px;
  cursor: pointer;
  color: var(--mint-dark);
}

.search-container .search-type:focus {
  border: 1px solid var(--mint-grey);
  outline: none;
}

.search-container .search-box {
  padding: 5px 15px 5px;
  width: 55%;
  background-color: var(--white);
  color: var(--mint-grey);
  border: none;
}

.search-container .search-box:focus {
  border: none;
  outline: none;
}

.search-container i {
  font-size: 1.4rem;
  font-weight: bold;
  cursor: pointer;
  color: var(--mint-dark);
}

.search-container i:hover {
  color: var(--mint);
  transition: 0.3s;
}
.no-results {
  text-align: center;
  color: var(--mint-grey);
  font-size: 1.2rem;
  padding: 1.5rem 0;
  background-color: var(--white);
  border: 1px solid var(--mint-dark);
}

/* 中间问卷列表区 */
.project .area {
  padding: 0.625rem;
  background-color: var(--white);
  border: 2px solid var(--mint-dark);
  border-radius: 0.3rem;
  margin-bottom: 1rem;
  list-style-type: none;
  box-shadow: 0 0.1rem 0.2rem var(--mint);
  border: 2px solid black;
}

.project-top {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  height: 50%;
  border-bottom: 2px solid var(--mint-grey);
}

/* 问卷标题样式 */
.project-title {
  width: 50%;
  height: 100%;
  font-size: 1.25rem;
  text-align: left;
  /* font-weight: bold; */
  margin-bottom: 0.5rem;
  /* border: 2px solid black; */
}

.project-title a {
  text-decoration: none;
  color: var(--mint-dark);
  cursor: pointer;
}

.project-title a:hover {
  color: var(--mint);
  transition: 0.3s;
}

/* 问卷信息样式 */
.project-info {
  /* width: 50%; */
  margin-top: 0.5rem;
  height: 100%;
  display: flex;
  /* gap: 1.5rem; */
  font-size: 0.8rem;
  color: var(--mint-dark);
  /* border: 2px solid black; */
}

.project-info span {
  margin-right: 1rem;
  line-height: 0.8rem;
  white-space: nowrap;
  /* 防止换行 */
  overflow: hidden;
  /* 超出部分隐藏 */
  /* border: 2px solid black; */
}

.project-info span:last-child {
  margin-right: 0%;
}

/* 已发布状态的颜色 */
.published,
.accepted {
  color: var(--mint);
}

/* 未发布状态的颜色 */
.unpublished {
  color: var(--mint-grey);
}

.pending {
  color: #fe9900;
}

.rejected {
  color: #fe0202;
}

.completed {
  color: var(--mint-dark);
}

.project-info .project-id {
  cursor: pointer;
  text-decoration: underline;
  color: var(--mint-dark);
}

.project-info .project-id:hover {
  color: var(--mint);
  transition: 0.3s;
}

/* 问卷操作按钮样式 */
.project-bottom {
  margin-top: 0.8rem;
  display: flex;
  justify-content: space-between;
}

.left-buttons {
  display: flex;
  gap: 1rem;
}

.operation-button {
  display: flex;
  align-items: center;
  width: auto;
  padding: 0.5rem 1rem;
  font-size: 0.9rem;
  border-radius: 0.3rem;
  border: none;
  cursor: pointer;
  color: var(--mint-dark);
  background-color: var(--white);
}

.operation-button:disabled {
  cursor: not-allowed;
  color: var(--grey);
}

.operation-button i:disabled {
  cursor: not-allowed;
  color: var(--grey);
}

.operation-button span {
  margin-left: 0.2rem;
  display: inline-block;
}

.operation-button:hover {
  color: var(--mint);
  transition: 0.3s;
}

.operation-button i:hover {
  color: var(--mint-dark);
  transition: 0.3s;
}

.status-toggle {
  margin-right: 40px;
}

.status-toggle .toggle {
  user-select: none;
  background-color: var(--mint);
  border: 3px solid var(--mint);
  border-radius: 10px;
  display: flex;
  /* 使用 flexbox 来居中文本 */
  justify-content: center;
  /* 水平居中 */
  align-items: center;
  /* 垂直居中 */
  font-size: 18px;
  /* 加大字号 */
  height: 100%;
  padding: 0 15px;
  /* 根据需求调整内边距 */
  color: var(--white);
  transition: all 0.3s ease;
}

.status-toggle .toggle:hover {
  background-color: var(--mint-light);
}

/* 滑块样式 */
.toggle-container {
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  width: 138px;
  /* border:2px solid var(--mint-grey); */
}

.toggle-container span {
  line-height: 1rem;
  font-size: 1rem;
  margin: 0 0.2rem;
}

/* 滑块 */
.toggle {
  position: relative;
  display: inline-block;
  align-items: center;
  width: 45px;
  height: 20px;
}

.toggle-container span {
  color: var(--mint-dark);
  pointer-events: none;
}

/* 隐藏实际的输入框 */
.toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

/* 滑块背景 */
.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--grey);
  transition: 0.4s;
  border-radius: 20px;
}

/* 滑块的圆点 */
.slider:before {
  position: absolute;
  content: '';
  height: 15px;
  width: 15px;
  border-radius: 10px;
  left: 3px;
  bottom: 2.5px;
  background-color: white;
  transition: 0.4s;
}

/*滑块背景颜色 */
input:checked + .slider {
  background-color: var(--mint);
}

/* 滑块圆点移动 */
input:checked + .slider:before {
  transform: translateX(17px);
}

/* 底部页面导航区 */
.select-area {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 2rem;
  margin-top: 1.25rem;
  margin-bottom: 1.25rem;
  color: var(--mint-grey);
  /* border: 0.125rem solid black; */
}

.items-per-page {
  margin-top: 1rem;
  margin-bottom: 1rem;
}

.items-per-page select {
  padding: 0.2rem;
  margin-left: 0.2rem;
  margin-right: 0.2rem;
  border: 0.1rem solid var(--mint-grey);
}

.items-per-page select:focus {
  outline: none;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
}

.pagination button {
  padding: auto;
  margin-left: 0.2rem;
  cursor: pointer;
  color: var(--mint-dark);
  background-color: var(--white);
  border: 0.1rem solid var(--mint-grey);
  border-radius: 0.3rem;
}

.pagination button i {
  color: var(--mint-grey);
}

.pagination button:disabled i {
  cursor: not-allowed;
  color: var(--grey);
}

.pagination span {
  margin: 0 1rem;
  text-align: center;
  justify-content: center;
  /* 水平居中 */
  line-height: normal;
  /* 避免 line-height 导致文字偏移 */
  /* border: 0.1rem solid var(--mint-dark); */
}

.pagination input {
  padding: 0.2rem;
  width: 2rem;
  text-align: center;
  margin: 0 0.5rem;
  border: 1px solid var(--mint-grey);
  border-radius: 0.2rem;
}

.pagination input:focus {
  outline: none;
}
</style>

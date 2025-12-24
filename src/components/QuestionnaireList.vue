<template>
  <main class="content">
    <!-- 标题头含搜索框 -->
    <div class="header">
      <h1>项目列表</h1>
      <div class="search-container">
        <input
          type="text"
          v-model="searchInput"
          placeholder="请输入问卷名进行搜索..."
          class="search-box"
        />
        <i class="iconfont icon-search" @click="search"></i>
      </div>
    </div>

    <!-- 显示搜索结果为空时的提示 -->
    <div v-if="filteredQuestionnaires.length === 0" class="no-results">
      <p>没有满足条件的项目，请更换条件查询！</p>
    </div>

    <!-- 问卷列表 -->
    <div class="questionnaire">
      <li
        class="area"
        v-for="(questionnaire, index) in paginatedQuestionnaires"
        :key="index"
      >
        <!-- 上方区域：问卷标题 + 问卷信息 -->
        <div class="questionnaire-top">
          <div class="questionnaire-title">
            <a @click="viewDetails(questionnaire.encodedId)">{{
              questionnaire.title
            }}</a>
          </div>
          <div class="questionnaire-info">
            <span
              class="questionnaire-id"
              @click="copyToClipboard(questionnaire.encodedId)"
            >
              ID:{{ questionnaire.encodedId }}
            </span>
            <span
              :class="{
                published: questionnaire.status === 1,
                unpublished: questionnaire.status === 3,
                pending: questionnaire.status === 0,
                rejected: questionnaire.status === 2,
                completed: questionnaire.status === 4
              }"
            >
              ● {{ getStatusText(questionnaire.status) }}
            </span>
            <span>答卷: {{ questionnaire.answerCount }}</span>
            <span>截止时间：{{ questionnaire.endTime }}</span>
          </div>
        </div>
        <!-- 下方区域：问卷操作按钮 -->
        <div class="questionnaire-bottom">
          <!-- 左侧三个按钮 -->
          <div class="left-buttons">
            <button
              class="operation-button view"
              @click="editQuestionnaire(questionnaire.encodedId)"
              :disabled="
                questionnaire.status === 1 || questionnaire.status === 4
              "
            >
              <i class="iconfont icon-edit"></i>
              <span>编辑问卷</span>
            </button>
            <button
              class="operation-button duplicate"
              @click="shareQuestionnaire(questionnaire.encodedId)"
              :disabled="questionnaire.status !== 1"
            >
              <i class="iconfont icon-share"></i>
              <span>发送问卷</span>
            </button>
            <button
              class="operation-button share"
              @click="
                downloadQuestionnaireResponses(
                  questionnaire.encodedId,
                  questionnaire.title
                )
              "
              :disabled="
                questionnaire.status === 0 ||
                questionnaire.status === 2 ||
                questionnaire.answerCount === 0
              "
            >
              <i class="iconfont icon-download"></i>
              <span>下载数据</span>
            </button>
          </div>
          <!-- 右侧发布/暂停按钮 -->
          <div class="toggle-container">
            <span>暂停</span>
            <label class="toggle">
              <input
                type="checkbox"
                :checked="questionnaire.status === 1"
                @change="togglePublishStatus(questionnaire)"
                :disabled="
                  questionnaire.status !== 1 && questionnaire.status !== 3
                "
              />
              <span class="slider"></span>
            </label>
            <span>发布</span>
          </div>
        </div>
      </li>
    </div>
    <!-- 每页显示项数选择 -->
    <div class="select-area">
      <div class="items-per-page">
        <label for="itemsPerPage">每页</label>
        <select
          v-model="localItemsPerPage"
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
        <!-- 第一页按钮 -->
        <button @click="changePage(1)" :disabled="currentPage === 1">
          <i class="iconfont icon-arrow-double-left"></i>
        </button>
        <!-- 上一页按钮 -->
        <button
          @click="changePage(currentPage - 1)"
          :disabled="currentPage === 1"
        >
          <i class="iconfont icon-arrow-left"></i>
        </button>
        <!-- 当前页码和总页数显示 -->
        <span>{{ currentPage }}/{{ totalPages }}</span>
        <!-- 下一页按钮 -->
        <button
          @click="changePage(currentPage + 1)"
          :disabled="currentPage === totalPages"
        >
          <i class="iconfont icon-arrow-right"></i>
        </button>
        <!-- 最后一页按钮 -->
        <button
          @click="changePage(totalPages)"
          :disabled="currentPage === totalPages"
        >
          <i class="iconfont icon-arrow-double-right"></i>
        </button>
        <!-- 跳转到指定页 -->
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


    <!-- 编辑警示框 -->
    <div v-if="isShowAlert" class="modal-overlay">
      <div class="modal">
        <header>注意!!!</header>
        <p class="modal-message">
          编辑问卷后，项目将会重新审核，且已收集的数据将被清除！
        </p>
        <p class="modal-message">
          温馨提示：如想保留已收集数据，您可先下载数据再修改问卷。
        </p>
        <div class="modal-actions">
          <button class="modal-button cancel" @click="closeModal">取消</button>
          <button class="modal-button confirm" @click="confirmEdit">
            编辑
          </button>
        </div>
      </div>
    </div>
  </main>
</template>

<script>
export default {
  props: {
    questionnaires: {
      type: Array,
      required: true
    },
    itemsPerPage: {
      type: Number,
      default: 4
    }
  },
  data() {
    return {
      currentPage: 1,
      searchQuery: '', // 用于存储搜索框的内容
      localItemsPerPage:
        parseInt(localStorage.getItem('itemsPerPage')) || this.itemsPerPage, // 从 localStorage 初始化
      goToPage: '', // 跳转页码的输入框绑定值
      isShowAlert: false, // 控制模态框显示
      editingQuestionnaireId: null
    }
  },
  computed: {
    // 计算搜索框过滤后的问卷列表
    filteredQuestionnaires() {
      if (!this.searchQuery) {
        return this.questionnaires
      }
      return this.questionnaires.filter((questionnaire) =>
        questionnaire.title
          .toLowerCase()
          .includes(this.searchQuery.toLowerCase())
      )
    },
    totalPages() {
      return Math.ceil(
        this.filteredQuestionnaires.length / this.localItemsPerPage
      )
    },
    paginatedQuestionnaires() {
      const start = (this.currentPage - 1) * this.localItemsPerPage
      return this.filteredQuestionnaires.slice(
        start,
        start + this.localItemsPerPage
      )
    }
  },
  watch: {
    questionnaires() {
      // 当问卷列表发生变化时清空搜索框
      this.searchQuery = '' // 清空搜索框
      this.searchInput = '' // 同时清空输入框中的内容
      this.currentPage = 1 //重置页面到第一面
    }
  },
  methods: {
    // 搜索功能，点击图标后触发
    search() {
      this.searchQuery = this.searchInput // 点击搜索时才进行查询
      this.currentPage = 1 // 点击搜索后从第一页开始
    },

    // 点击标题触发 preview 操作
    viewDetails(encodedId) {
      this.$emit('preview', encodedId)
      console.log('点击标题触发 preview 操作')
    },

    //获取项目状态
    getStatusText(status) {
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

    //问卷列表项操作
    //编辑问卷内容
    editQuestionnaire(encodedId) {
      console.log('编辑问卷确认')
      this.editingQuestionnaireId = encodedId
      this.isShowAlert = true
    },

    closeModal() {
      this.isShowAlert = false // 关闭模态框
      this.editingQuestionnaireId = null
    },
    confirmEdit() {
      // 关闭模态框并触发实际编辑操作
      this.isShowAlert = false
      this.$emit('edit', this.editingQuestionnaireId) // 发出编辑事件
      console.log('编辑问卷内容')
    },

    //分享问卷链接
    shareQuestionnaire(id) {
      const shareLink = `http://map-survey.cn/survey/${id}/0`
      // navigator.clipboard
      //   .writeText(shareLink)
      //   .then(() => {
      //     alert(`问卷分享链接已复制：${shareLink}`)
      //   })
      //   .catch((err) => {
      //     console.error('复制失败:', err)
      //     alert('复制链接失败，请手动复制')
      //   })
      alert('分享链接: ' + shareLink)
    },

    //下载问卷填写内容
    downloadQuestionnaireResponses(questionnaireId, title) {
      this.$emit('download', { questionnaireId, title })
    },

    //切换问卷状态
    togglePublishStatus(questionnaire) {
      console.log('修改问卷状态')
      if (questionnaire.status === 1 || questionnaire.status === 3) {
        // 切换状态
        questionnaire.status = questionnaire.status === 1 ? 3 : 1 // 如果是1变为3，如果是3变为1
      }
      this.$emit('update', questionnaire.encodedId)
    },

    // 更新每页显示项数
    updateItemsPerPage() {
      // 保存用户选择到 localStorage
      localStorage.setItem('itemsPerPage', this.localItemsPerPage)
      // 刷新页面
      window.location.reload()
    },

    // 翻页操作
    changePage(page) {
      if (page >= 1 && page <= this.totalPages) {
        this.currentPage = page
        this.goToPage = page // 同步跳转页码输入框的值
        this.$emit('pageChange', page)
      }
    },
    jumpToPage() {
      const page = parseInt(this.goToPage, 10)
      if (page >= 1 && page <= this.totalPages) {
        this.changePage(page)
      } else {
        alert('输入的页码超出范围！')
      }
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
  min-height: 40vh;
}

/* 顶部标题及搜索区 */
.content .header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.content h1 {
  width: 50%;
  text-align: left;
}

.search-container {
  margin-right: 1.25rem;
  display: flex;
  align-items: center;
  padding: 0.3125rem;
  width: 20%;
  border-radius: 1.25rem;
  border: 2px solid var(--mint-grey);
  /* border: 2px solid black; */
}

.search-box {
  padding: 0.3125rem 0.9375rem 0.3125rem;
  /* 上右下左 */
  width: 70%;
  background-color: var(--white);
  color: var(--mint-grey);
  border: none;
  /* border: 2px solid black; */
}

.search-box:focus {
  border: none;
  outline: none;
}

.no-results {
  text-align: center;
  color: var(--mint-grey);
  font-size: 1.2rem;
  padding: 1.5rem 0;
  background-color: var(--white);
  border: 1px solid var(--mint-dark);
}

.content i {
  font-size: 1.25rem;
  font-weight: bold;
  cursor: pointer;
  color: var(--mint-dark);
}

.content i:hover {
  color: var(--mint);
  transition: 0.3s;
}

/* 中间问卷列表区 */
.questionnaire .area {
  padding: 0.625rem;
  background-color: var(--white);
  border: 2px solid var(--mint-dark);
  border-radius: 0.3rem;
  margin-bottom: 1rem;
  list-style-type: none;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.questionnaire-top {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  height: 50%;
  border-bottom: 2px solid var(--mint-grey);
}

/* 问卷标题样式 */
.questionnaire-title {
  width: 50%;
  height: 100%;
  font-size: 1.25rem;
  text-align: left;
  /* font-weight: bold; */
  margin-bottom: 0.5rem;
  /* border: 2px solid black; */
}

.questionnaire-title a {
  text-decoration: none;
  color: var(--mint-dark);
  cursor: pointer;
}

.questionnaire-title a:hover {
  color: var(--mint);
  transition: 0.3s;
}

/* 问卷信息样式 */
.questionnaire-info {
  /* width: 50%; */
  margin-top: 0.5rem;
  height: 100%;
  display: flex;
  /* gap: 1.5rem; */
  font-size: 0.8rem;
  color: var(--mint-dark);
  /* border: 2px solid black; */
}

.questionnaire-info span {
  margin-right: 1rem;
  line-height: 0.8rem;
  white-space: nowrap;
  /* 防止换行 */
  overflow: hidden;
  /* 超出部分隐藏 */
  /* border: 2px solid black; */
}

.questionnaire-info span:last-child {
  margin-right: 0%;
}

/* 已发布状态的颜色 */
.published {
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

.questionnaire-info .questionnaire-id {
  cursor: pointer;
  text-decoration: underline;
  color: var(--mint-dark);
}

.questionnaire-info .questionnaire-id:hover {
  color: var(--mint);
  transition: 0.3s;
}

/* 问卷操作按钮样式 */
.questionnaire-bottom {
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

/* 禁用状态下的文本颜色变灰 */
.toggle-container span:disabled {
  color: var(--grey);
}

/* 滑块 */
.toggle {
  position: relative;
  display: inline-block;
  align-items: center;
  width: 45px;
  height: 20px;
}

.toggle input:disabled {
  pointer-events: none;
  /* 禁止点击 */
  opacity: 0.5;
  /* 禁用时使滑块看起来更透明 */
}

.toggle-container span {
  color: var(--mint-dark);
  pointer-events: none;
  /* 禁用时让文本不可点击 */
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

/* 启用时的滑块背景颜色 */
input:checked + .slider {
  background-color: var(--mint);
}

/* 启用时的滑块圆点移动 */
input:checked + .slider:before {
  transform: translateX(17px);
}

/* 禁用时圆点保持在左侧 */
input:disabled + .slider:before {
  transform: translateX(0);
  background-color: var(--mint-grey);
  /* 禁用时改变圆点颜色 */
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

/* 编辑警示框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

@keyframes alert-anima {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

.modal {
  background-color: var(--white);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  text-align: center;
  min-width: 400px;
  min-height: 300px;
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  overflow: hidden;
  animation: alert-anima 0.2s ease;
}

.modal header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  font-weight: bold;
  font-size: 1.5rem;
  background: var(--mint-dark);
  color: var(--white);
}

.modal-message {
  padding: 10px 30px;
  margin-bottom: 1rem;
  font-size: 1rem;
  font-weight: bolder;
}

.modal-actions {
  margin-top: 30px;
  display: flex;
  justify-content: space-evenly;
}

.modal-button {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 0.3rem;
  cursor: pointer;
  border: 3px solid var(--mint);
  color: var(--white);
  background-color: var(--mint);
}

.modal-button:hover {
  background-color: var(--mint-light);
  transition: 0.3s;
}
</style>

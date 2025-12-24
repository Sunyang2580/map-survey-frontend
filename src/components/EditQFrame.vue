<template>
  <div class="edit-qframe" :style="computedSize">
    <div class="tutorial" v-if="showTutorial">
      <div class="tutorial-header">
        <p>教程</p>
        <div class="tutorial-btns">
          <div class="button tutorial-btn" @click.stop="tutorialPageChange(-1)">
            上一页
          </div>
          <div class="button tutorial-btn" @click.stop="tutorialPageChange(1)">
            {{ tutorialPage === 2 ? '&nbsp;关&nbsp;闭&nbsp;' : '下一页' }}
          </div>
        </div>
      </div>
      <img
        src="@/assets/tutorial/tutorial1.jpg"
        alt=""
        v-if="tutorialPage === 1"
      />
      <img
        src="@/assets/tutorial/tutorial2.jpg"
        alt=""
        v-if="tutorialPage === 2"
      />
    </div>
    <!-- 无逻辑警示框 -->
    <AlertBox
      class="not-open-alert"
      v-if="
        alertContent === '请先选中需要删除的题目!' ||
        alertContent === '存在空标题!'
      "
      :message="alertContent"
      @close="alertContent = ''"
      @cancel="alertContent = ''"
      @confirm="alertContent = ''"
    ></AlertBox>
    <!-- 有逻辑警示框 -->
    <AlertBox
      class="bad-connection-alert"
      v-if="alertContent === '加载问卷信息失败!'"
      :message="alertContent"
      @close="$emit('save')"
      @cancel="$emit('save')"
      @confirm="$emit('save')"
    ></AlertBox>
    <!-- 未保存警示框 -->
    <AlertBox
      class="unsave-alert"
      v-if="alertContent === '未保存的更改将会丢失，确定要退出吗?'"
      :message="alertContent"
      @close="alertContent = ''"
      @cancel="alertContent = ''"
      @confirm="exit"
    ></AlertBox>

    <header class="header">
      <h2>编辑问卷</h2>
      <h3 @click.stop="closeFrame">&times;</h3>
    </header>

    <!-- 页码导航 -->
    <div class="page-navigation">
      <button
        class="button page-nav-btn"
        v-for="page in totalPages"
        :key="page"
        :class="{ active: page === currentPage }"
        @click="setPage(page)"
      >
        &nbsp;第 {{ page }} 页&nbsp;
      </button>
      <button
        :class="{
          active: currentPage === totalPages + 1
        }"
        class="button add-page-btn"
        @click="addPage"
      >
        + 添加页
      </button>
      <button
        class="button page-nav-btn"
        :class="{ active: currentPage === -1 }"
        @click="setPage(-1)"
      >
        &nbsp;最终页面&nbsp;
      </button>
    </div>

    <!-- 问题编辑 -->
    <div class="content">
      <div class="questions">
        <div v-if="!hasQuestions" class="no-questions">
          当前页面为空，请添加题目。
        </div>
        <div
          v-for="(question, index) in currentPageQuestions"
          :key="index"
          class="question-item"
          :class="{
            selected: question.id === selectedQuestionId,
            dragging: index === draggedIndex
          }"
          @click="selectQuestion(question.id)"
        >
          <div class="question-header">
            <div>
              <span
                class="question-title"
                v-if="question.id !== selectedQuestionId"
                >{{
                  question.id +
                  '.&nbsp;' +
                  (question.title || '未命名问题 - ' + question.id)
                }}</span
              >
              <input
                type="text"
                v-if="question.id === selectedQuestionId"
                v-model="question.title"
                :size="2 * question.title.length || 20"
                placeholder="请输入题目标题"
                @click.stop=""
                :style="{ maxWidth: '50vw' }"
              />
            </div>
            <div
              class="drag-btn"
              @mousedown="startDrag(index, $event)"
              v-if="question.id !== selectedQuestionId"
            >
              <span></span>
              <span></span>
              <span></span>
            </div>
            <!-- 地图切换滑块 -->
            <div
              class="type-toggle"
              v-show="question.type !== 1 && question.id === selectedQuestionId"
              @click.stop
            >
              <span>单选题</span>
              <label class="toggle">
                <input
                  type="checkbox"
                  v-model="isMultiple"
                  @change="toggleType(question.id)"
                />
                <span class="slider"></span>
              </label>
              <span>多选题</span>
            </div>
          </div>

          <div
            v-if="question.type !== 1 && question.id !== selectedQuestionId"
            class="option-body"
          >
            <div v-for="(option, optIndex) in question.options" :key="optIndex">
              <div>
                <input type="radio" v-if="question.type === 0" />
                <input type="checkbox" v-if="question.type === 2" />
                <span>&nbsp;{{ question.options[optIndex] }}</span>
              </div>
            </div>
          </div>

          <!-- 只有选中的题目才可以修改 -->
          <div v-if="question.id === selectedQuestionId" class="question-body">
            <div v-if="question.type !== 1">
              <div
                v-for="(option, optIndex) in question.options"
                :key="optIndex"
              >
                <input
                  type="text"
                  v-model="question.options[optIndex]"
                  :size="2 * question.options[optIndex].length || 20"
                  placeholder="请输入选项"
                  @click.stop=""
                  :style="{ maxWidth: '50vw' }"
                />
                <span
                  @click.stop="removeOption(index, optIndex)"
                  class="question-btn iconfont icon-delete"
                >
                </span>
              </div>
              <div class="add-option-box">
                <div @click.stop="addOption(index)" class="add-option-btn">
                  + 添加选项
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 用户操作 -->
    <div class="add-question">
      <button @click="addQuestion(0)" class="button">
        {{ windowWidth > 768 ? '+ 新建选择题' : '新选择' }}
      </button>
      <button @click="addQuestion(1)" class="button">
        {{ windowWidth > 768 ? '+ 新建填空题' : '新填空' }}
      </button>
      <button @click="removeQuestion" class="button del-btn">
        {{ windowWidth > 768 ? '- 删除选中题目' : '删除' }}
      </button>
      <button @click="saveChanges" class="button save-btn">保存</button>
    </div>
  </div>
</template>

<script>
import { getQuestionInfo, uploadQuestionInfo } from '@/api/api'
import AlertBox from '@/components/AlertBox.vue'
export default {
  name: 'EditQFrame',
  components: {
    AlertBox
  },
  props: {
    encodedId: {
      type: Number,
      default: () => {
        return -1
      }
    },
    createdQuestions: {
      type: Array,
      required: false,
      default: () => {
        return []
      }
    }
  },
  data() {
    return {
      showTutorial: true,
      tutorialPage: 1,
      alertContent: '',
      questions: [], // 问卷数据
      finalQuestions: [], // 最终页面问卷
      currentPage: 1, // 当前页面
      selectedQuestionId: null, // 当前选中的题目 ID
      draggedIndex: null, // 当前被拖动的题目索引
      lastMouseY: null, // 上一次鼠标位置
      windowWidth: window.innerWidth, // 窗口宽度
      windowHeight: window.innerHeight // 窗口高度
    }
  },
  computed: {
    totalPages() {
      return Math.max(...this.questions.map((q) => q.page), 1)
    },
    currentPageQuestions() {
      if (this.currentPage === -1)
        return this.finalQuestions.filter((q) => q.page === this.currentPage)
      else return this.questions.filter((q) => q.page === this.currentPage)
    },
    hasQuestions() {
      return this.currentPageQuestions.length > 0
    },
    computedSize() {
      return {
        width: this.windowWidth > 768 ? '80%' : '100%',
        height: this.windowHeight > 600 ? '80%' : '100%'
      }
    },
    isMultiple() {
      var targetQuestion = null
      if (this.currentPage === -1) {
        this.finalQuestions.forEach((q) => {
          if (q.id === this.selectedQuestionId) {
            targetQuestion = q
          }
        })
      } else {
        this.questions.forEach((q) => {
          if (q.id === this.selectedQuestionId) {
            targetQuestion = q
          }
        })
      }
      if (targetQuestion && targetQuestion.type === 2) return true
      return false
    }
  },
  mounted() {
    // 监听窗口大小变化
    window.addEventListener('resize', this.updateWindowSize)
  },
  beforeUnmount() {
    // 移除监听器
    window.removeEventListener('resize', this.updateWindowSize)
  },
  methods: {
    tutorialPageChange(change) {
      if (change === -1 && this.tutorialPage === 1) return
      if (change === 1 && this.tutorialPage === 2) {
        this.showTutorial = false
        return
      }
      this.tutorialPage += change
    },
    closeFrame() {
      this.alertContent = '未保存的更改将会丢失，确定要退出吗?'
    },
    exit() {
      this.$emit('save')
      this.alertContent = ''
      this.showTutorial = true
      this.tutorialPage = 1
    },
    // 页面导航相关
    setPage(page) {
      this.clearNullOptions()
      this.currentPage = page
      this.selectedQuestionId = null
    },
    addPage() {
      this.clearNullOptions()
      this.currentPage = this.totalPages + 1
    },

    // 问题编辑相关
    addQuestion(type) {
      this.clearNullOptions()
      const newQuestion = {
        id:
          this.currentPage === -1
            ? this.finalQuestions.length + 1
            : this.questions.length + 1,
        title: '',
        type,
        options: [],
        page: this.currentPage === -1 ? -1 : this.currentPage
      }
      if (this.currentPage === -1) this.finalQuestions.push(newQuestion)
      else this.questions.push(newQuestion)
    },
    removeQuestion() {
      this.clearNullOptions()
      if (this.selectedQuestionId) {
        const question = this.currentPageQuestions.find(
          (q) => q.id === this.selectedQuestionId
        )
        if (this.currentPage === -1)
          this.finalQuestions = this.finalQuestions.filter(
            (q) => q !== question
          )
        else this.questions = this.questions.filter((q) => q !== question)
        if (question.id === this.selectedQuestionId) {
          this.selectedQuestionId = null // 清除选中状态
        }
        this.resetQuestionId()
      } else {
        this.alertContent = '请先选中需要删除的题目!'
      }
    },
    addOption(questionIndex) {
      this.currentPageQuestions[questionIndex].options.push('')
    },
    removeOption(questionIndex, optionIndex) {
      this.currentPageQuestions[questionIndex].options.splice(optionIndex, 1)
    },
    resetQuestionId() {
      this.clearNullOptions()
      this.finalQuestions.forEach((q, index) => (q.id = index + 1))
      this.questions.forEach((q, index) => (q.id = index + 1))
    },
    clearNullOptions() {
      this.finalQuestions.forEach((q) => {
        var newOptions = []
        q.options.forEach((opt) => {
          if (opt !== '' && opt !== null) {
            newOptions.push(opt)
          }
        })
        q.options = newOptions
      })
      this.questions.forEach((q) => {
        var newOptions = []
        q.options.forEach((opt) => {
          if (opt !== '' && opt !== null) {
            newOptions.push(opt)
          }
        })
        q.options = newOptions
      })
    },
    checkNulls() {
      this.clearNullOptions()
      var hasNull = false
      this.questions.forEach((q) => {
        if (q.title === '' || q.title === null) {
          hasNull = true
          return
        }
      })
      this.finalQuestions.forEach((q) => {
        if (q.title === '' || q.title === null) {
          hasNull = true
          return
        }
      })
      return hasNull
    },
    toggleType(questionId) {
      if (this.currentPage === -1)
        this.finalQuestions.forEach((q) => {
          if (q.id === questionId) {
            if (q.type === 0) q.type = 2
            else q.type = 0
          }
        })
      else
        this.questions.forEach((q) => {
          if (q.id === questionId) {
            if (q.type === 0) q.type = 2
            else q.type = 0
          }
        })
    },

    // 用户行为相关
    saveChanges() {
      const hasNull = this.checkNulls()
      if (hasNull) {
        this.alertContent = '存在空标题!'
        return
      }
      console.log('问卷已保存:', this.questions)
      this.submitQInfo()
      this.showTutorial = true
      this.tutorialPage = 1
    },
    selectQuestion(id) {
      this.clearNullOptions()
      if (this.selectedQuestionId === id) this.selectedQuestionId = null
      else this.selectedQuestionId = id // 设置选中的题目 ID
    },
    deselectQuestion() {
      this.clearNullOptions()
      this.selectedQuestionId = null // 清除选中状态
    },

    // 拖动相关
    startDrag(index, event) {
      event.preventDefault() // 阻止默认行为
      this.draggedIndex = index // 记录被拖动的题目索引
      this.lastMouseY = event.clientY // 初始化鼠标位置
      document.addEventListener('mousemove', this.onDrag)
      document.addEventListener('mouseup', this.endDrag)
    },
    onDrag(event) {
      const mouseY = event.clientY // 当前鼠标位置
      const draggedElement =
        this.$el.querySelectorAll('.question-item')[this.draggedIndex]

      // 复制当前页题目到一个新数组
      const updatedPageQuestions = [...this.currentPageQuestions]

      // 遍历当前页的所有题目，检测是否需要交换位置
      const items = this.$el.querySelectorAll('.question-item')
      items.forEach((item, targetIndex) => {
        if (item === draggedElement) return // 跳过自身

        const rect = item.getBoundingClientRect() // 获取题目区域
        if (
          mouseY > rect.top && // 鼠标进入目标题目区域
          mouseY < rect.bottom &&
          targetIndex !== this.draggedIndex
        ) {
          // 交换题目的位置
          const tempQuestion = { ...updatedPageQuestions[targetIndex] } // 深拷贝目标题目
          const tempId = updatedPageQuestions[targetIndex].id // 暂存目标题目ID

          // 更新目标题目的内容和ID
          updatedPageQuestions[targetIndex] = {
            ...updatedPageQuestions[this.draggedIndex],
            id: tempId
          }

          // 更新拖动题目的内容和ID
          updatedPageQuestions[this.draggedIndex] = {
            ...tempQuestion,
            id: updatedPageQuestions[this.draggedIndex].id
          }

          // 更新全局 questions 数据
          this.updateQuestions(updatedPageQuestions)

          // 更新拖动索引
          this.draggedIndex = targetIndex
        }
      })

      this.lastMouseY = mouseY // 更新鼠标位置
    },
    updateQuestions(updatedPageQuestions) {
      console.log(updatedPageQuestions)
      const updatedIds = new Set(updatedPageQuestions.map((q) => q.id))

      const oldQuestions =
        this.currentPage === -1 ? this.finalQuestions : this.questions

      // 遍历全局 questions 并更新属于当前页的题目
      if (this.currentPage === -1)
        this.finalQuestions.forEach((q, index) => {
          if (updatedIds.has(q.id)) {
            // 查找 updatedPageQuestions 中对应的题目
            const updatedQuestion = updatedPageQuestions.find(
              (uq) => uq.id === q.id
            )
            console.log(updatedQuestion.title)
            if (updatedQuestion) {
              oldQuestions[index] = updatedQuestion // 替换为更新后的题目
            }
          }
        })
      else
        this.questions.forEach((q, index) => {
          if (updatedIds.has(q.id)) {
            // 查找 updatedPageQuestions 中对应的题目
            const updatedQuestion = updatedPageQuestions.find(
              (uq) => uq.id === q.id
            )
            console.log(updatedQuestion.title)
            if (updatedQuestion) {
              oldQuestions[index] = updatedQuestion // 替换为更新后的题目
            }
          }
        })
    },
    endDrag() {
      // 停止拖动
      document.removeEventListener('mousemove', this.onDrag)
      document.removeEventListener('mouseup', this.endDrag)
      this.draggedIndex = null // 清空拖动状态
    },
    // 更新窗口大小
    updateWindowSize() {
      this.windowWidth = window.innerWidth
      this.windowHeight = window.innerHeight
    },
    async getQInfo() {
      if (this.encodedId === -1) {
        if (this.createdQuestions.length !== 0)
          this.createdQuestions.forEach((page) => {
            if (page.page === -1)
              page.questions.forEach((q) => {
                this.finalQuestions.push({
                  id: q.number + 1,
                  type: q.type,
                  title: q.description,
                  options: q.options,
                  page: -1
                })
              })
            else
              page.questions.forEach((q) => {
                this.questions.push({
                  id: q.number + 1,
                  type: q.type,
                  title: q.description,
                  options: q.options,
                  page: page.page + 1
                })
              })
          })
        return
      }
      const { status, data } = await getQuestionInfo(this.encodedId)
      console.log('获取问卷信息: ', status, data)
      if (status === 200) {
        if (data.code === 50000) {
          this.alertContent = '加载问卷信息失败!'
          return
        }
        data.data.forEach((page) => {
          if (page.page === -1)
            page.questions.forEach((q) => {
              this.finalQuestions.push({
                id: q.number + 1,
                type: q.type,
                title: q.description,
                options: q.options,
                page: -1
              })
            })
          else
            page.questions.forEach((q) => {
              this.questions.push({
                id: q.number + 1,
                type: q.type,
                title: q.description,
                options: q.options,
                page: page.page + 1
              })
            })
        })
      } else {
        this.alertContent = '加载问卷信息失败!'
      }
    },
    async submitQInfo() {
      var transferred_questions = []
      this.finalQuestions.forEach((q) => {
        transferred_questions.push({
          description: q.title,
          number: q.id - 1,
          options: q.options,
          type: q.type,
          page: q.page
        })
      })
      this.questions.forEach((q) => {
        transferred_questions.push({
          description: q.title,
          number: q.id - 1,
          options: q.options,
          type: q.type,
          page: q.page - 1
        })
      })

      const grouped = transferred_questions.reduce((acc, item) => {
        if (!acc[item.page]) {
          acc[item.page] = []
        }
        acc[item.page].push(item)
        return acc
      }, {})

      // 转换为数组格式
      const surveysFormDTOs = Object.keys(grouped).map((key) => ({
        page: key,
        questions: grouped[key]
      }))
      console.log(surveysFormDTOs)

      if (this.encodedId === -1) {
        this.$emit('save', surveysFormDTOs)
        return
      }

      const { status, data } = await uploadQuestionInfo({
        encodedId: this.encodedId,
        surveysFormDTOs: surveysFormDTOs
      })
      console.log('上传修改的问卷: ', status, data)
      this.$emit('save')
    }
  },
  created() {
    this.getQInfo()
  }
}
</script>

<style scoped>
/* title相关 */
@keyframes edit-qframe-anima {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
.edit-qframe {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 80%;
  height: 80%;
  background: var(--white);
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  overflow: hidden; /* 禁止整个组件滚动 */
  display: flex;
  flex-direction: column;
  user-select: none; /* 禁用文本选择 */
  z-index: 3000;
  animation: edit-qframe-anima 0.3s ease;
}
.tutorial {
  display: flex;
  flex-direction: column;
  position: absolute;
  width: 100%;
  height: 100%;
  background-color: var(--white);
  z-index: 1000;
}
.tutorial-header {
  display: flex;
  justify-content: left;
  width: 100%;
  height: 50px;
  background-color: var(--mint-dark);
  color: var(--white);
  line-height: 50px;
  font-size: 1.5rem;
  font-weight: 700;
}
.tutorial-header p {
  margin: 0 20px;
}
.tutorial img {
  margin: 30px auto;
  width: 80%;
  height: 80%;
}
.tutorial-btns {
  display: flex;
  justify-content: space-between;
  position: absolute;
  bottom: 0;
  width: 100%;
  gap: 20px;
}
.tutorial-btn {
  margin: 10px;
  height: 50px;
  line-height: 35px;
}
.header {
  display: flex;
  justify-content: space-between;
  padding: 10px 20px;
  background: var(--mint-dark);
  color: var(--white);
}
.header h2 {
  margin: 0;
}
.header h3 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  cursor: pointer;
}
.header h3:hover {
  color: red;
}

/* 页面导航相关 */
.page-navigation {
  display: flex;
  padding: 0.5rem;
  gap: 10px;
  white-space: nowrap;
  overflow: auto;
}
.page-navigation .page-nav-btn,
.page-navigation .add-page-btn {
  background-color: var(--white);
  color: var(--mint);
  padding: 5px 20px;
  font-size: 1rem;
  font-weight: 700;
}
.page-navigation .active,
.page-navigation .page-nav-btn:hover,
.page-navigation .add-page-btn:hover {
  background-color: var(--mint);
  color: var(--white);
}

/* 题目编辑相关 */
.content {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto; /* 仅内容区域允许垂直滚动 */
}
.questions {
  flex: 1;
  margin-bottom: 20px;
}
.drag-btn {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.drag-btn span {
  width: 1rem;
  height: 3px;
  background-color: var(--mint);
  border-radius: 1px;
}
.question-item.dragging {
  box-shadow: 0 0 8px 4px var(--mint-light);
  cursor: grabbing;
}
.no-questions {
  text-align: center;
  color: var(--mint-dark);
  font-size: 1.2rem;
  font-weight: 700;
  margin-top: 20px;
}
@keyframes questionItemAnima {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
.question-item {
  padding: 10px;
  margin-bottom: 10px;
  background-color: var(--white);
  border: 2px solid var(--mint-light);
  border-radius: 5px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  cursor: pointer;
  animation: questionItemAnima 0.3s ease;
}
.question-item.selected {
  border-color: var(--mint);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}
.question-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  font-weight: 700;
}
.question-title {
  display: inline-block;
  max-width: 100%;
  word-wrap: break-word;
  word-break: break-all;
  white-space: normal;
  text-align: left;
}

/* 滑块切换按钮样式 */
.type-toggle {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  background-color: transparent;
  z-index: 1000;
}

.toggle {
  position: relative;
  display: inline-block;
  width: 40px;
  height: 20px;
}

.toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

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

.slider:before {
  position: absolute;
  content: '';
  height: 14px;
  width: 14px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.4s;
  border-radius: 50%;
}

input:checked + .slider {
  background-color: var(--mint);
}

input:checked + .slider:before {
  transform: translateX(20px);
}

.option-body {
  display: flex;
  justify-content: left;
  gap: 1rem;
  flex-wrap: wrap;
}
.question-body {
  text-align: left;
}
.question-body .question-btn {
  margin-left: 0.5rem;
  font-size: 1.3rem;
  background-color: var(--white);
  color: var(--mint-dark);
}
.add-option-box {
  display: flex;
  justify-content: space-between;
}
.question-body .add-option-btn {
  margin: 0.5rem;
  width: 6rem;
  color: var(--white);
  background-color: var(--mint);
  border: 4px solid var(--mint);
  border-radius: 8px;
  box-sizing: border-box;
  font-size: 1rem;
  font-weight: 700;
  text-align: center;
  border-radius: 4px;
  transition: all 0.3s ease;
}
.question-body .add-option-btn:hover {
  background-color: var(--mint-light);
}
input {
  border: 1px solid var(--mint-dark);
  color: var(--mint-dark);
  border-radius: 8px;
  font-size: 1rem;
  max-width: 65rem;
}

/* 用户操作相关 */
.add-question {
  padding: 0.5rem;
  width: 100%;
  display: flex;
  gap: 10px;
}
.button {
  padding: 5px 20px;
  font-size: 1rem;
  font-weight: 700;
}
.add-question .save-btn {
  position: absolute;
  right: 0.5rem;
}
.add-question .del-btn:hover {
  color: red;
}
</style>

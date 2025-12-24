<template>
  <div class="qframe-content" v-if="showFrame">
    <!-- 题目非空警示框 -->
    <AlertBox
      class="finish-all-alert"
      v-if="alertContent !== ''"
      :message="alertContent"
      @close="alertContent = ''"
      @cancel="alertContent = ''"
      @confirm="alertContent = ''"
    ></AlertBox>
    <!-- 关闭按钮 -->
    <button class="close-btn" @click="closeFrame">X</button>
    <!-- 标题 -->
    <h2>问卷</h2>
    <form>
      <!-- 当前页问题 -->
      <div
        v-for="(question, index) in currentQuestions"
        :key="question.id"
        class="question-item"
      >
        <label :for="`question-${question.id}`">
          <span style="font-weight: 700">{{ index + 1 }}. </span>
          <span>{{ question.title }}</span>
        </label>

        <!-- 选择题 -->
        <div v-if="question.type === 0" class="options">
          <div
            v-for="(option, optIndex) in question.option"
            :key="optIndex"
            class="option-item"
          >
            <input
              type="radio"
              :id="`question-${question.id}-option-${optIndex}`"
              :name="`question-${question.id}`"
              :value="optIndex"
              v-model="this.answers[question.id - 1].option"
            />
            <label :for="`question-${question.id}-option-${optIndex}`">
              {{ option }}
            </label>
          </div>
        </div>

        <!-- 多选题 -->
        <div v-if="question.type === 2" class="options">
          <div
            v-for="(option, optIndex) in question.option"
            :key="optIndex"
            class="option-item"
          >
            <input
              type="checkbox"
              :id="`question-${question.id}-option-${optIndex}`"
              :value="optIndex"
              v-model="this.answers[question.id - 1].options[optIndex]"
            />
            <label :for="`question-${question.id}-option-${optIndex}`">
              {{ option }}
            </label>
          </div>
        </div>

        <!-- 填空题 -->
        <div v-else-if="question.type === 1" class="input-item">
          <input
            type="text"
            :id="`question-${question.id}`"
            v-model="answers[question.id - 1].text"
            placeholder="请输入答案"
          />
        </div>
      </div>

      <!-- 导航按钮 -->
      <div class="navigation">
        <button
          type="button"
          class="nav-btn button"
          :disabled="currentPage === 0"
          @click="prevPage"
        >
          上一页
        </button>
        <button
          v-if="!isLastPage"
          type="button"
          class="nav-btn button"
          :disabled="!isLastPage && !canProceed"
          @click="nextPage"
        >
          下一页
        </button>
        <button
          v-else
          type="submit"
          class="submit-btn button"
          @click="handleSubmit"
        >
          &#8197;提&ensp;交&#8197;
        </button>
      </div>
    </form>
  </div>
</template>

<script>
import AlertBox from './AlertBox.vue'

export default {
  name: 'QFrame',
  components: {
    AlertBox
  },
  props: {
    showFrame: {
      type: Boolean,
      required: true
    },
    questions: {
      type: Array,
      required: true,
      default: () => []
    }
  },
  data() {
    return {
      alertContent: '',
      answers: [], // 用于存储用户的答案
      currentPage: 0 // 当前页索引
    }
  },
  computed: {
    currentQuestions() {
      // 获取当前页的问题
      return this.questions[this.currentPage] || []
    },
    isLastPage() {
      // 判断是否为最后一页
      return this.currentPage === this.questions.length - 1
    },
    canProceed() {
      // 判断是否可以进入下一页（这里可以根据需求加校验逻辑）
      return true // 默认总是可以切换
    }
  },
  methods: {
    handleSubmit(event) {
      event.preventDefault() // 阻止默认行为
      // 非空检测
      var completed = true
      this.answers.forEach((ans) => {
        if (ans.options.length !== 0) return
        if (ans.option === -1 && ans.text === '') completed = false
      })
      if (completed === false) {
        this.alertContent = '请填写所有题目后再提交!'
        return
      }
      // answer映射
      var finalAnswer = []
      this.answers.forEach((ans) => {
        if (ans.options.length === 0) {
          finalAnswer.push({
            questionId: ans.questionId,
            number: ans.number,
            option: ans.option,
            text: ans.text
          })
        } else {
          ans.options.forEach((option, index) => {
            if (!option) return
            finalAnswer.push({
              questionId: ans.questionId,
              number: ans.number,
              option: index,
              text: ans.text
            })
          })
        }
      })

      console.log('用户答案：', finalAnswer)
      this.$emit('questionnairSubmit', finalAnswer)
    },
    nextPage() {
      if (this.currentPage < this.questions.length - 1) {
        this.currentPage++
      }
    },
    prevPage() {
      if (this.currentPage > 0) {
        this.currentPage--
      }
    },
    closeFrame() {
      this.$emit('close') // 通知父组件关闭问卷框
    }
  },
  created() {
    this.answers = []
    this.questions.forEach((page) => {
      page.forEach((q) => {
        var emptyAnswer = {
          questionId: q.questionId,
          number: q.id,
          option: -1,
          text: '',
          options: []
        }
        if (q.type === 2)
          q.option.forEach(() => {
            emptyAnswer.options.push(false)
          })
        this.answers.push(emptyAnswer)
      })
    })
  }
}
</script>

<style scoped>
@keyframes qframe-anima {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
.qframe-content {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background-color: var(--white);
  border-radius: 10px;
  padding: 20px;
  box-sizing: border-box;
  overflow: auto;
  animation: qframe-anima 0.3s ease;
}

.qframe-content h2 {
  text-align: center;
  margin-bottom: 1rem;
  font-size: 2rem;
  font-weight: 700;
}

.qframe-content .question-item {
  margin-bottom: 1rem;
  font-size: 1.2rem;
  text-align: left;
}

.qframe-content .options {
  margin-top: 0.5rem;
  display: flex;
  text-align: left;
  gap: 1rem;
}

.option-item {
  display: flex;
  align-items: center;
  cursor: pointer;
}
input[type='text'] {
  font-size: 1rem;
  line-height: 1.5rem;
  color: var(--mint-dark);
  border: 2px solid var(--mint);
  border-radius: 1rem;
  font-size: 1rem;
  font-weight: 700;
  outline: none; /* 去掉默认的聚焦样式 */
  accent-color: var(--mint);
  transition: all 0.3s ease;
}
input[type='text']:focus {
  color: var(--mint);
  box-shadow: 0 0 6px var(--mint-light);
  border: 2px solid var(--mint-light);
}
input[type='checkbox'],
input[type='radio'] {
  width: 1rem;
  height: 1rem;
  accent-color: var(--mint);
  cursor: pointer;
  transition: all 0.3s;
}
input[type='checkbox']:checked,
input[type='radio']:checked,
input[type='checkbox']:focus,
input[type='radio']:focus {
  background-color: var(--mint);
}
/* 未选中样式 */
input[type='radio'] + label,
input[type='checkbox'] + label {
  padding: 0 0.5rem;
  border: 2px solid transparent;
  border-radius: 1rem;
  box-sizing: border-box;
  cursor: pointer;
  transition: all 0.3s ease;
}
/* 选中样式 */
input[type='radio']:checked + label,
input[type='checkbox']:checked + label {
  background-color: var(--mint-light);
  color: var(--white);
  box-shadow: 0 0 5px var(--mint-light);
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
}

.input-item {
  margin-top: 0.5rem;
}

.navigation {
  display: flex;
  justify-content: space-between;
  margin-top: 2rem;
}

.button {
  display: block;
  padding: 10px 20px;
  margin: 2rem auto;
  font-size: 1rem;
  font-weight: 700;
}

.nav-btn:disabled {
  background-color: var(--white);
  color: var(--mint);
  cursor: not-allowed;
}

.close-btn {
  position: absolute;
  right: 5%;
  top: 5%;
  background-color: var(--mint);
  border: 2px solid var(--mint);
  border-radius: 20%;
  font-size: 1rem;
  font-weight: 700;
  color: var(--white);
  cursor: pointer;
  box-sizing: border-box;
  transition: all 0.3s ease;
}

.close-btn:hover {
  color: red;
  background-color: var(--mint-light);
}
</style>

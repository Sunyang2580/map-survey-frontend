<template>
  <div id="survey-page">
    <!-- 未开放警示框 -->
    <AlertBox
      class="not-open-alert"
      v-if="
        alertContent === '调查未开放!' || alertContent === '加载调查信息失败!'
      "
      :message="alertContent"
      @close="this.$router.push({ path: '/thank' })"
      @cancel="this.$router.push({ path: '/thank' })"
      @confirm="this.$router.push({ path: '/thank' })"
    ></AlertBox>
    <!-- 标点相关警示框 -->
    <AlertBox
      class="point-alert"
      v-if="alertContent === '请先处理当前标点!'"
      :message="alertContent"
      @close="alertContent = ''"
      @cancel="alertContent = ''"
      @confirm="alertContent = ''"
    ></AlertBox>
    <!-- 地图组件 -->
    <AMap
      :loadInfoCompleted="loadInfoCompleted"
      :lat_lng="{ lat: surveyInfo.latitude, lng: surveyInfo.longitude }"
      :selectedMarker="selectedMarker"
      :markering="markering"
      :questionnairCompleted="questionnairCompleted"
      :answers="answers"
      :tutorial="tutorial"
      @markerSet="handleMarkerSet"
      @confirmMarker="handleConfirmMarker"
      @cancelMarker="handleCancelMarker"
      @openQuestionnair="handleOpenQFrame"
      @completeSurvey="handleCompleteSurvey"
    ></AMap>

    <!-- 新建标点浮窗 -->
    <div class="marker-window" :style="markerWindowStyle">
      <button class="button-dark toggle-btn" @click="toggleWindow">
        {{ isWindowOpen ? '关闭' : '新建标点' }}
      </button>
      <div v-if="isWindowOpen" class="marker-content">
        <!-- 类别列表 -->
        <h3>选择类别</h3>
        <ul class="category-list">
          <div v-for="(category, index) in categories" :key="index">
            <li
              v-if="
                selectedCategory === null ||
                selectedCategory?.name === category.name
              "
              @click="selectCategory(category)"
              :class="{ selected: selectedCategory?.name === category.name }"
              class="category-item"
            >
              {{ category.name }}
            </li>
          </div>
        </ul>

        <!-- 类别详情 -->
        <div v-if="selectedCategory" class="category-detail">
          <h4>{{ selectedCategory.name }} 简介</h4>
          <p>{{ selectedCategory.description }}</p>
          <ul>
            <li
              v-for="(subtype, index) in selectedCategory.points"
              :key="index"
              class="subtype-item"
            >
              <strong>{{ subtype.type }}</strong>
              <ul>
                <li
                  v-for="(point, idx) in subtype.list"
                  :key="idx"
                  @click="selectMarker(point)"
                  :class="{ selected: selectedMarker?.name === point }"
                  class="point-item"
                >
                  {{ point }}
                </li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 问卷浮窗 -->
    <div class="qframe-container" v-if="showFrame">
      <QFrame
        class="markerQFrame"
        :questions="questions"
        @questionnairSubmit="handleSubmit"
        :showFrame="showFrame"
        @close="showFrame = false"
      ></QFrame>
    </div>

    <!-- 最后问卷 -->
    <div class="qframe-container" v-if="surveyCompleted">
      <QFrame
        class="finalQFrame"
        :questions="finalQuestions"
        :showFrame="surveyCompleted"
        @close="surveyCompleted = false"
        @questionnairSubmit="handleFinalSubmit"
      ></QFrame>
    </div>
  </div>
</template>

<script>
import AMap from '@/components/AMap.vue'
import QFrame from '@/components/QFrame.vue'
import { getSurveyInfo, submitPoints, getQuestionInfo } from '@/api/api'
import AlertBox from '@/components/AlertBox.vue'

export default {
  name: 'SurveyPage',
  components: {
    AMap,
    QFrame,
    AlertBox
  },
  data() {
    return {
      alertContent: '',
      isWindowOpen: false, // 控制浮窗显示
      windowHeight: window.innerHeight, // 当前窗口高度
      categories: [
        {
          name: '游憩与社交',
          description:
            '在工作之外的闲暇时间与自然环境的互动，涉及人与人，人与自然环境之间的身体互动。如散步，遛狗，爬山，跑步，骑自行车，野餐或划船等。',
          points: [
            {
              type: '静态游憩',
              list: [
                '观喂动物',
                '赏花观叶',
                '观赏水景',
                '游船戏水',
                '静坐独处',
                '其他静态游憩活动'
              ]
            },
            {
              type: '动态游憩',
              list: [
                '散步遛弯',
                '跑步竞走',
                '气功拳术',
                '瑜伽拉伸',
                '下棋/打牌',
                '唱歌/戏曲',
                '舞蹈体操',
                '球类运动',
                '龙舟训练',
                '其他动态游憩活动'
              ]
            },
            {
              type: '社会交往',
              list: [
                '户外野餐',
                '亲子陪伴',
                '团建活动',
                '闲坐攀谈',
                '其他社会交往活动'
              ]
            }
          ]
        },
        {
          name: '创作与表达',
          description:
            '在工作之外的闲暇时间与自然环境的互动，受当地自然环境所启发，具有一定地域特色的有意识地表达与创作。如绘画、摄影、写作、诗歌，以及有组织的表演等。',
          points: [
            {
              type: '创作表达',
              list: ['拍照摄影', '视频创作', '绘画书法', '其他艺术创作表达活动']
            }
          ]
        },
        {
          name: '生产与照料',
          description:
            '模糊工作与非工作的边界的与自然环境的互动，包括对自然环境的保护和管理，以及在自然环境中开展的一系列生产劳作活动。例如，自然科普教育，园艺活动，粮食生产、环境志愿服务等。',
          points: [
            {
              type: '生产与照料',
              list: [
                '自然教育',
                '科学研究',
                '果树种植/农田耕作',
                '水产/家禽养殖',
                '公园环境管理',
                '志愿服务',
                '其他生产及自然管护活动'
              ]
            }
          ]
        },
        {
          name: '采集与消费',
          description:
            '模糊工作与非工作的边界的与自然环境的互动，包括从自然系统中采集物品， 以及为具有当地特色的作品而消费的一系列行为。如采摘果蔬， 采集草本药材，捕鱼垂钓，购买当地特产，有偿观赏当地特色民俗表演等。',
          points: [
            {
              type: '采集与消费',
              list: ['采摘野生植物', '垂钓捕捞', '其他和采集与消费相关的活动']
            }
          ]
        },
        {
          name: '其他',
          description: '其他重要意义的点。',
          points: [
            {
              type: '其他活动',
              list: ['其他']
            }
          ]
        }
      ],
      selectedCategory: null, // 当前选中的类别
      selectedMarker: null, // 当前选中的标点信息
      questions: [],
      finalQuestions: [],
      answers: null,
      markerList: null,
      showFrame: false, // 显示问卷框
      markering: false, // 是否正在标点
      questionnairCompleted: false, // 是否完成问卷
      surveyCompleted: false, // 是否完成调查

      loadInfoCompleted: false,
      surveyInfo: {
        description: '',
        endTime: '',
        latitude: 0,
        location: '',
        longitude: 0,
        startTime: '',
        title: ''
      },
      tutorial: ''
    }
  },
  computed: {
    // 动态设置浮窗最大高度
    markerWindowStyle() {
      const maxHeight = this.windowHeight * 0.8 // 窗口高度的 80%
      return {
        maxHeight: `${maxHeight}px`,
        overflowY: 'auto' // 超出部分滚动显示
      }
    },
    encodedId() {
      return this.$route.params.encodedId
    }
  },
  methods: {
    // 浮窗相关
    // 打开/关闭浮窗
    toggleWindow() {
      if (this.isWindowOpen) {
        this.isWindowOpen = false
        this.tutorial = '请点击新建标点'
      } else {
        this.isWindowOpen = true
        this.tutorial = '请选择标点类别'
      }
      // this.isWindowOpen = !this.isWindowOpen
      this.selectedCategory = null
      this.selectedMarker = null
    },

    // 标点信息选择相关
    // 选择标点类别
    selectCategory(category) {
      if (this.markering) {
        this.alertContent = '请先处理当前标点!'
        return
      }
      if (this.selectedCategory === category) {
        this.selectedCategory = null
        return
      }
      this.selectedCategory = category
      this.selectedMarker = null // 重置标点选择
      this.tutorial = '请选择标点子类'
    },
    // 选择标点名称
    selectMarker(point) {
      if (this.markering) {
        this.alertContent = '请先处理当前标点!'
        return
      }
      this.selectedMarker = {
        category: this.selectedCategory.name,
        name: point
      }
      this.tutorial = '已选择标点'
      console.log('选中的标点信息：', this.selectedMarker)
    },
    // 放置标点
    handleMarkerSet(marker) {
      console.log('已放置标点: ', marker)
      this.markering = true
      this.tutorial = '标点可拖动，请点击填写问卷或取消放置'
    },
    // 确认标点
    handleConfirmMarker(marker) {
      console.log('确认的标点信息:', marker)
      this.markering = false
      this.showFrame = false
      this.questionnairCompleted = false
      this.answers = null
      this.toggleWindow()
      this.tutorial = '请点击新建标点'
    },
    // 取消放置标点
    handleCancelMarker(marker) {
      console.log('取消放置标点: ', marker)
      this.markering = false
      this.showFrame = false
      this.questionnairCompleted = false
      this.toggleWindow()
      this.tutorial = '请点击新建标点'
    },
    // 填写问卷
    handleOpenQFrame(marker) {
      console.log('为这个标点打开问卷框: ', marker)
      this.showFrame = true
      this.tutorial = '请完成问卷'
    },

    // 窗口相关
    // 更新窗口大小
    updateWindowHeight() {
      this.windowHeight = window.innerHeight
    },

    // 问卷相关
    // 处理提交问卷
    handleSubmit(answers) {
      console.log('收到用户提交的答案:', answers)
      this.answers = answers
      this.showFrame = false
      this.questionnairCompleted = true
      // 在这里可以将答案发送到后端
    },

    // 调查相关
    // 完成调查
    handleCompleteSurvey(markerList) {
      console.log('完成调查，标点列表为: ', markerList)
      this.surveyCompleted = true
      this.markerList = markerList
      this.tutorial = '请填写问卷'
      if ((this, this.finalQuestions.length === 0)) {
        this.handleFinalSubmit([])
      }
    },
    // 提交最终问卷
    async handleFinalSubmit(finalAnswers) {
      console.log('最终问卷提交: ', finalAnswers)
      this.markerList.forEach((point) => {
        point.answers = [...point.answers, ...finalAnswers]
      })
      console.log('最终标点及问卷: ', this.markerList)
      this.surveyCompleted = false
      // 预览模式不可提交
      if (this.$route.params.preview === '0') {
        await submitPoints(this.encodedId, this.markerList)
        console.log('标点及问卷上传成功!')
      }
      this.$router.push({ path: '/thank' })
    },

    // 获取调查信息
    async getSInfo() {
      const { status, data } = await getSurveyInfo(this.encodedId)
      console.log('获取调查信息: ', status, data)

      if (status === 404) {
        this.$router.push({ path: '/404' })
      }
      if (data.code === 50000) {
        this.alertContent = '加载调查信息失败!'
        return
      }
      if (status === 200) {
        // 不是合法时间
        if (this.$route.params.preview === '0' && data.data.status !== 1) {
          console.log('status:', data.data.status)
          this.alertContent = '调查未开放!'
          return
        }
        this.surveyInfo = data.data
        console.log('调查信息: ', this.surveyInfo)
        this.loadInfoCompleted = true
        return
      }
    },
    async getQInfo() {
      const { status, data } = await getQuestionInfo(this.encodedId)
      console.log('获取问卷信息: ', status, data)
      if (status === 404) {
        this.$router.push({ path: '/404' })
      }
      if (data.code === 50000) {
        this.alertContent = '加载调查信息失败!'
        return
      }
      if (status === 200) {
        data.data.forEach((page) => {
          var q_page = []
          var final_page = []
          if (page.page === -1)
            page.questions.forEach((question) => {
              final_page.push({
                questionId: question.questionId,
                id: question.number + 1,
                type: question.type,
                title: question.description,
                option: question.options
              })
            })
          else
            page.questions.forEach((question) => {
              q_page.push({
                questionId: question.questionId,
                id: question.number + 1,
                type: question.type,
                title: question.description,
                option: question.options
              })
            })
          if (q_page.length !== 0) this.questions.push(q_page)
          if (final_page.length !== 0) this.finalQuestions.push(final_page)
          q_page = []
          final_page = []
        })
      }
      console.log('加载问卷信息: ', this.questions)
      console.log('加载最终问卷信息: ', this.finalQuestions)
    }
  },
  created() {
    this.getSInfo()
    this.getQInfo()
  },
  mounted() {
    this.tutorial = '请点击新建标点'
    window.addEventListener('resize', this.updateWindowHeight) // 监听窗口大小变化
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.updateWindowHeight) // 移除监听器
  }
}
</script>

<style scoped>
/* 浮窗样式 */
.marker-window {
  position: absolute;
  top: 85px;
  left: 10px;
  background-color: var(--white);
  opacity: 0.9;
  border-radius: 8px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  z-index: 1;
  padding: 10px;
  width: 300px;
}

.toggle-btn {
  width: 100%;
  padding: 10px;
  font-size: 1rem;
  font-weight: 700;
}

.marker-content {
  margin-top: 10px;
}

.category-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.category-item {
  cursor: pointer;
  padding: 5px 10px;
  margin-bottom: 5px;
  font-size: 1rem;
  font-weight: 700;
  color: var(--mint-dark);
  background-color: var(--white);
  border: 3px solid var(--mint-light);
  border-radius: 8px;
  box-sizing: border-box;
  transition:
    background-color 0.3s ease,
    color 0.3s ease;
}

.category-item:hover {
  background-color: var(--mint-light);
  color: var(--white);
}

.category-item.selected {
  background-color: var(--mint-light); /* 选中类别背景色 */
  color: var(--white);
}

.category-detail {
  /* margin: 1rem; */
  padding: 10px;
  background-color: var(--white);
  border-radius: 4px;
}

.category-detail h4 {
  margin: 5px auto;
  color: var(--mint-dark);
}

.category-detail ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.subtype-item {
  margin-bottom: 10px;
}

.subtype-item strong {
  display: block;
  margin: 1rem;
}

.point-item {
  cursor: pointer;
  padding: 5px 10px;
  margin-bottom: 5px;
  font-weight: 700;
  font-size: 1rem;
  background-color: var(--white);
  border: 3px solid var(--mint-light);
  border-radius: 8px;
  transition:
    background-color 0.3s ease,
    color 0.3s ease;
}

.point-item:hover {
  background-color: var(--mint-light);
  color: var(--white);
}

.point-item.selected {
  background-color: var(--mint-light);
  color: var(--white);
}

/* 问卷浮窗 */
.qframe-container {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 50vw;
  height: 70vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: var(--white);
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
  z-index: 2;
}
@media (max-width: 768px) {
  .qframe-container {
    width: 90vw;
    height: 90vh;
  }
}
</style>

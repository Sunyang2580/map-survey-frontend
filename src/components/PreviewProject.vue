<template>
  <div class="preview-box" :style="computedSize">
    <header class="header">
      <h2>项目信息</h2>
    </header>
    <div class="content">
      <span>项目名称：{{ questionnaireInfo.title }}</span>
      <div class="intro-container">
        <p class="head">项目介绍:</p>
        <p class="intro">{{ questionnaireInfo.description }}</p>
      </div>
      <span>团队名称：{{ questionnaireInfo.teamName }}</span>
      <div class="intro-container">
        <p class="head">团队介绍:</p>
        <p class="intro">{{ questionnaireInfo.teamInfo }}</p>
      </div>
      <span>地点：{{ questionnaireInfo.location }}</span>
      <span>经度：{{ questionnaireInfo.longitude }} </span>
      <span>纬度：{{ questionnaireInfo.latitude }}</span>
      <span>开始时间：{{ questionnaireInfo.startTime }}</span>
      <span>结束时间：{{ questionnaireInfo.endTime }}</span>
    </div>
    <div class="operation">
      <button @click="closePreview" class="close button">关闭</button>
      <button @click="previewQuestionnaire" class="preview button">预览</button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PreviewProject',
  props: {
    questionnaireInfo: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      windowWidth: window.innerWidth, // 窗口宽度
      windowHeight: window.innerHeight // 窗口高度
    }
  },
  computed: {
    computedSize() {
      return {
        width: this.windowWidth > 768 ? '40%' : '50%',
        height: this.windowHeight > 600 ? '40%' : '50%'
      }
    }
  },
  mounted() {
    // 监听窗口大小变化
    console.log('questionnaireInfo:', this.questionnaireInfo)
    window.addEventListener('resize', this.updateWindowSize)
  },
  beforeUnmount() {
    // 移除监听器
    window.removeEventListener('resize', this.updateWindowSize)
  },
  methods: {
    // 更新窗口大小
    updateWindowSize() {
      this.windowWidth = window.innerWidth
      this.windowHeight = window.innerHeight
    },

    // 关闭预览
    closePreview() {
      this.$emit('close')
    },

    // 预览问卷
    previewQuestionnaire() {
      if (this.questionnaireInfo.status === 4) {
        alert('项目已结束，无法预览！')
        return
      }
      this.$emit('preview')
    }
  }
}
</script>

<style scoped>
@keyframes preview-anima {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
.preview-box {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 80%;
  height: 80%;
  min-height: 430px;
  min-width: 400px;
  background: var(--white);
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  user-select: none;
  z-index: 4000;
  animation: preview-anima 0.3s ease;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  background: var(--mint-dark);
  color: var(--white);
}

.header h2 {
  margin: 0;
  font-size: 1.2rem;
}

.content {
  padding: 15px 20px;
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.content span {
  text-align: left;
  font-size: 1rem;
  display: block;
  padding: 8px;
  background: var(--white);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border-radius: 5px;
}


.intro-container {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 10px;
  padding: 8px;
  background: var(--white);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border-radius: 5px;
}

.intro-container .head {
  flex-shrink: 0;
  font-size: 1rem;
}

.intro-container .intro {
  flex: 1;
  max-height: 4rem;
  overflow-y: auto;
  text-align: left;
  padding: 5px;
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 5px;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.1);
}

.intro-container .intro::-webkit-scrollbar {
  width: 6px;
}

.intro-container .intro::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 3px;
}

.operation {
  display: flex;
  justify-content: space-evenly;
  gap: 10px;
  padding: 10px 20px;
}

.operation .button {
  padding: 8px 16px;
  background-color: var(--mint);
  border: 3px solid var(--mint);
  color: var(--white);
  border-radius: 5px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s;
}

.operation .button:hover {
  background-color: var(--mint-light);
  transition: 0.3s;
}

/* 响应式布局 */
@media (max-width: 768px) {
  .preview-box {
    width: 90%;
    height: auto;
    min-height: 500px;
  }

  .header h2 {
    font-size: 1rem;
  }

  .content span,
  .intro-container {
    font-size: 0.9rem;
  }
}
</style>

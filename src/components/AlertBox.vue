<template>
  <div v-if="isVisible" class="alert-box">
    <div class="title">
      <span class="mapsurvey">Map Survey 提示</span>
      <span class="close-btn" @click="close">&times;</span>
    </div>

    <div class="content">
      <span class="message">{{ message }}</span>
    </div>
    <div class="buttons">
      <div class="button cancel-btn" @click="cancel">取消</div>
      <div class="button confirm-btn" @click="confirm">确定</div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AlertBox',
  props: {
    message: {
      type: String,
      required: true,
      default: '默认提示!'
    }
  },
  data() {
    return {
      isVisible: true // 控制警示框的显示
    }
  },
  methods: {
    close() {
      this.$emit('close')
    },
    cancel() {
      this.$emit('cancel')
    },
    confirm() {
      this.$emit('confirm')
    }
  }
}
</script>

<style scoped>
/* 将警示框居中 */
.alert-box {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  background-color: var(--white); /* 背景颜色 */
  color: var(--mint-dark); /* 文字颜色 */
  border-radius: 1rem;
  overflow: hidden;

  /* 居中样式 */
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 3000;
  width: 20rem;
  min-height: 12rem;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.title {
  display: flex;
  justify-content: space-between;
  width: 100%;
  padding: 4px 0;
  background-color: var(--mint-dark);
  text-align: left;
}

.title .mapsurvey {
  display: block;
  margin: 0 1rem;
  color: var(--white);
  line-height: 2.5rem;
  font-size: 1.2rem;
  font-weight: 700;
}

/* 关闭按钮样式 */
.close-btn {
  display: block;
  margin: 0 1rem;
  color: var(--white);
  line-height: 2.5rem;
  font-weight: 700;
  font-size: 1.5rem;
  color: var(--white);
  cursor: pointer;
}

.close-btn:hover {
  color: red;
}

.content {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 1rem;
}
.message {
  font-size: 1rem;
  font-weight: 700;
  margin: 1rem;
}
.buttons {
  display: flex;
  width: 100%;
  justify-content: space-between;
  margin-bottom: 1rem;
}
.cancel-btn,
.confirm-btn {
  margin: 0 2rem;
  padding: 0 1rem;
  line-height: 1.5rem;
  font-size: 1rem;
  font-weight: 700;
}
</style>

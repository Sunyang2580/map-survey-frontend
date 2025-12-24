<template>
  <div class="password-modal">
    <div class="modal-content">
      <h2 v-if="isForgotPassword">找回密码</h2>
      <h2 v-else>修改密码</h2>
      <form @submit.prevent="handleSubmit">
        <!-- 邮箱输入框，当 isForgotPassword 为 true 时显示 -->
        <div class="form-group" v-if="isForgotPassword">
          <label for="email">邮箱：</label>
          <input type="email" id="email" v-model="userEmail" placeholder="请输入邮箱" required />
        </div>

        <div class="form-group">
          <label for="new-password">新密码：</label>
          <input type="password" id="new-password" v-model="newPassword" placeholder="请输入新密码" required />
          <p v-if="newPassword && !passwordValid" class="error-text">
            密码需为8-16位，且包含大小写字母和数字
          </p>
        </div>
        <div class="form-group">
          <label for="confirm-password">确认新密码：</label>
          <input type="password" id="confirm-password" v-model="confirmPassword" placeholder="请再次输入新密码" required />
          <p v-if="passwordMismatch" class="error-text">两次输入的密码不一致</p>
        </div>
        <div class="form-group">
          <label for="verification-code">验证码：</label>
          <div class="verification-container">
            <input type="text" id="verification-code" v-model="verificationCode" placeholder="请输入验证码" required />
            <button type="button" @click="sendVerificationCode" :disabled="isSendingCode || countdown > 0">
              {{ countdown > 0 ? `${countdown}s后重发` : '发送验证码' }}
            </button>
          </div>
        </div>
        <div class="button-group">
          <button type="button" @click="handleCancel">取消</button>
          <button type="submit">提交</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { userChangePassword, sendVeriCode } from '@/api/api'

export default {
  name: 'ChangePassword',
  props: {
    isForgotPassword: {
      type: Boolean
    }
  },
  data() {
    return {
      userEmail: '',
      verificationCode: '',
      newPassword: '',
      confirmPassword: '',
      isSendingCode: false,
      countdown: 0
    }
  },
  computed: {
    // 密码格式检测（长度8~16，包含大小写字母和数字）
    passwordValid() {
      const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d]{8,16}$/
      return regex.test(this.newPassword)
    },
    // 两次密码是否一致检测
    passwordMismatch() {
      return this.confirmPassword && this.confirmPassword !== this.newPassword
    },
    // 检查是否为管理员页面
    isAdminPage() {
      return this.$route.path === '/manager' // 这里假设管理员页面的路径为 "/manager"
    }
  },
  created() {
    // Initialize userEmail based on isForgotPassword or isAdminPage
    if (this.isForgotPassword) {
      this.userEmail = ''
    } else if (this.isAdminPage) {
      this.userEmail = 'Mapsurvey@root.com' // 默认管理员邮箱
    } else {
      this.userEmail = localStorage.getItem('userEmail') || ''
    }
  },
  methods: {
    // 启动倒计时
    startCountdown() {
      this.countdown = 60
      const interval = setInterval(() => {
        if (this.countdown > 0) {
          this.countdown--
        } else {
          clearInterval(interval) // 清除倒计时
        }
      }, 1000)
    },
    // 发送验证码
    async sendVerificationCode() {
      if (!this.userEmail) {
        alert('未找到邮箱地址，请重新登录！')
        return
      }
      if (!this.passwordValid) {
        alert('密码格式不正确：需为8-16位，且包含大小写字母和数字！')
        return
      }

      this.isSendingCode = true
      try {
        const response = await sendVeriCode(this.userEmail) // 调用 sendVeriCode 方法
        console.log('发送验证码响应：', response)
        alert('验证码已发送，请检查您的邮箱！')
        this.startCountdown() // 启动倒计时
      } catch (error) {
        console.error('发送验证码失败', error)
        alert(error.response?.data?.message || '发送验证码失败，请稍后再试！')
      } finally {
        this.isSendingCode = false
      }
    },
    // 提交修改密码请求
    async handleSubmit() {
      if (!this.verificationCode) {
        alert('请输入验证码！')
        return
      }
      if (!this.newPassword || !this.confirmPassword) {
        alert('请输入新密码并确认！')
        return
      }
      if (this.newPassword !== this.confirmPassword) {
        alert('两次输入的新密码不一致！')
        return
      }
      try {
        const response = await userChangePassword({
          email: this.userEmail, // 使用用户输入的邮箱
          code: this.verificationCode,
          password: this.newPassword
        }) // 调用 userChangePassword 方法
        console.log('修改密码响应：', response)
        alert('密码修改成功！')
        this.resetFields()
        this.$emit('close')
      } catch (error) {
        console.error('修改密码失败', error)
        alert(error.response?.data?.message || '修改密码失败，请检查输入！')
      }
    },
    // 取消操作
    handleCancel() {
      this.$emit('close')
    },
    resetFields() {
      this.userEmail = ''
      this.verificationCode = ''
      this.newPassword = ''
      this.confirmPassword = ''
    }
  }
}
</script>

<style scoped>
/* 弹窗背景 */
.password-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

@keyframes change-anima {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

/* 弹窗内容 */
.modal-content {
  background: var(--white);
  border-radius: 10px;
  padding: 20px;
  width: 400px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  text-align: center;
  animation: change-anima 0.3s ease;
}

.modal-content h2 {
  margin-bottom: 20px;
}

/* 表单组样式 */
.form-group {
  margin-bottom: 15px;
  width: 80%;
  text-align: left;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
}

.form-group input {
  width: 100%;
  /* Adjust width for button */
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 5px;
  font-size: 14px;
}

.verification-container {
  display: flex;
  align-items: center;
  width: 120%;
  /* 确保与其他输入框一致 */
  border: 1px solid #ccc;
  border-radius: 5px;
}

.verification-container input {
  flex: 1;
  /* 输入框占据剩余空间 */
  border: none;
  border-right: 1px solid #ccc;
  padding: 10px;
}

.verification-container button {
  flex-shrink: 0;
  /* 按钮宽度固定，不会压缩 */
  padding: 10px;
  background: transparent;
  border: none;
  border-radius: 5px;
  color: var(--mint);
  font-size: 14px;
  cursor: pointer;
}

.verification-container button:disabled {
  color: var(--mint-grey);
  cursor: not-allowed;
}

.verification-container button:hover {
  text-decoration: underline;
}

/* 按钮组样式 */
.button-group {
  display: flex;
  justify-content: space-between;
}

.button-group button {
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  font-size: 14px;
  cursor: pointer;
}

.button-group button {
  background: var(--mint);
  border: 3px solid var(--mint);
  color: var(--white);
}

.button-group button:hover {
  background: var(--mint-light);
  transition: 0.3s;
}

.error-text {
  color: red;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}
</style>

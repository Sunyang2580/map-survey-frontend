<template>
  <div class="auth-container">
    <div class="form-container" :style="{
      height: isLogin ? '20rem' : registrationPending ? '20rem' : '31rem'
    }">
      <template v-if="!registrationPending">
        <h2>{{ isLogin ? '登录' : '注册' }}</h2>
        <form @submit.prevent="handleSubmit">
          <div class="form-group">
            <label for="email">邮箱</label>
            <input v-model="form.email" type="email" id="email" required />
          </div>

          <div class="form-group">
            <label for="password">密码</label>
            <input v-model="form.password" type="password" id="password" required @input="handlePasswordInput" />
            <p v-if="!isLogin && passwordError" class="error-text">{{ passwordError }}</p>
          </div>

          <!-- 新增密码确认框 -->
          <div class="form-group" v-if="!isLogin">
            <label for="confirm-password">确认密码</label>
            <input v-model="form.confirmPassword" type="password" id="confirm-password" required
              @input="validateConfirmPassword" />
            <p v-if="confirmPasswordError" class="error-text">{{ confirmPasswordError }}</p>
          </div>

          <!-- 新增验证码输入框 -->
          <div class="form-group" v-if="!isLogin">
            <label for="verification-code">验证码</label>
            <div class="vertify">
              <input v-model="form.verificationCode" type="text" id="verification-code" required />
              <button class="button" type="button" @click="sendVerificationCode"
                :disabled="isVerifying || countdown > 0">
                {{ countdown > 0 ? `${countdown}s 后重发` : '发送验证码' }}
              </button>
            </div>
          </div>

          <button type="submit" class="button-dark submit-button">
            {{ isLogin ? '登录' : '注册' }}
          </button>
        </form>

        <div class="bottom-text">
          <!-- 找回密码 -->
          <p v-if="isLogin" class="toggle-text1">
            <a @click.prevent="toggleForgotPassword">找回密码</a>
          </p>

          <p class="toggle-text2">
            {{ isLogin ? '没有账号？' : '已有账号？' }}
            <a @click.prevent="toggleAuthMode">
              {{ isLogin ? '注册' : '登录' }}
            </a>
          </p>
        </div>
      </template>

      <template v-else>
        <h2>注册成功</h2>
        <p>您的账号已注册成功，请返回登录。</p>
        <button @click="returnToLogin" class="button-dark submit-button">
          返回登录
        </button>
      </template>
    </div>
    <ChangePassword v-if="isForgotPassword" :isForgotPassword="isForgotPassword" @close="closeChangePassword" />
  </div>
</template>

<script>
import { reactive, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import ChangePassword from '@/components/ChangePassword.vue'
import { userLogin, userRegister, sendVeriCode } from '../api/api.js'

export default {
  name: 'AuthPage',
  components: { ChangePassword },
  setup() {
    const isLogin = ref(true) // 控制登录/注册模式
    const isForgotPassword = ref(false)
    const registrationPending = ref(false) // 控制注册是否提交待审核状态
    const router = useRouter()
    const isVerifying = ref(false) // 控制验证码发送状态
    const countdown = ref(0) // 倒计时秒数
    const passwordError = ref('')
    const confirmPasswordError = ref('')
    const form = reactive({
      email: '',
      password: '',
      confirmPassword: '', // 新增确认密码字段
      verificationCode: '' // 添加验证码字段
    })

    // 检查用户登录状态
    const checkLoginStatus = () => {
      const userToken = localStorage.getItem('userToken') // 获取存储的用户token
      const isAdmin = localStorage.getItem('isAdmin') // 获取存储的管理员标志
      console.log('检查登录状态', userToken, isAdmin)

      if (userToken) {
        if (isAdmin === 'true') {
          // 如果是管理员
          router.push('/manager') // 跳转到管理员页面
        } else {
          router.push('/user') // 如果是普通用户
        }
      }
    }

    const handlePasswordInput = () => {
      if (!isLogin.value) {
        validatePasswordInput();
      }
    }
    // 切换登录/注册模式
    const toggleAuthMode = () => {
      if (!registrationPending.value) {
        isLogin.value = !isLogin.value
        form.email = ''
        form.password = ''
        form.confirmPassword = '' // 重置确认密码
      }
    }

    const validatePasswordInput = () => {
      if (!form.password) {
        passwordError.value = '密码不能为空'
      } else if (!validatePassword(form.password)) {
        passwordError.value = '密码需为8-16位，包含大写、小写字母和数字'
      } else {
        passwordError.value = ''
      }

    }
    const validateConfirmPassword = () => {
      if (!form.confirmPassword) {
        confirmPasswordError.value = '请再次输入密码'
      } else if (form.confirmPassword !== form.password) {
        confirmPasswordError.value = '两次输入的密码不一致'
      } else {
        confirmPasswordError.value = ''
      }
    }
    // 发送验证码
    const sendVerificationCode = async () => {
      if (!form.email || !validateEmail(form.email)) {
        alert('请输入有效的邮箱地址')
        return
      }

      isVerifying.value = true

      try {
        console.log('发送验证码邮箱：', form.email)
        const response = await sendVeriCode(form.email)
        console.log('发送验证码响应：', response)
        alert('验证码已发送，请查收邮件')
        startCountdown()
      } catch (error) {
        console.error('发送验证码失败:', error)
        alert('发送验证码失败，请稍后重试')
      } finally {
        isVerifying.value = false
      }
    }

    // 启动倒计时
    const startCountdown = () => {
      countdown.value = 60
      const timer = setInterval(() => {
        if (countdown.value > 0) {
          countdown.value -= 1
        } else {
          clearInterval(timer)
        }
      }, 1000)
    }

    // 提交表单
    const handleSubmit = async () => {
      if (!form.email) {
        alert('邮箱不能为空')
        return
      }
      if (!form.password) {
        alert('密码不能为空')
        return
      }
      if (!validateEmail(form.email)) {
        alert('请输入有效的邮箱地址')
        return
      }
      if (!validatePassword(form.password)) {
        alert(
          '密码长度必须至少为8个字符，最多为16个字符，且至少包含一个大写字母、小写字母和数字!'
        )
        return
      }
      if (!isLogin.value && form.password !== form.confirmPassword) {
        alert('两次输入的密码不一致!')
        return
      }
      // 注册时需要确认验证码
      if (!isLogin.value && !form.verificationCode) {
        alert('请输入验证码!');
        return;
      }

      if (isLogin.value) {
        try {
          console.log('发送登录请求中...', form)
          const response = await userLogin({
            email: form.email,
            password: form.password
          })

          console.log('登录响应:', response)

          if (response.data?.code === 0) {
            localStorage.setItem('userToken', response.data.data.token)
            localStorage.setItem('isAdmin', response.data.data.isAdmin)
            if (response.data?.data.isAdmin) {
              console.log('是否为管理员：', response.data.data.isAdmin)
              router.push('/manager')
            } else {
              localStorage.setItem('userEmail', form.email)
              router.push('/user')
            }
          } else {
            alert(response.data.message + '!')
          }
        } catch (error) {
          console.error('登录失败:', error)
          alert('登录失败，请稍后重试！')
        }
      } else {
        try {
          console.log('发送注册请求中...', form)
          const response = await userRegister({
            code: form.verificationCode,
            email: form.email,
            password: form.password
          })

          console.log('注册响应:', response)

          if (response?.data.code == 0) {
            registrationPending.value = true // 标记为已注册状态
          } else {
            alert(response.data.message + '!')
          }
        } catch (error) {
          console.error('注册失败:', error)
          alert('注册失败，请稍后重试！')
        }
      }
    }

    // 邮箱格式验证
    const validateEmail = (email) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      return emailRegex.test(email)
    }

    // 密码格式验证
    const validatePassword = (password) => {
      // 正则表达式：要求包含至少一个小写字母、一个大写字母、一个数字，长度在8到16字符之间，且允许其他符号
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d\W]{8,16}$/
      return passwordRegex.test(password)
    }

    // 返回到登录页面
    const returnToLogin = () => {
      isLogin.value = true
      registrationPending.value = false
      form.email = ''
      form.password = ''
      form.confirmPassword = '' // 重置确认密码
    }

    // 切换找回密码
    const toggleForgotPassword = () => {
      isForgotPassword.value = true
    }

    const closeChangePassword = () => {
      isForgotPassword.value = false
    }

    // 组件挂载时检查登录状态
    onMounted(() => {
      checkLoginStatus()
    })

    return {
      isLogin,
      isForgotPassword,
      countdown,
      isVerifying,
      form,
      registrationPending,
      toggleAuthMode,
      toggleForgotPassword,
      closeChangePassword,
      handleSubmit,
      returnToLogin,
      sendVerificationCode,
      passwordError,
      validatePasswordInput,
      confirmPasswordError,
      validateConfirmPassword,
      handlePasswordInput
    }
  }
}
</script>

<style scoped>
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  /* 57px 是 NavBar 的高度,需要讨论一下 */
  min-height: 20rem;
  background-image: url('../assets/images/park.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  margin: 0;
  overflow: hidden;
  text-align: center;
  box-sizing: border-box;
}

.form-container {
  width: 22vw;
  min-height: 18rem;
  min-width: 12rem;
  padding: 10px 25px;
  border-radius: 8px;
  box-shadow: 0 2px 10px var(--grey);
  background: var(--white);
  text-align: center;
  transition: height 0.3s;
  /* border: 2px solid black;  */
}

.form-group {
  margin-top: 0.4rem;
  text-align: left;
  /* border: 2px solid black; */
}

.form-group:first-child {
  margin-top: 1rem;
}

label {
  display: block;
  margin-bottom: 0.3rem;
  /* 5px */
  /* border: 2px solid black;  */
}

.error-text {
  color: red;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

input {
  width: 100%;
  padding: 8px;
  border: 2px solid var(--grey);
  border-radius: 5px;
  box-sizing: border-box;
}

.vertify {
  display: flex;
  align-items: center;
  justify-content: center;
}

.vertify input {
  width: 70%;
  padding: 8px;
  border: 2px solid var(--grey);
  border-radius: 5px;
  box-sizing: border-box;
}

.vertify button {
  border-radius: 5px;
  padding: 5px 0px;
  width: 30%;
}

.submit-button {
  width: 100%;
  margin-top: 1.5rem;
  padding: 0.625rem;
  font-size: 1rem;
  font-weight: 700;
}

a {
  color: var(--mint-light);
  text-decoration: none;
  cursor: pointer;
}

a:hover {
  text-decoration: underline;
  transition: 0.3s;
}

.bottom-text {
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.toggle-text1 {
  margin-top: 20px;
  font-size: 14px;
}

.toggle-text2 {
  margin-top: 20px;
  font-size: 14px;
  margin-left: auto;
}

p {
  margin: 5px;
  height: 9 rem;
}

.password-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.password-wrapper input {
  flex: 1;
}

.toggle-password {
  position: absolute;
  right: 0.625rem;
  /* 10px */
  background: none;
  border: 3px solid var(--mint);
  color: var(--mint);
  cursor: pointer;
  font-size: 0.9rem;
  /* 14px */
  padding: 0;
}

.toggle-password:hover {
  color: var(--mint);
  transition: 0.3s;
}
</style>

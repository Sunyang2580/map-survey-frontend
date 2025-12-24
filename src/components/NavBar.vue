<template>
  <header id="navbar">
    <div class="logo">
      <img src="@/assets/logo_ver2.png" alt="Logo" />
      <h1><router-link to="/">Map Survey</router-link></h1>
    </div>
    <ul class="nav-links" :class="{ active: isMenuOpen }">
      <li><router-link to="/">首页</router-link></li>
      <li @mouseenter="isHovered = true" @mouseleave="isHovered = false">
        <router-link
          :to="isLoggedIn ? (isAdmin ? '/manager' : '/user') : '/login'"
        >
          {{ isLoggedIn ? (isAdmin ? '管理员' : '我的') : '注册/登录' }}
        </router-link>
        <!-- 退出框 -->
        <div
          v-show="isLoggedIn && isHovered && (isOnUserPage || isOnManagerPage)"
          class="logout-popup"
        >
          <div class="logout-content">
            <i class="iconfont icon-user"></i>
            <span>{{ userEmail }}</span>
          </div>
          <button @click="changePassword">
            <i class="iconfont icon-lock"></i>
            修改密码
          </button>
          <button @click="logout">
            <i class="iconfont icon-sign-out"></i>
            退出登录
          </button>
        </div>
      </li>
      <li><router-link to="/help">帮助</router-link></li>
      <li><router-link to="/about">关于我们</router-link></li>
    </ul>
    <div class="menu-toggle" @click="toggleMenu">
      <span></span>
      <span></span>
      <span></span>
    </div>
  </header>
  <ChangePassword v-if="isChangePassword" @close="closeChangePassword" />
</template>

<script>
import ChangePassword from './ChangePassword.vue'

export default {
  name: 'NavBar',
  components: {
    ChangePassword
  },
  data() {
    return {
      isMenuOpen: false, // 控制移动端菜单开关
      isLoggedIn: false, // 默认用户未登录
      isAdmin: localStorage.getItem('isAdmin') === 'true',
      isHovered: false, // 控制鼠标悬停状态
      userEmail: '', // 存储用户的邮箱
      isChangePassword: false,
      isOnUserPage: this.$route.path === '/user',
      isOnManagerPage: this.$route.path === '/manager'
    }
  },
  watch: {
    // 监听路由变化，确保当路由变化时更新页面状态
    $route(to) {
      this.isOnManagerPage = to.path === '/manager'
      this.isOnUserPage = to.path === '/user'
      ;(this.isAdmin = localStorage.getItem('isAdmin') === 'true'),
        this.checkLoginStatus() // 在路由变化时再次检查登录状态
    }
  },
  methods: {
    // 切换菜单状态
    toggleMenu() {
      this.isMenuOpen = !this.isMenuOpen
      console.log('菜单状态：', this.isMenuOpen) // 调试输出
    },
    // 检查登录状态
    checkLoginStatus() {
      const userToken = localStorage.getItem('userToken') // 获取存储的用户token
      const email = localStorage.getItem('userEmail') // 获取用户邮箱
      this.isLoggedIn = !!userToken // 如果token存在，认为用户已登录
      this.userEmail = email ? email : 'Terminal Root Manger' // 如果邮箱不存在，则设置为管理员默认邮箱
      console.log('检查登录状态', this.isLoggedIn) // 调试输出
    },
    // 退出登录
    logout() {
      localStorage.removeItem('userToken') // 清除token
      localStorage.removeItem('userEmail') // 清除邮箱
      this.isLoggedIn = false // 更新登录状态
      this.userEmail = '' // 清空邮箱
      console.log('已退出登录')
      this.$router.push('/login') // 跳转到登录页面
    },
    // 调用修改密码组件
    changePassword() {
      this.isChangePassword = true
    },
    closeChangePassword() {
      this.isChangePassword = false
    }
  },
  mounted() {
    this.checkLoginStatus() // 组件挂载时检查登录状态
  }
}
</script>

<style scoped>
/* 通用样式 */
#navbar {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  background-color: var(--mint-dark);
  color: var(--white);
  padding: 0.5rem 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 1000;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: 2rem;
}

.logo img {
  height: 40px;
  border-radius: 5px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.logo h1 {
  font-size: 1.5rem;
  margin: 0;
}

.nav-links {
  list-style: none;
  display: flex;
  gap: 2rem;
  margin: 0;
  padding: 0;
  margin-right: 2rem;
}

.nav-links li {
  display: inline;
  position: relative;
  /* 为了后续的弹出框定位 */
}

.nav-links a {
  color: var(--white);
  text-decoration: none;
  font-weight: bold;
  transition: color 0.3s ease;
}

.nav-links a:hover {
  color: var(--mint-light);
}

@keyframes logout-anima {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

/* 退出框样式 */
.logout-popup {
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  background-color: var(--mint-dark);
  color: var(--white);
  padding: 10px;
  border-radius: 8px;
  /* border: 3px solid var(--white); */
  width: 180px;
  height: auto;
  box-shadow: 0 0 5px rgba(0, 0, 0, 0.3);
  animation: logout-anima 0.2s ease;
  z-index: 3000;
}

.logout-content {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.logout-content i {
  font-size: 20px;
}

.logout-content span {
  font-size: 14px;
  color: var(--white);
}

.logout-popup button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  margin-top: 10px;
  width: 100%;
  background-color: var(--mint);
  border: 3px solid var(--mint);
  color: var(--white);
  padding: 5px 10px;
  /* font-weight: bolder; */
  border-radius: 5px;
  cursor: pointer;
}

.logout-popup button:hover {
  background-color: var(--mint-light);
  transition: 0.2s;
}

/* 移动端菜单样式 */
.menu-toggle {
  display: none;
  margin-right: 2rem;
  flex-direction: column;
  justify-content: space-between;
  width: 25px;
  height: 20px;
  cursor: pointer;
}

.menu-toggle span {
  background-color: var(--white);
  height: 3px;
  border-radius: 2px;
  transition: all 0.3s ease;
}

.menu-toggle span:not(:last-child) {
  margin-bottom: 4px;
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .nav-links {
    display: none;
    flex-direction: column;
    background-color: var(--mint-dark);
    position: absolute;
    top: 60px;
    right: 5px;
    width: 100px;
    padding: 10px;
    border-radius: 8px;
  }

  .nav-links.active {
    display: flex;
  }

  .menu-toggle {
    display: flex;
  }
}
</style>

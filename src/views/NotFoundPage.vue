<template>
  <div class="not-found-page">
    <div class="content">
      <h1>404</h1>
      <p>抱歉，您访问的页面不存在。</p>
      <button @click="goHome" class="home-btn">返回首页</button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'NotFoundPage',
  methods: {
    goHome() {
      // 跳转到首页
      this.$router.push('/')
    }
  }
}
</script>

<style scoped>
.not-found-page {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100vh;
  background-image: url('@/assets/images/park.jpg');
  background-size: cover;
  background-repeat: no-repeat;
  font-family: Arial, sans-serif;
}

.content {
  text-align: center;
  background-color: var(--white);
  opacity: 0.9;
  padding: 40px;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  max-width: 400px;
  width: 90%;
}

h1 {
  font-size: 5rem;
  color: var(--mint-dark);
  margin-bottom: 20px;
}

p {
  font-size: 1.2rem;
  color: var(--mint-dark);
  margin-bottom: 30px;
}

.home-btn {
  padding: 10px 20px;
  background-color: var(--mint);
  color: var(--white);
  border: 4px solid var(--mint);
  border-radius: 8px;
  box-sizing: border-box;
  font-size: 1rem;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.home-btn:hover {
  background-color: var(--mint-light);
}
</style>

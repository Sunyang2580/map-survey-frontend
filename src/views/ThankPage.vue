<template>
  <div class="thank-page">
    <div class="content">
      <h1>感谢您的参与！</h1>
      <p>您的回答已成功提交。我们非常感谢您抽出时间完成此次问卷调查。</p>
      <button @click="this.$router.push('/')" class="home-btn">返回首页</button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ThankPage'
}
</script>

<style scoped>
.thank-page {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100vh; /* 占满整个屏幕高度 */
  background-image: url('@/assets/images/park.jpg'); /* 替换为您的图片路径 */
  background-size: cover; /* 图片完全覆盖容器，可能超出屏幕 */
  background-position: center; /* 图片居中 */
  background-repeat: no-repeat; /* 不重复显示 */
  font-family: Arial, sans-serif;
}

.content {
  text-align: center;
  background-color: var(--white);
  opacity: 0.9;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  max-width: 500px;
  width: 100%;
}

h1 {
  color: var(--mint-dark);
  font-size: 2rem;
  margin-bottom: 1rem;
}

p {
  font-size: 1.2rem;
  color: var(--mint-dark);
  margin-bottom: 2rem;
}

.home-btn {
  padding: 10px 20px;
  background-color: var(--mint);
  color: var(--white);
  border: 4px solid var(--mint);
  border-radius: 8px;
  box-sizing: border-box;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.home-btn:hover {
  background-color: var(--mint-light);
}
</style>

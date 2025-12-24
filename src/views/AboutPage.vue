<template>
  <div id="about-page">
    <!-- 页面标题 -->
    <header class="header">
      <h1>关于我们</h1>
      <p>了解我们的团队以及联系方式。</p>
    </header>

    <!-- 公司简介 -->
    <section class="about-section">
      <div class="about-text">
        <h2>可持续景观实验室</h2>
        <p>
          本平台由可持续景观实验室的林广思教授和陈梦芸博士主导创建，我们是一个基于粤港澳大湾区的研究和设计团队，目标是创新可持续景观科学的知识，探究景观格局、景观服务和人类福祉的关系，促进包容、安全、韧性和可持续的绿地、社区、城市和区域的发展。
        </p>
        <div class="image-row">
          <img src="@/assets/ourteam.png" alt="Company" class="about-image" />
          <img src="@/assets/wedo.png" class="wedo-image" />
        </div>
      </div>
    </section>

    <!-- 联系方式 -->
    <section class="contact-section">
      <h2>联系我们</h2>
      <div class="contact-content">
        <div class="contact-left">
          <h3>工作地址</h3>
          <div class="address-info">
            <p>华南理工大学（广州市天河区五山路381号，邮编 510641）</p>
          </div>
          <h3>电子邮箱</h3>
          <div class="email-single">
            <p>arlgs@scut.edu.cn</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
export default {
  name: 'AboutPage',
  data() {
    return {

    }
  }
}
</script>

<style scoped>
/* 通用样式 */
#about-page {
  font-family: Arial, sans-serif;
  line-height: 1.6;
  margin-top: 3rem;
  padding: 2rem;
  color: var(--mint-dark);
}

/* 标题样式 */
.header {
  text-align: center;
  margin-bottom: 3rem;
}

.header h1 {
  font-size: 2.5rem;
  color: var(--mint-dark);
  margin: 1rem auto 0;
}

.header p {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--mint-grey);
  margin: 0 auto 1rem;
}

.about-section {
  margin-bottom: 2rem;
}

.image-row {
  display: flex;
  gap: 1rem;
  justify-content: center;
  align-items: center;
  margin-top: 1.5rem;
}

.about-image {
  height: 200px;
  width: 200px;
  object-fit: cover;
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  flex: 1;
}


.wedo-image {
  width: 100%;
  height: 200px;
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.about-text {
  margin: 0 auto;
  max-width: 70%;
  word-wrap: break-word;
}

.about-text h2 {
  font-size: 1.8rem;
  color: var(--mint-dark);
}

.about-text h3 {
  font-size: 1.2rem;
  color: var(--mint-dark);
}

.about-text p {
  color: var(--mint-grey);
  /* text-align: left; */
}


/* 联系方式样式 */
.contact-section {
  align-items: center;
  padding: 2rem;
}

.contact-section h2 {
  font-size: 2rem;
  color: var(--mint-dark);
  margin-bottom: 1.5rem;
}

.contact-section p {
  font-size: 1.2rem;
}

.contact-content {
  display: flex;
  gap: 1.5rem;
  width: 100%;
}

.contact-left {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
}
</style>

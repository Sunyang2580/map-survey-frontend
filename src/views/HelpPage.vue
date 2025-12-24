<template>
  <div id="help-page">
    <!-- 页面标题 -->
    <header class="header">
      <h1>帮助中心</h1>
      <p>在这里找到常见问题的答案。</p>
    </header>

    <!-- FAQ 区域 -->
    <section class="faq-section">
      <h2>常见问题</h2>
      <div
        v-for="(item, index) in faqs"
        :key="index"
        class="faq-item"
        @click="toggleFAQ(index)"
      >
        <div class="faq-question">
          <span>{{ item.question }}</span>
          <span class="faq-icon">{{ activeIndex === index ? '−' : '+' }}</span>
        </div>
        <div class="faq-answer" v-if="activeIndex === index">
          <p>{{ item.answer }}</p>
        </div>
      </div>
    </section>

    <!-- 联系我们 -->
    <section class="contact-section">
      <h2>需要更多帮助？</h2>
      <p>
        如果您无法找到所需答案，请
        <a
          href="mailto:2220824194@qq.com?subject=帮助请求&body=您好，我需要关于 MapSurvey 的帮助..."
          >联系我们</a
        >。
      </p>
    </section>
  </div>
</template>

<script>
export default {
  name: 'HelpPage',
  data() {
    return {
      // 常见问题数据
      faqs: [
        {
          question: '注册后审核很慢？',
          answer: '您可以点击顶部导航栏关于我们，联系我们团队以获取进度。'
        },
        {
          question: '如何发送调查项目给受访者？',
          answer:
            '您可以点击进行中的项目左下角的发送问卷按钮，将生成的连接发送给受访者，受访者在浏览器打开即可。'
        },
        {
          question: '如何修改调查项目的问卷？',
          answer:
            '您可以先将进行中的项目暂停，再点击该项目左下方的修改问卷。请注意，修改问卷后需重新进行审核，且之前的调查数据将被清除，请仔细确认。'
        },
        {
          question: '如何下载项目调查数据？',
          answer:
            '您可以点击调查项目右下角的下载数据按钮，即可下载目前收集到的下载数据。'
        },
        {
          question: '忘记密码怎么办？',
          answer:
            '您可以在登录界面点击忘记密码进行重置，也可以点击关于我们联系我们团队处理。'
        },
        {
          question: '如何修改项目调查地点？',
          answer:
            '项目一经创建不可修改调查地点，您可以重新创建项目，但相应地，新项目也需要审核。'
        },
        {
          question: '最终问卷有什么用？',
          answer:
            '最终问卷是在受访者全部标点操作结束后填写的问卷，一般可以设置一些性别、年龄等基本信息。'
        },
        {
          question: '我还有其他问题。',
          answer:
            '您可以点击下方联系我们按钮，将您的问题以邮件形式发送给我们，乐意为您解答。'
        }
      ],
      activeIndex: null // 当前展开的 FAQ 索引
    }
  },
  methods: {
    toggleFAQ(index) {
      // 如果点击的索引与当前展开索引相同，则关闭
      this.activeIndex = this.activeIndex === index ? null : index
    }
  }
}
</script>

<style scoped>
/* 页面基础样式 */
#help-page {
  font-family: Arial, sans-serif;
  line-height: 1.6;
  margin-top: 3rem;
  padding: 2rem;
  color: var(--mint-dark);
}

/* 页面标题样式 */
.header {
  text-align: center;
  margin-bottom: 2rem;
}
.header h1 {
  font-size: 2.5rem;
  color: var(--mint-dark);
}
.header p {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--mint-grey);
}

/* FAQ 区域样式 */
.faq-section {
  margin-bottom: 2rem;
}
.faq-section h2 {
  font-size: 2rem;
  color: var(--mint-dark);
  margin-bottom: 1rem;
}
.faq-item {
  margin-bottom: 1rem;
  padding: 1rem;
  border: 2px solid var(--mint);
  border-radius: 16px;
  cursor: pointer;
  background-color: var(--white);
  transition:
    background-color 0.3s ease,
    color 0.3s ease;
  color: var(--mint-dark);
}
.faq-item:hover {
  background-color: var(--mint-light);
  color: var(--white);
}
.faq-question {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 1.2rem;
  font-weight: bold;
}
.faq-answer {
  margin-top: 0.5rem;
  font-size: 1rem;
}

/* FAQ 图标样式 */
.faq-icon {
  font-size: 1.5rem;
  font-weight: bold;
  color: var(--mint-dark);
}

/* 联系我们样式 */
.contact-section {
  text-align: center;
}
.contact-section h2 {
  font-size: 2rem;
  color: var(--mint-dark);
}
.contact-section p {
  font-size: 1.2rem;
  color: var(--mint-grey);
}
.contact-section a {
  color: var(--mint);
  text-decoration: none;
  border: 2px solid var(--white);
  border-radius: 5px;
  box-sizing: border-box;
}
.contact-section a:hover {
  border: 2px solid var(--mint);
}
</style>

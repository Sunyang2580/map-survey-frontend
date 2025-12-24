<template>
  <div id="homepage">
    <div class="title-container">
      <h1>欢迎来到 Map Survey !</h1>
      <h2>在这里，您可以便捷制作、发布地图调查项目。</h2>
      <div class="button-light learn-more-btn">
        <router-link to="/about">了解更多</router-link>
      </div>
    </div>
    <div class="subtitle">
      <h2>我们提供的服务</h2>
    </div>
    <div class="carousel-container">
      <div
        class="carousel-slides"
        :style="{
          transform: `translateX(-${(currentSlide + 1) * 100}%)`,
          transition: isTransitioning ? 'transform 0.5s ease-in-out' : 'none'
        }"
      >
        <!-- 克隆第一张和最后一张，实现无限循环 -->
        <div
          class="carousel-slide"
          v-for="(slide, index) in loopSlides"
          :key="index"
        >
          <img :src="slide.image" :alt="slide.caption" />
          <p class="caption">{{ slide.caption }}</p>
        </div>
      </div>
      <!-- 导航按钮 -->
      <button class="prev-btn" @click="prevSlide">❮</button>
      <button class="next-btn" @click="nextSlide">❯</button>
    </div>
    <div class="about-container">
      <h1>关于我们</h1>
      <h3>如果您有任何问题，欢迎联系我们！</h3>
      <div class="button about-button">
        <router-link to="/about">关于我们</router-link>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HomePage',
  data() {
    return {
      slides: [
        {
          image: require('@/assets/images/UrbanGreenSpace.png'),
          caption: '·城市绿色空间评估量表·'
        },
        {
          image: require('@/assets/images/VisualAnalysis.png'),
          caption: '·多维变量综合关联系统·'
        },
        {
          image: require('@/assets/images/CoordinateTransfer.png'),
          caption: '·地图坐标系转换技术·'
        },
        {
          image: require('@/assets/images/create_project.png'),
          caption: '·快捷创建地图调查项目·'
        },
        {
          image: require('@/assets/images/edit_questionnair.png'),
          caption: '·自由定制标点问卷系统·'
        },
        {
          image: require('@/assets/images/mark_map.png'),
          caption: '·清晰直观地图标点功能·'
        }
      ],
      currentSlide: 0, // 当前显示的幻灯片索引
      isTransitioning: true // 控制滑动的过渡效果
    }
  },
  computed: {
    // 在首尾添加克隆的幻灯片
    loopSlides() {
      return [
        this.slides[this.slides.length - 1], // 克隆最后一张到最前面
        ...this.slides,
        this.slides[0] // 克隆第一张到最后面
      ]
    }
  },
  methods: {
    // 切换到上一张幻灯片
    prevSlide() {
      if (this.currentSlide === -1) return // 防止动画进行中点击
      this.currentSlide--
      this.isTransitioning = true
      setTimeout(() => {
        if (this.currentSlide < 0) {
          this.isTransitioning = false // 禁用动画
          this.currentSlide = this.slides.length - 1 // 无缝切换到最后一张
        }
      }, 500)
    },
    // 切换到下一张幻灯片
    nextSlide() {
      if (this.currentSlide === this.slides.length) return // 防止动画进行中点击
      this.currentSlide++
      this.isTransitioning = true
      setTimeout(() => {
        if (this.currentSlide >= this.slides.length) {
          this.isTransitioning = false // 禁用动画
          this.currentSlide = 0 // 无缝切换到第一张
        }
      }, 500)
    }
  },
  mounted() {
    // 自动轮播
    this.autoPlay = setInterval(this.nextSlide, 5000) // 每 5 秒切换一次
  },
  beforeUnmount() {
    // 清除自动轮播定时器
    clearInterval(this.autoPlay)
  }
}
</script>

<style scoped>
/* 标题按钮 */
.learn-more-btn {
  width: 6rem;
  height: 2.5rem;
  margin: 0 auto;
  line-height: 2rem;
  font-weight: 700;
  font-size: 1rem;
}
.learn-more-btn:hover {
  background-color: var(--grey);
  color: var(--mint-dark);
}

/* 标题框样式 */
.title-container {
  width: 100%;
  margin: 3rem auto 0;
  overflow: hidden;
  background-color: var(--mint-dark);
  padding: 3rem 0;
}
.title-container h1 {
  font-size: 2.5rem;
  margin: 0 auto;
  font-weight: 700;
  color: var(--white);
}
.title-container h2 {
  font-size: 1.25rem;
  margin: 1rem auto 2rem;
  color: var(--grey);
}

/* 副标题框格式 */
.subtitle {
  margin: 2rem auto 1rem;
  font-weight: 700;
  font-size: 1rem;
  color: var(--mint-dark);
}

/* 轮播图容器样式 */
.carousel-container {
  position: relative;
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
  overflow: hidden;
  border: 2px solid var(--mint-dark);
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  box-sizing: border-box;
}

/* 幻灯片容器 */
.carousel-slides {
  display: flex;
}

/* 单张幻灯片样式 */
.carousel-slide {
  min-width: 100%;
  box-sizing: border-box;
  text-align: center;
}

.carousel-slide img {
  width: 100%;
  display: block;
  border-radius: 10px;
}

.carousel-slide .caption {
  margin-top: 10px;
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--mint);
}

/* 导航按钮样式 */
.prev-btn,
.next-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background-color: rgba(0, 0, 0, 0.5);
  color: var(--white);
  border: none;
  font-size: 2rem;
  padding: 0.5rem 1rem;
  cursor: pointer;
  border-radius: 50%;
  user-select: none;
}

.prev-btn {
  left: 10px;
}

.next-btn {
  right: 10px;
}

.prev-btn:hover,
.next-btn:hover {
  background-color: rgba(0, 0, 0, 0.8);
}

/* 关于我们框样式 */
.about-container {
  margin: 2rem auto;
  padding: 1rem;
}
.about-container h1 {
  margin: 0 auto;
  font-weight: 700;
}
.about-container h3 {
  margin: 0.5rem auto;
  font-weight: 400;
}
.about-button {
  width: 6rem;
  height: 2.5rem;
  margin: 1rem auto;
  line-height: 2rem;
  font-weight: 700;
  font-size: 1rem;
}
</style>

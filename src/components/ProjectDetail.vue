<template>
  <div class="project-detail-wrapper" :style="computedSize">
    <!-- title -->
    <header class="header">
      <h2>创建项目</h2>
      <h2 class="close-btn iconfont icon-close" @click.stop="closePage"></h2>
    </header>

    <!-- 项目信息 -->
    <div class="content">
      <!-- 项目名称 -->
      <div class="form-group">
        <h4>项目名称</h4>
        <input
          class="name-input"
          type="text"
          v-model="project.name"
          placeholder="请输入项目名称"
          required
        />
      </div>

      <!-- 项目描述 -->
      <div class="form-group">
        <h4>项目描述</h4>
        <textarea
          class="desc-input"
          v-model="project.description"
          placeholder="请输入项目描述"
          required
        ></textarea>
      </div>

      <!-- 项目开始/结束日期 -->
      <div class="form-group">
        <h4>项目开始日期</h4>
        <input
          class="date-input"
          type="date"
          v-model="project.startDate"
          required
        />
        <h4>项目结束日期</h4>
        <input
          class="date-input"
          type="date"
          id="endDate"
          v-model="project.endDate"
          required
        />
      </div>

      <!-- 项目地点 -->
      <div class="form-group">
        <h4>项目地点</h4>
        <div class="location-select">
          <select v-model="location.province" @change="fetchCities">
            <option value="" disabled>请选择省份</option>
            <option
              v-for="province in provinces"
              :key="province.adcode"
              :value="province.name"
            >
              {{ province.name }}
            </option>
          </select>
          <select v-model="location.city" @change="fetchDistricts">
            <option value="" disabled>请选择城市</option>
            <option
              v-for="city in cities"
              :key="city.adcode"
              :value="city.name"
            >
              {{ city.name }}
            </option>
          </select>
          <input
            class="loc-input"
            type="text"
            v-model="location.name"
            placeholder="请输入地点名称"
            @blur="fetchCoordinates"
          />
        </div>
        <h4>
          查找结果{{
            location.lng && location.lat && location.fullAddress ? '' : '(无)'
          }}
        </h4>
        <div class="search-result" v-if="location.lng && location.lat">
          经度：{{ location.lng }}, 纬度：{{ location.lat }}<br />详细地址：{{
            location.fullAddress
          }}
        </div>
      </div>

      <!-- 项目问卷 -->
      <div class="form-group">
        <h4>项目问卷</h4>
        <div class="button edit-qframe-btn" @click.stop="showEditQFrame = true">
          编辑问卷
        </div>
        <EditQFrame
          :encodedId="encodedId"
          v-show="showEditQFrame"
          @save="handleSaveQFrame"
        ></EditQFrame>
      </div>
    </div>

    <!-- 提交按钮 -->
    <div class="button-dark submit-btn" @click.stop="submitProject">
      提交项目
    </div>
  </div>
</template>

<script>
import { createProject } from '@/api/api'
import EditQFrame from './EditQFrame.vue'

/* global AMap */
export default {
  name: 'ProjectDetail',
  components: {
    EditQFrame
  },
  data() {
    return {
      project: {
        name: '',
        description: '',
        startDate: '',
        endDate: '',
        questions: []
      },
      location: {
        province: '',
        city: '',
        name: '',
        lng: null,
        lat: null,
        fullAddress: ''
      },
      provinces: [], // 动态获取的省份
      cities: [], // 动态获取的城市
      showEditQFrame: false, // 是否显示问卷编辑页面
      windowWidth: window.innerWidth, // 窗口宽度
      windowHeight: window.innerHeight // 窗口高度
    }
  },
  computed: {
    computedSize() {
      return {
        width: this.windowWidth > 768 ? '90%' : '100%',
        height: this.windowHeight > 600 ? '90%' : '100%'
      }
    }
  },
  mounted() {
    this.fetchProvinces()
    // 监听窗口大小变化
    window.addEventListener('resize', this.updateWindowSize)
  },
  beforeUnmount() {
    // 移除监听器
    window.removeEventListener('resize', this.updateWindowSize)
  },
  methods: {
    async createNewProject() {
      const param = {
        description: this.project.description,
        endTime: this.project.endDate,
        latitude: this.location.lat,
        location: this.location.fullAddress,
        longitude: this.location.lng,
        startTime: this.project.startDate,
        surveys: this.project.questions,
        title: this.project.name
      }
      console.log('创建的项目信息: ', param)
      const { status, data } = await createProject(param)
      console.log('创建项目: ', status, data)
      this.$emit('finish')
    },
    async fetchProvinces() {
      if (typeof AMap === 'undefined') {
        alert('网络不可用!')
        this.provinces = ['网络不可用!']
        this.$emit('finish')
        return
      }
      // 调用高德地图 API 获取省份数据
      AMap.plugin('AMap.DistrictSearch', () => {
        const districtSearch = new AMap.DistrictSearch({
          subdistrict: 1, // 获取下一级行政区
          extensions: 'base' // 基础信息
        })
        districtSearch.search('中国', (status, result) => {
          console.log('获取省份列表: ', result)
          if (status === 'complete') {
            if (result.districtList[0].districtList)
              this.provinces = result.districtList[0].districtList || []
            else this.provinces = ['获取省份信息失败！']
          } else {
            this.provinces = ['获取省份信息失败！']
          }
        })
      })
    },
    fetchCities() {
      const provinceName = this.location.province
      if (!provinceName) {
        console.error('省份名称不能为空')
        return
      }
      if (!AMap) {
        console.error('高德地图 SDK 未加载')
        return
      }

      // 使用 DistrictSearch 获取城市信息
      const districtSearch = new AMap.DistrictSearch({
        subdistrict: 1, // 获取下一级行政区
        extensions: 'base' // 获取基础信息
      })

      districtSearch.search(provinceName, (status, result) => {
        console.log('获取到的城市列表：', result)
        if (status === 'complete' && result.districtList.length > 0) {
          // 获取下一级行政区数据，即城市信息
          const cities = result.districtList[0].districtList
          if (cities && cities.length > 0) {
            this.cities = cities.map((city) => ({
              name: city.name,
              adcode: city.adcode
            }))
          } else {
            console.error('未找到相关城市信息')
            this.cities = []
          }
        } else {
          console.error('获取城市信息失败：', result)
          alert('获取城市信息失败!')
          this.cities = []
        }
      })
    },
    fetchCoordinates() {
      this.location.lng = null
      this.location.lat = null
      this.location.fullAddress = '未找到地址'
      AMap.plugin('AMap.Geocoder', () => {
        if (
          this.location.province &&
          this.location.city &&
          this.location.name
        ) {
          const geocoder = new AMap.Geocoder({
            city: this.location.city,
            extensions: 'all'
          })
          const addr =
            this.location.province + this.location.city + this.location.name
          geocoder.getLocation(addr, (status, result) => {
            console.log('查找地址: ', result)
            if (status === 'complete' && result.geocodes.length > 0) {
              result.geocodes.forEach((locationData) => {
                if (
                  locationData.level === '兴趣点' &&
                  locationData.formattedAddress.includes(this.location.name)
                ) {
                  this.location.lng = locationData.location.lng
                  this.location.lat = locationData.location.lat
                  this.location.fullAddress = locationData.formattedAddress
                  return
                }
              })
            } else {
              alert('未找到地址！')
            }
          })
        }
      })
    },
    submitProject() {
      // 检测是否全部填完
      var completed = true
      Object.entries(this.project).forEach(([key, value]) => {
        if (completed === false) return
        console.log(`${key}: ${value}`)
        if (value === '' || value === null) {
          alert('请填写所有信息!')
          completed = false
        }
        if (typeof value === Array || value.length === 0) {
          alert('请填写所有信息!')
          completed = false
        }
      })
      Object.entries(this.location).forEach(([key, value]) => {
        if (completed === false) return
        console.log(`${key}: ${value}`)
        if (value === '' || value === null) {
          alert('请填写正确地点!')
          completed = false
        }
      })
      if (completed === false) return

      console.log('提交项目: ', this.project, this.location)
      this.createNewProject()
    },
    handleSaveQFrame(questions) {
      if (questions) {
        this.project.questions = questions
      }
      this.showEditQFrame = false
    },
    updateWindowSize() {
      this.windowWidth = window.innerWidth
      this.windowHeight = window.innerHeight
    },
    closePage() {
      this.$emit('finish')
    }
  }
}
</script>

<style scoped>
/* title相关 */
@keyframes project-detail-anima {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
.project-detail-wrapper {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 90%;
  height: 90%;
  background: var(--white);
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  overflow: hidden; /* 禁止整个组件滚动 */
  display: flex;
  flex-direction: column;
  user-select: none; /* 禁用文本选择 */
  z-index: 2000;
  animation: project-detail-anima 0.3s ease;
}
.header {
  display: flex;
  justify-content: space-between;
  padding: 10px 20px;
  background: var(--mint-dark);
  color: var(--white);
}
.header h2 {
  margin: 0;
}
.header .close-btn {
  color: var(--white);
  font-size: 2rem;
  font-weight: 700;
  vertical-align: middle;
  cursor: pointer;
  transition: all 0.3s ease;
}
.header .close-btn:hover {
  color: red;
}

/* 项目信息相关 */
.content {
  padding: 0 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto; /* 仅内容区域允许垂直滚动 */
}
.form-group {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 2px dashed var(--mint-dark);
  font-size: 1rem;
  text-align: center;
}
.form-group h4 {
  display: block;
  font-weight: bold;
}
.search-result {
  background-color: white;
  border-radius: 8px;
  padding: 1rem;
}

/* 输入框相关 */
input,
textarea,
select {
  padding: 10px;
  font-size: 16px;
  border: 1px solid var(--mint-dark);
  background-color: white;
  border-radius: 5px;
  box-sizing: border-box;
}
.name-input,
.desc-input,
.loc-input {
  width: 80%;
}
.date-input {
  width: 35%;
}
textarea {
  resize: none;
  height: 100px;
}
.edit-qframe-btn {
  padding: 5px 10px;
  font-size: 1rem;
  font-weight: 700;
}

.submit-btn {
  margin: 2rem;
  padding: 0.5rem 1rem;
  font-size: 1rem;
  font-weight: 700;
  line-height: 2rem;
}

.location-select {
  display: flex;
  gap: 10px;
}
</style>

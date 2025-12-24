<template>
  <div id="map-container">
    <!-- 放大地图警示框 -->
    <AlertBox
      class="not-open-alert"
      v-if="alertContent !== ''"
      :message="alertContent"
      @close="alertContent = ''"
      @cancel="alertContent = ''"
      @confirm="alertContent = ''"
    ></AlertBox>

    <div id="map"></div>

    <!-- 地图切换滑块 -->
    <div class="map-toggle">
      <span>标准地图</span>
      <label class="toggle">
        <input type="checkbox" v-model="isSatellite" @change="toggleMapLayer" />
        <span class="slider"></span>
      </label>
      <span>卫星图</span>
    </div>

    <!-- 显示当前 Zoom -->
    <div class="zoom-display">
      <span>缩放等级: {{ currentZoom }}</span>
      <span>{{ currentZoom < 17.5 ? '请放大地图' : '可以标记' }}</span>
    </div>

    <!-- 按钮组 -->
    <div class="action-buttons" v-if="showActionButtons">
      <button
        @click="confirmLastMarker"
        class="button-light confirm-btn"
        v-if="questionnairCompleted"
      >
        确认放置
      </button>
      <button @click="openQuestionnair" class="button-light confirm-btn">
        填写问卷
      </button>
      <button @click="removeLastMarker" class="button-light cancel-btn">
        取消放置
      </button>
    </div>

    <!-- 完成按钮 -->
    <div class="tutorial" v-if="tutorial !== ''">
      {{ actualTutorial }}
    </div>
    <div
      class="button-light complete-btn"
      @click="completeSurvey"
      v-if="markerList.length !== 0 && !markering"
    >
      完成所有标记
    </div>
  </div>
</template>

<script>
import AlertBox from './AlertBox.vue'

/* global AMap */
export default {
  name: 'AMap',
  components: {
    AlertBox
  },
  props: {
    selectedMarker: {
      type: Object,
      default: () => null // 默认值为 null
    },
    markering: {
      type: Boolean
    },
    questionnairCompleted: {
      type: Boolean
    },
    answers: {
      type: Object,
      default: null // 默认值为 null
    },
    loadInfoCompleted: {
      type: Boolean,
      default: () => {
        return false
      }
    },
    lat_lng: {
      type: Object,
      default: () => {
        return { lat: 39.908692, lng: 116.397477 }
      }
    },
    tutorial: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      alertContent: '',
      map: null, // 地图对象
      isSatellite: false, // 是否为卫星图
      standardLayer: null, // 标准图层
      satelliteLayer: null, // 卫星图层
      currentZoom: 16, // 当前地图缩放级别
      pendingMarker: null, // 等待标记的标点信息
      markerList: [], // 存储用户创建的所有标点
      markerIdCounter: 1, // 自增序号，用于生成标点唯一标识
      iconPaths: [], // 存储所有图标路径
      showActionButtons: false // 是否显示确认放置按钮
    }
  },
  computed: {
    actualTutorial() {
      if (this.tutorial === '请点击新建标点') {
        if (this.markerList.length !== 0)
          return '请点击新建标点或点击完成所有标记'
      }
      if (this.tutorial === '已选择标点') {
        if (this.currentZoom < 17.5) return '请先放大地图再标点'
        else return '请在地图上标点'
      }
      return this.tutorial
    }
  },
  watch: {
    // 监听选中标点信息
    selectedMarker: {
      immediate: true,
      handler(newMarker) {
        if (newMarker) {
          console.log('接收到的标点信息:', newMarker)
          this.pendingMarker = newMarker
          this.enableMapClick()
        }
      }
    },
    answers: {
      immediate: true, // 立即触发监听
      handler(newAnswers) {
        if (newAnswers) {
          console.log('收到问卷答案:', newAnswers)
          this.receiveAnswers(newAnswers) // 处理问卷答案
        }
      }
    },
    loadInfoCompleted: {
      immediate: true,
      handler() {
        if (this.map) this.map.setCenter([this.lat_lng.lng, this.lat_lng.lat]) // [lng, lat]
      }
    }
  },
  mounted() {
    this.adjustMapHeight() // 初始化时调整地图高度
    this.initializeMap() // 初始化地图
    this.loadIcons() // 动态加载图标

    // 监听窗口大小变化
    window.addEventListener('resize', this.adjustMapHeight)
  },
  beforeUnmount() {
    // 移除窗口大小监听器
    window.removeEventListener('resize', this.adjustMapHeight)
    if (this.map) {
      this.map.off('click', this.handleMapClick)
    }
  },
  methods: {
    // 基本元素相关
    // 动态加载图标
    loadIcons() {
      const requireContext = require.context(
        '@/assets/points',
        false,
        /\.(png|jpg|jpeg|svg)$/
      )
      requireContext.keys().forEach((key) => {
        this.iconPaths.push(requireContext(key))
      })
      console.log('已加载图标:', this.iconPaths)
    },
    // 初始化地图
    initializeMap() {
      if (typeof AMap === 'undefined') {
        console.error('高德地图 SDK 未加载，请检查网络或 API 配置。')
        return
      }
      // 创建标准图层和卫星图层
      this.standardLayer = new AMap.TileLayer()
      this.satelliteLayer = new AMap.TileLayer.Satellite()
      // 初始化地图并加载标准图层
      this.map = new AMap.Map('map', {
        zoom: this.currentZoom,
        center: [this.lat_lng.lng, this.lat_lng.lat], // 北京天安门
        layers: [this.standardLayer]
      })
      // 监听地图缩放事件，更新 currentZoom
      this.map.on('zoomchange', () => {
        this.currentZoom = this.map.getZoom()
      })
    },

    // 标点相关
    // 启用地图点击事件
    enableMapClick() {
      if (this.map) {
        this.map.off('click', this.handleMapClick) // 确保只绑定一次
        this.map.on('click', this.handleMapClick)
        console.log('地图点击事件已启用，请点击地图标记点。')
      }
    },
    // 地图点击事件处理
    handleMapClick(event) {
      const { lng, lat } = event.lnglat // 获取点击位置的经纬度
      if (this.pendingMarker) {
        const success = this.addMarkerToMap(lng, lat, this.pendingMarker)
        if (!success) return
        this.pendingMarker = null // 清空待标记的点
        this.map.off('click', this.handleMapClick) // 移除点击事件
        this.$emit('markerSet', this.markerList[this.markerList.length - 1])
      }
    },
    // 在地图上添加标点
    addMarkerToMap(lng, lat, marker) {
      // 检测缩放比例
      if (this.currentZoom < 17.5) {
        this.alertContent = '请将缩放等级放大到17.5再标点!'
        return false
      }
      const { category, name } = marker
      // 生成唯一标识
      const markerId = this.markerIdCounter++
      // 根据序号选择图标
      const iconIndex = (markerId - 1) % this.iconPaths.length // 计算索引
      const iconPath = this.iconPaths[iconIndex] // 获取对应图标路径
      // 创建标点
      const newMarker = new AMap.Marker({
        position: [lng, lat], // 标点位置
        title: `${category}: ${name}`, // 标点提示信息
        map: this.map, // 添加到地图
        draggable: true, // 启用拖动
        offset: new AMap.Pixel(-32, -32), //相对于基点的偏移位置
        content: '<img src="' + iconPath + '" />', //自定义点标记覆盖物内容
        label: {
          content: `${markerId}: ${category}: ${name}  可拖动`, // 显示序号
          offset: new AMap.Pixel(0, -25), // 调整位置到标点上方
          style: {
            backgroundColor: '#004d40',
            color: '#e6f5ea',
            fontSize: '14px',
            fontWeight: 'bold'
          }
        }
      })
      // 添加标点拖动结束事件
      newMarker.on('dragend', (event) => {
        const newLng = event.lnglat.lng
        const newLat = event.lnglat.lat
        this.updateMarkerPosition(markerId, newLng, newLat)
      })
      // 将标点信息保存到 markerList
      this.markerList.push({
        id: markerId, // 唯一标识
        category,
        name,
        longitude: lng,
        latitude: lat,
        answers: null // 初始化问卷信息为 null
      })
      // 设置地图中心到标点位置
      this.map.setCenter([lng, lat])
      console.log(
        `标点已添加: ${category} - ${name}, 经纬度: (${lng}, ${lat}), ID: ${markerId}`
      )
      console.log('当前标点列表:', this.markerList)
      this.showActionButtons = true

      return true
    },
    // 更新标点位置
    updateMarkerPosition(id, newLng, newLat) {
      const marker = this.markerList.find((item) => item.id === id)
      if (marker) {
        marker.lng = newLng
        marker.lat = newLat
        console.log(`标点 ID ${id} 已更新位置: (${newLng}, ${newLat})`)
      } else {
        console.error(`标点 ID ${id} 未找到，无法更新位置`)
      }
    },

    // 标点动作相关
    // 填写问卷
    openQuestionnair() {
      this.$emit(
        'openQuestionnair',
        this.markerList[this.markerList.length - 1]
      )
    },
    // 移除最后一个标点
    removeLastMarker() {
      if (this.markerList.length > 0) {
        const lastMarker = this.markerList.pop()
        console.log(`移除标点: ${lastMarker.name}, ID: ${lastMarker.id}`)
        this.markerIdCounter--
        this.refreshMarkers()
        this.$emit('cancelMarker', lastMarker)
      } else {
        console.log('没有标点可移除。')
      }
      this.showActionButtons = false
    },
    // 确认最后一个标点
    confirmLastMarker() {
      if (this.markerList.length > 0) {
        const lastMarker = this.markerList[this.markerList.length - 1]
        console.log('确认标点:', lastMarker)
        this.$emit('confirmMarker', lastMarker)
      } else {
        console.log('没有标点可以确认。')
      }
      this.showActionButtons = false
    },
    // 刷新地图标点
    refreshMarkers() {
      this.map.clearMap() // 清空所有标点
      this.markerList.forEach((marker, index) => {
        const iconIndex = index % this.iconPaths.length // 计算索引
        const iconPath = this.iconPaths[iconIndex] // 获取对应图标路径
        console.log('刷新标点: ', marker)
        new AMap.Marker({
          position: [marker.longitude, marker.latitude], // 标点位置
          title: `${marker.category}: ${marker.name}`, // 标点提示信息
          map: this.map, // 添加到地图
          draggable: true, // 启用拖动
          offset: new AMap.Pixel(-32, -32), //相对于基点的偏移位置
          content: '<img src="' + iconPath + '" />', //自定义点标记覆盖物内容
          label: {
            content: `${index + 1}: ${marker.category}: ${marker.name}  可拖动`, // 显示序号
            offset: new AMap.Pixel(0, -25), // 调整位置到标点上方
            style: {
              backgroundColor: '#004d40',
              color: '#e6f5ea',
              fontSize: '14px',
              fontWeight: 'bold'
            }
          }
        })
      })
    },
    // 获得问卷答案
    receiveAnswers(answers) {
      this.markerList[this.markerList.length - 1].answers = answers
      console.log(
        '这个标点获取到问卷答案: ',
        this.markerList[this.markerList.length - 1]
      )
    },

    // 小工具相关
    // 切换地图图层
    toggleMapLayer() {
      if (this.isSatellite) {
        this.map.setLayers([this.satelliteLayer]) // 切换到卫星图层
      } else {
        this.map.setLayers([this.standardLayer]) // 切换到标准图层
      }
    },
    // 调整地图高度
    adjustMapHeight() {
      // 调节地图高度
      const navbarHeight = 5
      const windowHeight = window.innerHeight
      const mapHeight = windowHeight - navbarHeight
      document.getElementById('map').style.height = `${mapHeight}px`
      // 调节地图宽度
      const widthFlex = 5
      const windowWidth = window.innerWidth
      const mapWidth = windowWidth - widthFlex
      document.getElementById('map').style.width = `${mapWidth}px`
    },
    // 完成调查
    completeSurvey() {
      this.$emit('completeSurvey', this.markerList)
    }
  }
}
</script>

<style scoped>
#map-container {
  width: 100%;
  height: 100%;
  position: relative;
}
#map {
  width: 100%;
  /* 高度通过 JS 动态设置 */
  border: 1px solid var(--grey);
}

/* 滑块切换按钮样式 */
.map-toggle {
  position: absolute;
  bottom: 1rem;
  right: 1rem;
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  background-color: var(--white);
  padding: 5px 10px;
  border-radius: 8px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  z-index: 1000;
}

.toggle {
  position: relative;
  display: inline-block;
  width: 40px;
  height: 20px;
}

.toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--grey);
  transition: 0.4s;
  border-radius: 20px;
}

.slider:before {
  position: absolute;
  content: '';
  height: 14px;
  width: 14px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.4s;
  border-radius: 50%;
}

input:checked + .slider {
  background-color: var(--mint-dark);
}

input:checked + .slider:before {
  transform: translateX(20px);
}

/* 显示 Zoom 的样式 */
.zoom-display {
  display: flex;
  flex-direction: column;
  position: absolute;
  bottom: 3.5rem;
  right: 1rem;
  background-color: var(--white);
  padding: 5px 10px;
  border-radius: 8px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  font-weight: 700;
  color: var(--mint-dark);
  z-index: 1000;
}

/* 操作按钮 */
.action-buttons {
  position: absolute;
  bottom: 7.5rem;
  right: 1rem;
  display: flex;
  gap: 10px;
  z-index: 1000;
}
.confirm-btn,
.cancel-btn {
  padding: 8px 16px;
  font-size: 1rem;
  font-weight: 700;
}
.cancel-btn:hover {
  color: red;
}

.complete-btn {
  position: absolute;
  right: 1rem;
  top: 4rem;
  padding: 8px 16px;
  font-size: 1rem;
  font-weight: 700;
}

.tutorial {
  position: absolute;
  top: 120px;
  right: 18px;
  padding: 10px 15px;
  max-width: 200px;
  font-size: 1rem;
  font-weight: 700;
  color: var(--mint-dark);
  background-color: var(--white);
  border-radius: 10px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}
</style>

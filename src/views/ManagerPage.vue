<template>
  <div class="management-container">
    <div class="manager-frame">
      <SideBar :isManager="true" @action="handleSidebarAction" />
      <ManageList :listType="listType" :userList="userList" :projectList="projectList" :totalPages="totalPages"
        @getInfo="managerGetInfo" @fixStatus="managerFixStatus" @preview="handlePreview" />
    </div>
  </div>
  <div>
    <PreviewProject v-if="isPreviewing" :questionnaireInfo="selectedQuestionnaireInfo" :projectId="selectedProjectId"
      @close="closePreview" @preview="previewProject" />
  </div>
   <footer class="page-footer">
    MapSurvey © 2025 Created by Sustainable Landscape Lab.
  </footer>
</template>

<script>
import SideBar from '../components/SideBar.vue'
import ManageList from '../components/ManageList.vue'
import PreviewProject from '@/components/PreviewProject.vue'
import {
  managerGetProjects,
  managerGetUsers,
  managerFixProject,
  managerFixUser,
  getProjectInfo
} from '../api/api.js'

export default {
  components: {
    SideBar,
    ManageList,
    PreviewProject
  },
  data() {
    return {
      isPreviewing: false,
      selectedProjectId: '',
      selectedQuestionnaireInfo: {},
      listType: 'user',
      totalPages: 4,
      userList: [],
      projectList: []
    }
  },
  methods: {
    //切换列表类型
    handleSidebarAction(action) {
      console.log('action', action)
      if (action === 'usermanage') this.listType = 'user'
      else this.listType = 'project'
    },

    async handlePreview(encodedId) {
      // 设置选中的问卷ID，并传递给问卷预览子组件
      this.selectedProjectId = encodedId
      console.log('selectedProjectId:', this.selectedProjectId)
      try {
        const response = await getProjectInfo(this.selectedProjectId) //后面要替换为this.selectedProjectId
        console.log('获取项目详情成功:', response.data)
        console.log('response.data.data:', response.data.data)
        this.selectedQuestionnaireInfo = response.data.data
      } catch (error) {
        console.error('获取项目详情失败:', error)
      }
      this.isPreviewing = true
    },

    //获取用户/项目列表
    async managerGetInfo(params) {
      console.log('params:', params)
      params.currentPage -= 1 //处理当前页，与后端对齐
      if (this.listType === 'user') {
        try {
          const response = await managerGetUsers(params)
          console.log('获取用户列表', response)
          this.userList = response.data.data.list
          this.totalPages = response.data.data.pages
        } catch (error) {
          console.error('获取用户列表失败:', error)
          alert('网络错误，获取用户列表失败，请检查网络后重试！')
        }
      } else {
        try {
          const response = await managerGetProjects(params)
          console.log('获取项目列表', response)
          this.projectList = response.data.data.list
          this.totalPages = response.data.data.pages //暂时不确定后端怎么命名的
        } catch (error) {
          console.error('获取项目列表失败:', error)
          alert('网络错误，获取项目列表失败，请检查网络后重试！')
        }
      }
    },

    closePreview() {
      this.isPreviewing = false
    },
    previewProject() {
      console.log('预览项目')
      // 拼接目标 URL
      const targetUrl = `http://map-survey.cn/survey/${this.selectedProjectId}/1`

      // 打开新网页
      window.open(targetUrl, '_blank')
    },

    //修改用户/项目状态
    async managerFixStatus(params) {
      console.log('修改状态：', params.status)
      if (this.listType === 'user') {
        try {
          console.log(params)
          const response = await managerFixUser(params)
          console.log('修改用户状态结果：', response.data)
        } catch (error) {
          console.log('修改用户状态失败：', error)
          alert('网络错误，用户状态切换失败!') // 弹出提示
          window.location.reload() // 刷新页面
        }
      } else {
        try {
          const response = await managerFixProject(params)
          console.log('修改项目状态结果', response.data)
        } catch (error) {
          console.log('修改项目状态失败', error)
          alert('网络错误，项目状态切换失败!') // 弹出提示
          window.location.reload() // 刷新页面
        }
      }
    }
  }
}
</script>

<style scoped>
.management-container {
  display: flex;
  justify-content: center;
  width: 100%;
}

.manager-frame {
  display: flex;
  justify-content: center;
  max-width: 1500px; 
  width: 100%;
  min-height: 92vh;
  gap: 20px;
}

.sidebar {
  position: sticky;
  top: 100px;
  height: fit-content;
}

.page-footer {
  text-align: center;
  padding: 20px 0;
  font-size: 16px;
}
</style>

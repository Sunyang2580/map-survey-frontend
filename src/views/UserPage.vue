<template>
  <div class="questionnaire-management-container">
    <div class="questionnaire-management">
      <SideBar :isManager="false" @action="handleSidebarAction" />
      <QuestionnaireList :questionnaires="filteredQuestionnaires" :itemsPerPage="itemsPerPage"
        @pageChange="handlePageChange" @preview="handlePreview" @edit="editQuestionnaire" @update="updateStatus"
        @download="downloadQuestionnaireResponses" />
    </div>
  </div>
  <div>
    <ProjectDetail v-if="isCreating" @finish="finishCreate" />
  </div>
  <div>
    <PreviewProject v-if="isPreviewing" :questionnaireInfo="selectedQuestionnaireInfo" :projectId="selectedProjectId"
      @close="closePreview" @preview="previewProject" />
  </div>
  <div>
    <EditQFrame v-if="isEditing" :encodedId="selectedProjectId" @save="saveQuestionnaire" />
  </div>
  <footer class="page-footer">
    MapSurvey © 2025 Created by Sustainable Landscape Lab.
  </footer>
</template>

<script>
import SideBar from '../components/SideBar.vue'
import QuestionnaireList from '../components/QuestionnaireList.vue'
import EditQFrame from '@/components/EditQFrame.vue'
import PreviewProject from '@/components/PreviewProject.vue'
import ProjectDetail from '@/components/ProjectDetail.vue'
import {
  getProjectList,
  getProjectInfo,
  updateProjectStatus,
  downloadQuestionnaireResponses
} from '../api/api.js'

export default {
  components: {
    SideBar,
    QuestionnaireList,
    EditQFrame,
    PreviewProject,
    ProjectDetail
  },
  data() {
    return {
      isCreating: false,
      isEditing: false,
      isPreviewing: false,
      selectedAction: 'repository', // 默认选中“项目仓库”
      selectedProjectId: null, //传给PreviewProject组件的，因为预览信息返回内容中没有encodeddId
      selectedQuestionnaireInfo: {}, // 选中的问卷信息
      questionnaires: [],
      itemsPerPage: 4 // 默认每页显示的问卷数量为4
    }
  },
  computed: {
    filteredQuestionnaires() {
      // 根据selectedAction的值过滤问卷
      if (this.selectedAction === 'repository') {
        return this.questionnaires.filter((q) => [1, 3].includes(q.status)) // 项目仓库 (已发布, 未发布)
      } else if (this.selectedAction === 'pending') {
        return this.questionnaires.filter((q) => [0, 2].includes(q.status)) // 待审项目
      } else if (this.selectedAction === 'finished') {
        return this.questionnaires.filter((q) => q.status === 4) // 已结项目
      }
      console.log('selectedAction:', this.selectedAction)
      console.log('questionnaires:', this.questionnaires)
      return this.questionnaires
    }
  },
  methods: {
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

    handleSidebarAction(action) {
      console.log('action:', action)
      if (action === 'create') {
        // 创建项目
        console.log('创建项目')
        this.isCreating = true
      } else {
        // 根据左侧的操作切换视图或执行功能
        console.log(`Sidebar action: ${action}`)
        this.selectedAction = action // 更新左侧选中的项
      }
    },
    handlePageChange(page) {
      // 处理页码变化
      console.log(`Page changed to: ${page}`)
      console.log('this.itemsPerPage:', this.itemsPerPage)
    },

    editQuestionnaire(encodedId) {
      this.selectedProjectId = encodedId
      this.isEditing = true
      console.log('encodedId:', encodedId)
    },

    //下载问卷填写内容
    async downloadQuestionnaireResponses(data) {
      try {
        // 调用接口获取问卷填写内容，假设返回的是 CSV 格式的文件内容
        const response = await downloadQuestionnaireResponses(
          data.questionnaireId
        )
        console.log('下载问卷填写内容成功:', response)

        // 获取返回的 CSV 数据（这里假设返回的是文本）
        const csvData = response.data

        // 创建 Blob 对象，指定类型为 CSV
        const blob = new Blob([csvData], { type: 'text/csv' })

        // 创建一个下载链接并触发下载
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob) // 创建一个 URL 用于下载
        link.download = `项目_${data.title}_填写数据.csv` // 设置下载文件名
        link.click() // 触发下载
      } catch (error) {
        console.error('下载问卷填写内容失败:', error)
        alert('下载问卷填写内容失败，请稍后再试')
      }
    },
    //修改项目状态
    async updateStatus(encodedId) {
      try {
        console.log('修改状态问卷ID', encodedId)
        const response = await updateProjectStatus(encodedId) //换成encodedId
        console.log('修改问卷状态成功', response)
      } catch (error) {
        console.error('修改问卷状态失败:', error)
        alert('项目状态切换失败!') // 弹出提示
        window.location.reload() // 刷新页面
      }
    },

    saveQuestionnaire() {
      console.log('保存问卷')
      this.isEditing = false
      window.location.reload()
    },

    closePreview() {
      this.isPreviewing = false
    },

    finishCreate() {
      this.isCreating = false
      window.location.reload()
    },

    previewProject() {
      console.log('预览项目')
      // 拼接目标 URL
      const targetUrl = `http://map-survey.cn/survey/${this.selectedProjectId}/1`

      // 打开新网页
      window.open(targetUrl, '_blank')
    },

    async getProjectListData() {
      try {
        const response = await getProjectList()
        // 更新问卷列表数据
        console.log('获取项目列表成功:', response.data)
        this.questionnaires = response.data.data || [] // 假设返回的数据包含在 data 字段中
        console.log('questionnaires:', this.questionnaires)
      } catch (error) {
        console.error('获取项目列表失败:', error)
        alert('网络错误，获取项目信息失败，请检查网络后重试！')
        // 如果请求失败，可以选择使用默认数据或者提示用户
      }
    }
  },
  mounted() {
    this.getProjectListData()
  }
}
</script>

<style scoped>
.questionnaire-management-container {
  display: flex;
  justify-content: center;
  width: 100%;
}

.questionnaire-management {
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

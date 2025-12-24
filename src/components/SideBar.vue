<template>
  <aside class="sidebar">
    <div v-if="isManager">
      <button
        class="button-dark"
        @click="emitAction('usermanage')"
        :class="{ selected: selectedAction === 'usermanage' }"
      >
        <i class="iconfont icon-yonghuguanli"></i>
        用户管理
      </button>
      <button
        class="button-dark"
        @click="emitAction('projectmanage')"
        :class="{ selected: selectedAction === 'projectmanage' }"
      >
        <i class="iconfont icon-menu"></i>
        项目管理
      </button>
    </div>
    <div v-if="!isManager">
      <button class="button-dark add" @click="createQuestionnaire">
        <i class="iconfont icon-add"></i>
        创建项目
      </button>
      <button
        class="button-dark"
        @click="emitAction('repository')"
        :class="{ selected: selectedAction === 'repository' }"
      >
        <i class="iconfont icon-menu"></i>
        当前项目
      </button>
      <button
        class="button-dark"
        @click="emitAction('pending')"
        :class="{ selected: selectedAction === 'pending' }"
      >
        <i class="iconfont icon-history"></i>
        待审项目
      </button>
      <button
        class="button-dark"
        @click="emitAction('finished')"
        :class="{ selected: selectedAction === 'finished' }"
      >
        <i class="iconfont icon-success"></i>
        已结项目
      </button>
    </div>
  </aside>
</template>

<script>
export default {
  props: {
    isManager: {
      type: Boolean,
      required: true
    }
  },
  data() {
    return {
      selectedAction: this.isManager ? 'usermanage' : 'repository' // 默认值根据 isManager 来设定
    }
  },
  methods: {
    createQuestionnaire() {
      console.log('创建问卷')
      this.$emit('action', 'create') // 向父组件传递创建问卷的操作
    },
    emitAction(action) {
      this.selectedAction = action // 更新选中的按钮
      this.$emit('action', action) // 向父组件传递选中的操作
    }
  }
}
</script>

<style scoped>
.sidebar {
  /* position: sticky; */
  /* top: 10%;
  left: 6%; */
  width: 15.625rem;
  height: 25vh;
  padding: 1.25rem;
}

.sidebar button {
  display: flex;
  width: 100%;
  margin-bottom: 0.625rem;
  padding: 0.625rem;
  align-items: center;
  text-align: left;
  background-color: var(--mint-grey);
  gap: 0.5rem;
}

.sidebar button i {
  margin-right: 0.125rem;
  margin-top: 0.1rem;
  font-size: 1.5rem;
}

.sidebar button span {
  line-height: 1rem;
}

.sidebar .add {
  font-size: 1.5rem;
  font-weight: 700;
  background-color: var(--mint-dark);
  margin-top: 0;
}

.sidebar .add i {
  margin-right: 0.125rem;
  font-size: 1.2rem;
  font-weight: bold;
}

.sidebar .add span {
  line-height: 2.5rem;
}

.sidebar button:hover {
  background-color: var(--mint);
  transition: 0.3s;
}

/* 新增选中按钮的样式 */
.sidebar button.selected {
  background-color: var(--mint-dark);
  font-weight: bold;
  color: var(--white);
}

.sidebar button.selected:hover {
  background-color: var(--mint);
  font-weight: bold;
  color: var(--white);
  transition: 0.3s;
}
</style>

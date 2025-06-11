<template>
  <el-container class="layout-container">
    <!-- 侧边栏 -->
    <el-aside :width="appStore.isCollapse ? '64px' : '210px'" class="aside-menu">
      <div class="logo-container">
        <img src="@/assets/ss.png" alt="Logo" class="logo" v-if="!appStore.isCollapse" />
        <span v-if="!appStore.isCollapse">后台管理系统</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        router
        :collapse="appStore.isCollapse"
        text-color="#fff"
        active-text-color="#ffd04b"
        background-color="#304156"
      >
        <!-- 文章管理 -->
        <el-sub-menu index="/article">
          <template #title>
            <el-icon><Document /></el-icon>
            <span>文章管理</span>
          </template>
          <el-menu-item index="/article/manage">文章列表</el-menu-item>
          <el-menu-item index="/article/channel">文章分类</el-menu-item>
          <el-menu-item index="/article/publish">发布文章</el-menu-item>
          <el-menu-item index="/article/manage/view">文章展示</el-menu-item>
        </el-sub-menu>
        
        <!-- 个人中心 -->
        <el-sub-menu index="/user">
          <template #title>
            <el-icon><User /></el-icon>
            <span>个人中心</span>
          </template>
          <el-menu-item index="/user/profile">基本资料</el-menu-item>
          <el-menu-item index="/user/avatar">更换头像</el-menu-item>
          <el-menu-item index="/user/password">重置密码</el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>
    
    <!-- 主体区域 -->
    <el-container class="main-container">
      <!-- 顶栏 -->
      <el-header class="header">
        <div class="header-left">
          <el-icon class="toggle-icon" @click="appStore.toggleCollapse">
            <Fold v-if="!appStore.isCollapse" />
            <Expand v-else />
          </el-icon>
          <el-breadcrumb>
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ currentRoute.meta.title }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        
        <div class="header-right">
          <el-switch v-model="isDarkMode" @change="toggleDarkMode" active-text="深色模式" inactive-text="浅色模式" />
          <el-button v-if="route.path === '/'" type="primary" @click="toggleLayoutEditMode">
            {{ isEditingLayout ? '保存布局' : '编辑布局' }}
          </el-button>
          <el-dropdown trigger="click" @command="handleCommand">
            <div class="user-info">
              <el-avatar :size="32" :src="userAvatar" />
              <span class="username">{{ userName }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人资料</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      
      <!-- 内容区域 -->
      <el-main>
        <draggable v-model="layoutConfig" v-if="isEditingLayout" class="draggable-container">
          <div v-for="(item, index) in layoutConfig" :key="index" class="draggable-item">
            <component :is="item.component" />
          </div>
        </draggable>
        <router-view v-else />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { useUserStore, useAppStore } from '@/stores'
import { Document, User, Fold, Expand, ArrowDown } from '@element-plus/icons-vue'
import draggable from 'vuedraggable'

// 组件状态
const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const appStore = useAppStore()

// 用户头像和名称的计算属性
const userAvatar = computed(() => {
  return userStore.userInfo?.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'
})

const userName = computed(() => {
  return userStore.userInfo?.nickname || userStore.userInfo?.username || '用户'
})

// 计算当前路由信息
const currentRoute = computed(() => route)
const activeMenu = computed(() => {
  // 找到最匹配的菜单项
  const { path } = route
  if (path.startsWith('/article/edit/')) {
    return '/article/manage'
  }
  return path
})

// 处理下拉菜单命令
const handleCommand = (command) => {
  if (command === 'profile') {
    router.push('/user/profile')
  } else if (command === 'logout') {
    ElMessageBox.confirm('确定要退出登录吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      userStore.logout()
      router.push('/login')
    }).catch(() => {})
  }
}

// 深色模式状态
const isDarkMode = ref(localStorage.getItem('theme') === 'dark')

// 切换深色模式
const toggleDarkMode = (value) => {
  const theme = value ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', theme)
  localStorage.setItem('theme', theme)
}

onMounted(async () => {
  await userStore.getUserInfo()
  const theme = localStorage.getItem('theme') || 'light'
  document.documentElement.setAttribute('data-theme', theme)
  isDarkMode.value = theme === 'dark'
})

// 自定义布局状态
const isEditingLayout = ref(false)
const layoutConfig = ref(JSON.parse(localStorage.getItem('layoutConfig')) || [
  { component: 'StatisticsPanel' },
  { component: 'PermissionManager' },
  { component: 'SystemSettings' }
])

// 切换布局编辑模式
const toggleLayoutEditMode = () => {
  if (isEditingLayout.value) {
    localStorage.setItem('layoutConfig', JSON.stringify(layoutConfig.value))
  }
  isEditingLayout.value = !isEditingLayout.value
}
</script>

<style lang="scss" scoped>
.layout-container {
  height: 100vh;
  width: 100%;
}

.aside-menu {
  background-color: #304156;
  transition: width 0.3s;
  overflow-x: hidden;
  
  :deep(.el-menu) {
    border-right: none;
  }
  
  .logo-container {
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 18px;
    font-weight: bold;
    
    .logo {
      height: 32px;
      margin-right: 10px;
    }
  }
}

.header {
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  
  .header-left {
    display: flex;
    align-items: center;
    
    .toggle-icon {
      margin-right: 20px;
      cursor: pointer;
      font-size: 20px;
    }
  }
  
  .header-right {
    display: flex;
    align-items: center;
    
    .user-info {
      display: flex;
      align-items: center;
      cursor: pointer;
      
      .username {
        margin: 0 5px;
      }
    }
  }
}

.main-container {
  height: 100%;
  overflow: hidden;
  flex-direction: column;
  
  .el-main {
    padding: 20px;
    overflow-y: auto;
    background-color: #f0f2f5;
  }
}

.draggable-container {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.draggable-item {
  flex: 1 1 calc(33.333% - 10px);
  background-color: #f5f5f5;
  border: 1px solid #dcdcdc;
  border-radius: 4px;
  padding: 10px;
  text-align: center;
}

[data-theme='dark'] {
  --el-color-primary: #409eff;
  --el-color-primary-light-3: #66b1ff;
  --el-color-primary-light-5: #a0cfff;
  --el-color-primary-light-7: #c6e2ff;
  --el-color-primary-light-8: #d9ecff;
  --el-color-primary-light-9: #ecf5ff;
  --el-color-primary-dark-2: #337ecc;
  --el-background-color-base: #303133;
  --el-border-color-base: #606266;
  --el-text-color-primary: #ffffff;
  --el-text-color-regular: #dcdfe6;
  --el-text-color-secondary: #909399;
  --el-text-color-placeholder: #a8abb2;
}
</style>
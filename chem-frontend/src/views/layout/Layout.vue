<template>
  <el-container class="layout-container">
    <el-aside width="220px" class="sidebar">
      <div class="logo">
        <el-icon class="logo-icon"><Stopwatch /></el-icon>
        <span class="logo-text">高校危化品管理系统</span>
      </div>
      <el-menu
        :default-active="route.path"
        class="el-menu-vertical"
        background-color="#304156" 
        text-color="#bfcbd9"
        active-text-color="#00B4D8"
        router
      >
        <el-menu-item index="/dashboard">
          <el-icon><DataBoard /></el-icon>
          <span>数据看板</span>
        </el-menu-item>
        <el-menu-item index="/chem">
          <el-icon><Box /></el-icon>
          <span>危化品档案</span>
        </el-menu-item>
        <el-menu-item index="/apply">
          <el-icon><Document /></el-icon>
          <span>领用与审批</span>
        </el-menu-item>
        <el-menu-item index="/ai">
          <el-icon><ChatLineRound /></el-icon>
          <span>DeepSeek问答</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <div class="header-left">
          <span class="page-title">科学严谨，规范操作</span>
        </div>
        <div class="header-right">
          
          
          <span class="user-name">你好，{{ userName }} ({{ roleName }})</span>
          
          <el-button type="danger" link @click="handleLogout">
            <el-icon><SwitchButton /></el-icon> 退出
          </el-button>
        </div>
      </el-header>

      <el-main class="main-content">
        <router-view></router-view>
      </el-main>
      
      <el-footer height="70px" class="footer-area">
        <AppFooter />
      </el-footer>
      
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Stopwatch, DataBoard, Box, Document, SwitchButton, ChatLineRound } from '@element-plus/icons-vue'
import AppFooter from '../../components/AppFooter.vue'
const router = useRouter()
const route = useRoute()

const userName = ref('未知用户')
const roleName = ref('')

// 页面加载时，从 localStorage 获取刚才登录存进去的用户信息
onMounted(() => {
  const userInfoStr = localStorage.getItem('userInfo')
  if (userInfoStr) {
    const userInfo = JSON.parse(userInfoStr)
    userName.value = userInfo.name
    // 角色: 1-学生, 2-导师, 3-管理员
    const roleMap = { 1: '学生', 2: '导师', 3: '管理员' }
    roleName.value = roleMap[userInfo.role] || '未知权限'
  } else {
    // 如果没登录信息，直接踢回登录页
    ElMessage.warning('请先登录系统')
    router.push('/login')
  }
})

// 退出登录逻辑
const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    localStorage.removeItem('userInfo')
    ElMessage.success('已安全退出系统')
    router.push('/login')
  }).catch(() => {})
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
  width: 100vw;
}

/* 侧边栏样式 */
.sidebar {
  background-color: #304156; 
  display: flex;
  flex-direction: column;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 18px;
  font-weight: bold;
  background-color: #222b45; 
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.15);
  z-index: 1; /* 保证阴影能盖在菜单上面 */
}

.logo-icon {
  margin-right: 8px;
  color: #00B4D8;
}

.el-menu-vertical {
  border-right: none;
}

/* 顶部导航样式 */
.header {
  background-color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #e4e7ed;
  padding: 0 20px;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}


.user-name {
  font-size: 14px;
  color: #606266;
}

/* 核心内容区样式： #F5F7FA */
.main-content {
  background-color: #F5F7FA;
  padding: 20px;
}
</style>
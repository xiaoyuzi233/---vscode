<template>
  <div class="login-container">
    <el-card class="login-card" shadow="hover">
      <div class="login-header">
        <h2>高校实验室危险化学品管理系统</h2>
        <p>安全 · 规范 · 闭环</p>
      </div>

      <el-form :model="loginForm" :rules="rules" ref="loginFormRef">
        <el-form-item prop="account">
          <el-input 
            v-model="loginForm.account" 
            placeholder="请输入账号 " 
            size="large"
            clearable>
          </el-input>
        </el-form-item>

        <el-form-item prop="password">
          <el-input 
            v-model="loginForm.password" 
            type="password" 
            placeholder="请输入密码" 
            size="large"
            show-password
            @keyup.enter="handleLogin">
          </el-input>
        </el-form-item>

        <el-form-item>
          <el-button 
            type="primary" 
            class="login-btn" 
            size="large" 
            :loading="loading" 
            @click="handleLogin">
            登 录
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const router = useRouter()
const loginFormRef = ref(null)
const loading = ref(false)

// 表单数据绑定
const loginForm = reactive({
  account: '',
  password: ''
})

// 表单校验规则
const rules = reactive({
  account: [{ required: true, message: '账号不能为空', trigger: 'blur' }],
  password: [{ required: true, message: '密码不能为空', trigger: 'blur' }]
})

// 处理登录逻辑
const handleLogin = () => {
  loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        // 向 SpringBoot 后端发送真实的登录请求
        const response = await axios.post('/api/auth/login', loginForm)
        const res = response.data

        if (res.code === 200) {
          ElMessage.success('登录成功，欢迎回来！')
          // 将用户信息存储在浏览器本地，方便后续页面判断权限
          localStorage.setItem('userInfo', JSON.stringify(res.data))
          // 登录成功，跳转到系统主界面
          router.push('/')
        } else {
          // 账号密码错误等业务异常
          ElMessage.error(res.message || '登录失败')
        }
      } catch (error) {
        ElMessage.error('网络请求失败，请检查后端服务是否启动')
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
/* 整个页面的容器，铺满屏幕并设置背景图 */
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  /* 引入刚才放进 assets 文件夹的背景图 */
  background-image: url('../assets/login-bg.jpg');
  background-size: cover; /* 让图片等比例缩放铺满屏幕 */
  background-position: center; /* 居中显示 */
  background-repeat: no-repeat;
}

/* 登录面板：高级毛玻璃(玻璃拟态)效果 */
.login-card {
  width: 400px;
  padding: 20px;
  border-radius: 12px; /* 圆角稍微调大一点，更现代 */
  border: 1px solid rgba(255, 255, 255, 0.3); /* 极细的半透明白色边框 */
  background-color: rgba(255, 255, 255, 0.85); /* 85%不透明度的纯白背景 */
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15); /* 现代弥散阴影 */
  backdrop-filter: blur(10px); /* 🌟 魔法属性：毛玻璃背景模糊效果 */
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h2 {
  margin: 0;
  color: #333;
  font-size: 24px;
}

.login-header p {
  color: #666; /* 因为背景变亮了，副标题颜色稍微加深一点 */
  font-size: 14px;
  margin-top: 10px;
}

/* 覆盖 Element Plus 默认蓝色，使用沉稳青绿色主题 */
.login-btn {
  width: 100%;
  background-color: #00B4D8;
  border-color: #00B4D8;
  font-weight: bold;
  letter-spacing: 2px; /* 让“登 录”两个字间距更大气 */
}

.login-btn:hover {
  background-color: #0096B4;
  border-color: #0096B4;
}
</style>
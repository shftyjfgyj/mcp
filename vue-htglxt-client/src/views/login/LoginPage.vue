<template>
  <div class="login-container">
    <div class="login-box">
      <div class="title">
        <h2>后台管理系统</h2>
      </div>
      
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        status-icon
        size="large"
      >
        <el-form-item prop="username">
          <el-input
            v-model="formData.username"
            placeholder="请输入用户名"
            :prefix-icon="User"
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="formData.password"
            placeholder="请输入密码"
            :prefix-icon="Lock"
            type="password"
            show-password
            @keyup.enter="handleSubmit"
          />
        </el-form-item>
        
        <el-form-item prop="repassword" v-if="isRegister">
          <el-input
            v-model="formData.repassword"
            placeholder="请再次输入密码"
            :prefix-icon="Lock"
            type="password"
            show-password
            @keyup.enter="handleSubmit"
          />
        </el-form-item>
        
        <el-form-item class="form-buttons">
          <div>
            <el-checkbox v-model="isRememberLogin">记住我</el-checkbox>
          </div>
          <el-link type="primary" @click="switchMode">
            {{ isRegister ? '去登录' : '去注册' }}
          </el-link>
        </el-form-item>
        
        <el-form-item>
          <el-button
            type="primary"
            :loading="loading"
            class="login-button"
            @click="handleSubmit"
          >
            {{ isRegister ? '注册' : '登录' }}
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { User, Lock } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { loginAPI, registerAPI } from '@/utils/api'
import { useUserStore } from '@/stores'

// 组件状态
const formRef = ref(null)
const loading = ref(false)
const isRegister = ref(false)
const isRememberLogin = ref(false)
const router = useRouter()
const userStore = useUserStore()

// 表单数据
const formData = reactive({
  username: '',
  password: '',
  repassword: ''
})

// 验证确认密码
const validateConfirmPassword = (rule, value, callback) => {
  if (value !== formData.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

// 动态表单验证规则
const formRules = reactive({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  repassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
})

// 切换登录/注册模式
const switchMode = () => {
  isRegister.value = !isRegister.value
  formRef.value?.clearValidate()
}

// 处理表单提交
const handleSubmit = async () => {
  try {
    // 表单验证
    await formRef.value.validate()
    
    loading.value = true
    
    if (isRegister.value) {
      // 注册流程
      if (formData.password !== formData.repassword) {
        ElMessage.error('两次输入的密码不一致')
        return
      }
      
      // 注册时发送完整表单数据
      await registerAPI(formData)
      ElMessage.success('注册成功，请登录')
      isRegister.value = false
    } else {
      // 登录流程 - 只发送用户名和密码
      const loginData = {
        username: formData.username,
        password: formData.password
      }
      
      console.log('登录请求数据:', loginData)
      const res = await loginAPI(loginData)
      
      // 存储token
      userStore.setToken(res.token)
      
      // 获取用户信息
      await userStore.getUserInfo()
      
      ElMessage.success('登录成功')
      
      // 跳转到首页
      router.push('/')
    }
  } catch (error) {
    console.error('登录/注册错误:', error)
    if (error.response?.data?.message) {
      ElMessage.error(error.response.data.message)
    }
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.login-container {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f7f9;
}

.login-box {
  width: 400px;
  padding: 40px;
  border-radius: 8px;
  background-color: #fff;
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.08);
  
  .title {
    text-align: center;
    margin-bottom: 40px;
    
    h2 {
      margin: 0;
      font-size: 28px;
      color: #333;
    }
  }
  
  .form-buttons {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .login-button {
    width: 100%;
  }
}

@media screen and (max-width: 480px) {
  .login-box {
    width: 90%;
    padding: 30px 20px;
  }
}
</style> 
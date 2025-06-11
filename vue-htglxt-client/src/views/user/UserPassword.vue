<template>
  <div class="page-container">
    <div class="page-title">重置密码</div>
    
    <el-card class="password-card">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
        size="large"
        status-icon
      >
        <el-form-item label="原密码" prop="old_pwd">
          <el-input
            v-model="formData.old_pwd"
            type="password"
            placeholder="请输入原密码"
            show-password
          />
        </el-form-item>
        
        <el-form-item label="新密码" prop="new_pwd">
          <el-input
            v-model="formData.new_pwd"
            type="password"
            placeholder="请输入新密码"
            show-password
          />
        </el-form-item>
        
        <el-form-item label="确认新密码" prop="re_pwd">
          <el-input
            v-model="formData.re_pwd"
            type="password"
            placeholder="请再次输入新密码"
            show-password
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="loading">
            修改密码
          </el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores'
import { updatePasswordAPI } from '@/utils/api'

// 组件状态
const router = useRouter()
const userStore = useUserStore()
const formRef = ref(null)
const loading = ref(false)

// 表单数据
const formData = reactive({
  old_pwd: '',
  new_pwd: '',
  re_pwd: ''
})

// 密码确认校验
const validateConfirmPassword = (rule, value, callback) => {
  if (value !== formData.new_pwd) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

// 表单验证规则
const formRules = {
  old_pwd: [
    { required: true, message: '请输入原密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在6到20个字符之间', trigger: 'blur' }
  ],
  new_pwd: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在6到20个字符之间', trigger: 'blur' }
  ],
  re_pwd: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

// 重置表单
const resetForm = () => {
  formRef.value.resetFields()
}

// 提交表单
const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    
    loading.value = true
    await updatePasswordAPI(formData)
    
    ElMessage.success('密码修改成功，请重新登录')
    
    // 退出登录并跳转到登录页
    userStore.logout()
    router.push('/login')
  } catch (error) {
    console.error('修改密码失败:', error)
  } finally {
    loading.value = false
  }
}

// 组件挂载后强制刷新用户信息
onMounted(async () => {
  await userStore.getUserInfo()
})
</script>

<style lang="scss" scoped>
.password-card {
  max-width: 600px;
  margin: 0 auto;
}
</style>
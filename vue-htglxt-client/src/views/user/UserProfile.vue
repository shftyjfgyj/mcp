<template>
  <div class="page-container">
    <div class="page-title">基本资料</div>
    
    <el-card class="profile-card">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
        size="large"
      >
        <el-form-item label="登录名称" prop="username">
          <el-input v-model="formData.username" placeholder="请输入登录名称" />
        </el-form-item>
        <el-form-item label="头像" prop="avatar">
          <el-upload
            class="avatar-uploader"
            action="#"
            :show-file-list="false"
            :auto-upload="false"
            :before-upload="beforeAvatarUpload"
          >
            <img v-if="formData.avatar" :src="formData.avatar" class="avatar-preview" style="width:48px;height:48px;border-radius:50%;" />
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        <el-form-item label="用户昵称" prop="nickname">
          <el-input v-model="formData.nickname" placeholder="请输入用户昵称" />
        </el-form-item>
        
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="formData.email" placeholder="请输入邮箱地址" />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="loading">
            保存修改
          </el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores'
import { updateUserInfoAPI } from '@/utils/api'
import { Plus } from '@element-plus/icons-vue'

// 组件状态
const userStore = useUserStore()
const formRef = ref(null)
const loading = ref(false)

// 表单数据
const formData = reactive({
  id: '',
  username: '',
  nickname: '',
  email: '',
  avatar: ''
})

// 表单验证规则
const formRules = {
  username: [
    { required: true, message: '请输入登录名称', trigger: 'blur' },
    { min: 3, max: 20, message: '登录名称长度在3到20个字符之间', trigger: 'blur' }
  ],
  avatar: [
    { required: true, message: '请上传头像', trigger: 'change' }
  ],
  nickname: [
    { required: true, message: '请输入用户昵称', trigger: 'blur' },
    { min: 1, max: 20, message: '昵称长度在1到20个字符之间', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
}

// 初始化表单数据
const initFormData = () => {
  const userInfo = userStore.userInfo
  formData.id = userInfo && userInfo.id ? userInfo.id : ''
  formData.username = userInfo && userInfo.username ? userInfo.username : ''
  formData.nickname = userInfo && userInfo.nickname ? userInfo.nickname : ''
  formData.email = userInfo && userInfo.email ? userInfo.email : ''
  formData.avatar = userInfo && userInfo.avatar ? userInfo.avatar : ''
}

// 重置表单
const resetForm = () => {
  formRef.value.resetFields()
  initFormData()
}

// 头像上传
const beforeAvatarUpload = (file) => {
  const isJPGOrPNG = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2
  if (!isJPGOrPNG) {
    ElMessage.error('上传头像图片只能是 JPG 或 PNG 格式!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('上传头像图片大小不能超过 2MB!')
    return false
  }
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = () => {
    formData.avatar = reader.result
  }
  return false
}

// 提交表单
const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    loading.value = true
    await updateUserInfoAPI(formData)
    await userStore.getUserInfo()
    ElMessage.success('用户信息更新成功')
  } catch (error) {
    console.error('保存用户信息失败:', error)
  } finally {
    loading.value = false
  }
}

// 组件挂载时初始化数据
onMounted(async () => {
  await userStore.getUserInfo()
  initFormData()
})
</script>

<style lang="scss" scoped>
.profile-card {
  max-width: 600px;
  margin: 0 auto;
}
</style>
<template>
  <div class="page-container">
    <div class="page-title">更换头像</div>
    
    <el-card class="avatar-card">
      <el-tabs v-model="activeTab">
        <!-- 上传头像标签页 -->
        <el-tab-pane label="上传头像" name="upload">
          <div class="avatar-container">
            <div class="current-avatar">
              <h3>当前头像</h3>
              <el-avatar
                :size="100"
                :src="(userStore.userInfo && userStore.userInfo.avatar) ? userStore.userInfo.avatar : defaultAvatar"
              />
            </div>
            
            <div class="upload-avatar">
              <h3>上传新头像</h3>
              <el-upload
                class="avatar-uploader"
                action="#"
                :show-file-list="false"
                :auto-upload="false"
                :before-upload="beforeAvatarUpload"
                :on-change="onAvatarChange"
              >
                <img v-if="imageUrl" :src="imageUrl" class="avatar-preview" />
                <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
              </el-upload>
              <div class="upload-tip">
                支持JPG、PNG格式，大小不超过2MB
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 头像编辑标签页 -->
        <el-tab-pane label="头像编辑" name="edit" :disabled="!imageUrl">
          <div class="edit-container" v-if="imageUrl">
            <div class="edit-tools">
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-slider v-model="editConfig.brightness" :min="-100" :max="100" label="亮度">
                    <template #label>亮度</template>
                  </el-slider>
                </el-col>
                <el-col :span="12">
                  <el-slider v-model="editConfig.contrast" :min="-100" :max="100" label="对比度">
                    <template #label>对比度</template>
                  </el-slider>
                </el-col>
              </el-row>
              <el-row :gutter="20" class="mt-20">
                <el-col :span="12">
                  <el-slider v-model="editConfig.saturation" :min="-100" :max="100" label="饱和度">
                    <template #label>饱和度</template>
                  </el-slider>
                </el-col>
                <el-col :span="12">
                  <el-slider v-model="editConfig.rotate" :min="0" :max="360" label="旋转">
                    <template #label>旋转</template>
                  </el-slider>
                </el-col>
              </el-row>
            </div>
            <div class="preview-container">
              <img :src="imageUrl" :style="imageStyle" class="preview-image" />
            </div>
          </div>
        </el-tab-pane>

        <!-- 预设模板标签页 -->
        <el-tab-pane label="预设模板" name="template">
          <div class="template-container">
            <el-row :gutter="20">
              <el-col v-for="(template, index) in avatarTemplates" 
                     :key="index" 
                     :span="6"
                     class="template-item">
                <el-card 
                  :body-style="{ padding: '0px' }" 
                  @click="selectTemplate(template)"
                  :class="{ 'selected': selectedTemplate === template }">
                  <img :src="template.url" class="template-image">
                  <div class="template-name">{{ template.name }}</div>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>

        <!-- 历史记录标签页 -->
        <el-tab-pane label="历史记录" name="history">
          <div class="history-container">
            <el-timeline>
              <el-timeline-item
                v-for="(history, index) in avatarHistory"
                :key="index"
                :timestamp="history.time"
                placement="top"
              >
                <el-card>
                  <div class="history-item">
                    <img :src="history.url" class="history-avatar" />
                    <el-button type="primary" link @click="restoreHistory(history)">
                      恢复此头像
                    </el-button>
                  </div>
                </el-card>
              </el-timeline-item>
            </el-timeline>
          </div>
        </el-tab-pane>
      </el-tabs>

      <div class="button-container">
        <el-button-group v-if="activeTab === 'edit'">
          <el-button @click="resetEdit">重置编辑</el-button>
          <el-button type="primary" @click="applyEdit">应用编辑</el-button>
        </el-button-group>
        <el-button 
          v-else
          type="primary" 
          @click="handleSubmit" 
          :loading="loading"
          :disabled="!imageUrl && activeTab !== 'template'"
        >
          保存修改
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores'
import { updateAvatarAPI } from '@/utils/api'

// 组件状态
const userStore = useUserStore()
const loading = ref(false)
const imageUrl = ref('')
const imageBase64 = ref('')
const activeTab = ref('upload')
const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'

// 编辑配置
const editConfig = ref({
  brightness: 0,
  contrast: 0,
  saturation: 0,
  rotate: 0
})

// 计算图片样式
const imageStyle = computed(() => {
  return {
    filter: `brightness(${100 + editConfig.value.brightness}%) 
             contrast(${100 + editConfig.value.contrast}%) 
             saturate(${100 + editConfig.value.saturation}%)`,
    transform: `rotate(${editConfig.value.rotate}deg)`
  }
})

// 预设模板
const avatarTemplates = ref([
  { name: '商务', url: '/avatar-templates/business.png' },
  { name: '卡通', url: '/avatar-templates/cartoon.png' },
  { name: '艺术', url: '/avatar-templates/art.png' },
  { name: '简约', url: '/avatar-templates/simple.png' }
])
const selectedTemplate = ref(null)

// 历史记录
const avatarHistory = ref([])

// 方法定义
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
  return true
}

// 处理图片预览
const onAvatarChange = (uploadFile) => {
  const file = uploadFile.raw
  if (!file) return
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = () => {
    imageUrl.value = reader.result
    imageBase64.value = reader.result
    activeTab.value = 'edit' // 自动切换到编辑标签页
  }
}

// 重置编辑
const resetEdit = () => {
  editConfig.value = {
    brightness: 0,
    contrast: 0,
    saturation: 0,
    rotate: 0
  }
}

// 应用编辑
const applyEdit = () => {
  // 创建一个新的图片元素来应用滤镜
  const img = new Image()
  img.onload = () => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    canvas.width = img.width
    canvas.height = img.height

    // 应用滤镜和旋转
    ctx.filter = imageStyle.value.filter
    ctx.translate(canvas.width/2, canvas.height/2)
    ctx.rotate(editConfig.value.rotate * Math.PI / 180)
    ctx.drawImage(img, -img.width/2, -img.height/2)

    // 更新base64
    imageBase64.value = canvas.toDataURL('image/png')
    ElMessage.success('编辑已应用')
  }
  img.src = imageUrl.value
}

// 选择模板
const selectTemplate = (template) => {
  selectedTemplate.value = template
  imageUrl.value = template.url
  imageBase64.value = template.url
}

// 恢复历史头像
const restoreHistory = (history) => {
  imageUrl.value = history.url
  imageBase64.value = history.url
  activeTab.value = 'edit'
}

// 提交更新头像
const handleSubmit = async () => {
  if (!imageBase64.value && !selectedTemplate.value) {
    ElMessage.warning('请先上传头像或选择模板')
    return
  }
  
  try {
    loading.value = true
    
    const avatarData = imageBase64.value || selectedTemplate.value.url
    const uploadRes = await updateAvatarAPI({ avatar: avatarData })
    
    if (uploadRes.code !== 0) {
      throw new Error(uploadRes.message || '更新头像失败')
    }

    await userStore.getUserInfo()
    
    // 更新头像预览
    userStore.setUserInfo({
      ...userStore.userInfo,
      avatar: avatarData
    })

    // 添加到历史记录
    avatarHistory.value.unshift({
      url: avatarData,
      time: new Date().toLocaleString()
    })

    ElMessage.success('头像更新成功')
    
    // 重置状态
    imageUrl.value = ''
    imageBase64.value = ''
    selectedTemplate.value = null
    activeTab.value = 'upload'
    resetEdit()

  } catch (error) {
    console.error('更新头像失败:', error)
    ElMessage.error('更新头像失败，请重试')
  } finally {
    loading.value = false
  }
}

// 组件挂载时检查用户信息和加载历史记录
onMounted(async () => {
  await userStore.getUserInfo()
  // TODO: 从本地存储或后端加载历史记录
})
</script>

<style lang="scss" scoped>
.avatar-card {
  max-width: 800px;
  margin: 0 auto;
}

.avatar-container {
  display: flex;
  align-items: center;
  justify-content: space-around;
  margin-bottom: 30px;
  
  @media screen and (max-width: 576px) {
    flex-direction: column;
    gap: 30px;
    
    .current-avatar,
    .upload-avatar {
      width: 100%;
    }
  }
}

.current-avatar,
.upload-avatar {
  display: flex;
  flex-direction: column;
  align-items: center;
  
  h3 {
    margin-bottom: 20px;
    font-weight: 500;
  }
}

.avatar-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 100px;
  height: 100px;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: all 0.3s;
  
  &:hover {
    border-color: var(--el-color-primary);
    transform: scale(1.02);
  }
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  text-align: center;
  display: flex;
  justify-content: center;
  align-items: center;
}

.avatar-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.edit-container {
  padding: 20px;
  
  .edit-tools {
    margin-bottom: 30px;
  }
  
  .preview-container {
    display: flex;
    justify-content: center;
    margin-top: 20px;
    
    .preview-image {
      max-width: 300px;
      max-height: 300px;
      border-radius: 6px;
      transition: all 0.3s;
    }
  }
}

.template-container {
  padding: 20px 0;
  
  .template-item {
    margin-bottom: 20px;
    
    .el-card {
      cursor: pointer;
      transition: all 0.3s;
      
      &:hover {
        transform: translateY(-5px);
        box-shadow: 0 2px 12px 0 rgba(0,0,0,0.1);
      }
      
      &.selected {
        border-color: var(--el-color-primary);
      }
    }
    
    .template-image {
      width: 100%;
      height: 150px;
      object-fit: cover;
    }
    
    .template-name {
      padding: 10px;
      text-align: center;
      font-size: 14px;
    }
  }
}

.history-container {
  padding: 20px;
  
  .history-item {
    display: flex;
    align-items: center;
    gap: 20px;
    
    .history-avatar {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      object-fit: cover;
    }
  }
}

.upload-tip {
  color: #8c8c8c;
  font-size: 12px;
  margin-top: 8px;
}

.button-container {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

.mt-20 {
  margin-top: 20px;
}
</style>
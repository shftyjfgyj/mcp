<template>
  <div class="page-container">
    <div class="page-title">{{ pageTitle }}</div>
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      class="article-form"
    >
      <!-- 定时发布 -->
      <el-form-item label="定时发布时间">
        <el-date-picker
          v-model="formData.schedule_time"
          type="datetime"
          placeholder="选择定时发布时间"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>

      <!-- 模板选择 -->
      <el-form-item label="选择模板">
        <div class="template-select-row">
          <el-select v-model="selectedTemplate" placeholder="请选择模板" @change="applyTemplate">
            <el-option-group
              v-for="(group, cat) in allTemplates"
              :key="cat"
              :label="cat"
            >
              <el-option
                v-for="tpl in group"
                :key="tpl.id"
                :label="tpl.name"
                :value="tpl.id"
              />
            </el-option-group>
          </el-select>
          <el-button class="add-template-btn" type="primary" @click="openAddDialog">
            <el-icon style="margin-right:4px;"><Plus /></el-icon>添加模板
          </el-button>
        </div>
      </el-form-item>

      <el-form-item label="文章标题" prop="title">
        <el-input v-model="formData.title" placeholder="请输入文章标题" />
      </el-form-item>
      
      <el-form-item label="文章分类" prop="cate_id">
        <el-select v-model="formData.cate_id" placeholder="请选择文章分类">
          <el-option
            v-for="item in categoryOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      
      <el-form-item label="文章封面">
        <el-upload
          class="cover-uploader"
          action="#"
          :http-request="handleUploadImage"
          :show-file-list="false"
          :before-upload="beforeUpload"
          :accept="'image/jpeg,image/png'"
        >
          <template #default>
            <img v-if="getImageUrl" :src="getImageUrl" class="cover-image" />
            <div v-else class="upload-placeholder">
              <el-icon class="cover-uploader-icon"><Plus /></el-icon>
              <div class="upload-text">点击上传封面图片</div>
            </div>
          </template>
        </el-upload>
        <div class="upload-tip">
          <el-alert
            title="图片说明"
            type="info"
            :closable="false"
            show-icon
          >
            <template #default>
              支持 JPG、PNG 格式，图片不超过 2MB<br>
              建议尺寸: 900×500 或相同比例图片
            </template>
          </el-alert>
        </div>
      </el-form-item>
      
      <el-form-item label="文章内容" prop="content">
        <div style="width:100%">
          <quill-editor
            v-model:content="formData.content"
            content-type="html"
            theme="snow"
            :toolbar="editorToolbar"
            :options="editorOptions"
            class="quill-editor"
            style="width:100%"
          />
        </div>
      </el-form-item>
      
      <el-form-item label="实时预览">
        <div class="preview-container" v-html="formData.content"></div>
      </el-form-item>
      
      <!-- 历史版本管理 -->
      <el-form-item label="历史版本">
        <el-select v-model="selectedVersion" placeholder="选择历史版本" @change="loadVersion">
          <el-option
            v-for="version in historyVersions"
            :key="version.id"
            :label="version.timestamp"
            :value="version.id"
          />
        </el-select>
      </el-form-item>
      
      <el-form-item>
        <el-button type="primary" @click="submitForm('已发布')" :loading="loading">
          发布
        </el-button>
        <el-button @click="submitForm('草稿')" :loading="loading">
          存为草稿
        </el-button>
        <el-button @click="$router.back()">
          取消
        </el-button>
      </el-form-item>
    </el-form>

    <!-- 添加模板弹窗 -->
    <el-dialog v-model="addDialogVisible" title="添加自定义模板" width="500px">
      <el-form label-width="80px">
        <el-form-item label="模板名称">
          <el-input v-model="newTemplate.name" placeholder="请输入模板名称" />
        </el-form-item>
        <el-form-item label="分类">
          <el-input v-model="newTemplate.category" placeholder="如：科技、娱乐、体育..." />
        </el-form-item>
        <el-form-item label="内容">
          <el-input type="textarea" v-model="newTemplate.content" :rows="5" placeholder="支持HTML内容" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAddTemplate">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElDialog, ElInput, ElSelect, ElOption } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
// QuillEditor已在main.js中全局注册，这里不需要重复导入
// import { QuillEditor } from '@vueup/vue-quill'
// import '@vueup/vue-quill/dist/vue-quill.snow.css'
import { getCategoriesAPI, getArticleDetailAPI, addArticleAPI, updateArticleAPI, getArticleHistoryAPI } from '@/utils/api'
import request from '@/utils/request'
import { useRouter, useRoute } from 'vue-router'

// 组件状态
const router = useRouter()
const route = useRoute()
const formRef = ref(null)
const loading = ref(false)
const categoryOptions = ref([])
const imageUrl = ref('')
const imageFile = ref(null)
const baseURL = import.meta.env.VITE_API_URL || ''

// 处理图片URL的计算属性
const getImageUrl = computed(() => {
  if (!imageUrl.value) return ''
  if (imageUrl.value.startsWith('data:image/')) return imageUrl.value
  return imageUrl.value.startsWith('http') 
    ? imageUrl.value 
    : `${baseURL}${imageUrl.value}`
})

// 图片上传前的验证
const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2
  
  if (!isImage) {
    ElMessage.error('上传图片只能是图片格式!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('上传图片大小不能超过 2MB!')
    return false
  }
  
  // 保存文件对象
  imageFile.value = file
  return false // 阻止默认上传行为
}

// 自定义图片上传处理
const handleUploadImage = (option) => {
  const file = option.file || imageFile.value
  if (!file) return
  
  const reader = new FileReader()
  reader.onload = () => {
    // 设置预览
    imageUrl.value = reader.result
    // 保存文件对象用于表单提交
    formData.cover_img = file
  }
  reader.readAsDataURL(file)
}

// 判断是编辑还是新增
const isEdit = computed(() => {
  // 使用route.query.id判断
  return !!route.query.id
})

// 表单数据
const formData = reactive({
  id: '',
  title: '',
  cate_id: '',
  content: '',
  cover_img: '',
  state: '已发布',
  schedule_time: null // 定时发布时间
})

// 表单验证规则
const formRules = {
  title: [
    { required: true, message: '请输入文章标题', trigger: 'blur' },
    { min: 1, max: 100, message: '标题长度在 1 到 100 个字符', trigger: 'blur' }
  ],
  cate_id: [
    { required: true, message: '请选择文章分类', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入文章内容', trigger: 'blur' }
  ]
}

// 富文本编辑器配置
const editorToolbar = [
  ['bold', 'italic', 'underline'],
  ['blockquote'],
  [{ 'header': 1 }, { 'header': 2 }],
  [{ 'list': 'ordered' }, { 'list': 'bullet' }],
  [{ 'indent': '-1' }, { 'indent': '+1' }],
  [{ 'color': [] }, { 'background': [] }],
  [{ 'align': [] }],
  ['clean'],
  ['link', 'image']
]

const editorOptions = {
  placeholder: '请输入文章内容...',
  modules: {
    clipboard: {
      matchVisual: false
    },
    history: {
      delay: 1000,
      maxStack: 100,
      userOnly: true
    },
    // 添加监听配置
    observer: {
      MutationRecord: 'characterData subtree',
      childList: true,
      attributes: true,
      subtree: true
    }
  }
}

// 获取文章分类
const fetchCategories = async () => {
  try {
    const res = await getCategoriesAPI()
    categoryOptions.value = res.data
  } catch (error) {
    console.error('获取分类列表失败:', error)
    ElMessage.error('获取分类列表失败')
  }
}

// 获取文章详情
const fetchArticleDetail = async (id) => {
  if (!id) {
    console.warn('文章ID为空，无法获取文章详情')
    return
  }
  
  try {
    loading.value = true
    console.log('获取文章详情，ID:', id)
    
    // 尝试直接从路由获取ID并转为数字
    const articleId = parseInt(id)
    if (isNaN(articleId)) {
      throw new Error('无效的文章ID')
    }
    
    const res = await getArticleDetailAPI(articleId)
    
    if (res && res.data) {
      console.log('文章详情数据:', res.data)
      // 处理文章数据
      processArticleData(res.data)
    } else {
      throw new Error('获取到的文章数据为空')
    }
  } catch (error) {
    console.error('获取文章详情失败:', error.message || error)
    ElMessage.error(`获取文章详情失败: ${error.message || '请检查网络或联系管理员'}`)
    
    // 尝试从localStorage获取临时保存的文章数据
    try {
      const tempArticle = localStorage.getItem('editArticleTemp')
      if (tempArticle) {
        const articleData = JSON.parse(tempArticle)
        console.log('从本地存储获取文章数据:', articleData)
        if (articleData.id == id) { // 使用宽松比较
          processArticleData(articleData)
          ElMessage.warning('已使用本地缓存数据，因API请求失败')
        } else {
          console.warn('本地缓存的文章ID与请求的ID不匹配')
        }
      }
    } catch (e) {
      console.error('读取本地缓存数据失败', e)
    }
  } finally {
    loading.value = false
  }
}

// 处理文章数据
const processArticleData = (article) => {
  if (!article) return
  
  formData.id = article.id
  formData.title = article.title || ''
  formData.cate_id = article.cate_id || ''
  formData.content = article.content || ''
  formData.state = article.state || '已发布'
  formData.schedule_time = article.schedule_time ? new Date(article.schedule_time) : null
  
  // 处理封面图片 
  if (article.cover_img) {
    imageUrl.value = article.cover_img
    // 如果是编辑模式，尝试将网络图片转换为File对象
    if (isEdit.value) {
      convertImageUrlToFile(article.cover_img)
    }
  }
}

// 将网络图片转换为File对象
const convertImageUrlToFile = async (imageUrl) => {
  if (!imageUrl) return
  
  try {
    const url = imageUrl.startsWith('http') ? imageUrl : `${baseURL}${imageUrl}`
    const response = await fetch(url)
    const blob = await response.blob()
    const file = new File([blob], 'cover.png', { type: blob.type })
    imageFile.value = file
    formData.cover_img = file
  } catch (error) {
    console.error('转换图片失败:', error)
  }
}

// 提交表单
const submitForm = async (state) => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
    loading.value = true
    
    // 创建FormData对象
    const formDataObj = new FormData()
    
    // 添加基本字段
    if (isEdit.value) {
      formDataObj.append('id', formData.id)
    }
    formDataObj.append('title', formData.title)
    formDataObj.append('cate_id', formData.cate_id)
    formDataObj.append('content', formData.content)
    formDataObj.append('state', state)

    // 处理定时发布时间
    if (formData.schedule_time) {
      formDataObj.append('schedule_time', formData.schedule_time)
    }

    // 处理封面图片
    if (imageFile.value) {
      formDataObj.append('cover_img', imageFile.value)
    } else if (formData.cover_img && typeof formData.cover_img === 'string') {
      // 如果是编辑模式且没有修改图片，保留原图片路径
      formDataObj.append('cover_img', formData.cover_img)
    }

    // 发送请求
    if (isEdit.value) {
      await updateArticleAPI(formDataObj)
      ElMessage.success('文章更新成功')
    } else {
      await addArticleAPI(formDataObj)
      ElMessage.success('文章发布成功')
    }
    
    // 返回文章列表页
    router.push('/article/manage')
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('提交失败，请检查表单内容')
  } finally {
    loading.value = false
  }
}

// 动态调整页面标题
const pageTitle = computed(() => {
  if (route.query.id) {
    document.title = '编辑文章 - 后台管理系统'
    return '编辑文章'
  }
  document.title = '发布文章 - 后台管理系统'
  return '发布文章'
})

// 初始化数据
const initData = async () => {
  try {
    // 获取分类数据
    await fetchCategories()
    // 如果是编辑模式，获取文章详情
    if (isEdit.value) {
      console.log('编辑模式，路由参数：', route.query)
      if (route.query.id) {
        console.log('开始获取文章ID:', route.query.id)
        await fetchArticleDetail(route.query.id)
        // 文章详情加载后再获取历史版本
        await fetchHistoryVersions()
      } else {
        console.error('编辑模式但未获取到文章ID')
        ElMessage.error('未能获取文章ID，请返回列表重试')
        setTimeout(() => {
          router.push('/article/manage')
        }, 1500)
      }
    } else {
      console.log('新增文章模式')
    }
  } catch (error) {
    console.error('初始化数据失败:', error)
    ElMessage.error('加载数据失败，请刷新页面重试')
  }
}

// 模板数据结构优化，支持分组和自定义
const defaultTemplates = [
  { id: 1, name: '科技文章模板', category: '科技', content: '<h1>科技文章标题</h1><p>这是科技文章的内容。</p>' },
  { id: 2, name: '娱乐文章模板', category: '娱乐', content: '<h1>娱乐文章标题</h1><p>这是娱乐文章的内容。</p>' },
  { id: 3, name: '体育文章模板', category: '体育', content: '<h1>体育文章标题</h1><p>这是体育文章的内容。</p>' }
]
const userTemplates = ref([])

// 加载本地自定义模板
const loadUserTemplates = () => {
  const local = localStorage.getItem('userArticleTemplates')
  userTemplates.value = local ? JSON.parse(local) : []
}
const saveUserTemplates = () => {
  localStorage.setItem('userArticleTemplates', JSON.stringify(userTemplates.value))
}

// 模板选择相关
const selectedTemplate = ref(null)
const applyTemplate = (templateId) => {
  // 在所有模板中查找对应模板
  const all = [...defaultTemplates, ...userTemplates.value]
  const tpl = all.find(t => t.id === templateId)
  if (tpl) {
    formData.content = tpl.content
    ElMessage.success(`已应用模板：${tpl.name}`)
  }
}

// 历史版本相关
const historyVersions = ref([])
const selectedVersion = ref(null)
const loadVersion = (versionId) => {
  const version = historyVersions.value.find(v => v.id === versionId)
  if (version) {
    formData.content = version.content
    ElMessage.success('已加载历史版本')
  }
}

onMounted(() => {
  loadUserTemplates()
  initData()
})

// 合并所有模板并分组
const allTemplates = computed(() => {
  const all = [...defaultTemplates, ...userTemplates.value]
  const groups = {}
  all.forEach(t => {
    if (!groups[t.category]) groups[t.category] = []
    groups[t.category].push(t)
  })
  return groups
})

// 添加模板弹窗逻辑
const addDialogVisible = ref(false)
const newTemplate = reactive({
  name: '',
  category: '',
  content: ''
})
const openAddDialog = () => {
  newTemplate.name = ''
  newTemplate.category = ''
  newTemplate.content = ''
  addDialogVisible.value = true
}
const handleAddTemplate = () => {
  if (!newTemplate.name || !newTemplate.category || !newTemplate.content) {
    ElMessage.warning('请填写完整模板信息')
    return
  }
  userTemplates.value.push({
    id: Date.now(),
    name: newTemplate.name,
    category: newTemplate.category,
    content: newTemplate.content
  })
  saveUserTemplates()
  addDialogVisible.value = false
  ElMessage.success('模板添加成功')
}

// 获取历史版本
const fetchHistoryVersions = async () => {
  if (!formData.id) return // 没有id不请求，避免404
  try {
    const res = await getArticleHistoryAPI(formData.id)
    historyVersions.value = res.data
  } catch (error) {
    console.error('获取历史版本失败:', error)
    ElMessage.error('获取历史版本失败，请稍后重试')
  }
}

onMounted(() => {
  console.log('组件挂载，路由参数:', route.query)
  // 组件挂载时立即执行初始化
  initData()
  
  // 如果是编辑状态，获取历史版本
  if (isEdit.value) {
    fetchHistoryVersions()
  }
})
</script>

<style lang="scss" scoped>
.page-container {
  padding: 20px;
  background-color: #fff;
  border-radius: 4px;
}

.article-form {
  max-width: 900px;
  margin: 0 auto;
}

.quill-editor {
  width: 100%;
  min-height: 320px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  background: #fff;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.03);
  .ql-toolbar {
    border-radius: 6px 6px 0 0;
    background: #f8f8f8;
    border-bottom: 1px solid #e4e7ed;
  }
  .ql-container {
    min-height: 220px;
    border-radius: 0 0 6px 6px;
    font-size: 16px;
    background: #fff;
    padding: 0;
  }
  .ql-editor {
    min-height: 220px;
    max-height: 420px;
    padding: 14px 18px;
    text-align: left !important;
    word-break: break-word;
    white-space: pre-wrap;
    overflow-y: auto;
    font-size: 16px;
    line-height: 1.7;
    box-sizing: border-box;
    background: #fff;
    border-radius: 0 0 6px 6px;
    margin: 0;
    display: block;
  }
}

// 适配深色模式
[data-theme='dark'] .quill-editor {
  background: #23272e;
  .ql-toolbar {
    background: #2a2d33;
    border-bottom: 1px solid #444;
  }
  .ql-container {
    background: #23272e;
    color: #dcdfe6;
  }
  .ql-editor {
    background: #23272e;
    color: #dcdfe6;
  }
}

.cover-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 360px;
  height: 200px;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: border-color 0.3s;
  
  &:hover {
    border-color: var(--el-color-primary);
    .upload-placeholder {
      color: var(--el-color-primary);
    }
  }
}

.upload-placeholder {
  text-align: center;
  transition: color 0.3s;
  color: #8c939d;
}

.cover-uploader-icon {
  font-size: 28px;
  margin-bottom: 8px;
}

.upload-text {
  font-size: 14px;
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.upload-tip {
  margin-top: 10px;
  width: 360px;
  
  :deep(.el-alert) {
    padding: 8px 12px;
    
    .el-alert__content {
      padding: 0 8px;
    }
  }
}

// 适配深色模式
[data-theme='dark'] {
  .cover-uploader {
    border-color: #4c4d4f;
    background: #2a2d33;
  }
  
  .upload-placeholder {
    color: #909399;
  }
}

.preview-container {
  min-height: 220px;
  max-height: 420px;
  width: 100%;
  border: 1px solid #e4e7ed;
  background: #fafbfc;
  border-radius: 6px;
  padding: 14px 18px;
  margin-top: 8px;
  font-size: 16px;
  line-height: 1.7;
  color: #333;
  overflow-y: auto;
  box-sizing: border-box;
  word-break: break-word;
  white-space: pre-wrap;
}

[data-theme='dark'] .preview-container {
  background: #23272e;
  color: #dcdfe6;
  border: 1px solid #444;
}

.template-select-row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  
  .el-select {
    flex: 1;
    max-width: 300px;
  }
  
  .add-template-btn {
    display: inline-flex;
    align-items: center;
    padding: 8px 16px;
    border-radius: 4px;
    font-size: 14px;
    font-weight: 500;
    color: #fff;
    background: var(--el-color-primary);
    border: none;
    transition: all 0.3s ease;
    
    &:hover {
      background: var(--el-color-primary-light-3);
      transform: translateY(-1px);
    }
    
    .el-icon {
      margin-right: 4px;
    }
  }
}
</style>
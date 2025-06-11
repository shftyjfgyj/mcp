<template>
  <div class="page-container">
    <div class="page-title">文章分类</div>
    
    <div class="flex-between mb-20">
      <el-button type="primary" @click="handleAddCategory">
        <el-icon><Plus /></el-icon>
        添加分类
      </el-button>
    </div>
    
    <el-table :data="categoryList" style="width: 100%" v-loading="loading">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="分类名称" />
      <el-table-column prop="alias" label="分类别名" />
      <el-table-column label="操作" width="200">
        <template #default="scope">
          <el-button 
            type="primary" 
            link
            @click="handleEditCategory(scope.row)"
          >
            编辑
          </el-button>
          <el-button 
            type="danger" 
            link
            @click="handleDeleteCategory(scope.row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- 添加/编辑分类对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑分类' : '添加分类'"
      width="500px"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="80px"
      >
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="分类别名" prop="alias">
          <el-input v-model="formData.alias" placeholder="请输入分类别名" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm" :loading="submitLoading">
            确定
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getCategoriesAPI, addCategoryAPI, updateCategoryAPI, deleteCategoryAPI } from '@/utils/api'

// 组件状态
const loading = ref(false)
const categoryList = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const formRef = ref(null)

// 表单数据和规则
const formData = reactive({
  id: '',
  name: '',
  alias: ''
})

const formRules = {
  name: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    { min: 1, max: 20, message: '长度在 1 到 20 个字符', trigger: 'blur' }
  ],
  alias: [
    { required: true, message: '请输入分类别名', trigger: 'blur' },
    { min: 1, max: 20, message: '长度在 1 到 20 个字符', trigger: 'blur' }
  ]
}

// 获取分类列表
const fetchCategoryList = async () => {
  try {
    loading.value = true
    const res = await getCategoriesAPI()
    categoryList.value = res.data
  } catch (error) {
    console.error('获取分类列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 处理添加分类
const handleAddCategory = () => {
  isEdit.value = false
  formData.id = ''
  formData.name = ''
  formData.alias = ''
  dialogVisible.value = true
}

// 处理编辑分类
const handleEditCategory = (row) => {
  isEdit.value = true
  formData.id = row.id
  formData.name = row.name
  formData.alias = row.alias
  dialogVisible.value = true
}

// 处理删除分类
const handleDeleteCategory = (row) => {
  ElMessageBox.confirm(
    `确定要删除分类 "${row.name}" 吗?`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await deleteCategoryAPI(row.id)
      ElMessage.success('删除成功')
      fetchCategoryList()
    } catch (error) {
      console.error('删除分类失败:', error)
    }
  }).catch(() => {})
}

// 提交表单
const submitForm = async () => {
  await formRef.value.validate()
  
  try {
    submitLoading.value = true
    
    if (isEdit.value) {
      // 编辑分类
      await updateCategoryAPI(formData)
      ElMessage.success('更新成功')
    } else {
      // 添加分类
      await addCategoryAPI(formData)
      ElMessage.success('添加成功')
    }
    
    dialogVisible.value = false
    fetchCategoryList()
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    submitLoading.value = false
  }
}

// 在setup顶层注册生命周期钩子
onMounted(() => {
  fetchCategoryList()
})
</script>

<style lang="scss" scoped>
.page-container {
  padding: 20px;
  background-color: #fff;
  border-radius: 4px;
}
</style> 
<template>
  <div class="page-container">
    <div class="page-title">文章管理</div>
    
    <!-- 搜索筛选区域 -->
    <el-form :inline="true" class="filter-form mb-20">
      <el-form-item label="文章分类">
        <el-select v-model="queryParams.cate_id" placeholder="请选择分类" clearable>
          <el-option
            v-for="item in categoryOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="发布状态">
        <el-select v-model="queryParams.state" placeholder="请选择状态" clearable>
          <el-option label="已发布" value="已发布" />
          <el-option label="草稿" value="草稿" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="fetchArticleList">
          <el-icon><Search /></el-icon>
          搜索
        </el-button>
        <el-button @click="resetQuery">
          <el-icon><Refresh /></el-icon>
          重置
        </el-button>
      </el-form-item>
    </el-form>
    
    <!-- 操作按钮 -->
    <div class="flex-between mb-20">
      <el-button type="primary" @click="handleAddArticle">
        <el-icon><Plus /></el-icon>
        发布文章
      </el-button>
      <el-button type="success" @click="exportArticles('pdf')">
        导出为PDF
      </el-button>
      <el-button type="info" @click="exportArticles('word')">
        导出为Word
      </el-button>
    </div>
    
    <!-- 文章列表 -->
    <el-table :data="articleList" style="width: 100%" v-loading="loading">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="title" label="文章标题" show-overflow-tooltip />
      <el-table-column prop="category_name" label="分类" width="100" />
      <el-table-column prop="pub_date" label="发布时间" width="180" />
      <el-table-column prop="state" label="状态" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.state === '已发布' ? 'success' : 'info'">
            {{ scope.row.state }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200">
        <template #default="scope">
          <el-button 
            type="primary" 
            link
            @click="handleEditArticle(scope.row)"
          >
            编辑
          </el-button>
          <el-button 
            type="danger" 
            link
            @click="handleDeleteArticle(scope.row)"
          >
            删除
          </el-button>
          <el-button type="primary" size="small" @click="viewArticle(scope.row.id)">查看</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- 分页 -->
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="queryParams.pageNum"
        v-model:page-size="queryParams.pageSize"
        :page-sizes="[5, 10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import { getArticlesAPI, deleteArticleAPI, getCategoriesAPI } from '@/utils/api'
import jsPDF from 'jspdf'
import { saveAs } from 'file-saver'
import * as docx from 'docx'
import { useUserStore } from '@/stores'

// 组件状态
const router = useRouter()
const loading = ref(false)
const articleList = ref([])
const categoryOptions = ref([])
const total = ref(0)
const userStore = useUserStore()

// 查询参数
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  cate_id: '',
  state: ''
})

// 获取文章分类
const fetchCategories = async () => {
  try {
    const res = await getCategoriesAPI()
    categoryOptions.value = res.data
  } catch (error) {
    console.error('获取分类列表失败:', error)
  }
}

// 获取文章列表
const fetchArticleList = async () => {
  try {
    loading.value = true
    const res = await getArticlesAPI(queryParams)
    articleList.value = res.data.data
    total.value = res.data.total
  } catch (error) {
    console.error('获取文章列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 重置查询参数
const resetQuery = () => {
  queryParams.cate_id = ''
  queryParams.state = ''
  fetchArticleList()
}

// 分页相关方法
const handleSizeChange = (val) => {
  queryParams.pageSize = val
  fetchArticleList()
}

const handleCurrentChange = (val) => {
  queryParams.pageNum = val
  fetchArticleList()
}

// 处理添加文章
const handleAddArticle = () => {
  router.push('/article/publish')
}

// 处理编辑文章
const handleEditArticle = (row) => {
  console.log('编辑文章:', row)
  
  // 方式1: 使用query参数传递
  router.push({
    path: '/article/publish',
    query: { id: row.id, t: Date.now() }  // 添加时间戳避免路由复用问题
  })
  
  // 将文章数据临时保存到localStorage，作为备选方案
  try {
    localStorage.setItem('editArticleTemp', JSON.stringify(row))
  } catch (e) {
    console.error('保存临时数据失败', e)
  }
}

// 处理删除文章
const handleDeleteArticle = (row) => {
  ElMessageBox.confirm(
    `确定要删除文章 "${row.title}" 吗?`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await deleteArticleAPI(row.id)
      ElMessage.success('删除成功')
      // 当前页只有一条数据且不是第一页时，删除后自动跳转到上一页
      if (articleList.value.length === 1 && queryParams.pageNum > 1) {
        queryParams.pageNum--
      }
      fetchArticleList()
    } catch (error) {
      console.error('删除文章失败:', error)
    }
  }).catch(() => {})
}

// 导出文章
const exportArticles = async (format) => {
  try {
    const res = await getArticlesAPI(queryParams)
    const articles = res.data.data

    if (format === 'pdf') {
      // 使用jsPDF并引入中文字体
      // 需要提前引入合适的中文字体文件（如gbsn00lp-normal.js），此处假设已引入
      if (typeof window.GB !== 'undefined') {
        doc.addFileToVFS('gbsn00lp.ttf', window.GB.font);
        doc.addFont('gbsn00lp.ttf', 'gbsn00lp', 'normal');
        doc.setFont('gbsn00lp');
      }
      articles.forEach((article, index) => {
        doc.text(`${index + 1}. ${article.title}`, 10, 10 + index * 10)
      })
      doc.save('articles.pdf')
    } else if (format === 'word') {
      // 只调用一次addSection，children为所有文章内容
      const children = articles.map((article) => [
        new docx.Paragraph({ text: article.title, heading: docx.HeadingLevel.HEADING_1 }),
        new docx.Paragraph(article.content || '无内容')
      ]).flat()
      const doc = new docx.Document({
        sections: [
          { children }
        ]
      })
      const buffer = await docx.Packer.toBlob(doc)
      saveAs(buffer, 'articles.docx')
    }

    ElMessage.success(`文章已成功导出为${format.toUpperCase()}格式`)
  } catch (error) {
    console.error('导出文章失败:', error)
    ElMessage.error('导出文章失败，请稍后重试')
  }
}

// 监听用户信息变化，自动刷新文章列表
watch(() => userStore.userInfo, (val) => {
  if (val && val.id) {
    fetchArticleList()
  }
}, { immediate: true, deep: true })

// 确保在setup顶层调用生命周期钩子
onMounted(() => {
  fetchCategories()
  fetchArticleList()
})
</script>

<style lang="scss" scoped>
.page-container {
  padding: 20px;
  background-color: var(--page-bg, #fff);
  border-radius: 4px;
  color: var(--page-text, #303133);
}

[data-theme='dark'] .page-container {
  --page-bg: #23272e;
  --page-text: #dcdfe6;
}

.filter-form {
  background-color: var(--filter-bg, #f8f8f8);
  padding: 15px;
  border-radius: 4px;
}

[data-theme='dark'] .filter-form {
  --filter-bg: #2a2d33;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.article-manage-container {
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
</style>
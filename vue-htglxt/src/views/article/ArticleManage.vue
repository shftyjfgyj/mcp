<script setup>
import { Delete, Edit } from '@element-plus/icons-vue'
import Chennelselect from './components/Chennelselect.vue'
import { getArticleList ,artDelService} from '@/api/article';
import { formDate } from '@/utils/format';
import ArticleEdit from './components/ArticleEdit.vue';
import { ref } from 'vue'


//添加文章
const articleref = ref({})
const onAddArticle = () => {
  articleref.value.open({})
}

// 编辑文章
const onEditArticle = (row) => {
  articleref.value.open(row)

}
// 删除文章
const onDeleteArticle = async (row) => {
  await ElMessageBox.confirm('你确认删除该文章信息吗？', '温馨提示', {
    type: 'warning',
    confirmButtonText: '确认',
    cancelButtonText: '取消'
  })
  await artDelService(row.id)
  ElMessage({ type: 'success', message: '删除成功' })
  getsArticleList()
}


const params = ref({
  pagenum: 1,
  pagesize: 5,
  cate_id: '',
  state: ''
})

// 假数据
const articleList = ref([])
//总条数
const total = ref(0)

const loading = ref(false)
//发起请求
const getsArticleList=async()=>{

  loading.value=true
  const res=await getArticleList(params.value)
  console.log(res);
  articleList.value=res.data.data
  total.value=res.data.total
  loading.value=false
}
getsArticleList()

//分页逻辑
const onSizeChange = (size) => {
  // console.log(size)
  //只要是每条页数发生变化了，那么当前页数也要发生变化，数据可能不在原先那一页了
  //重新从第一页渲染即可，所以当前页数要重置为1
  params.value.pagenum = 1
  params.value.pagesize = size
  //基于最新的当前页和每页条数，渲染数据
  getsArticleList()
}
const onCurrentChange = (page) => {
  //更新当前页
  params.value.pagenum = page
  getsArticleList()
}

//搜索 逻辑
const onSearch=()=>{
  params.value.pagenum=1
  getsArticleList()
}

//重置 逻辑
const onReset=()=>{
  params.value.pagenum=1
  params.value.cate_id=''
  params.value.state=''
  getsArticleList()
}

const onsuccess=(type)=>{
  if(type==='add'){
     // 如果是添加，需要跳转渲染最后一页，编辑直接渲染当前页
     const lastPage = Math.ceil((total.value + 1) / params.value.pagesize)
    params.value.pagenum = lastPage
  }
  getsArticleList()
}

</script>

<template>
    <Pagecontainer title="文章管理">
        <template #extra>
          <el-button type="primary" @click="onAddArticle">发布文章</el-button>
        </template>
        <!--表单区域-->
        <el-form inline>
          <el-form-item label="文章分类：">
            <Chennelselect v-model="params.cate_id"></Chennelselect>
          </el-form-item>
          <el-form-item label="发布状态：">
            <el-select style="width: 150px;" v-model="params.state">
              <el-option label="已发布" value="已发布"></el-option>
              <el-option label="草稿" value="草稿"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="onSearch">搜索</el-button>
            <el-button @click="onReset">重置</el-button>
          </el-form-item>
        </el-form>
        <!--表格区域-->
        <el-table :data="articleList" style="width: 100%" v-loading="loading">
          <el-table-column label="文章标题" width="400">
            <template #default="{ row }">
              <el-link type="primary" :underline="false">{{ row.title }}</el-link>
            </template>
          </el-table-column>
          <el-table-column label="分类" prop="cate_name"></el-table-column>
          <el-table-column label="发表时间" prop="pub_date"> 
            <template #default="{ row }">
              {{ formDate(row.pub_date) }}
            </template>
          </el-table-column>
          <el-table-column label="状态" prop="state"></el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button
                :icon="Edit"
                circle
                plain
                type="primary"
                @click="onEditArticle(row)"
              ></el-button>
              <el-button
                :icon="Delete"
                circle
                plain
                type="danger"
                @click="onDeleteArticle(row)"
              ></el-button>
            </template>
          </el-table-column>
          <template #empty>
            <el-empty description="没有数据" />
          </template>
        </el-table>
        <!--分页区域-->
        <el-pagination
          v-model:current-page="params.pagenum"
          v-model:page-size="params.pagesize"
          :page-sizes="[2, 3, 4, 5, 10]"
          layout="jumper, total, sizes, prev, pager, next"
          background
          :total="total"
          @size-change="onSizeChange"
          @current-change="onCurrentChange"
          style="margin-top: 20px; justify-content: flex-end"
        /> 
        <!--抽屉区域-->
        <ArticleEdit ref="articleref" @success="onsuccess"></ArticleEdit>     
      </Pagecontainer>
</template>
<style scoped>

</style>
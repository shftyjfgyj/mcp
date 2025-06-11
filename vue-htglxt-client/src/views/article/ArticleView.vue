<template>
  <div class="article-view-container">
    <el-table :data="articleList.data || []" style="width: 100%">
      <el-table-column prop="title" label="标题" width="180" />
      <el-table-column prop="category" label="分类" width="120" />
      <el-table-column prop="pub_date" label="发布时间" width="180" />
      <el-table-column label="操作" width="120">
        <template #default="scope">
          <el-button type="primary" size="small" @click="viewArticle(scope.row.id)">查看</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { getArticlesAPI } from '@/utils/api';

const router = useRouter();
const articleList = ref({ data: [] });

const fetchArticles = async () => {
  try {
    const res = await getArticlesAPI();
    articleList.value = res.data;
  } catch (error) {
    console.error('获取文章列表失败:', error);
  }
};

const viewArticle = (id) => {
  router.push(`/article/manage/view/${id}`);
};

onMounted(() => {
  fetchArticles();
});
</script>

<style scoped>
.article-view-container {
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
</style>

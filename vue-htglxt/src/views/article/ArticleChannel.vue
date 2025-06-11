<script setup>
  import { getarticle } from '@/api/article';
  import { onMounted ,ref} from 'vue';
  import { Edit, Delete } from '@element-plus/icons-vue';
  import ChennelEdit from './components/ChennelEdit.vue';
  import { artDeleteChannel } from '@/api/article';
import { ElMessage, ElMessageBox } from 'element-plus';

  const channelList = ref([]);
  const getArticle = async() => {
    loading.value = true;
    const res = await getarticle();
    channelList.value = res.data.data;
    console.log(channelList);
    loading.value = false;
    
  }

  onMounted(()=>{
    getArticle()
  })

  // 添加
  const onAddChannel=()=>{
    dialog.value.open({})
  }

  // 编辑
 const onEditChannel=(row)=>{
    dialog.value.open(row)
    console.log(row);
  }

  // 删除
  const onDelChannel=async(row)=>{
  await  ElMessageBox.confirm('你确认删除该分类信息吗','温馨提示',{
      type:'warning',
      confirmButtonText:'确认',
      cancelButtonText:'取消',
    })
    await artDeleteChannel(row.id)
    ElMessage({
      typeof:'success',
      message:'删除成功',
    })
    getArticle()
  }

  const loading=ref(false);

  const dialog=ref(false);

  const onfresh=()=>{
    getArticle()
  }
</script>

<template>
    <Pagecontainer title="文章频道">
      <template #extra>
        <el-button type="primary" @click="onAddChannel">添加分类</el-button>
      </template>
      <el-table :data="channelList" v-loading="loading" style="width: 100%">
        <el-table-column label="序号" width="100" type="index"> </el-table-column>
        <el-table-column label="分类名称" prop="cate_name"></el-table-column>
        <el-table-column label="分类别名" prop="cate_alias"></el-table-column>
        <el-table-column label="操作" width="150">
        <!-- row 就是 channelList 的一项，类似于item； $index 下标 -->
          <template #default="{ row }">
            <el-button
              :icon="Edit"
              circle
              plain
              type="primary"
              @click="onEditChannel(row)"
            ></el-button>
            <el-button
              :icon="Delete"
              circle
              plain
              type="danger"
              @click="onDelChannel(row)"
            ></el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="没有数据" />
        </template>
      </el-table>
      <!-- 添加分类弹框 -->
      <ChennelEdit ref="dialog" @refresh="onfresh"></ChennelEdit>
    </Pagecontainer>
</template>
<style scoped>

</style>
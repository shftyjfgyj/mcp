<script setup>
import { ref } from 'vue';
import axios from 'axios';
import { Plus } from '@element-plus/icons-vue'
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'
import ChannelSelect from './Chennelselect.vue';
import { artPublish,artGetDetailService ,artEditService} from '@/api/article';
import { ElMessage } from 'element-plus';
import { baseURL } from '@/utils/request';
const visibleDrawer = ref(false);

const formresult = {
    title: '',//标题
    cate_id:'',//文章分类id
    content:'',//文章内容
    cover_img:'',//封面图片
    state:''//发布状态
};
    //准备数据
    const formModel = ref({...formresult});
    const Editor=ref();

    const open=async(row)=>{
        visibleDrawer.value = true;
        //console.log(row);
        //因为row里面没有文章封面和内容，所以需要单独获取
        if(row.id){
            const res = await artGetDetailService(row.id)
            formModel.value = res.data.data    
            imgUrl.value=baseURL+formModel.value.cover_img;          
            // 提交给后台，需要的是 file 格式的，将网络图片，转成 file 格式
            // 网络图片转成 file 对象, 需要转换一下
            formModel.value.cover_img = await imageUrlToFile(imgUrl.value, formModel.value.cover_img) 

        }else{
            formModel.value={...formresult};//清空数据
            imgUrl.value = '';//清空图片
            Editor.value.setHtml('');//清空内容
        }
    }

    //文件上传
    const imgUrl = ref('');
    const onUploadFile=(file)=>{
        //console.log(file);
        imgUrl.value = URL.createObjectURL(file.raw);//图片本地预览
        formModel.value.cover_img = file.raw;//将文件对象赋值给表单数据
    }

    //添加文章
    const emit=defineEmits(['success'])
    const onsubmit=async(state)=>{
        formModel.value.state = state;//将状态赋值给表单数据
        // 转换 formData 数据
        const fd = new FormData()
        for (let key in formModel.value) {
            fd.append(key, formModel.value[key])
        }
        
        if(formModel.value.id){
            await artEditService(fd)
            ElMessage.success('编辑成功')
            visibleDrawer.value = false
            emit('success', 'edit')
        }else{
            await artPublish(fd);
            visibleDrawer.value = false;
            ElMessage.success('添加成功')
            emit('success','add')//提交给父组件进行渲染
        }
    }

    // 将网络图片地址转换为File对象
async function imageUrlToFile(url, fileName) {
  try {
    // 第一步：使用axios获取网络图片数据
    const response = await axios.get(url, { responseType: 'arraybuffer' });
    const imageData = response.data;

    // 第二步：将图片数据转换为Blob对象
    const blob = new Blob([imageData], { type: response.headers['content-type'] });

    // 第三步：创建一个新的File对象
    const file = new File([blob], [fileName], { type: blob.type });

    return file;
  } catch (error) {
    console.error('将图片转换为File对象时发生错误:', error);
    throw error;
  }
}


    defineExpose({ 
        open 
    })

</script>



    <!--抽屉区域-->
    <template>
        <el-drawer
          v-model="visibleDrawer"
          :title="formModel.id ? '编辑文章' : '添加文章'"
          direction="rtl"
          size="50%"
        >
          <!-- 发表文章表单 -->
          <el-form :model="formModel" ref="formRef" label-width="100px">
            <el-form-item label="文章标题" prop="title">
              <el-input v-model="formModel.title" placeholder="请输入标题"></el-input>
            </el-form-item>
            <el-form-item label="文章分类" prop="cate_id">
              <ChannelSelect v-model="formModel.cate_id" style="width:100%"></ChannelSelect>
            </el-form-item>
            <el-form-item label="文章封面" prop="cover_img">
                <el-upload
                class="avatar-uploader"
                :auto-upload="false"
                :show-file-list="false" :on-change="onUploadFile">
                <img v-if="imgUrl" :src="imgUrl" class="avatar" />
                <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
              </el-upload>
            </el-form-item>
            <el-form-item label="文章内容" prop="content">              <div class="editor">
                <quill-editor 
                  theme="snow"
                  ref="Editor"
                  v-model:content="formModel.content"
                  contentType="html">
                </quill-editor>
              </div>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="onsubmit('已发布')">发布</el-button>
              <el-button type="info" @click="onsubmit('草稿')">草稿</el-button>
            </el-form-item>
          </el-form>
        </el-drawer>
      </template>

<style lang="scss" scoped>
.avatar-uploader {
    :deep() {
      .avatar {
        width: 178px;
        height: 178px;
        display: block;
      }
      .el-upload {
        border: 1px dashed var(--el-border-color);
        border-radius: 6px;
        cursor: pointer;
        position: relative;
        overflow: hidden;
        transition: var(--el-transition-duration-fast);
      }
      .el-upload:hover {
        border-color: var(--el-color-primary);
      }
      .el-icon.avatar-uploader-icon {
        font-size: 28px;
        color: #8c939d;
        width: 178px;
        height: 178px;
        text-align: center;
      }
    }
  }
  .editor {
    width: 100%;
    :deep(.ql-editor) {
      min-height: 200px;
    }
  }
</style>

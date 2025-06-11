<template>
  <el-card>
    <el-form :model="form" label-width="120px">
      <el-form-item label="系统名称">
        <el-input v-model="form.systemName" />
      </el-form-item>
      <el-form-item label="系统logo">
        <el-upload
          action="#"
          :on-change="handleLogoChange"
          :auto-upload="false"
        >
          <el-button type="primary">点击上传</el-button>
        </el-upload>
      </el-form-item>
      <el-form-item label="系统描述">
        <el-input v-model="form.description" type="textarea" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onSubmit">保存设置</el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script setup>
import { ref } from 'vue'

const form = ref({
  systemName: '',
  description: ''
})

const handleLogoChange = (file) => {
  console.log('上传文件:', file)
}

const onSubmit = () => {
  console.log('保存系统设置:', form.value)
  // TODO: 添加保存系统设置的API调用
}
</script>

<style scoped>
.el-card {
  margin: 20px;
}
</style>
<template>
  <el-card>
    <el-table :data="roles" style="width: 100%" v-loading="loading">
      <!-- 原有表格结构 -->
    </el-table>

    <!-- 权限编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="'编辑权限 - ' + currentRole?.name" width="40%">
      <el-tree
        :data="permissionsTree"
        show-checkbox
        node-key="id"
        :props="{
          label: 'name',
          children: 'children'
        }"
        :default-checked-keys="currentRole?.permissions"
      />
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitPermissions">确定</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue'
//import {  updateRolePermissionsService } from '@/api/user'
import { ElMessage } from 'element-plus'

const roles = ref([])
const loading = ref(false)
const dialogVisible = ref(false)
const currentRole = ref(null)
const permissionsTree = ref([])

// 获取角色列表
/*const fetchRoles = async () => {
  try {
    loading.value = true
const res = await getRolesService()
    roles.value = res.data
  } catch (err) {
    ElMessage.error('获取角色列表失败')
  } finally {
    loading.value = false
  }
}*/

// 打开编辑对话框
const editRole = (role) => {
  currentRole.value = role
  dialogVisible.value = true
}

// 提交权限修改
const submitPermissions = async () => {
  try {
    await updateRolePermissionsService(currentRole.value.id, currentRole.value.permissions)
    ElMessage.success('权限更新成功')
    dialogVisible.value = false
    //fetchRoles()
  } catch (err) {
    ElMessage.error('权限更新失败')
  }
}

onMounted(() => {
  //fetchRoles()
})
</script>

<style scoped>
.el-card {
  margin: 20px;
}
</style>
<template>
  <el-card>
    <el-row :gutter="20">
      <el-col :span="6">
        <el-statistic title="总用户数" :value="userCount" />
      </el-col>
      <el-col :span="6">
        <el-statistic title="今日活跃用户" :value="activeUsers" />
      </el-col>
      <el-col :span="6">
        <el-statistic title="总访问量" :value="totalVisits" />
      </el-col>
      <el-col :span="6">
        <el-statistic title="系统运行时间" :value="uptime" />
      </el-col>
    </el-row>
  </el-card>
</template>

<script setup>
import { ref } from 'vue'

const userCount = ref(0)
const activeUsers = ref(0)
const totalVisits = ref(0)
const uptime = ref('0天0小时0分钟')

// TODO: 添加获取统计数据的API调用
</script>

<style scoped>
.el-card {
  margin: 20px;
}
</style>
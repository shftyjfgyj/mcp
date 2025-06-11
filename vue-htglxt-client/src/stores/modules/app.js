import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', () => {
  // 侧边栏折叠状态
  const isCollapse = ref(false)
  
  // 切换侧边栏折叠状态
  const toggleCollapse = () => {
    isCollapse.value = !isCollapse.value
  }
  
  // 设置侧边栏折叠状态
  const setCollapse = (status) => {
    isCollapse.value = status
  }
  
  return {
    isCollapse,
    toggleCollapse,
    setCollapse
  }
}, {
  persist: {
    key: 'app-store',
    paths: ['isCollapse']
  }
})
import { ref } from 'vue'
import { defineStore } from 'pinia'
import { getUserInfoAPI } from '@/utils/api'

export const useUserStore = defineStore('user', () => {
  // 状态
  const token = ref('')
  const userInfo = ref({})
  const avatarHistory = ref([])
  const avatarTemplates = ref([])
  
  // 设置token
  const setToken = (newToken) => {
    token.value = newToken
  }
  
  // 清除token
  const clearToken = () => {
    token.value = ''
  }
  
  // 设置用户信息
  const setUserInfo = (info) => {
    userInfo.value = info
  }
  
  // 获取用户信息
  const getUserInfo = async () => {
    try {
      const res = await getUserInfoAPI()
      if (res.code === 0 && res.data) {
        setUserInfo(res.data)
        return res.data
      }
      return null
    } catch (error) {
      console.error('获取用户信息失败:', error)
      return null
    }
  }
  
  // 清除用户信息
  const clearUserInfo = () => {
    setUserInfo({})
  }
  
  // 退出登录
  const logout = () => {
    clearToken()
    clearUserInfo()
  }
  
  // 获取头像历史记录
  const getAvatarHistory = async () => {
    try {
      const res = await getAvatarHistoryAPI()
      if (res.code === 0) {
        avatarHistory.value = res.data
      }
      return res
    } catch (error) {
      console.error('获取头像历史记录失败:', error)
      throw error
    }
  }

  // 获取头像模板
  const getAvatarTemplates = async () => {
    try {
      const res = await getAvatarTemplatesAPI()
      if (res.code === 0) {
        avatarTemplates.value = res.data
      }
      return res
    } catch (error) {
      console.error('获取头像模板失败:', error)
      throw error
    }
  }

  // 恢复历史头像
  const restoreAvatar = async (avatarUrl) => {
    try {
      const res = await restoreAvatarAPI(avatarUrl)
      if (res.code === 0) {
        // 更新用户信息中的头像
        userInfo.value.avatar = avatarUrl
      }
      return res
    } catch (error) {
      console.error('恢复头像失败:', error)
      throw error
    }
  }
  
  return {
    token,
    userInfo,
    avatarHistory,
    avatarTemplates,
    setToken,
    clearToken,
    getUserInfo,
    setUserInfo,
    clearUserInfo,
    logout,
    getAvatarHistory,
    getAvatarTemplates,
    restoreAvatar
  }
}, {
  persist: {
    key: 'user-store',
    paths: ['token']
  }
})
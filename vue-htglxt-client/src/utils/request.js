import axios from 'axios'
import { useUserStore } from '@/stores'
import { ElMessage } from 'element-plus'
import router from '@/router'

// 创建axios实例
const request = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 10000
})

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // 从store获取token
    const userStore = useUserStore()
    const token = userStore.token
    
    // 如果有token则添加到请求头
    if (token) {
      config.headers.Authorization = token
    }
    
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    // 2xx范围内的状态码触发该函数
    const res = response.data
    
    // 业务错误处理
    if (res.code !== 0) {
      ElMessage.error(res.message || '请求错误')
      return Promise.reject(new Error(res.message || '请求错误'))
    }
    
    return res
  },
  (error) => {
    // 超出2xx范围的状态码触发该函数
    const status = error.response?.status
    const userStore = useUserStore()
    
    // 401: 未授权
    if (status === 401) {
      userStore.logout()
      router.push('/login')
      ElMessage.error('登录过期，请重新登录')
    } else {
      ElMessage.error(error.response?.data?.message || '请求失败')
    }
    
    return Promise.reject(error)
  }
)

export default request 
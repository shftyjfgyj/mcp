import axios from 'axios'
import { useUserStore } from '@/stores'
import { ElMessage } from 'element-plus'
import router from '@/router'

const baseURL = 'http://big-event-vue-api-t.itheima.net'

const instance = axios.create({
  // TODO 1. 基础地址，超时时间
  baseURL,
  timeout: 3000
})

instance.interceptors.request.use(
  (config) => {
    // TODO 2. 携带token
    const UserStore=useUserStore()
    if(UserStore.token){
        config.headers.Authorization = UserStore.token
    }
    return config
  },
  (err) => Promise.reject(err)
)

instance.interceptors.response.use(
  (res) => {
    // TODO 1. 处理响应成功
    if (res.data.code === 0) {
      return res
    }

    // TODO 2. 处理业务失败 
    ElMessage({
        showClose: true,
        message: res.data.message || '服务异常',
        type: 'error',
    })
    return Promise.reject(res.data)

  },
  (err) => {
    // TODO 5. 处理401错误
     // 错误的特殊情况 =》 401 权限不足 或 token过期 =》 拦截到登陆
     if (err.response?.state === 401 || err.response?.state === 403) {
        router.push('/login')
      }


    // 错误的默认情况 =》 只要给提示
      ElMessage({
        showClose: true,
        message: err.response.data.message || '服务异常',
        type: 'error',
      })
    return Promise.reject(err)
  }
)

export default instance
export { baseURL }
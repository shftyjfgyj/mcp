import { ref } from 'vue'
import { defineStore } from 'pinia'
import { getUserInfoService } from '@/api/user' 

export const useUserStore = defineStore('big-user', () => {
    const token = ref('')
    const setToken = (newToken) => {
      token.value = newToken
    }
  
    const removeToken = () => {
      token.value = ''
    }

    //用户信息
    const user = ref({})
    const setUserInfo=async()=>{
      const res= await getUserInfoService()
      console.log(res);
      user.value=res.data.data
    }

    //去除用户信息
    const removeUser=()=>{
      user.value={}
    }
  
    return {
      token,
      setToken,
      removeToken,
      user,
      setUserInfo,
      removeUser
    }
  },{
    persist:{
        paths:['token']
    }
  })
 
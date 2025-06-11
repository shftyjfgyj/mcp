<script setup>
import { User, Lock } from '@element-plus/icons-vue'
import { ref, watch } from 'vue'
import { userService,loginService } from '@/api/user';
import {useUserStore} from '@/stores'
import {useRouter} from 'vue-router'


const isRegister = ref(false)

//设置校验
//注册校验
const formModel=ref({
    username:'',
    password:'',
    repassword:''
})

//rules规则
const rules={
    username:[
        {required:true,message:'请输入用户名',trigger:'blur'},
        {min:3,max:10,message:'长度在 3 到 10 个字符',trigger:'blur'}
    ],
    password:[
        {required:true,message:'请输入密码',trigger:'blur'},
        {pattern:/^\S{6,15}$/,message:'长度必须是6-15位的非空字符',trigger:'blur'}
    ],
    repassword:[
        {required:true,message:'请再次输入密码',trigger:'blur'},
        { pattern:/^\S{6,15}$/,message:'长度必须是6-15位的非空字符',trigger:'blur'},
        {
            validator:(rule,value,callback)=>{
                //判断value和formModel.password的值是否相等
                if(value !== formModel.value.password){
                    callback(new Error('两次密码不一致'))
                }else{
                    //校验成功也要写callback
                    callback()
                }
            },
            trigger:'blur'
        }
    ]
}

//注册方法
const form=ref()
const register=async()=>{
   await form.value.validate()
    //校验成功后，调用注册方法
    await userService(formModel.value)
    ElMessage.success('注册成功')
    isRegister.value=false
}


const useStore=useUserStore()
const router=useRouter()
//登录方法
const login=async()=>{
  await form.value.validate()
  //校验成功后，调用登录方法
 const res= await loginService(formModel.value)
 console.log(res)
  //登录成功后，把用户信息保存到store中
  useStore.setToken(res.data.token)
  ElMessage.success('登录成功')
  router.push('/')
}


//切换的时候，把formModel.value重置
watch(isRegister,()=>{
  formModel.value={
    username:'',
    password:'',
    repassword:''
  }
})
</script>

<template>
  <el-row class="login-page">
    <el-col :span="12" class="bg"></el-col>
    <el-col :span="6" :offset="3" class="form">
        
        <!----- 注册表单 -->
        <el-form ref="form" size="large" autocomplete="off" v-if="isRegister" :model="formModel" :rules="rules">
        <el-form-item>
          <h1>注册</h1>
        </el-form-item>
        <el-form-item prop="username">
          <el-input :prefix-icon="User" placeholder="请输入用户名" v-model="formModel.username"></el-input>
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            :prefix-icon="Lock"
            type="password"
            placeholder="请输入密码"
            v-model="formModel.password"
          ></el-input>
        </el-form-item>
        <el-form-item prop="repassword">
          <el-input
            :prefix-icon="Lock"
            type="password"
            placeholder="请输入再次密码"
            v-model="formModel.repassword"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-button class="button" type="primary" auto-insert-space @click="register">
            注册
          </el-button>
        </el-form-item>
        <el-form-item class="flex">
          <el-link type="info" :underline="false" @click="isRegister = false">
            ← 返回
          </el-link>
        </el-form-item>
      </el-form>
      
      <!-- 登录表单 -->
      <el-form ref="form" size="large" autocomplete="off" v-else :model="formModel" :rules="rules">
        <el-form-item>
          <h1>登录</h1>
        </el-form-item>
        <el-form-item prop="username">
          <el-input :prefix-icon="User" placeholder="请输入用户名" v-model="formModel.username"></el-input>
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            name="password"
            :prefix-icon="Lock"
            type="password"
            placeholder="请输入密码"
            v-model="formModel.password"
          ></el-input>
        </el-form-item>
        <el-form-item class="flex">
          <div class="flex">
            <el-checkbox>记住我</el-checkbox>
            <el-link type="primary" :underline="false">忘记密码？</el-link>
          </div>
        </el-form-item>
        <el-form-item>
          <el-button class="button" type="primary" auto-insert-space @click="login">登录</el-button>
        </el-form-item>
        <el-form-item class="flex">
          <el-link type="info" :underline="false" @click="isRegister = true">
            注册 →
          </el-link>
        </el-form-item>
      </el-form>
    </el-col>
  </el-row>
</template>

<style lang="scss" scoped>
.login-page {
  height: 100vh;
  background-color: #fff;
  .bg {
    background: url('@/assets/logo2.png') no-repeat 60% center / 240px auto,
      url('@/assets/login_bg.jpg') no-repeat center / cover;
    border-radius: 0 20px 20px 0;
  }
  .form {
    display: flex;
    flex-direction: column;
    justify-content: center;
    user-select: none;
    .title {
      margin: 0 auto;
    }
    .button {
      width: 100%;
    }
    .flex {
      width: 100%;
      display: flex;
      justify-content: space-between;
    }
  }
}
</style>

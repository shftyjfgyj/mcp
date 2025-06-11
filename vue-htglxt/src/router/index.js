import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    //登录页面
    {path:'/login',component:()=>import('@/views/login/LoginPage.vue')},

    // 架子
    {
      path: '/',
      component: () => import('@/views/layout/LayoutContainer.vue'),
      redirect: '/article/manage',
      children: [
        {
          path: '/article/manage',
          component: () => import('@/views/article/ArticleManage.vue')
        },
        {
          path: '/article/channel',
          component: () => import('@/views/article/ArticleChannel.vue')
        },
        {
          path: '/user/avatar',
          component: () => import('@/views/user/UserAvatar.vue')
        },
        {
          path: '/user/profile',
          component: () => import('@/views/user/UserProfile.vue')
        },
        {
          path: '/user/password',
          component: () => import('@/views/user/UserPassword.vue')
        },
        {
          path: '/permission',
          component: () => import('@/components/PermissionManager.vue')
        },
        {
          path: '/statistics',
          component: () => import('@/components/StatisticsPanel.vue')
        },
        {
          path: '/system',
          component: () => import('@/components/SystemSettings.vue')
        }
      ]
    }
  ]
})

//进行路由守卫 如果未登录没有token并且跳转页不是登录页就拦截
router.beforeEach((to)=>{
  const useStore=useUserStore()
  if(!useStore.token && to.path!=='/login'){
    router.push('/login')
  }
    
  })


export default router

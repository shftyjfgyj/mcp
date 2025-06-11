import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores'

// 定义路由配置
const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/LoginPage.vue'),
    meta: { requiresAuth: false, title: '登录' }
  },
  {
    path: '/',
    component: () => import('@/views/layout/LayoutContainer.vue'),
    redirect: '/article/manage',
    meta: { requiresAuth: true },
    children: [
      {
        path: '/article/manage',
        name: 'ArticleManage',
        component: () => import('@/views/article/ArticleManage.vue'),
        meta: { requiresAuth: true, title: '文章管理' }
      },
      {
        path: '/article/channel',
        name: 'ArticleChannel',
        component: () => import('@/views/article/ArticleChannel.vue'),
        meta: { requiresAuth: true, title: '文章分类' }
      },
      {
        path: '/article/publish',
        name: 'ArticlePublish',
        component: () => import('@/views/article/ArticlePublish.vue'),
        meta: { requiresAuth: true, title: '发布文章' }
      },
      {
        path: '/user/profile',
        name: 'UserProfile',
        component: () => import('@/views/user/UserProfile.vue'),
        meta: { requiresAuth: true, title: '基本资料' }
      },
      {
        path: '/user/avatar',
        name: 'UserAvatar',
        component: () => import('@/views/user/UserAvatar.vue'),
        meta: { requiresAuth: true, title: '更换头像' }
      },
      {
        path: '/user/password',
        name: 'UserPassword',
        component: () => import('@/views/user/UserPassword.vue'),
        meta: { requiresAuth: true, title: '重置密码' }
      },
      {
        path: '/article/manage/view',
        name: 'ArticleView',
        component: () => import('@/views/article/ArticleView.vue'),
        meta: { requiresAuth: true, title: '文章展示' }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue'),
    meta: { requiresAuth: false, title: '404 Not Found' }
  }
]

// 创建路由实例
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// 全局前置守卫
router.beforeEach((to, from, next) => {
  // 更新页面标题
  document.title = to.meta.title ? `${to.meta.title} - 后台管理系统` : '后台管理系统'
  
  // 用户登录状态
  const userStore = useUserStore()
  const isLoggedIn = !!userStore.token
  
  // 判断该路由是否需要登录权限
  if (to.meta.requiresAuth && !isLoggedIn) {
    // 未登录，跳转到登录页
    next({ path: '/login', replace: true })
  } else if (to.path === '/login' && isLoggedIn) {
    // 已登录，不能再访问登录页
    next({ path: '/', replace: true })
  } else {
    next()
  }
})

export default router
import request from './request'

// 用户相关接口
// 注册
export const registerAPI = (data) => {
  return request.post('/api/reg', data)
}

// 登录
export const loginAPI = (data) => {
  return request.post('/api/login', data)
}

// 获取用户信息
export const getUserInfoAPI = () => {
  return request.get('/my/userinfo')
}

// 更新用户信息
export const updateUserInfoAPI = (data) => {
  return request.put('/my/userinfo', data)
}

// 更新用户头像
export const updateAvatarAPI = (data) => {
  return request.patch('/my/update/avatar', data)
}

// 更新用户密码
export const updatePasswordAPI = (data) => {
  return request.patch('/my/updatepwd', data)
}

// 文章分类相关接口
// 获取文章分类列表
export const getCategoriesAPI = () => {
  return request.get('/my/cate/list')
}

// 添加文章分类
export const addCategoryAPI = (data) => {
  return request.post('/my/cate/add', data)
}

// 更新文章分类
export const updateCategoryAPI = (data) => {
  return request.put('/my/cate/info', data)
}

// 删除文章分类
export const deleteCategoryAPI = (id) => {
  return request.delete(`/my/cate/del?id=${id}`)
}

// 文章相关接口
// 获取文章列表
export const getArticlesAPI = (params) => {
  return request.get('/my/article/list', { params })
}

// 获取文章详情
export const getArticleDetailAPI = (id) => {
  return request.get(`/my/article/info/${id}`)
}

// 添加文章
export const addArticleAPI = (data) => {
  return request.post('/my/article/add', data, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 更新文章
export const updateArticleAPI = (data) => {
  // data 必须为 FormData，需包含 id 字段
  const id = data.get ? data.get('id') : data.id
  return request.put(`/my/article/${id}`, data, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 删除文章
export const deleteArticleAPI = (id) => {
  return request.delete(`/my/article/info?id=${id}`)
}

// 获取文章历史版本
export const getArticleHistoryAPI = (id) => {
  return request.get(`/my/article/history/${id}`)
}

// 获取头像历史记录
export const getAvatarHistoryAPI = () => {
  return request({
    url: '/my/avatar/history',
    method: 'GET'
  })
}

// 恢复历史头像
export const restoreAvatarAPI = (avatarUrl) => {
  return request({
    url: '/my/avatar/restore',
    method: 'POST',
    data: { avatarUrl }
  })
}

// 获取头像模板列表
export const getAvatarTemplatesAPI = () => {
  return request({
    url: '/my/avatar/templates',
    method: 'GET'
  })
}
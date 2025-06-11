import express from 'express'
import auth from '../middleware/auth.js'
import { register, login, getUserInfo, updateUserInfo, updateAvatar, updatePassword, getAvatarHistory, restoreAvatar, getAvatarTemplates } from '../controllers/userController.js'

const router = express.Router()

// 用户注册
router.post('/api/register', register)

// 用户登录
router.post('/api/login', login)

// 获取用户信息
router.get('/my/userinfo', auth, getUserInfo)

// 更新用户信息
router.put('/my/userinfo', auth, updateUserInfo)

// 更新用户头像
router.post('/my/update/avatar', auth, updateAvatar)

// 更新密码
router.post('/my/updatepwd', auth, updatePassword)

// 获取头像历史记录
router.get('/my/avatar/history', auth, getAvatarHistory)

// 恢复历史头像
router.post('/my/avatar/restore', auth, restoreAvatar)

// 获取头像模板列表
router.get('/my/avatar/templates', auth, getAvatarTemplates)

export default router
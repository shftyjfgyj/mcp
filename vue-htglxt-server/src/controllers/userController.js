import UserModel from '../models/user.js'
import { generateToken } from '../utils/jwt.js'
import path from 'path'
import fs from 'fs'
import db from '../db/index.js'

// 用户注册
const register = async (req, res) => {
  try {
    const { username, password, repassword } = req.body

    // 验证数据
    if (!username || !password) {
      return res.status(400).json({
        code: 1,
        message: '用户名和密码不能为空'
      })
    }

    if (password !== repassword) {
      return res.status(400).json({
        code: 1,
        message: '两次输入的密码不一致'
      })
    }

    // 检查用户名是否已存在
    const existingUser = await UserModel.findByUsername(username)
    if (existingUser) {
      return res.status(400).json({
        code: 1,
        message: '用户名已存在'
      })
    }

    // 创建用户
    await UserModel.create({ username, password })

    res.json({
      code: 0,
      message: '注册成功'
    })
  } catch (error) {
    console.error('注册错误:', error)
    res.status(500).json({
      code: 1,
      message: '服务器错误'
    })
  }
}

// 用户登录
const login = async (req, res) => {
  try {
    const { username, password } = req.body

    // 验证数据
    if (!username || !password) {
      return res.status(400).json({
        code: 1,
        message: '用户名和密码不能为空'
      })
    }

    // 查找用户
    const user = await UserModel.findByUsername(username)
    if (!user) {
      return res.status(400).json({
        code: 1,
        message: '用户名或密码错误'
      })
    }

    // 验证密码
    const isPasswordValid = await UserModel.verifyPassword(password, user.password)
    if (!isPasswordValid) {
      return res.status(400).json({
        code: 1,
        message: '用户名或密码错误'
      })
    }

    // 生成token
    const token = generateToken({ id: user.id, username: user.username })

    res.json({
      code: 0,
      message: '登录成功',
      token
    })
  } catch (error) {
    console.error('登录错误:', error)
    res.status(500).json({
      code: 1,
      message: '服务器错误'
    })
  }
}

// 获取用户信息
const getUserInfo = async (req, res) => {
  try {
    const userId = req.user.id

    // 查找用户
    const user = await UserModel.findById(userId)
    if (!user) {
      return res.status(404).json({
        code: 1,
        message: '用户不存在'
      })
    }

    // 返回用户信息（不包含密码）
    const { password, ...userInfo } = user

    res.json({
      code: 0,
      message: '获取用户信息成功',
      data: userInfo
    })
  } catch (error) {
    console.error('获取用户信息错误:', error)
    res.status(500).json({
      code: 1,
      message: '服务器错误'
    })
  }
}

// 更新用户信息
const updateUserInfo = async (req, res) => {
  try {
    const userId = req.user.id
    const { id, username, nickname, email, avatar } = req.body

    // 验证ID
    if (parseInt(id) !== userId) {
      return res.status(403).json({
        code: 1,
        message: '无权操作'
      })
    }

    // 检查用户名是否被其他用户占用
    if (username) {
      const existUser = await UserModel.findByUsername(username)
      if (existUser && existUser.id !== userId) {
        return res.status(400).json({
          code: 1,
          message: '用户名已存在'
        })
      }
    }

    // 更新用户信息（支持 username、nickname、email、avatar）
    const updated = await UserModel.updateInfo(userId, { username, nickname, email, avatar })
    if (!updated) {
      return res.status(400).json({
        code: 1,
        message: '更新用户信息失败'
      })
    }

    res.json({
      code: 0,
      message: '更新用户信息成功'
    })
  } catch (error) {
    console.error('更新用户信息错误:', error)
    res.status(500).json({
      code: 1,
      message: '服务器错误'
    })
  }
}

// 更新用户头像
const updateAvatar = async (req, res) => {
  try {
    // 验证是否有头像数据
    if (!req.body.avatar) {
      return res.status(400).json({
        code: 1,
        message: '头像数据不能为空'
      })
    }

    const userId = req.user.id
    const avatarData = req.body.avatar

    // 如果是base64图片，保存到文件系统
    let avatarUrl = avatarData
    if (avatarData.startsWith('data:image')) {
      // 生成文件名
      const fileName = `avatar-${Date.now()}-${Math.round(Math.random() * 1E9)}.png`
      const filePath = path.join(__dirname, '../../uploads', fileName)

      // 保存文件
      const base64Data = avatarData.replace(/^data:image\/\w+;base64,/, '')
      await fs.promises.writeFile(filePath, base64Data, 'base64')
      avatarUrl = `/uploads/${fileName}`

      // 删除旧头像文件（如果存在）
      const [user] = await db.query('SELECT user_pic FROM ev_users WHERE id = ?', [userId])
      if (user[0].user_pic) {
        const oldPath = path.join(__dirname, '../..', user[0].user_pic)
        try {
          await fs.promises.unlink(oldPath)
        } catch (err) {
          console.warn('删除旧头像文件失败:', err)
        }
      }
    }

    // 更新数据库
    const sql = 'UPDATE ev_users SET user_pic = ? WHERE id = ?'
    const [result] = await db.query(sql, [avatarUrl, userId])

    if (result.affectedRows !== 1) {
      return res.status(400).json({
        code: 1,
        message: '更新头像失败'
      })
    }

    // 保存到历史记录
    await this.saveAvatarHistory(userId, avatarUrl)

    res.json({
      code: 0,
      message: '更新头像成功',
      avatar: avatarUrl
    })
  } catch (error) {
    console.error('更新头像失败:', error)
    res.status(500).json({
      code: 1,
      message: '更新头像失败'
    })
  }
}

// 更新用户密码
const updatePassword = async (req, res) => {
  try {
    const userId = req.user.id
    const { old_pwd, new_pwd, re_pwd } = req.body

    // 验证数据
    if (!old_pwd || !new_pwd || !re_pwd) {
      return res.status(400).json({
        code: 1,
        message: '请填写完整的密码信息'
      })
    }

    if (new_pwd !== re_pwd) {
      return res.status(400).json({
        code: 1,
        message: '两次输入的新密码不一致'
      })
    }

    // 查找用户
    const user = await UserModel.findById(userId)
    if (!user) {
      return res.status(404).json({
        code: 1,
        message: '用户不存在'
      })
    }

    // 验证旧密码
    const isPasswordValid = await UserModel.verifyPassword(old_pwd, user.password)
    if (!isPasswordValid) {
      return res.status(400).json({
        code: 1,
        message: '原密码错误'
      })
    }

    // 更新密码
    const updated = await UserModel.updatePassword(userId, new_pwd)
    if (!updated) {
      return res.status(400).json({
        code: 1,
        message: '更新密码失败'
      })
    }

    res.json({
      code: 0,
      message: '更新密码成功'
    })
  } catch (error) {
    console.error('更新密码错误:', error)
    res.status(500).json({
      code: 1,
      message: '服务器错误'
    })
  }
}

// 获取用户头像历史记录
const getAvatarHistory = async (req, res) => {
  try {
    const userId = req.user.id
    const sql = 'SELECT * FROM avatar_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 10'
    const [history] = await db.query(sql, [userId])
    
    res.json({
      code: 0,
      message: '获取头像历史记录成功',
      data: history
    })
  } catch (error) {
    console.error('获取头像历史记录失败:', error)
    res.status(500).json({
      code: 1,
      message: '获取头像历史记录失败'
    })
  }
}

// 恢复历史头像
const restoreAvatar = async (req, res) => {
  try {
    const { avatarUrl } = req.body
    const userId = req.user.id

    if (!avatarUrl) {
      return res.status(400).json({
        code: 1,
        message: '头像URL不能为空'
      })
    }

    // 更新用户头像
    const sql = 'UPDATE ev_users SET user_pic = ? WHERE id = ?'
    const [result] = await db.query(sql, [avatarUrl, userId])

    if (result.affectedRows !== 1) {
      return res.status(400).json({
        code: 1,
        message: '恢复头像失败'
      })
    }

    res.json({
      code: 0,
      message: '恢复头像成功',
      avatar: avatarUrl
    })
  } catch (error) {
    console.error('恢复头像失败:', error)
    res.status(500).json({
      code: 1,
      message: '恢复头像失败'
    })
  }
}

// 获取头像模板列表
const getAvatarTemplates = async (req, res) => {
  try {
    // 返回预设的模板列表
    const templates = [
      {
        id: 1,
        name: '商务风格',
        url: '/avatar-templates/business.png',
        category: 'business'
      },
      {
        id: 2,
        name: '卡通风格',
        url: '/avatar-templates/cartoon.png',
        category: 'cartoon'
      },
      {
        id: 3,
        name: '艺术风格',
        url: '/avatar-templates/art.png',
        category: 'art'
      },
      {
        id: 4,
        name: '简约风格',
        url: '/avatar-templates/simple.png',
        category: 'simple'
      }
    ]
    
    res.json({
      code: 0,
      message: '获取头像模板成功',
      data: templates
    })
  } catch (error) {
    console.error('获取头像模板失败:', error)
    res.status(500).json({
      code: 1,
      message: '获取头像模板失败'
    })
  }
}

// 导出所有方法
export {
  register,
  login,
  getUserInfo,
  updateUserInfo,
  updateAvatar,
  updatePassword,
  getAvatarHistory,
  restoreAvatar,
  getAvatarTemplates
}
import { verifyToken } from '../utils/jwt.js'

// 身份验证中间件
const authMiddleware = (req, res, next) => {
  // 从请求头获取token
  const token = req.headers.authorization
  
  if (!token) {
    return res.status(401).json({
      code: 401,
      message: '未提供身份验证令牌'
    })
  }

  try {
    // 验证token
    const decoded = verifyToken(token)
    
    if (!decoded) {
      return res.status(401).json({
        code: 401,
        message: '身份验证失败，令牌无效或已过期'
      })
    }

    // 将解码后的用户信息添加到请求对象中
    req.user = decoded
    next()
  } catch (error) {
    return res.status(401).json({
      code: 401,
      message: '身份验证失败，令牌无效或已过期'
    })
  }
}

export default authMiddleware
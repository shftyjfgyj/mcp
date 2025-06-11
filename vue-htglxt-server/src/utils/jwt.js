import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

// 加载环境变量
dotenv.config()

// JWT密钥
const secret = process.env.JWT_SECRET
const expiresIn = process.env.JWT_EXPIRES_IN

// 生成token
export const generateToken = (payload) => {
  return jwt.sign(payload, secret, { expiresIn })
}

// 验证token
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, secret)
  } catch (error) {
    return null
  }
} 
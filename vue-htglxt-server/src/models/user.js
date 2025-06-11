import pool from '../utils/db.js'
import bcrypt from 'bcryptjs'

// 用户模型
export default {
  // 根据用户名查找用户
  async findByUsername(username) {
    const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username])
    return rows[0] || null
  },

  // 根据ID查找用户
  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id])
    return rows[0] || null
  },

  // 创建用户
  async create(userData) {
    const { username, password, nickname = username, email = '' } = userData
    
    // 对密码进行加密
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)
    
    const [result] = await pool.query(
      'INSERT INTO users (username, password, nickname, email) VALUES (?, ?, ?, ?)',
      [username, hashedPassword, nickname, email]
    )
    
    return result.insertId
  },

  // 更新用户信息
  async updateInfo(id, { username, nickname, email, avatar }) {
    // 动态拼接 SQL 及参数
    const fields = []
    const values = []
    if (username) {
      fields.push('username = ?')
      values.push(username)
    }
    if (nickname) {
      fields.push('nickname = ?')
      values.push(nickname)
    }
    if (email) {
      fields.push('email = ?')
      values.push(email)
    }
    if (avatar) {
      fields.push('avatar = ?')
      values.push(avatar)
    }
    if (fields.length === 0) return false
    values.push(id)
    const [result] = await pool.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    )
    return result.affectedRows > 0
  },

  // 更新用户头像
  async updateAvatar(id, avatar) {
    const [result] = await pool.query(
      'UPDATE users SET avatar = ? WHERE id = ?',
      [avatar, id]
    )
    
    return result.affectedRows > 0
  },

  // 更新用户密码
  async updatePassword(id, newPassword) {
    // 对新密码进行加密
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(newPassword, salt)
    
    const [result] = await pool.query(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, id]
    )
    
    return result.affectedRows > 0
  },

  // 验证密码
  async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword)
  }
}
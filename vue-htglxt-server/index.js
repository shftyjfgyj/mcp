import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import userRoutes from './src/routes/userRoutes.js'
import articleRoutes from './src/routes/articleRoutes.js'

// 加载环境变量
dotenv.config()

// 获取__dirname (ES模块)
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3000

// 中间件
app.use(cors())
app.use(express.json({ limit: '50mb' }))  // 增加限制以处理大型base64图片
app.use(express.urlencoded({ extended: true }))

// 静态文件服务
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))
app.use('/avatar-templates', express.static(path.join(__dirname, 'public', 'avatar-templates')))

// 路由
app.use(userRoutes)
app.use(articleRoutes)

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({
    code: 1,
    message: '服务器内部错误'
  })
})

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`)
})

// 导出app用于测试
export default app
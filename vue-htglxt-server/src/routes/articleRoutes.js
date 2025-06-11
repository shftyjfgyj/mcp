import express from 'express'
import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import { getArticleById, createArticle, updateArticle, deleteArticle, getArticleList, getArticleCategories, getArticleHistory } from '../controllers/articleController.js'
import auth from '../middleware/auth.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// 配置文件上传
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
  }
})

const upload = multer({ storage: storage })

const router = express.Router()

// 获取文章列表
router.get('/my/article/list', auth, getArticleList)

// 获取文章分类列表
router.get('/my/article/cates', auth, getArticleCategories)

// 分类兼容路由（兼容前端 /my/cate/list 请求）
router.get('/my/cate/list', auth, getArticleCategories)

// 获取单个文章
router.get('/my/article/:id', auth, getArticleById)

// 兼容前端 /my/article/info/:id 路由
router.get('/my/article/info/:id', auth, getArticleById)

// 创建新文章
router.post('/my/article', auth, upload.single('cover_img'), createArticle)

// 兼容前端 /my/article/add 路由
router.post('/my/article/add', auth, upload.single('cover_img'), createArticle)

// 更新文章
router.put('/my/article/:id', auth, upload.single('cover_img'), updateArticle)

// 删除文章
router.delete('/my/article/:id', auth, deleteArticle)

// 获取文章历史版本
router.get('/my/article/history/:id', auth, getArticleHistory)

export default router
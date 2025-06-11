import ArticleModel from '../models/article.js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// 获取单个文章
export const getArticleById = async (req, res) => {
  try {
    const { id } = req.params
    const article = await ArticleModel.getArticleById(id)
    
    if (!article) {
      return res.status(404).json({
        code: 1,
        message: '文章不存在'
      })
    }
    
    res.json({
      code: 0,
      message: '获取文章成功',
      data: article
    })
  } catch (error) {
    console.error('获取文章详情失败:', error)
    res.status(500).json({
      code: 1,
      message: '获取文章失败'
    })
  }
}

// 获取文章列表
export const getArticleList = async (req, res) => {
  try {
    const { pageNum = 1, pageSize = 10, cate_id, state } = req.query
    const userId = req.user.id
    console.log('getArticleList params:', req.query)
    const articles = await ArticleModel.getArticles(userId, { pageNum, pageSize, cate_id, state })
    res.json({
      code: 0,
      message: '获取文章列表成功',
      data: articles
    })
  } catch (error) {
    console.error('获取文章列表错误:', error)
    res.status(500).json({
      code: 1,
      message: '获取文章列表失败',
      error: error.message
    })
  }
}

// 获取文章分类
export const getArticleCategories = async (req, res) => {
  try {
    const userId = req.user.id
    const categories = await ArticleModel.getAllCategories(userId)
    res.json({
      code: 0,
      message: '获取文章分类成功',
      data: categories
    })
  } catch (error) {
    console.error('获取文章分类错误:', error)
    res.status(500).json({
      code: 1,
      message: '获取文章分类失败',
      error: error.message
    })
  }
}

// 创建新文章
export const createArticle = async (req, res) => {
  try {
    const { title, content, state, cate_id } = req.body
    const cover_img = req.file ? `/uploads/${req.file.filename}` : null
    // 修正 user_id 字段
    const user_id = req.user.id
    // model 方法名应为 addArticle
    const articleId = await ArticleModel.addArticle({
      title,
      content,
      state,
      cate_id,
      cover_img,
      user_id
    })
    res.json({
      code: 0,
      message: '创建文章成功',
      data: { id: articleId }
    })
  } catch (error) {
    console.error('创建文章错误:', error)
    res.status(500).json({
      code: 1,
      message: '创建文章失败',
      error: error.message
    })
  }
}

// 更新文章
export const updateArticle = async (req, res) => {
  try {
    const { id } = req.params
    const { title, content, state, cate_id } = req.body
    const cover_img = req.file ? `/uploads/${req.file.filename}` : undefined
    await ArticleModel.updateArticle(id, {
      title,
      content,
      state,
      cate_id,
      cover_img
    })
    // 更新后重新查一次最新数据返回
    const article = await ArticleModel.getArticleById(id)
    res.json({
      code: 0,
      message: '更新文章成功',
      data: article
    })
  } catch (error) {
    console.error('更新文章错误:', error)
    res.status(500).json({
      code: 1,
      message: '更新文章失败'
    })
  }
}

// 删除文章
export const deleteArticle = async (req, res) => {
  try {
    const { id } = req.params
    await ArticleModel.deleteArticle(id)
    
    res.json({
      code: 0,
      message: '删除文章成功'
    })
  } catch (error) {
    console.error('删除文章错误:', error)
    res.status(500).json({
      code: 1,
      message: '删除文章失败'
    })
  }
}

// 获取文章历史版本
export const getArticleHistory = async (req, res) => {
  try {
    const { id } = req.params
    const history = await ArticleModel.getArticleHistory(id)
    res.json({
      code: 0,
      message: '获取历史版本成功',
      data: history
    })
  } catch (error) {
    console.error('获取历史版本失败:', error)
    res.status(500).json({
      code: 1,
      message: '获取历史版本失败',
      error: error.message
    })
  }
}
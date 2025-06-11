import pool from '../utils/db.js'

// 文章模型
export default {
  // 获取所有文章分类
  async getAllCategories(userId) {
    const [rows] = await pool.query('SELECT * FROM article_categories WHERE user_id = ? ORDER BY id ASC', [userId])
    return rows
  },

  // 添加文章分类
  async addCategory(categoryData) {
    const { name, alias, user_id } = categoryData
    const [result] = await pool.query(
      'INSERT INTO article_categories (name, alias, user_id) VALUES (?, ?, ?)',
      [name, alias, user_id]
    )
    return result.insertId
  },

  // 更新文章分类
  async updateCategory(id, { name, alias }) {
    const [result] = await pool.query(
      'UPDATE article_categories SET name = ?, alias = ? WHERE id = ?',
      [name, alias, id]
    )
    return result.affectedRows > 0
  },

  // 删除文章分类
  async deleteCategory(id) {
    const [result] = await pool.query('DELETE FROM article_categories WHERE id = ?', [id])
    return result.affectedRows > 0
  },

  // 获取文章列表
  async getArticles(userId, { pageNum = 1, pageSize = 10, cate_id, state }) {
    let query = 'SELECT a.*, c.name as category_name FROM articles a LEFT JOIN article_categories c ON a.cate_id = c.id WHERE a.user_id = ?'
    const params = [userId]

    // 添加筛选条件
    if (cate_id) {
      query += ' AND a.cate_id = ?'
      params.push(cate_id)
    }
    
    if (state) {
      query += ' AND a.state = ?'
      params.push(state)
    }

    // 添加排序和分页
    query += ' ORDER BY a.id DESC LIMIT ? OFFSET ?'
    params.push(parseInt(pageSize), (parseInt(pageNum) - 1) * parseInt(pageSize))

    // 执行查询
    const [rows] = await pool.query(query, params)
    
    // 获取总数
    let countQuery = 'SELECT COUNT(*) as total FROM articles WHERE user_id = ?'
    const countParams = [userId]
    
    if (cate_id) {
      countQuery += ' AND cate_id = ?'
      countParams.push(cate_id)
    }
    
    if (state) {
      countQuery += ' AND state = ?'
      countParams.push(state)
    }
    
    const [countResult] = await pool.query(countQuery, countParams)
    const total = countResult[0].total
    
    return {
      total,
      pageNum: parseInt(pageNum),
      pageSize: parseInt(pageSize),
      data: rows
    }
  },

  // 获取文章详情
  async getArticleById(id) {
    const [rows] = await pool.query('SELECT * FROM articles WHERE id = ?', [id])
    return rows[0] || null
  },

  // 添加文章
  async addArticle(articleData) {
    const { title, content, cover_img, state, cate_id, user_id } = articleData
    const [result] = await pool.query(
      'INSERT INTO articles (title, content, cover_img, state, cate_id, user_id, pub_date) VALUES (?, ?, ?, ?, ?, ?, NOW())',
      [title, content, cover_img, state, cate_id, user_id]
    )
    return result.insertId
  },

  // 更新文章（自动存档历史版本）
  async updateArticle(id, articleData) {
    // 查询旧内容
    const [oldRows] = await pool.query('SELECT content FROM articles WHERE id = ?', [id])
    if (oldRows.length > 0) {
      const oldContent = oldRows[0].content
      // 存档到历史表
      await pool.query(
        'INSERT INTO article_history (article_id, content, timestamp) VALUES (?, ?, NOW())',
        [id, oldContent]
      )
    }
    // 正常更新
    const { title, content, cover_img, state, cate_id } = articleData
    const [result] = await pool.query(
      'UPDATE articles SET title = ?, content = ?, cover_img = ?, state = ?, cate_id = ? WHERE id = ?',
      [title, content, cover_img, state, cate_id, id]
    )
    return result.affectedRows > 0
  },

  // 删除文章
  async deleteArticle(id) {
    const [result] = await pool.query('DELETE FROM articles WHERE id = ?', [id])
    return result.affectedRows > 0
  },

  // 获取文章历史版本
  async getArticleHistory(articleId) {
    // 假设有 article_history(id, article_id, content, timestamp)
    const [rows] = await pool.query(
      'SELECT id, content, timestamp FROM article_history WHERE article_id = ? ORDER BY timestamp DESC',
      [articleId]
    )
    return rows
  }
}
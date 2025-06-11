# 后台管理系统服务端

这是一个使用Node.js + Express + MySQL构建的后台管理系统API服务器。

## 功能特性

- 用户注册与登录
- JWT身份验证
- 用户信息管理
- 文章分类管理
- 文章管理
- 图片上传

## 技术栈

- Node.js
- Express.js
- MySQL
- JWT认证
- Multer文件上传

## 安装与运行

### 前提条件

- Node.js (>= 14.x)
- MySQL (>= 5.7)

### 安装步骤

1. 克隆仓库
   ```
   git clone <仓库地址>
   cd vue-htglxt-server
   ```

2. 安装依赖
   ```
   npm install
   ```

3. 配置环境变量
   复制.env.example文件为.env，并根据实际情况修改配置
   ```
   cp .env.example .env
   ```

4. 初始化数据库
   在MySQL中执行init-db.sql脚本创建数据库和表

5. 启动服务器
   ```
   npm run dev
   ```

## 接口文档

### 用户接口

- `POST /api/reg` - 用户注册
- `POST /api/login` - 用户登录
- `GET /my/userinfo` - 获取用户信息(需要认证)
- `PUT /my/userinfo` - 更新用户信息(需要认证)
- `PATCH /my/update/avatar` - 更新用户头像(需要认证)
- `PATCH /my/updatepwd` - 更新用户密码(需要认证)

### 文章分类接口

- `GET /my/cate/list` - 获取所有文章分类(需要认证)
- `POST /my/cate/add` - 添加文章分类(需要认证)
- `PUT /my/cate/info` - 更新文章分类(需要认证)
- `DELETE /my/cate/del` - 删除文章分类(需要认证)

### 文章接口

- `GET /my/article/list` - 获取文章列表(需要认证)
- `GET /my/article/info` - 获取文章详情(需要认证)
- `POST /my/article/add` - 添加文章(需要认证)
- `PUT /my/article/info` - 更新文章(需要认证)
- `DELETE /my/article/info` - 删除文章(需要认证)

## 许可证

MIT
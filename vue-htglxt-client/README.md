# 后台管理系统前端

基于Vue 3 + Element Plus开发的后台管理系统前端项目。

## 功能特性

- 用户登录与注册
- 文章管理
- 文章分类管理
- 个人中心
- 响应式布局

## 技术栈

- Vue 3
- Vue Router
- Pinia
- Element Plus
- Axios
- Vite

## 开发与构建

### 前提条件

- Node.js (推荐 v16+)
- npm 或 yarn

### 安装依赖

```bash
npm install
# 或
yarn
```

### 开发模式

```bash
npm run dev
# 或
yarn dev
```

### 构建生产版本

```bash
npm run build
# 或
yarn build
```

### 预览生产版本

```bash
npm run preview
# 或
yarn preview
```

## 项目结构

```
├── public/             # 静态资源
├── src/                # 源代码
│   ├── assets/         # 资源文件
│   ├── components/     # 公共组件
│   ├── router/         # 路由配置
│   ├── stores/         # 状态管理
│   ├── utils/          # 工具函数
│   ├── views/          # 页面组件
│   ├── App.vue         # 根组件
│   └── main.js         # 入口文件
├── .gitignore          # Git忽略文件
├── index.html          # HTML模板
├── package.json        # 项目配置
├── README.md           # 项目说明
└── vite.config.js      # Vite配置
```

## 接口依赖

本项目需要配合后端API服务使用，请确保后端服务已正确启动。 
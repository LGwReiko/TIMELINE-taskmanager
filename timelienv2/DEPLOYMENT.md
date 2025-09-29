# Vercel 部署指南

## 🚀 快速部署步骤

### 1. 准备工作
- 注册 [Vercel](https://vercel.com) 账号
- 安装 [Vercel CLI](https://vercel.com/cli)（可选）

### 2. 部署方法

#### 方法一：通过 Vercel 网站（推荐）
1. 访问 [vercel.com](https://vercel.com)
2. 点击 "New Project"
3. 连接您的 GitHub 仓库
4. 选择项目文件夹
5. 点击 "Deploy"

#### 方法二：通过 Vercel CLI
```bash
# 安装 Vercel CLI
npm i -g vercel

# 在项目目录中运行
vercel

# 首次部署
vercel --prod
```

### 3. 环境配置
- Vercel 会自动检测 `vercel.json` 配置
- API 路由会自动部署为 Serverless Functions
- 静态文件会自动部署到 CDN

### 4. 功能特性
- ✅ 用户认证系统
- ✅ 任务数据同步
- ✅ 多设备访问
- ✅ 自动 HTTPS
- ✅ 全球 CDN
- ✅ 自动部署

### 5. 演示账号
- **邮箱**: demo@example.com
- **密码**: demo123

### 6. 自定义域名（可选）
1. 在 Vercel 项目设置中添加域名
2. 配置 DNS 记录
3. 自动获得 SSL 证书

## 📱 多设备同步
用户登录后，任务数据会自动同步到云端，可以在任何设备上访问。

## 🔒 安全特性
- JWT Token 认证
- 用户数据隔离
- HTTPS 加密传输
- 跨域请求保护

## 📊 监控和日志
- Vercel 提供实时监控
- 错误日志和性能分析
- 自动错误报告

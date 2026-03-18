# 🦞 OpenClaw Dashboard

操作系统级 AI 编程仪表盘 — 监控、管理你的 AI 编程工作流。

## 功能模块

### 📊 总览 Dashboard (`/`)
- 今日/本月 Token 消耗 & 费用统计
- 活跃会话实时状态
- 系统快速概览（项目数、Skills 数、API 调用、错误率）

### 💰 Token & API 监控 (`/tokens`)
- Token 使用趋势图（输入/输出分开统计）
- 费用趋势柱状图
- Provider 分布饼图
- 项目 Token 消耗对比
- 模型使用明细表
- 支持 7天/30天/90天 范围切换

### 🖥 运行状态 - DevOps Panel (`/devops`)
- 实时 Agent 会话列表（推理中/执行中/空闲/已完成）
- 系统资源监控（CPU、内存、网络）
- 会话过滤（全部/活跃/已完成）
- 一键停止/重启/删除会话

### 🧩 Skills 管理 (`/skills`)
- 已安装 Skills 卡片网格
- 搜索 & 类型过滤（skill/plugin/extension）
- 一键启用/禁用/删除
- Skill 商店推荐区

### 📁 项目管理 (`/projects`)
- 项目卡片展示（语言、框架、状态）
- 添加新项目（本地导入 / Git 克隆）
- 项目模板快速启动
- 一键启动 Agent 进入项目

## 技术栈

- **框架**: Next.js 16 (App Router, TypeScript)
- **样式**: Tailwind CSS 4
- **图表**: Recharts
- **数据库**: SQLite (better-sqlite3)
- **图标**: Lucide React

## 快速开始

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建
npm run build

# 生产模式
npm start
```

访问 http://localhost:3000

## 数据存储

数据存储在 `~/.openclaw/db/openclaw.db`（SQLite）。首次启动会自动创建数据库并生成 30 天的演示数据。

## 项目结构

```
src/
├── app/
│   ├── page.tsx              # 总览 Dashboard
│   ├── tokens/page.tsx       # Token 监控页
│   ├── devops/page.tsx       # 运行状态页
│   ├── skills/page.tsx       # Skills 管理页
│   ├── projects/page.tsx     # 项目管理页
│   └── api/                  # API 路由
│       ├── stats/route.ts    # 统计概要
│       ├── tokens/route.ts   # Token 使用数据
│       ├── sessions/route.ts # 会话 CRUD
│       ├── skills/route.ts   # Skills CRUD
│       └── projects/route.ts # 项目 CRUD
├── components/
│   ├── dashboard/            # 业务组件
│   │   ├── sidebar.tsx       # 侧边导航栏
│   │   ├── header.tsx        # 顶部导航栏
│   │   ├── token-chart.tsx   # Token 图表组件
│   │   ├── session-list.tsx  # 会话列表组件
│   │   ├── skill-grid.tsx    # Skills 网格组件
│   │   └── project-grid.tsx  # 项目网格组件
│   └── ui/                   # 通用 UI 组件
│       ├── card.tsx
│       ├── badge.tsx
│       ├── button.tsx
│       └── stat-card.tsx
├── db/
│   └── schema.ts             # 数据库 Schema & 种子数据
└── lib/
    ├── types.ts              # TypeScript 类型定义
    ├── utils.ts              # 工具函数
    └── hooks.ts              # React Hooks
```

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/stats` | 获取仪表盘概要统计 |
| GET | `/api/tokens?range=30d` | 获取 Token 使用数据 |
| GET | `/api/sessions` | 获取所有会话 |
| POST | `/api/sessions` | 创建新会话 |
| PATCH | `/api/sessions` | 更新会话状态 |
| DELETE | `/api/sessions` | 删除会话 |
| GET | `/api/skills` | 获取所有 Skills |
| POST | `/api/skills` | 安装新 Skill |
| PATCH | `/api/skills` | 更新 Skill 配置 |
| DELETE | `/api/skills` | 删除 Skill |
| GET | `/api/projects` | 获取所有项目 |
| POST | `/api/projects` | 添加新项目 |
| DELETE | `/api/projects` | 删除项目 |

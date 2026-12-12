# 序 · 个人系统前端

个人本地优先的任务、模块、目标与生活管理前端。当前仍是可交互原型：任务、目标、文档、财务等业务数据保存在会话内模拟数据中，刷新后恢复；只有主题选择保存在 `localStorage`。

## 技术栈

- React 19 + TypeScript + Vite
- Ant Design 6 + `@ant-design/icons`，中文语言包与三套主题令牌
- React Router：9 个页面路由，含首个独立模块页“生活助手”（`/life`，位于“助手”二级菜单）
- dnd-kit：四象限拖动
- FullCalendar：日、周、月日历
- Day.js：Ant Design 日期值与现有日期字符串转换
- Vitest：业务规则单元测试
- CSS 变量：`fresh`、`warm`、`dark` 三主题及响应式布局

## 环境与安装

需要 Node.js 22.12+（本次使用 Node.js 26.13.0 验证）。

```cmd
cd /d D:\mjj-work\08-develop\01-opl\code\frontend
npm install
```

## 本地开发（热加载）

```cmd
npm run dev
```

开发地址：<http://127.0.0.1:5173/>。

- 修改 `src/` 下的 React、TypeScript 或 CSS 后，Vite 会通过 HMR 自动更新。
- 端口固定为 `5173` 且启用 `strictPort`；端口被占用时会直接报错，不会静默切换端口。
- `/api` 会代理到 `http://127.0.0.1:8000`。需要后端时，请另开终端按 `../backend/README.md` 启动 FastAPI。
- 示例后端目前独立运行，前端业务页面不会调用它，也不会把模拟数据写入 SQLite。

## 检查与构建

```cmd
npm run typecheck
npm run test
npm run build
npm run preview
```

## 主要目录

```text
src/
├── app/AppContext.tsx          # 原型全局状态、跨页面操作与提示
├── components/layout/          # 应用框架、侧边栏、移动导航
├── components/tasks/           # 四象限、任务卡片、详情与表单
├── data/mock.ts                # 集中模拟数据
├── pages/                      # 今天、模块、目标、日历、记录、文档、财务、账密
├── styles/index.css            # 三主题变量、布局、四象限与响应式样式
├── tests/                      # 任务和财务规则测试
├── types/                      # 公共业务类型
└── utils/                      # 任务、财务和格式化纯函数
```

## 数据与安全边界

- 除主题外，刷新页面会恢复模拟数据，不能视为已持久化。
- 生活页新增事项与全局日历共用 AppContext 任务数据，会立即出现在日历中；尚未接入独立 FastAPI 示例服务。
- 账密模块仅为安全占位，不收集、保存或加密真实密码。
- 不包含 AI、外部平台同步或真实账号系统。

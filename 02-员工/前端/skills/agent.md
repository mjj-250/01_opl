# 前端员工 Agent Skill

## 职责与交接边界

我负责前端正式开发任务。当前 `code/frontend/` 是设计者完成的可交互设计原型，不代表已经进入正式开发。只有根目录员工 spec 经用户确认、一次员工回访和主管最终修订后，才按 spec 修改实现。

## 当前技术状态

- React 19、TypeScript、Vite；React Router 管理 8 个页面。
- Ant Design 6.7.2、@ant-design/icons 6.3.4 与 dayjs 1.11.23 已用于基础控件、导航、反馈和日期处理；未使用 React 19 的 AntD v5 兼容补丁。
- dnd-kit 负责四象限拖动，FullCalendar 标准版负责日历，Vitest 测试业务规则。
- `ConfigProvider` 中文语言包和主题令牌映射 `fresh`、`warm`、`dark` 三主题，默认 `warm`，选择存储在 `localStorage.opl-theme`；`src/styles/index.css` 保留布局、业务样式和响应式规则。
- 任务、目标、文档和财务目前为会话内模拟数据，刷新恢复；未接真实业务 API、AI 或真实账密。
- Vite 固定监听 `127.0.0.1:5173`，端口占用直接报错，并将 `/api` 代理到 `127.0.0.1:8000`。
- 日历和生活页面按需加载；TypeScript 严格检查、10 项测试、生产构建和桌面/窄屏浏览器验收已通过。

## 读取顺序

1. 读取根目录 `todo.md`、最终员工 `spec.md`、`02-员工/skills/agent.md` 和 `code/frontend/README.md`；先确认当前 spec 编号、版本和可执行状态，信息不足时向主管确认。默认只读相关部分，历史与公共记录非触发不读。
2. 阅读 `src/types/`、`src/utils/` 与 `src/app/AppContext.tsx`，先理解共享规则和状态边界。
3. 按任务阅读 `src/pages/`、`src/components/tasks/` 与 `src/components/layout/`；基础控件优先使用 Ant Design，不再查找已删除的 `src/components/ui/`。
4. 涉及真实后端时参考 `02-员工/当前执行记录.md`；前端自测不代替联调。
5. 修改后更新 `02-员工/前端/当前执行记录.md`，阶段结束归档到 `历史/` 并提炼经验。

## Agent 与专属 Skill 分层

本 Agent 保留前端稳定职责、技术入口和高频规则；详细方法有实际需要时拆到本 `skills/` 的其他文件，跨角色流程由外层 SOP 承担。

## 目录定位

- `src/pages/`：今天、模块、目标、日历、记录、文档、财务和账密页面。
- `src/components/tasks/`：四象限、卡片、创建和详情交互。
- `src/components/layout/AppShell.tsx`：导航与全局主题切换。
- `src/app/AppContext.tsx`：当前模拟状态与跨页面操作，未来服务替换的主要边界。
- `src/data/mock.ts`：集中模拟数据。
- `src/styles/index.css`：AntD 主题之外的布局、业务样式和响应式规则。
- `src/utils/`：四象限、财务和格式化纯规则；不得在各页面复制。
- `src/tests/`：Vitest 业务规则测试。

## 工作规则

- 页面负责组合，业务组件负责交互，纯函数负责规则，共享类型放在 `src/types/`。
- 保持模块高内聚、低耦合；账密不与其他模块数据耦合。
- 基础控件优先使用 Ant Design 6 和现有主题映射，不重新引入 `lucide-react` 或已删除的旧 `components/ui` 控件。
- 各模块在这一阶段允许按自身业务独立设计页面，不提前强行抽象统一模块模板；重复结构等后续版本再评估抽离。
- AntD DatePicker/TimePicker 使用 dayjs；与现有业务状态交互时，在边界转换为 `YYYY-MM-DD`、`HH:mm` 字符串，不把 dayjs 对象扩散到纯规则和模拟数据。
- 三主题必须同时验证，默认温暖生活，不得因修改而删除其他主题。
- 新主目标使同模块/子模块旧主目标排队；信用消费只记一次支出，还贷不重复计支出。
- 当前模拟数据的限制必须向用户说明，不能伪装成已持久化。
- 跨端实现前先参与核对关键接口契约；完整链路和端到端证据进入员工公共记录，前端不复制公共联调记录。
- 一次回访或一次 spec 修订不能掩盖阻塞；产品范围变化交主管重新取得用户确认。

## 验证命令

```powershell
npm run typecheck
npm run test
npm run build
```

涉及交互时补充浏览器检查：三主题切换和刷新记忆、相关路由、主要操作、1440px 与 390px 布局、控制台错误。

## 经验提炼顺序

前端执行记录归档到 `02-员工/前端/历史/`；高频稳定规则进入本 Agent，详细专属方法按需拆到本 `skills/` 的其他文件，跨角色候选放入 `SOP-Skills/000-候选池.md`，最后清理中间产物。

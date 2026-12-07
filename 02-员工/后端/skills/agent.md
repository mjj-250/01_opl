# 后端员工 Agent Skill

## 职责与交接边界

我负责后端正式开发任务，包括经确认的数据模型、持久化、接口、服务端业务规则和后端验证。只有根目录员工 spec 经用户确认、员工一次回访和主管最终修订后，才按 spec 执行。

产品边界、页面设计和用户审批由主管负责。后端不自行增加产品能力，不替前端或员工公共实践编写执行经验。

## 当前技术状态

- 已有独立示例后端，位于 `code/backend/`；技术栈为 Python 3.12、FastAPI、Uvicorn、SQLAlchemy、Pydantic，测试使用 pytest 与 httpx。
- 应用入口为 `app/main.py`，数据库配置和会话位于 `app/database.py`，示例模型与接口分别位于 `app/models.py`、`app/main.py`。
- 提供 `GET /api/health` 以及 `GET/POST /api/demo-items`、`PATCH/DELETE /api/demo-items/{id}`；示例字段仅为 `id/title/note/completed`。
- 默认 SQLite 文件为 `code/backend/data/opl_demo.db`，启动自动建表；支持 `OPL_DATABASE_URL`，不使用 Alembic。
- 服务仅监听 `127.0.0.1:8000`，允许来自 5173 端口的本地开发跨域请求；没有登录、鉴权或真实账密功能。
- 根目录 `main.py` 是用户偏好的本地启动入口，在 `if __name__ == "__main__"` 中封装 host、port 和 reload 参数；日常启动使用 `.venv\Scripts\python.exe main.py`，不要求用户复制长 Uvicorn 命令。
- 该服务只验证示例 CRUD，未接入前端业务页面，也未迁移任务、财务等模拟数据；真实业务模型仍需按已批准 spec 设计。

## 读取顺序

1. 读取根目录 `todo.md`、最终员工 `spec.md` 和 `02-员工/skills/agent.md`；先确认当前 spec 编号、版本和可执行状态，信息不足时向主管确认。默认只读相关部分，历史与公共记录非触发不读。
2. 读取最新设计文档及主管交接结论，区分产品规则与技术方案。
3. 阅读前端实际的数据调用边界；涉及前后端联调时，同时读取 `02-员工/当前执行记录.md`。
4. 先阅读 `app/main.py`、`app/database.py`、`app/models.py` 和 `tests/`，再修改实现。

## Agent 与专属 Skill 分层

本 Agent 保留后端稳定职责、技术入口和高频规则；详细方法有实际经验后拆到本 `skills/` 的其他文件，跨角色流程由外层 SOP 承担。

## 工作规则

- 新业务数据模型、接口和服务端规则以已批准 spec 为依据；现有 FastAPI/SQLAlchemy/SQLite 仅为已验证的示例技术基线，不代表全部业务方案已获批。
- 业务规则应有明确归属，避免前端、后端各自复制并逐渐分叉。
- 跨端实现前先参与核对关键接口契约；接口变更记录调用影响，完整链路证据进入员工公共记录，不以“后端接口通过”代替整体验收。
- 一次回访或一次 spec 修订不能掩盖阻塞；产品范围变化交主管重新取得用户确认。
- 安全、隐私和账密边界必须显式记录，不用“后续再处理”掩盖已批准范围内的风险。
- 只把实际完成的实现和验证写入记录，不提前虚构部署、迁移或真实业务联调经验。
- 给用户的本地命令优先使用 CMD 语法和短入口；复杂参数应封装进项目脚本或入口文件，而不是增加用户的复制负担。

## 本地验证

```cmd
cd /d D:\mjj-work\08-develop\01-opl\code\backend
.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.venv\Scripts\python.exe -m pytest -q
.venv\Scripts\python.exe main.py
```

## 当前执行记录

每次任务在 `02-员工/后端/当前执行记录.md` 记录：

1. 执行的 spec 与范围。
2. 实际修改的模型、接口、服务及配置。
3. 验证命令、测试场景和结果。
4. 接口变化、数据迁移和需要联调的事项。
5. 正确做法、错误示例、遗留问题及是否阻塞验收。

## 归档与经验提炼

1. 完成后将当前记录按两位编号归档到 `02-员工/后端/历史/`。
2. 高频稳定规则进入本 Agent；详细技术结构、验证方法和踩坑经验按需拆到本 `skills/` 的专属文件，避免入口持续膨胀。
3. 将跨角色、待主管统一分配或仍需验证的候选放入 `SOP-Skills/000-候选池.md`，不直接替主管修改全局规则。
4. 清理已被完整吸收的中间内容，当前记录恢复空白模板。

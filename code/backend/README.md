# OPL 示例后端

独立的 FastAPI + SQLAlchemy + SQLite 示例服务，只提供健康检查和 `demo-items` 增删查改。现有前端仍使用模拟数据，不会调用或持久化到该服务。

## 首次安装

```cmd
cd /d D:\mjj-work\08-develop\01-opl\code\backend
py -3.12 -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
```

## 启动（热加载）

```cmd
.venv\Scripts\python.exe main.py
```

- Swagger：<http://127.0.0.1:8000/docs>
- 健康检查：<http://127.0.0.1:8000/api/health>
- 示例接口：<http://127.0.0.1:8000/api/demo-items>
- 启动参数已写在根目录 `main.py` 的 `if __name__ == "__main__"` 中：监听 `127.0.0.1:8000`，并监听 `app/` 的热加载。
- 修改 `app/` 下的 Python 文件后，Uvicorn 会自动重启；需要改地址或端口时编辑 `main.py`。
- 按 `Ctrl+C` 停止服务。

SQLite 文件默认位于 `data/opl_demo.db`，首次启动自动创建，已被 `.gitignore` 忽略。可通过环境变量 `OPL_DATABASE_URL` 覆盖数据库地址。

## 测试

```cmd
.venv\Scripts\python.exe -m pytest
```

测试使用临时 SQLite 数据库，不读写 `data/opl_demo.db`。

## 端口占用

如果 8000 端口已被占用，先停止旧进程，或确认占用者后更换端口；若更换后端端口，也需要同步修改前端 `vite.config.ts` 中的 `/api` 代理目标。

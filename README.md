# NovaShop

NovaShop 是一个中文数码商城项目。后端位于仓库根目录，前端位于 `frontend/`。

## 后端

后端使用 FastAPI、SQLAlchemy 和 Pydantic，应用入口为 [main.py](main.py)。路由位于 `rouer/`，数据访问代码位于 `crud/`，数据库模型和接口数据结构分别位于 `model/` 和 `schemas/`。

## 前端

前端使用 Vue 3、TypeScript、Vite、Vue Router、Pinia 和 Axios，包含商品浏览、用户账户、购物车和订单页面。

使用 Node.js 22 或 24，在仓库根目录运行以下命令。

~~~bash
cd frontend
npm ci
~~~

将 `frontend/.env.example` 复制为 `frontend/.env.local`。示例配置连接本地 FastAPI，默认 API 地址为 `http://127.0.0.1:8000/api`。如果后端运行在其他地址，请修改 `VITE_API_BASE_URL`。启动后端后，在 `frontend/` 内运行以下命令。

~~~bash
npm run dev
~~~

打开 [http://localhost:5173](http://localhost:5173)。Windows PowerShell 如限制执行 `npm.ps1`，可使用 `npm.cmd`。

`npm run build` 会执行 TypeScript 检查并生成 `frontend/dist/`。商品照片的来源和许可见 [DATA_SOURCES.md](frontend/DATA_SOURCES.md)。

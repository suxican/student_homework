# 08 API 接口设计

> 状态：骨架（第五阶段分节编写中）
> 分工见 `docs/ai/plans/第五阶段-数据库与API设计.md`：§1、§2 由规划者维护；§3～§12 归 T013，§13～§18 归 T014。**只改自己负责的章节。**

## 1. 总则（所有章节共同遵守）

### 1.1 来自 docs/06 §2.4、§3.1、§3.2 的硬约束

- REST + JSON，前缀 `/api/v1`；管理员接口前缀 `/api/v1/admin/*`，一律权限 `admin`，非管理员 403 并写审计。
- OpenAPI 由 FastAPI 生成，前端类型由 `openapi-typescript` 生成，不手写。
- 认证：会话 Cookie（`HttpOnly`、`Secure`、`SameSite=Lax`）；写操作要求自定义请求头并校验 `Origin`（CSRF）。
- 每个路由必须声明权限，取值只有：`public`、`student_self`、`guardian_of_student`、`parent`、`admin`。
- 学生维度资源路径带 `students/{student_id}`；服务端由 `StudentScope` 校验归属，越权 403 并写审计；学生处于 `purging` 返回 `STUDENT_PURGING`。
- 错误响应 `{code, message, detail?}`，`code` 为稳定字符串（已定：`AUTH_FORBIDDEN`、`REAUTH_REQUIRED`、`IMAGE_GATE_BLOCKED_PII`、`MAINTENANCE`、`STUDENT_PURGING`）。
- 长耗时操作返回作业 ID，前端轮询 `GET /api/v1/jobs/{id}`（间隔 `JOB_POLL_INTERVAL`）；V1 不用 WebSocket/SSE。
- **重输密码**的五类操作（整档导出、整档删除、还原备份、修改第三方图片授权、修改第三方图片厂商清单）：请求体带 `current_password`，每次请求单独校验，不设免密窗口。

### 1.2 本阶段补充约定

- **路径**：资源名小写复数、连字符分词；动作用子资源表达（如 `POST .../mistakes/{id}/confirmation`），避免 `/doSomething`。
- **分页**：列表统一 `?cursor=&limit=`（默认 20，上限 100），响应 `{items, next_cursor}`；管理端表格需要总数时另加 `total`，须注明。
- **幂等**：会产生作业、外发或计费的 `POST` 接受请求头 `Idempotency-Key`（同一用户 24 小时内重复返回首次结果）；其他写操作靠资源状态和 `revision` 防重。
- **乐观并发**：可被多人编辑的资源，更新请求带 `revision`，不一致返回 `409 CONFLICT_REVISION`。
- **时间**：ISO 8601 带时区；日期类参数（如“今日清单”）按 Asia/Shanghai 解释。
- **文件**：上传用 `multipart/form-data`；下载经 `/api/v1/files/{file_id}` 鉴权后由 nginx 内部重定向发送，不暴露存储路径。
- **AI 结果**：响应中凡来自 AI 的字段同时返回 `confidence` 与 `source`，低于阈值的进入待确认，不作为事实返回（AGENTS 原则 3）。

### 1.3 每个端点的写法

每个端点一行或一小节：方法、路径、权限、对应页面编号（docs/04）、请求模型、响应模型、可能的错误码、是否需 `current_password`、是否写审计、是否返回作业 ID、幂等方式。请求/响应模型用 Pydantic 风格写字段与类型，名称与 docs/07 列名一致。

## 2. 端点总表与页面对照

合并时在此给出 docs/04 63 个页面 → 端点的对照表（含“纯前端”标注）。

## 3. 认证、初始化与当前用户（`auth`、`setup`、`me`）— T013

（待编写。对应 P-C01、P-C02）

## 4. 作业与文件（`jobs`、`files`）— T013

（待编写）

## 5. 学生档案与学期（`students`）— T013

（待编写）

## 6. 拍照识别与错题（`recognition`、`mistakes`）— T013

（待编写）

## 7. 练习与作答（`practice`）— T013

（待编写）

## 8. 掌握度与知识点浏览（`mastery`、只读 `curriculum`）— T013

（待编写）

## 9. 复习（`review`）— T013

（待编写）

## 10. 报告（`reports`）— T013

（待编写）

## 11. 打印（`printing`）— T013

（待编写）

## 12. 家长设置、图片授权与单记录 AI 追溯 — T013

（待编写。图片授权与厂商清单的修改须带 `current_password`）

## 13. 管理端：用户与学生档案 — T014

（待编写）

## 14. 管理端：教材与知识点（导入、AI 草拟审核）— T014

（待编写）

## 15. 管理端：题库、出题校验、抽检与 Prompt 暂停 — T014

（待编写）

## 16. 管理端：AI 厂商、模型、场景、Prompt 版本、调用日志与计量 — T014

（待编写）

## 17. 管理端：运维（备份、还原请求、整档导出与删除、维护状态）— T014

（待编写。整档导出、整档删除、还原须带 `current_password`）

## 18. 管理端：审计日志与系统概览 — T014

（待编写）

## 19. 错误码总表 — 合并者

（合并时汇总 T013、T014 新增的错误码）

# 08 API 接口设计

> 状态：骨架 · 第五阶段编写

## 1. 约定

- REST + JSON，前缀 `/api/v1`；OpenAPI 由 FastAPI 生成，前端据此生成类型。
- 认证：会话 Cookie（HttpOnly、Secure、SameSite）或短期 JWT + 刷新（第四阶段确定）。
- 所有学生维度接口路径带 `students/{student_id}`，服务端校验归属。
- 慢操作返回任务 ID，前端轮询 `GET /api/v1/tasks/{id}`。
- 错误格式统一：`{code, message, details}`。

## 2. 资源分组（待编写端点清单）

| 分组 | 主要资源 |
| --- | --- |
| auth | 登录、登出、当前用户 |
| students | 学生档案、学期、进度 |
| curriculum | 教材版本、单元、课时、知识点、导入 |
| mistakes | 上传图片、识别任务、确认、错题 CRUD、筛选 |
| questions | 题库、相似题生成、校验、审核 |
| practice | 练习任务、作答、提示、提交、结果 |
| mastery | 知识点掌握度、历史、依据 |
| review | 今日复习、复习结果 |
| reports | 报告生成与查看、仪表盘数据 |
| printing | 组卷、PDF 导出 |
| ai-admin | 厂商、模型、场景配置、连接测试、Prompt 版本、调用统计 |
| ops | 备份、导出、删除学生数据 |

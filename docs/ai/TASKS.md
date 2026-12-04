# 任务总表

> 任务记录。每个任务的详情放在 `docs/ai/tasks/<ID>.md`（模板见 `docs/ai/tasks/T000-template.md`）。
> 状态：TODO → READY → IN_PROGRESS → REVIEW → DONE；另有 BLOCKED、CHANGES_REQUESTED。

| ID | 标题 | 状态 | 依赖 | 建议工具 | 执行者 | 审核者 |
|---|---|---|---|---|---|---|
| T001 | 第二阶段：PRD 与知识点体系（PRD v0.2 已复审） | CHANGES_REQUESTED | 无 | Claude | Claude | Codex / 用户 |
| T002 | 审核五上数学知识点（36 条初稿 → 41 条修订版） | DONE | 无 | 用户 | 用户 / Antigravity | Antigravity / 用户 |
| T003 | 第三阶段：信息架构与核心流程细化 | BLOCKED（依赖 T001；草稿在 task/T003） | T001 | Claude / Codex | Claude | 用户 |
| T004 | 新旧教材一至四年级数学对比，标注“可能未学过”的前置知识点 | TODO | T002 | Claude / Codex | | 用户 |

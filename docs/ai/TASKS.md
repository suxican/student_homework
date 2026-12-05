# 任务总表

> 任务记录。每个任务的详情放在 `docs/ai/tasks/<ID>.md`（模板见 `docs/ai/tasks/T000-template.md`）。
> 状态：TODO → READY → IN_PROGRESS → REVIEW → DONE；另有 BLOCKED、CHANGES_REQUESTED。

| ID | 标题 | 状态 | 依赖 | 建议工具 | 执行者 | 审核者 |
|---|---|---|---|---|---|---|
| T001 | 第二阶段：PRD 与知识点体系（按用户决定以 v0.5 结项） | DONE | 无 | Claude | Claude | Codex / 用户 |
| T002 | 审核五上数学知识点（36 条初稿 → 41 条修订版） | DONE | 无 | 用户 | 用户 / Antigravity | Antigravity / 用户 |
| T003 | 第三阶段：信息架构与核心流程细化 | DONE | T001 | Claude / Codex | Antigravity | 用户 |
| T004 | 新旧教材一至四年级数学对比，标注“可能未学过”的前置知识点 | DONE | T002 | Claude / Codex | Codex | Claude / 用户 |
| T005 | 第四阶段：技术选型与架构设计（docs/06） | DONE | T003 | Claude / Codex | Claude | Codex（用户决定以 v0.4 合并） |
| T006 | 第四阶段：AI 模型接入设计（docs/09） | DONE | T003 | Codex / Claude | Codex | Claude |
| T007 | 第四阶段：知识掌握度算法设计（docs/11） | DONE | T003 | Claude | Claude | Codex（两轮）/ Claude 终审（用户授权） |
| T008 | 第四阶段：AI 出题与质量校验设计（docs/12） | DONE | T003 | Codex / Claude | Codex | Claude |
| T009 | 第四阶段遗留对齐：docs/06 v0.5、docs/05、docs/09 | DONE | 无 | Claude / Codex | Codex | Claude |
| T010 | 第五阶段 docs/07-A：账号档案、教材知识点、识别、错题 | DONE | 无 | Codex / Claude | Antigravity / Claude（接手完成） | Claude（两轮复审 + 用户授权终审） |
| T011 | 第五阶段 docs/07-B：练习与作答、掌握度、复习 | DONE | 无 | Claude | Claude | Antigravity（初审，退回修改）/ Claude（复审） |
| T012 | 第五阶段 docs/07-C：横切、AI、题库出题、报告、打印、运维 | DONE | T009 | Codex / Claude | Codex | Claude（审核通过，已合并到 main，合并提交 245bade） |
| T013 | 第五阶段 docs/08-A：公共、学生端、家长端 API | DONE（已合并 cba927c） | T010、T011、T012 | Codex / Claude | | |
| T014 | 第五阶段 docs/08-B：管理端 API | DONE（已合并 25b45c9；用户 2026-12-05 指示第 3 轮修订后不再复审） | T010、T011、T012 | Codex / Claude | Claude | Codex（三轮，用户定版） |
| T015 | 第五阶段收口：docs/08 §2/§19 汇总与 docs/06、07、09 对接 | DONE（已合并 534dad2；未独立复审，待用户验收第五阶段） | T013、T014 | Claude | Claude | |
| T016 | 第六阶段：视觉与组件规范、公式与分数输入、原型共用样式 | DONE（已合并 8a60bf1） | 无 | Claude | Claude | Antigravity |
| T017 | 第六阶段：学生端页面线框与原型 | DONE（已合并 386034c） | T016 | Antigravity / Claude | Antigravity | Claude |
| T018 | 第六阶段：家长端工作台、待办与审核、我的 | DONE（已合并 fcfa47c） | T016 | Codex / Claude | Codex | Claude |
| T019 | 第六阶段：家长端学情、改判与打印 | DONE（已合并 053772a） | T016 | Claude | Antigravity | Claude |
| T020 | 第六阶段：管理端与公共页面 | DONE（已合并 892f739） | T016 | Codex | Codex | Claude |
| T021 | 第六阶段收口：原型索引、接口覆盖与跨任务事项 | DONE | T016～T020 | Claude | | 用户 |
| T022 | 第七阶段：开发卡——工程基础、横切与运维（docs/14 §3，D8-001～099） | DONE | 无 | Claude | Claude | Codex |
| T023 | 第七阶段：开发卡——后端 A（profile、curriculum、ai、recognition、mistakes；docs/14 §4） | DONE | 无 | Codex | Codex | Claude |
| T024 | 第七阶段：开发卡——后端 B（mathcheck、generation、practice、mastery、review、report、printing；docs/14 §5） | DONE | 无 | Claude | Cursor | Claude |
| T025 | 第七阶段：开发卡——前端（web、admin、共享包；docs/14 §6） | DONE | 无 | Codex / Antigravity | Antigravity | Claude |
| T026 | 第七阶段：设计补漏（docs/04、05、07、08、12 遗留项） | DONE | 无 | Codex | | Claude |
| T027 | 第七阶段收口：D9/D10 开发卡、依赖图、里程碑、覆盖对照、第一批任务 | REVIEW | T022～T026 | Claude | | 用户 |

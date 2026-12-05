# HANDOFF — 当前状态

> 每次会话结束时覆盖写本文件。历史看 git log 和任务记录。

- **更新时间**：2026-12-04
- **更新者**：Claude（Sonnet 5.5，按用户授权接手完成 T010）
- **当前分支**：`task/T010`（worktree `D:\codespace\student_homework-T010`）。**T010 已 DONE，实现与审核记录都在 `task/T010`，尚未合并到 `main`，待用户决定是否合并**；`main` 上的 HANDOFF 仍显示 T010 为 READY，以本文件为准。

## 任务状态

| ID | 标题 | 状态 | 依赖 |
|---|---|---|---|
| T001～T008 | 第二～四阶段 | DONE（第四阶段用户 2026-12-04 验收） | — |
| T009 | 第四阶段遗留对齐：docs/06 v0.5、docs/05 v0.4、docs/09 | DONE（Claude 审核通过，已合并到 main，合并提交 5b3c5c2；无 P0/P1，P2/P3 意见见任务记录） | 无 |
| T010 | docs/07-A：profile、curriculum、recognition、mistakes | DONE（Claude 两轮复审，用户授权接手完成并终审；分支 `task/T010`，待合并；遗留事项见任务记录末节） | 无 |
| T011 | docs/07-B：practice、mastery、review | DONE（Antigravity 初审退回，修订后 Claude 复审通过，已合并到 main，合并提交 335364e；跨任务事项见任务记录） | 无 |
| T012 | docs/07-C：core、ai、generation、report、printing、ops | READY | T009 |
| T013 | docs/08-A：公共、学生端、家长端 API | TODO | T010～T012 |
| T014 | docs/08-B：管理端 API | TODO | T010～T012 |

## 下一步

1. **用户决定是否把 `task/T010` 合并到 `main`**（合并提交需用户确认；已合入 main 至 `d1bb30d`，应无冲突）。
2. **合并时须拍板或处理**（详见 `docs/ai/tasks/T010.md` 跨任务事项第 2 条与末节）：重复拍入同一错题是否在 `derive_card` 里按 `Again` 入卡片（main 上 T011 §9.8 已按“是”写，用 `event_seq ≥ 2`，T010 对应字段是 `occurrence_no`；需 docs/11 §7.5 版本号与回归，docs/05 §1.2 决定 `mastered → active`）；回流引用 `answer_records`、`practice_slots` 用外键（T011 两表补 `UNIQUE (id, student_id)`）还是弱引用（T010 去掉这些外键）；docs/05 §1.2 补 `mastered → revoked`；统一 `evidence_id` 写法与事件名。
3. **T012**：已 READY，可由 Codex 在 `D:\codespace\student_homework-T012` 执行（与 T010 无文件冲突）。
4. docs/07 三部分（T010～T012）合并后，T013、T014 设 READY 并行执行。
5. 合并者职责：更新 docs/07 §2/§16、docs/08 §2/§19 汇总，处理各任务“跨任务事项”，追加 DECISIONS.md 与 0001 索引（0006～0011），更新 PROGRESS/HANDOFF/TASKS。

## 需要用户决定

- Embedding 选型（影响 `vector(D_EMB)` 维度；T012 用参数占位，不阻塞）。
- 学生是否可以确认自己上传的错题（T003 遗留；T010/T013 按默认口径设计成开关）。
- docs/06 §8 四项许可证问题（不阻塞本阶段）。

## 验证

- 本次只写规划文档：新增方案、T009～T014 任务记录，docs/07、docs/08 改为分节骨架并写入 §1 总则。未运行应用或测试；已跑 `git diff --check`。
- docs/07 §1 与 docs/08 §1 新增的约定（枚举用 text+CHECK、游标分页、`Idempotency-Key`、`revision` 乐观并发等）属规划决定，已随方案由用户确认（2026-12-04）。
- `docs/.obsidian/` 是本地未跟踪目录，不要提交。

## 先读这些

- `docs/ai/plans/第五阶段-数据库与API设计.md`、自己任务的 `docs/ai/tasks/T0xx.md`
- `docs/07-数据库设计.md` §1、`docs/08-API接口设计.md` §1
- `docs/06` v0.4、`docs/11` v0.1、`docs/05` v0.3、`DECISIONS.md`

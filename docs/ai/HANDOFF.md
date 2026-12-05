# HANDOFF — 当前状态

> 每次会话结束时覆盖写本文件。历史看 git log 和任务记录。

- **更新时间**：2026-12-04
- **更新者**：Claude（Sonnet 5.5，审核 T009 并按用户指示合并到 main）
- **当前分支**：`main`（未推送远程）。已建好 worktree：`D:\codespace\student_homework-T009`、`-T010`、`-T011`（分支 `task/T009`～`T011`，均含 READY 状态提交）。

## 任务状态

| ID | 标题 | 状态 | 依赖 |
|---|---|---|---|
| T001～T008 | 第二～四阶段 | DONE（第四阶段用户 2026-12-04 验收） | — |
| T009 | 第四阶段遗留对齐：docs/06 v0.5、docs/05 v0.4、docs/09 | DONE（Claude 审核通过，已合并到 main，合并提交 5b3c5c2；无 P0/P1，P2/P3 意见见任务记录） | 无 |
| T010 | docs/07-A：profile、curriculum、recognition、mistakes | READY | 无 |
| T011 | docs/07-B：practice、mastery、review | READY | 无 |
| T012 | docs/07-C：core、ai、generation、report、printing、ops | READY | T009 |
| T013 | docs/08-A：公共、学生端、家长端 API | TODO | T010～T012 |
| T014 | docs/08-B：管理端 API | TODO | T010～T012 |

## 下一步

1. **分派执行 T009、T010、T011（已 READY，可并行）**。给执行者的提示词：
   - 「读 AGENTS.md，按执行剧本做任务 T009（目录 D:\codespace\student_homework-T009，分支 task/T009）」
   - 「读 AGENTS.md，按执行剧本做任务 T010（目录 D:\codespace\student_homework-T010，分支 task/T010）」
   - 「读 AGENTS.md，按执行剧本做任务 T011（目录 D:\codespace\student_homework-T011，分支 task/T011）」
   建议：T009 给 Claude 或 Codex，T010 给 Codex，T011 给 Claude；审核换另一个工具。
2. **T009 已合并，T012 已设 READY**（用户确认；worktree `D:\codespace\student_homework-T012`，分支 `task/T012`，提示词：「读 AGENTS.md，按执行剧本做任务 T012（目录 D:\codespace\student_homework-T012，分支 task/T012）」，建议给 Codex）。T010、T011 已到 REVIEW 阶段的话，先审核。合并者另需：0006 状态改“已采纳”、DECISIONS.md 与 0001 索引、对齐 docs/11 §2.2/§7.5/§8.3（见 T009 跨任务事项）。T009 的 P2 意见（docs/16 挂载划分、维护标记类型等）留给 docs/16。
3. docs/07 三部分（T010～T012）合并后，T013、T014 设 READY 并行执行。
4. 合并者职责：更新 docs/07 §2/§16、docs/08 §2/§19 汇总，处理各任务“跨任务事项”，追加 DECISIONS.md 与 0001 索引（0006～0011），更新 PROGRESS/HANDOFF/TASKS。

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

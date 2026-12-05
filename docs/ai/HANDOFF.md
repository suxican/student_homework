# HANDOFF — 当前状态

> 每次会话结束时覆盖写本文件。历史看 git log 和任务记录。

- **更新时间**：2026-12-04
- **更新者**：Claude（Sonnet 5.5，T010 第二轮复审，结论 CHANGES_REQUESTED）
- **当前分支**：`task/T010`（worktree `D:\codespace\student_homework-T010`，最新提交见 `git log`）。**T010 的实现与两轮审核记录都在 `task/T010`，尚未合并到 `main`；`main` 上的 HANDOFF 仍显示 T010 为 READY，以本文件和 `docs/ai/tasks/T010.md` 为准。** T011 已合并到 main（`docs/07 §7～§9` 在 main 上已有内容）。

## 任务状态

| ID | 标题 | 状态 | 依赖 |
|---|---|---|---|
| T001～T008 | 第二～四阶段 | DONE（第四阶段用户 2026-12-04 验收） | — |
| T009 | 第四阶段遗留对齐：docs/06 v0.5、docs/05 v0.4、docs/09 | DONE（Claude 审核通过，已合并到 main，合并提交 5b3c5c2；无 P0/P1，P2/P3 意见见任务记录） | 无 |
| T010 | docs/07-A：profile、curriculum、recognition、mistakes | CHANGES_REQUESTED（Claude 两轮复审：第一轮 3 项 P1 已全部关闭；第二轮剩 1 项 P1、1 项需对接 T011 的 P2，意见在任务记录“审核记录”末节） | 无 |
| T011 | docs/07-B：practice、mastery、review | DONE（Antigravity 初审退回，修订后 Claude 复审通过，已合并到 main，合并提交 335364e；跨任务事项见任务记录） | 无 |
| T012 | docs/07-C：core、ai、generation、report、printing、ops | READY | T009 |
| T013 | docs/08-A：公共、学生端、家长端 API | TODO | T010～T012 |
| T014 | docs/08-B：管理端 API | TODO | T010～T012 |

## 下一步

1. **T010 小幅返工**（目录 `D:\codespace\student_homework-T010`，分支 `task/T010`；执行者 Antigravity 或另一工具）：先 `git merge main`（`CHANGELOG.md`、`HANDOFF.md`、`TASKS.md` 三处文本冲突，保留双方行），再处理第二轮意见：
   - P1：`docs/07 §6.4` 第 1016 行“绑定 `target_mistake_id` 的题位答错不新建回流错题”与 PRD F-PRA-07、docs/05 §1.7、main 上 T011 §7.9 相反，改成与 T011 §7.9 一致（仅原错题题位不再回流第二条）；
   - P2-1：把跨任务事项第 2 条改成“给合并者的对接清单”（`event_seq ≥ 2` 重复拍入规则、回流外键取舍、`mastered → revoked` 与题目下架、证据标识写法、事件名、原错题只读 DTO），不必改 T011 章节；
   - 修改后**先提交**再置 REVIEW。提示词：「读 AGENTS.md，按执行剧本继续做任务 T010（修改意见见任务记录“审核记录”最后一节）」。
2. **需规划者或用户拍板**（合并 T010 前）：重复拍入同一错题是否在 `derive_card` 里按 `Again` 入卡片（改变 docs/11 §7.5，需版本号与回归用例；main 上 T011 §9.8 已按“是”写）；回流错题对 `answer_records`、`practice_slots` 用弱引用还是复合外键；docs/05 §1.2 补 `mastered → revoked`。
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

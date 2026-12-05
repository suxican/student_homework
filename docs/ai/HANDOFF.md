# HANDOFF — 当前状态

> 每次会话结束时覆盖写本文件。历史看 git log 和任务记录。

- **更新时间**：2026-12-04
- **更新者**：Claude（Sonnet 5.5，审核 T010 第一轮，结论 CHANGES_REQUESTED）
- **当前分支**：`task/T010`（worktree `D:\codespace\student_homework-T010`）。**T010 的实现与审核记录都在 `task/T010`，尚未合并到 `main`；本 HANDOFF 只在该分支更新，`main` 上的 HANDOFF 仍显示 T010 为 READY，以本文件和任务记录为准。** 其余 worktree：`-T009`（已合并，可删）、`-T011`。

## 任务状态

| ID | 标题 | 状态 | 依赖 |
|---|---|---|---|
| T001～T008 | 第二～四阶段 | DONE（第四阶段用户 2026-12-04 验收） | — |
| T009 | 第四阶段遗留对齐：docs/06 v0.5、docs/05 v0.4、docs/09 | DONE（Claude 审核通过，已合并到 main，合并提交 5b3c5c2；无 P0/P1，P2/P3 意见见任务记录） | 无 |
| T010 | docs/07-A：profile、curriculum、recognition、mistakes | CHANGES_REQUESTED（Claude 第一轮审核，3 项 P1、9 项 P2，意见在 `docs/ai/tasks/T010.md` “审核记录”） | 无 |
| T011 | docs/07-B：practice、mastery、review | READY | 无 |
| T012 | docs/07-C：core、ai、generation、report、printing、ops | TODO | T009 |
| T013 | docs/08-A：公共、学生端、家长端 API | TODO | T010～T012 |
| T014 | docs/08-B：管理端 API | TODO | T010～T012 |

## 下一步

1. **返工 T010**（执行者 Antigravity 或另一工具；目录 `D:\codespace\student_homework-T010`，分支 `task/T010`）：先 `git merge main`（仅 CHANGELOG 会有文本冲突，保留两行），再按任务记录“审核记录”处理 3 项 P1：
   - P1-1：`mistakes.revision` 拆出内容版本 `content_revision`，打印确认与 CHECK 改用它；
   - P1-2：错误事件粒度（新增“出错动作”标识，`event_seq`/`error_event_count`/反复出错按动作去重）；
   - P1-3：`image_dispatches` 增加传输失败与“可能已发出”的表示，放宽两条 CHECK。
   尽量一并处理 P2（含给 T011 的跨任务事项第 2 条要随 P1-1、P1-2 改写），更新执行记录后重新置 REVIEW。提示词：「读 AGENTS.md，按执行剧本继续做任务 T010（修改意见见任务记录审核记录）」。
2. **T011** 已 READY（`D:\codespace\student_homework-T011`）：执行者按执行剧本做；若 T010 的 P1-1、P1-2 改变口径，T011 的 `mastery_evidence`、`review_cards` 需随之对齐，合并者留意。
3. T009 已合并（合并提交 `5b3c5c2`）。T012 可设为 READY（需规划者或用户确认；`ai-kit task new T012` 建 worktree 后在其中改状态并提交）。合并者另需：0006 状态改“已采纳”、DECISIONS.md 与 0001 索引、对齐 docs/11 §2.2/§7.5/§8.3（见 T009 跨任务事项）；T010 P2-6 另提出 docs/05 §1.2 两条状态转移与 docs/11 §7.5 重复拍入口径需登记。
4. docs/07 三部分（T010～T012）合并后，T013、T014 设 READY 并行执行。
5. 合并者职责：更新 docs/07 §2/§16、docs/08 §2/§19 汇总，处理各任务“跨任务事项”，追加 DECISIONS.md 与 0001 索引（0006～0011），更新 PROGRESS/HANDOFF/TASKS。

## 需要用户决定

- Embedding 选型（影响 `vector(D_EMB)` 维度；T012 用参数占位，不阻塞）。
- 学生是否可以确认自己上传的错题（T003 遗留；T010/T013 按默认口径设计成开关）。
- docs/06 §8 四项许可证问题（不阻塞本阶段）。

## 验证

- 本次审核 T010：`git diff --check main...task/T010` 退出码 0；`git diff --name-only` 仅 4 个允许范围内文件；用一次性脚本核对 §3～§6 的表名、六要素、学生表级联、`REFERENCES` 目标，并对照 docs/05、docs/06 v0.5、docs/09、docs/11、种子文件；`git merge-tree` 试合并只有 CHANGELOG 冲突。未能做 PostgreSQL 实际建表与级联删除（本机无 PostgreSQL、Docker）。无业务代码，未运行应用测试。
- docs/07 §1 与 docs/08 §1 新增的约定（枚举用 text+CHECK、游标分页、`Idempotency-Key`、`revision` 乐观并发等）属规划决定，已随方案由用户确认（2026-12-04）。
- `docs/.obsidian/` 是本地未跟踪目录，不要提交。

## 先读这些

- `docs/ai/plans/第五阶段-数据库与API设计.md`、自己任务的 `docs/ai/tasks/T0xx.md`
- `docs/07-数据库设计.md` §1、`docs/08-API接口设计.md` §1
- `docs/06` v0.4、`docs/11` v0.1、`docs/05` v0.3、`DECISIONS.md`

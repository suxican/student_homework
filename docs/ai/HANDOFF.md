# HANDOFF — 当前状态

> 每次会话结束时覆盖写本文件。历史看 git log 和任务记录。

- **更新时间**：2026-12-04
- **更新者**：Claude（Sonnet 5.5，按用户指示把 T012 合并到 main）
- **当前分支**：`main`（未推送远程）。T012 已合并（合并提交 `245bade`）。worktree `D:\codespace\student_homework-T009/T010/T011/T012` 与分支 `task/T009～T012` 仍保留，删除需用户授权。

## 任务状态

| ID | 标题 | 状态 | 依赖 |
|---|---|---|---|
| T001～T008 | 第二～四阶段 | DONE（第四阶段用户 2026-12-04 验收） | — |
| T009 | 第四阶段遗留对齐：docs/06 v0.5、docs/05 v0.4、docs/09 | DONE（已合并，5b3c5c2） | 无 |
| T010 | docs/07-A：profile、curriculum、recognition、mistakes | DONE（已合并，73d9989；遗留事项见任务记录末节） | 无 |
| T011 | docs/07-B：practice、mastery、review | DONE（已合并，335364e；跨任务事项见任务记录） | 无 |
| T012 | docs/07-C：core、ai、generation、report、printing、ops | DONE（Codex 执行，Claude 审核通过，无 P0/P1，2 项 P2、6 项 P3；已合并，245bade） | T009 |
| T013 | docs/08-A：公共、学生端、家长端 API | TODO | T010～T012 |
| T014 | docs/08-B：管理端 API | TODO | T010～T012 |

docs/07 三部分（§3～§15）已全部在 main，共约 100 张表；§2 汇总、§16 隔离与级联清单、§17 迁移策略仍是骨架。

## 下一步

1. **合并者收口（T013/T014 设 READY 前建议先做，需用户或规划者确认后再改状态）**：
   - docs/07 §2 表归属总表、§16 学生数据表/系统表/三个不级联控制表清单；§1.1/§1.2 补两条约定：学生数据表之间外键用 `NO ACTION`、只有到 `students` 是 `CASCADE`；AI 追溯约定增加系统教材草拟例外（走 `ai_system_calls`）。
   - **T010 对齐 T012**：main 上 `kp_drafts.ai_call_id`（NOT NULL，`RESTRICT`）与在线草拟生成的 `knowledge_point_versions.ai_call_id` 改指 `ai_system_calls(id)`。
   - **T011 补键**：`answer_records` 加 `UNIQUE (id, student_id)`（T010 `mistakes.source_answer_record_id` 与 T012 `diagnosis_evidence` 的复合外键都要）；复合键列序统一（T010/T011 写 `(id, student_id)`，T012 写 `(student_id, id)`，功能等价）。
   - 事件名对齐：T009 已定掌握度证据事件为 `MistakeConfirmed / MistakeCorrected / MistakeEvidenceWithdrawn`，T010/T011 的 `MistakeActivated`、`MistakeErrorRecorded` 等需与之区分，避免同一错误重复记证据。
   - DECISIONS.md 追加 0006～0009 并更新 `docs/ai/decisions/0001-*` 索引；T013、T014 完成后再追加 0010、0011。
   - T012 审核记录的 P2-1（`questions.public_question_id`、`question_versions.public_question_version_id` 缺反查索引）与 P2-2（§14.4 “撤销发布”时 `artifacts` 行的落点）建议顺手补进 docs/07，或记入第八阶段待办。
2. **仍待拍板（来自 T010 遗留）**：重复拍入同一错题是否按 `Again` 入卡片（T011 §9.8 已按“是”，用 `event_seq ≥ 2`；T010 字段为 `occurrence_no`；需 docs/11 §7.5 版本号与回归，docs/05 §1.2 决定 `mastered → active`）；回流引用 `answer_records`、`practice_slots` 用外键还是弱引用；docs/05 §1.2 补 `mastered → revoked`；统一 `evidence_id` 写法。详见 `docs/ai/tasks/T010.md` 跨任务事项第 2 条与末节。
3. 收口并确认后，T013、T014 设 READY，并行执行（T013：docs/08 §3～§12；T014：§13～§18）。

## 需要用户决定

- Embedding 选型（影响 `vector(D_EMB)` 维度；T012 用占位并写了换模型迁移方式，不阻塞）。
- 学生是否可以确认自己上传的错题（T003 遗留；T010/T013 按默认口径设计成开关）。
- docs/06 §8 四项许可证问题（不阻塞本阶段）。
- 是否授权清理已合并的 `task/T009～T012` 分支与 worktree。

## 验证

- 本阶段全是设计文档，未运行应用或测试。T012 审核时跑了 `git diff --check main...HEAD`、`git diff --name-only main...HEAD`，并用自写脚本核对了 53 张表、27 张学生表、3 张控制例外与 6 张 ER 图；Mermaid 未渲染，数据库迁移与删除/还原演练留到第八、十阶段（用同时含全部互引记录的样本验证整档级联）。
- 合并 T012 时仅 `CHANGELOG.md` 末尾追加行冲突，已保留两侧各一行；合并后未再做全文检查。
- `docs/.obsidian/` 是本地未跟踪目录，不要提交。

## 先读这些

- `docs/ai/plans/第五阶段-数据库与API设计.md`、自己任务的 `docs/ai/tasks/T0xx.md`
- `docs/07-数据库设计.md` §1，以及 `docs/ai/decisions/0006～0009`
- `docs/06` v0.5、`docs/11` v0.1、`docs/05` v0.4、`DECISIONS.md`

# HANDOFF — 当前状态

> 每次会话结束时覆盖写本文件。历史看 git log 和任务记录。

- **更新时间**：2026-12-04
- **更新者**：Claude（Sonnet 5.5，按用户指示完成 docs/07 收口并把 T013、T014 设为 READY）
- **当前分支**：`main`（未推送远程）。`task/T009～T012` 的分支与 worktree 已按用户授权删除（均已合并）。`task/T013` 已合并（worktree `D:\codespace\student_homework-T013` 与分支待用户授权后删除）。进行中：`task/T014`（worktree `D:\codespace\student_homework-T014`，已有执行会话）。

## 任务状态

| ID | 标题 | 状态 | 依赖 |
|---|---|---|---|
| T001～T008 | 第二～四阶段 | DONE（第四阶段用户 2026-12-04 验收） | — |
| T009 | 第四阶段遗留对齐 | DONE（已合并） | 无 |
| T010 | docs/07-A：profile、curriculum、recognition、mistakes | DONE（已合并） | 无 |
| T011 | docs/07-B：practice、mastery、review | DONE（已合并） | 无 |
| T012 | docs/07-C：core、ai、generation、report、printing、ops | DONE（已合并，245bade；P3 意见留给第八阶段） | T009 |
| T013 | docs/08-A：公共、学生端、家长端 API | DONE（已合并，cba927c；P2/P3 意见见任务记录） | T010～T012 |
| T014 | docs/08-B：管理端 API | **READY** | T010～T012 |

docs/07 已是 v0.1：101 张表（学生数据表 60、不级联控制表 3、系统表 38），§1、§2、§16、§17 已汇总，决策 ADR-015～018 已写入 DECISIONS.md。

## 下一步

1. **T013 与 T014 可并行执行**（各自 `ai-kit task new`，开始前 `git merge main`）。T013：docs/08 §3～§12（`/auth`、`/setup`、`/me`、`/jobs`、`/files`、`/students/{id}/*`，对应 P-C、P-S、P-P 页面）；T014：§13～§18（`/admin/*`，对应 P-A01～A18）。读 `docs/ai/plans/第五阶段-数据库与API设计.md` §2、§4、§6 与 docs/08 §1。
2. **API 设计要用到的 docs/07 约定**：错题证据事件只有 `MistakeConfirmed / MistakeCorrected / MistakeEvidenceWithdrawn` 三条（§10.15）；作业轮询经作业类型注册读取该生作业，删除/还原用管理员控制视图，下载要再检查工件就绪与当前题单资格（§10.13、§14.4）；`GET` 今日清单有写库副作用（T011 跨任务事项 API 第 4 条）要写明；家长单记录 AI 追溯归 T013，管理端全局日志归 T014。
3. **仍待拍板（T010 遗留，不阻塞 T013/T014 起步，但会影响表与算法版本）**：重复拍入同一错题是否按 `Again` 入卡片（T011 §9.8 已按“是”，用 `event_seq ≥ 2`；T010 字段为 `occurrence_no`；需 docs/11 §7.5 版本号与回归，docs/05 §1.2 决定 `mastered → active`）；回流引用 `answer_records`、`practice_slots` 用外键还是弱引用（`answer_records`、`practice_slots` 现已补 `UNIQUE (id, student_id)`）；docs/05 §1.2 补 `mastered → revoked`；统一 docs/11 §2.2 的 `evidence_id` 写法（docs/07 内已确认两种写法等价）。详见 `docs/ai/tasks/T010.md` 跨任务事项第 2 条与末节。
4. T012 审核的 P3-1～P3-6（`is_artifact_ready` 冗余、`purge_requests` 的 state/step 对照、outbox 保留期、简写表核对、pgvector 过滤、脚本可复现）留给第八阶段，见 `docs/ai/tasks/T012.md`。

## 需要用户决定

- Embedding 选型（影响 `vector(D_EMB)` 维度；已写明换模型迁移方式，不阻塞）。
- 学生是否可以确认自己上传的错题（T003 遗留；T010/T013 按默认口径设计成开关）。
- docs/06 §8 四项许可证问题（不阻塞本阶段）。

## 验证

- 本阶段全是设计文档，未运行应用或测试。本次收口跑了 `git diff --check`（无告警）；用脚本复核 docs/07 §2 总表分类为 学生 60 / 控制 3 / 系统 38，共 101，与 §16 清单一致。
- Mermaid 未渲染，数据库迁移与删除/还原演练留到第八、十阶段（§16.4 已列测试清单）。
- `docs/.obsidian/` 是本地未跟踪目录，不要提交。

## 先读这些

- `docs/ai/plans/第五阶段-数据库与API设计.md`、自己任务的 `docs/ai/tasks/T0xx.md`
- `docs/07-数据库设计.md` §1、§2、§16，以及 `docs/ai/decisions/0006～0009`
- `docs/06` v0.5、`docs/11` v0.1、`docs/05` v0.4、`DECISIONS.md`

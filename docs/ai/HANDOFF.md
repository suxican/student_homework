# HANDOFF — 当前状态

> 每次会话结束时**覆盖写**本文件，只保留最新状态。历史看 git log 和任务记录。

- **更新时间**：2026-12-04
- **更新者**：Claude
- **当前分支**：`main`（已合入 `task/T003`；第四阶段规划已提交，未推送）。

## 任务状态

| ID | 标题 | 状态 | 位置 |
|---|---|---|---|
| T001 | 第二阶段：PRD v0.5 | DONE | main |
| T002 | 五上数学知识点 41 条 | DONE | main |
| T003 | 第三阶段：信息架构与核心流程（docs/04、05、13 v0.3） | DONE（用户确认后已合入 main） | main |
| T004 | 新旧教材前置知识点对照 | DONE | main |
| T005 | 第四阶段：docs/06 技术选型与架构 | TODO | 待建 task/T005 |
| T006 | 第四阶段：docs/09 AI 模型接入 | TODO | 待建 task/T006 |
| T007 | 第四阶段：docs/11 掌握度算法 | TODO | 待建 task/T007 |
| T008 | 第四阶段：docs/12 AI 出题与校验 | TODO | 待建 task/T008 |

## 下一步

1. **等用户确认第四阶段方案**（`docs/ai/plans/第四阶段-技术选型与架构设计.md`）。确认后由规划者或用户把 T005～T008 设为 READY：在主目录运行 `ai-kit task new <ID>` 建 worktree，**在该 worktree 内**把任务状态改为 READY 并提交。
2. 执行者提示词：「读 AGENTS.md，按执行剧本做任务 <ID>（目录 ../student_homework-<ID>，分支 task/<ID>）」。四个任务文件不重叠，可并行；**执行者不改 TASKS.md、HANDOFF.md、PROGRESS.md、DECISIONS.md**（方案第 2 节），合并时由审核者统一更新，避免上次的冲突。
3. 执行中会提出两项待用户决定：FSRS Easy 是否用耗时（T007）、Embedding 选型（T006）；另有 T003 遗留的学生确认自传错题权限。
4. 承接项已写进各任务：docs/05 §4 归第四阶段的三行分别由 T006、T007、T008 落地；图形/表格配图验收留 docs/15。

## 风险与未解决问题

- 合入 main 的 Mermaid 状态图未实际渲染，建议在 Obsidian/GitHub 预览一次。
- `docs/.obsidian/` 为本地未跟踪目录，请勿提交；教材电子版在 `docs/教材电子版/`（已忽略，不得提交）。
- 新四下正式课时仍待教材核页；DeepSeek 图片识别对手写、竖式的准确率未实测。
- 本地分支 `task/T003`、`task/T004` 已合并，未删除（删除需用户授权）。

## 先读这些

- `PROGRESS.md`、`DECISIONS.md`（ADR-001～010）
- `docs/03-产品需求文档PRD.md`（v0.5）、`docs/04`、`docs/05`、`docs/13`（v0.3）

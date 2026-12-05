# HANDOFF — 当前状态

> 每次会话结束时**覆盖写**本文件，只保留最新状态。历史看 git log 和任务记录。

- **更新时间**：2026-12-04
- **更新者**：Claude（Opus 5.5，审核者）
- **当前分支**：`main`。用户确认后已合入 `task/T006`、`task/T008`，未推送远程。

## 任务状态

| ID | 标题 | 状态 | 位置 |
|---|---|---|---|
| T001～T004 | 第二、三阶段及知识点对照 | DONE | main |
| T005 | 第四阶段：docs/06 技术选型与架构 | 以 task/T005 分支上的任务记录为准 | task/T005 |
| T006 | 第四阶段：docs/09 AI 模型接入 | DONE（Codex 执行，Claude 审核，已合入 main） | main |
| T007 | 第四阶段：docs/11 掌握度算法 | 以 task/T007 分支上的任务记录为准 | task/T007 |
| T008 | 第四阶段：docs/12 AI 出题与校验 | DONE（Codex 执行，Claude 审核，已合入 main） | main |

## 下一步

1. 审核 T005、T007（按审核剧本，各在自己的 worktree 中进行）。每项合并时同步更新 DECISIONS.md、0001 索引、TASKS.md、PROGRESS.md，并与 docs/09 核对：场景名、`image_gate` 回调方向（recognition 提供、ai 调用）、`prompt_paused`、审题模型与出题模型不同。
2. 合并其他分支时如果 HANDOFF、TASKS、PROGRESS 冲突，以 main 最新内容为基础，再补上本分支的变化。
3. 可选：修订 docs/09 的 4 条 P2、1 条 P3（见 `docs/ai/tasks/T006.md`）和 docs/12 的 2 条 P2、3 条 P3（见 `docs/ai/tasks/T008.md`）。

## 需要用户决定

- Embedding 选型（建议先测百炼 `text-embedding-v4`，对照本地 `bge-small-zh-v1.5`）。
- FSRS Easy 是否使用耗时（T007）。
- 学生是否可以确认自己上传的错题（T003 遗留）。

## 风险与未解决问题

- 审核环境无法访问 DeepSeek 文档站，docs/09 中 DeepSeek 两个引用未能重新核对；第九阶段接入前须以官方模型列表确认。
- `docs/.obsidian/` 是本地未跟踪目录，不要提交；教材电子版放在 `docs/教材电子版/`（已忽略）。
- 本地分支 `task/T003`、`task/T004`、`task/T006`、`task/T008` 已合并但未删除；worktree `../student_homework-T006`、`../student_homework-T008` 仍保留（删除需要用户授权）。

## 先读这些

- `PROGRESS.md`、`DECISIONS.md`（ADR-001～012）
- `docs/ai/plans/第四阶段-技术选型与架构设计.md`、`docs/09-AI模型接入设计.md` v0.1、`docs/12-AI出题与质量校验设计.md` v0.1

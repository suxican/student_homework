# HANDOFF — 当前状态

> 每次会话结束时**覆盖写**本文件，只保留最新状态。历史看 git log 和任务记录。

- **更新时间**：2026-12-04
- **更新者**：Claude（Opus 5.5，审核者）
- **当前分支**：`task/T006`（worktree `../student_homework-T006`）。T006 的实现和审核记录都在这个分支，**还没有合并到 main**。

## 任务状态

| ID | 标题 | 状态 | 位置 |
|---|---|---|---|
| T001～T004 | 第二、三阶段及知识点对照 | DONE | main |
| T005 | 第四阶段：docs/06 技术选型与架构 | 见 task/T005 | task/T005 |
| T006 | 第四阶段：docs/09 AI 模型接入 | **DONE**（Codex 执行，Claude 审核通过，无 P0/P1；待用户决定是否合并） | task/T006 |
| T007 | 第四阶段：docs/11 掌握度算法 | 见 task/T007 | task/T007 |
| T008 | 第四阶段：docs/12 AI 出题与校验 | 见 task/T008 | task/T008 |

> main 上的 TASKS.md 仍显示 T005～T008 为 TODO；按第四阶段方案第 2 节，合并时由审核者统一更新。

## 下一步

1. **用户决定是否把 `task/T006` 合并到 main**。合并时由审核者做以下几件事：0003 改为“已采纳”，并追加到 DECISIONS.md 和 `docs/ai/decisions/0001-技术决策索引.md`；更新 TASKS.md 的 T006 行；在 PROGRESS.md“待确认”中加入 Embedding 选型；与 T005、T008 交叉核对名称（见 `docs/ai/tasks/T006.md` 审核记录末尾）。
2. 审核留下 4 条 P2、1 条 P3（见 T006 审核记录），不阻塞合并，可在第五阶段前顺手修订 docs/09。
3. 待用户决定：Embedding 选型（建议先测百炼 `text-embedding-v4`，对照本地 `bge-small-zh-v1.5`）；FSRS Easy 是否使用耗时（T007）；学生是否有权确认自己上传的错题（T003 遗留）。

## 风险与未解决问题

- 审核环境无法访问 DeepSeek 文档站，docs/09 中 DeepSeek 两个引用未能重新核对；第九阶段接入前须以官方模型列表确认。
- 第四阶段四个任务并行，合并顺序可能导致 HANDOFF/TASKS 冲突：本文件取最新内容覆盖即可。
- `docs/.obsidian/` 是主目录中未跟踪的本地目录，不要提交；教材电子版放在 `docs/教材电子版/`（已忽略）。
- 本地分支 `task/T003`、`task/T004` 已合并但未删除（删除需要用户授权）。

## 先读这些

- `docs/ai/plans/第四阶段-技术选型与架构设计.md`
- `docs/ai/tasks/T006.md`（审核记录）、`docs/09-AI模型接入设计.md`
- `PROGRESS.md`、`DECISIONS.md`

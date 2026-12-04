# HANDOFF — 当前状态

> 每次会话结束时**覆盖写**本文件，只保留最新状态。历史看 git log 和任务记录。

- **更新时间**：2026-12-04
- **更新者**：Claude（审核 T003）
- **当前分支**：`task/T003`（已同步 `main` 的 PRD v0.5 与 T002 41 条知识点，T003 交付提交 `b832aac`，未推送、未合入 `main`）。

## 进行中的任务

| ID | 标题 | 状态 | 执行者 | 分支/worktree |
|---|---|---|---|---|
| T001 | 第二阶段：PRD v0.5 按用户决定结项，三项细节转后续 | DONE | Claude（审核：Codex / 用户） | main（已合并） |
| T002 | 审核五上数学知识点（41 条） | DONE | 用户 / Antigravity | main |
| T003 | 第三阶段：信息架构与核心流程细化 | CHANGES_REQUESTED（Claude 审核，2 项 P1） | Antigravity（接续 Claude v0.1 草稿） | task/T003 |
| T004 | 新旧教材一至四年级数学对比，标注“可能未学过”的前置知识点 | TODO（依赖 T002 已满足，可启动） | — | `docs/ai/tasks/T004.md` 目前仅在 `task/T003` 分支，待合入或独立建分支 |

## 下一步

1. **修复 T003 审核意见**（执行者：Antigravity / Codex，在 `task/T003`）：先修 P1——① 家长查看 AI 原始输出不得调用管理端接口（`docs/04` §7、§8、P-A12）；② Question 状态机补“暂停 Prompt 自动发布”的状态落点（`docs/05` §1.3、§2.3）。再按 P2 修正或登记到 PROGRESS“假设/待确认”（学生确认权限收窄、知识点 `draft/pending`、`archived` 范围外状态、`parent_confirmed` 来源口径等）。详见 `docs/ai/tasks/T003.md` 审核记录。
2. 修复后由 Claude/Codex 复审，通过后用户决定是否合入 `main`，再进入第四阶段（`docs/06`、`docs/09`、`docs/11`、`docs/12`）。
3. **并行可选**：规划并执行 T004（新旧教材一至四年级数学对比）。
4. **后续设计承接**：掌握度与 FSRS 口径（连对次数与耗时）留 `docs/11`；图形/表格配图验收与 V1.1 结构化准确率留 `docs/15`。

## 本次交接说明

- **T003 审核（Claude，`task/T003` 的 `aeaad36`）**：独立复跑静态核验，结果与执行者一致（23/23 页面、63 个页面编号、76/76 A 级需求、13/13 BR、6 张状态图、`git diff --check` 通过）；未渲染 Mermaid（无渲染器），建议在 Obsidian/GitHub 预览一次。结论 CHANGES_REQUESTED：2 项 P1、7 项 P2、3 项 P3，审核记录写在 `docs/ai/tasks/T003.md`（分支 `task/T003`，未合并、未推送）。

## 风险与未解决问题

- 当前在 `task/T003` 分支，尚未合入 `main` 且未推送远程；`docs/.obsidian/` 为本地未跟踪目录，请勿提交。
- `docs/ai/tasks/T004.md` 仍只存在于 `task/T003` 分支（继承自前期 `c633143`），T003 合入 `main` 时会一并带入 `main`。
- DeepSeek 图片识别对手写、竖式的准确率未实测；新版五下数学目录 2027 年春季才有。
- 教材电子版在本地 `docs/教材电子版/`（已被 `.gitignore` 忽略，不得提交）。

## 先读这些

- `PROGRESS.md`、`DECISIONS.md`（ADR-001～010）
- `docs/03-产品需求文档PRD.md`（v0.5）、`docs/ai/tasks/T003.md`
- 待审交付物（`task/T003` 分支）：`docs/04-系统功能架构.md`、`docs/05-核心业务流程.md`、`docs/13-UI与交互设计.md`

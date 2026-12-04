# HANDOFF — 当前状态

> 每次会话结束时**覆盖写**本文件，只保留最新状态。历史看 git log 和任务记录。

- **更新时间**：2026-12-04 08:10（UTC-8）
- **更新者**：Claude（claude.ai 会话，Opus 5.5）；合并了 Antigravity 未提交的 T002 审核交接内容
- **当前分支**：task/T001（基于 main 的 init）。另有 task/T003（1 个提交，草稿）。均未推送、未合并。

## 进行中的任务

| ID | 标题 | 状态 | 执行者 | 分支/worktree |
|---|---|---|---|---|
| T001 | PRD 修订为 v0.2 | REVIEW | Claude | task/T001 |
| T002 | 审核五上数学 36 个知识点草稿 | CHANGES_REQUESTED | 用户（审核：Antigravity） | 工作区未提交（docs/ai/tasks/T002.md） |
| T003 | 信息架构与核心流程 | BLOCKED（依赖 T001） | Claude | task/T003 |
| T004 | 新旧教材一至四年级对比 | TODO（依赖 T002） | — | — |

## 下一步

1. **复核 T001**（建议由 Codex 复核，与执行者不同）：对照 docs/03 第 12 节修订记录，确认 8 个评审要点都已回应。用户确认第 11 节的三个默认值（V1.0-a 只按五上验收；AI 原始输出保留 180 天、备份保留 30 天；AI 题冷启动抽检 50 道后按 10%）。
2. **T002**：用户审阅 docs/ai/tasks/T002.md 中 Antigravity 的审核意见（9 项 P1、若干 P2），决定是否新增 / 拆分知识点（商与被除数的大小关系、商的近似数与循环小数拆分、平移求不规则图形面积、含字母式子化简与代入求值、用字母表示规律）以及发布前是否按教学顺序重排编号；确认后可授权 AI 修订 seeds/curriculum/math-rj2024-5a.json 并同步 docs/10。
3. T001 通过后：合并 task/T001 → main；把 T003 改回 IN_PROGRESS，按 PRD v0.2 在 docs/04、docs/05 中补位新增需求（F-PRO-07、F-REC-11、F-GEN-08、F-PRA-10、F-AIC-07、F-OPS-05），再提交审核。

## 本次交接说明

- **Claude 的失误与纠正**：用户说“需求文档已评审”时，Claude 先误以为是评审通过，提前完成了 T003 草稿；随后在 init 提交的 HANDOFF 里看到 Codex 的结论为“建议退回修改”，于是把 T003 改为 BLOCKED（草稿保留在 task/T003），并在 task/T001 上按评审意见修订 PRD 为 v0.2。
- **PRD v0.2**：新增交付口径、账号建立与权限边界、发送前隐私门槛、AI 题发布条件与抽检、人工修改后的证据重放、AI 原始输出追溯、备份还原与删除登记；BR-11～13；补齐 21 条 A 级验收。Python 静态检查：85 条需求编号唯一，A 级无“—”验收。
- **T002 审核（Antigravity，未提交）**：对照电子课本逐条审核 36 条知识点：通过 19、修改后通过 17、驳回 0；9 项 P1（U02-K04/K05/K06、U03 缺商与被除数大小关系、U03-K04 粒度、U04 缺平移求面积、U05 缺省略 1 规则与化简/代入求值/规律、U06-K05 误标“阅读理解”、U07-K02 缺试验数据反推）。详情见 docs/ai/tasks/T002.md。
- 当前仓库没有业务代码，没有运行识别、端到端或还原测试。

## 风险与未解决问题

- 工作区有 Antigravity 未提交的 docs/ai/tasks/T002.md，Claude 未改动也未提交，请用户或 Antigravity 提交。
- 本机 git 没有 user.name / user.email（Claude 的 Linux 环境看不到 Windows 全局配置），Claude 的提交用 `-c` 临时指定作者。
- DeepSeek 图片识别对手写、竖式的准确率未实测；新版五下数学目录 2027 年春季才有。
- 教材电子版在本地 docs/教材电子版/（已被 .gitignore 忽略，不得提交）。

## 需要用户决定

- PRD v0.2 第 11 节三个默认值（见“下一步”第 1 条）。
- T002 的知识点新增 / 拆分与编号重排。

## 先读这些

- PROGRESS.md、DECISIONS.md（ADR-001～010）
- docs/03 第 12 节（修订记录）、docs/ai/tasks/T001.md、docs/ai/tasks/T002.md

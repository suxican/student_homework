# HANDOFF — 当前状态

> 每次会话结束时**覆盖写**本文件，只保留最新状态。历史看 git log 和任务记录。

- **更新时间**：2026-12-04
- **更新者**：Claude
- **当前分支**：task/T001（PRD v0.3）。main 已含 T002（41 条知识点，2f38a9f）；task/T001 基于 init，尚未同步 main。task/T003 为草稿。未推送 task/*。

## 进行中的任务

| ID | 标题 | 状态 | 执行者 | 分支/worktree |
|---|---|---|---|---|
| T001 | PRD v0.3 复核 | REVIEW | Claude（审核：Codex） | task/T001 |
| T002 | 审核五上数学知识点（41 条） | DONE（已在 main） | 用户 / Antigravity | main |
| T003 | 信息架构与核心流程 | BLOCKED（依赖 T001） | Claude | task/T003 |
| T004 | 新旧教材一至四年级对比 | TODO（依赖 T002 已满足，可启动） | — | — |

## 下一步

1. **Codex 复核 PRD v0.3**：对照 docs/ai/tasks/T001.md 里 2 个 P0、3 个 P1 逐项查；第 11 节三个默认值已由用户确认。
2. **用户把任务书原文放入仓库**（如 docs/00-任务书原文.md），用于核验第 4～13 节功能覆盖。
3. T001 通过后：合并 task/T001 → main（会与 T002 在 PROGRESS/CHANGELOG/TASKS/HANDOFF 有文本冲突，需手工合并）；T003 改回 IN_PROGRESS，按 PRD v0.3 补位新增需求，并同步 docs/02 功能表的首发口径。
4. 可并行启动 T004。

## 本次交接说明

- **T001 v0.2 复审（Codex）**：85 条需求编号唯一，72 条 A 级验收栏均有内容。P0 还有图片发送授权和 AI 数学题最终版本的放行问题，复审意见写在 task/T001 的任务记录。T003 继续等待 T001。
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

- PRD v0.2 第 11 节三个默认值：五上首发验收、原始输出与备份保留期限、AI 题抽检比例。
- T002 的知识点新增 / 拆分与编号重排。

## 先读这些

- PROGRESS.md、DECISIONS.md（ADR-001～010）
- docs/03 第 12 节（修订记录）、docs/ai/tasks/T001.md、docs/ai/tasks/T002.md

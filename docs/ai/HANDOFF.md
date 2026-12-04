# HANDOFF — 当前状态

> 每次会话结束时**覆盖写**本文件，只保留最新状态。历史看 git log 和任务记录。

- **更新时间**：2026-12-04
- **更新者**：Claude（复审 T003）
- **当前分支**：`task/T003`（v0.3 修订提交 `48e6539`，已逐条回应 Claude 首轮审核全部 12 项意见，未推送、未合入 `main`）。

## 进行中的任务

| ID | 标题 | 状态 | 执行者 | 分支/worktree |
|---|---|---|---|---|
| T001 | 第二阶段：PRD v0.5 按用户决定结项，三项细节转后续 | DONE | Claude（审核：Codex / 用户） | main（已合并） |
| T002 | 审核五上数学知识点（41 条） | DONE | 用户 / Antigravity | main |
| T003 | 第三阶段：信息架构与核心流程细化 | DONE（Claude 复审通过，待用户决定合入 `main`） | Antigravity（接续 Claude v0.1 草稿） | task/T003 |
| T004 | 新旧教材一至四年级数学对比，标注“可能未学过”的前置知识点 | TODO（依赖 T002 已满足，可启动） | — | `docs/ai/tasks/T004.md` 目前仅在 `task/T003` 分支，待合入或独立建分支 |

## 下一步

1. **T003 已复审通过（DONE）**：实现与审核记录均在 `task/T003`（最新提交见 git log），**待用户决定是否合入 `main`**（合入前建议在 Obsidian/GitHub 预览一次 Mermaid）；合入后启动第四阶段（`docs/06`、`docs/09`、`docs/11`、`docs/12`）。
2. **用户待确认项**（已在 `PROGRESS.md` 登记）：学生确认自传错题权限默认口径为“学生仅预览/补充错因、家长终审；家长可在 `P-P19` 可选开启允许学生确认自传高置信度题（仍标 `parent_confirmed=false`，不可直接打印）”。
3. **并行可选**：规划并执行 T004（新旧教材一至四年级数学对比）。
4. **后续设计承接**：掌握度与 FSRS 口径（连对次数与耗时）留 `docs/11`；图形/表格配图验收与 V1.1 结构化准确率留 `docs/15`。

## 本次交接说明

- **T003 复审（Claude）**：对照 `a544aec..f2d6c7b` 逐条核验 12 项意见均已修复，静态核验与 `git diff --check` 通过，无新增 P0/P1；状态 DONE，记录见 `docs/ai/tasks/T003.md` 末尾“复审”。未渲染 Mermaid。

- **T003 v0.3 审核意见修复（Antigravity，`task/T003` 的 `48e6539`）**：
  - 逐条修复 Claude 首轮审核（`a544aec`）全部 2 项 P1、7 项 P2、3 项 P3，详见 `docs/ai/tasks/T003.md` 逐项回应表：
    - **P1-1**：家长查看单条业务记录（识别/AI 题/报告）AI 元数据与原始输出改为独立的按 `student_id` 与记录归属鉴权的只读追溯接口，`P-A12` 仅保留管理员全局统计与跨记录日志（`docs/04` §4/§7/§8、`docs/05` §2.2/2.3/2.8、`docs/13` §1/§3.5）。
    - **P1-2**：`Question` 状态机落定 `validating → needs_review`（`prompt_paused`，不可被练习/选题/打印读取），并明确管理员在 `P-A11` 恢复 Prompt 后重新触发 `validating` 或在 `P-P05` 改写/驳回（`docs/05` §1.3/§2.3、`docs/13` §4）。
    - **P2-3～P2-9**：`P-P06` 支持家长轻量修改文本字段后通过；对齐学生可选确认自传高置信度题并记入 `PROGRESS.md`；AI 草拟知识点直入 `pending`；移除范围外 `archived` 状态（移入 `PROGRESS.md` 待办）并补齐家长录入/学生录入/自动入库/练习回流的 `parent_confirmed` 与打印资格；限定仅 AI 生成题自动重生成；补齐 `queued → revoked`、掌握状态跨档跳变与样本/可信度门槛说明；补齐 `docs/13` §4 缺失状态的界面表达。
    - **P3-10～P3-12**：修正乐观锁病句；将 `/p/kp-graph`、`/p/mastery-heatmap`、`/p/reports-more` 改为无冲突静态路径并写明路由声明优先级；明确拍错题“主路径 3 步”口径。
  - **已运行验证**：Python 静态交叉核验 + 12 项审核回归脚本全部通过（23/23 页面映射、63 个唯一页面编号 `unknown=[]`、76/76 A 级需求与 13/13 BR 规则 100% 覆盖、6 张 `stateDiagram-v2` 完整、12/12 回归项 PASS）；`git diff --check` 退出码 0。无业务代码、无 Mermaid 渲染器，未运行产品测试与 Mermaid 渲染。

## 风险与未解决问题

- 当前在 `task/T003` 分支，尚未合入 `main` 且未推送远程；`docs/.obsidian/` 为本地未跟踪目录，请勿提交。
- `docs/05` 中的 6 张 Mermaid 状态图建议在 Obsidian 或 GitHub 预览确认渲染效果。
- `docs/ai/tasks/T004.md` 仍只存在于 `task/T003` 分支，T003 合入 `main` 时会一并带入 `main`。
- DeepSeek 图片识别对手写、竖式的准确率未实测；新版五下数学目录 2027 年春季才有。
- 教材电子版在本地 `docs/教材电子版/`（已被 `.gitignore` 忽略，不得提交）。

## 先读这些

- `PROGRESS.md`、`DECISIONS.md`（ADR-001～010）
- `docs/03-产品需求文档PRD.md`（v0.5）、`docs/ai/tasks/T003.md`（含 12 条审核意见逐项回应）
- 待复审交付物（`task/T003` 分支）：`docs/04-系统功能架构.md`、`docs/05-核心业务流程.md`、`docs/13-UI与交互设计.md`

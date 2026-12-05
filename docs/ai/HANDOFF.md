# HANDOFF — 当前状态

> 每次会话结束时覆盖写本文件。历史看 git log 和任务记录。

- **更新时间**：2026-12-05
- **更新者**：Claude（Sonnet 5.5，T025 审核）
- **当前分支**：`main`。第七阶段方案用户已确认，T022～T026 为 READY，各有 worktree `D:\codespace\student_homework-<ID>`（分支 `task/<ID>`）。main 未推送。

## 任务状态

| ID | 标题 | 状态 |
|---|---|---|
| T001～T021 | 第二～六阶段 | DONE |
| T022 | 开发卡：工程基础、横切与运维（docs/14 §3） | READY |
| T023 | 开发卡：后端 A（profile、curriculum、ai、recognition、mistakes） | READY |
| T024 | 开发卡：后端 B（mathcheck、generation、practice、mastery、review、report、printing） | READY |
| T025 | 开发卡：前端（web、admin、共享包） | CHANGES_REQUESTED（实现与审核记录都在分支 `task/T025`，未合并） |
| T026 | 设计补漏（docs/04、05、07、08、12 遗留） | READY |
| T027 | 第七阶段收口（D9/D10 卡、依赖图、里程碑、第一批任务） | TODO，依赖 T022～T026 |

## 下一步

0. T025 审核有 1 项 P1：docs/14 §6 页面卡缺 375/1280、对比度、热区验收，见 `docs/ai/tasks/T025.md` 审核记录。执行者（Antigravity）在 `D:\codespace\student_homework-T025` 修完后重新提交审核。

1. 把 T022～T026 分给各工具并行执行，提示词：「读 AGENTS.md，按执行剧本做任务 <ID>（目录 D:\codespace\student_homework-<ID>，分支 task/<ID>）」。建议：T022、T024 → Claude；T023、T026 → Codex；T025 → Codex 或 Antigravity。审核者与执行者错开（见各任务详情）。
2. T022～T026 审核通过并合并后做 T027，交用户验收第七阶段；然后规划者按 docs/14 §11 建第一批第八阶段 T 任务。
3. 误建的空分支 `task/T028`（`ai-kit task new --help` 被当成建任务，worktree 已移除）待用户授权后删除；下一个自动编号会跳过 T028，手动指定编号即可。

## 本次已定（用户 2026-12-05）

- 决策 0015：第八阶段用假冒模型服务器做通 V1.0-a 全链路，第九阶段接真模型与效果测试。
- 决策 0016：开发卡（D8-NNN 等）只写在 docs/14，按批转 T 任务。
- 决策 0017：docs/06 §8 许可证四项按建议接受（docs/06 §8 已加确认注记）。
- 设计遗留单独由 T026 处理（方案 §4 十项清单）。

## 风险与待决定

- T022～T025 并行写同一份 docs/14：靠预分节与预分号段；跨号段依赖先写“T0xx 的〈能力名〉”，T027 统一替换卡号。
- T026 改 docs/07、08 可能影响卡片：卡片只引用小节号不抄结构，T027 复核。
- T026 第 7～9 项需用户拍板（重复拍入是否进 FSRS 卡片、学生确认自传题与纯管理员审核学生题、P-C04 身份来源）。
- 未跟踪的 `docs/.obsidian/` 不是本项目产物，未提交。

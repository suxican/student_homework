# HANDOFF — 当前状态

> 每次会话结束时覆盖写本文件。历史看 git log 和任务记录。

- **更新时间**：2026-12-05
- **更新者**：Claude（Sonnet 5.5，T022 合并）
- **当前分支**：`main`。T022～T025 已 DONE 并合并，T026 为 READY（worktree `D:/codespace/student_homework-T026`）。main 未推送。

## 任务状态

| ID | 标题 | 状态 |
|---|---|---|
| T001～T021 | 第二～六阶段 | DONE |
| T022 | 开发卡：工程基础、横切与运维（docs/14 §3） | DONE（已合并到 main） |
| T023 | 开发卡：后端 A（profile、curriculum、ai、recognition、mistakes） | DONE（已合并到 main） |
| T024 | 开发卡：后端 B（mathcheck、generation、practice、mastery、review、report、printing） | DONE（已合并，1d01d5a） |
| T025 | 开发卡：前端（web、admin、共享包） | DONE（已合并到 main，857151b） |
| T026 | 设计补漏（docs/04、05、07、08、12 遗留） | READY |
| T027 | 第七阶段收口（D9/D10 卡、依赖图、里程碑、第一批任务） | TODO，依赖 T022～T026 |

## 下一步

1. 执行并审核 T026（Codex 执行，Claude 审核），提示词：「读 AGENTS.md，按执行剧本做任务 T026（目录 D:\codespace\student_homework-T026，分支 task/T026）」。
2. T026 合并后做 T027（第七阶段收口），交用户验收；然后规划者按 docs/14 §11 建第一批第八阶段 T 任务。T027 要按 docs/14 §3 开头“作业能力的引用映射”把 T023、T024 卡片里的“T022 的〈作业框架与租约〉”替换为 D8-019（及 D8-021/022/024），并处理 `docs/ai/tasks/T022.md` 跨任务事项 8、15～17。
3. T027 要处理 T024 留下的事项：任务详情「跨任务事项」第 1～15 条（重点：第 14 条练习事件发布方，复核 T023〈错题本〉是否写明 `MistakeConfirmed` 等事件的发布方；第 15 条改小问知识点没有家长端点），以及复审的 3 条 P3：D8-221 把 `TaskCancelled` 写成“完成信号”应为失效信号并补验收；D8-214 验收补 R7；D8-218 验收补 R16。

## 决策与风险

- 决策 0015～0018 已由用户确认。恢复脚本 `--abandon` 新提议及历史格式白名单归 T027 汇总。
- T022～T025 已合并。T023、T024 卡片里“T022 的〈作业框架与租约〉”须按 docs/14 §3 的引用映射逐卡替换，避免整组展开引入环。
- T026 第 7～9 项需用户裁定。T026 的接口和表结构补漏由 T027 对照开发卡。

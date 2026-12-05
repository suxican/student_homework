# HANDOFF — 当前状态

> 每次会话结束时覆盖写本文件。历史看 git log 和任务记录。

- **更新时间**：2026-12-05
- **更新者**：Claude（Sonnet 5.5，T023 审核并合并）
- **当前分支**：`main`。第七阶段方案用户已确认，T022、T024、T026 为 READY，T023、T025 已 DONE 并合并，各有 worktree `D:\codespace\student_homework-<ID>`（分支 `task/<ID>`）。main 未推送。

## 任务状态

| ID | 标题 | 状态 |
|---|---|---|
| T001～T021 | 第二～六阶段 | DONE |
| T022 | 开发卡：工程基础、横切与运维（docs/14 §3） | READY |
| T023 | 开发卡：后端 A（profile、curriculum、ai、recognition、mistakes） | DONE（已合并到 main） |
| T024 | 开发卡：后端 B（mathcheck、generation、practice、mastery、review、report、printing） | DONE（已合并，1d01d5a） |
| T025 | 开发卡：前端（web、admin、共享包） | DONE（已合并到 main，857151b） |
| T026 | 设计补漏（docs/04、05、07、08、12 遗留） | READY |
| T027 | 第七阶段收口（D9/D10 卡、依赖图、里程碑、第一批任务） | TODO，依赖 T022～T026 |

## 下一步

1. 执行并审核 T022（Claude 执行，Codex 审核）、T026（Codex 执行，Claude 审核），提示词：「读 AGENTS.md，按执行剧本做任务 <ID>（目录 D:\codespace\student_homework-<ID>，分支 task/<ID>）」。
2. T022、T026 合并后做 T027（第七阶段收口），交用户验收；然后规划者按 docs/14 §11 建第一批第八阶段 T 任务。
3. T027 要处理 T024 留下的事项：任务详情「跨任务事项」第 1～15 条（重点：第 14 条练习事件发布方，复核 T023〈错题本〉是否写明 `MistakeConfirmed` 等事件的发布方；第 15 条改小问知识点没有家长端点），以及复审的 3 条 P3：D8-221 把 `TaskCancelled` 写成“完成信号”应为失效信号并补验收；D8-214 验收补 R7；D8-218 验收补 R16。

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

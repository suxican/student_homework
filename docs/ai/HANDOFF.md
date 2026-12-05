# HANDOFF — 当前状态

> 每次会话结束时覆盖写本文件。历史看 git log 和任务记录。

- **更新时间**：2026-12-04
- **更新者**：Claude（T005 执行者，用户授权的第三轮修订）
- **当前分支**：`task/T005`（工作树 `D:\codespace\student_homework-T005`，基准 `5d7e8b8`）
- **T005 状态**：REVIEW（docs/06 v0.4）。第二轮复审后 BLOCKED，用户选择“再修一轮”；**本轮为授权后的额外修订，复审若仍有 P0/P1，请直接交用户，不再自动继续修订**。main 未合入 T005。

## 下一步

1. **Codex 复审 T005**：「读 AGENTS.md，按审核剧本审核任务 T005（目录 D:\codespace\student_homework-T005，分支 task/T005，基准 5d7e8b8）」。重点：§3.8.1（`CURRENT` 来源声明与合并/清理分别校验、`mirror-verified.json`）、§3.8.2 步骤 4（授权数据清除）、§3.4 图片小节（持锁交接）、§3.4 第 8 条（两阶段发布）、§3.8.4 第 7 步（分阶段开放）、§3.2（按动作限定的作用域）、§3.3（审计最终锚点）。
2. 用户待确认 4 项（docs/06 §8）：psycopg LGPL、HEIC 前端转码、PDF 用 Chromium、opencv wheel 捆绑 FFmpeg；另有 T003 遗留的学生确认自传错题权限。
3. 第四阶段汇总时统一：docs/05 §2.9 的删除顺序与还原交接；docs/07 新增 `purge_requests`、`admin_grants`、`restore_requests`、作业结果表（含 `publishing`/`artifact_ready`），`image_consents` 与外发记录需级联；docs/09 的 `image_gate` 须选用能“持锁写出请求、不等响应”的 HTTP 客户端，并写入外发记录（含交接完成时刻）。

## 风险与验证

- 已运行文档检查脚本与 `git diff --check`；无应用代码、产品测试或构建。
- 还原需要部署者在宿主机执行脚本（含 nginx 维护配置、`compose stop`、分阶段开放），docs/16 须写明。
- 许可证捆绑信息采用审核者提供的上游资料，最终以第八阶段发行物审查为准。

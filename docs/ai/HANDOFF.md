# HANDOFF — 当前状态

> 每次会话结束时覆盖写本文件。历史看 git log 和任务记录。

- **更新时间**：2026-12-04
- **更新者**：Claude（T005 执行者，修复复审）
- **当前分支**：`task/T005`（工作树 `D:\codespace\student_homework-T005`，基准 `5d7e8b8`）
- **T005 状态**：REVIEW（docs/06 v0.3，已按 Codex 复审 3 项 P0、3 项 P1、1 项 P2 修订）。这是同一任务的第二轮来回：若复审仍有 P0/P1，按执行剧本标 BLOCKED 交用户决定。main 未合入 T005。

## 下一步

1. **Codex 复审 T005**：「读 AGENTS.md，按审核剧本审核任务 T005（目录 D:\codespace\student_homework-T005，分支 task/T005，基准 5d7e8b8）」。重点：§3.8.1（`CURRENT` 提交点与 `(gen,count)` 比较）、§3.8.4（宿主机物理屏障 + 进程锁）、§3.8.2（`purge_requests` 续跑）、§3.2（`AdminGrant`/`SystemPurgeScope`）、§3.4（撤回即时可见、尝试目录发布）。
2. 用户待确认 4 项（docs/06 §8）：psycopg LGPL、HEIC 前端转码、PDF 用 Chromium、opencv wheel 捆绑 FFmpeg；另有 T003 遗留的学生确认自传错题权限。
3. 第四阶段汇总时统一：docs/05 §2.9 删除“先登记”顺序与“管理端发起、部署者宿主机执行还原”；docs/07 新增 `purge_requests`、`admin_grants`、`restore_requests`、`image_consents`、作业结果表；docs/09 的 `image_gate` 写入外发意图记录。

## 风险与验证

- 已运行文档检查脚本与 `git diff --check`；无应用代码、产品测试或构建。
- 还原现在需要部署者在宿主机执行脚本（含 nginx 维护配置与 `compose stop`），docs/16 须写明。
- 许可证捆绑信息采用审核者提供的上游资料，最终以第八阶段发行物审查为准。

# HANDOFF — 当前状态

> 每次会话结束时覆盖写本文件。历史看 git log 和任务记录。

- **更新时间**：2026-12-04
- **更新者**：Claude（Opus 5.5，T007 终审与合并）
- **当前分支**：`main`。用户确认后已合入 `task/T006`、`task/T008`、`task/T005`、`task/T007`，未推送远程。

## 任务状态

| ID | 标题 | 状态 | 位置 |
|---|---|---|---|
| T001～T004 | 第二、三阶段及知识点对照 | DONE | main |
| T005 | 第四阶段：docs/06 技术选型与架构 | DONE（按用户决定以 v0.4 为基线合并，留 1 项 P0、1 项 P1 已知缺口） | main |
| T006 | 第四阶段：docs/09 AI 模型接入 | DONE | main |
| T007 | 第四阶段：docs/11 掌握度算法 | DONE（Codex 审核两轮，经用户授权由 Claude 终审；留 2 条 P2 给 docs/07） | main |
| T008 | 第四阶段：docs/12 AI 出题与校验 | DONE | main |

## 下一步

1. **第四阶段四个任务已全部合入，请用户确认阶段验收**（方案 `docs/ai/plans/第四阶段-技术选型与架构设计.md` 第 5 节）；确认后进入第五阶段 docs/07、docs/08。
2. docs/06 与 docs/11 两处待对齐（详见 PROGRESS“待办”）：拍照错题证据如何进入 `mastery`（`mastery` 目前不能依赖 `mistakes`）；错题卡片锁与“持锁后读取 + 修订号比对”需与 docs/06 的租约/栅栏写入统一。可与 T005 已知缺口一并修订 docs/06。
3. 处理 T005 的已知缺口（见 `docs/ai/tasks/T005.md` “用户决定”）：P0-1 登记回退检测（docs/06 §3.8.1）、P1-1 删除续跑授权；最迟在第八阶段实现前修订。
4. 对齐其他文档：docs/07 增练习题位 `target_mistake_id` 与题目版本、证据快照字段与 `attr_sources`（docs/11 §2.2、§7.2）；docs/05 §2.9 删除顺序与还原交接；docs/07 增 `purge_requests`、`admin_grants`、`restore_requests`、作业工件 `publishing`/`artifact_ready`；docs/09 的 `image_gate` 持锁外发交接；docs/16 宿主机还原脚本。
5. 可选：修订 docs/09 的 4 条 P2、1 条 P3 和 docs/12 的 2 条 P2、3 条 P3。

## 需要用户决定

- docs/06 §8 四项：psycopg（LGPL-3.0）、HEIC 前端转码不用 pillow-heif、PDF 用 Chromium、opencv wheel 捆绑 FFmpeg（LGPL-2.1）。
- Embedding 选型（建议先测百炼 `text-embedding-v4`，对照本地 `bge-small-zh-v1.5`）。
- 学生是否可以确认自己上传的错题（T003 遗留）。

## 验证

- T005 为设计文档，尚未运行应用、还原、实际外发或许可证扫描。
- 审核环境无法访问 DeepSeek 文档站，docs/09 中 DeepSeek 两个引用未能重新核对；第九阶段接入前须以官方模型列表确认。
- `docs/.obsidian/` 是本地未跟踪目录，不要提交。
- 经用户授权（2026-12-04），已删除全部已合并的本地任务分支（`task/T005`～`T008`；`task/T003`、`T004` 此前已不存在）和对应 worktree，删除前确认均无未合并提交、未提交修改或被忽略文件。本地只剩 `main`；之后的新任务用 `ai-kit task new` 重新建分支。
- docs/11 的 FSRS 具体到期日未在本仓库算出（未安装 py-fsrs），第八阶段锁定版本后写入测试。

## 先读这些

- `PROGRESS.md`、`DECISIONS.md`（ADR-001～014）
- `docs/06-技术选型与架构设计.md` v0.4、`docs/09`、`docs/11` v0.1、`docs/12`、`docs/ai/tasks/T005.md`、`docs/ai/tasks/T007.md`

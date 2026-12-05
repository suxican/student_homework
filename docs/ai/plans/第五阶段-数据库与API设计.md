# 第五阶段方案：数据库与 API 设计

- **日期**：2026-12-04 · **规划者**：Claude（Opus 5.5） · **状态**：用户已确认（2026-12-04）
- **依据**：PRD v0.5（docs/03）、docs/04/05/13 v0.3、docs/06 v0.4、docs/09 v0.1、docs/11 v0.1、docs/12 v0.1、DECISIONS.md ADR-001～014、T005～T008 遗留项
- **前提**：第四阶段已由用户验收（2026-12-04）

## 1. 目标与范围

把 docs/07（数据库）、docs/08（API）从骨架写成第八阶段可以直接据此写 Alembic 迁移、SQLAlchemy 模型和 FastAPI 路由的版本：

| 文档 | 要回答的问题 |
| --- | --- |
| docs/07 数据库设计 | 每个模块有哪些表、每列类型与约束、主外键与级联、唯一键与索引、状态枚举、版本与追溯字段、哪些表不随学生级联删除、ER 图 |
| docs/08 API 接口设计 | 每个页面要调哪些端点；每个端点的方法、路径、权限声明、请求/响应模型、错误码、是否需重输密码、是否写审计、是否返回作业 ID、幂等方式 |

另外先关闭第四阶段留下的架构缺口（T009），否则 docs/07 中删除控制、事件与锁相关的表无法定稿。

**不做**：业务代码、Alembic 迁移文件、SQL DDL 全文（第八阶段由模型生成）；页面线框（第六阶段）；MVP 任务拆分（第七阶段）；真实模型效果与 Embedding 实测（第九阶段）。

## 2. 拆分、依赖与并行

| ID | 内容 | 写哪些位置 | 依赖 | 建议工具 |
| --- | --- | --- | --- | --- |
| T009 | 第四阶段遗留对齐：docs/06 v0.5（P0-1、P1-1、拍照错题证据进入 `mastery`、错题卡片锁）、docs/05 §2.9/§2.3、docs/09 `image_gate` 交接 | docs/06、docs/05、docs/09 | 无 | Claude / Codex |
| T010 | docs/07-A：账号档案、教材知识点、识别、错题 | docs/07 §3～§6 | 无 | Codex / Claude |
| T011 | docs/07-B：练习与作答、掌握度、复习 | docs/07 §7～§9 | 无（引用 T010/T012 的表名按本方案 §3） | Claude |
| T012 | docs/07-C：横切（会话、审计、outbox、作业）、AI、题库与出题、报告、打印、运维控制记录 | docs/07 §10～§15 | T009（删除控制、授权续跑定稿后再写 §15） | Codex / Claude |
| T013 | docs/08-A：公共、学生端、家长端 API | docs/08 §3～§12 | T010、T011、T012 | Codex / Claude |
| T014 | docs/08-B：管理端 API `/api/v1/admin/*` | docs/08 §13～§18 | T010、T011、T012 | Codex / Claude |

**执行顺序**：第一批 T009、T010、T011 并行；T009 完成后开始 T012；docs/07 三个任务合并后，T013、T014 并行。

**协作约定（沿用第四阶段，避免冲突）**：

1. docs/07、docs/08 的骨架和 §1 总则、§2 归属总表由规划者在本次提交中写好；**每个任务只改自己负责的章节**，不改 §1、§2 和别人的章节。发现总则或表名需要改，写进自己任务记录的“跨任务事项”，由合并者统一改。
2. 每个任务另可改：自己的任务详情 `docs/ai/tasks/<ID>.md`、预分配的决策文件、`CHANGELOG.md`“未发布”末尾追加一行。**不改** `DECISIONS.md`、`docs/ai/decisions/0001-*`、`docs/ai/TASKS.md`、`docs/ai/HANDOFF.md`、`PROGRESS.md`（合并时由审核者统一更新）。
3. 预分配决策文件：T009 → `0006-*.md`，T010 → `0007-*.md`，T011 → `0008-*.md`，T012 → `0009-*.md`，T013 → `0010-*.md`，T014 → `0011-*.md`。
4. 引用别人章节里的表时，只用本方案 §3 的表名和归属；需要对方增加列，写进“跨任务事项”，不要直接改对方章节。

## 3. 表归属总表（各任务共用的名称）

表名为初稿，**负责任务可以在自己模块内增删改表**，但本表已列出的表名被其他任务引用，改名须写进“跨任务事项”由合并者同步。

| 模块 | 表（初稿） | 负责 |
| --- | --- | --- |
| `core` | `sessions`、`login_attempts`、`system_state`、`init_tokens`、`audit_logs`、`audit_anchors`、`outbox`、`processed_events`、`dead_events`、`job_leases`（作业通用字段的落法由 T012 定） | T012 |
| `profile` | `users`、`user_roles`、`students`、`student_guardians`、`student_terms`、`consents`（儿童隐私同意）、`image_consents`（第三方图片授权）、`image_vendor_allowlist` | T010 |
| `curriculum` | `textbook_editions`、`terms`、`units`、`lessons`、`knowledge_points`、`knowledge_point_versions`、`knowledge_point_relations`、`kp_drafts`（AI 草拟） | T010 |
| `recognition` | `upload_images`、`recognition_tasks`、`recognition_items`（切分出的题）、`recognition_fields`（字段级结果与置信度）、`image_dispatches`（外发记录，属学生数据） | T010 |
| `mistakes` | `mistakes`、`mistake_sub_items`、`mistake_error_events`（每次错误独立记录）、`mistake_kp_links`、`mistake_causes` | T010 |
| `practice` | `practice_tasks`、`practice_slots`（题位，含 `target_mistake_id`、题目版本）、`answer_records`（小问级）、`grading_records`（判分来源）、`hint_usages` | T011 |
| `mastery` | `mastery_evidence`（证据快照，含 `attr_sources`）、`student_kp_mastery`、`mastery_snapshots`、`mastery_param_versions`、`mastery_corrections` | T011 |
| `review` | `review_cards`、`review_logs`、`daily_review_lists`、`daily_review_items` | T011 |
| `ai` | `ai_providers`、`ai_models`、`ai_scene_configs`、`prompt_templates`、`prompt_versions`、`ai_calls`、`ai_raw_outputs`（加密、`RAW_OUTPUT_TTL`）、`ai_usage_daily` | T012 |
| `generation` | `questions`、`question_versions`、`question_kp_links`、`question_groups`、`question_embeddings`、`generation_requests`、`validation_runs`、`sampling_audits`、`prompt_pauses` | T012 |
| `report` | `reports`、`diagnoses`、`diagnosis_evidence` | T012 |
| `printing` | `print_jobs`、`artifacts`（含 `publishing`/`artifact_ready` 两阶段状态） | T012 |
| `ops` | `purge_requests`、`admin_grants`、`restore_requests`、`export_requests`、`backup_records` | T012 |

## 4. API 分区（T013 / T014 共用）

- T013：`/api/v1/auth/*`、`/api/v1/setup/*`、`/api/v1/me`、`/api/v1/jobs/{id}`、`/api/v1/files/*`，以及 `/api/v1/students/{student_id}/*` 下全部学生/家长业务端点；对应 docs/04 的 `P-C01～C04`、`P-S01～S15`、`P-P01～P26`。
- T014：`/api/v1/admin/*` 全部端点；对应 `P-A01～A18`。
- 两个任务都要写的“家长单记录 AI 追溯接口”（docs/04 §7）归 T013，管理员全局调用日志归 T014。

## 5. 需要用户决定的事（遇到时写入任务记录“待用户确认”，不自行拍板）

1. **Embedding 维度**：pgvector 索引需固定维度，而 Embedding 模型尚未选定（`text-embedding-v4` 可配维度，`bge-small-zh-v1.5` 为 512 维）。T012 用参数 `D_EMB` 占位，并给出“换模型 = 新增列 + 重算 + 切换”的迁移方式，不阻塞本阶段。
2. **学生确认自传错题权限**（T003 遗留）：T010/T013 按 PROGRESS 中的默认口径设计（家长在 P-P19 可开关），开关做成设置项，用户改口径时不需要改表。
3. docs/06 §8 四项许可证问题不影响表结构与接口，本阶段不处理。

## 6. 阶段验收（合并者检查）

- [ ] docs/07、docs/08 状态由“骨架”改为 v0.1；§3 归属总表里的每张表都有定义，或在“跨任务事项”中写明删除/改名原因。
- [ ] 每张学生数据表都有 `student_id NOT NULL`、外键 `ON DELETE CASCADE` 到 `students`、以 `student_id` 开头的索引；不级联的表只有 docs/06 §3.9 列出的控制记录，且不含学生内容。
- [ ] docs/05 六个状态机的状态值与 docs/07 的枚举一一对应（列出对照表）。
- [ ] docs/05 §4 中归第五阶段的一行（错题历史归属、最近练习时间、删除登记存储、小问级作答与回流）全部有落点。
- [ ] docs/11 §2.2 证据快照字段、§7 重放与快照、T007 留下的 2 条 P2 在 docs/07 有落点。
- [ ] 每条 AI 产出记录都能追到 `model`、`prompt_version`、原始输出、置信度（AGENTS 原则 2）。
- [ ] docs/04 的 63 个页面每个都映射到至少一个端点，或注明“纯前端”；端点权限与 docs/04 §8 权限矩阵一致。
- [ ] 五类重输密码操作的端点都在请求体带当前密码；所有 `/admin/*` 为 `admin`。
- [ ] T009 关闭 T005 的 P0-1、P1-1，且四处跨文档待对齐项已处理。
- [ ] 新决定写入 0006～0011，合并时追加到 DECISIONS.md 与 0001 索引。

## 7. 风险

- **三个任务改同一份 docs/07**：靠骨架预分节 + 只改自己章节；合并时若出现冲突，冲突只会落在章节边界，由合并者处理。
- **表名漂移**：引用以 §3 为准；审核时用脚本抽取 docs/07 中所有表名与 §3 对照。
- **docs/07 体量大**：每个任务约 4～6 个模块、20 张左右的表，若一个会话写不完，先交已完成章节并在任务记录写明剩余部分，不压缩质量。
- **API 依赖表结构**：T013/T014 等 docs/07 合并后再开始，避免按未定稿的表设计接口。

## 8. 备选方案及放弃原因

- **一个任务写完 docs/07**：约 70 张表，单会话上下文不够，且无法并行；放弃。
- **按文档拆为 07 一个任务、08 一个任务**：同上，体量过大；放弃。
- **把 docs/07 拆成多个文件**：会改变文档编号体系、其他文档引用要跟着改；改用单文件预分节。
- **本阶段写完整 SQL DDL**：第八阶段由 SQLAlchemy 模型生成迁移，两份定义容易不一致；本阶段用表格写列定义，DDL 交给 Alembic 自动生成后人工审阅。
- **先写 API 再倒推表**：表结构承载状态机、隔离和级联删除这些硬约束，应先定；放弃。

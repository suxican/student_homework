# 14 MVP 开发计划

> 版本：v0.2（第七阶段骨架：§1～§2 已定，§3～§11 由 T022～T027 填写）· 日期：2026-12-05 · 方案：[第七阶段方案](ai/plans/第七阶段-MVP开发任务拆分.md) · 决策：[0015](ai/decisions/0015-第八与第九阶段划界.md)、[0016](ai/decisions/0016-开发卡登记方式.md)、[0017](ai/decisions/0017-依赖许可证四项确认.md)
> 本文把第八到十阶段拆成**开发卡**。开发卡不是任务：每批开工前由规划者把选中的卡转成 `docs/ai/TASKS.md` 中的 T 任务，任务详情写“对应开发卡 D8-xxx”，卡片内容以本文为准。

## 1. 交付批次与阶段划界

### 1.1 交付批次

| 批次 | 内容 | 估算 |
| --- | --- | --- |
| V1.0-a | 数学全链路：档案、知识点库、拍照识别、错题、举一反三、专项练习、答题判分、掌握度、基础复习、周报、仪表盘、组卷打印、多模型配置、备份还原与整档导出删除 | docs/02 粗估约 66 人日；按开发卡合计见 §10 |
| V1.0-b | 语文、英语知识点与题型 | 约 53 人日（docs/02），本阶段不拆卡 |
| V1.1 | 智能复习任务、遗忘分析、高频错误诊断、前置知识缺失、月报、知识点图谱、成本管理 | 待估，不拆卡 |
| V2.0 | 自适应路径、知识追踪升级、交互辅导、智能组卷、多年级（六年级） | 待估，不拆卡 |

不设上线期限，按质量门槛推进。本文只为 **V1.0-a** 拆卡。

### 1.2 第八、九、十阶段的划界（决策 0015）

| 阶段 | 做什么 | 不做什么 | 阶段出口 |
| --- | --- | --- | --- |
| 8 基础框架与核心模块 | 工程骨架、横切能力、12 个业务模块、`mathcheck`、三端前端；**凡调用 AI 的路径都接 `app.ai` 的假冒模型服务器**（可配置返回固定结构化输出、超时、错误、低置信度）；PaddleOCR 以接口 + 本地固定结果替身接入 | 不接真实厂商、不调阈值、不迭代 Prompt、不报告准确率 | V1.0-a 全部页面和流程在开发环境用桩模型跑通；docs/06 §7 的测试门槛全部进 CI 并通过 |
| 9 AI 接入与效果测试 | 真实厂商适配（DeepSeek、通义千问视觉等）、PaddleOCR 实装与调优、Embedding 选型、样本集建立（≥100 张照片、≥200 题标注、≥50 道 AI 题抽查）、`T_conf` 等阈值校准、Prompt 迭代、准确率报告 | 不新增功能 | PRD §10 中依赖 AI 效果的验收项有实测数据（注明样本数与日期） |
| 10 联调、测试、部署与验收 | 端到端测试、越权与删除还原演练复测、性能与资源实测、docs/15 与 docs/16 定稿、生产部署与备份还原演练、用户验收 | — | V1.0-a 上线 |

## 2. 开发卡写法

### 2.1 编号与号段

`D<阶段>-<三位序号>`。号段预分给写卡任务，避免并行时撞号：

| 号段 | 区域 | 写卡任务 |
| --- | --- | --- |
| D8-001～099 | 工程基础、横切（`core`、`libs/storage`）、运维（`ops`）、开发环境 | T022 |
| D8-101～199 | 后端 A：`profile`、`curriculum`、`ai`、`recognition`、`mistakes` | T023 |
| D8-201～299 | 后端 B：`libs/mathcheck`、`generation`、`practice`、`mastery`、`review`、`report`、`printing` | T024 |
| D8-301～399 | 前端：工作区与共享包、`apps/web`（学生端、家长端）、`apps/admin` | T025 |
| D9-001～099、D10-001～099 | 第九、十阶段 | T027 |

号段内按建议执行顺序编号，留空号无妨。

### 2.2 粒度

一张卡**一个会话内能完成**：约改 1～10 个文件，估算 0.5～2 人日（按“1 名全栈开发者 + AI 编程助手”计）。超过 2 人日的拆开；不足 0.5 人日的并入相邻卡。

### 2.3 卡片模板

每张卡一个四级标题，下接下表（字段不得省略，没有就写“无”）：

```markdown
#### D8-0NN 标题

| 字段 | 内容 |
| --- | --- |
| 模块 | 如 `core`、`practice`、`apps/web` |
| 估算 | 0.5～2 人日 |
| 依赖 | 卡号列表；别的号段尚未编号时写“T0xx 的〈能力名〉”（§3～§6 各节开头列有能力名） |
| 允许修改 | 目录/文件（含测试目录）；迁移文件写明“新增 Alembic 迁移” |
| 依据 | docs 小节号，如 docs/07 §7.2～§7.5、docs/08 §7.2、docs/11 §3 |
| 实现要点 | 3～8 条，只写文档里没有、开发时容易做错的地方；不抄表结构和接口定义 |
| 验收标准 | 可验证的条目，如“`pytest tests/integration/practice -k claim` 全部通过；同一题位并发提交两次只生成一条判分记录” |
| 验证命令 | 需要运行的命令 |
| 建议工具 | Claude / Codex / Antigravity / Cursor |
| 并行组 | 同组的卡改不同文件，可同时开工 |
```

### 2.4 全卡通用的完成标准

除卡片自己的验收标准外，每张卡完成时都要满足：

1. 后端：`ruff check`、`ruff format --check`、`mypy --strict`、`lint-imports`、相关 `pytest` 通过；前端：`eslint`、`prettier --check`、`vue-tsc --noEmit`、相关 `vitest` 通过（命令以 D8-0xx 工程骨架卡落定的为准）。
2. 新增路由与作业类型自动进入越权测试（docs/06 §3.2、§7），并通过。
3. 涉及学生数据的新表：带 `student_id`、走 `ScopedRepository`、进入整档删除清单（docs/07 §16）。
4. 判分、掌握度、复习相关改动附单元或回归用例（CLAUDE.md）。
5. 涉及 AI 的路径用桩模型测试，测试中不出现真实 API Key；AI 输出用 Pydantic 模型校验。
6. 改了表结构、接口或算法参数的，同步 docs/07、docs/08、docs/11（AGENTS.md“文档维护”），并更新 CHANGELOG“未发布”。

## 3. 第八阶段：工程基础、横切与运维（D8-001～099）— T022

> 待 T022 填写。

**本节预期提供的能力**（供其他号段引用，T022 写卡时把能力落到具体卡号，可增不可改名）：〈工程骨架与 CI〉〈依赖锁定与发行物审查〉〈配置与密钥〉〈数据库基座与迁移〉〈统一错误响应与错误码〉〈会话认证与初始化〉〈重输密码〉〈权限声明与 ScopedRepository〉〈越权测试生成器〉〈审计日志〉〈outbox 与事件分发〉〈作业框架与租约〉〈请求防重回执〉〈维护屏障与 /ready〉〈storage〉〈文件下载与下载凭证〉〈开发环境 compose〉〈备份与还原〉〈整档导出〉〈整档删除与删除登记〉〈管理端审计与系统概览〉

## 4. 第八阶段：后端 A（D8-101～199）— T023

**本节预期提供的能力**

- 〈学生档案与监护〉（D8-103、D8-107、D8-109、D8-136）
- 〈同意书与图片授权〉（D8-106、D8-107、D8-115、D8-116）
- 〈家长设置〉（D8-108）
- 〈管理端账号与学生目录〉（D8-103、D8-109、D8-110）
- 〈教材目录与知识点查询〉（D8-104、D8-105、D8-122）
- 〈知识点种子导入〉（D8-121）
- 〈知识点审核与 AI 草拟〉（D8-120、D8-123、D8-124）
- 〈AI 适配层与桩服务器〉（D8-101）
- 〈场景路由与降级〉（D8-117、D8-118）
- 〈AI 调用日志与追溯〉（D8-113、D8-119、D8-137、D8-138）
- 〈厂商、模型与 Prompt 版本管理〉（D8-111、D8-112、D8-114、D8-115、D8-117）
- 〈图片上传与预处理〉（D8-125、D8-126）
- 〈image_gate〉（D8-128）
- 〈OCR 接口〉（D8-102）
- 〈识别作业〉（D8-127、D8-129）
- 〈识别确认队列〉（D8-130、D8-133）
- 〈错题本〉（D8-131、D8-132、D8-134、D8-135）
- 〈错题证据事件〉（D8-131、D8-132）

同组卡满足前置依赖后可并行。新增迁移按合入顺序接成单一 Alembic 历史，组合根的同一文件按卡串行登记。命令从 `backend/` 运行，沿用 T022 落定的工具入口和 §2.4 门槛。涉及路由或作业类型的卡还运行 `uv run pytest tests/authz`。模型测试使用 D8-101 的本地桩和合成输入。

### 4.1 身份与基础能力

#### D8-101 AI 场景接口、单次 Provider 与假冒模型服务器

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 2 人日 |
| 依赖 | T022 的〈工程骨架与 CI〉、T022 的〈依赖锁定与发行物审查〉 |
| 允许修改 | `backend/app/ai/`（场景契约、适配器、桩）。测试 `backend/tests/unit/ai/test_provider_contracts.py`、`backend/tests/integration/ai/test_stub_server.py` |
| 依据 | docs/14 §1.2、§2.4，docs/06 §2.2，docs/09 §1、§3、§5 |
| 实现要点 | 1. 以公开场景契约接业务模块，八个场景的输出 Schema 由同一套严格的 Pydantic 模型生成。<br>2. 测试桩在本地独立监听，按场景和尝试配置固定结构化输出、延迟超时、错误、低置信度和非法 JSON，并记录实际接收的请求。<br>3. Provider 的写出动作只能调用一次。禁用传输层的自动重试与重定向，给图片路径提供可控的出站交接。<br>4. 文本输入按允许字段净化，题干、OCR、PDF 文字及模型前序输出作为数据传入。 |
| 验收标准 | 八个场景的固定样例均通过对应 Schema。分别触发超时、厂商错误、低置信度、非法 JSON 和越界引用，产生各自的可判定结果。一个 Provider 尝试最多产生一次实际请求。 |
| 验证命令 | `uv run pytest tests/unit/ai/test_provider_contracts.py tests/integration/ai/test_stub_server.py` |
| 建议工具 | Codex |
| 并行组 | A01 |

#### D8-102 本地 OCR 接口与固定结果替身

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition` |
| 估算 | 0.5 人日 |
| 依赖 | T022 的〈工程骨架与 CI〉 |
| 允许修改 | `backend/app/recognition/`（OCR 接口与替身）。测试 `backend/tests/unit/recognition/test_ocr.py` |
| 依据 | docs/14 §1.2，docs/05 §1.1，docs/06 §3.4，docs/09 §4～§5 |
| 实现要点 | 1. 用合成图片固定输出文字、区域与置信度，覆盖空页、相邻框、存疑文字和引擎故障。<br>2. 净化图是 OCR 的输入边界。供门槛核验与候选复核的坐标使用同一份最终图。<br>3. 仅识别进程装配 OCR 实现，第九阶段在同一接口接入 PaddleOCR。 |
| 验收标准 | 相同合成图重复运行得到同一组坐标与文本。替身故障以明确类别返回，识别进程以外可在无 OCR 引擎的环境启动。 |
| 验证命令 | `uv run pytest tests/unit/recognition/test_ocr.py` |
| 建议工具 | Codex |
| 并行组 | A01 |

#### D8-103 账号凭据、角色与学生身份基座

| 字段 | 内容 |
| --- | --- |
| 模块 | `profile` |
| 估算 | 1.5 人日 |
| 依赖 | T022 的〈工程骨架与 CI〉、T022 的〈数据库基座与迁移〉、T022 的〈依赖锁定与发行物审查〉 |
| 允许修改 | `backend/app/profile/`（账号、学生与监护模型及身份契约），新增 Alembic 迁移。测试 `backend/tests/integration/profile/test_account_identity.py` |
| 依据 | docs/03 §3，docs/06 §2.2、§3.1～§3.2，docs/07 §3.2～§3.5，docs/08 §3.3 |
| 实现要点 | 1. 先提供初始化、会话和学生作用域需要的身份契约，供组合根装配。<br>2. 凭据哈希限于校验边界。业务调用使用角色、学生账号绑定及有效监护关系，不直接读取凭据。<br>3. 保留学生根档案与监护关系，默认教材的外键随 D8-107 接入。 |
| 验收标准 | 数据库拒绝无可用凭据及无效角色组合。初始化可经公开契约原子建立双角色账号，停用账号或解除监护后无法取得相应学生作用域。公开对象不返回凭据。 |
| 验证命令 | `uv run pytest tests/integration/profile/test_account_identity.py` |
| 建议工具 | Codex |
| 并行组 | A01 |

#### D8-104 管理端教材版本与册次

| 字段 | 内容 |
| --- | --- |
| 模块 | `curriculum` |
| 估算 | 1 人日 |
| 依赖 | T022 的〈数据库基座与迁移〉、T022 的〈权限声明与 ScopedRepository〉、T022 的〈审计日志〉 |
| 允许修改 | `backend/app/curriculum/`（教材版本与册次路由），`backend/app/main.py`（初次注册路由），新增 Alembic 迁移。测试 `backend/tests/integration/curriculum/test_editions_terms.py` |
| 依据 | docs/07 §4.4～§4.5，docs/08 §13.1、§14.1～§14.2（AC-01～AC-06），docs/10 §1 |
| 实现要点 | 1. 编码与学科、年级、上下册语义同时验证，编辑入口复用创建环节的层级校验。<br>2. 用当前修订做并发判定，在写入事务中登记审计。<br>3. 教材选项读取复用目录服务，供开户辅助选项接入。 |
| 验收标准 | 六个管理端点的角色与修订检查通过。重复编码、册次与教材不一致或非管理员写入均失败，原记录和审计结果可核对。 |
| 验证命令 | `uv run pytest tests/integration/curriculum/test_editions_terms.py` |
| 建议工具 | Codex |
| 并行组 | A01 |

#### D8-105 单元、综合实践与课时顺序

| 字段 | 内容 |
| --- | --- |
| 模块 | `curriculum` |
| 估算 | 1.5 人日 |
| 依赖 | D8-104 |
| 允许修改 | `backend/app/curriculum/`（目录路由、模型与仓储），新增 Alembic 迁移。测试 `backend/tests/integration/curriculum/test_catalog_admin.py` |
| 依据 | docs/07 §4.6～§4.7，docs/08 §14.3（AC-07～AC-15），docs/10 §1 |
| 实现要点 | 1. 验证完整的同册或同单元排序集合，覆盖遗漏、重复和跨层级 ID。<br>2. 重排把同一层的顺序变更一次提交，覆盖两个条目交换顺序时的唯一键约束。<br>3. 删除校验引用条件，教学进度与知识点引用保护随 D8-107、D8-120 的引用迁移纳入联测。 |
| 验收标准 | 综合实践与普通单元按教学顺序返回。交换、缺项、重复编码、跨册重排和删除有课时的单元时，响应与原目录符合 §14.3。 |
| 验证命令 | `uv run pytest tests/integration/curriculum/test_catalog_admin.py` |
| 建议工具 | Codex |
| 并行组 | A02 |

#### D8-106 儿童个人信息处理规则版本

| 字段 | 内容 |
| --- | --- |
| 模块 | `profile` |
| 估算 | 0.5 人日 |
| 依赖 | T022 的〈数据库基座与迁移〉、T022 的〈权限声明与 ScopedRepository〉、T022 的〈审计日志〉 |
| 允许修改 | `backend/app/profile/`（规则版本与路由），`backend/app/main.py`（初次注册路由），新增 Alembic 迁移。测试 `backend/tests/integration/profile/test_consent_versions.py` |
| 依据 | docs/07 §3.8，docs/08 §13.1、§13.5（AU-14～AU-16） |
| 实现要点 | 1. 用数据库唯一约束与发布事务维护唯一现行版本，首次发布也执行同样约束。<br>2. 正文摘要由服务端从实际发布文本产生，历史正文继续供签署凭据引用。<br>3. 目录的落后版本计数由受控统计读取。 |
| 验收标准 | 并发发布结束后只有一个现行版本。发布新版本后，旧签署可查原文，管理员列表的签署计数正确。 |
| 验证命令 | `uv run pytest tests/integration/profile/test_consent_versions.py` |
| 建议工具 | Codex |
| 并行组 | A02 |

#### D8-107 学生档案、首签与各科教材进度

| 字段 | 内容 |
| --- | --- |
| 模块 | `profile`、`curriculum` |
| 估算 | 2 人日 |
| 依赖 | D8-103、D8-105、D8-106、T022 的〈会话认证与初始化〉、T022 的〈重输密码〉、T022 的〈权限声明与 ScopedRepository〉、T022 的〈请求防重回执〉、T022 的〈审计日志〉 |
| 允许修改 | `backend/app/profile/`（档案服务、学期、设置、首签）、`backend/app/curriculum/`（教材校验契约），新增 Alembic 迁移。测试 `backend/tests/integration/profile/test_student_profile.py` |
| 依据 | docs/05 §2.1，docs/06 §2.2、§3.1～§3.2，docs/07 §3.4～§3.7、§3.9，docs/08 §3.3.6、§5.1、§5.2.1～§5.2.5 |
| 实现要点 | 1. 由服务端创建学生作用域，档案、首个监护人、当期各科教材、默认设置和首签同事务写入。<br>2. 教材层级校验经公开服务给出结果，迁移补上默认教材引用，换教材时在事务内核对该引用。<br>3. 请求重放重新核验当前监护绑定，学生或家长只读写被授予的学生范围。<br>4. 建档选项对接现有的当前用户入口，换册后的派生显示从新教学进度读取。 |
| 验收标准 | 首次签署过期、教材层级不符或事务中断时无残留档案。相同建档请求只创建一档。换册能校验进度及默认引用，既有错题历史归属可复核。 |
| 验证命令 | `uv run pytest tests/integration/profile/test_student_profile.py` |
| 建议工具 | Codex |
| 并行组 | A03 |

#### D8-108 家长设置与 V1.0-a 开关

| 字段 | 内容 |
| --- | --- |
| 模块 | `profile` |
| 估算 | 0.5 人日 |
| 依赖 | D8-107 |
| 允许修改 | `backend/app/profile/`（设置服务与路由）。测试 `backend/tests/integration/profile/test_student_settings.py` |
| 依据 | docs/07 §3.7，docs/08 §12.1（§12.1.1～§12.1.2），docs/05 §2.2、§3 |
| 实现要点 | 1. 沿用建档时的默认值，在确认事务读当前高置信度入库与学生确认开关。<br>2. 用同生修订做局部更新，周报时间保持上海时区语义。<br>3. 每日时间预算与遗忘提醒按 V1.1 契约处理。 |
| 验收标准 | 新学生的两个确认开关关闭。监护人可按当前修订更新周报时间和本期设置。学生、其他家长和旧修订写入被拒绝。 |
| 验证命令 | `uv run pytest tests/integration/profile/test_student_settings.py` |
| 建议工具 | Codex |
| 并行组 | A04 |

#### D8-109 管理端账号、监护替换与学生目录

| 字段 | 内容 |
| --- | --- |
| 模块 | `profile` |
| 估算 | 2 人日 |
| 依赖 | D8-107、T022 的〈审计日志〉、T022 的〈会话认证与初始化〉 |
| 允许修改 | `backend/app/profile/`（账号启停、监护与管理目录）。测试 `backend/tests/integration/profile/test_admin_directory.py` |
| 依据 | docs/06 §3.1～§3.3，docs/07 §3.2～§3.5、§10.1～§10.2，docs/08 §13.1、§13.3（AU-01～AU-04）、§13.4（AU-09～AU-10、AU-13） |
| 实现要点 | 1. 停用账号、撤角色与监护替换共用账号行→学生行→监护关系的顺序，覆盖刚新增的监护绑定。<br>2. 最后启用管理员、有效主监护人及会话撤销在事务提交时校验。<br>3. 管理员目录固定列白名单，运维作业标记经登记的控制视图提供。 |
| 验收标准 | 并发停用与绑定同一账号时，学生始终有有效主监护人。最后管理员保护生效，停用账号下一次请求失效。纯管理员目录只返回契约允许的摘要字段。 |
| 验证命令 | `uv run pytest tests/integration/profile/test_admin_directory.py` |
| 建议工具 | Codex |
| 并行组 | A05 |

#### D8-110 学生账号、密码重置与登录码

| 字段 | 内容 |
| --- | --- |
| 模块 | `profile` |
| 估算 | 1 人日 |
| 依赖 | D8-109 |
| 允许修改 | `backend/app/profile/`（凭据管理与管理路由）。测试 `backend/tests/integration/profile/test_admin_credentials.py` |
| 依据 | docs/07 §3.2～§3.4、§10.1～§10.3，docs/08 §13.3（AU-05～AU-08） |
| 实现要点 | 1. 学生账号与既有档案绑定时一并核对档案状态和凭据完整性。<br>2. 登录码明文只出现于签发响应，旧码按同一事务失效，凭据重置使既有会话失效。<br>3. 处理自己的密码更改继续走认证接口。 |
| 验收标准 | 并发为同一学生开户只成功一次。签发、换码、过期、吊销和密码重置可通过认证入口复核。无其他凭据的账号吊销登录码被拒绝。 |
| 验证命令 | `uv run pytest tests/integration/profile/test_admin_credentials.py` |
| 建议工具 | Codex |
| 并行组 | A06 |

### 4.2 AI 配置、图片授权与调用记录

#### D8-111 AI 厂商、模型与密钥管理

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 1.5 人日 |
| 依赖 | D8-101、T022 的〈数据库基座与迁移〉、T022 的〈配置与密钥〉、T022 的〈权限声明与 ScopedRepository〉、T022 的〈重输密码〉、T022 的〈审计日志〉 |
| 允许修改 | `backend/app/ai/`（厂商、模型、密钥、管理路由），`backend/app/main.py`（初次注册路由），新增 Alembic 迁移。测试 `backend/tests/integration/ai/test_providers_models.py` |
| 依据 | docs/06 §3.6，docs/07 §11.1～§11.2，docs/08 §13.1、§16.2（AI-01～AI-03、AI-05～AI-06）、§16.3（AI-07～AI-10），docs/09 §2 |
| 实现要点 | 1. 管理端由服务端加密密钥，公开对象和审计仅使用契约允许的摘要。<br>2. 设置与清除共用重输密码入口。清除密钥和禁用厂商以同一次提交生效。<br>3. 创建厂商、模型与配置能力验证分开，后续探针按实际端点版本核验。 |
| 验收标准 | 设置与清除密钥在密码不符时无副作用。请求修订冲突被拒绝。响应和日志找不到合成密钥原文，清除后厂商为禁用状态。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_providers_models.py` |
| 建议工具 | Codex |
| 并行组 | A06 |

#### D8-112 AI 场景配置存储与 Prompt 版本库

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 1 人日 |
| 依赖 | D8-111 |
| 允许修改 | `backend/app/ai/`（场景配置模型与 Prompt 版本库），新增 Alembic 迁移。测试 `backend/tests/integration/ai/test_prompt_catalog.py` |
| 依据 | docs/07 §11.3～§11.5，docs/08 §16.5（AI-23～AI-24），docs/09 §5～§6 |
| 实现要点 | 1. 代码模板与对应输出模型、规范化内容摘要及版本一起登记，重复启动只导入一次。<br>2. 给场景路由和调用记录先提供配置、模板、Schema 的稳定版本引用。<br>3. 模板列表与版本详情分别用契约的字段投影，模板编辑归 V1.1。 |
| 验收标准 | 两次导入相同模板不增加版本。八个场景可按模板版本从详情读取准确正文和输出 Schema，版本号与不同内容冲突时失败。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_prompt_catalog.py` |
| 建议工具 | Codex |
| 并行组 | A03 |

#### D8-113 调用尝试、加密原文与 180 天清理

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 1.5 人日 |
| 依赖 | D8-107、D8-112、T022 的〈作业框架与租约〉、T022 的〈配置与密钥〉 |
| 允许修改 | `backend/app/ai/`（调用仓储、加密原文、清理），`backend/app/worker.py`（清理任务注册），新增 Alembic 迁移。测试 `backend/tests/integration/ai/test_call_retention.py` |
| 依据 | docs/05 §3，docs/06 §3.4、§3.6，docs/07 §11.6～§11.7、§11.9～§11.10，docs/09 §7 |
| 实现要点 | 1. 学生调用和系统调用沿各自作用域记录，实际或可能写出的尝试使用稳定调用链序号。<br>2. 非法响应也保留加密原文。确认零字节发送时回收意图，未知与部分交接各自记录。<br>3. 原文查询即时检查期限，03:30 清理密文，保留元数据、结构化结果与人工修正引用。<br>4. 清理服务供还原开放前复用，应用日志只记录分类与标识摘要。 |
| 验收标准 | 合成非法响应入库后仅存密文，过期读取立即标为已过期。定时清理与重复执行均保留调用引用及校验结果。确认零字节的尝试不会增加调用行。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_call_retention.py` |
| 建议工具 | Codex |
| 并行组 | A04 |

#### D8-114 文本与图片合成探针

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 1 人日 |
| 依赖 | D8-113、T022 的〈请求防重回执〉 |
| 允许修改 | `backend/app/ai/`（探针服务与路由）。测试 `backend/tests/integration/ai/test_synthetic_probe.py` |
| 依据 | docs/07 §10.16、§11.9，docs/08 §16.3（AI-11～AI-12），docs/09 §2 |
| 实现要点 | 1. 固定无个人信息的短文本及合成题图，调用归系统作用域。<br>2. 先持久占用探针名额再发送，重放返回首次结果，另一键的同时探针按契约返回进行中错误。<br>3. 探针成功凭据绑定模型、种类与端点版本。切换端点后旧记录供追溯。 |
| 验收标准 | 对同模型并发发起探针，以桩服务器收到的数据验证防重和合成输入。同键异参被拒绝。更换端点后历史成功记录不能作为新端点验证。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_synthetic_probe.py` |
| 建议工具 | Codex |
| 并行组 | A05 |

#### D8-115 第三方图片厂商清单与接收方变更

| 字段 | 内容 |
| --- | --- |
| 模块 | `profile`、`ai` |
| 估算 | 1.5 人日 |
| 依赖 | D8-114、T022 的〈重输密码〉、T022 的〈审计日志〉 |
| 允许修改 | `backend/app/profile/`（图片厂商与授权模型、管理命令），`backend/app/ai/`（厂商配置边界），新增 Alembic 迁移。测试 `backend/tests/integration/profile/test_image_vendor_admin.py`、`backend/tests/integration/ai/test_provider_endpoint_update.py` |
| 依据 | docs/07 §3.10～§3.12，docs/08 §13.1、§16.2（AI-04）、§16.3～§16.4（AI-13～AI-16），docs/09 §2、§4 |
| 实现要点 | 1. 厂商改址和清单编辑共用接收方核验及版本门闩。已存在授权记录（含已撤回）的接收方身份变更受保护。<br>2. 首次授权、停用清单与改前缀共享清单行的并发协议，核实失效与停用一并提交。<br>3. 使用当前端点版本的图片探针证明启用前置，清单管理只返回授权学生数。 |
| 验收标准 | 端点改址或清单更新可拒绝已绑定授权的接收方变更。启用需要新端点的有效图片探针和核实记录。错误密码与旧修订不推进清单版本。与首次授权竞态在 D8-116 联验。 |
| 验证命令 | `uv run pytest tests/integration/profile/test_image_vendor_admin.py tests/integration/ai/test_provider_endpoint_update.py` |
| 建议工具 | Codex |
| 并行组 | A07 |

#### D8-116 家长隐私签署与逐厂商图片授权

| 字段 | 内容 |
| --- | --- |
| 模块 | `profile` |
| 估算 | 1.5 人日 |
| 依赖 | D8-115、T022 的〈权限声明与 ScopedRepository〉、T022 的〈审计日志〉、T022 的〈outbox 与事件分发〉 |
| 允许修改 | `backend/app/profile/`（家长隐私、授权和管理端签署视图）。测试 `backend/tests/integration/profile/test_student_consents.py` |
| 依据 | docs/05 §2.1，docs/06 §3.4，docs/07 §3.8～§3.12，docs/08 §12.2（§12.2.1～§12.2.5）、§13.4（AU-11～AU-12）、§16.4，docs/09 §4 |
| 实现要点 | 1. 普通隐私同意与逐厂商图片授权分别读写，撤回前者的事务同时撤回该生所有有效外发授权。<br>2. 首次授权从同一清单行锁内重读实际接收方及版本。撤回路径覆盖厂商已经停用的场景。<br>3. 授权变更提交时推进版本并写历史和撤回事件，读时按当前授权生效，重新签署后逐厂商重新授权。<br>4. 管理端签署摘要和图片授权历史使用受控投影。 |
| 验收标准 | 撤回立即关停新处理，事件延迟期间也可读到现行状态。历史可追溯。同生双家长并发、首次授权与接收方变更竞态、清单停用后撤回、过期签署版本及跨学生均有用例。 |
| 验证命令 | `uv run pytest tests/integration/profile/test_student_consents.py` |
| 建议工具 | Codex |
| 并行组 | A08 |

#### D8-117 AI 场景路由配置、阈值与 Prompt 切换

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 1 人日 |
| 依赖 | D8-115 |
| 允许修改 | `backend/app/ai/`（场景配置版本与管理路由）。测试 `backend/tests/integration/ai/test_scene_configuration.py` |
| 依据 | docs/07 §11.3～§11.5，docs/08 §16.5（AI-17～AI-22），docs/09 §3、§5～§6 |
| 实现要点 | 1. 现行配置的推进、切回与 Prompt 切换复用同一能力检查及并发控制。<br>2. 启用前复核探针端点和模型能力。按逻辑任务固定场景配置、Prompt 和 Schema 版本。<br>3. 与题目自动发布暂停使用各自的状态来源，暂停与恢复的端点由 T024 的〈题目审核、抽检与 Prompt 暂停〉提供。 |
| 验收标准 | 八个场景均可读取配置版本。并发切换只生效一次，旧配置任务重试仍用原版本。当前能力不匹配的配置无法启用。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_scene_configuration.py` |
| 建议工具 | Codex |
| 并行组 | A08 |

#### D8-118 AI 场景执行、重试与降级

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 1.5 人日 |
| 依赖 | D8-117、T022 的〈作业框架与租约〉 |
| 允许修改 | `backend/app/ai/`（路由执行、调用链与并发限制）。测试 `backend/tests/integration/ai/test_scene_routing.py` |
| 依据 | docs/06 §3.4，docs/07 §11.3、§11.6、§11.9，docs/09 §1、§3～§5、§7 |
| 实现要点 | 1. 从持久尝试状态恢复次数和工作版本，用注入时钟测试退避、截止时间及跨进程并发。<br>2. 区分可重试故障和终止原因，主备和独立复核各自校验能力，每次交接前都验证当前尝试。<br>3. 图片分支把实际目标、净化载荷与本次一次性写出动作交给门槛。拦截返回明确路径。<br>4. 结构校验失败和有响应的低置信度分别处理，候选分流留给各业务模块。 |
| 验收标准 | 桩服务器实测主模型超时和非法响应的次数符合限额，且最多调用一个备用。门槛终止、认证故障、复核者重复及租约接管覆盖零误投和版本固定。多 worker 合计不超过有效并发额度。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_scene_routing.py` |
| 建议工具 | Codex |
| 并行组 | A09 |

#### D8-119 AI 管理调用日志与日计量对账

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 1.5 人日 |
| 依赖 | D8-118 |
| 允许修改 | `backend/app/ai/`（调用元数据、日计量与受控聚合），新增 Alembic 迁移。测试 `backend/tests/integration/ai/test_usage_and_calls.py` |
| 依据 | docs/07 §11.6～§11.11，docs/08 §13.1、§16.6（AI-25～AI-27），docs/09 §7 |
| 实现要点 | 1. 以同一计数语义输出按上海自然日的统计与可复核日志，使实际写出、未知交接和门槛拦截可以分别对账。<br>2. Token、单价版本、币种和缺少费用覆盖的次数各自保留，重试与备用按尝试记账。<br>3. 合并两类调用时游标和详情定位均包含来源，只投影管理端允许的元数据。 |
| 验收标准 | 混合学生调用、系统草拟及探针时，同过滤下用量和实际发送日志一致。含跨日、未知交接、缺 usage、重复聚合和同一时间戳跨来源分页的用例。纯管理员响应中只含允许的投影。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_usage_and_calls.py` |
| 建议工具 | Codex |
| 并行组 | A10 |

### 4.3 知识点版本、导入与审核

#### D8-120 知识点条目与不可变版本

| 字段 | 内容 |
| --- | --- |
| 模块 | `curriculum` |
| 估算 | 2 人日 |
| 依赖 | D8-105 |
| 允许修改 | `backend/app/curriculum/`（版本模型、关联、管理路由），新增 Alembic 迁移。测试 `backend/tests/integration/curriculum/test_knowledge_point_versions.py` |
| 依据 | docs/05 §1.4，docs/07 §4.2、§4.8～§4.11，docs/08 §14.1、§14.5（AC-17～AC-25），docs/10 §1～§2 |
| 实现要点 | 1. 手工新建、编辑与批量导入复用同一版本创建入口，锁主记录后判定待审版本冲突。<br>2. 在版本快照校验课时归属、前置无环和引用集合。生效关系由发布路径统一切换。<br>3. 元数据更改与内容版本分开，列表、详情、历史和差异显示以各自指针定位。 |
| 验收标准 | 并发建立新版本后至多有一个待审版。重读历史内容和对比的结果稳定。无效关联被拒绝，已有生效版在新版待审时仍可读取。 |
| 验证命令 | `uv run pytest tests/integration/curriculum/test_knowledge_point_versions.py` |
| 建议工具 | Codex |
| 并行组 | A06 |

#### D8-121 数学种子与模板批量导入

| 字段 | 内容 |
| --- | --- |
| 模块 | `curriculum` |
| 估算 | 1.5 人日 |
| 依赖 | D8-120、T022 的〈依赖锁定与发行物审查〉 |
| 允许修改 | `backend/app/curriculum/`（导入器和管理路由）。使用 `seeds/curriculum/math-rj2024-5a.json` 与 `seeds/templates/` 作为输入。测试 `backend/tests/integration/curriculum/test_imports.py` |
| 依据 | docs/05 §2.6，docs/07 §4.3，docs/08 §14.4（AC-16），docs/10 §1、§5～§6、§9 |
| 实现要点 | 1. 目录和知识点模板处理 CSV/XLSX，种子目录处理 JSON，逐行校验并保留源行号与跨册前置引用。<br>2. 预览使用文件摘要，提交重验同一内容和当前库状态，任一行不合格即回滚整批。<br>3. 按自然编码和规范内容识别重复。对离线种子保留来源渠道及待审状态，按 §4.3 处理人工追溯。<br>4. 导入调用版本基座判定待审并发，审核再决定生效。 |
| 验收标准 | 数学种子重导时目录与知识点版本数稳定。可复现文件摘要不符、旧预览遇到并发修改、重复编号、无效上级和环状前置。提交失败库内容不变。 |
| 验证命令 | `uv run pytest tests/integration/curriculum/test_imports.py` |
| 建议工具 | Codex |
| 并行组 | A04 |

#### D8-122 家庭端已发布教材与知识点查询

| 字段 | 内容 |
| --- | --- |
| 模块 | `curriculum` |
| 估算 | 1 人日 |
| 依赖 | D8-107、D8-120 |
| 允许修改 | `backend/app/curriculum/`（家庭目录、查询及业务只读契约）。测试 `backend/tests/integration/curriculum/test_published_catalog.py` |
| 依据 | docs/07 §4.2、§4.4～§4.11，docs/08 §8.1～§8.2（§8.2.1～§8.2.3），docs/10 §1～§2 |
| 实现要点 | 1. 学生路径先验证当前角色和本生学科教材范围。目录按教学顺序投影当前进度和选学条件。<br>2. 知识点读当前生效指针，用稳定编码为识别、出题和掌握度提供已发布候选。<br>3. 跨册前置跳转核对授权教材，保留跨册未学提示所需信息。 |
| 验收标准 | 从家庭 API 可查目录、知识点列表和详情。跨学生册次和未发布点请求被拒绝。旧生效版在新稿待审或驳回后仍可读。 |
| 验证命令 | `uv run pytest tests/integration/curriculum/test_published_catalog.py` |
| 建议工具 | Codex |
| 并行组 | A05 |

#### D8-123 AI 知识点草拟作业

| 字段 | 内容 |
| --- | --- |
| 模块 | `curriculum`、`ai` |
| 估算 | 1.5 人日 |
| 依赖 | D8-118、D8-120、T022 的〈作业框架与租约〉、T022 的〈请求防重回执〉 |
| 允许修改 | `backend/app/curriculum/`（草拟请求、任务与候选）、`backend/app/worker.py`（草拟任务注册），新增 Alembic 迁移。测试 `backend/tests/integration/curriculum/test_kp_draft_jobs.py` |
| 依据 | docs/05 §1.4、§2.6，docs/06 §2.2、§3.4，docs/07 §4.12、§10.13、§10.16，docs/08 §14.6（AC-26～AC-28），docs/09 §3、§5 |
| 实现要点 | 1. 组合入口将公共教材内容交给已登记的 AI 场景，固定输入上下文、模板和配置。<br>2. 把响应里的缺项、逐字段置信度及系统调用引用保留到待审核候选，分清结构错误与可补录的缺项。<br>3. 幂等重放及租约接管复用请求，重复候选仍按待审唯一性检查。 |
| 验收标准 | 桩的合法、缺项、重复编号、非法 JSON 和超时样例均可从草拟请求列表、详情及待审记录核对。租约接管后仅当前尝试写入结果，所有调用留在系统作用域。 |
| 验证命令 | `uv run pytest tests/integration/curriculum/test_kp_draft_jobs.py` |
| 建议工具 | Codex |
| 并行组 | A10 |

#### D8-124 知识点审核、发布与家长快审

| 字段 | 内容 |
| --- | --- |
| 模块 | `curriculum` |
| 估算 | 1.5 人日 |
| 依赖 | D8-122、D8-123、T022 的〈outbox 与事件分发〉 |
| 允许修改 | `backend/app/curriculum/`（审核队列与发布服务）、`backend/app/main.py`（发布事件注册）。测试 `backend/tests/integration/curriculum/test_kp_review.py` |
| 依据 | docs/05 §1.4、§2.6，docs/07 §4.2、§4.8～§4.12、§10.8、§10.15，docs/08 §8.3（§8.3.1～§8.3.2）、§14.7（AC-29～AC-31） |
| 实现要点 | 1. 家长与管理员两个入口复用同一审核决定事务，分别执行业务范围与管理身份校验。<br>2. 缺发布字段时走补齐后通过。修改后通过保留草拟或旧待审版本，更新当前版、关系和审计由同一事务完成。<br>3. 发布事件仅分发给受影响学生，生效版本与事件登记在同一提交边界。 |
| 验收标准 | 两个入口并发处理同条目时只有一笔生效。缺字段原样通过被拒绝，补齐后可发布并保留原内容。驳回后旧版继续生效，事件和发布指针可对账。 |
| 验证命令 | `uv run pytest tests/integration/curriculum/test_kp_review.py` |
| 建议工具 | Codex |
| 并行组 | A11 |

### 4.4 上传、识别作业与图片授权交接

#### D8-125 逐图上传、试卷批次与写作资料

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition` |
| 估算 | 1 人日 |
| 依赖 | D8-107、T022 的〈storage〉、T022 的〈文件下载与下载凭证〉、T022 的〈请求防重回执〉 |
| 允许修改 | `backend/app/recognition/`（上传、批次与资料路由）、`backend/app/main.py`（初次注册路由），新增 Alembic 迁移。测试 `backend/tests/integration/recognition/test_uploads.py` |
| 依据 | docs/05 §2.2，docs/06 §3.5，docs/07 §5.3～§5.4，docs/08 §4.2、§6.2（§6.2.1～§6.2.3、§6.2.5） |
| 实现要点 | 1. 按文件头、大小和可解码性验收 JPEG/PNG，批次与页码使用同生作用域。<br>2. 上传请求重放只复用就绪资产。为重复指纹提示与用户明确继续区分请求幂等键和图像指纹。<br>3. 写作资料和手录配图使用各自用途，只保存供对应业务读取。 |
| 验收标准 | 同一试卷可逐页并发上传，损坏页不影响其他页。HEIC 原件、跨生批次和无权下载被拒。写作资料可列出并保持零识别作业、零 AI 调用。 |
| 验证命令 | `uv run pytest tests/integration/recognition/test_uploads.py` |
| 建议工具 | Codex |
| 并行组 | A12 |

#### D8-126 图像预处理、净化与上传修订

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition` |
| 估算 | 1 人日 |
| 依赖 | D8-125、T022 的〈依赖锁定与发行物审查〉 |
| 允许修改 | `backend/app/recognition/`（预处理和上传修订）。测试 `backend/tests/unit/recognition/test_preprocess.py`、`backend/tests/integration/recognition/test_upload_revision.py` |
| 依据 | docs/05 §2.2，docs/06 §3.4～§3.5，docs/07 §5.4，docs/08 §6.2.4，docs/09 §4 |
| 实现要点 | 1. 将旋转、透视纠偏、裁剪与遮挡映射到同一坐标口径，按最终编码核查遮挡像素和元数据净化。<br>2. 原图和派生图按学生前缀隔离，重涂与纠偏撤销从仍受保护的基础图重新生成。<br>3. 写入新修订前校验作业状态及上传者。派生图成功发布后才作为后续可用载荷。 |
| 验收标准 | 用带 EXIF、人工标记和透视边界的合成图验证净化、遮挡与纠偏可撤销。允许重涂的图获得新修订，正在消费的旧版本、跨生访问及过期修订均被拦截。 |
| 验证命令 | `uv run pytest tests/unit/recognition/test_preprocess.py tests/integration/recognition/test_upload_revision.py` |
| 建议工具 | Codex |
| 并行组 | A13 |

#### D8-127 识别作业状态机、入队与重试恢复

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition` |
| 估算 | 1.5 人日 |
| 依赖 | D8-116、D8-117、D8-126、T022 的〈作业框架与租约〉、T022 的〈统一错误响应与错误码〉 |
| 允许修改 | `backend/app/recognition/`（状态机、作业仓储、轮询与订阅）、`backend/app/worker.py`（作业和订阅注册），新增 Alembic 迁移。测试 `backend/tests/unit/recognition/test_job_states.py`、`backend/tests/integration/recognition/test_recognition_jobs.py` |
| 依据 | docs/05 §1.1、§3，docs/06 §3.2、§3.4，docs/07 §5.2、§5.5，docs/08 §4.1、§6.3（§6.3.1、§6.3.3～§6.3.4） |
| 实现要点 | 1. 入队固定学科、上传修订与授权上下文。重入队使用同生当前允许的上传修订，沿用任务标识。<br>2. 轮询和列表用同一即时状态投影，先投影再筛选，事件延迟也显示撤回，重授后旧作业保持作废。<br>3. 认领、续租、滞留回收与结果发布均核对当前 attempt 和栅栏，区分作业认领次数与厂商交接尝试。<br>4. 恢复工件发布时根据当前尝试的最终键与暂存件续跑，候选对外可见受就绪边界约束。 |
| 验收标准 | 全状态转移、复用任务重试、跨生轮询、并发认领、旧尝试写入及提交后重命名前的中断恢复均有用例。同批一图失败其余仍可完成。 |
| 验证命令 | `uv run pytest tests/unit/recognition/test_job_states.py tests/integration/recognition/test_recognition_jobs.py` |
| 建议工具 | Codex |
| 并行组 | A14 |

#### D8-128 每次图片外发的 image_gate 与授权撤回

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition`、`ai`、`profile` |
| 估算 | 2 人日 |
| 依赖 | D8-102、D8-118、D8-127、T022 的〈配置与密钥〉 |
| 允许修改 | `backend/app/recognition/`（门槛、交接与外发仓储），新增 Alembic 迁移。测试 `backend/tests/integration/recognition/test_image_gate.py`、`backend/tests/ops/test_image_dispatch_erasure.py` |
| 依据 | docs/03 §10 第 7、10 项，docs/06 §3.4～§3.5、§3.8.5、§7，docs/07 §3.10～§3.12、§5.8、§11.6，docs/08 §12.2.4、§16.4，docs/09 §1、§4 |
| 实现要点 | 1. 绑定实际端点、最终净化字节和发送尝试号，在锁外做五项预检，实际写出固定先锁清单行再锁授权行。<br>2. 复核通过后持两行锁直至请求数据交接完成，等待响应放在锁外。传输超时先终止交接再放锁。<br>3. 重试、备用、第二视觉复核和租约接管各自重新验证。门槛拦截、已知部分写出和结果不明分开记录。<br>4. 在桩的请求接收端计数，用同步屏障控制撤回、停用和交接顺序，覆盖事件延迟和旧备份补删。 |
| 验收标准 | 撤回或清单停用先提交、准备后撤回、撤回后重试或接管，桩新增零请求。交接先完成时桩收到一笔并保留授权版本，其后的请求为零。未授权备用、存疑身份标签、敏感元数据均零新增请求及调用行。事件投递延迟时轮询立即显示已撤回，可选复核缺授权时保留候选待审。含授权与外发记录的整档删除和旧备份还原补删由本卡与 T022 联合验证。 |
| 验证命令 | `uv run pytest tests/integration/recognition/test_image_gate.py tests/ops/test_image_dispatch_erasure.py` |
| 建议工具 | Codex |
| 并行组 | A15 |

#### D8-129 识别执行、模型复核与候选工件

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition` |
| 估算 | 2 人日 |
| 依赖 | D8-128、D8-122、T024 的〈mathcheck 判分与重算〉 |
| 允许修改 | `backend/app/recognition/`（识别执行、候选和字段仓储），新增 Alembic 迁移。测试 `backend/tests/integration/recognition/test_recognition_pipeline.py` |
| 依据 | docs/05 §1.1、§2.2，docs/06 §3.4～§3.5，docs/07 §5.5～§5.7，docs/08 §6.1，docs/09 §3～§5、§7，docs/12 §5 |
| 实现要点 | 1. 同一张图拆出多题并绑定页码、裁剪图和配图，图表作为配图保存，数学结论走程序重算或人工确认。<br>2. 用本地 OCR 交叉比对，第二视觉复核仅针对存疑字段，保留原字段及复核来源。<br>3. 以已发布知识点和净化文本生成知识点、错因候选，缺条件、冲突或低置信度按字段分流。<br>4. 纯本地路径留存来源与人工补全提示，结果和工件使用最新尝试的发布记录。 |
| 验收标准 | 多题页、公式、竖式、几何配图、低置信度、不可辨识、无图片厂商均有合成用例，两种红笔重算冲突各有至少三例。候选读取契约返回相应来源、字段状态和可用的裁剪图。 |
| 验证命令 | `uv run pytest tests/integration/recognition/test_recognition_pipeline.py` |
| 建议工具 | Codex |
| 并行组 | A16 |

#### D8-130 识别候选跨页合并与拆分

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition` |
| 估算 | 1.5 人日 |
| 依赖 | D8-129 |
| 允许修改 | `backend/app/recognition/`（候选结构变更与发布），按 docs/07 §5 落定范围新增 Alembic 迁移。测试 `backend/tests/integration/recognition/test_merge_split.py` |
| 依据 | docs/05 §2.2，docs/06 §3.4～§3.5，docs/07 §5，docs/08 §6.4.5～§6.4.6 |
| 实现要点 | 1. 合并按同生同试卷验证所有页区及锚点，拆分核对新区域仍在原题和源图范围内。<br>2. 再用已核验源页生成派生图并绑定图表，保留父子来源与原修订。<br>3. 持久发布就绪后才交付新候选，原候选废弃与新候选可见采用同一生效边界，失败可重试。 |
| 验收标准 | 跨页合并和单题拆分均保留来源、图件及待审状态。跨生或跨卷合并、越界拆分和已确认项被拒。并发结构变更及派生图中断时无半发布候选。 |
| 验证命令 | `uv run pytest tests/integration/recognition/test_merge_split.py` |
| 建议工具 | Codex |
| 并行组 | A17 |

### 4.5 确认入库、错题本与业务读模型

#### D8-131 错题入库内核、重复题组与证据事件

| 字段 | 内容 |
| --- | --- |
| 模块 | `mistakes` |
| 估算 | 2 人日 |
| 依赖 | D8-122、D8-129、T022 的〈权限声明与 ScopedRepository〉、T022 的〈outbox 与事件分发〉 |
| 允许修改 | `backend/app/mistakes/`（错题事务、仓储与事件契约），新增 Alembic 迁移。测试 `backend/tests/integration/mistakes/test_ingestion_and_evidence.py` |
| 依据 | docs/05 §1.2，docs/06 §2.3，docs/07 §5.6、§6.2～§6.5、§6.7～§6.11，docs/11 §2.1～§2.2、§2.6 |
| 实现要点 | 1. 用同生题面指纹复用完全相同的原错题。一次多小问出错共享动作次数，每个答错小问有独立证据来源。<br>2. 同知识点归组保留各自错题，首入库锁定教材历史归属。并发重拍与同一请求重放分开验证。<br>3. 依据来源及有效性发布完整修订快照或撤回，与错题写入同事务登记。练习回流的掌握证据走作答通道。<br>4. 互指外键由两端表均存在后的迁移接入，错题与练习回流的引用按 T026 定稿联验。 |
| 验收标准 | 同图重交与独立重复出错有不同计数。并行入库相同题面只产生一张有效原错题卡，多小问证据各可追溯。更正、撤回及重投用例验证修订快照和 outbox 的原子性。 |
| 验证命令 | `uv run pytest tests/integration/mistakes/test_ingestion_and_evidence.py` |
| 建议工具 | Codex |
| 并行组 | A18 |

#### D8-132 手工错题、内容更正、错因与家长确认

| 字段 | 内容 |
| --- | --- |
| 模块 | `mistakes` |
| 估算 | 2 人日 |
| 依赖 | D8-125、D8-131、T022 的〈审计日志〉、T022 的〈请求防重回执〉 |
| 允许修改 | `backend/app/mistakes/`（手录、版本、错因和路由）、`backend/app/main.py`（初次注册路由），新增 Alembic 迁移。测试 `backend/tests/integration/mistakes/test_mistake_edits_and_causes.py` |
| 依据 | docs/05 §1.2、§2.5，docs/07 §6.6、§6.8～§6.12，docs/08 §6.5.4～§6.5.6、§6.5.8、§8.4.5，docs/11 §2.6、§8 |
| 实现要点 | 1. 手录与更正复用入库及小问校验，核对同生图件和已发布知识点，保留旧题位与历史归属。<br>2. 题面版本和并发修订分别推进。打印资格绑定当前家长确认版本，标记类更新按各自版本语义处理。<br>3. 学生错因是补充候选，证据不足为未知，粗心结论须人工确认。<br>4. 证据属性改动通过已约定的更正与重放契约处理，回流题沿作答归属更新同一份结论。 |
| 验收标准 | 学生手录待家长补确认。改题干或答案使旧确认失效，家长可确认当前版。错因补充与人工结论可分别核对。更正只调度一份有效重放，历史归属和原作答引用仍可读取。 |
| 验证命令 | `uv run pytest tests/integration/mistakes/test_mistake_edits_and_causes.py` |
| 建议工具 | Codex |
| 并行组 | A19 |

#### D8-133 识别确认队列、人工确认与自动入库

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition`、`mistakes` |
| 估算 | 1.5 人日 |
| 依赖 | D8-108、D8-116、D8-129、D8-132 |
| 允许修改 | `backend/app/recognition/`（队列与候选操作）、`backend/app/mistakes/`（确认入库行为）、`backend/app/worker.py`（自动入库装配）。测试 `backend/tests/integration/recognition/test_confirmation_queue.py` |
| 依据 | docs/05 §1.2、§2.2，docs/06 §2.2～§2.3，docs/07 §5.6～§5.7、§6.6，docs/08 §6.3.2、§6.4.1～§6.4.4、§12.1，docs/09 §5 |
| 实现要点 | 1. 候选读模型按上传者、监护人和当前工件就绪状态返回。同一批次稳定排序。<br>2. 把字段人工核对、配图补录与答案冲突处理收敛到确认事务，校验修订后转交错题写入。<br>3. 自动入库和学生操作在生效时读当前设置，按有效的高置信度和本人权限判定。二者与家长确认分别记录题面资格。<br>4. 丢弃仅作用于入库前候选，两位家长同时确认只能产出一份错题入库结果。 |
| 验收标准 | 队列显示存疑字段、原值及下一条。低置信度、红笔冲突、未补配图或无权操作时没有有效错题。两位家长并发确认只入库一次。高置信度自动或学生确认的题保持待家长补确认。 |
| 验证命令 | `uv run pytest tests/integration/recognition/test_confirmation_queue.py` |
| 建议工具 | Codex |
| 并行组 | A20 |

#### D8-134 错题本查询、筛选与练习记录

| 字段 | 内容 |
| --- | --- |
| 模块 | `mistakes` |
| 估算 | 1 人日 |
| 依赖 | D8-132、T024 的〈作答与判分〉、T024 的〈FSRS 卡片与今日复习〉 |
| 允许修改 | `backend/app/mistakes/`（错题读模型与路由）。测试 `backend/tests/integration/mistakes/test_mistake_queries.py` |
| 依据 | docs/05 §1.2，docs/07 §6.3～§6.6、§7.3～§7.5、§9.2，docs/08 §6.5.1～§6.5.3，docs/11 §2.7、§7 |
| 实现要点 | 1. 列表与详情共享历史归属和实时练习统计口径，筛选和排序使用同样的有效作答及卡片到期来源。<br>2. 练习记录只通过同生题位和本题引用取数，派生字段从已生效判分读取。<br>3. 学生视图默认收起正确答案、解析及含答案图件，家长视图按契约提供完整字段。 |
| 验收标准 | 换教材与改知识点版本后原题仍可按旧归属筛选。新增或更正有效练习即可反映最近练习、计数与历史排序。跨生题位与答案图件访问被拒。 |
| 验证命令 | `uv run pytest tests/integration/mistakes/test_mistake_queries.py` |
| 建议工具 | Codex |
| 并行组 | A21 |

#### D8-135 学生展开答案与答案图件授权

| 字段 | 内容 |
| --- | --- |
| 模块 | `mistakes` |
| 估算 | 1 人日 |
| 依赖 | D8-134、T024 的〈作答与判分〉、T022 的〈文件下载与下载凭证〉 |
| 允许修改 | `backend/app/mistakes/`（查看事件、答案可见性、读取路由），按 T026 定稿新增 Alembic 迁移。测试 `backend/tests/integration/mistakes/test_answer_views.py` |
| 依据 | docs/06 §3.2、§3.5，docs/07 §6.6，docs/08 §4.2、§6.5.7、§7.3.3，docs/11 §7.2 |
| 实现要点 | 1. 在返回答案和图件前按当前版本及小问范围登记同生查看事件，重放沿用已有事件。<br>2. 正在重做原错题时复用活动题位的三级提示核验。直接查询文件也做实时检查。<br>3. 家长更改题面或另一个小问仍待提示确认时，旧的查看资格按范围失效。 |
| 验收标准 | 同事件重放只增加一次计数。重做中未经相应小问确认无法从响应或文件入口取得答案。内容换版后旧查看事件不能解锁新答案。 |
| 验证命令 | `uv run pytest tests/integration/mistakes/test_answer_views.py` |
| 建议工具 | Codex |
| 并行组 | A22 |

#### D8-136 学生个人进步与连续学习天数

| 字段 | 内容 |
| --- | --- |
| 模块 | `profile` |
| 估算 | 0.5 人日 |
| 依赖 | D8-107、T024 的〈作答与判分〉、T024 的〈掌握度引擎〉 |
| 允许修改 | `backend/app/profile/`（进步响应）、`backend/app/main.py`（只读服务装配）。测试 `backend/tests/integration/profile/test_student_progress.py` |
| 依据 | docs/04 §2，docs/08 §5.2.7、§8.1，docs/13 §7（P-S09） |
| 实现要点 | 1. 聚合已结算的同生有效活动，以 Asia/Shanghai 自然日去重。<br>2. 通过已有掌握度查询投影学生用三档，不另存计数。<br>3. 空记录和作答失效都经同一聚合口径，响应只给本人的进步字段。 |
| 验收标准 | 无有效活动时返回空进度或零值且无其他学生数据。同一天多次活动只算一天，跨午夜和改判失效的样例按确定性口径计算三档数量及连续天数。 |
| 验证命令 | `uv run pytest tests/integration/profile/test_student_progress.py` |
| 建议工具 | Codex |
| 并行组 | A17 |

#### D8-137 家长单记录追溯与系统原文读取

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 1.5 人日 |
| 依赖 | D8-119、D8-133、T024 的〈题库与题目版本〉、T024 的〈作答与判分〉、T024 的〈仪表盘与诊断〉、T024 的〈周报〉 |
| 允许修改 | `backend/app/ai/`（追溯与原文路由）、`backend/app/main.py`（登记记录所有者的查验接口）。测试 `backend/tests/integration/ai/test_trace_access.py` |
| 依据 | docs/06 §2.2、§3.2～§3.3，docs/07 §11.6～§11.7、§11.9～§11.10，docs/08 §12.3（§12.3.1～§12.3.2）、§16.7（AI-28），docs/09 §7 |
| 实现要点 | 1. 六种记录类型先由所有者验证同生归属，再交给 AI 追溯读取允许的调用链和对应版本。<br>2. 按角色、学生、记录与调用四项核验后才解密。管理端原文入口仅对系统调用开放。<br>3. 过期、无响应与密文缺失各有响应，单条原文读取走审计，过期后的证据重放仍使用保留引用。 |
| 验收标准 | 同生另一业务记录的调用与跨生调用均拒绝。纯管理员可读系统原文，学生原文由有监护关系的家长按原记录读。过期返回状态且无原文，已保留的证据引用仍可复核。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_trace_access.py` |
| 建议工具 | Codex |
| 并行组 | A23 |

#### D8-138 AI 场景队列与厂商负载概览

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 0.5 人日 |
| 依赖 | D8-119、D8-123、D8-129、T022 的〈作业框架与租约〉、T024 的〈出题与发布校验管线〉、T024 的〈周报〉 |
| 允许修改 | `backend/app/ai/`（队列投影路由）、`backend/app/main.py`（登记各模块的队列聚合契约）。测试 `backend/tests/integration/ai/test_queue_overview.py` |
| 依据 | docs/06 §2.2、§3.4、§3.7，docs/07 §5.5、§10.13、§10.16，docs/08 §13.1、§16.8（AI-29）、§18.3 |
| 实现要点 | 1. 按组合根登记的只读聚合器填充八个场景，单独呈现图片门槛等待。<br>2. 租约状态和近 24 小时统计按相同采样时点读取，缺样本的分位值保持空值。<br>3. 管理端只读计数、时延、稳定错误码与厂商负载。 |
| 验收标准 | 使用至少两个学生的识别任务和一个系统草拟请求验证场景计数、门槛等待及低样本响应。响应字段中无学生或全文作业负载。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_queue_overview.py` |
| 建议工具 | Codex |
| 并行组 | A20 |

### 4.6 覆盖对照

| 依据 | 表、端点或门槛 | 开发卡 |
| --- | --- | --- |
| docs/07 §3 | `users`、`user_roles`、`students`、`student_guardians` | D8-103、D8-107、D8-109、D8-110 |
| docs/07 §3 | `consent_versions`、`student_terms`、`student_settings`、`consents` | D8-106～D8-108、D8-116 |
| docs/07 §3 | `image_vendor_allowlist`、`image_consents`、`image_consent_histories` | D8-115、D8-116、D8-128 |
| docs/07 §4、§10.16 | `textbook_editions`、`terms`、`units`、`lessons`、`knowledge_points`、`knowledge_point_versions`、`knowledge_point_lessons`、`knowledge_point_relations`、`kp_drafts`、`kp_draft_requests` | D8-104～D8-105（目录）、D8-120～D8-124（知识点、导入、草拟与审核） |
| docs/07 §5 | `exam_batches`、`upload_images`、`recognition_tasks`、`recognition_items`、`recognition_fields`、`image_dispatches` | D8-125～D8-130、D8-133 |
| docs/07 §6 | `mistake_groups`、`mistakes`、`mistake_sub_items`、`mistake_error_events`、`mistake_kp_links`、`mistake_causes`。展开答案事件的存储见 T026 定稿 | D8-131～D8-135 |
| docs/07 §11 | `ai_providers`、`ai_models`、`ai_scene_configs`、`prompt_templates`、`prompt_versions` | D8-111～D8-112、D8-114～D8-118 |
| docs/07 §11 | `ai_calls`、`ai_raw_outputs`、`ai_usage_daily`、`ai_system_calls`、`ai_system_raw_outputs`、`ai_system_usage_daily` | D8-113（调用与原文）、D8-119（日计量与日志）、D8-137（受控读取） |
| docs/08 §5 | §5.2.1～§5.2.5（建档、档案与各科学期）、§5.2.7（进步） | D8-107、D8-136 |
| docs/08 §6.2 | §6.2.1～§6.2.3、§6.2.5（批次与上传），§6.2.4（修改预处理） | D8-125、D8-126 |
| docs/08 §6.3～§6.4 | §6.3.1、§6.3.3～§6.3.4（作业），§6.3.2、§6.4.1～§6.4.4（候选与确认），§6.4.5～§6.4.6（合并与拆分） | D8-127、D8-133、D8-130 |
| docs/08 §6.5 | §6.5.1～§6.5.3（错题本读取），§6.5.4～§6.5.6、§6.5.8（手录、更正、错因和家长确认），§6.5.7（答案展开） | D8-134、D8-132、D8-135 |
| docs/08 §8.2～§8.3 | §8.2.1～§8.2.3（已发布目录和知识点），§8.3.1～§8.3.2（家长快审） | D8-122、D8-124 |
| docs/08 §12 | §12.1.1～§12.1.2（设置），§12.2.1～§12.2.5（隐私和授权），§12.3.1～§12.3.2（单记录追溯） | D8-108、D8-116、D8-137 |
| docs/08 §13 | AU-01～AU-04、AU-09～AU-10、AU-13（账号与目录及监护），AU-05～AU-08（凭据），AU-11～AU-12（签署与授权历史），AU-14～AU-16（同意书版本） | D8-109、D8-110、D8-116、D8-106 |
| docs/08 §14.2～§14.4 | AC-01～AC-06（教材册次），AC-07～AC-15（目录），AC-16（预览与提交） | D8-104、D8-105、D8-121 |
| docs/08 §14.5～§14.7 | AC-17～AC-25（版本），AC-26～AC-28（AI 草拟），AC-29～AC-31（审核） | D8-120、D8-123、D8-124 |
| docs/08 §16.2～§16.4 | AI-01～AI-03、AI-05～AI-10（厂商、模型与密钥），AI-11～AI-12（探针），AI-04、AI-13～AI-16（改址与清单） | D8-111、D8-114、D8-115 |
| docs/08 §16.5 | AI-17～AI-22（现行配置与切换），AI-23～AI-24（模板与版本） | D8-117、D8-112 |
| docs/08 §16.6～§16.8 | AI-25～AI-27（统计与日志），AI-28（系统原文），AI-29（队列） | D8-119、D8-137、D8-138 |
| V1.1 范围 | docs/08 §5.2.6（升学期）、§5.3.1～§5.3.4（学习目标）、§8.5.1（知识点图谱）。§12.1 的每日预算与遗忘提醒、§16.1 的 Prompt 编辑随 V1.1 启用 | 后续批次（docs/14 §1.1） |
| docs/06 §7 | 静态检查、单元测试、集成测试、越权与身份验证 | §2.4 通用门槛。D8-101、D8-102、D8-126～D8-128 验证适配、OCR、净化与状态，所有 API 和作业接入 T022 的〈越权测试生成器〉 |
| docs/06 §7 | 作业可靠性（重复执行、接管、旧尝试、重复事件、发布中断恢复） | D8-118、D8-123、D8-127～D8-131、D8-133 |
| docs/06 §7 | 隐私门槛、整档删除与还原演练 | D8-115～D8-116、D8-125～D8-129、D8-137 提供业务用例。D8-128 与 T022 的〈整档删除与删除登记〉、〈备份与还原〉联合验收 |
| docs/06 §7 | 供应链扫描与 SBOM | T022 的〈依赖锁定与发行物审查〉统一负责，D8-101、D8-121、D8-126 沿用审查结果 |

## 5. 第八阶段：后端 B（D8-201～299）— T024

> 待 T024 填写。

**本节预期提供的能力**：〈mathcheck 判分与重算〉〈题库与题目版本〉〈出题与发布校验管线〉〈题目审核、抽检与 Prompt 暂停〉〈公共题库管理〉〈练习任务与组题〉〈作答与判分〉〈改判与重放触发〉〈练习回流错题〉〈掌握度引擎〉〈掌握度重放与参数版本〉〈FSRS 卡片与今日复习〉〈仪表盘与诊断〉〈周报〉〈组卷与 PDF 渲染〉

## 6. 第八阶段：前端（D8-301～399）— T025

> T025 填写（2026-12-05）。共 30 张卡（`D8-301`～`D8-330`），估算合计 **48.0 人日**。覆盖 `frontend/` pnpm 工作区、3 个共享包、`apps/web`（学生端 14 页、家长端 20 页 + 4 个共享页家长视图）、`apps/admin`（管理端 17 页 + 题目审核管理端视图）、公共页 P-C01～P-C04、PWA 离线提示、拍照 HEIC 转码实测与 Playwright E2E 骨架。视觉与交互以 `docs/13` §5～§10 为准，**不复用 `prototypes/` 代码，只复用视觉规范与状态清单**（决策 0012、0013）。页面卡依赖对应后端能力，允许先基于 `packages/api-client` 生成类型与 mock 数据并行开发，联调验收在本卡内完成。

**本节预期提供的能力**：〈前端工作区与 CI〉（`D8-301`）〈api-client 生成〉（`D8-302`）〈math-render 与数字键盘〉（`D8-304`）〈shared 词表与枚举〉（`D8-303`）〈web 布局、路由与登录〉（`D8-305`）〈学生端页面〉（`D8-307`～`D8-312`）〈家长端页面〉（`D8-313`～`D8-321`，含 `D8-307` `/p/capture` 复用）〈admin 骨架〉（`D8-322`）〈管理端页面〉（`D8-322`～`D8-330`）〈PWA 与离线提示〉（`D8-306`）〈拍照、HEIC 转码与裁剪涂抹〉（`D8-307`）；新增〈Playwright E2E 骨架〉（`D8-306`）。

**本节通用页面验收**（以下每张页面卡均须满足，除 `docs/14 §2.4` 通用完成标准外）：
1. **宽度与响应式**：学生端、家长端页面在 375 px 宽下无横向滚动、≥ 768 px 居中限宽 720 px；管理端页面在 1280 px 设计宽下无溢出，窄于 1024 px 时表格/双栏通过横滑或纵向折叠保持可用（P-C04 同时验证 1280 × 800 与 375 × 812）。
2. **色彩与对比度**：仅使用 `tokens.css` 变量（不硬编码色值与字号），正文及交互标签的文字/背景对比度 ≥ 4.5:1（`docs/13 §5.1～§5.2`）。
3. **触控热区**：学生端、家长端所有可点击元素热区 ≥ 44 × 44 px（学生端常规按钮高 ≥ 48 px、大按钮 ≥ 56 px）；管理端按 `docs/13 §5.6` 落实热区下限（若调整为 Element Plus 默认尺寸须另行确认）。

---

### 6.1 工作区、共享包与基础设施（D8-301～D8-306）

#### D8-301 pnpm 工作区、视觉 Token 与前端 CI

| 字段 | 内容 |
| --- | --- |
| 模块 | `frontend`（工作区配置与共享样式） |
| 估算 | 1.5 人日 |
| 依赖 | T022 的〈工程骨架与 CI〉、T022 的〈依赖锁定与发行物审查〉 |
| 允许修改 | `frontend/package.json`、`frontend/pnpm-workspace.yaml`、`frontend/.npmrc`、`frontend/tsconfig.base.json`、`frontend/eslint.config.*`、`frontend/.prettierrc*`、`frontend/packages/shared/styles/tokens.css`、`.github/workflows/frontend-ci.yml`（只新增独立前端 CI 工作流文件，不改 T022 创建的工作流） |
| 依据 | docs/06 §2.1、§6.1～§6.2、§7；docs/13 §5.1～§5.5；`prototypes/assets/tokens.css`；决策 0013 |
| 实现要点 | 1. `.npmrc` 指向国内镜像（npmmirror）并启用 `frozen-lockfile`，不破坏哈希校验。<br>2. 把 `docs/13 §5.2～§5.4` 的青绿·冷灰 token（`--c-primary: #0B7A69` 等）沉淀为单一 CSS 变量源，并提供 Vant 4（`--van-*`）与 Element Plus（`--el-*`）主题变量映射文件；页面与业务组件禁止硬编码色值与字号（通过 ESLint/Stylelint 规则拦截）。<br>3. CI 集成 `eslint`、`prettier --check`、`vue-tsc --noEmit`、`vitest` 与 `license-checker`（出现 GPL/AGPL 或未登记的 LGPL 即失败）。<br>4. 编写静态/单测断言验证所有“文字/背景”token 组合对比度 ≥ 4.5:1，且不包含深色模式分支。 |
| 验收标准 | `pnpm install --frozen-lockfile` 在国内镜像源下可复现；CI 静态检查与 `license-checker` 全部通过；硬编码颜色值提交会被 lint 拦截；token 对比度单测（≥ 4.5:1）通过。 |
| 验证命令 | `pnpm --dir frontend lint && pnpm --dir frontend format:check && pnpm --dir frontend typecheck && pnpm --dir frontend test && pnpm --dir frontend license:check` |
| 建议工具 | Codex / Antigravity |
| 并行组 | F0 |

#### D8-302 `packages/api-client` OpenAPI 类型生成与请求封装

| 字段 | 内容 |
| --- | --- |
| 模块 | `packages/api-client` |
| 估算 | 1.5 人日 |
| 依赖 | D8-301；T022 的〈统一错误响应与错误码〉、T022 的〈会话认证与初始化〉、T022 的〈作业框架与租约〉、T022 的〈请求防重回执〉、T022 的〈文件下载与下载凭证〉 |
| 允许修改 | `frontend/packages/api-client/**` |
| 依据 | docs/06 §2.4、§3.1、§3.4～§3.5、§9；docs/08 §1、§3.2、§4、§19 |
| 实现要点 | 1. 使用 `openapi-typescript` 从后端导出的 OpenAPI Schema 生成类型，CI 校验生成产物与后端 Schema 无 diff；前端代码禁止手写后端接口 DTO。<br>2. 统一请求封装自动附带 Cookie 凭据与 `X-CSRF-Protection: 1`（含带写库副作用的 `GET .../daily-reviews/today`），写操作按需透传 `Idempotency-Key`。<br>3. 统一解析 `{code, message, detail?}`，按错误码分派全局钩子：`AUTH_REQUIRED` 跳登录、`MAINTENANCE` 跳 P-C04（不自动重放写请求）、`REAUTH_REQUIRED` / `REAUTH_RATE_LIMITED` 交调用方弹窗处理。<br>4. 封装 `/api/v1/jobs/{id}` 轮询器（按 `JOB_POLL_INTERVAL`，支持取消与离页清理）及限时文件下载器（通过 `X-Download-Token` 请求头传凭证，禁止写入 URL 查询串或浏览器历史）。 |
| 验收标准 | OpenAPI 类型生成与 CI 一致性校验脚本通过；单测覆盖 CSRF 请求头、`Idempotency-Key`、错误码分发（401/403/429/503）、作业轮询终止条件及 `X-Download-Token` 下载不泄露至 URL。 |
| 验证命令 | `pnpm --dir frontend --filter @app/api-client generate:check && pnpm --dir frontend --filter @app/api-client test` |
| 建议工具 | Codex |
| 并行组 | F1 |

#### D8-303 `packages/shared` 状态枚举与学生端适龄文案检查

| 字段 | 内容 |
| --- | --- |
| 模块 | `packages/shared` |
| 估算 | 1.0 人日 |
| 依赖 | D8-301 |
| 允许修改 | `frontend/packages/shared/**`（除 `styles/tokens.css` 外） |
| 依据 | docs/05 §1；docs/13 §1 第 6～8 条、§4、§5.2、§5.6 |
| 实现要点 | 1. 统一维护 `docs/13 §4` 全部业务状态枚举、中文文案与样式语义映射：识别任务/结果、错题、AI 题目、练习任务、掌握度六态与学生三档（`needs_practice`/`doing_well`/`strong`）、诊断三标签（事实/推测/待确认）。<br>2. 建立**学生端适龄文案词表与禁用词静态检查脚本**（`docs/13 §1 第 7 条`）：扫描学生端页面与文案文件，禁止出现“排名/名次/第几名/正确率%/得分/分数/差/落后/不及格”等负面或分数类表述，接入前端 CI。<br>3. 统一封装上海时区日期格式化、题型/错因/来源标签映射及“粗心须显式勾选”的错因常量。 |
| 验收标准 | 枚举映射覆盖 `docs/13 §4` 全部 17 行状态并有单测；学生端禁用词检查脚本能检出故意注入的“正确率 80%”“落后”“排名”并阻断 CI，对合法鼓励文案放行。 |
| 验证命令 | `pnpm --dir frontend --filter @app/shared test && pnpm --dir frontend check:student-copy` |
| 建议工具 | Antigravity / Codex |
| 并行组 | F1 |

#### D8-304 `packages/math-render` KaTeX 渲染、数字键盘与公式编辑器

| 字段 | 内容 |
| --- | --- |
| 模块 | `packages/math-render` |
| 估算 | 2.0 人日 |
| 依赖 | D8-301、D8-303 |
| 允许修改 | `frontend/packages/math-render/**` |
| 依据 | docs/06 §2.1、§6.2；docs/12 §5.1；docs/13 §5.3、§6.1～§6.5；`prototypes/style-guide.html`；决策 0013 |
| 实现要点 | 1. KaTeX 本地打包（含字体资源，不走 CDN）；渲染异常时回退显示源码，家长端额外标“公式待修正”；长算式块内横向滚动不撑破 375 px 视口。<br>2. 实现移动端自定义数字键盘（`docs/13 §6.2～§6.3`）：输入框 `inputmode="none"`、键高 48 px（学生端 52 px）、支持整数/小数/百分数/分数 `□/□`/带分数 `□ □/□`/比 `:`；辅助条按题型显示同量纲单位条（`has_preprinted_unit=true` 时隐藏）或式子符号条（含 `²`）；修复先选单位再输数字时数字落到单位前、切系统键盘输入回写、段内光标移动与长按连续删除。<br>3. 输出严格字符串（`3/4`、`1 1/2`、`0.75`、`25%`、`3:4`、`6 元`），前端不判对错、不自动约分，仅在提交时做格式完整度提醒（如“分母还没填”）。<br>4. 实现家长端“结构化按钮 + LaTeX 源码”双模式公式编辑器（`docs/13 §6.5`），两种模式共用同一份源码，保存前本地 KaTeX 试渲染校验，失败定位出错处并阻断保存。 |
| 验收标准 | Vitest 覆盖：KaTeX 正常渲染与非法语法回退；数字键盘输出 `3/4`、`1 1/2`、`0.75`、`25%`、`3:4`、`6 元`、先选单位再输数字、系统键盘回写、槽位退格与光标移动；公式编辑器双模式互转与非法 LaTeX 阻断保存；375 px 宽度下键盘键高与触控热区 ≥ 48 px（学生端 52 px）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/math-render test && pnpm --dir frontend --filter @app/math-render typecheck` |
| 建议工具 | Claude / Antigravity |
| 并行组 | F1 |

#### D8-305 `apps/web` 骨架、角色路由、公共页（P-C01～P-C04）与共用弹层

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 2.0 人日 |
| 依赖 | D8-302、D8-303；T022 的〈会话认证与初始化〉、T022 的〈重输密码〉、T022 的〈维护屏障与 /ready〉；T023 的〈学生档案与监护〉、T023 的〈同意书与图片授权〉 |
| 允许修改 | `frontend/apps/web/src/main.ts`、`frontend/apps/web/src/App.vue`、`frontend/apps/web/src/router/**`、`frontend/apps/web/src/stores/**`、`frontend/apps/web/src/layouts/**`、`frontend/apps/web/src/components/**`、`frontend/apps/web/src/views/common/**`、`frontend/apps/web/tests/common/**` |
| 依据 | docs/04 §1～§3、§5、§8；docs/08 §3.3、§5.2.1、§12.2；docs/13 §2、§3.1、§5.4、§5.6～§5.7、§10.4～§10.6；`prototypes/admin/c04-maintenance.html` |
| 实现要点 | 1. 接入 Vant 4 与 `tokens.css` 主题变量；按 `/api/v1/me` 角色加载学生端（`data-audience="student"`，正文 17 px、按钮 48/56 px）或家长端（正文 16 px、按钮 44/52 px）底部 4 标签 + 中间 `[拍错题]` 导航；375 px 设计、≥ 768 px 居中限宽 720 px、所有交互热区 ≥ 44 px。<br>2. 实现公共页：**P-C01 登录**（密码或学生登录码，不泄露账号是否存在，5 次失败按 `Retry-After` 倒计时）；**P-C02 初始化向导**（令牌仅放请求体、首账号创建后永久关闭 `/setup`、阅读同意书 + 重输密码首次建档、可选跳转模型与授权）；**P-C03 异常兜底**（403/404/失败/离线，不泄露受限详情）；**P-C04 系统维护**（仅轮询 `/ready`，维护期无法验权时一律回落公共卡，不自动重放写请求，同时适配 375 与 1280 宽）。<br>3. 封装共用组件：重输密码弹窗（不写剩余次数，限速按 `retry_after_seconds`，关闭即清空密码）、AI 原始输出只读抽屉（含 180 天过期/未响应/缺失态，手机底部 85% / ≥768 右侧 480 px，学生端永不挂载）、双指缩放图片查看器、后台任务进度条、骨架屏/空态/错误重试块。 |
| 验收标准 | 复现 `docs/13 §10.4` P-C04 全部 12 种状态及 P-C01～P-C03 布局表状态；学生与家长角色路由互访被守卫拦截并跳 P-C03；同时满足本节通用页面验收（含 P-C04 375 与 1280 双宽验收）；组件与页面单测全部通过。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/common && pnpm --dir frontend --filter @app/web typecheck` |
| 建议工具 | Antigravity / Codex |
| 并行组 | F2 |

#### D8-306 PWA、离线提示、草稿暂存与 Playwright E2E 骨架

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web`、`frontend/e2e` |
| 估算 | 1.0 人日 |
| 依赖 | D8-305 |
| 允许修改 | `frontend/apps/web/vite.config.ts`、`frontend/apps/web/public/manifest*`、`frontend/apps/web/src/composables/useOffline*`、`frontend/apps/web/src/composables/useDraftStore*`、`frontend/e2e/**`、`frontend/package.json` |
| 依据 | docs/06 §6.1～§6.2；docs/08 §9.2.1；docs/13 §5.7（离线提示）、§7.2、§7.4 |
| 实现要点 | 1. 配置 `vite-plugin-pwa` 缓存静态资源与图标；Service Worker **明确排除 `/api/*` 与带写库副作用的 `GET .../daily-reviews/today`**，禁止缓存或预抓取敏感学生数据。<br>2. 实现全局在线/离线监测与顶部 `.offline-bar`（与吸顶栏上下错开不重叠），断网时禁用提交类按钮并把答题草稿、待上传表单暂存本机（不含密码与登录码）。<br>3. 搭建 `frontend/e2e/` Playwright 骨架（配置 375×812 手机视口与 1280×800 桌面视口、fixture 与 1 条登录冒烟用例；业务 E2E 用例留第十阶段 T027）；新增 `@playwright/test` 依赖须同步登记到 `docs/06 §6.2` 审查记录。 |
| 验收标准 | PWA 构建产出合法 manifest 与 SW，断言 `/api/*` 不进 SW 缓存；断网模拟下 `.offline-bar` 展示、写按钮禁用、非凭据草稿刷新保留；Playwright 冒烟用例在 375 与 1280 视口通过。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web build && pnpm --dir frontend --filter @app/web test useOffline && pnpm --dir frontend e2e:smoke` |
| 建议工具 | Codex |
| 并行组 | F3 |

---

### 6.2 拍照预处理专项与学生端页面（D8-307～D8-312）

#### D8-307 拍错题、HEIC 前端转码、裁剪涂抹与兼容矩阵实测（P-S04，复用 `/p/capture`）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 2.0 人日 |
| 依赖 | D8-304、D8-305；T023 的〈图片上传与预处理〉、T023 的〈识别作业〉、T023 的〈错题本〉 |
| 允许修改 | `frontend/apps/web/src/views/capture/**`、`frontend/apps/web/src/composables/useHeicConvert*`、`frontend/apps/web/tests/capture/**` |
| 依据 | docs/05 §2.2；docs/06 §3.5（HEIC 与兼容矩阵）、§6.2；docs/08 §6.2、§6.3.3～§6.3.4、§6.5.4；docs/13 §1 第 2/10 条、§3.2、§7.2；`prototypes/student/s04-capture.html`；决策 0017 |
| 实现要点 | 1. 严格落实 3 步主路径（取景/多选 → 预处理确认 → 提交返回原页）；取景页常驻“请避开试卷姓名栏、班级和学校”提示。<br>2. **HEIC 前端转码管线**：文件选择 `accept="image/jpeg,image/png"`；读取文件头魔数检测是否仍为 HEIC，若是则尝试 `createImageBitmap` → canvas → JPEG；仍失败时弹出可执行替代指引（截图后上传或改相机格式），**绝不把 HEIC 原文件发往后端**。<br>3. 集成 `cropperjs` 实现裁剪框、四角透视、旋转、关闭纠偏回原图与涂抹遮挡矩形（离线涂黑）；支持批量多张提交且单张失败不阻塞其余入队；覆盖 `pii-remask` 重涂黑、重复图提示、手工录题（接入数字键盘）与写作资料保存面板。<br>4. 处理家长端 `/p/capture` 复用差异（监护学生作用域、手工录入 `is_parent_confirmed=true`、返回原页提示去 P-P03、`awaiting_auth` 引导 P-P18）。<br>5. 按 `docs/06 §3.5` 兼容矩阵在真机/浏览器（iOS 16.4、iOS 17+ Safari、iOS/安卓微信内置浏览器、安卓 Chrome）实测相册与拍照路径，并在任务执行记录中留存每格实测结果。 |
| 验收标准 | 复现 `docs/13 §7.2` 全部 12 种状态；单测覆盖 HEIC 魔数识别、转码成功与失败阻断上传、单张失败不阻塞批量提交；兼容矩阵实测表填写完整；与后端桩识别联调跑通 3 步入队；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/capture && pnpm --dir frontend check:student-copy` |
| 建议工具 | Claude / Antigravity |
| 并行组 | F3 |

#### D8-308 学生端首页与今日复习（P-S01、P-S14）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.5 人日 |
| 依赖 | D8-305、D8-306；T023 的〈学生档案与监护〉、T023 的〈识别作业〉、T023 的〈识别确认队列〉；T024 的〈练习任务与组题〉、T024 的〈FSRS 卡片与今日复习〉 |
| 允许修改 | `frontend/apps/web/src/views/student/HomeView.vue`、`frontend/apps/web/src/views/student/TodayReviewView.vue`、`frontend/apps/web/src/components/student/UploadPreviewDrawer.vue`、`frontend/apps/web/tests/student/home-review.spec.ts` |
| 依据 | docs/08 §4.1、§5.2.2、§5.2.7、§6.3.1～§6.3.2、§6.4.1～§6.4.3、§7.2.1、§7.2.4、§9.2.1～§9.2.2；docs/13 §7.1、§7.6（P-S14）；`prototypes/student/s01-home.html` |
| 实现要点 | 1. P-S01 展示问候与连续学习天数、今日复习、每日巩固、待完成练习与最近上传；最近上传支持在途任务轮询、本页预览抽屉（学生投影不含标准答案与解析）、补充错因，仅在 `can_confirm=true` 时显示 `[确认入库]`。<br>2. P-S14 调用 `GET .../daily-reviews/today` 时必须附带 `X-CSRF-Protection: 1` 且走网络直连不走缓存；开始复习项遇到 `REVIEW_ITEM_UNAVAILABLE` 时友好提示并自动刷新列表。<br>3. 全页文案严格通过学生端适龄词表检查，不出现分数、名次与负面评价词。 |
| 验收标准 | 复现 `docs/13 §7.1` 全部 8 种状态（含 `upload-states` 与 `practice-states`）及 P-S14 正常/空态/失效刷新/离线态；`check:student-copy` 通过；与后端联调跑通首页 → 今日复习 → 进入答题；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/student/home-review.spec.ts && pnpm --dir frontend check:student-copy` |
| 建议工具 | Antigravity / Codex |
| 并行组 | F3 |

#### D8-309 学生端错题列表与错题详情（P-S02、P-S03）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.5 人日 |
| 依赖 | D8-304、D8-305；T023 的〈错题本〉、T024 的〈练习任务与组题〉、T022 的〈文件下载与下载凭证〉 |
| 允许修改 | `frontend/apps/web/src/views/student/MistakeListView.vue`、`frontend/apps/web/src/views/student/MistakeDetailView.vue`、`frontend/apps/web/src/components/mistake/**`、`frontend/apps/web/tests/student/mistakes.spec.ts` |
| 依据 | docs/08 §4.2、§6.2.1、§6.5.1～§6.5.7、§7.2.2；docs/13 §1 第 4 条、§7.3、§7.6（P-S02）；`prototypes/student/s03-mistake-detail.html` |
| 实现要点 | 1. P-S02 实现游标分页与多维筛选抽屉（历史年级学期/教材/单元/课时/知识点/题型/难度/错因/来源试卷），学生视图默认过滤且不展示 `revoked` 错题，列表卡不剧透答案。<br>2. P-S03 答案与解析**默认折叠**，点击 `[查看答案]` 带幂等 `client_event_id` 与 `content_revision` 调 §6.5.7；若服务端返回 `ANSWER_VIEW_CONFIRMATION_REQUIRED` 则引导跳回正在重做的 P-S11；学生端不渲染编辑按钮与 AI 原始输出入口。<br>3. 补充错因面板默认不强勾“粗心”；举一反三底部面板支持选题量（1～5，默认 2）与 7 种模式，支持 `202` 后台准备提示；组件预留家长视图插槽供 `D8-320` 复用。 |
| 验收标准 | 复现 `docs/13 §7.3` 全部 11 种状态（含默认折叠、`answer-shown`、`mastered`、`active-attempt`）及 P-S02 筛选/空态/分页；`check:student-copy` 通过；与后端联调验证看答案防剧透与举一反三跳转；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/student/mistakes.spec.ts && pnpm --dir frontend check:student-copy` |
| 建议工具 | Codex / Antigravity |
| 并行组 | F3 |

#### D8-310 学生端答题页与练习结果（P-S11、P-S12）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 2.0 人日 |
| 依赖 | D8-304、D8-305、D8-306；T024 的〈练习任务与组题〉、T024 的〈作答与判分〉、T022 的〈文件下载与下载凭证〉 |
| 允许修改 | `frontend/apps/web/src/views/student/PracticeAnswerView.vue`、`frontend/apps/web/src/views/student/PracticeResultView.vue`、`frontend/apps/web/tests/student/practice.spec.ts` |
| 依据 | docs/08 §4.1～§4.2、§7.1、§7.2.3～§7.4.3；docs/13 §1 第 7 条、§3.4、§6.2～§6.4、§7.4～§7.5；`prototypes/student/s11-answer.html`、`prototypes/student/s12-result.html`；决策 0014 |
| 实现要点 | 1. P-S11 按题型渲染单/多选/判断/内嵌填空/计算/应用题与多小问，数学输入框接入 `D8-304` 数字键盘并按 `unit_choices`/`has_preprinted_unit` 控制单位条；顶部计时器支持点击折叠隐藏；编辑停顿或切题静默保存草稿，断网写入本机待同步队列。<br>2. 计算题/应用题显示 `[拍作答过程]` 及固定旁注“仅保存供家长查看，不调用 AI 诊断”；三级提示按 1→2→3 级开放，第 3 级必须经二次确认并传 `confirmed_at`。<br>3. P-S12 **严禁显示正确率百分比、分数与排名**（决策 0014），只显示答对小问数与用时；答错小问用橙色“再想想”标签（不用红色）；不显示改判按钮与 AI 原始输出抽屉。 |
| 验收标准 | 复现 `docs/13 §7.4` 全部 12 种状态与 `§7.5` 全部 9 种状态；单测断言学生结果页 DOM 不含 `%`/正确率/改判按钮；答题选项高 ≥ 52 px、键盘无遮挡当前输入框；`check:student-copy` 通过；与后端联调跑通作答→草稿→交卷→判分轮询→结果查看；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/student/practice.spec.ts && pnpm --dir frontend check:student-copy` |
| 建议工具 | Claude / Antigravity |
| 并行组 | F3 |

#### D8-311 学生端学习入口、知识点库、自选练习与练习历史（P-S05～P-S08、P-S13）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.5 人日 |
| 依赖 | D8-304、D8-305；T023 的〈教材目录与知识点查询〉、T024 的〈练习任务与组题〉 |
| 允许修改 | `frontend/apps/web/src/views/student/LearnHubView.vue`、`frontend/apps/web/src/views/student/KpCatalogView.vue`、`frontend/apps/web/src/views/student/KpDetailView.vue`、`frontend/apps/web/src/views/student/PracticeNewView.vue`、`frontend/apps/web/src/views/student/PracticeHistoryView.vue`、`frontend/apps/web/tests/student/learn-kp.spec.ts` |
| 依据 | docs/08 §4.1、§5.2.4、§6.5.1、§7.2.1～§7.2.3、§7.4.1、§8.2.1～§8.2.3；docs/13 §7.6（P-S05～P-S08、P-S13） |
| 实现要点 | 1. P-S05 纯前端三大入口卡（离线时自选练习置灰）；P-S06 按教学顺序展开单元/课时树与关键词搜索，仅展示本生授权教材已发布知识点与学生三档标签（未学/待评估不贴负面标签）。<br>2. P-S07 自编教学例题答案默认折叠，前置知识点 `is_maybe_not_learned=true` 给温和提示，预留家长视图插槽供 `D8-320` 复用。<br>3. P-S08 自选练习支持按单元/课时/知识点多选，处理 `202` 后台准备轮询与 `cancelled` 提示；P-S13 按来源/日期游标分页，进行中跳 P-S11、已结算跳 P-S12。 |
| 验收标准 | 覆盖 P-S05～P-S08、P-S13 布局表全部区块与加载/空态/失败/离线/无权限状态；`check:student-copy` 通过；与后端联调跑通浏览知识点→发起自选练习→查看历史；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/student/learn-kp.spec.ts && pnpm --dir frontend check:student-copy` |
| 建议工具 | Codex |
| 并行组 | F4 |

#### D8-312 学生端我的、个人进步与学生版周报（P-S09、P-S10）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.0 人日 |
| 依赖 | D8-305；T023 的〈学生档案与监护〉、T024 的〈周报〉 |
| 允许修改 | `frontend/apps/web/src/views/student/MeView.vue`、`frontend/apps/web/src/views/student/StudentReportView.vue`、`frontend/apps/web/tests/student/me-report.spec.ts` |
| 依据 | docs/08 §3.3.3～§3.3.4、§3.3.6、§5.2.2、§5.2.7、§10.3.1～§10.3.2；docs/13 §1 第 7～8 条、§7.6（P-S09、P-S10） |
| 实现要点 | 1. P-S09 只读展示昵称、年级学期、当前教材版本（无真实姓名/学校/班级），个人进步仅展示连续学习天数与三档数量分布（无积分/段位/排名/分数）；修改密码成功后强制注销全部会话并回 P-C01。<br>2. P-S10 列表仅展示已有适龄正文的已发布周报，详情请求 `view=student`，不显示“数据已更新/重生成”与 AI 原始输出入口，遇到 `REPORT_NOT_PUBLISHED` 给温和提示。<br>3. 前端渲染学生版周报时只读取 `student_text` 适龄正文，忽略响应中可能附带的家长统计/诊断字段；新账号无进步数据时展示鼓励式空态，不显示 0 分或空白图表。 |
| 验收标准 | 覆盖 P-S09、P-S10 布局表全部状态；单测覆盖改密后跳转登录、家长字段过滤与 `REPORT_NOT_PUBLISHED` 处理；`check:student-copy` 通过；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/student/me-report.spec.ts && pnpm --dir frontend check:student-copy` |
| 建议工具 | Antigravity |
| 并行组 | F4 |

---

### 6.3 家长端页面（D8-313～D8-321）

#### D8-313 家长端工作台与待办总览（P-P01、P-P02）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.5 人日 |
| 依赖 | D8-305；T023 的〈学生档案与监护〉、T023 的〈识别确认队列〉；T024 的〈仪表盘与诊断〉、T024 的〈练习任务与组题〉 |
| 允许修改 | `frontend/apps/web/src/views/parent/ParentHomeView.vue`、`frontend/apps/web/src/views/parent/TodoHubView.vue`、`frontend/apps/web/tests/parent/home-todo.spec.ts` |
| 依据 | docs/08 §3.3.6、§5.2.2、§6.3.1～§6.3.2、§6.4.1、§6.4.3、§6.5.2、§7.2.1、§7.5.1、§8.3.1、§10.2.1～§10.2.2；docs/13 §8.1、§8.5；`prototypes/parent/p01-home.html` |
| 实现要点 | 1. 待办与底栏红点严格区分“待确认候选（按题）”与“待授权/隐私拦截/失败图片（按张）”，不可相加混计；所有计数为 0 时消除红点。<br>2. 最近上传卡片仅对 `ready_to_confirm` 且 `can_confirm=true` 提供一键确认（带 `revision`）；修订冲突或需人工核对时跳转 P-P04 并说明原因；自动入库/学生确认的未家长确认题引导至 `/p/mistakes/:id` 补确认。<br>3. 最新建议严格按 `certainty` 着色三标签（事实/推测/待确认），仅展示带有效依据的建议；局部区块请求失败不阻断已成功区块。 |
| 验收标准 | 复现 `docs/13 §8.1` 全部 19 种状态与 `§8.5` P-P02 状态；与后端联调验证待办红点、一键确认与各入口跳转；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/parent/home-todo.spec.ts` |
| 建议工具 | Codex / Antigravity |
| 并行组 | F4 |

#### D8-314 家长端识别确认队列与单题确认（P-P03、P-P04）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 2.0 人日 |
| 依赖 | D8-304、D8-305、D8-307；T023 的〈识别作业〉、T023 的〈识别确认队列〉、T023 的〈教材目录与知识点查询〉、T023 的〈AI 调用日志与追溯〉 |
| 允许修改 | `frontend/apps/web/src/views/parent/RecognitionQueueView.vue`、`frontend/apps/web/src/views/parent/RecognitionConfirmView.vue`、`frontend/apps/web/src/components/parent/MergeSplitSheet.vue`、`frontend/apps/web/tests/parent/recognition.spec.ts` |
| 依据 | docs/08 §4.1～§4.2、§6.2.1、§6.2.4、§6.3～§6.4、§8.2.2、§12.2.1、§12.3；docs/13 §3.3、§6.5、§8.2～§8.3；`prototypes/parent/p03-recognition-queue.html`、`prototypes/parent/p04-recognition-confirm.html`；决策 0014 |
| 实现要点 | 1. P-P03 按试卷（`exam_batch_id` + `exam_page_no`）与独立上传分组，只轮询在途任务（`is_polling_complete=true` 即停）；“去授权”带 `target_vendor_id` 跳 P-P18 并支持返回原条重试；“涂黑后重传”复用 `/p/capture` 预处理分支。<br>2. P-P04 上半屏对照净化原图与橙框 `bbox_norm`（支持双指缩放与切换配图、补录 `figure_supplements`）；下半屏逐小问编辑，接入 `D8-304` 双模式公式编辑器，低置信度与红笔冲突标橙并要求逐项核对（`reviewed_fields`）；主知识点单选、次知识点多选、错因默认 `cause_unknown`（粗心须显式勾选）。<br>3. 支持同批候选合并（限同一来源试卷）与拆分；点击 `[确认，下一题]` 按服务端 `next_item_id` 原地翻题并重置缩放；**不提供入库后撤销**（决策 0014），末题回执提示可去错题详情更正；`CONFLICT_REVISION` 保留本地草稿供对照；右上角接入只读 AI 原始输出抽屉。 |
| 验收标准 | 复现 `docs/13 §8.2` 全部 20 种状态与 `§8.3` 全部 20 种状态；单测覆盖合并/拆分、红笔冲突拦截未核对提交、`CONFLICT_REVISION` 保留草稿、180 天过期抽屉；与后端桩识别联调跑通连续确认入库；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/parent/recognition.spec.ts` |
| 建议工具 | Claude / Antigravity |
| 并行组 | F4 |

#### D8-315 家长端 AI 题目审核抽检与知识点快审（P-P05、P-P06）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.5 人日 |
| 依赖 | D8-304、D8-305；T024 的〈题目审核、抽检与 Prompt 暂停〉、T023 的〈知识点审核与 AI 草拟〉、T023 的〈AI 调用日志与追溯〉 |
| 允许修改 | `frontend/apps/web/src/views/parent/QuestionReviewView.vue`、`frontend/apps/web/src/views/parent/KpReviewView.vue`、`frontend/apps/web/tests/parent/review.spec.ts` |
| 依据 | docs/08 §4.1～§4.2、§7.5、§8.3、§12.3；docs/13 §3.5、§8.4、§8.6；`prototypes/parent/p05-question-review.html` |
| 实现要点 | 1. P-P05 双标签切换“待审核 / 已发布抽检”，按题展开当前版本或 `verified_version_id` 与 7 项校验结果（含程序重算值 `recomputed_answers`）；认可并复验/改写后轮询 `question_validation`，明确标出 `prompt_paused` 需管理员在 P-A11 恢复。<br>2. 抽检判错须二次确认并填原因，提交后显示“已下架”及 `is_prompt_paused` 提示并跟踪 `evidence_replay`；处理版本冲突与只读 AI 原始输出抽屉（绑 `question_version`）。<br>3. P-P06 仅开放当前教材 `KpText` 轻量修改后通过或驳回（必填原因），不暴露目录结构维护；提交绑定 `kind` 与 `revision`。 |
| 验收标准 | 复现 `docs/13 §8.4` 全部 18 种状态与 `§8.6` P-P06 状态；单测覆盖抽检下架联动提示、版本冲突刷新与抽屉过期态；与后端联调跑通审核复验与抽检下架；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/parent/review.spec.ts` |
| 建议工具 | Codex |
| 并行组 | F4 |

#### D8-316 家长端学情仪表盘、掌握度列表与详情（P-P07、P-P08、P-P09）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 2.0 人日 |
| 依赖 | D8-305；T024 的〈仪表盘与诊断〉、T024 的〈掌握度引擎〉、T024 的〈掌握度重放与参数版本〉、T023 的〈教材目录与知识点查询〉 |
| 允许修改 | `frontend/apps/web/src/views/parent/DashboardView.vue`、`frontend/apps/web/src/views/parent/MasteryListView.vue`、`frontend/apps/web/src/views/parent/MasteryDetailView.vue`、`frontend/apps/web/src/components/charts/**`、`frontend/apps/web/tests/parent/dashboard-mastery.spec.ts` |
| 依据 | docs/08 §4.1、§5.2.2、§8.2.1、§8.2.3、§8.4、§10.2.2；docs/13 §5.2、§9.1～§9.2、§9.6.1；`prototypes/parent/p07-dashboard.html`、`prototypes/parent/p09-mastery-detail.html` |
| 实现要点 | 1. 集成 **ECharts**（按需引入折线/柱状/条形图，系列色直接读取 `tokens.css` 掌握度状态字色，禁止硬编码）；375 px 与 720 px 响应式自适应。<br>2. P-P07 全部 4 张指标卡与 3 张图表严格按 `Dashboard.link`（`Drilldown`）携带学科与时间窗下钻，禁止硬编码丢筛选；A 阶段语文/英语胶囊禁用并提示“V1.0-b 开放”。<br>3. P-P08 展示六态汇总条与筛选列表（自动承接 P-P07 下钻参数）；P-P09 历史曲线渲染参数版本与知识点改版虚线、点击数据点定位下方证据，完整展示 F-MAS-06 11 项评估因素（明确区分 `active`/`record_only`/`deferred`），支持修正证据知识点并轮询 `evidence_replay`。 |
| 验收标准 | 复现 `docs/13 §9.1` 全部 7 种状态、`§9.2` 全部 9 种状态与 `§9.6.1` 状态；单测验证 ECharts 图表点击下钻参数完整性、11 项评估因素分类展示与重放轮询；ECharts 图表在 375 px 与 720 px 下自适应无裁切；与后端联调跑通仪表盘→掌握度详情→修正知识点重放；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/parent/dashboard-mastery.spec.ts` |
| 建议工具 | Claude / Antigravity |
| 并行组 | F5 |

#### D8-317 家长端练习历史、作答详情与人工改判（P-P20）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.5 人日 |
| 依赖 | D8-304、D8-305；T024 的〈练习任务与组题〉、T024 的〈改判与重放触发〉；T023 的〈AI 调用日志与追溯〉；T022 的〈文件下载与下载凭证〉 |
| 允许修改 | `frontend/apps/web/src/views/parent/PracticeHistoryView.vue`、`frontend/apps/web/src/views/parent/PracticeRegradeView.vue`、`frontend/apps/web/tests/parent/regrade.spec.ts` |
| 依据 | docs/08 §4.1～§4.2、§7.2.1、§7.2.3、§7.4、§12.3；docs/13 §3.4、§9.3；`prototypes/parent/p20-result-regrade.html` |
| 实现要点 | 1. `/p/practice/history` 支持承接仪表盘按日/来源下钻参数并显示区间对账字段（`period_answered_count`、`period_duration_sec`）。<br>2. `/p/practice/:id/result` 默认展开标准答案与解析，展示学生过程照片缩放查看器（固定旁注“A 阶段仅保存供家长查看，不调用 AI 步骤诊断”）及右上角只读 AI 原始输出抽屉。<br>3. 支持 `awaiting_manual` 人工补判与已判小问改判弹窗（必填 ≤500 字原因）；提交后轮询 `evidence_replay`，展示受影响知识点（跳 P-P09）、相关周报“数据已更新”（跳 P-P14），并将由错改对的原回流错题标为 `[已撤销]`（可再次改回恢复）。 |
| 验收标准 | 复现 `docs/13 §9.3` 全部 11 种状态；单测覆盖改判提交、冲突修订与回流错题撤销展示；与后端联调跑通改判→重放→掌握度与周报联动；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/parent/regrade.spec.ts` |
| 建议工具 | Antigravity / Codex |
| 并行组 | F5 |

#### D8-318 家长端诊断、布置练习与周报（P-P10、P-P11、P-P14、P-P15）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.5 人日 |
| 依赖 | D8-305；T024 的〈仪表盘与诊断〉、T024 的〈练习任务与组题〉、T024 的〈周报〉；T023 的〈教材目录与知识点查询〉、T023 的〈AI 调用日志与追溯〉 |
| 允许修改 | `frontend/apps/web/src/views/parent/DiagnosisView.vue`、`frontend/apps/web/src/views/parent/AssignPracticeView.vue`、`frontend/apps/web/src/views/parent/ReportListView.vue`、`frontend/apps/web/src/views/parent/ReportDetailView.vue`、`frontend/apps/web/tests/parent/diagnosis-report.spec.ts` |
| 依据 | docs/08 §4.1、§6.5.2、§7.2.2～§7.2.3、§7.4.1、§8.2.1～§8.2.2、§10.2.3、§10.3、§11.2.1～§11.2.2、§12.3；docs/13 §9.6.2～§9.6.5 |
| 实现要点 | 1. P-P10 按“事实/推测/待确认”三标签筛选诊断结论，每条展示同生证据链接（跳错题/作答）、行动按钮与只读 AI 追溯抽屉。<br>2. P-P11 支持 5 种范围选择并自动预选从 P-P07/P-P09/P-P15 传入的 `kp_codes`，提交后展示 `selection_basis` 并轮询 `practice_preparation`。<br>3. P-P14/P-P15 支持查看历史版本、手动触发重生成（不覆写旧版，轮询 `report`）、`data_changed_at != null` 展示“数据已更新”提示条、`published_stats` 仅统计版说明、分段切换“家长版 / 学生版预览”及只读 AI 追溯抽屉。 |
| 验收标准 | 覆盖 `docs/13 §9.6.2～§9.6.5` 全部区块与状态；单测验证参数预填、三标签着色、学生版预览无分数/负面词与重生成不覆写旧版；与后端联调跑通诊断→布置练习与周报重生成；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/parent/diagnosis-report.spec.ts` |
| 建议工具 | Codex |
| 并行组 | F5 |

#### D8-319 家长端组卷打印与 A4 预览下载（P-P12、P-P13）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 2.0 人日 |
| 依赖 | D8-304、D8-305；T024 的〈组卷与 PDF 渲染〉、T023 的〈错题本〉、T022 的〈文件下载与下载凭证〉 |
| 允许修改 | `frontend/apps/web/src/views/parent/PrintComposeView.vue`、`frontend/apps/web/src/views/parent/PrintPreviewView.vue`、`frontend/apps/web/tests/parent/printing.spec.ts` |
| 依据 | docs/08 §4.1～§4.2、§6.5.8、§8.2.1～§8.2.2、§11.2；docs/13 §3.5、§9.4～§9.5；`prototypes/parent/p12-print-compose.html`、`prototypes/parent/p13-print-preview.html` |
| 实现要点 | 1. P-P12 强校验打印资格：仅 `is_eligible=true` 允许勾选；未确认原错题置灰并提供 `[一键去确认]`（核对后调 §6.5.8 即时刷新可勾选）；草稿含 `invalidated_at != null` 失效题时置顶告警并禁用 `[保存并去预览]`，支持 `[一键替换同考点题]` 与历史卷列表（§11.2.1A）。<br>2. P-P13 按 210:297 比例渲染 A4 预览画布（含留白示意框与“试题页 / 答案页”切换）、配图缩放核对、排版参数即时保存推进 `revision`；触发渲染后轮询 `print` 作业，兼容 `raster_pdf` 降级提示与 `PRINT_SOURCE_INVALID` 一键回退 P-P12。<br>3. 下载 PDF 时先调 §11.2.6 签发限时凭证，通过 `X-Download-Token` 请求头调用 §4.2 下载，不把令牌暴露在 URL。 |
| 验收标准 | 复现 `docs/13 §9.4` 全部 7 种状态与 `§9.5` 全部 10 种状态；单测覆盖未确认错题不可勾选、失效题阻断导出、限时令牌走请求头；A4 预览画布（210:297）在 375 px 宽下完整缩放不撑破页面；与后端联调跑通组卷→预览→生成并下载 PDF；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/parent/printing.spec.ts` |
| 建议工具 | Claude / Antigravity |
| 并行组 | F5 |

#### D8-320 共享页面家长视图差异（`/p/mistakes`、`/p/kp`）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.0 人日 |
| 依赖 | D8-309、D8-311；T023 的〈错题本〉、T023 的〈AI 调用日志与追溯〉；T024 的〈掌握度引擎〉 |
| 允许修改 | `frontend/apps/web/src/views/parent/ParentMistake*`、`frontend/apps/web/src/views/parent/ParentKp*`、`frontend/apps/web/src/components/mistake/**`、`frontend/apps/web/tests/parent/shared-views.spec.ts` |
| 依据 | docs/08 §6.5.1～§6.5.2、§6.5.5～§6.5.6、§6.5.8、§8.2.1～§8.2.3、§8.4.1～§8.4.2、§12.3；docs/13 §9.7 |
| 实现要点 | 1. `/p/mistakes`（复用 P-S02）：开放 `revoked` 状态与 `is_parent_confirmed` 筛选，标注未确认打印资格与完整历史归属快照，支持多选直接跳 P-P12 组卷。<br>2. `/p/mistakes/:id`（复用 P-S03）：**答案与解析默认展开且不触发学生看答案计数**；支持编辑题干/答案/主次知识点（改题干/答案后提示重新确认打印资格）、显式确认错因、未确认项顶部 `[确认以允许打印]` 与右上角只读 AI 原始输出抽屉。<br>3. `/p/kp`、`/p/kp/:code`（复用 P-S06/P-S07）：切换为六种掌握度状态 + 分数 + 可信度（直达 P-P09），自编例题默认展开，提供 `[布置专项练习]` 与 `[组卷打印]` 入口。 |
| 验收标准 | 逐项验证 `docs/13 §9.7` 4 个共享页面的全部家长视图差异；单测断言家长打开错题详情不调用 `answer-views` 且学生路由不可见编辑/AI 抽屉；与后端联调通过；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/parent/shared-views.spec.ts` |
| 建议工具 | Codex |
| 并行组 | F5 |

#### D8-321 家长端我的、孩子档案、隐私授权与家长设置（P-P16～P-P19）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.5 人日 |
| 依赖 | D8-305；T023 的〈学生档案与监护〉、T023 的〈同意书与图片授权〉、T023 的〈家长设置〉；T022 的〈重输密码〉 |
| 允许修改 | `frontend/apps/web/src/views/parent/ParentMeView.vue`、`frontend/apps/web/src/views/parent/StudentProfileView.vue`、`frontend/apps/web/src/views/parent/PrivacyAuthView.vue`、`frontend/apps/web/src/views/parent/ParentSettingsView.vue`、`frontend/apps/web/tests/parent/me-privacy.spec.ts` |
| 依据 | docs/08 §3.3.3～§3.3.4、§3.3.6、§5.2.1～§5.2.6、§6.3.4、§12.1～§12.2；docs/13 §8.7～§8.10、§10.6 |
| 实现要点 | 1. P-P16 展示本人角色、受监护学生切换、改密/退出，仅 `account.roles` 同时含 `parent` 与 `admin` 时显示“系统管理”跳 `/admin`。<br>2. P-P17 既有档案年级/学期只读、昵称提示“不填真实姓名”，支持教材版本/当前单元/选学配置，以及未建档时的首次签署+建档流程。<br>3. P-P18 同意书签署/撤回与第三方图片厂商逐项开关**均在服务端确认后才变更 UI 状态**，操作前先说明后果再弹重输密码弹窗（绑定 `version`/`list_version`/`consent_version_id`），支持从 P-P03 定位 `target_vendor_id` 并提供“返回识别待办”重试。<br>4. P-P19 仅开放 V1.0-a 两开关（默认均关，标注自动/学生确认后仍须家长核对才能打印）与上海时间周报时间（乐观锁 `revision`）。 |
| 验收标准 | 覆盖 `docs/13 §8.7～§8.10` 全部区块与状态；单测覆盖重输密码失败保留旧开关值、版本冲突刷新与 `target_vendor_id` 定位回跳；与后端联调通过；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/parent/me-privacy.spec.ts` |
| 建议工具 | Antigravity / Codex |
| 并行组 | F5 |

---

### 6.4 管理端骨架与管理端页面（D8-322～D8-330）

#### D8-322 `apps/admin` 骨架（vue-pure-admin + Element Plus）与系统概览（P-A01）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/admin` |
| 估算 | 1.5 人日 |
| 依赖 | D8-302、D8-303；T022 的〈会话认证与初始化〉、T022 的〈重输密码〉、T022 的〈维护屏障与 /ready〉、T022 的〈管理端审计与系统概览〉 |
| 允许修改 | `frontend/apps/admin/src/main.ts`、`frontend/apps/admin/src/App.vue`、`frontend/apps/admin/src/layout/**`、`frontend/apps/admin/src/router/**`、`frontend/apps/admin/src/components/**`、`frontend/apps/admin/src/views/dashboard/IndexView.vue`、`frontend/apps/admin/tests/skeleton.spec.ts` |
| 依据 | docs/04 §4、§8；docs/06 §2.1、§6.2；docs/08 §13.1、§15.7、§17.7、§18.2；docs/13 §2、§5.4、§5.6、§10、§10.5（P-A01）、§10.6 |
| 实现要点 | 1. 基于 `vue-pure-admin`（MIT，保留版权声明与 LICENSE）裁剪搭建管理端，入口 `/admin`，仅保留 6 组左侧两级菜单（220 px）与顶部面包屑，剔除无用模板模块与外部字体/CDN。<br>2. Element Plus 主题变量映射 `tokens.css`，按 1280 px 设计宽布局；交互按钮按 `docs/13 §5.6` 落实热区下限（若需调整为 Element Plus 默认尺寸须在任务记录中交用户确认）。<br>3. 实现纯管理员路由守卫、全局 `503 MAINTENANCE` 跳 `/maintenance`（P-C04）、管理端共用重输密码弹窗（不写剩余次数，限速按 `retry_after_seconds`）与只读原文抽屉。<br>4. 实现 **P-A01 概览**：待办统计（展示 `as_of`）、今日调用与队列（未知费用与零字节拦截单列）、备份/独立删除登记健康与告警跳转。 |
| 验收标准 | 非管理员会话被守卫拦截；维护态响应跳转 P-C04；`vue-pure-admin` 版权声明完整保留；单测与类型检查通过；同时满足本节通用页面验收（1280×800 两级菜单与 P-A01 布局无溢出）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/admin test tests/skeleton.spec.ts && pnpm --dir frontend --filter @app/admin typecheck` |
| 建议工具 | Codex |
| 并行组 | F2 |

#### D8-323 管理端教材版本、目录树与批量导入（P-A02、P-A03）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/admin` |
| 估算 | 1.5 人日 |
| 依赖 | D8-322；T023 的〈教材目录与知识点查询〉、T023 的〈知识点种子导入〉 |
| 允许修改 | `frontend/apps/admin/src/views/curriculum/EditionsView.vue`、`frontend/apps/admin/src/views/curriculum/CatalogView.vue`、`frontend/apps/admin/src/components/curriculum/ImportPreviewDialog.vue`、`frontend/apps/admin/tests/curriculum/catalog.spec.ts` |
| 依据 | docs/08 §14.1～§14.4；docs/13 §10.5（P-A02、P-A03） |
| 实现要点 | 1. P-A02 按学科过滤教材版本与册次，V1.0-a 仅启用数学，操作后支持携带册次直达 P-A03。<br>2. P-A03 展示单元/综合与实践/课时树及知识点计数；同级调序提交完整同级 ID 顺序，冲突或失败后刷新目录树；删除前二次确认并按服务端关联阻断提示处理。<br>3. 封装通用的“先预览后提交”批量导入弹窗（供 P-A03、P-A04 共用）：提交严格绑定预览文件摘要，逐行展示错误行号与原因，存在错误时阻断提交并引导整批修正后重预览。 |
| 验收标准 | 覆盖 P-A02、P-A03 布局表全部区块与加载/空态/冲突/错误状态；单测覆盖同级调序与批量导入预览摘要绑定；与后端联调跑通版本创建、目录维护与 CSV 导入；同时满足本节通用页面验收（表格与目录树窄屏可横滑/折叠）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/admin test tests/curriculum/catalog.spec.ts` |
| 建议工具 | Codex |
| 并行组 | F6 |

#### D8-324 管理端知识点版本、AI 草拟与审核（P-A04、P-A05、P-A06）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/admin` |
| 估算 | 1.5 人日 |
| 依赖 | D8-322、D8-323；T023 的〈知识点审核与 AI 草拟〉、T023 的〈知识点种子导入〉 |
| 允许修改 | `frontend/apps/admin/src/views/curriculum/KpListView.vue`、`frontend/apps/admin/src/views/curriculum/KpDraftView.vue`、`frontend/apps/admin/src/views/curriculum/KpReviewView.vue`、`frontend/apps/admin/tests/curriculum/kp.spec.ts` |
| 依据 | docs/08 §14.4～§14.7；docs/13 §10.5（P-A04、P-A05、P-A06） |
| 实现要点 | 1. P-A04 支持册/单元树筛选、稳定编码检索、新建/编辑元信息与版本草稿、送审、复用 `D8-323` 导入弹窗，以及版本历史与两版文本差异对比（明确区分生效发布版与待审草稿）。<br>2. P-A05 选择册次与目录范围提交 AI 草拟后轮询进度（允许离页），完成后引导去 P-A06。<br>3. P-A06 按来源/单元/条目类型/置信度筛选，低置信度显式标注并与已有发布版左右对照，支持通过、修改后通过、驳回（校验 `revision`）。 |
| 验收标准 | 覆盖 P-A04～P-A06 全部区块与状态；单测覆盖版本差异展示、草拟轮询与修订冲突处理；与后端桩 AI 联调跑通草拟→审核发布；同时满足本节通用页面验收（表格与对照视图窄屏可横滑/折叠）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/admin test tests/curriculum/kp.spec.ts` |
| 建议工具 | Antigravity / Codex |
| 并行组 | F6 |

#### D8-325 管理端公共题库与双轨题目审核抽检（P-A07、P-A08、`/admin/questions/review`）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/admin` |
| 估算 | 2.0 人日 |
| 依赖 | D8-304、D8-322；T024 的〈公共题库管理〉、T024 的〈题目审核、抽检与 Prompt 暂停〉、T023 的〈AI 调用日志与追溯〉 |
| 允许修改 | `frontend/apps/admin/src/views/questions/**`、`frontend/apps/admin/tests/questions/**` |
| 依据 | docs/08 §3.3.6、§7.5、§12.3、§13.2、§15.1～§15.5；docs/13 §10.2、§10.5（P-A07、P-A08）；`prototypes/admin/a-question-review.html` |
| 实现要点 | 1. P-A07 仅查询公共题（手工/导入），明确不设按 Prompt 筛选（AI 题 Prompt 聚合在 P-A11）。<br>2. P-A08 题目编辑器接入 `D8-304` KaTeX 预览，支持子题、答案、条件槽、主次知识点与配图，展示 7 项校验结果与重算证据，支持基础设施故障重跑校验与先预览后提交的批量导入。<br>3. `/admin/questions/review` 双栏（2:3）支持切换“公共题库 / 监护学生的 AI 题”：公共题审核与下架不联动 AI Prompt；监护学生 AI 题仅对兼任监护人的管理员开放，纯管理员显示 `guardian-required` 无逐题内容与原文入口，有监护权时复用 P-P05 逻辑与只读 AI 原始输出抽屉。 |
| 验收标准 | 复现 `docs/13 §10.2` 全部 17 种状态与 P-A07/P-A08 布局表状态；单测验证纯管理员无学生题内容/原文入口、公共题与 AI 题双轨隔离；与后端联调通过；同时满足本节通用页面验收（1280 宽双栏无溢出、窄于 1024 px 纵向折叠）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/admin test tests/questions` |
| 建议工具 | Claude / Antigravity |
| 并行组 | F6 |

#### D8-326 管理端 AI 厂商、模型探针与图片厂商清单（P-A09）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/admin` |
| 估算 | 2.0 人日 |
| 依赖 | D8-322；T023 的〈厂商、模型与 Prompt 版本管理〉、T022 的〈重输密码〉 |
| 允许修改 | `frontend/apps/admin/src/views/ai/ProvidersView.vue`、`frontend/apps/admin/src/components/ai/ProviderKeyDialog.vue`、`frontend/apps/admin/src/components/ai/ImageVendorDialog.vue`、`frontend/apps/admin/tests/ai/providers.spec.ts` |
| 依据 | docs/08 §16.1～§16.4；docs/13 §10.1、§10.6；`prototypes/admin/a09-providers.html`；决策 0014 |
| 实现要点 | 1. 三标签（厂商 / 模型与连接测试 / 第三方图片厂商清单）；API Key 只写不读：长度 8～15 显“已配置”、≥16 显掩码+末四位，设置/更换（AI-05）与清除（AI-06）及创建时带 Key（AI-03）**均须走重输密码弹窗**，弹窗关闭即清空输入。<br>2. 修改 `base_url` 提示停用厂商并废弃旧探针，重新启用须确认端点身份并带 `confirm_endpoint_identity`；同步文本/合成图片探针（AI-11）带 `Idempotency-Key`、单模型一次在飞，区分结构/超时/传输/厂商错误与中断未知态。<br>3. 第三方图片厂商清单的新增、编辑、启停、核实（身份/地域/图片能力三项勾选）均弹重输密码；已有授权时锁定接收方身份，变更引导新增清单。 |
| 验收标准 | 复现 `docs/13 §10.1` 全部 19 种状态；单测覆盖 API Key 三种掩码态、弹窗关闭清空凭据、重输密码错误保留草稿且不显示剩余次数、限速倒计时与单模型探针互斥锁；与后端桩服务器联调通过；同时满足本节通用页面验收（表格窄屏可横滑）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/admin test tests/ai/providers.spec.ts` |
| 建议工具 | Claude / Codex |
| 并行组 | F6 |

#### D8-327 管理端场景路由、Prompt 版本与调用日志队列（P-A10、P-A11、P-A12）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/admin` |
| 估算 | 2.0 人日 |
| 依赖 | D8-322、D8-326；T023 的〈场景路由与降级〉、T023 的〈厂商、模型与 Prompt 版本管理〉、T023 的〈AI 调用日志与追溯〉；T024 的〈题目审核、抽检与 Prompt 暂停〉 |
| 允许修改 | `frontend/apps/admin/src/views/ai/ScenariosView.vue`、`frontend/apps/admin/src/views/ai/PromptsView.vue`、`frontend/apps/admin/src/views/ai/LogsQueuesView.vue`、`frontend/apps/admin/tests/ai/scenarios-logs.spec.ts` |
| 依据 | docs/08 §12.3、§15.6～§15.7、§16.5～§16.8、§18.3；docs/13 §10.5（P-A10、P-A11、P-A12） |
| 实现要点 | 1. P-A10 展示各场景主备模型就绪状态（未就绪跳 P-A09），支持版本化保存阈值/路由与切回历史配置。<br>2. P-A11 V1.0-a 模板正文与 Schema 只读预览、切换场景所用版本；展示 AI 题质量聚合与出题 Prompt 暂停状态，支持手动暂停、记录审核说明后恢复并重登记滞留题重验。<br>3. P-A12 调用统计区分未知用量、未知费用与零外发拦截；调用日志分页查询与系统调用原文抽屉（学生调用仅当存在 `guardian_trace` 时走 §12.3，纯管理员只看元数据）；队列与全局死信仅只读监控，不提供页面执行生产作业按钮。 |
| 验收标准 | 覆盖 P-A10～P-A12 布局表全部区块与状态；单测验证纯管理员不展示学生调用原文、Prompt 恢复必填审核说明与队列页无写操作入口；与后端联调通过；同时满足本节通用页面验收（统计表与日志表窄屏可横滑）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/admin test tests/ai/scenarios-logs.spec.ts` |
| 建议工具 | Codex / Antigravity |
| 并行组 | F7 |

#### D8-328 管理端账号角色与同意书版本管理（P-A13、P-A16）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/admin` |
| 估算 | 1.5 人日 |
| 依赖 | D8-322；T023 的〈管理端账号与学生目录〉、T023 的〈同意书与图片授权〉 |
| 允许修改 | `frontend/apps/admin/src/views/users/AccountsView.vue`、`frontend/apps/admin/src/views/ops/ConsentsView.vue`、`frontend/apps/admin/tests/users/accounts-consents.spec.ts` |
| 依据 | docs/08 §13.3～§13.5；docs/13 §10.5（P-A13、P-A16） |
| 实现要点 | 1. P-A13 支持成人账号增改/停用/重置密码（保护最后一个管理员不可停用/降权），为已有学生档案创建独立登录账号、生成或撤销登录码（**登录码明文仅当次弹窗展示，关闭后不可再查**），维护监护关系与主监护人。<br>2. 停用账号或重置密码前明确提示“目标账号所有现有会话将立即失效”（`docs/08 §13.3`）；拦截并清晰提示“最后一个管理员”保护错误码，不误改当前列表状态。<br>3. P-A16 展示同意书版本历史与正文（已发布正文只读），发布新版本前确认设为现行版；支持按只读学生目录核对签署/撤回与图片授权历史（不暴露家长授权写操作）。 |
| 验收标准 | 覆盖 P-A13、P-A16 全部区块与状态；单测覆盖登录码明文一次性展示、停用/重密会话失效提示、最后一个管理员保护与已发布同意书只读态；与后端联调通过；同时满足本节通用页面验收（表格窄屏可横滑）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/admin test tests/users/accounts-consents.spec.ts` |
| 建议工具 | Codex |
| 并行组 | F7 |

#### D8-329 管理端备份与还原（P-A14）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/admin` |
| 估算 | 1.5 人日 |
| 依赖 | D8-322；T022 的〈备份与还原〉、T022 的〈维护屏障与 /ready〉、T022 的〈重输密码〉 |
| 允许修改 | `frontend/apps/admin/src/views/ops/BackupRestoreView.vue`、`frontend/apps/admin/tests/ops/backup-restore.spec.ts` |
| 依据 | docs/05 §2.9；docs/06 §3.8.4；docs/08 §3.3.1、§17.2～§17.3、§17.7；docs/13 §10.3、§10.6；`prototypes/admin/a14-backup.html` |
| 实现要点 | 1. 展示自动备份策略（北京时间 03:00、30 天保留）与独立删除登记健康；手动备份（AO-03）带 `Idempotency-Key` 入队并按 AO-02 轮询。<br>2. 申请还原先按 AO-02 核实 `is_restorable`（区分到期与物理清除），弹窗要求勾选覆盖与补删确认 + 重输密码提交 AO-05；仅 `approved` 且 `cancellable` 时展示宿主机命令与取消按钮（AO-08）。<br>3. 业务返回 `503 MAINTENANCE` 时跳转 P-C04 仅观测 `/ready`；开放后重新验证管理员会话并回本页核对 AO-07 与 AO-19 最终结果与告警。 |
| 验收标准 | 复现 `docs/13 §10.3` 全部 19 种状态；单测覆盖不可还原行拦截、取消与接管冲突刷新、重输密码错误保留目标与勾选状态；与后端联调通过；同时满足本节通用页面验收（备份与请求表窄屏可横滑）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/admin test tests/ops/backup-restore.spec.ts` |
| 建议工具 | Antigravity / Codex |
| 并行组 | F7 |

#### D8-330 管理端操作审计日志与学生数据导出删除（P-A15、P-A17）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/admin` |
| 估算 | 1.5 人日 |
| 依赖 | D8-322；T022 的〈管理端审计与系统概览〉、T022 的〈整档导出〉、T022 的〈整档删除与删除登记〉、T022 的〈重输密码〉、T022 的〈文件下载与下载凭证〉 |
| 允许修改 | `frontend/apps/admin/src/views/ops/AuditLogsView.vue`、`frontend/apps/admin/src/views/ops/StudentDataView.vue`、`frontend/apps/admin/tests/ops/audit-student-data.spec.ts` |
| 依据 | docs/08 §4.2、§13.4、§17.4～§17.5、§18.4～§18.5；docs/13 §1 第 9 条、§5.7、§10.5（P-A15、P-A17）、§10.6 |
| 实现要点 | 1. P-A15 只读游标分页查询审计日志（不展示请求载荷、题文或学生内容），支持同步审计链校验（区分校验失败与从未校验）。<br>2. P-A17 仅经只读学生目录选择目标（无学习内容预览）；整档导出弹重输密码，仅发起人且工件在 24 小时有效期内显示下载按钮（走 `X-Download-Token`）。<br>3. 整档删除按危险确认流执行：查看删除预览与备份保留期 → 弹重输密码 + 输入学生昵称（不一致时禁用 `[永久删除]`）+ 确认保留期，单次提交 AO-15；展示登记/阻断/清除/完成阶段，仅接口标 `retryable=true` 的管理员请求显示续跑按钮（同样弹重输密码）。 |
| 验收标准 | 覆盖 P-A15、P-A17 全部区块与状态；单测覆盖昵称不一致禁用删除、导出下载权属限制与 `retryable=false` 隐藏续跑；与后端联调通过；同时满足本节通用页面验收（审计日志表窄屏可横滑）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/admin test tests/ops/audit-student-data.spec.ts` |
| 建议工具 | Claude / Codex |
| 并行组 | F7 |

---

### 6.5 本号段覆盖对照表

#### 1. `docs/04` 全部 55 个 V1.0-a 页面对照（核对 `docs/13 §11.2`）

| 端 | 页面编号与路由 | 覆盖卡号 | 对应原型（18 页） |
| --- | --- | --- | --- |
| 公共（4） | P-C01 `/login`、P-C02 `/setup`、P-C03 异常兜底、P-C04 `/maintenance` | `D8-305` | `admin/c04-maintenance.html` |
| 学生端（14） | P-S04 `/s/capture`（家长端 `/p/capture` 复用） | `D8-307` | `student/s04-capture.html` |
| 学生端 | P-S01 `/s/home`、P-S14 `/s/review/today` | `D8-308` | `student/s01-home.html` |
| 学生端 | P-S02 `/s/mistakes`、P-S03 `/s/mistakes/:id` | `D8-309` | `student/s03-mistake-detail.html` |
| 学生端 | P-S11 `/s/practice/:id`、P-S12 `/s/practice/:id/result` | `D8-310` | `student/s11-answer.html`、`student/s12-result.html` |
| 学生端 | P-S05 `/s/learn`、P-S06 `/s/kp`、P-S07 `/s/kp/:code`、P-S08 `/s/practice/new`、P-S13 `/s/practice/history` | `D8-311` | — |
| 学生端 | P-S09 `/s/me`、P-S10 `/s/reports` `/s/reports/:id` | `D8-312` | — |
| 家长端（20） | P-P01 `/p/home`、P-P02 `/p/todo` | `D8-313` | `parent/p01-home.html` |
| 家长端 | P-P03 `/p/todo/recognition`、P-P04 `/p/todo/recognition/:id` | `D8-314` | `parent/p03-recognition-queue.html`、`parent/p04-recognition-confirm.html` |
| 家长端 | P-P05 `/p/todo/questions`、P-P06 `/p/todo/kp` | `D8-315` | `parent/p05-question-review.html` |
| 家长端 | P-P07 `/p/study`、P-P08 `/p/mastery`、P-P09 `/p/mastery/:code` | `D8-316` | `parent/p07-dashboard.html`、`parent/p09-mastery-detail.html` |
| 家长端 | P-P20 `/p/practice/history` `/p/practice/:id/result` | `D8-317` | `parent/p20-result-regrade.html` |
| 家长端 | P-P10 `/p/diagnosis`、P-P11 `/p/practice/new`、P-P14 `/p/reports`、P-P15 `/p/reports/:id` | `D8-318` | — |
| 家长端 | P-P12 `/p/print`、P-P13 `/p/print/:id` | `D8-319` | `parent/p12-print-compose.html`、`parent/p13-print-preview.html` |
| 家长端（共享差异） | `/p/mistakes`、`/p/mistakes/:id`、`/p/kp`、`/p/kp/:code`（docs/13 §9.7） | `D8-320` | — |
| 家长端 | P-P16 `/p/me`、P-P17 `/p/me/profile`、P-P18 `/p/me/privacy`、P-P19 `/p/me/settings` | `D8-321` | — |
| 管理端（17+1） | P-A01 `/admin/dashboard` | `D8-322` | — |
| 管理端 | P-A02 `/admin/curriculum/editions`、P-A03 `/admin/curriculum/catalog` | `D8-323` | — |
| 管理端 | P-A04 `/admin/curriculum/kp`、P-A05 `/admin/curriculum/kp/draft`、P-A06 `/admin/curriculum/kp/review` | `D8-324` | — |
| 管理端 | P-A07 `/admin/questions`、P-A08 `/admin/questions/edit`、`/admin/questions/review`（复用 P-P05） | `D8-325` | `admin/a-question-review.html` |
| 管理端 | P-A09 `/admin/ai/providers` | `D8-326` | `admin/a09-providers.html` |
| 管理端 | P-A10 `/admin/ai/scenarios`、P-A11 `/admin/ai/prompts`、P-A12 `/admin/ai/logs` | `D8-327` | — |
| 管理端 | P-A13 `/admin/users`、P-A16 `/admin/ops/consents` | `D8-328` | — |
| 管理端 | P-A14 `/admin/ops/backup` | `D8-329` | `admin/a14-backup.html` |
| 管理端 | P-A15 `/admin/ops/audit`、P-A17 `/admin/ops/student-data` | `D8-330` | — |
| 未覆盖（V1.1） | P-A18、P-P21～P-P26、P-S15（共 8 页） | 不在本版范围 | 属 V1.1，按 docs/14 §1.1 不拆卡 |

#### 2. `docs/07` 表、`docs/08` 小节与 `docs/06 §7` 门槛对照

| 维度 | 范围 | 覆盖卡号 | 未覆盖项与原因 |
| --- | --- | --- | --- |
| `docs/07` 表 | 全部 105 张数据库表 | 不适用（前端不建表） | 数据库表与迁移全部由 T022～T024 覆盖 |
| `docs/08` §1、§3.2～§3.3、§4、§19 | 通用约定、认证/初始化/当前用户、`/ready`、作业轮询、文件下载、错误码 | `D8-302`、`D8-305`、`D8-312`、`D8-321`、`D8-322`、`D8-329` | — |
| `docs/08` §5.2 | 学生档案、教材学期与个人进步 | `D8-305`、`D8-308`、`D8-311`、`D8-312`、`D8-313`、`D8-316`、`D8-321` | §5.3 学习目标属 V1.1，不拆卡 |
| `docs/08` §6.2～§6.5 | 上传、识别入队与轮询、识别确认/合并/拆分、错题本 | `D8-307`、`D8-308`、`D8-309`、`D8-313`、`D8-314`、`D8-319`、`D8-320` | — |
| `docs/08` §7.1～§7.5 | 练习领取/组题/作答/判分/改判/AI 题审核抽检 | `D8-308`～`D8-311`、`D8-313`、`D8-315`、`D8-317`、`D8-318`、`D8-325` | — |
| `docs/08` §8.2～§8.4 | 已发布课程目录、家长知识点快审、掌握度列表/详情/证据/重放 | `D8-311`、`D8-314`～`D8-316`、`D8-318`～`D8-320` | §8.5 图谱与热力图属 V1.1，不拆卡 |
| `docs/08` §9.2 | 今日复习与历史清单 | `D8-308`、`D8-313` | §9.3 个性化清单与学习计划属 V1.1，不拆卡 |
| `docs/08` §10.2～§10.3 | 家长首页/待办/仪表盘/诊断、周报 | `D8-312`、`D8-313`、`D8-316`、`D8-318` | §10.4 学习画像与扩展报告属 V1.1，不拆卡 |
| `docs/08` §11.2 | 组卷、预览、渲染与限时下载 | `D8-318`、`D8-319` | — |
| `docs/08` §12.1～§12.3 | 家长设置、隐私同意与图片授权、单记录 AI 追溯 | `D8-305`、`D8-314`、`D8-315`、`D8-317`、`D8-318`、`D8-320`、`D8-321`、`D8-325`、`D8-327` | — |
| `docs/08` §13～§18 | 管理端用户与学生、教材与知识点、公共题库与 Prompt 暂停、AI 厂商/路由/日志队列、运维备份还原导出删除、审计与系统概览 | `D8-322`～`D8-330` | — |
| `docs/06 §7` 门槛 | 前端静态检查（ESLint、Prettier、`vue-tsc`） | `D8-301`（及全卡通用完成标准） | 后端静态检查、单测、越权、作业可靠性、隐私门槛、删除还原演练属 T022～T024 |
| `docs/06 §7` 门槛 | 前端供应链许可证扫描（`license-checker`）与 OpenAPI 类型一致性 | `D8-301`、`D8-302` | 后端 `pip-licenses` 与镜像 SBOM 属 T022 |
| `docs/06 §7` 门槛 | 前端组件/交互单测、学生端适龄词表校验、HEIC 兼容矩阵实测、E2E 骨架 | `D8-303`、`D8-304`、`D8-306`、`D8-307` 及各页面卡 | 完整业务 E2E 用例留第十阶段（T027） |

## 7. 第九阶段：AI 接入与效果测试（D9-001～099）— T027

> 待 T027 填写。

## 8. 第十阶段：联调、测试、部署与验收（D10-001～099）— T027

> 待 T027 填写。

## 9. 依赖图、关键路径与覆盖对照 — T027

> 待 T027 填写：全卡依赖图（Mermaid）、关键路径；docs/07 表、docs/08 端点、docs/04 页面、docs/06 §7 门槛、PRD §10 验收项到卡号的对照。

## 10. 里程碑与工作量 — T027

> 待 T027 填写：第八阶段里程碑（每个都有可演示闭环与验收命令）、第九、十阶段出口；按模块汇总估算并与 docs/02 粗估对照；第一批完成后按实际耗时修正的记录位置。

## 11. 第一批转 T 任务清单 — T027

> 待 T027 填写：建议 3～6 张可并行的卡，用户确认后由规划者建任务。

## 12. 修订记录

| 版本 | 日期 | 修订 |
| --- | --- | --- |
| v0.1 | 2026-12-04 | 骨架：交付批次。 |
| v0.2 | 2026-12-05 | 第七阶段规划：阶段划界（决策 0015）、开发卡编号/粒度/模板/通用完成标准、§3～§11 章节骨架与负责任务。 |

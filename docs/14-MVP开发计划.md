# 14 MVP 开发计划

> 版本：v1.0（第七阶段收口，待用户验收）· 日期：2026-12-05 · 方案：[第七阶段方案](ai/plans/第七阶段-MVP开发任务拆分.md) · 决策：[0015](ai/decisions/0015-第八与第九阶段划界.md)、[0016](ai/decisions/0016-开发卡登记方式.md)、[0017](ai/decisions/0017-依赖许可证四项确认.md)、[0018](ai/decisions/0018-删除登记文件格式与宿主机还原脚本约定.md)、[0022](ai/decisions/0022-识别错题与维护页设计收口.md)
> 本文把第八到十阶段拆成**开发卡**。开发卡不是任务：每批开工前由规划者把选中的卡转成 `docs/ai/TASKS.md` 中的 T 任务，任务详情写“对应开发卡 D8-xxx”，卡片内容以本文为准。

## 1. 交付批次与阶段划界

### 1.1 交付批次

| 批次 | 内容 | 估算 |
| --- | --- | --- |
| V1.0-a | 数学全链路：档案、知识点库、拍照识别、错题、举一反三、专项练习、答题判分、掌握度、基础复习、周报、仪表盘、组卷打印、多模型配置、备份还原与整档导出删除 | docs/02 粗估约 66 人日；按开发卡合计 240.5 人日（第八阶段 195.0、第九阶段 21.5、第十阶段 24.0），见 §10 |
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
| 依赖 | 卡号列表、别的号段尚未编号时写“T0xx 的〈能力名〉”（§3～§6 各节开头列有能力名） |
| 允许修改 | 目录/文件（含测试目录）；迁移文件写明“新增 Alembic 迁移” |
| 依据 | docs 小节号，如 docs/07 §7.2～§7.5、docs/08 §7.2、docs/11 §3 |
| 实现要点 | 3～8 条，只写文档里没有、开发时容易做错的地方；不抄表结构和接口定义 |
| 验收标准 | 可验证的条目，如“`pytest tests/integration/practice -k claim` 全部通过；同一题位并发提交两次只生成一条判分记录” |
| 验证命令 | 需要运行的命令 |
| 建议工具 | Claude / Codex / Antigravity / Cursor |
| 并行组 | `L<n>`：全局依赖层次，同层的卡互不依赖，可同时开工（§9.1） |
```

### 2.4 全卡通用的完成标准

除卡片自己的验收标准外，每张卡完成时都要满足：

1. 后端：`uv run python scripts/check.py`（含 `ruff check`、`ruff format --check`、`mypy --strict`、`lint-imports` 与相关 `pytest`，D8-001 落定）；前端：`pnpm --dir frontend lint`、`format:check`、`typecheck`、`test`、`license:check`（含 `eslint`、`prettier --check`、`vue-tsc --noEmit`、`vitest`，D8-301 落定）。
2. 新增路由与作业类型自动进入越权测试（docs/06 §3.2、§7），并通过。
3. 涉及学生数据的新表：带 `student_id`、走 `ScopedRepository`、进入整档删除清单（docs/07 §16）。
4. 判分、掌握度、复习相关改动附单元或回归用例（CLAUDE.md）。
5. 涉及 AI 的路径用桩模型测试，测试中不出现真实 API Key；AI 输出用 Pydantic 模型校验。
6. 改了表结构、接口或算法参数的，同步 docs/07、docs/08、docs/11（AGENTS.md“文档维护”），并更新 CHANGELOG“未发布”。

## 3. 第八阶段：工程基础、横切与运维（D8-001～099）— T022

> 状态：T022 已填写（49 张卡，D8-001～D8-049）。卡片依据写 docs 小节号，不抄表结构和接口定义；“实现要点”只写文档里没有、开发时容易做错的地方。

**本节预期提供的能力**（供其他号段引用）：〈工程骨架与 CI〉D8-001 · 〈依赖锁定与发行物审查〉D8-003、D8-032 · 〈配置与密钥〉D8-004 · 〈数据库基座与迁移〉D8-006、D8-007 · 〈统一错误响应与错误码〉D8-008 · 〈会话认证与初始化〉D8-011、D8-013 · 〈重输密码〉D8-012 · 〈权限声明与 ScopedRepository〉D8-014、D8-015 · 〈越权测试生成器〉D8-016 · 〈审计日志〉D8-009、D8-010 · 〈outbox 与事件分发〉D8-017、D8-018 · 〈作业框架与租约〉D8-019、D8-020、D8-021、D8-022、D8-023（**分层引用，见下“作业能力的引用映射”**） · 〈请求防重回执〉D8-025 · 〈维护屏障与 /ready〉D8-028、D8-029、D8-030 · 〈storage〉D8-026 · 〈文件下载与下载凭证〉D8-027 · 〈开发环境 compose〉D8-002（生产骨架 D8-031） · 〈备份与还原〉D8-035、D8-040～D8-044、D8-046 · 〈整档导出〉D8-036 · 〈整档删除与删除登记〉D8-028、D8-029、D8-033、D8-034、D8-037、D8-038、D8-039、D8-045 · 〈管理端审计与系统概览〉D8-047、D8-048

新增能力（未改名、未删除上面任何一项）：〈结构化日志与脱敏〉D8-005 · 〈定时任务与清理框架〉D8-024 · 〈模块导出与清除约定〉D8-034 · 〈迁移静态校验〉D8-007 · 〈删除登记校验〉D8-028 · 〈全表级联演练〉D8-049 · 〈删除与还原演练套件〉D8-045、D8-046

**作业能力的引用映射**（防止别号段把〈作业框架与租约〉整组展开成环；T027 生成全局依赖图时按此表而不是机械展开，并与 `main` 上 T023、T024 的卡片联合验证）

| 引用方实际使用的部分 | 只依赖 | 不得依赖 |
| --- | --- | --- |
| 认领、租约续期、栅栏写、`JobTable` 与类型注册、`purging` 中止（识别、AI 执行、出题、判分重放、打印、报告等所有作业型卡） | D8-019 | D8-020、D8-023 |
| 文件类作业两阶段发布（识别候选工件、PDF 渲染、导出包） | D8-019、D8-021（及 D8-026） | D8-023 |
| 前端轮询 `GET /jobs/{id}` | D8-022 | — |
| 定时扫描与清理（180 天原文清理、过期凭证清理等） | D8-024 | — |
| 掌握度与复习卡片的**业务键租约**（只有 T024 的掌握度引擎、FSRS 卡片） | D8-020 | D8-023 |
| 可靠性场景的参数化夹具（各作业类型的验收引用） | D8-023（只在**验收**里引用，不作为实现前置） | — |

D8-020 自身只需要 `knowledge_points` 与 `mistakes` 两张表：对 T023 只依赖〈教材目录与知识点查询〉和〈错题本〉里**最早建出 `mistakes` 表的入库内核卡**（D8-131），而 D8-131 之前的识别链卡只依赖 D8-019；D8-023 不依赖 D8-020（五类场景只覆盖认领、栅栏、事件重复与两阶段发布）。这样 D8-020 → D8-131 → D8-129 → D8-128 → D8-118 → D8-023 → D8-020 的环不再成立。

**约定**

- 命令除注明外均在 `backend/` 下运行；“通用完成标准”见 §2.4，各卡不再重复。D8-001 落定的后端检查命令是 `uv run python scripts/check.py`（`--fast` 跳过需要数据库的集成测试）。
- **并行组**：全局统一写成 `L<n>`，n 是该卡在全局依赖图中的层次（最长依赖链上的卡数，见 §9.1）。同层的卡互不依赖，依赖满足后可同时开工；同层卡若都要登记组合根（`app/main.py`、`app/worker.py`）或追加 Alembic 迁移，按合并顺序串行登记，迁移的 `down_revision` 在合并时串成一条链。
- `pyproject.toml`、`uv.lock`：D8-001 建立最小版（只含 Python 版本约束与工具链，并已生成锁文件，使第一张卡可在干净检出上冷启动验收）；D8-003 扩充运行依赖并成为唯一维护入口。之后任何卡需要新依赖，按 D8-003 写明的流程单独提交，不夹在功能提交里。
- 学生数据表的外键写法、枚举写法、UUID v7 等遵守 docs/07 §1；卡片不重复。
- 需要 Linux 语义（`flock`、`fsync`、`docker compose`）的测试，在 Windows 开发机上于 WSL2 内运行，CI 用 Linux。

**依赖的两个特别说明**

1. `users`、`user_roles`、`students` 三张根表归 `profile`（T023）。D8-011、D8-013、D8-015、D8-027、D8-033 需要它们，所以 T023 须拆出**首张卡只建这三张表和账号端口实现**，且只依赖 D8-003、D8-006，不依赖 D8-015，否则形成环。该卡即 T027 定下的 D8-103，卡片依赖里的“根表”都指它。
2. `core` 不得 import 业务模块（docs/06 §2.2 规则 3）。认证、`/me`、下载、`/jobs/{id}` 这些落在 `core` 的路由，通过 `core` 中定义的端口协议（账号端口、文件拥有者注册表、作业类型注册表）调用业务模块，实现由组合根在启动时注入。

### 3.1 工程骨架、配置、数据库与日志

#### D8-001 工程骨架与 CI（后端）

| 字段 | 内容 |
| --- | --- |
| 模块 | 仓库根、`backend/` |
| 估算 | 1 人日 |
| 依赖 | 无 |
| 允许修改 | `backend/pyproject.toml`、`backend/.importlinter`、`backend/app/**`（`core` 与 12 个业务模块的空骨架，每个业务模块只含带 docstring 的 `service.py`、`contracts.py`）、`backend/app/main.py`、`backend/app/worker.py`（只含占位与 docstring，不 import 第三方运行库）、`backend/libs/{mathcheck,storage}/__init__.py`、`backend/tests/{unit,integration,authz,regression,ops}/`、`backend/scripts/check.py`、`backend/uv.lock`、CI 配置文件（平台见 §10.5 待确认 A1）、`docs/14-MVP开发计划.md` §2.4（写入具体命令）、`README.md` 的“开发命令”小节 |
| 依据 | docs/06 §2.1、§2.2、§7“静态检查”；docs/14 §2.4；CLAUDE.md“代码约定” |
| 实现要点 | 1. 目录与模块名严格按 docs/06 §2.1。空骨架也要让 import-linter 契约能跑通，所以每个业务模块先放 `service.py`、`contracts.py`。<br>2. `.importlinter` 落实 docs/06 §2.2 的五条规则：①跨模块只许 import 对方 `service`、`contracts`，禁 `models/repository/api/schemas/tasks/subscriptions`；②依赖方向按 §2.2 表（`contracts` 不计入），`mastery` 禁依赖 `ai`；③`core` 不得 import 业务模块，只有 `main.py`、`worker.py` 可同时 import 各模块 `api/tasks/subscriptions`；④`libs/mathcheck`、`libs/storage` 不得 import `app.*`，`mathcheck` 另禁网络库与数据库驱动；⑤`httpx` 与厂商 SDK 只许出现在 `app.ai`。<br>3. 每条规则配一个“故意违规”的负例测试：测试里往临时目录写违规文件，断言 `lint-imports` 失败。没有负例的契约容易悄悄失效。<br>4. `scripts/check.py` 依次跑 `ruff check`、`ruff format --check`、`mypy --strict`（`app`、`libs`、`tests` 全开）、`lint-imports`、`pytest`；`pytest` 配 `asyncio_mode=auto` 与 `integration` 标记。<br>5. CI 平台文档没定：先交付与平台无关的 `check.py`，再给一份 GitHub Actions 示例（含 PostgreSQL service container）；用户已确认此做法（决策 0018 第 5 条）。<br>6. `pyproject.toml` 与 `uv.lock` 由本卡建立最小版：只含 Python 版本约束与 ruff、mypy、pytest、pytest-asyncio、import-linter，并提交已生成的 `uv.lock`。FastAPI 等运行依赖、`create_app()` 与 `export_openapi.py` 由 D8-003 加入。 |
| 验收标准 | 1. 干净检出上 `uv run python scripts/check.py --fast` 通过。<br>2. 负例：`app/core` 里 import `app.practice.service`、`practice` import `ai.models`、`mastery` import `ai.service`、`libs/mathcheck` import `app` 四种均使 `lint-imports` 失败。<br>3. 干净检出上 `uv sync --frozen` 成功；`app.main`、`app.worker` 可 import 且不依赖第三方运行库。<br>4. docs/14 §2.4 已写入后端检查命令。 |
| 验证命令 | `uv sync --frozen`<br>`uv run python scripts/check.py --fast`<br>`uv run lint-imports` |
| 建议工具 | Codex |
| 并行组 | L1 |

#### D8-002 开发环境 compose 与 `.env.example`

| 字段 | 内容 |
| --- | --- |
| 模块 | `deploy/` |
| 估算 | 0.5 人日 |
| 依赖 | 无 |
| 允许修改 | `deploy/compose.dev.yaml`、`deploy/.env.example`、`deploy/dev/initdb/*.sql`、`.gitignore`（追加 `deploy/.env`） |
| 依据 | docs/06 §5“开发环境”、§3.6、§3.9“数据库角色” |
| 实现要点 | 1. 只起 `pgvector/pgvector:pg16`；镜像名走变量，便于换成国内同步地址；端口只绑 `127.0.0.1`。<br>2. 初始化脚本建 `app`、`migrator`、`restore` 三个角色（口令来自变量）。**权限授予不在这里**，由 D8-006 的迁移负责，避免两处维护。<br>3. 数据放命名卷而不是 Windows 目录挂载：备份还原演练依赖 Linux 的 `fsync` 与权限语义。<br>4. `.env.example` 只含占位符，列出 docs/06 §3.6、§9 已知的全部变量；后续卡新增变量时同步追加。 |
| 验收标准 | 1. `docker compose -f deploy/compose.dev.yaml up -d` 后 `pg_isready` 通过。<br>2. 以 `migrator` 连接执行 `CREATE EXTENSION IF NOT EXISTS vector` 成功，`SELECT extname FROM pg_extension WHERE extname='vector'` 有一行。<br>3. 三个角色存在：`SELECT rolname, rolsuper FROM pg_roles WHERE rolname IN ('app','migrator','restore')` 返回 3 行且 `rolsuper` 全为 false；`app` 无建库、建角色权限。<br>4. `git grep -nE "(PASSWORD\|KEY)=[^<$\{]" -- deploy/.env.example` 无真实值。 |
| 验证命令 | `docker compose -f deploy/compose.dev.yaml up -d`<br>`docker compose -f deploy/compose.dev.yaml exec postgres pg_isready`<br>`docker compose -f deploy/compose.dev.yaml exec postgres psql -U migrator -c "CREATE EXTENSION IF NOT EXISTS vector"`<br>`docker compose -f deploy/compose.dev.yaml exec postgres psql -U migrator -c "SELECT rolname, rolsuper, rolcreatedb, rolcreaterole FROM pg_roles WHERE rolname IN ('app','migrator','restore')"` |
| 建议工具 | Codex |
| 并行组 | L1 |

#### D8-003 后端依赖锁定、镜像源与许可证扫描

| 字段 | 内容 |
| --- | --- |
| 模块 | `backend/` 依赖管理 |
| 估算 | 1 人日 |
| 依赖 | D8-001 |
| 允许修改 | `backend/pyproject.toml`、`backend/uv.lock`、`backend/uv.toml`（镜像源）、`backend/app/main.py`（加入 `create_app()` 空应用）、`backend/scripts/export_openapi.py`、`backend/scripts/license_scan.py`、`backend/dependency-review/`（审查记录，格式见要点 5）、`backend/tests/unit/test_openapi.py`、CI 配置、`backend/README.md`（新增依赖流程）、初始审查决策文件 `docs/ai/decisions/`（编号由规划者在开工时分配） |
| 依据 | docs/06 §6.1 第 1～6 条（含第 4 条发行物审查）、§6.2 后端表、§2.4（OpenAPI 生成）；决策 0017 |
| 实现要点 | 1. **先审后锁**（docs/06 §6.1 第 4 条）：首次写入锁文件前，对将要锁定的每个 wheel 与系统依赖，核验实际下载的发行物——来源 URL、版本、SHA-256、主许可证、wheel 内许可证文件与上游捆绑清单列出的捆绑组件许可证；不合规者先写替换方案并停下报告，不得自行锁定。初始审查结果写成新决策（编号开工时分配）。D8-032 再用镜像 SBOM 复核实际安装项。<br>2. 锁定范围：§6.2 后端表中 T022 号段会用到的运行依赖（fastapi、uvicorn、pydantic、pydantic-settings、sqlalchemy、alembic、asyncpg、procrastinate、psycopg 与 psycopg-pool、argon2-cffi、cryptography、structlog、openpyxl）和开发工具（pip-licenses、测试用 httpx 等）。paddleocr、opencv、pillow、sympy、fsrs、playwright 由首次用到它们的卡（T023、T024）走本卡建立的流程添加，不提前锁。<br>3. psycopg 3 已由决策 0017 接受；本卡决定用纯 Python 版加系统 libpq，还是二进制版，并写进审查记录。镜像里的系统包由 D8-032 审。<br>4. 镜像源写入项目级 `uv.toml`；`uv.lock` 的哈希不因换源而变。CI 跑 `uv lock --check` 与 `uv sync --frozen`。<br>5. 审查记录一条一行：来源 URL、版本、SHA-256、主许可证、捆绑组件许可证。格式固定，D8-032 的 SBOM 比对直接复用。<br>6. 许可证扫描：GPL/AGPL 即失败；LGPL 必须在审查记录里且已确认；lock 中出现 `litellm` 即失败（ADR-004）。<br>7. 在 D8-001 的占位 `main.py` 上加入 `create_app()` 空应用与 `export_openapi.py`：输出键排序、确定性的 `openapi.json`，供前端 `api-client` 生成与 CI 比对。<br>8. 把“新增依赖流程”写进 `backend/README.md`：改 `pyproject` → 先审后锁 → `uv lock` → 扫描 → 更新审查记录 → 单独提交。 |
| 验收标准 | 1. 干净环境 `uv sync --frozen` 成功。<br>2. 初始审查决策存在，且审查记录覆盖 lock 中全部包、无遗漏；记录的 SHA-256 与 lock 中的哈希一致（脚本比对）。<br>3. 许可证扫描通过；临时加入一个 GPL 许可的包，扫描失败（负例测试）。<br>4. 往 lock 里加 `litellm`，检查失败。<br>5. `export_openapi.py` 连续运行两次，输出逐字节相同。 |
| 验证命令 | `uv sync --frozen`<br>`uv lock --check`<br>`uv run python scripts/license_scan.py`<br>`uv run python scripts/export_openapi.py > /tmp/a.json && uv run python scripts/export_openapi.py \| diff - /tmp/a.json` |
| 建议工具 | Codex |
| 并行组 | L2 |

#### D8-004 配置与密钥

| 字段 | 内容 |
| --- | --- |
| 模块 | `core` |
| 估算 | 1 人日 |
| 依赖 | D8-001、D8-003 |
| 允许修改 | `backend/app/core/config.py`、`backend/app/core/crypto.py`、`backend/tests/unit/core/test_config.py`、`backend/tests/unit/core/test_crypto.py`、`deploy/.env.example`（追加） |
| 依据 | docs/06 §3.6、§9 全表、§3.8.1（`REGISTRY_KEYS`、`kv`） |
| 实现要点 | 1. `Settings`（pydantic-settings）包含 §9 全部参数，参数表版本号 `arch-20261204-4` 作为常量；密钥类字段用 `SecretStr`，`repr`、日志里不泄露；缺必需项启动即失败。<br>2. `APP_MASTER_KEYS`（“版本:base64”列表）、`APP_MASTER_KEY_CURRENT`、`REGISTRY_KEYS` 解析校验：32 字节、版本唯一、当前版本存在。**`REGISTRY_KEYS` 独立于主密钥，不参与轮换。**<br>3. HKDF 派生 `k_secrets[v]`、`k_raw_output[v]`、`k_backup[v]`。docs/07 还用到两类 HMAC 密钥：登录限速（`login_attempts.key_ver`）和审计对象引用（`audit_logs.ref_key_ver`），文档没列它们的 HKDF `info` 标签，本卡定名，写进 `crypto.py` 注释（回写 docs/06 §3.6）。<br>4. AES-GCM：`encrypt(purpose, plaintext, aad)` 输出带 `key_ver`；`decrypt` 按密文自带版本取密钥，版本缺失抛明确错误，**不回退到别的版本**；提供 `rewrap` 给后台重加密。<br>5. 所有 HMAC 用途带不同标签（域分离）；测试断言同一输入在不同用途下结果不同。<br>6. 代码里不生成也不打印真实密钥；`.env.example` 只给占位符和生成命令示例。<br>回写：子密钥标签（含登记限速的 `key_ver`、审计的 `ref_key_ver` 两类 HMAC 子密钥，docs/07 §10.3、§10.6）定名后补进 docs/06 §3.6。 |
| 验收标准 | 1. 轮换后旧密文仍能解，新数据用新版本；从环境里删掉旧版本后解密失败且错误明确。<br>2. 缺 `REGISTRY_KEYS` 或当前版本不在列表中，启动失败。<br>3. `repr(settings)` 与日志捕获里不含任何密钥。<br>4. 默认参数与 docs/06 §9 表逐项一致（测试内放一份期望表）。 |
| 验证命令 | `uv run pytest tests/unit/core -k "config or crypto"` |
| 建议工具 | Claude |
| 并行组 | L3 |

#### D8-005 结构化日志、请求 ID 与脱敏

| 字段 | 内容 |
| --- | --- |
| 模块 | `core` |
| 估算 | 0.5 人日 |
| 依赖 | D8-003、D8-004 |
| 允许修改 | `backend/app/core/logging.py`、`backend/app/core/request_context.py`、`backend/tests/unit/core/test_logging.py` |
| 依据 | docs/06 §3.7、NFR-05 |
| 实现要点 | 1. structlog 输出 JSON 到 stdout；`request_id` 中间件（有则沿用、无则生成）与 `job_id` 上下文变量，AI 调用日志据此关联（F-AIC-07）。<br>2. 脱敏器：字段名含 `password`、`token`、`api_key`、`init_token`、`cookie`、`authorization`（不分大小写、递归嵌套）的值一律替换；不记录请求体与 AI 原文；异常信息和栈在输出前同样脱敏。<br>3. 学生只以内部 UUID 出现，昵称不进日志。采用“白名单字段”的 `safe_extra`，而不是黑名单兜底。<br>4. compose 的日志大小与份数限制放在 D8-031。 |
| 验收标准 | 1. 对嵌套字典、异常消息、URL 查询串各有脱敏用例。<br>2. 集成测试：登录请求里的 `password` 不出现在任何捕获的日志行。<br>3. 请求日志与作业日志都带 `request_id`/`job_id`。 |
| 验证命令 | `uv run pytest tests/unit/core/test_logging.py` |
| 建议工具 | Codex |
| 并行组 | L4 |

#### D8-006 数据库基座与 Alembic

| 字段 | 内容 |
| --- | --- |
| 模块 | `core`、`migrations` |
| 估算 | 1.5 人日 |
| 依赖 | D8-002、D8-004 |
| 允许修改 | `backend/app/core/db.py`、`backend/app/core/ids.py`、`backend/migrations/`（含 `env.py`、首个迁移，新增 Alembic 迁移）、`backend/tests/conftest.py`、`backend/tests/integration/core/test_db.py` |
| 依据 | docs/06 §3.9、§7“集成测试”（pytest + 真实 PostgreSQL，外部模型用桩）；docs/07 §1、§17 |
| 实现要点 | 1. 异步引擎与会话；事务边界在 `service`，仓储层不 `commit`。约束命名用 `MetaData(naming_convention)`，保证迁移 diff 稳定、可回滚。<br>2. UUID v7 自写（约 20 行，不为此引依赖）；同一毫秒内也要有序，测试覆盖。<br>3. 基类 mixin：`id`、`created_at/updated_at`（`timestamptz`）、`revision`；枚举一律 `text` + `CHECK`（docs/07 §1.2），提供 `check_in(col, values)` 辅助。<br>4. Alembic 单一历史，`env.py` 用 `migrator` 角色连接。首个迁移只放扩展（`vector`）与角色权限骨架：`app` 默认读写、`restore` 角色。**审计表的“仅 INSERT/SELECT”授权写在 D8-009 的迁移里**，本卡提供“默认对新表授权、可显式排除”的辅助。<br>5. 每个迁移的 `downgrade` 必须可运行，CI 跑 `upgrade → downgrade base → upgrade` 往返。<br>6. 测试夹具：会话级建模板库、测试级事务隔离；`TEST_DATABASE_URL` 指向 D8-002 的 postgres，未设置则集成测试 skip 并给出明确提示。 |
| 验收标准 | 1. `alembic upgrade head`、`downgrade base`、`upgrade head` 往返成功。<br>2. 用 `app` 角色执行 DDL 失败。<br>3. UUID v7 生成 10 万个，严格有序且无重复。<br>4. 无 `TEST_DATABASE_URL` 时集成测试被跳过且提示清晰。 |
| 验证命令 | `uv run alembic upgrade head && uv run alembic downgrade base && uv run alembic upgrade head`<br>`uv run pytest tests/integration/core/test_db.py` |
| 建议工具 | Claude |
| 并行组 | L4 |

#### D8-007 迁移静态校验与表清单白名单

| 字段 | 内容 |
| --- | --- |
| 模块 | `core`、`tests/schema` |
| 估算 | 1 人日 |
| 依赖 | D8-006 |
| 允许修改 | `backend/app/core/schema_registry.py`、`backend/tests/schema/test_schema_rules.py`、`backend/tests/schema/test_orphans.py` |
| 依据 | docs/07 §16.1～§16.4（①②③④）、§17“迁移验证”；docs/06 §7“越权与身份验证”末行 |
| 实现要点 | 1. 把 docs/07 §16.1～§16.3 的三张清单（学生表、控制表、系统表）落成 `schema_registry`；清单以 docs/07 §16 为准（T026 已加入 `mistake_answer_views`：共 106 张表，其中学生表 62 张含根表、控制表 3 张、系统表 41 张）。新表未登记即失败。<br>2. 对**迁移后的真实库反射**检查：①有 `student_id` 的表，外键为 `ON DELETE CASCADE` 且有以 `student_id` 开头的索引，例外只有 `admin_grants.student_id`、`purge_requests.student_uuid`（docs/07 §16.2）；②无 `student_id` 的表必须在控制表或系统表清单；③学生表指向学生表的外键不得是 `RESTRICT`。<br>3. 模块卡陆续落表，所以“清单里有、库里还没有”不报错，“库里有、清单里没有”报错。<br>4. 提供 `find_orphan_student_rows(conn)`：对每张学生表查 `student_id NOT IN (SELECT id FROM students)`，供启动自检（D8-030、D8-039）与还原（D8-044）调用；用构造的孤立行验证它。<br>5. 这组测试进 `check.py` 默认集合，每次迁移后都跑（docs/07 §17）。 |
| 验收标准 | 1. 人为建一张带 `student_id` 但无级联外键的表，测试失败；建一张未登记的无 `student_id` 表，测试失败。<br>2. 两个临时目标字段不被误报。<br>3. 构造孤立行，`find_orphan_student_rows` 返回非零并指出表名。 |
| 验证命令 | `uv run pytest tests/schema` |
| 建议工具 | Codex |
| 并行组 | L5 |

#### D8-008 统一错误响应与错误码

| 字段 | 内容 |
| --- | --- |
| 模块 | `core` |
| 估算 | 1 人日 |
| 依赖 | D8-001、D8-003 |
| 允许修改 | `backend/app/core/errors.py`、`backend/app/core/error_codes.py`、`backend/app/core/http.py`、`backend/tests/unit/core/test_errors.py`、`backend/tests/integration/core/test_error_responses.py` |
| 依据 | docs/06 §2.4；docs/08 §1.1、§1.2、§3.2、§19 |
| 实现要点 | 1. 错误码注册表以 docs/08 §19 总表为准，每个码带 HTTP 状态与默认消息；T022 范围之外的码也先登记，避免各模块各写字符串。测试解析 docs/08 §19 与注册表逐项比对，两边不一致即失败。<br>2. 响应体固定 `{code, message, detail?}`；`detail` 不含内部路径、SQL、栈。请求校验失败、未知字段统一 `VALIDATION_FAILED`（docs/08 §3.2）。<br>3. 401 `AUTH_REQUIRED`；403 `AUTH_FORBIDDEN`：**查无与越权用同一响应**防枚举。审计由 D8-014、D8-015 接入，本卡只提供 `forbid()`。<br>4. `MAINTENANCE`（503，带 `Retry-After` 和 `detail`）、`STUDENT_PURGING`、`REAUTH_REQUIRED`、`REAUTH_RATE_LIMITED`（429，`detail.retry_after_seconds`）、`CSRF_FAILED`、`IDEMPOTENCY_KEY_REQUIRED`、`IDEMPOTENCY_KEY_REUSED`、`CONFLICT_REVISION` 等跨模块码在本卡定义。<br>5. 学生、会话、文件类响应统一 `Cache-Control: private, no-store`，提供一个依赖项统一设置。<br>6. 未捕获异常得到 500 `INTERNAL_ERROR`，响应体不含栈。 |
| 验收标准 | 1. docs/08 §19 每个错误码在注册表中存在且状态码一致（解析比对测试）。<br>2. 每类错误至少一条构造用例；500 响应体无栈、无 SQL。<br>3. `openapi.json` 声明了统一错误模型。 |
| 验证命令 | `uv run pytest tests/unit/core/test_errors.py tests/integration/core/test_error_responses.py` |
| 建议工具 | Codex |
| 并行组 | L3 |

### 3.2 审计、认证与权限

#### D8-009 审计日志：表、哈希链与独立事务写入

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/audit` |
| 估算 | 1.5 人日 |
| 依赖 | D8-004、D8-006 |
| 允许修改 | `backend/app/core/audit/{models,service,canonical,codes}.py`、新增 Alembic 迁移（`audit_logs`、`audit_anchors`，含对 `app` 角色仅授 `INSERT, SELECT`）、`backend/tests/unit/core/test_audit_chain.py`、`backend/tests/integration/core/test_audit.py` |
| 依据 | docs/06 §3.3；docs/07 §10.6、§10.7；docs/08 §13.1“鉴权失败与审计”、§18.6 |
| 实现要点 | 1. 两种写入：`append`（在**调用方事务**内，业务审计与业务写入同事务）和 `append_independent`（另开连接事务并立即提交，用于越权与重输密码失败，不随原请求回滚）。<br>2. 两者共用 `pg_advisory_xact_lock(审计链锁)` 后读链末、分配 `chain_seq`、写入。**死锁陷阱**：业务事务里先 `append` 持有锁到事务结束，之后若又调 `append_independent`，独立连接会一直等外层事务释放锁，外层又在等它。约定“业务审计放在事务最后一步；需要独立写入的路径先写独立审计再写业务审计”，并用测试固定这个顺序。<br>3. 规范序列化（`hash_format=1`）固定字段顺序和编码；`entry_hash = SHA-256(prev_hash ‖ 规范序列化)`；每个 epoch 首条用零摘要。<br>4. `action_code`、`object_kind`、`result_code` 只接受允许列表（单一注册表 `codes.py`），含 docs/08 §18.6 的全部动作码、`restore_start`、`restore_boundary`、授权消费与 `system:registry` 补删等系统码。T013 的登录、授权变更、改判等动作码文档没有汇总（本卡建汇总表并回写 docs/08 §18.6），本卡先按 docs/08 §3.3、§12 的“审计”列补全并标注来源。<br>5. 学生业务对象只写 `object_hash`（带用途标签的 HMAC）和 `ref_key_ver`，不写学生 UUID；审计 API 不接受自由文本、不接受任意字典。<br>6. 迁移授予 `app` 仅 `INSERT, SELECT`；`audit_anchors` 同样；本卡只建表与授权，锚点读写在 D8-010。 |
| 验收标准 | 1. 50 个并发追加得到连续的 `chain_seq`，链可顺序验证。<br>2. 用超级用户篡改中间一行，链校验失败。<br>3. 外层事务回滚后，独立事务写入的审计仍在。<br>4. 以 `app` 角色 `UPDATE`/`DELETE` `audit_logs` 被拒。<br>5. 未登记的 `action_code` 抛错。<br>6. 业务审计后再调独立写入的错误顺序有测试保证会被发现（超时失败而不是挂死）。 |
| 验证命令 | `uv run pytest tests/unit/core/test_audit_chain.py tests/integration/core/test_audit.py` |
| 建议工具 | Claude |
| 并行组 | L5 |

#### D8-010 审计锚点与全链校验

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/audit`、`deploy` |
| 估算 | 1.5 人日 |
| 依赖 | D8-009 |
| 允许修改 | `backend/app/core/audit/{anchors,verify}.py`、`backend/app/core/cli.py`（`audit-verify` 子命令）、`deploy/scripts/audit-verify`、`backend/tests/unit/core/test_audit_verify.py`、`backend/tests/ops/test_audit_anchor.py` |
| 依据 | docs/06 §3.3、§3.7“审计链全链校验”；docs/07 §10.7；docs/08 §18.5 |
| 实现要点 | 1. 外部锚点 `backups/audit-anchor.jsonl`：追加写、`fsync`，内容 `{chain_epoch, 链末序号, 链末哈希}`；每日备份时由 D8-035 调 `append_backup_anchor()`。`audit_anchors` 表是它的查询投影，可从外部锚点重建。<br>2. 校验按 `chain_epoch` 分段，每段只与同 epoch 的锚点比较。要能区分四种篡改：改中间一行、删中间一行（链断）、截断尾部（链末早于锚点）、整链重写（链末哈希与锚点不符），结果枚举与 docs/08 §18.5 一致，HTTP（D8-047）与命令行共用同一套。<br>3. `restore_boundary` 校验：它引用的最终锚点必须等于上一 epoch 的最后一条锚点。本卡只做校验和“携带记录文件头 = 最终锚点”的格式（`backups/audit-carry-<还原ID>.jsonl`），重建流程在 D8-044。<br>4. `deploy/scripts/audit-verify` 在宿主机运行，只读连库与读备份卷；输出不含学生内容。<br>5. docstring 写明威胁模型：防误操作、部分写入、非特权篡改，不防持有主机 root 与密钥者。 |
| 验收标准 | 1. 四种篡改各得到不同的结果枚举。<br>2. “备份之后仍有审计记录”的情形下，按 epoch 校验通过（docs/06 §3.3 要求的验证用例；完整还原链路在 D8-046）。<br>3. 命令行输出中不出现任何学生内容或 UUID。 |
| 验证命令 | `uv run pytest tests/unit/core/test_audit_verify.py tests/ops/test_audit_anchor.py` |
| 建议工具 | Claude |
| 并行组 | L6 |

#### D8-011 会话认证

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/auth` |
| 估算 | 1.5 人日 |
| 依赖 | D8-004、D8-006、D8-008、D8-009、D8-103 |
| 允许修改 | `backend/app/core/auth/{ports,passwords,sessions,csrf,ratelimit,models,api}.py`、新增 Alembic 迁移（`sessions`、`student_sessions`、`login_attempts`）、`backend/tests/integration/core/test_auth.py`、`backend/tests/authz/test_auth_baseline.py` |
| 依据 | docs/06 §3.1；docs/07 §10.1～§10.3；docs/08 §3.2、§3.3.2～§3.3.4、§3.3.6；F-PRO-01、F-PRO-07、NFR-04 |
| 实现要点 | 1. `core` 不能 import `profile`：在 `core/auth/ports.py` 定义账号端口（按用户名取凭据与角色、停用状态、学生绑定、监护学生列表、写密码哈希、建首个账号）和学生链接提供者，真实实现由 T023 提供并在组合根注入。本卡测试用内存替身，真实接线在 T023 对应卡验收。<br>2. Argon2id（argon2-cffi），参数可升级，登录成功按新参数重哈希；用户不存在时也做一次假哈希，避免时间差泄露账号是否存在。<br>3. 令牌 256 位随机，库中只存 SHA-256，Cookie 属性 `HttpOnly`、`Secure`、`SameSite=Lax`（本地 http 开发用配置项放宽 `Secure`，生产强制）。`sessions` 与 `student_sessions` 的令牌摘要全局唯一：签发前在同一摘要的事务锁下查两表（docs/07 §10.2）。空闲与绝对期限都在读取时校验，滑动期限不超过绝对期限。<br>4. 停用、重置密码、改密都与“删除该账号全部会话”同事务；`PATCH /auth/password`：已有密码走 D8-012，仅登录码的学生首次设密码用登录码校验，同样受重验限速。<br>5. 登录限速：`login_attempts(purpose='login')` 以“规范化用户名 HMAC + 客户端 IP HMAC”为键，连续失败 5 次后按 `LOGIN_LOCK_STEPS` 递增等待，响应带 `Retry-After`；用户名不存在也计数；成功重置；成功、失败、限速都写审计。客户端 IP 只信任配置的代理传来的头。<br>6. CSRF：写请求要求 `X-CSRF-Protection: 1` 且 `Origin` 同源，登录与初始化也适用，失败 `CSRF_FAILED`。<br>7. `GET /me`：仅管理员角色的账号普通学生列表为空，双角色账号用监护关系生成列表；`include_student_setup` 只对家长返回。 |
| 验收标准 | 1. 未登录访问非 `public` 路由得 401；停用账号后下一次请求 401。<br>2. 连续 5 次错误密码后第 6 次得 429 且带 `Retry-After`；未知用户名同样计数。<br>3. 令牌摘要碰撞（两表间）被拒绝。<br>4. 缺 CSRF 头或 `Origin` 不一致得 `CSRF_FAILED`。<br>5. 数据库里查不到令牌明文和密码明文。 |
| 验证命令 | `uv run pytest tests/integration/core/test_auth.py tests/authz/test_auth_baseline.py` |
| 建议工具 | Claude |
| 并行组 | L6 |

#### D8-012 重输密码协议

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/auth` |
| 估算 | 0.5 人日 |
| 依赖 | D8-011 |
| 允许修改 | `backend/app/core/auth/reauth.py`、`backend/tests/integration/core/test_reauth.py`、`backend/tests/authz/test_reauth_matrix.py` |
| 依据 | docs/06 §3.1“重输密码”；docs/08 §13.1“重输密码协议”、§3.2；docs/03 §3 第 4 条 |
| 实现要点 | 1. 一个依赖项 `require_reauth`，校验对象是**当前会话账号自己的密码**。顺序固定：权限 → 重输密码 → 其余请求体校验（422）→ 业务前置条件 → 副作用。密码缺失、为空、错误一律 403 `REAUTH_REQUIRED`，**不返回 422**。<br>2. 失败时：独立事务写审计 `reauth_failed`（`object_kind` 由调用方声明为被请求操作的对象类型），并累加 `login_attempts(purpose='reauth')`；达 `LOGIN_FAIL_LIMIT` 后 429 `REAUTH_RATE_LIMITED` 带 `detail.retry_after_seconds`，锁定期内连正确密码也拒绝且不再写 `reauth_failed`。<br>3. 不设免密窗口：不在会话或缓存里记“刚验证过”；测试“同会话连续两次敏感操作，第二次不带密码被拒”。<br>4. 密码用 `SecretStr`，不进请求日志；请求摘要计算（D8-025）排除 `current_password`。<br>5. 导出一份 `REAUTH_OPERATIONS` 清单：整档导出、整档删除、还原备份、修改第三方图片授权、修改第三方图片厂商清单，以及 T021 增补的“写入或清除厂商 API Key”（docs/08 §13.1、决策 0014）。越权测试生成器（D8-016）据此对每类操作生成 {漏传、错误、正确} 用例。 |
| 验收标准 | 1. 用一个测试路由验证 {漏传、错误、正确} 三种情形：前两者返回 `REAUTH_REQUIRED`、业务数据不变、审计已提交，后者成功。<br>2. 连续失败达上限后返回 429，且锁定期内正确密码也被拒。<br>3. 同会话连续两次，第二次不带密码被拒。<br>4. 各真实路由接入后由 D8-016 自动纳入同一矩阵。 |
| 验证命令 | `uv run pytest tests/integration/core/test_reauth.py tests/authz/test_reauth_matrix.py` |
| 建议工具 | Claude |
| 并行组 | L7 |

#### D8-013 初始化令牌与向导

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/setup` |
| 估算 | 1 人日 |
| 依赖 | D8-009、D8-011、D8-016、D8-103 |
| 允许修改 | `backend/app/core/setup/{models,service,api,state}.py`、`backend/app/core/cli.py`（`init-token` 子命令）、`deploy/scripts/init-token`、新增 Alembic 迁移（`system_state`、`init_tokens`，迁移里插入单例行）、`backend/tests/integration/core/test_setup.py`、`backend/tests/authz/test_scenarios.py`、`backend/tests/authz/skips.toml`（只关闭、删除本卡负责的 skip 与登记项） |
| 依据 | docs/06 §3.1“初始化令牌”“初始化向导”；docs/07 §10.4、§10.5；docs/08 §3.3.5；docs/03 §3 第 1 条 |
| 实现要点 | 1. `init-token` 命令：令牌**只打印到该终端**，库中只存 SHA-256 和 24 小时过期时间；不经应用日志；日志脱敏器另对 `init_token` 字段二次过滤。重签在单例行锁下替换原哈希。<br>2. `POST /setup/initialization`：同一事务内锁 `system_state` 单例、校验令牌、通过账号端口建**同时具有 `admin` 与 `parent` 角色的首个账号**、写 `initialized_at/by`、删除令牌哈希，成功后签发会话。<br>3. 初始化完成后一律拒绝（令牌未过期也不行）`SETUP_CLOSED`；无令牌、错误、过期统一 `SETUP_TOKEN_INVALID`，响应不区分原因。<br>4. 并发两次初始化只成功一次（单例行锁）。<br>5. `system_state.ai_math_first_verified_count` 本卡只建列，递增由 T024 的发布事务负责。<br>6. **安装状态来源**：`state.py` 提供 `read_installation_state() -> Initialized | NotInitialized | Unreadable`，只执行一条 `SELECT initialized_at FROM system_state`（单例行，迁移已插入），使用独立短连接与短超时，不经 ORM 业务仓储；迁移已完成但 `initialized_at` 为空为 `NotInitialized`，表不存在、连接失败、超时、多行或其他错误一律为 `Unreadable`。D8-030 的启动自检通过它得到 `installation_initialized`，`Unreadable` 时**保持维护**（既不当作空白安装，也不开放）。<br>回写：`read_installation_state()` 的数据来源写入 docs/06 §3.8.4 的“启动自检”。<br>接口：提供 `system_state.ai_math_first_verified_count` 的原子递增服务接口，供 D8-208 经服务接口调用（不让业务模块 import `core.models`）。 |
| 验收标准 | docs/06 §3.2 测试表“初始化”一行：无令牌、过期令牌、已用令牌、初始化完成后再次访问均被拒绝；首个账号角色集合恰为 {admin, parent}；两个并发初始化请求只有一个成功；`read_installation_state()` 在“未初始化”“已初始化”“表缺失”“连接失败”四种情形分别返回 `NotInitialized / Initialized / Unreadable / Unreadable`。 |
| 验证命令 | `uv run pytest tests/integration/core/test_setup.py` |
| 建议工具 | Claude |
| 并行组 | L11 |

#### D8-014 权限声明与路由自检

| 字段 | 内容 |
| --- | --- |
| 模块 | `core` |
| 估算 | 1 人日 |
| 依赖 | D8-008、D8-009、D8-011 |
| 允许修改 | `backend/app/core/permissions.py`、`backend/app/core/auth/principal.py`、`backend/app/main.py`（启动自检接线）、`backend/tests/unit/core/test_permissions.py`、`backend/tests/integration/core/test_route_audit.py` |
| 依据 | docs/06 §3.2 第 1 层；docs/08 §1.1、§3.2“权限并列”、§13.1“鉴权失败与审计” |
| 实现要点 | 1. `require(*kinds)`，取值只有 `public / student_self / guardian_of_student / parent / admin`。声明写进路由元数据；启动自检遍历路由表，**未声明即拒绝启动**。框架自带的文档与 OpenAPI 路由要显式处理（生产关闭或声明 `public`），不能留成漏网。<br>2. `/api/v1/admin/*` 一律 `admin`。非管理员访问：403 `AUTH_FORBIDDEN` 并**独立事务**写审计 `authz_denied`、`object_kind=admin_route`，不写路径、参数、查询串、请求体和任何学生 UUID（学生账号只写 `actor_hash`）。未登录 401、已停用账号 401 都不写审计（docs/08 §13.1 表）。<br>3. 角色按每次请求的实时 `user_roles` 判定，不缓存进会话；双角色账号访问管理端点只认 `admin`。`guardian_of_student` 按“账号与该生的监护绑定”判定，不排斥其他角色，纯管理员没有学生读作用域。<br>4. 并列权限（如 `student_self` 加 `guardian_of_student`）：按实际会话身份进入其中一支。<br>5. 暴露 `iter_route_permissions(app)`，供越权测试生成器（D8-016）使用。 |
| 验收标准 | 1. 故意添加未声明权限的路由，应用启动失败并指出路由。<br>2. 家长、学生账号访问 `/api/v1/admin/*` 得 403，且 `audit_logs` 有一行（请求事务回滚后仍在）；该行不含路径与学生 UUID。<br>3. 同时具备 admin 与 parent 角色的账号：管理端点可访问，非监护学生的学生端点被拒。 |
| 验证命令 | `uv run pytest tests/unit/core/test_permissions.py tests/integration/core/test_route_audit.py` |
| 建议工具 | Claude |
| 并行组 | L7 |

#### D8-015 StudentScope 与 ScopedRepository

| 字段 | 内容 |
| --- | --- |
| 模块 | `core` |
| 估算 | 1.5 人日 |
| 依赖 | D8-006、D8-008、D8-009、D8-014、D8-103 |
| 允许修改 | `backend/app/core/scope.py`、`backend/app/core/db_scoped.py`、`backend/tests/integration/core/test_scoped_repository.py`、`backend/tests/authz/test_scope_static.py` |
| 依据 | docs/06 §3.2 第 2 层、“后台作业的作用域来源”、“作用域能力按动作限定”、“403 审计的持久化”；docs/07 §1.1、§16.4 ① |
| 实现要点 | 1. `StudentScope`（学生本人，或家长监护的学生集合）按请求实时构造；`JobStudentScope` 只能由作业记录的 `student_id` 构造。`ScopedRepository` 构造必须传作用域，缺失在运行时抛错；读查询自动追加 `student_id IN (...)`，写入校验目标 `student_id` 在范围内。<br>2. 基类提供 `select_scoped()`，仓储里**禁止裸 `select(Model)`**，静态测试扫描仓储文件。原生 SQL 同样要经基类带范围条件。<br>3. 作用域带 `action`（普通 / export / purge），接口按类别标记（读、写、清除）；类别不符一律拒绝并在独立事务写安全审计。`AdminStudentScope`、`SystemPurgeScope` 的构造函数在 D8-033，本卡只定义 `ScopeAction`、校验入口和基类。<br>4. 学生处于 `purging`：普通作用域构造即抛 `STUDENT_PURGING`；只有清除作用域可进入。**学生根行被删除之后控制记录仍须继续阻断**（D8-038 在清库事务里删除 `students` 行，docs/07 §15.6）：`core` 提供 `PurgeBlockRegistry`（由 `ops` 注册“该 `student_id` 的清除请求是否已提交 `purging` 或之后的清除阶段、且未到 `done`”）。**阻断起点是已提交的 `purging`**：`purge_requests` 处于 `pending/registered`（尚未提交阻断）不阻断，任何普通访问照常。**先授权、后返回状态**：构造作用域时先按调用者当前作用域（会话 → 允许的学生集合）判断，目标不在集合内一律走统一的 403（越权与查无同响应，docs/08 §3.2），不泄漏清除状态；目标在集合内且 `students.status='purging'` 或注册表命中才抛 `STUDENT_PURGING`。根行级联清除会带走监护关系，因此根行清除后普通请求自然落到统一 403；`JobStudentScope`（作业侧不经监护判断）与内部入口仍由注册表命中返回 `STUDENT_PURGING`。<br>5. 同学生记录之间的跨表引用依赖复合外键（docs/07 §1.1），提供测试夹具：两个学生的数据互相引用时数据库层拒绝。<br>6. 作业记录与资源 `student_id` 不一致时中止：提供 `assert_same_student(job, resource)`，失败写安全审计。<br>7. 静态检查：所有含 `student_id` 列的模型，其仓储必须继承 `ScopedRepository`（docs/06 §3.2 表末行），与 D8-007 的表清单联动。 |
| 验收标准 | 1. 不传作用域构造仓储抛错；学生 A 的作用域读不到学生 B 的行；写入他生 `student_id` 被拒。<br>2. 裸 `select(Model)` 出现在仓储里，静态测试失败。<br>3. 四种情形（桩注册表）：①清除请求仍为 `pending/registered`：有权主体正常访问，不被阻断；②已提交 `purging`、**有权**主体：`STUDENT_PURGING`；③已提交 `purging`、**无权**主体（非监护家长、他生账号）：与查无同样的 403，响应与审计不含清除状态；④根行已清除（监护关系已不存在）：普通重试得统一 403，`JobStudentScope` 构造得 `STUDENT_PURGING`。<br>4. 动作与接口类别不符被拒且审计已提交。 |
| 验证命令 | `uv run pytest tests/integration/core/test_scoped_repository.py tests/authz/test_scope_static.py` |
| 建议工具 | Claude |
| 并行组 | L8 |

#### D8-016 越权测试生成器

| 字段 | 内容 |
| --- | --- |
| 模块 | `tests/authz` |
| 估算 | 1.5 人日 |
| 依赖 | D8-012、D8-014、D8-015、D8-019 |
| 允许修改 | `backend/tests/authz/{conftest.py,test_generated_routes.py,test_scenarios.py,skips.toml}`、`backend/app/core/testing/authz_matrix.py` |
| 依据 | docs/06 §3.2“测试”表 12 行、§7“越权与身份验证”；docs/07 §16.4 ① |
| 实现要点 | 1. 用例由 `iter_route_permissions`（D8-014）和作业类型注册表（D8-019）**自动生成**：新增路由、新增作业类型不用手写就进入测试。学生资源路由至少生成四类：学生 A 访问 B、家长访问非监护学生、非管理员访问 `admin`、未登录访问。<br>2. **合法请求样本**：每个路由必须在元数据里提供 `sample_request` 工厂（构造能通过校验的路径参数、查询与请求体）。生成器先用有权限主体发样本请求，断言不是 422；再换成越权主体，断言**恰为** 401 或 403，且 403 的审计行存在。没有样本工厂的路由使测试失败，避免把 422 当成越权被拒。<br>3. docs/06 §3.2 表的 12 个场景各写成一个测试函数，名称带场景序号。尚未实现的场景用 `pytest.skip(...)` **显式标出**，并在 `skips.toml` 登记 `{场景或表, 负责卡, 关闭条件}`；没有登记的 skip、登记里负责卡为 T022 且该卡已完成的 skip，都使测试失败。<br>4. **分两层门禁**：①核心矩阵（T022 号段负责）**只含 T022 已交付的协议与桩场景**——未登录、跨学生、家长越权、admin 前缀、重输密码五类、初始化、`purging`、AdminGrant 与作用域、导出授权，用测试路由或测试拥有者验证；负责关闭的卡是 D8-012、D8-013、D8-033、D8-036、D8-037，**核心层跳过数必须为 0 的检查放在这些卡全部完成之后（D8-045）**，不早于此；②跨号段门禁：T023、T024 的真实学生表与敏感路由（含真实图片授权、厂商清单操作等），按 docs/07 §16.1 逐表参数化，各自的路由由其负责卡补 `sample_request` 并关闭 skip，表或路由不存在则 skip 并登记负责卡。关闭 skip 的卡可同步修改 `skips.toml`（只删除本卡负责的登记项）。第二层在 T027 规划的第十阶段联调卡里把 `AUTHZ_FINAL=1` 设为 CI 必选项，此时任何剩余 skip 即失败。<br>5. 审计断言一律在**新连接**里查，验证它不随请求事务回滚。<br>6. `public` 路由白名单写死在测试里，新增 `public` 路由必须改测试，这是有意的摩擦。 |
| 验收标准 | 1. 新增一个声明了权限并带 `sample_request` 的测试路由，不改测试代码即出现对应的越权用例；缺样本工厂时测试失败。<br>2. 把请求体弄成不合法，有权限主体得到 422 时用例失败，不会被当作“越权被拒”。<br>3. 12 个场景各有一个测试；每个 skip 都在 `skips.toml` 有负责卡与关闭条件，汇总输出各层跳过数。<br>4. 设 `AUTHZ_FINAL=1` 且存在剩余 skip 时失败；“核心层跳过数为 0”的检查在 D8-045 完成后可通过（此前仍有登记给 D8-036、D8-037 的 skip 属预期）。<br>5. 把某路由的权限改宽（如 `student_self` 改 `public`），白名单测试失败。 |
| 验证命令 | `uv run pytest tests/authz -rs` |
| 建议工具 | Claude |
| 并行组 | L10 |

### 3.3 事件、作业、文件与存储

#### D8-017 outbox 发布

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/events` |
| 估算 | 1 人日 |
| 依赖 | D8-006、D8-015 |
| 允许修改 | `backend/app/core/events/{contracts_base,registry,outbox,models}.py`、新增 Alembic 迁移（`outbox`、`outbox_deliveries`）、`backend/tests/integration/core/test_outbox_publish.py` |
| 依据 | docs/06 §2.3“契约”“发布”；docs/07 §10.8、§10.9、§10.15 |
| 实现要点 | 1. 事件契约基类（Pydantic）：`event_id`、`event_type`、`occurred_at`、`student_id`、`payload_version`，各模块在自己的 `contracts.py` 继承。注册表 `register_event_type(type, model, version)`：未注册类型、负载校验不过一律拒绝。<br>2. `publish(session, event)` 只能在业务事务内调用，写 `outbox` 随业务一起提交或回滚。同学生追加锁 + `stream_seq` 分配，`occurred_at` 在流锁内取服务端时钟。<br>3. docs/07 §10.8 要求“固化当前注册的订阅目标”，但表里没有存订阅集合的列。实现方式：**发布时就为每个订阅方插入一行 `outbox_deliveries(state='pending')`**，既固化目标又给 D8-018 作为投递进度。本卡随实现在 docs/07 §10.8 补一句说明。<br>4. 全局知识点发布、公共题下架需要“按学生扇出”：本卡提供扇出辅助（组合根提供受影响学生迭代器，各学生一条事件）；没有受影响学生时不写事件。<br>5. 空快照（撤回）事件合法，不因“无证据”被拒。 |
| 验收标准 | 1. 业务事务回滚则无事件；提交则事件与业务同时可见。<br>2. 同一学生并发 50 次发布，`stream_seq` 严格递增、无重复。<br>3. 未注册事件类型、负载不合模型、`payload_version < 1` 均被拒。<br>4. 每个注册订阅方在发布时各有一条 `pending` 投递行。 |
| 验证命令 | `uv run pytest tests/integration/core/test_outbox_publish.py` |
| 建议工具 | Claude |
| 并行组 | L9 |

#### D8-018 outbox 分发器、幂等消费、重试与死信

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/events` |
| 估算 | 1.5 人日 |
| 依赖 | D8-017 |
| 允许修改 | `backend/app/core/events/{dispatcher,subscriptions}.py`、新增 Alembic 迁移（`processed_events`、`dead_events`）、`backend/app/worker.py`（注册分发任务）、`backend/tests/integration/core/test_outbox_dispatch.py` |
| 依据 | docs/06 §2.3“订阅注册”“投递”“幂等消费”“同一学生的顺序”、§9 `EVENT_RETRY`；docs/07 §10.9～§10.11 |
| 实现要点 | 1. 组合根把各模块 `subscriptions.py` 的“事件类型 → service 函数”注册进分发器；分发器只认字符串与注册表，**不 import 业务模块**（用 D8-001 的负例验证）。<br>2. 一次分发事务：按学生取得分发锁 → 锁定最早未结算事件 → 处理到期订阅项。订阅业务用保存点：失败回滚业务副作用，在同一分发事务里写重试（`attempt+1`、`next_at` 指数退避，上限 1 小时）或死信。**未结算的旧事件阻挡该生后续事件**，所以死信也算“已结算”，否则一条坏事件会永久卡住该生。<br>3. 幂等消费：订阅函数处理前先插 `processed_events(event_id, subscriber)`，冲突直接返回，副作用与该插入同事务。<br>4. 重试 `EVENT_RETRY` 默认 10 次，耗尽写 `dead_events` 并结算；错误只存分类码。全部订阅项结算或无订阅者时写 `outbox.settled_at`。<br>5. `compute` 队列的分发任务按学生串行、跨学生并行；入队用 `queueing_lock`（学生 ID）只作减少重复，不当唯一性保证。 |
| 验收标准 | 1. 同一事件人为投递两次，订阅副作用只发生一次。<br>2. 订阅者前两次失败、第三次成功，副作用一次，重试间隔递增。<br>3. 重试期间同学生后续事件不被处理；耗尽进死信后后续事件放行。<br>4. 分发器模块没有对任何业务模块的 import（`lint-imports` 通过）。<br>5. 两个学生的事件互不阻塞。 |
| 验证命令 | `uv run pytest tests/integration/core/test_outbox_dispatch.py`<br>`uv run lint-imports` |
| 建议工具 | Claude |
| 并行组 | L10 |

#### D8-019 作业基座

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/jobs` |
| 估算 | 1.5 人日 |
| 依赖 | D8-006、D8-015 |
| 允许修改 | `backend/app/core/jobs/{claim,queues,registry,procrastinate_app,shutdown}.py`、`backend/app/worker.py`（按参数选队列与并发）、`backend/tests/integration/core/test_job_claim.py` |
| 依据 | docs/06 §3.4“队列、场景与进程”“认领、租约与防重复副作用”第 1～7 条、§3.2“后台作业的作用域来源”、§9；docs/07 §10.13 |
| 实现要点 | 1. Procrastinate 应用与五个队列 `recognition / ai_text / compute / render / ops`；`worker.py` 以启动参数选择队列与并发（`CONC_*`），同一镜像多个服务。任务参数**只带作业记录 ID**，不带可直接信任的 `student_id`。<br>2. docs/07 §10.13 决定“采用各模块作业表”，所以不建通用作业表，而是定义 `JobTable` 协议（列名固定为 §10.13 共用列），并提供对任意符合协议的表通用的认领函数：`UPDATE … SET state='running', attempt=attempt+1, lease_until=… WHERE id=… AND state IN (可执行) AND (lease_until IS NULL OR lease_until < now()) RETURNING attempt`，无返回行即退出。<br>3. `renew()` 每 `LEASE/3` 续租，续租失败立即停止后续步骤；`write_if_attempt()`：所有写结果、推进状态都带 `attempt = 本次认领值` 的栅栏条件。<br>4. 作业记录 → `JobStudentScope` 的唯一构造入口；资源 `student_id` 与作业不一致即中止并写安全审计（调 D8-015 的 `assert_same_student`）。<br>5. 作业类型注册表 `register_job_kind(kind, owner_service, table)`，供 `/jobs/{id}`（D8-022）与越权测试生成器（D8-016）使用。<br>6. 学生进入 `purging` 后，作业每次推进前重读学生状态，`purging` 即中止；删除控制作业不计入该生的排空对象。<br>7. 收到 SIGTERM 不再认领新作业，等待在途作业到宽限。重试次数与退避按类型配置（`JOB_RETRY`），业务校验失败不重试。 |
| 验收标准 | 1. 同一作业并发认领只有一个成功。<br>2. 租约过期后新执行得到更大的 `attempt`，旧 `attempt` 的 `write_if_attempt` 影响 0 行。<br>3. 任务参数里塞入他人 `student_id` 无效（以记录为准）。<br>4. 学生被置 `purging` 后，运行中作业在下一次推进时中止。 |
| 验证命令 | `uv run pytest tests/integration/core/test_job_claim.py` |
| 建议工具 | Claude |
| 并行组 | L9 |

#### D8-020 业务键租约 `job_leases`

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/jobs` |
| 估算 | 1 人日 |
| 依赖 | D8-019、D8-120、D8-131 |
| 允许修改 | `backend/app/core/jobs/leases.py`、新增 Alembic 迁移（`job_leases`，含对 `knowledge_points`、`mistakes` 的外键）、`backend/tests/integration/core/test_job_leases.py` |
| 依据 | docs/06 §3.4“掌握度与复习卡片的租约与版本校验”；docs/07 §10.12；docs/11 §7.5、§8.3 |
| 实现要点 | 1. 租约键：`mastery:{student_id}:{kp_code}`、`review:{student_id}:{mistake_id}`。`claim_key()` 原子认领并递增该键 `fence`（释放时保留，永不回退）；认领不到返回 `Deferred`，调用方延后重排；租约过期可接管。<br>2. `commit_guard(session, key, fence, job_attempt, input_versions)` 在**结果事务内**：锁住租约行 → 核对未过期、同键 `fence`、当前作业 `attempt` → 再按**固定顺序**锁定各输入版本行并比对摘要 → 任一不符抛 `StaleResult`，调用方整笔放弃并安排按最新输入重算。固定锁序是为了避免与更正事务互相死锁。<br>3. 输入版本由 `mastery`、`review` 通过各自 `service` 提供，本卡只定义 `InputVersion` 协议与摘要计算，不 import 业务模块。<br>4. 表按 `lease_kind` 恰好一列非空（`CHECK`），两个部分唯一索引。<br>5. Procrastinate 的 `lock` 只用于排程，`queueing_lock` 只用于减少重复入队，二者都不是正确性依赖：测试用**两个不同作业 ID** 竞争同一业务键。 |
| 验收标准 | 1. 两个作业竞争同一键，只有一个能提交。<br>2. 旧 `fence` 的提交失败；租约过期被接管后旧执行的提交失败。<br>3. 输入在读取后被更正，提交失败并留下重算入口。<br>4. 多键并发提交无死锁（固定锁序）。 |
| 验证命令 | `uv run pytest tests/integration/core/test_job_leases.py` |
| 建议工具 | Claude |
| 并行组 | L21 |

#### D8-021 文件类作业两阶段发布与滞留回收

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/jobs` |
| 估算 | 1.5 人日 |
| 依赖 | D8-019、D8-026 |
| 允许修改 | `backend/app/core/jobs/{publish,reaper}.py`、`backend/tests/integration/core/test_two_phase_publish.py` |
| 依据 | docs/06 §3.4 第 7～8 条；docs/07 §14.4（含第 3 点）；docs/06 §7“作业可靠性”最后一项 |
| 实现要点 | 1. `publish_artifact(job, attempt, tmp_path, final_key)`：①同一事务用栅栏条件写元数据和最终键，作业置 `publishing`、`artifact_ready=false`；②提交后把尝试目录里的文件 `rename` 到最终键（校验 SHA-256 与大小），再用栅栏条件置成功、`artifact_ready=true`。成功状态、可下载状态、下游事件**只在②之后**生效，`publishing` 对外显示“处理中”。<br>2. 栅栏落空（已被新尝试接管）：不发布，清理自己的尝试目录。<br>3. 滞留回收（每 10 分钟，由 D8-024 调度）：扫描租约过期的 `running` 作业，重新入队或按上限标失败。扫描租约过期的 `publishing` 时，**回收者先用新栅栏接管该发布步骤，保留原文件尝试号**，再判断：最终键已存在**且文件摘要与大小都与元数据一致**才补写就绪；只有匹配的暂存文件则继续 `rename` 后补写；最终键存在但摘要不符，或暂存与最终都没有匹配文件，则撤销该发布——对应 `artifacts` 行置 `invalidated`（保留行占住 `(student_id, print_job_id, attempt)`），作业回到可执行状态由新尝试用新尝试号重做，导出作业清空元数据重新排队。<br>3a. **补写就绪的第二事务必须重新核对资格**：学生仍非 `purging`、作业修订与题单指纹仍等于发布时的值、拥有者服务确认来源仍可用（通过 `JobTable` 协议的 `revalidate()` 回调）；任一不符则不置就绪，工件置 `invalidated` 并按作业状态机处理。接管者与迟到的旧持有者都不得覆盖不同内容，旧栅栏的状态提交无效。<br>4. 暂存回收条件：只删“不被任何 `publishing` 作业引用且超过 `LEASE × 2`”的尝试目录，以及数据库未引用且同龄的最终文件。这样不会删掉发布中断时唯一的暂存文件。<br>5. 回收器通过 D8-019 的 `JobTable` 协议工作，具体表（识别、打印、导出）由各模块注册；本卡用测试表验证。 |
| 验收标准 | 1. 在步骤①提交后、`rename` 前注入崩溃：回收后 `artifact_ready` 只补写一次，文件内容正确。<br>2. 最终键与暂存文件都不存在时，作业回到可执行状态，旧元数据行被失效。<br>3. **最终文件存在但内容损坏（摘要不符）**：不置就绪，工件失效，作业重做。<br>4. **接管期间题单修订改变或学生进入 `purging`**：补写就绪的第二事务拒绝，工件失效。<br>5. **旧持有者在新尝试之后迟到**：其写入落空，残留目录被回收，新结果不被覆盖。<br>6. 暂存目录在 `LEASE × 2` 内不被清理。 |
| 验证命令 | `uv run pytest tests/integration/core/test_two_phase_publish.py` |
| 建议工具 | Claude |
| 并行组 | L10 |

#### D8-022 `GET /jobs/{id}` 与作业类型注册

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/jobs` |
| 估算 | 0.5 人日 |
| 依赖 | D8-014、D8-015、D8-019 |
| 允许修改 | `backend/app/core/jobs/api.py`、`backend/tests/integration/core/test_jobs_api.py` |
| 依据 | docs/08 §4.1、§2（P-S01 等页面对照）；docs/07 §10.13 |
| 实现要点 | 1. `kind` 查询参数必填，仅用于选择注册的拥有者服务；身份、归属、结果资格全部从服务端重新核验，不信任客户端。<br>2. 先由当前会话得到允许的学生集合，再用 `id` 与该集合**同时**查询；查无和越权返回同一响应；`purging` 返回 `STUDENT_PURGING`。<br>3. 响应只含 docs/08 §4.1 `JobStatus` 的字段，不含租约、栅栏、存储路径、他生 ID；`publishing` 报“处理中”。<br>4. 管理作业（备份、导出、删除、还原）不经此端点，走各自管理端点。<br>5. `Cache-Control: private, no-store`。真实的七种 `JobKind` 由各模块在组合根注册，本卡用测试拥有者。 |
| 验收标准 | 1. 学生 A 轮询学生 B 的作业得 403 且审计已提交（并入 D8-016 的生成用例）。<br>2. 缺 `kind` 或类型未注册返回 `VALIDATION_FAILED`。<br>3. `purging` 学生的作业返回 `STUDENT_PURGING`。<br>4. 响应 JSON 键集合与 `JobStatus` 完全一致（白名单测试）。 |
| 验证命令 | `uv run pytest tests/integration/core/test_jobs_api.py` |
| 建议工具 | Codex |
| 并行组 | L10 |

#### D8-023 作业可靠性场景测试

| 字段 | 内容 |
| --- | --- |
| 模块 | `tests/jobs` |
| 估算 | 1.5 人日 |
| 依赖 | D8-018、D8-019、D8-021、D8-026 |
| 允许修改 | `backend/tests/jobs/`、`backend/app/core/testing/faults.py` |
| 依据 | docs/06 §7“作业可靠性”、§3.4、§2.3 |
| 实现要点 | 1. 故障注入框架：命名断点 `fault("after_publish_tx")`，测试可令其抛 `Crash`（模拟进程死亡，**不执行 `finally` 清理**）或暂停在 `asyncio.Event` 同步屏障上。生产代码里断点是空操作。<br>2. docs/06 §7“作业可靠性”五类场景各一个测试，测试名带“docs/06 §7”：①同一作业并发两次执行；②租约过期接管；③事件重复投递；④旧尝试在新尝试并行或之后恢复；⑤提交结果后到重命名前崩溃（`publishing` 恢复）。<br>3. 断言“业务结果只有一份生效，旧尝试残留被回收”，同时用假外发计数器断言“第三方请求可能重复但如实记账”：业务结果 1 份、外发记录 N 份。这个模式给 T023 的 AI 调用日志复用。<br>4. 这些测试进 `check.py` 默认集合；识别、出题、打印、导出各自的真实作业类型接入后，由各卡把自己的作业类型加进参数化列表（验收引用本卡的参数化夹具）。**本卡只是验收时的引用对象，不是别号段作业卡的实现前置**（见本节“作业能力的引用映射”）；业务键租约（D8-020）的并发与过期场景由 D8-020 自己的测试覆盖，不放进本卡。 |
| 验收标准 | 五类场景各有测试且通过；每个场景在“修复后的代码里去掉栅栏条件”时测试会失败（人工做一次变异验证并记入执行记录）。 |
| 验证命令 | `uv run pytest tests/jobs -v` |
| 建议工具 | Claude |
| 并行组 | L11 |

#### D8-024 定时任务与清理框架

| 字段 | 内容 |
| --- | --- |
| 模块 | `core` |
| 估算 | 1 人日 |
| 依赖 | D8-019 |
| 允许修改 | `backend/app/core/scheduler.py`、`backend/app/worker.py`（汇总各模块定时声明）、`backend/tests/integration/core/test_scheduler.py` |
| 依据 | docs/06 §3.4“定时任务”、§9；docs/05 §3 |
| 实现要点 | 1. 全部由 `worker-ops` 的 Procrastinate periodic 调度，时区 Asia/Shanghai；其他 worker 注册 periodic 即启动自检失败。<br>2. 模块贡献机制：各模块在 `tasks.py` 声明 `PeriodicSpec(name, cron, task)`，组合根汇总。本卡落备份 03:00、清理 03:30、滞留回收每 10 分钟三个槽位；今日复习与每日巩固（04:00 前）、过期练习 04:00、周报周日 20:00 由 T024 填。<br>3. 清理钩子 `register_cleanup(name, fn)`：03:30 依次运行，**各自独立事务、错误隔离**（一个失败不影响其他，并记告警）。T022 号段注册的清理：过期 `download_tokens`、两类请求回执、过期导出包文件、过期 `login_attempts`、过期会话；暂存目录清理在 D8-021 注册。T023 的 AI 原始输出过期清理（`RAW_OUTPUT_TTL`）也通过这个钩子。<br>4. 周期任务幂等：worker 在触发点附近重启不重复执行（用 periodic 标识加作业记录去重）。 |
| 验收标准 | 1. 注入时钟后 03:00、03:30、每 10 分钟的槽位按时触发。<br>2. 一个清理钩子抛错，其余钩子仍执行并产生告警记录。<br>3. 非 ops worker 声明 periodic，启动失败。<br>4. 同一触发点重启 worker 不重复执行。 |
| 验证命令 | `uv run pytest tests/integration/core/test_scheduler.py` |
| 建议工具 | Codex |
| 并行组 | L10 |

#### D8-025 请求防重回执

| 字段 | 内容 |
| --- | --- |
| 模块 | `core` |
| 估算 | 1 人日 |
| 依赖 | D8-008、D8-011、D8-015、D8-024 |
| 允许修改 | `backend/app/core/idempotency.py`、新增 Alembic 迁移（`api_request_replays`、`admin_request_replays`）、`backend/tests/integration/core/test_idempotency.py` |
| 依据 | docs/07 §10.16；docs/08 §1.2“幂等”、§3.2、§13.1“幂等、并发、分页”；docs/07 §15.4（AO-09 回执） |
| 实现要点 | 1. 依赖项 `idempotent(required=True)`：漏传 `Idempotency-Key` 得 `IDEMPOTENCY_KEY_REQUIRED`。校验顺序固定：认证 → 作用域 → 学生清除状态 → 重输密码 → **然后才**查重放。<br>2. 同键同规范化请求返回首次的响应状态与最少结果标识（`result_ref`，不存响应全文）；同键异请求 `IDEMPOTENCY_KEY_REUSED`；并发同键靠唯一键只提交一份业务变更（回执与业务写入同事务，唯一冲突回滚后读取首次结果）。<br>3. 规范化摘要含方法、实际路径、作用域和规范化 JSON，**排除 `current_password` 等凭据**。<br>4. 两张表分工：有学生目标的请求（含管理端 AO-09 整档导出）用学生表 `api_request_replays`，整档删除时随学生清除；无学生目标的管理端请求（AI-11 探针、AO-03 备份）用系统表 `admin_request_replays`。**学生目标一律不用后者**，否则删除后会留下残片。<br>5. 24 小时到期，由 D8-024 的清理钩子回收；重放涉及披露的响应时仍核对当前访问资格。 |
| 验收标准 | 1. 同键同参重复提交只产生一条业务记录，返回相同结果；同键异参返回 `IDEMPOTENCY_KEY_REUSED`。<br>2. 并发 10 个同键请求只有一份业务变更。<br>3. 整档删除学生后，该生回执行数为 0；`admin_request_replays` 中无学生标识。<br>4. 回执表里没有任何密码或令牌内容。 |
| 验证命令 | `uv run pytest tests/integration/core/test_idempotency.py` |
| 建议工具 | Codex |
| 并行组 | L11 |

#### D8-026 `libs/storage`

| 字段 | 内容 |
| --- | --- |
| 模块 | `libs/storage` |
| 估算 | 1 人日 |
| 依赖 | D8-001、D8-004 |
| 允许修改 | `backend/libs/storage/`、`backend/tests/unit/libs/test_storage.py` |
| 依据 | docs/06 §3.5“文件、图片处理与派生工件”、§2.2 规则 4、§3.8.2 第 4 步 |
| 实现要点 | 1. 接口 `put / open / delete / delete_prefix / list`，本地卷实现（`/data/files`）；预留 S3 兼容实现，本卡只写抽象和一套**契约测试**，将来的实现复用同一套。<br>2. 写入接口要求传 `student_uuid`，键固定为 `students/<uuid>/{raw,masked,crops,process,writing,prints,exports,tmp}/…`，子目录白名单；不带 `student_uuid` 的写入只允许 `system/`；其他前缀一律拒绝。<br>3. 键校验：拒绝 `..`、绝对路径、符号链接逃逸；文件名只接受“对象 ID + 扩展名”形态，防止个人信息进文件名。<br>4. `put` 先写临时文件、`fsync`、原子 `rename`；`delete_prefix` 幂等、返回删除数量、目录不存在不报错；`list` 支持列出 `students/*/` 目录名（D8-039 的孤立目录扫描）。<br>5. 提供 `rename_atomic(src, dst)`（同卷）供两阶段发布（D8-021）使用。<br>6. `libs/storage` 不得 import `app.*`。 |
| 验收标准 | 1. 路径穿越与符号链接逃逸用例全部拒绝。<br>2. 并发写同一键不会留下半个文件。<br>3. `delete_prefix` 连续执行两次结果一致。<br>4. 契约测试可对另一个实现（测试用内存实现）复用并通过。 |
| 验证命令 | `uv run pytest tests/unit/libs/test_storage.py`<br>`uv run lint-imports` |
| 建议工具 | Codex |
| 并行组 | L4 |

#### D8-027 文件下载与下载凭证

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/files` |
| 估算 | 1.5 人日 |
| 依赖 | D8-008、D8-009、D8-014、D8-015、D8-026、D8-103 |
| 允许修改 | `backend/app/core/files/{api,tokens,registry,models}.py`、新增 Alembic 迁移（`download_tokens`，先不含对 `artifacts`、`export_requests` 的外键）、`backend/tests/integration/core/test_files.py` |
| 依据 | docs/06 §3.5“下载鉴权”；docs/07 §10.14；docs/08 §4.2 |
| 实现要点 | 1. `FileKind` 注册表：每个 kind 由拥有者服务注册 `authorize_read(scope, file_id, variant, region_id)`，返回存储键或拒绝；`core` 不 import 业务模块。八种 `FileKind` 的拥有者在各模块卡注册，本卡用测试拥有者。<br>2. 鉴权通过后响应体为空，只返回 `X-Accel-Redirect: /_protected/<key>`；存储键不出现在任何响应；带正确 MIME、`Content-Disposition`、`Cache-Control: private, no-store`；Range 由 nginx 处理。<br>3. 限时凭证（`print_download`、`export_download`）：随机令牌、库存 SHA-256；令牌通过 `X-Download-Token` 请求头传入（链接形如 `…?kind=…#token=…`，片段不会到达服务器，前端取出后放头里）。校验用户、令牌摘要、有效期、撤销状态、学生非 `purging`，再回调拥有者核验工件**当前**资格（题单、修订、就绪），旧缓存或未过期令牌也要过这关。<br>4. 提供 `revoke_for_student()`（整档删除排空步骤 D8-037 调用）与 `revoke_for_export(export_id)`（D8-036 重签链接时使该导出已有的有效令牌作废）；限时 PDF 与导出包的下载写审计。有效令牌在期内可重复使用，含 Range 断点续传，撤销与到期读时即时生效。<br>5. 迁移只建 `download_tokens`，用 `CHECK` 保证 `artifact_id` 与 `export_request_id` 恰一列非空。到 `artifacts`（D8-228〈组卷与 PDF 渲染〉）和 `export_requests`（D8-036）的复合外键，由这两张表所在卡的迁移补建。 |
| 验收标准 | 1. 无权限用户访问返回 403 且审计已提交；`purging` 学生的文件返回 `STUDENT_PURGING`。<br>2. 他人的令牌、过期令牌、已撤销令牌均被拒；错误码分别为 `AUTH_FORBIDDEN`、`FILE_EXPIRED` 等 docs/08 §4.2 所列。<br>3. 响应体与头里找不到存储键。<br>4. 库里查不到令牌明文。 |
| 验证命令 | `uv run pytest tests/integration/core/test_files.py` |
| 建议工具 | Claude |
| 并行组 | L9 |

### 3.4 删除登记与维护屏障

#### D8-028 删除登记数据格式与链校验

| 字段 | 内容 |
| --- | --- |
| 模块 | `ops/registry`（纯逻辑，不访问数据库与文件系统） |
| 估算 | 1.5 人日 |
| 依赖 | D8-001、D8-004 |
| 允许修改 | `backend/app/ops/registry/{format,chain,keys,verdict}.py`、`backend/tests/unit/ops/test_registry_chain.py`、`docs/ai/decisions/0018-*.md`（决策 0018 已由用户确认；本卡把已定的规则落成规格，并补写实现时才能确定的字段表） |
| 依据 | docs/06 §3.8.1“登记与独立镜像”“中断恢复与校验”表；docs/07 §15.6；docs/06 §7“单元测试”（删除登记链与锚点校验） |
| 实现要点 | 1. 条目 `{seq, deleted_at, kv, subject_hash, prev_mac, mac}`；`subject_hash = HMAC-SHA256(REGISTRY_KEYS[kv], student_uuid)`；`mac` 覆盖本条其余字段并逐条成链；**校验与匹配始终用条目自带的 `kv`**。<br>2. `CURRENT` 签名覆盖 `{gen, count, last_mac, kv, parent_gen, source}`；版本按 `(gen, count)` 字典序比较；同版本必须比较完整 `CURRENT` 摘要（含 `last_mac` 与来源），才能识别不同的链。<br>3. docs/06 只写了语义，**没规定签名算法、签名所用密钥、`jsonl` 规范序列化、独立镜像/`mirror-verified.json`/开放结果的字段与文件名**。按决策 0018（已采纳）：HMAC-SHA256、用最新 `kv` 对应密钥签名、规范 JSON 键排序。**已定的是上述规则与文件名；各文件的字段表是实现时才填的规格**，本卡写成纯函数加规格测试，并回填到 0018 附录；D8-029、D8-030、D8-042 都依赖这份格式。<br>4. `verify_registry(...) -> Verdict`，`Verdict` 枚举对应 docs/06 §3.8.1 表的四行：匹配已提交且无 pending；有 pending（`CURRENT` 为旧或新）；`CURRENT` 早于镜像或同版本摘要不同或新版本无匹配 pending；不可读、缺失、签名或链校验失败（并带缺失的 `kv` 列表）。<br>5. `match_subject(student_uuid)`：按登记中出现的每个 `kv` 计算哈希后匹配，供补删使用。 |
| 验收标准 | 单元测试覆盖：条目被篡改、链断裂、尾部截断（`count` 小于 `CURRENT`）、`CURRENT` 小于镜像、缺 `kv`、同版本摘要不同，各得到对应 `Verdict`；密钥轮换（新增 `kv`）后旧条目仍按旧 `kv` 匹配（docs/06 §3.8.5“登记密钥轮换”一行）；`Verdict` 四种取值都有用例。 |
| 验证命令 | `uv run pytest tests/unit/ops/test_registry_chain.py` |
| 建议工具 | Claude |
| 并行组 | L4 |

#### D8-029 登记提交协议与中断恢复

| 字段 | 内容 |
| --- | --- |
| 模块 | `ops/registry` |
| 估算 | 2 人日 |
| 依赖 | D8-028 |
| 允许修改 | `backend/app/ops/registry/{store,commit,recover,faults}.py`、`backend/tests/ops/test_registry_commit.py` |
| 依据 | docs/06 §3.8.1“提交协议”三步与“中断恢复”表；docs/06 §3.8.5 中“清理后 CURRENT 已切换，独立镜像仍为 pending”“合并/清理在提交点前中断”“CURRENT 与镜像都不可用”“新 CURRENT 提交后、镜像确认前登记卷又回退”“备份副本有独有条目，合并后崩溃”“清理与合并分别在提交点前后中断”六行 |
| 实现要点 | 1. 在独占的 `control/registry.lock`（文件锁）内执行。追加：先写并 `fsync` 条目，保留 `gen`、增加 `count`。清理与合并：先写并 `fsync` 新代目录（更大 `gen`、重算链、**原样保留每条 `subject_hash` 与 `kv`**），`CURRENT` 带 `parent_gen` 与 `source`（`cleanup{removed}` 或 `merge{merge_input_sha256, added}`）；合并输入先持久化到 `control/restore-<id>/merge-input/`，旧代与合并输入保留到新代校验、镜像确认和对应流程结束。<br>2. 三步顺序不可颠倒：①把新 `CURRENT` 写为独立镜像（`backups/registry-anchor.json`）的 `pending`，保留旧 `committed`，**持久化后才允许切换**；②原子替换 `CURRENT` 并 `fsync` 目录项，确认链与转换同 `pending` 一致，再把 `pending` 升为 `committed`、清空 `pending`；③同一次持锁刷新 `mirror-verified.json`。三者都同步后才可让删除作业进入 `registered` 或让服务开放。<br>3. 所有签名文件写入统一：临时文件 `fsync` → 原子重命名 → 父目录 `fsync`。<br>4. `recover()` 按 `Verdict` 续跑或拒绝；只允许丢弃“未提交的不完整尾写”和“未被引用的新代”。清理的新集合必须等于旧集合减去 `removed` 条且满足清理条件；合并的新集合必须等于旧集合与经摘要验证的合并输入的并集，新增数等于 `added`。父代或所需合并输入缺失则保持维护。<br>5. 清理条件：只有早于该条删除时间的备份都已超过 `BACKUP_TTL` 且已删除才可清理；备份状态由 D8-035 提供查询函数，本卡把它做成参数。<br>6. 空白安装与缺失的区分：`bootstrap_registry(installation_state)` ——`NotInitialized` 且登记卷、独立镜像都不存在时，初始化 `gen-0`、`count=0` 与独立镜像；`Initialized` 的安装若登记或镜像文件缺失，**保持维护并告警**，绝不重新初始化（docs/06 §3.8.1）；`Unreadable` 一律保持维护。`installation_state` 由调用方传入（真实来源是 D8-013 的 `read_installation_state()`，由 D8-030 接线），本卡不读数据库，测试用三值参数化。<br>7. 每一步都有具名故障注入点（如 `registry.after_mirror_pending`、`registry.after_current_switch`），测试逐点崩溃再 `recover()`。 |
| 验收标准 | 空卷首次部署可初始化并开放；已初始化安装缺失登记或镜像保持维护；逐崩溃点用例：镜像 pending 写入后、`CURRENT` 切换后、镜像确认前、`mirror-verified` 刷新前各崩溃一次，`recover()` 的结果与 docs/06 §3.8.1 表一致；清理与合并分别在提交点前后中断，结果一致；`CURRENT` 与镜像都不可用时保持维护；追加时只丢弃未提交的不完整尾写，不丢已提交前缀。 |
| 验证命令 | `uv run pytest tests/ops/test_registry_commit.py` |
| 建议工具 | Claude |
| 并行组 | L5 |

#### D8-030 开放挑战、`/health`、`/ready` 与维护屏障

| 字段 | 内容 |
| --- | --- |
| 模块 | `core`、`ops/control_loop` |
| 估算 | 2 人日 |
| 依赖 | D8-007、D8-008、D8-013、D8-019、D8-029 |
| 允许修改 | `backend/app/core/maintenance.py`、`backend/app/core/startup_gate.py`、`backend/app/core/health_api.py`、`backend/app/ops/control_loop.py`、`backend/app/main.py`（中间件）、`backend/app/worker.py`（启动自检）、`backend/tests/integration/core/test_maintenance.py`、`backend/tests/ops/test_open_challenge.py` |
| 依据 | docs/06 §3.7“健康检查”；§3.8.1“每次开放的独立校验”；§3.8.4“应用层兜底”“启动自检”；docs/08 §3.3.1、§13.1“维护期行为”；docs/06 §3.8.5 中“登记与 mirror-verified.json 一起回退并带回旧启动结果”“mirror-verified.json 落后于已提交的删除记录”“独立镜像不可读或 worker-ops 无法答复本次启动”“还原过程中有人重启 api/worker”四行 |
| 实现要点 | 1. 中间件在**路由与鉴权之前**判断：`maintenance.flag` 存在、登记自检失败或本次开放校验未通过，返回 `503 MAINTENANCE`（带 `Retry-After` 与 `detail`），此时进程**不连接业务表**，只放行 `/api/v1/health` 与 `/api/v1/ready`。<br>2. 进程启动：在 `control/procs/<进程ID>.lock` 持有操作系统文件锁直到退出（`ops-restore` 靠它判断进程已停）；在 `control/open/` 写入内存里保存的一次性 `nonce`，等 `worker-ops` 答复。<br>3. `worker-ops` 的控制循环（`MAINT_POLL_INTERVAL`）：读独立镜像 → 在登记锁内重读 → 确认 `CURRENT`、镜像与“已补删版本”精确一致 → 签发绑定 `nonce`、`current_sha256`、登记版本的结果（签名带 `kv`）。api 与 worker 在登记锁保护下比对结果签名、内存 `nonce`、本地 `CURRENT`、`mirror-verified.json` 与维护标记，**全部满足才开放**；结果过期或登记版本变化重新挑战。`worker-ops` 自身直接核对独立卷。<br>4. 运行中轮询维护标记与本地凭据，记录上次接受的登记版本，版本回退或凭据失配即进入维护；读到还原标记则停止接收新请求与新作业并退出。含 `restore_id` 的标记由还原流程管理；登记故障触发的标记在修复并重新核验后由 `worker-ops` 解除。<br>5. `/ready`：`200 {state:"ready"}`，或 `503` 且 `detail` 只含 `maintenance_kind / phase / step_code / error_code / since` 的枚举与时间（无 UUID、路径、错误原文）；`/health` 只表示进程存活。<br>6. 启动自检汇总：路由权限（D8-014）、登记校验、孤立行检查（D8-007）。**补删不在本卡实现**：`core/startup_gate.py` 定义可注入的 `SweepGate` 接口（`swept_version()`、`run_sweep()`），签发开放结果时要求 `swept_version` 等于当前登记版本；本卡用桩实现验证“未补删则不签发”，真实补删与“补删完成后才签发”的接线由 D8-039 完成并验收，这样 D8-030 不依赖 D8-039。任一失败保持维护。<br>7. 启动时先调 D8-013 的 `read_installation_state()`（维护期间对业务表的**唯一例外**：只读 `system_state` 单行，不连接业务表），再把结果交给 D8-029 的 `bootstrap_registry`；读取失败（`Unreadable`）保持维护，不开放、不初始化。<br>8. 本卡落地 `/api/v1/health` 后，把它补进 docs/08 §2 与 §3.3.1；维护期 `/ready` 沿用 docs/08 的响应形状，公共页对所有来访者显示公共维护卡，运维详情由部署者在宿主机经 D8-041 的脚本只读查看（决策 0022 第 5 条）。 |
| 验收标准 | 1. 上述 docs/06 §3.8.5 四行各有自动化用例（登记、凭据、旧结果一起回退→拒绝开放；凭据落后→先同步再开放；镜像不可读→保持维护；维护标记存在时重启的进程只能健康检查）。<br>2. 维护期间对任意业务端点返回 503 且数据库连接数不增加。<br>3. `/ready` 响应字段白名单测试，且无需会话即可访问。<br>4. 用**真实**的 `system_state`（D8-013 迁移与 `read_installation_state()`）验证：空卷且未初始化可首次开放；已初始化安装缺失登记保持维护；`system_state` 读取失败保持维护；`SweepGate` 桩报告未补删时不签发开放结果。 |
| 验证命令 | `uv run pytest tests/integration/core/test_maintenance.py tests/ops/test_open_challenge.py` |
| 建议工具 | Claude |
| 并行组 | L12 |

### 3.5 部署骨架与供应链

#### D8-031 生产 compose 骨架、后端镜像与 nginx 配置

| 字段 | 内容 |
| --- | --- |
| 模块 | `deploy` |
| 估算 | 1.5 人日 |
| 依赖 | D8-003、D8-019、D8-027、D8-030 |
| 允许修改 | `deploy/compose.yaml`、`deploy/images/{backend,nginx}/Dockerfile`、`deploy/nginx/*.conf`、`deploy/static/maintenance.html`、`backend/tests/deploy/test_smoke.py` |
| 依据 | docs/06 §5、§3.4“队列表”、§3.5“下载鉴权”、§3.7“nginx 超时”、§3.10、§4 |
| 实现要点 | 1. 服务：nginx、api、`worker-recognition / ai / compute / render / ops`（同一镜像，不同启动参数，各设 `cpus` 与内存上限和并发）、postgres、`ops-restore`（profile `restore`）。重启策略 `unless-stopped`；四个卷 `postgres / files / registry / backups`，挂载关系照 docs/06 §5 表（`worker-ops` 另挂 `backups`；nginx 只读 `files`）。<br>2. 不给任何容器 Docker socket；只有 nginx 暴露端口；容器非 root；日志用 `json-file` 并限制大小与份数。<br>3. nginx：`/` 与 `/admin` 静态（构建产物由 T025 提供，本卡用占位目录）、`/api/` 反代、`/_protected/` 为 `internal`；安全响应头（CSP 只允许本站脚本、HSTS、`X-Content-Type-Options`、`Referrer-Policy`）；上传上限 `UPLOAD_MAX_MB`；`POST /api/v1/admin/ai/models/*/probes` 的 `proxy_read_timeout` ≥ 75 s，其余沿用默认。<br>4. **维护配置**（`/` 返回静态维护页，`/api/` 与 `/_protected/` 返回 503）作为独立文件，供还原脚本（D8-041）切换并 reload。<br>5. 镜像：国内镜像源构建，`uv sync --frozen`，含 `postgresql-client`，不依赖服务器访问 GitHub。PaddleOCR 模型与 Chromium 在构建阶段打包——这两项由 T023、T024 的引入卡追加到 Dockerfile，本卡留出构建阶段位置并注明。 |
| 验收标准 | 1. `docker compose -f deploy/compose.yaml config` 通过。<br>2. 本地起栈后经 nginx 访问 `/api/v1/health` 成功。<br>3. 经 nginx 的 `X-Accel-Redirect` 端到端：未授权得 403，授权后下载内容正确，直接访问 `/_protected/` 得 404。<br>4. 切到维护配置后 `/api/` 返回 503、`/` 返回维护页。 |
| 验证命令 | `docker compose -f deploy/compose.yaml config`<br>`uv run pytest tests/deploy -m integration` |
| 建议工具 | Codex |
| 并行组 | L13 |

#### D8-032 镜像发行物审查与 SBOM

| 字段 | 内容 |
| --- | --- |
| 模块 | 供应链 |
| 估算 | 1 人日 |
| 依赖 | D8-003、D8-031 |
| 允许修改 | `deploy/dependency-review/`、`backend/scripts/sbom_check.py`、CI 配置、`docs/06-技术选型与架构设计.md` §6.2（更新“捆绑/注意”列）、新决策文件（编号由规划者在开工时分配） |
| 依据 | docs/06 §6.1 第 1、4、6 条、§6.2、§7“供应链”；决策 0017 |
| 实现要点 | 0. 本卡**复核**而不是首次审查：D8-003 已在锁定前做过初始审查并写入决策，本卡用镜像 SBOM 核对实际安装项与该记录一致，并补审系统包、基础镜像与（引入后的）二进制。<br>1. 对**生产镜像里实际安装的每个** wheel、系统包、浏览器二进制与模型文件，记录来源 URL、版本、SHA-256、主许可证与捆绑组件许可证（读取 wheel 内许可证文件与上游捆绑清单），不是只看项目主许可证。前端 npm 包由 T025 的 CI 卡按同一格式补入。<br>2. SBOM 工具选型在本卡比较并写入决策（候选如 syft、cyclonedx 系；需先确认其自身许可证）；CI 把镜像 SBOM 与审查记录比对，出现未登记组件即失败。这条比对会**强制** T023、T024 在引入 paddleocr、opencv、pillow、playwright 时同步补审，本卡不提前审它们。<br>3. 只使用用户确认合规的产物。发现不合规的先写替换方案并停下报告，不自行换。`pillow-heif` 出现在镜像里即失败。<br>4. 结果写成新决策并更新 docs/06 §6.2。决策里逐项写明 psycopg、HEIC、Chromium、OpenCV 四项在**实际发行物**上的确认状态（已由 0017 接受，但仍要记录实际捆绑内容）。 |
| 验收标准 | 1. SBOM 与审查记录一致时 CI 通过；向镜像里人为加入一个未登记包，CI 失败。<br>2. 审查记录覆盖镜像内全部 Python 包与系统包。<br>3. 决策文件写明工具选型、方法、四项确认状态。 |
| 验证命令 | `docker build -f deploy/images/backend/Dockerfile -t sh-backend:review .`<br>`uv run python scripts/sbom_check.py --image sh-backend:review` |
| 建议工具 | Claude |
| 并行组 | L14 |

### 3.6 运维：授权、备份、导出与整档删除

#### D8-033 ops 控制表、AdminGrant 与作用域类型

| 字段 | 内容 |
| --- | --- |
| 模块 | `ops` |
| 估算 | 1.5 人日 |
| 依赖 | D8-009、D8-012、D8-015、D8-016、D8-028 |
| 允许修改 | `backend/app/ops/{models,grants,scopes,control_views}.py`、新增 Alembic 迁移（`admin_grants`、`purge_requests`）、`backend/.importlinter`（追加作用域构造规则）、`backend/tests/integration/ops/test_grants.py`、`backend/tests/authz/test_ops_scopes.py`、`backend/tests/authz/test_scenarios.py`、`backend/tests/authz/skips.toml`（只关闭、删除本卡负责的 skip 与登记项） |
| 依据 | docs/06 §3.2“管理员整档操作与系统补删的授权”；docs/07 §15.1、§15.2、§16.2；docs/08 §13.1“管理员读取学生侧表的边界”、§17.1 |
| 实现要点 | 1. `AdminGrant`：在重输密码通过的管理员请求里，**同一事务**写 `admin_grants`（`bound_job_id`、`subject_hash` 加 `subject_key_ver`、`expires_at = issued_at + GRANT_TTL`）并创建绑定作业。一个授权只对应一个操作、一个学生、一个作业。首次开始时校验有效期并写 `consumed_by_job`、`consumed_at` 与作业 `started_at`；同一已开始作业的后续尝试沿用该授权。从未消费的授权允许同一作业重签（`WHERE consumed_at IS NULL`，覆盖 `admin_id/issued_at/expires_at`，与 `purge_requests.admin_id` 同事务，docs/07 §15.2、AO-18）。<br>2. 三种作用域：`AdminStudentScope(action=export)`、`AdminStudentScope(action=purge)`、`SystemPurgeScope`。**构造函数只在 `ops` 内**，用 import-linter 契约禁止其他模块引用。每次构造都校验操作、学生、授权绑定与 `consumed_by_job` 并写审计（含管理员 ID 与授权 ID）；失败即中止并写安全审计。`SystemPurgeScope` 只能由 `ops.registry_sweeper` 在**已校验通过的登记命中**后构造，审计操作者记 `system:registry` 与命中的条目序号。<br>3. 能力按动作限定：导出作用域只开放只读接口，清除作用域只开放清除接口且不可读取，三者都不能用于普通业务读取（测试：用导出作用域调用普通仓储读取被拒）。与 D8-015 的接口类别标记对接。<br>4. `purge_requests`：状态与步骤枚举用 `CHECK`；`student_uuid`、`admin_grants.student_id` 是**无外键**的临时目标字段，只在 `done` 事务里显式置空，模块的级联清除不得提前动它们；两列加入 D8-007 的白名单例外。<br>5. 控制记录视图（只读列白名单）供管理端使用，不含学生内容与文件路径，静态测试禁止 `SELECT *`。 |
| 验收标准 | 把 D8-016 `skips.toml` 里登记给本卡的 skip 换成通过：docs/06 §3.2 表中“管理作业缺少授权、授权被其他作业使用、授权的操作或学生与作业不一致、授权在作业开始前过期”“登记驱动补删尝试执行导出或读取，或补删未命中登记的学生”“导出授权完成合法导出；导出授权尝试清除；清除授权尝试读取”三行全部通过；无法在 `ops` 之外构造三类作用域（`lint-imports` 负例）。 |
| 验证命令 | `uv run pytest tests/integration/ops/test_grants.py tests/authz/test_ops_scopes.py`<br>`uv run lint-imports` |
| 建议工具 | Claude |
| 并行组 | L11 |

#### D8-034 各模块 `export_student` / `purge_student` 约定与覆盖检查

| 字段 | 内容 |
| --- | --- |
| 模块 | `ops` |
| 估算 | 0.5 人日 |
| 依赖 | D8-015、D8-033 |
| 允许修改 | `backend/app/ops/module_contracts.py`、`backend/app/ops/module_registry.py`、`backend/tests/unit/ops/test_module_coverage.py` |
| 依据 | docs/06 §2.2 `ops` 行、§3.8.2 第 4 步；docs/07 §15.6、§16.1；docs/08 §17.4 |
| 实现要点 | 1. 约定：每个持有学生数据的模块在自己的 `service` 提供 `export_student(scope) -> ExportPart`（只读、流式写出，带模块名与清单条目）和 `purge_student(scope) -> PurgeReport`（幂等、可重复）。`ops` 通过组合根注册表调用，不 import 业务模块的实现（符合 docs/06 §2.2 `ops` 行）。<br>2. `purge_student` 与级联的关系要说清：数据库层靠到 `students` 的 `ON DELETE CASCADE` 清行（docs/07 §15.6，单事务内一次 `DELETE FROM students`），所以模块的 `purge_student` 在 D8-038 的清库事务内、**先于**学生根行删除被调用，只负责**级联覆盖不到的东西**：互引表的删除顺序、需要先于档案行清掉的子记录、向量、事件与消费状态、模块自己的文件前缀引用等。每个模块在 `PurgeReport` 里声明自己覆盖了哪些表。<br>3. 覆盖检查：D8-007 的 61 张学生表清单，每张必须被某模块的导出或清除声明覆盖；有学生表却没有注册 exporter/purger 的模块，启动自检失败。<br>4. 导出内容约定见 docs/08 §17.4：JSON、Excel、错题字段、作答、掌握度历史、原始与裁剪图；打包由 D8-036 完成。 |
| 验收标准 | 1. 用两个测试模块验证注册与调用；缺注册的模块使覆盖检查失败。<br>2. 声明覆盖的表集合与 D8-007 清单对不上时测试失败并指出缺哪张表。<br>3. `lint-imports` 通过：`ops` 没有 import 业务模块实现。 |
| 验证命令 | `uv run pytest tests/unit/ops/test_module_coverage.py`<br>`uv run lint-imports` |
| 建议工具 | Claude |
| 并行组 | L12 |

#### D8-035 备份作业

| 字段 | 内容 |
| --- | --- |
| 模块 | `ops/backup` |
| 估算 | 1.5 人日 |
| 依赖 | D8-004、D8-010、D8-024、D8-025、D8-026、D8-029、D8-030 |
| 允许修改 | `backend/app/ops/backup/{service,tasks,api,crypto,manifest}.py`、新增 Alembic 迁移（`backup_records`）、`deploy/scripts/migrate`（迁移前自动备份）、`backend/tests/ops/test_backup.py`、`backend/tests/integration/ops/test_backup_api.py` |
| 依据 | docs/06 §3.8.3、§3.3（审计锚点）、§9 `BACKUP_TTL`；docs/07 §15.5；docs/08 §17.2（AO-01～AO-04） |
| 实现要点 | 1. 流程（`worker-ops`）：校验登记与独立镜像（失败则**不备份**并告警）→ `pg_dump -Fc` + 文件卷 tar + 当前登记代目录与 `CURRENT` 副本 + `manifest.json`（`backup_format`、`registry_copy: present`、副本 SHA-256、清单摘要）+ 审计锚点（D8-010）→ 用 `k_backup[key_ver]` 加密写入 `backups` 卷 → 删除超过 `BACKUP_TTL` 的备份 → 按清理条件合并登记（D8-029）。只有备份包、清单和外部锚点都持久化才置 `succeeded`。<br>2. 加密是**流式分块 AES-GCM**，大文件不整体进内存；篡改一字节解密必须失败。<br>3. 三种来源：`scheduled`（03:00）、`manual`（AO-03，`Idempotency-Key` 必填，用 `admin_request_replays`）、`pre_migration`（`deploy/scripts/migrate` 在 `alembic upgrade` 之前触发并等待成功，备份失败则中止迁移）。<br>4. `pg_dump` 经子进程调用镜像内的 `postgresql-client`，连接口令通过环境变量或口令文件传入，不出现在命令行参数和日志里。<br>5. `backup_records` 可由 `backups` 卷里的有效备份与清单重建（提供 `rebuild_records()`，供还原后 D8-044 使用）；旧库里的记录本身不证明包与登记仍然有效。<br>6. 列表端点的列白名单不含存储路径；`restorable` 的判定是“清单摘要可验证且所需 `kv` 密钥都在 `.env` 里”。<br>7. 备份进行中出现维护标记，作业放弃并告警。 |
| 验收标准 | 1. 备份产物能解密并通过 `pg_restore --list`；篡改一字节后校验失败。<br>2. 登记校验失败时不产生备份并有告警。<br>3. `pre_migration` 备份失败时迁移不执行。<br>4. AO-01～AO-04 契约测试通过；AO-03 同键重复提交 24 小时内只产生一个备份。<br>5. 响应中无存储路径。 |
| 验证命令 | `uv run pytest tests/ops/test_backup.py tests/integration/ops/test_backup_api.py` |
| 建议工具 | Claude |
| 并行组 | L13 |

#### D8-036 整档导出

| 字段 | 内容 |
| --- | --- |
| 模块 | `ops/export` |
| 估算 | 1.5 人日 |
| 依赖 | D8-012、D8-016、D8-021、D8-023、D8-024、D8-025、D8-027、D8-033、D8-034 |
| 允许修改 | `backend/app/ops/export/{service,tasks,api,package}.py`、新增 Alembic 迁移（`export_requests`，并补建 `download_tokens` 到 `export_requests` 的复合外键）、`backend/tests/integration/ops/test_export.py`、`backend/tests/authz/test_scenarios.py`、`backend/tests/authz/skips.toml`（只关闭、删除本卡负责的 skip 与登记项） |
| 依据 | docs/06 §3.2（`AdminStudentScope` 导出）、§3.4 第 8 条、§3.5；docs/07 §15.4；docs/08 §17.4（AO-09～AO-13） |
| 实现要点 | 1. AO-09：`current_password` 必填；同一事务写 `AdminGrant`、`export_requests(queued)` 与学生表回执（`api_request_replays`，随整档删除清除）；`Idempotency-Key` 必填。该生已有 `queued/running/publishing` 的导出时，在锁住该生 `students` 行后判断：**同一发起人**返回它并 `reused=true`，**其他发起人** `409 EXPORT_IN_PROGRESS`（`detail.export_id`、`detail.created_by_username`），不复用、不签发新授权；并发提交只有一个成功。`purging` 学生拒绝。<br>2. 作业在 `render` 队列（`worker-render`）：用 `AdminStudentScope(export)` 调各模块 `export_student`，打包 zip（JSON 加 `openpyxl` 的 Excel 加原始与裁剪图），经 D8-021 两阶段发布到 `students/<uuid>/exports/<作业ID>-<attempt>.zip`。打包流式，不整体入内存。<br>3. 导出包**不得包含**回执、令牌、API Key、`password_hash`。<br>4. AO-12 签发下载链接：**只有发起人能签发**——当前管理员不是 `created_by` 返回 403 `EXPORT_OWNER_MISMATCH` 并写审计 `export_link_denied`；就绪且未到期才可签发，签发时先调 D8-027 的 `revoke_for_export` 使该导出已有有效链接全部作废。明文令牌只在签发响应出现一次（`Cache-Control: no-store`），库存哈希；链接有效期取 `min(DOWNLOAD_TOKEN_TTL, expires_at - now)`；有效令牌在期内可重复使用并支持 Range 断点续传。<br>5. 到期标 `expired` 并清文件；整档删除开始即撤销链接、清除记录与目录（D8-037、D8-038）；AO-13 取消用条件更新，只允许 `queued`、`running`，重复取消返回当前状态。 |
| 验收标准 | 1. 伪造授权、换学生、授权被其他作业使用均被拒（D8-016 登记给本卡的 skip 转为通过）。<br>2. 另一名管理员对同一学生创建导出得 `EXPORT_IN_PROGRESS`；同一发起人再次创建得 `reused=true`。<br>3. **另一名管理员签发链接被拒**（`EXPORT_OWNER_MISMATCH`，审计 `export_link_denied` 已提交）。<br>4. **重新签发后旧令牌立即失效**；有效令牌可连续多次下载，含 Range 请求。<br>5. 导出包清单与实际内容一致；包内搜索不到令牌、密码哈希、API Key。到期后下载返回 `EXPORT_EXPIRED`。<br>6. 用 D8-023 的故障注入在 `publishing` 阶段崩溃，恢复后包只发布一次。 |
| 验证命令 | `uv run pytest tests/integration/ops/test_export.py` |
| 建议工具 | Claude |
| 并行组 | L13 |

#### D8-037 整档删除 I：记录意图、登记先行、阻断与排空

| 字段 | 内容 |
| --- | --- |
| 模块 | `ops/purge` |
| 估算 | 1.5 人日 |
| 依赖 | D8-011、D8-012、D8-016、D8-019、D8-027、D8-029、D8-033 |
| 允许修改 | `backend/app/ops/purge/{service,tasks,api,drain}.py`、`backend/tests/ops/test_purge_prepare.py`、`backend/tests/authz/test_scenarios.py`、`backend/tests/authz/skips.toml`（只关闭、删除本卡负责的 skip 与登记项） |
| 依据 | docs/06 §3.8.2 步骤 1～3；docs/07 §15.1、§15.6；docs/08 §17.5（AO-14～AO-17） |
| 实现要点 | 1. AO-14 预览；AO-15：`current_password` 加昵称确认（不符 `PURGE_CONFIRMATION_MISMATCH`）。同一事务创建 `purge_requests(pending)`、服务端删除作业和 `AdminGrant`；同一目标已有进行中请求时返回已有记录（`reused: true`），不新建。<br>2. 登记先行：按 `student_uuid` 与登记中各 `kv` 匹配 `subject_hash`，无匹配则经 D8-029 追加。**必须等独立镜像确认和本地凭据刷新完成后才置 `registered`**，此后才可执行删除。<br>3. 阻断并排空：同一事务置 `students.status=purging`、`purge_requests.state=purging`，注销该生账号会话，撤销下载凭证（D8-027 的 `revoke_for_student`），取消其排队的业务作业；运行中的业务作业每次推进前重读学生状态遇 `purging` 中止（D8-019）。排空等待上限 `PURGE_DRAIN_TIMEOUT`，**只等该生的业务作业，不等删除控制作业自己**；超时则保持 `purging`、告警并重试。<br>4. 作业在 `ops` 队列，由 `worker-ops` 唯一执行；重试沿用同一持久作业 ID 与授权，只更新尝试号；`JOB_RETRY` 对删除是无限次、间隔 5 分钟并告警。<br>5. `purging` 提交后该生任何资源对普通访问返回 `STUDENT_PURGING`，控制记录保存终态。 |
| 验收标准 | 1. docs/06 §3.8.5“删除在登记后、`purging` 前崩溃”与“删除作业运行时等待业务作业退出”两行的前半（到 `purging` 为止）通过；原作业重试后继续。<br>2. D8-016 `skips.toml` 里登记给本卡的“有权主体访问已提交 `purging` 学生的任何资源 → `STUDENT_PURGING`（无权主体仍得 403）”转为通过；`pending/registered` 阶段不阻断。<br>3. 密码错误或昵称不符时无任何副作用（无登记条目、无状态变化）。<br>4. 重复提交 AO-15 返回 `reused: true`。 |
| 验证命令 | `uv run pytest tests/ops/test_purge_prepare.py` |
| 建议工具 | Claude |
| 并行组 | L12 |

#### D8-038 整档删除 II：清除数据与文件、原子结束、续跑

| 字段 | 内容 |
| --- | --- |
| 模块 | `ops/purge` |
| 估算 | 1.5 人日 |
| 依赖 | D8-015、D8-026、D8-034、D8-037 |
| 允许修改 | `backend/app/ops/purge/{clear,finalize,retry}.py`、`backend/tests/ops/test_purge_clear.py` |
| 依据 | docs/06 §3.8.2 步骤 4～5、“失败与续跑”；docs/07 §15.1、§15.6；docs/08 §17.5（AO-16～AO-18） |
| 实现要点 | 1. 步骤 4（**清库事务**）：同一个事务内，先用清除作用域依次调各模块 `purge_student`，再删除 `students` 根行，由 FK S 级联清除其余学生数据（互引表用同一次根行删除完成；学生账号在子记录清除后再由档案模块清理）；事务提交后 `students` 行已不存在。**此事务不碰** `admin_grants.student_id` 与 `purge_requests.student_uuid`（它们无外键，也不会被级联）。随后 `storage.delete_prefix("students/<uuid>/")`（覆盖 `prints / exports / tmp`）。两类清除都幂等可重复，确认后置 `data_cleared`。<br>2. 清库提交后到终态之前，**阻断与续跑靠控制记录**而不是学生行：D8-015 的 `PurgeBlockRegistry` 对 `purge_requests.state` 为 `purging`、`data_cleared`（已提交阻断之后、`done` 之前）的记录命中；命中后按 D8-015 的“先授权后返回”处理——根行已删，普通请求得统一 403，作业与内部入口得 `STUDENT_PURGING`。原授权与 `student_uuid` 用来继续清文件。<br>3. 步骤 5 终态事务：再次确认 `data_cleared`，**幂等**确认学生根行已不存在（没有则不报错），写 `state=done`，置空该生全部 `admin_grants.student_id` 与本请求 `student_uuid`，写不含学生内容的审计。作业终态与置空同时可见。管理端仅在 `done` 时提示备份中的数据将在保留期满后才彻底清除。<br>4. 续跑：按 `state/step` 从控制记录续；授权已超 `GRANT_TTL` 但已消费的作业仍可继续（P1-1）；`done` 之后重试直接返回终态并跳过作用域构造。<br>5. AO-18 重试：`current_password` 必填，条件更新 `state='failed'`；已消费的授权不改 `admin_id`；从未消费的授权允许同作业重签。 |
| 验收标准 | 1. 在清库事务提交后、文件清除前注入崩溃：断言 **学生业务数据与 `students` 行已清除**，而 `purge_requests.student_uuid`、授权仍在；此时普通主体访问得统一 403（不泄漏状态），作业侧作用域构造得 `STUDENT_PURGING`（由控制记录阻断）；原作业重试到达 `done`。<br>2. 文件已清但 `done` 事务未提交的崩溃：重试可幂等完成；提交后状态与置空同时可见。<br>3. `GRANT_TTL` 过期后续跑仍成功。<br>4. `done` 后学生表、文件前缀、下载凭证、回执全部为空，控制记录终态保留且 `student_uuid` 为空。<br>5. 完整演练见 D8-045。 |
| 验证命令 | `uv run pytest tests/ops/test_purge_clear.py` |
| 建议工具 | Claude |
| 并行组 | L13 |

#### D8-039 登记驱动补删与孤立行检查

| 字段 | 内容 |
| --- | --- |
| 模块 | `ops` |
| 估算 | 1 人日 |
| 依赖 | D8-007、D8-029、D8-030、D8-038 |
| 允许修改 | `backend/app/ops/registry_sweeper.py`、`backend/app/main.py`、`backend/app/worker.py`（**仅**在组合根里把真实 `SweepGate` 实现注入 D8-030 的启动门，不改其他启动逻辑）、`backend/tests/ops/test_registry_sweeper.py`、`backend/tests/ops/test_sweep_gate_wiring.py` |
| 依据 | docs/06 §3.8.2“登记驱动补删”、§3.8.1；docs/07 §16.4 ④；docs/06 §3.8.5“档案已删但 `files` 残留其目录” |
| 实现要点 | 1. 启动开放前（`worker-ops`）与还原时（`ops-restore`）：对 `students` 中每个学生和 `files` 的 `students/*/` 目录名，按登记中出现的各 `kv` 计算哈希；命中则建立或续接删除控制记录（`origin=registry`），从“阻断并排空”步骤起清除，**包括档案已不存在的孤立目录**。同一哈希的旧 `done` 记录不阻断新一次补删（旧备份可能带回数据）。<br>2. 只用 `SystemPurgeScope`（D8-033），审计操作者 `system:registry`；对导出、读取一律拒绝。<br>3. 开放前调用 `find_orphan_student_rows`（D8-007），必须为零，否则保持维护并告警。<br>4. 补删完成**之后**才可签发开放结果：实现 D8-030 定义的 `SweepGate`（`swept_version()`、`run_sweep()`）并在组合根注入，`worker-ops` 先补删再签发；注入点缺失或补删异常时保持维护。 |
| 验收标准 | 1. 档案已删但目录残留，启动时被补删。<br>2. 用旧备份带回已删学生的行与文件，补删后两者都不见。<br>3. 补删过程尝试导出被拒并写安全审计。<br>4. 存在孤立行时保持维护。<br>5. 接线：用真实 `SweepGate` 时，补删未完成不签发开放结果、完成后才签发；未注入 `SweepGate` 时应用保持维护（`test_sweep_gate_wiring.py`）。 |
| 验证命令 | `uv run pytest tests/ops/test_registry_sweeper.py tests/ops/test_sweep_gate_wiring.py` |
| 建议工具 | Claude |
| 并行组 | L14 |

### 3.7 还原

#### D8-040 还原请求与进度投影

| 字段 | 内容 |
| --- | --- |
| 模块 | `ops/restore` |
| 估算 | 1.5 人日 |
| 依赖 | D8-009、D8-012、D8-019、D8-033、D8-035 |
| 允许修改 | `backend/app/ops/restore/{models,service,api,tombstone}.py`、新增 Alembic 迁移（`restore_requests`）、`backend/tests/integration/ops/test_restore_requests.py` |
| 依据 | docs/07 §15.3；docs/08 §17.3（AO-05～AO-08）、§17.6；docs/06 §3.8.4 |
| 实现要点 | 1. AO-05：`current_password` 必填；校验顺序为权限 → 重输密码 → `acknowledge_overwrite=true` → 备份存在且可还原（`BACKUP_NOT_RESTORABLE`）→ 无其他未结束请求。固定所选备份的 `backup_record_id` 与 `backup_manifest_sha256`，审计与记录同事务。**同一备份已有 `approved/running` 请求则返回它并 `reused=true`；已有指向其他备份的未结束请求才返回 409 `RESTORE_REQUEST_OPEN`**。响应的 `host_command` 固定为 `deploy/scripts/restore <restore_id>`。<br>2. AO-08 取消：条件更新 `state='approved'` → `failed` 且 `error_code='cancelled_by_admin'`，接口派生展示 `cancelled`；与宿主机接管的条件更新互斥，输的一方得 `409 RESTORE_NOT_CANCELLABLE`；已取消的请求不可复用。<br>3. **墓碑写入**（`tombstone.py`，D8-041、D8-044 共用）：墓碑是 `control/restore-host-<id>.json` 的终态记录（`cancelled/done/failed`），写入一律在宿主机锁 `control/restore-host.lock` 内、临时文件 `fsync` 后原子重命名，已存在终态墓碑则幂等不覆盖。**AO-08 取消成功后，由 `worker-ops` 的一个 `ops` 队列作业追加 `cancelled` 墓碑**（取锁失败则重试；墓碑缺失不影响取消的有效性，业务库条件更新仍是第一道关，但墓碑存在就一定拒绝执行）。`done` 墓碑由 D8-044 在开放提交点写，`failed` 墓碑见 D8-041。<br>4. 进度投影：`phase / step_code / error_code / checked_registry_*` 由还原流程写入；业务库被还原覆盖后，由控制文件重建当前请求的投影。<br>5. 还原后的旧批准失效：提供 `supersede_others(current_id)`，把除当前请求外的 `approved/running` 全部置 `failed(superseded_by_restore)`，由 D8-043 调用。<br>6. 列表与详情响应只含状态、阶段码、时间，不含路径与 UUID。 |
| 验收标准 | 1. 取消与接管竞争只有一方成功。<br>2. 同一备份重复创建返回原请求且 `reused=true`；其他备份在有未结束请求时返回 `RESTORE_REQUEST_OPEN`；备份不可还原返回 `BACKUP_NOT_RESTORABLE`。<br>3. 取消成功后 `worker-ops` 写入 `cancelled` 墓碑；**把业务库回退到请求仍为 `approved` 的快照后**，宿主机脚本仍因墓碑拒绝接管（与 D8-041 联合用例）。<br>4. 已结束（`cancelled/done/failed`）的请求不可重新接管（`done` 且记录为 `closing` 的收尾重入除外，规则见 D8-041、D8-044）。<br>5. 密码错误无副作用；响应字段白名单测试通过。 |
| 验证命令 | `uv run pytest tests/integration/ops/test_restore_requests.py` |
| 建议工具 | Codex |
| 并行组 | L14 |

#### D8-041 宿主机 `restore` 脚本：接管与物理屏障

| 字段 | 内容 |
| --- | --- |
| 模块 | `deploy/scripts` |
| 估算 | 1.5 人日 |
| 依赖 | D8-030、D8-031、D8-040 |
| 允许修改 | `deploy/scripts/restore`、`deploy/scripts/lib/`（接管与控制文件函数）、`deploy/nginx/maintenance.conf`（如 D8-031 已建则复用）、`backend/tests/ops/test_restore_host.py` |
| 依据 | docs/06 §3.8.4“物理屏障”步骤 1～4（含接管三步与重入规则）；docs/06 §3.8.5“还原期间持续有 API 请求、worker 有在途作业”；docs/07 §15.3 |
| 实现要点 | 1. **文档没规定脚本语言和访问数据库的方式**（决策 0018 第 4 条）。本卡建议：bash，运行在宿主机、不需要容器 Docker 权限；数据库校验与条件更新经 `docker compose exec -T postgres psql`（`restore` 角色）完成。该选择已记入决策 0018（已采纳）。<br>2. 接管三步幂等、顺序固定：①取 `flock control/restore-host.lock`（早于首次写记录，取不到就退出）；校验 `<请求ID>` 对应已批准请求、其 `backup_manifest_sha256` 与备份卷上实际清单摘要一致、无墓碑；原子写 `control/restore-host-<请求ID>.json`（阶段 `taking_over`）。②`UPDATE restore_requests SET state='running' WHERE id=… AND state='approved'`，与管理端取消互斥，输的一方退出（只有“本次自己创建了记录”的进程才把记录写成 `abandoned`，不覆盖已是 `running` 及之后阶段的记录）。③写审计与 `control/maintenance.flag`（含 `restore_id`）。<br>3. 重入按“记录阶段 + 库内状态”判定，不是只看库内 `approved`：`taking_over`+`approved` 重新校验后从②继续；`taking_over/running`+`running` 补写维护标记后续跑；`db_restored` 依据本机记录与维护标记继续并重建投影；`cancelled/failed` 墓碑一律拒绝；`done` 墓碑只有一种例外——本机记录阶段为 `closing`（D8-044 的开放收尾）且维护标记仍含同一 `restore_id` 时，进入**收尾重入**：持宿主机锁后只调用 D8-044 的收尾步骤（补写缺失的完成审计与 `restore_requests=done`、清除维护标记、释放还原锁、把记录置 `completed`），**不接管、不重跑库与文件还原或任何破坏性阶段**；记录为 `completed`、维护标记已清除，或 `closing` 记录与标记的 `restore_id` 不符时，同一 ID 一律拒绝；记录缺失而库内 `running` 则拒绝并输出原因。墓碑读写使用 D8-040 的 `tombstone.py`；`failed` 墓碑文档没有规定写入时机，本卡提供 `restore --abandon <请求ID>` 子命令（部署者明确放弃已无法续跑的请求时，持锁写入），口径见 §10.5 待确认 A2。`running` 而长时间没有维护标记，管理端告警 `restore_takeover_incomplete`。<br>4. nginx 切到维护配置并 reload，**等旧工作进程全部退出**（含在途文件传输），上限 `NGINX_DRAIN_TIMEOUT`；`docker compose stop` 停止 api 与全部 `worker-*`（宽限 `STOP_TIMEOUT`）并确认均为 `exited`。任一步失败或超时：保持维护标记、不进入还原，输出原因。<br>5. 通过后执行 `docker compose run --rm ops-restore <请求ID>`（D8-042）。 |
| 验收标准 | 1. 接管三步、每个重入点（`taking_over`、`running`、`db_restored`、墓碑、记录缺失）各有用例（用假 `docker`/`psql` 与临时控制目录）。<br>2. 两个脚本实例并发只有一个继续。<br>3. 备份清单摘要不符则拒绝。<br>4. 取消先赢时脚本退出，且不覆盖状态；有 `cancelled/done/failed` 墓碑时，即使库内状态被还原回 `approved` 也拒绝。<br>5. 旧 nginx 进程未退出时超时中止并保持维护。<br>6. 收尾重入（与 D8-044 联合）：记录为 `closing`、`done` 墓碑已写、标记仍在时再次运行同一 ID 的脚本，只执行收尾步骤（断言库还原与文件还原函数零调用）并清除标记；收尾完成后同一 ID 再运行被拒。 |
| 验证命令 | `uv run pytest tests/ops/test_restore_host.py`（需 Linux 或 WSL2） |
| 建议工具 | Claude |
| 并行组 | L15 |

#### D8-042 `ops-restore`：独占确认、库与文件还原

| 字段 | 内容 |
| --- | --- |
| 模块 | `ops/restore` |
| 估算 | 1.5 人日 |
| 依赖 | D8-010、D8-029、D8-035、D8-041 |
| 允许修改 | `backend/app/ops/restore/{runner,confirm,db_files}.py`、`backend/app/ops_restore.py`（入口）、`backend/tests/ops/test_restore_confirm.py` |
| 依据 | docs/06 §3.8.4“`ops-restore` 的确认”与“还原步骤”第 4 步；docs/06 §3.8.5“某进程停顿（心跳停止）但未退出”“还原过程中有人重启 api/worker” |
| 实现要点 | 1. 取得 `control/restore.lock`；对 `control/procs/` 中登记的每个进程锁**非阻塞加锁，全部成功才证明这些进程已退出**；停顿但存活的进程会使加锁失败，视为未停稳。同时检查 `pg_stat_activity` 中除自身外没有其他应用连接。`RESTORE_DRAIN_TIMEOUT` 内重试，超时则中止还原并保持维护。**不得用“心跳超时即视为已停”**。<br>2. 把确认记录写入 `control/restore-<restore_id>.json`（成员列表、确认时刻、`phase`）；此后新启动的进程因维护标记只能进只读模式。<br>3. 重建业务库**之前**先按 D8-029 校验独立镜像与现有登记，失败则停在维护阶段。<br>4. 还原步骤 4：在旧链追加 `restore_start`、提交旧链**最终锚点**并导出备份时间点之后的审计记录（D8-010 的 carry 文件）→ 删除并重建业务库 → 解密 → `pg_restore` → 清空并还原文件卷。<br>5. 缺少对应的 `k_backup[key_ver]` 或清单摘要与请求固定的不一致，中止并保持维护。 |
| 验收标准 | 1. 某进程持锁但停顿：`ops-restore` 加锁失败、判定未停稳并在超时后中止、保持维护。<br>2. 有其他应用连接时拒绝进入还原。<br>3. 还原期间有人启动 api/worker：进程读到维护标记只进只读模式，不取作业、不连业务表。<br>4. 解密失败、密钥缺失、摘要不符均保持维护。 |
| 验证命令 | `uv run pytest tests/ops/test_restore_confirm.py`（需 Linux 或 WSL2） |
| 建议工具 | Claude |
| 并行组 | L16 |

#### D8-043 `ops-restore`：登记取并集、补删与作业清理

| 字段 | 内容 |
| --- | --- |
| 模块 | `ops/restore` |
| 估算 | 1.5 人日 |
| 依赖 | D8-029、D8-039、D8-040、D8-042 |
| 允许修改 | `backend/app/ops/restore/{registry_merge,post_restore}.py`、`backend/tests/ops/test_restore_registry.py` |
| 依据 | docs/06 §3.8.4 还原步骤 5～6；§3.8.1；docs/07 §15.6；docs/06 §3.8.5 对应各行 |
| 实现要点 | 1. 先校验现有登记，**必须通过，否则中止并保持维护**。读备份 `manifest.json`：`registry_copy: present` → 校验副本（链、`CURRENT` 验签、各条 `kv` 对应密钥均在 `REGISTRY_KEYS` 中），失败（含旧密钥缺失）一律中止；`registry_copy: none` 且 `backup_format` **明确等于**受信的历史格式标识 → 只用现有登记；其他情形（缺 manifest、`backup_format` 缺失或未知、清单损坏）一律中止并保持维护。<br>2. 两份有效登记按 `subject_hash` 去重合并为新代（`gen=max+1`），经 D8-029 的提交点切换并更新镜像；合并输入先持久化。<br>3. 补删：调 D8-039（`ops-restore` 独占，`worker-ops` 只等待 `verified` 阶段）。然后在还原出的作业表中把 `running` 作业置失败、清空租约和业务键拥有者（保留 `fence` 计数，由滞留回收按状态机重新处理）、处理过期密文与下载凭证，并调 D8-040 的 `supersede_others`。<br>4. **历史格式判据**：`KNOWN_LEGACY_BACKUP_FORMATS` 常量按“清单里 `backup_format` 字段的取值**正向命中**”判定，不以“缺字段”推断。本项目 V1 尚未发布，目前没有已知的历史格式，所以常量初始为空；测试里用一个仅测试可见的伪历史格式及受信样本验证放行路径，缺字段或未知取值的清单必须保持维护。真实历史格式一旦出现，由规划者补常量与样本（口径见 §10.5 待确认 A5）。 |
| 验收标准 | docs/06 §3.8.5 中以下各行有通过的自动化用例：还原登记机制上线前的受信历史格式、无副本的备份（不复活）；清单缺 `backup_format`、格式未知或损坏（保持维护）；备份副本损坏，或其引用的旧 `kv` 缺失（中止、保持维护）；备份副本有独有条目，合并后补删对应学生；导出整档后删除该学生，再从含导出包的备份还原（导出包被补删，旧下载凭证不可用）。 |
| 验证命令 | `uv run pytest tests/ops/test_restore_registry.py`（需 Linux 或 WSL2） |
| 建议工具 | Claude |
| 并行组 | L17 |

#### D8-044 `ops-restore`：审计链重建与分阶段开放

| 字段 | 内容 |
| --- | --- |
| 模块 | `ops/restore` |
| 估算 | 2 人日 |
| 依赖 | D8-010、D8-019、D8-035、D8-043 |
| 允许修改 | `backend/app/ops/restore/{audit_rebuild,open_phases}.py`、`backend/tests/ops/test_restore_open.py` |
| 依据 | docs/06 §3.3“还原后的链重建”；§3.8.4 还原步骤 6 末与步骤 7；docs/07 §10.6、§10.7、§15.3 |
| 实现要点 | 1. 审计重建：还原完成后开启新的 `chain_epoch`，先写 `restore_boundary`（引用旧链**最终锚点**，不是备份当时的锚点）→ 按原顺序重新追加携带记录（标 `restored_from_epoch/seq`）→ 追加还原审计。`audit_anchors` 由外部锚点重建投影，`backup_records` 由 D8-035 的 `rebuild_records()` 重建。<br>2. 分阶段开放，阶段写入 `restore-<id>.json` 的 `phase`：①`verified`：核对登记、独立镜像、密钥与孤立行检查，同步 `mirror-verified.json`，并把“已补删且精确校验”的 `current_sha256` 随该阶段持久化；②`services_up`：宿主机执行 `docker compose up -d`，`worker-ops` 答复启动挑战，`/ready` 报告“登记校验通过，等待解除维护”；③`ingress_ready`：nginx 恢复正常配置并 reload，探测 `/api/v1/health` 与静态页，业务接口仍返回 503 `MAINTENANCE`；④**开放提交点**：确认各进程本次结果仍绑定同一登记版本，最后清除 `maintenance.flag`，释放还原锁，写完成审计，`restore_requests` 置 `done`，并用 D8-040 的 `tombstone.py` 在宿主机锁内写 `done` 墓碑。**这一步拆成持久化的“开放收尾”阶段**：进入提交点前先把 `restore-<id>.json` 的 `phase` 写为 `closing` 并记 `closing_step`，顺序固定为 ①写 `done` 墓碑（失败则不得清除维护标记）→ ②`restore_requests=done` 与完成审计 → ③清除 `maintenance.flag` → ④释放还原锁 → ⑤`phase=completed`；每步幂等并先更新 `closing_step`。①～④之间任意中断，维护标记仍在，**同一 ID 再次运行宿主机脚本时按 D8-041 的“收尾重入”规则只跑未完成的收尾步骤**，不会重新接管或重跑破坏性阶段；⑤之后同一 ID 一律被拒。<br>3. 开放提交前任一阶段失败或中断都保留维护标记；续跑重新确认独占条件并按已持久化的 `phase` 恢复。服务启动失败、nginx 切换失败、两步之间被中断，对外一律“维护中”。<br>4. 分工写清：`up` 与 nginx reload 在宿主机脚本（D8-041），`ops-restore` 只做阶段判定与控制文件；协议（谁在何时写哪个文件）写入本卡的模块 docstring，并补充到 docs/06 §3.8.4。<br>回写：`closing` 阶段的五个幂等步骤写入 docs/06 §3.8.4，并在 §3.8.5 增加“墓碑已写、标记未清时中断”一行。 |
| 验收标准 | 1. 备份之后仍有审计记录时还原：`restore_boundary` 引用旧链最终锚点，D8-010 的按 epoch 校验通过。<br>2. 开放阶段：服务启动失败、nginx 切换失败、两步之间中断，各自都保留维护标记，可从 `phase` 续跑，最后一步删除标记之前业务不开放。<br>3. 每个 `phase` 各有重入用例。<br>4. 开放提交后 `done` 墓碑存在、`phase=completed`；**同一请求 ID 再次执行脚本被拒**（正常开放之后的拒绝）。<br>5. **墓碑持久化之后的崩溃**：分别在 ①之后、②之后、③之后、④之后注入崩溃，维护标记按位置保留或已清；同一 ID 再次运行脚本进入收尾重入并完成剩余步骤，断言期间库与文件还原函数零调用、不重新接管；与第 4 条成对：重入完成后同一 ID 被拒。 |
| 验证命令 | `uv run pytest tests/ops/test_restore_open.py`（需 Linux 或 WSL2） |
| 建议工具 | Claude |
| 并行组 | L18 |

### 3.8 演练、管理端接口与全表校验

#### D8-045 删除演练套件

| 字段 | 内容 |
| --- | --- |
| 模块 | `tests/ops` |
| 估算 | 1.5 人日 |
| 依赖 | D8-016、D8-023、D8-036、D8-038、D8-039 |
| 允许修改 | `backend/tests/ops/drills/{conftest.py,test_purge_drills.py}`、`backend/tests/authz/skips.toml`（仅在核对后加一条“核心层剩余 skip 为 0”的检查，不删他人登记项） |
| 依据 | docs/06 §3.8.5（不涉及还原的各行）；docs/07 §15.6、§16.4 ③ |
| 实现要点 | 逐行落地 docs/06 §3.8.5 里**不需要还原**的用例，每行一个测试，测试名带该行摘要：<br>1. 删除在登记后、`purging` 前崩溃，或在清除中途崩溃 → 原作业或登记驱动补删续跑到 `done`；`purging` 提交后该生资源返回 `STUDENT_PURGING`，控制记录保存终态。<br>2. 模块数据已清、文件尚未清，在旧设计的置空边界中断（P1-1）→ 断言学生根行与业务数据已清、`student_uuid` 与授权仍在、普通访问得统一 403、作业侧作用域得 `STUDENT_PURGING`；以原作业 ID 重试，即使 `GRANT_TTL` 已过仍可清文件到 `done`。<br>3. 文件已清，提交 `done` 与置空的事务中断 → 事务未提交时保留目标与授权可幂等续跑，提交后状态与置空同时可见，重试直接返回 `done`。<br>4. 删除作业运行时等待业务作业退出 → 排空不等待删除作业自身。<br>5. 档案已删但 `files` 残留其目录 → 启动自检按登记删除该目录。<br>驱动方式是 D8-023 的故障注入点，不用 `sleep`。每个用例结束都断言：学生表、文件、导出包、PDF、下载凭证对该生均不可见，孤立行为零。 |
| 验收标准 | 5 行各有测试且在 Linux CI 通过，跳过项为 0；每个崩溃点都至少被命名的故障注入点覆盖；`uv run pytest tests/authz -rs` 的**核心层 skip 为 0**（D8-012、D8-013、D8-033、D8-036、D8-037 此时均已完成），剩余 skip 只允许是 T023、T024 登记的第二层项。 |
| 验证命令 | `uv run pytest tests/ops/drills/test_purge_drills.py -v` |
| 建议工具 | Claude |
| 并行组 | L15 |

#### D8-046 还原演练套件

| 字段 | 内容 |
| --- | --- |
| 模块 | `tests/ops` |
| 估算 | 2 人日 |
| 依赖 | D8-035、D8-044、D8-045 |
| 允许修改 | `backend/tests/ops/drills/{test_restore_drills.py,helpers.py}` |
| 依据 | docs/06 §3.8.5 其余全部行；docs/06 §7“删除与还原演练”；PRD §10 第 6 项、F-OPS-05 |
| 实现要点 | 逐行落地 docs/06 §3.8.5 里**涉及还原**的用例，每行一个测试：<br>1. 删除学生 → 用删除前的自动备份还原；再用删除前的手动备份还原 → 两次都看不到被删学生的数据、文件、导出包、PDF。<br>2. 还原登记机制上线前格式、无登记副本的备份。<br>3. 备份存在登记副本但副本损坏，或其引用的旧 `kv` 密钥缺失 → 中止，保持维护。<br>4. 现有登记尾部被截断（`count` 小于 `CURRENT`，或 `CURRENT` 小于镜像）、`CURRENT` 与镜像都不可用。<br>5. 清理后 `CURRENT` 已切换而镜像仍为 `pending` 时崩溃；合并或清理在提交点前后中断；备份副本有独有条目，合并后崩溃。<br>6. 登记密钥轮换后用删除前备份还原；`.env` 缺少登记引用的 `kv`。<br>7. 导出整档后删除该学生，再从含导出包的备份还原。<br>8. 登记与 `mirror-verified.json` 一起回退并带回旧启动结果；`mirror-verified.json` 落后；独立镜像不可读或 `worker-ops` 无法答复；新 `CURRENT` 提交后镜像确认前登记卷又回退。<br>9. 开放阶段：服务启动失败、nginx 切换失败、两步之间中断。<br>10. 备份之后仍有审计记录时还原。<br>11. 还原期间持续有 API 请求、worker 有在途作业；某进程停顿但未退出；还原过程中有人重启 api/worker。<br>运行环境：需要 Linux（`flock`、`docker compose`）；Windows 开发机在 WSL2 内运行，CI 用 Linux runner。 |
| 验收标准 | docs/06 §3.8.5 全部行在测试里都有对应用例（用一张“行 → 测试名”的对照表放在测试文件头，覆盖不全时有一个测试检查该表与 docs/06 的行数一致）；Linux CI 全部通过，跳过项为 0。 |
| 验证命令 | `uv run pytest tests/ops/drills -v`（需 Linux 或 WSL2） |
| 建议工具 | Claude |
| 并行组 | L19 |

#### D8-047 管理端审计查询与链校验接口

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/audit` |
| 估算 | 1 人日 |
| 依赖 | D8-009、D8-010、D8-014 |
| 允许修改 | `backend/app/core/audit/api.py`、`backend/tests/integration/core/test_audit_api.py` |
| 依据 | docs/08 §18.1、§18.4～§18.7（AS-03～AS-07）；docs/06 §3.3、§3.7 |
| 实现要点 | 1. 路由权限 `admin`；列表按 `(created_at DESC, id)` 游标分页，**不返回 `total`**；筛选条件用允许列表（`action_code` 等），不接受自由文本。<br>2. 响应不含学生 UUID、自由文本、令牌；学生业务对象只显示带用途标签的引用，不能反查昵称。<br>3. AS-05 返回服务端允许列表（D8-009 的注册表）。<br>4. AS-07 同步、有上限；同一时刻只允许一个校验（`AUDIT_VERIFY_IN_PROGRESS`）；结果枚举与 `audit-verify` 命令行一致；本身写审计 `audit_chain_verify`。<br>5. 按 docs/08 §18.7 的逐模型脱敏检查表写静态测试。 |
| 验收标准 | 1. 非管理员访问被拒且审计已提交。<br>2. 并发两次 AS-07 只有一个执行。<br>3. 响应字段白名单测试通过。<br>4. 对四种篡改，HTTP 与命令行得到相同的结果枚举。 |
| 验证命令 | `uv run pytest tests/integration/core/test_audit_api.py` |
| 建议工具 | Codex |
| 并行组 | L8 |

#### D8-048 管理端系统概览、队列与维护状态

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/admin_overview`、`ops` |
| 估算 | 1 人日 |
| 依赖 | D8-018、D8-019、D8-030、D8-035、D8-040 |
| 允许修改 | `backend/app/core/admin_overview/{api,providers}.py`、`backend/app/ops/api_maintenance.py`、`backend/tests/integration/core/test_admin_overview.py` |
| 依据 | docs/08 §18.1～§18.3（AS-01、AS-02）、§17.7（AO-19）；docs/06 §2.2“管理端聚合契约”、§3.7 |
| 实现要点 | 1. 聚合契约：管理端不持有学生读作用域，只经“聚合视图”触及学生侧数据。各模块在自己的 `service` 提供聚合查询（作业类型聚合、识别外发拦截计数、待抽检计数与 `ai_math_first_verified_count`），只返回计数与分组。本卡定义 `OverviewProvider` 协议与注册表，用桩提供者测试；缺提供者的项显示“不可用”而不是整体报错。<br>2. 列白名单写在代码里，静态测试禁止 `SELECT *`；不走 `ScopedRepository`，不得返回任何学生内容列。<br>3. 概览展示：队列积压、失败与死信数（D8-018）、最近备份时间（D8-035）、删除登记与审计锚点校验状态（读 `registry` 卷的外部控制文件，只返回枚举与计数，不返回路径与内容）、未完成的还原请求与告警（含 `restore_takeover_incomplete`）。慢视图返回上次缓存并标 `as_of`，单次响应 1 秒内。<br>4. AS-02：docs/08 §18.3 写“四条队列”，docs/06 §3.4 实际有五条（含 `recognition`），本卡按五条实现，并回写 docs/08 §18.3。<br>5. AO-19 只在开放状态可用，维护期由 `/ready` 承担（docs/08 §13.1）。 |
| 验收标准 | 1. 响应脱敏检查（docs/08 §18.7）通过；非管理员访问被拒。<br>2. 缺失某模块提供者时仍返回 200 并标记该项不可用。<br>3. 死信数与 D8-018 的实际死信行数一致。<br>4. 维护期间该端点返回 503（由 D8-030 中间件保证）。 |
| 验证命令 | `uv run pytest tests/integration/core/test_admin_overview.py` |
| 建议工具 | Codex |
| 并行组 | L15 |

#### D8-049 全表级联与孤立行演练夹具

| 字段 | 内容 |
| --- | --- |
| 模块 | `tests/schema` |
| 估算 | 1 人日 |
| 依赖 | D8-007、D8-038、D8-045、D8-131、D8-126、D8-113、D8-215、D8-218、D8-221、D8-208、D8-225、D8-228 |
| 允许修改 | `backend/tests/schema/{sample_factories.py,test_cascade_drill.py}`，以及各模块为自己的表补样本工厂（只加工厂，不改业务代码） |
| 依据 | docs/07 §16.4 ③④、§17“迁移验证”、§15.6 |
| 实现要点 | 1. 以 D8-007 的学生表清单自动构造“互引样本”（题目与版本、错题与作答、事件与投递、工件与下载凭证）；每张学生表至少一行。样本工厂随各模块卡增量登记，**缺工厂的表使测试失败**，强制各卡随表补工厂。<br>2. 对该学生执行 `DELETE FROM students`，要在**单事务内成功**，各学生表对该生行数为零；再按 docs/07 §15.6 验证三种续跑（登记补删、数据已清但文件未清、`done` 事务中断），复用 D8-045 的夹具。<br>3. 孤立行检查（D8-007 的函数）在删除后为零。<br>4. 每次迁移后在 CI 里运行（docs/07 §17）。 |
| 验收标准 | 清单中全部学生表都有样本且都被清除；人为让某张表缺少级联外键时测试失败并指出该表；孤立行检查为零。 |
| 验证命令 | `uv run pytest tests/schema/test_cascade_drill.py` |
| 建议工具 | Codex |
| 并行组 | L28 |

### 3.9 本节收口

#### 3.9.1 依赖速查（本号段，卡号省略 D8-0 前缀；跨号段依赖用完整卡号）

| 卡 | 依赖 | 卡 | 依赖 |
| --- | --- | --- | --- |
| D8-001 | — | D8-026 | 001、004 |
| D8-002 | — | D8-027 | 008、009、014、015、026、D8-103 |
| D8-003 | 001 | D8-028 | 001、004 |
| D8-004 | 001、003 | D8-029 | 028 |
| D8-005 | 003、004 | D8-030 | 007、008、013、019、029 |
| D8-006 | 002、004 | D8-031 | 003、019、027、030 |
| D8-007 | 006 | D8-032 | 003、031 |
| D8-008 | 001、003 | D8-033 | 009、012、015、016、028 |
| D8-009 | 004、006 | D8-034 | 015、033 |
| D8-010 | 009 | D8-035 | 004、010、024、025、026、029、030 |
| D8-011 | 004、006、008、009、D8-103 | D8-036 | 012、016、021、023、024、025、027、033、034 |
| D8-012 | 011 | D8-037 | 011、012、016、019、027、029、033 |
| D8-013 | 009、011、016、D8-103 | D8-038 | 015、026、034、037 |
| D8-014 | 008、009、011 | D8-039 | 007、029、030、038 |
| D8-015 | 006、008、009、014、D8-103 | D8-040 | 009、012、019、033、035 |
| D8-016 | 012、014、015、019 | D8-041 | 030、031、040 |
| D8-017 | 006、015 | D8-042 | 010、029、035、041 |
| D8-018 | 017 | D8-043 | 029、039、040、042 |
| D8-019 | 006、015 | D8-044 | 010、019、035、043 |
| D8-020 | 019、D8-120、D8-131 | D8-045 | 016、023、036、038、039 |
| D8-021 | 019、026 | D8-046 | 035、044、045 |
| D8-022 | 014、015、019 | D8-047 | 009、010、014 |
| D8-023 | 018、019、021、026 | D8-048 | 018、019、030、035、040 |
| D8-024 | 019 | D8-049 | 007、038、045、D8-131、D8-126、D8-113、D8-215、D8-218、D8-221、D8-208、D8-225、D8-228 |
| D8-025 | 008、011、015、024 |  |  |

依赖无环（脚本已检查）。D8-016 依赖 D8-019（编号较大）但 D8-019 不依赖 D8-016；D8-013、D8-033、D8-036、D8-037 依赖 D8-016，是因为它们负责关闭 D8-016 登记的 skip；D8-045 依赖 D8-016、D8-036，是因为核心层 skip 清零的检查放在它里面。D8-030 依赖 D8-013，是因为开放前的启动自检要读真实的 `system_state`。别号段引用本节作业能力的方式见 §3 开头“作业能力的引用映射”（D8-023 不是别号段作业卡的实现前置，D8-023 也不依赖 D8-020）。

#### 3.9.2 覆盖对照

| 对象 | 卡号 |
| --- | --- |
| docs/07 表：`sessions`、`student_sessions`、`login_attempts` | D8-011 |
| `system_state`、`init_tokens` | D8-013 |
| `audit_logs`、`audit_anchors` | D8-009、D8-010 |
| `outbox`、`outbox_deliveries` | D8-017 |
| `processed_events`、`dead_events` | D8-018 |
| `job_leases` | D8-020 |
| `download_tokens` | D8-027（外键补建：D8-036 与 D8-228〈组卷与 PDF 渲染〉） |
| `api_request_replays`、`admin_request_replays` | D8-025 |
| `admin_grants`、`purge_requests` | D8-033 |
| `backup_records` | D8-035 |
| `export_requests` | D8-036 |
| `restore_requests` | D8-040 |
| docs/07 其余表 | 不在本号段：`profile`、`curriculum`、`ai`、`recognition`、`mistakes` 的表归 T023，`generation`、`practice`、`mastery`、`review`、`report`、`printing` 的表归 T024；`kp_draft_requests`（§10.16）属教材草拟作业，归 T023 |
| docs/07 §16.4 ①～④、§17 | ①D8-016；②③D8-007、D8-049；④D8-007、D8-039；迁移验证 D8-049 |
| docs/08 §3.3.1 `/ready` | D8-030 |
| §3.3.2～§3.3.4、§3.3.6 | D8-011（改密的重输密码 D8-012） |
| §3.3.5 | D8-013 |
| §4.1 `/jobs/{id}` | D8-022 |
| §4.2 `/files/{id}` | D8-027 |
| §13.1 共用约定 | D8-008、D8-012、D8-014、D8-025、D8-030 |
| AO-01～AO-04 | D8-035 |
| AO-05～AO-08 | D8-040 |
| AO-09～AO-13 | D8-036 |
| AO-14～AO-18 | D8-037、D8-038 |
| AO-19 | D8-048 |
| AS-01、AS-02 | D8-048 |
| AS-03～AS-07 | D8-047 |
| §19 错误码 | D8-008 |
| AU、AC、AQ、AI 各端点 | 不在本号段（T023、T024）；AO-03、AI-11 使用的回执由 D8-025 提供 |
| docs/06 §3.1 | D8-011、D8-012、D8-013 |
| §3.2 | D8-014、D8-015、D8-016、D8-033、D8-034 |
| §3.3 | D8-009、D8-010、D8-044（重建）、D8-047 |
| §3.4（队列、认领、租约、两阶段发布） | D8-019～D8-024；图片门槛与撤回授权属 D8-128〈image_gate〉，不在本号段 |
| §3.5 | D8-026、D8-027；图片处理顺序与 HEIC 属 T023、T025 |
| §3.6 | D8-004 |
| §3.7 | D8-005、D8-030、D8-031（nginx 超时）、D8-048 |
| §3.8.1 | D8-028、D8-029、D8-030 |
| §3.8.2 | D8-033、D8-037、D8-038、D8-039 |
| §3.8.3 | D8-035 |
| §3.8.4 | D8-040～D8-044 |
| §3.8.5 | D8-045（删除类）、D8-046（还原类）；各行同时在对应实现卡的验收标准中点名 |
| §3.9 | D8-006、D8-007 |
| §3.10 | D8-031（nginx 与容器基线）；上传校验与解码炸弹属 D8-126〈图片上传与预处理〉 |
| §6.1、§6.2 | D8-003、D8-032；各依赖随引入它们的卡补审 |
| docs/06 §7 静态检查 | D8-001 |
| §7 单元测试（删除登记链与锚点校验） | D8-028、D8-029、D8-010 |
| §7 集成测试 | D8-006（真实 PostgreSQL 夹具） |
| §7 越权与身份验证 | D8-016（及 D8-011～D8-015、D8-033 补上 skip） |
| §7 作业可靠性 | D8-023（及 D8-021） |
| §7 隐私门槛（`image_gate`） | 不在本号段：D8-128〈image_gate〉 |
| §7 删除与还原演练 | D8-045、D8-046 |
| §7 供应链 | D8-003、D8-032 |

#### 3.9.3 估算合计

本号段 49 张卡，估算合计 62 人日，见下表（按“1 名全栈开发者 + AI 编程助手”）。合计明显偏大，原因在于 docs/02 的 66 人日粗估没有单列删除登记、还原与维护屏障（约 20 人日）和作业可靠性框架；T027 在 docs/14 §10 与 docs/02 对照并说明。

| 分区 | 卡 | 人日 |
| --- | --- | --- |
| 3.1 工程、配置、数据库、日志 | D8-001～008 | 7.5 |
| 3.2 审计、认证、权限 | D8-009～016 | 10 |
| 3.3 事件、作业、文件、存储 | D8-017～027 | 13 |
| 3.4 删除登记与维护屏障 | D8-028～030 | 5.5 |
| 3.5 部署骨架与供应链 | D8-031～032 | 2.5 |
| 3.6 授权、备份、导出、整档删除 | D8-033～039 | 9 |
| 3.7 还原 | D8-040～044 | 8 |
| 3.8 演练、管理端接口、全表校验 | D8-045～049 | 6.5 |
| 合计 | 49 张 | 62 |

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
- 〈AI 调用日志与追溯〉（D8-113、D8-119、D8-137、D8-138、D8-139）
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
| 依赖 | D8-001、D8-003 |
| 允许修改 | `backend/app/ai/`（场景契约、适配器、桩）。测试 `backend/tests/unit/ai/test_provider_contracts.py`、`backend/tests/integration/ai/test_stub_server.py` |
| 依据 | docs/14 §1.2、§2.4，docs/06 §2.2，docs/09 §1、§3、§5 |
| 实现要点 | 1. 以公开场景契约接业务模块，八个场景的输出 Schema 由同一套严格的 Pydantic 模型生成。<br>2. 测试桩在本地独立监听，按场景和尝试配置固定结构化输出、延迟超时、错误、低置信度和非法 JSON，并记录实际接收的请求。<br>3. Provider 的写出动作只能调用一次。禁用传输层的自动重试与重定向，给图片路径提供可控的出站交接。<br>4. 文本输入按允许字段净化，题干、OCR、PDF 文字及模型前序输出作为数据传入。 |
| 验收标准 | 八个场景的固定样例均通过对应 Schema。分别触发超时、厂商错误、低置信度、非法 JSON 和越界引用，产生各自的可判定结果。一个 Provider 尝试最多产生一次实际请求。 |
| 验证命令 | `uv run pytest tests/unit/ai/test_provider_contracts.py tests/integration/ai/test_stub_server.py` |
| 建议工具 | Codex |
| 并行组 | L3 |

#### D8-102 本地 OCR 接口与固定结果替身

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition` |
| 估算 | 0.5 人日 |
| 依赖 | D8-001 |
| 允许修改 | `backend/app/recognition/`（OCR 接口与替身）。测试 `backend/tests/unit/recognition/test_ocr.py` |
| 依据 | docs/14 §1.2，docs/05 §1.1，docs/06 §3.4，docs/09 §4～§5 |
| 实现要点 | 1. 用合成图片固定输出文字、区域与置信度，覆盖空页、相邻框、存疑文字和引擎故障。<br>2. 净化图是 OCR 的输入边界。供门槛核验与候选复核的坐标使用同一份最终图。<br>3. 仅识别进程装配 OCR 实现，第九阶段在同一接口接入 PaddleOCR。 |
| 验收标准 | 相同合成图重复运行得到同一组坐标与文本。替身故障以明确类别返回，识别进程以外可在无 OCR 引擎的环境启动。 |
| 验证命令 | `uv run pytest tests/unit/recognition/test_ocr.py` |
| 建议工具 | Codex |
| 并行组 | L2 |

#### D8-103 账号凭据、角色与学生身份基座

| 字段 | 内容 |
| --- | --- |
| 模块 | `profile` |
| 估算 | 1.5 人日 |
| 依赖 | D8-001、D8-006、D8-003 |
| 允许修改 | `backend/app/profile/`（账号、学生与监护模型及身份契约），新增 Alembic 迁移。测试 `backend/tests/integration/profile/test_account_identity.py` |
| 依据 | docs/03 §3，docs/06 §2.2、§3.1～§3.2，docs/07 §3.2～§3.5，docs/08 §3.3 |
| 实现要点 | 1. 先提供初始化、会话和学生作用域需要的身份契约，供组合根装配。<br>2. 凭据哈希限于校验边界。业务调用使用角色、学生账号绑定及有效监护关系，不直接读取凭据。<br>3. 保留学生根档案与监护关系，默认教材的外键随 D8-107 接入。 |
| 验收标准 | 数据库拒绝无可用凭据及无效角色组合。初始化可经公开契约原子建立双角色账号，停用账号或解除监护后无法取得相应学生作用域。公开对象不返回凭据。 |
| 验证命令 | `uv run pytest tests/integration/profile/test_account_identity.py` |
| 建议工具 | Codex |
| 并行组 | L5 |

#### D8-104 管理端教材版本与册次

| 字段 | 内容 |
| --- | --- |
| 模块 | `curriculum` |
| 估算 | 1 人日 |
| 依赖 | D8-006、D8-014、D8-009 |
| 允许修改 | `backend/app/curriculum/`（教材版本与册次路由），`backend/app/main.py`（初次注册路由），新增 Alembic 迁移。测试 `backend/tests/integration/curriculum/test_editions_terms.py` |
| 依据 | docs/07 §4.4～§4.5，docs/08 §13.1、§14.1～§14.2（AC-01～AC-06），docs/10 §1 |
| 实现要点 | 1. 编码与学科、年级、上下册语义同时验证，编辑入口复用创建环节的层级校验。<br>2. 用当前修订做并发判定，在写入事务中登记审计。<br>3. 教材选项读取复用目录服务，供开户辅助选项接入。 |
| 验收标准 | 六个管理端点的角色与修订检查通过。重复编码、册次与教材不一致或非管理员写入均失败，原记录和审计结果可核对。 |
| 验证命令 | `uv run pytest tests/integration/curriculum/test_editions_terms.py` |
| 建议工具 | Codex |
| 并行组 | L8 |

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
| 并行组 | L9 |

#### D8-106 儿童个人信息处理规则版本

| 字段 | 内容 |
| --- | --- |
| 模块 | `profile` |
| 估算 | 0.5 人日 |
| 依赖 | D8-006、D8-014、D8-009 |
| 允许修改 | `backend/app/profile/`（规则版本与路由），`backend/app/main.py`（初次注册路由），新增 Alembic 迁移。测试 `backend/tests/integration/profile/test_consent_versions.py` |
| 依据 | docs/07 §3.8，docs/08 §13.1、§13.5（AU-14～AU-16） |
| 实现要点 | 1. 用数据库唯一约束与发布事务维护唯一现行版本，首次发布也执行同样约束。<br>2. 正文摘要由服务端从实际发布文本产生，历史正文继续供签署凭据引用。<br>3. 目录的落后版本计数由受控统计读取。 |
| 验收标准 | 并发发布结束后只有一个现行版本。发布新版本后，旧签署可查原文，管理员列表的签署计数正确。 |
| 验证命令 | `uv run pytest tests/integration/profile/test_consent_versions.py` |
| 建议工具 | Codex |
| 并行组 | L8 |

#### D8-107 学生档案、首签与各科教材进度

| 字段 | 内容 |
| --- | --- |
| 模块 | `profile`、`curriculum` |
| 估算 | 2 人日 |
| 依赖 | D8-103、D8-105、D8-106、D8-011、D8-012、D8-015、D8-025、D8-009 |
| 允许修改 | `backend/app/profile/`（档案服务、学期、设置、首签）、`backend/app/curriculum/`（教材校验契约），新增 Alembic 迁移。测试 `backend/tests/integration/profile/test_student_profile.py` |
| 依据 | docs/05 §2.1，docs/06 §2.2、§3.1～§3.2，docs/07 §3.4～§3.7、§3.9，docs/08 §3.3.6、§5.1、§5.2.1～§5.2.5 |
| 实现要点 | 1. 由服务端创建学生作用域，档案、首个监护人、当期各科教材、默认设置和首签同事务写入。<br>2. 教材层级校验经公开服务给出结果，迁移补上默认教材引用，换教材时在事务内核对该引用。<br>3. 请求重放重新核验当前监护绑定，学生或家长只读写被授予的学生范围。<br>4. 建档选项对接现有的当前用户入口，换册后的派生显示从新教学进度读取。 |
| 验收标准 | 首次签署过期、教材层级不符或事务中断时无残留档案。相同建档请求只创建一档。换册能校验进度及默认引用，既有错题历史归属可复核。 |
| 验证命令 | `uv run pytest tests/integration/profile/test_student_profile.py` |
| 建议工具 | Codex |
| 并行组 | L12 |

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
| 并行组 | L13 |

#### D8-109 管理端账号、监护替换与学生目录

| 字段 | 内容 |
| --- | --- |
| 模块 | `profile` |
| 估算 | 2 人日 |
| 依赖 | D8-107、D8-009、D8-011 |
| 允许修改 | `backend/app/profile/`（账号启停、监护与管理目录）。测试 `backend/tests/integration/profile/test_admin_directory.py` |
| 依据 | docs/06 §3.1～§3.3，docs/07 §3.2～§3.5、§10.1～§10.2，docs/08 §13.1、§13.3（AU-01～AU-04）、§13.4（AU-09～AU-10、AU-13） |
| 实现要点 | 1. 停用账号、撤角色与监护替换共用账号行→学生行→监护关系的顺序，覆盖刚新增的监护绑定。<br>2. 最后启用管理员、有效主监护人及会话撤销在事务提交时校验。<br>3. 管理员目录固定列白名单，运维作业标记经登记的控制视图提供。 |
| 验收标准 | 并发停用与绑定同一账号时，学生始终有有效主监护人。最后管理员保护生效，停用账号下一次请求失效。纯管理员目录只返回契约允许的摘要字段。 |
| 验证命令 | `uv run pytest tests/integration/profile/test_admin_directory.py` |
| 建议工具 | Codex |
| 并行组 | L13 |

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
| 并行组 | L14 |

### 4.2 AI 配置、图片授权与调用记录

#### D8-111 AI 厂商、模型与密钥管理

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 1.5 人日 |
| 依赖 | D8-101、D8-006、D8-004、D8-015、D8-012、D8-009 |
| 允许修改 | `backend/app/ai/`（厂商、模型、密钥、管理路由），`backend/app/main.py`（初次注册路由），新增 Alembic 迁移。测试 `backend/tests/integration/ai/test_providers_models.py` |
| 依据 | docs/06 §3.6，docs/07 §11.1～§11.2，docs/08 §13.1、§16.2（AI-01～AI-03、AI-05～AI-06）、§16.3（AI-07～AI-10），docs/09 §2 |
| 实现要点 | 1. 管理端由服务端加密密钥，公开对象和审计仅使用契约允许的摘要。<br>2. 设置与清除共用重输密码入口。清除密钥和禁用厂商以同一次提交生效。<br>3. 创建厂商、模型与配置能力验证分开，后续探针按实际端点版本核验。 |
| 验收标准 | 设置与清除密钥在密码不符时无副作用。请求修订冲突被拒绝。响应和日志找不到合成密钥原文，清除后厂商为禁用状态。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_providers_models.py` |
| 建议工具 | Codex |
| 并行组 | L9 |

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
| 并行组 | L10 |

#### D8-113 调用尝试、加密原文与 180 天清理

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 1.5 人日 |
| 依赖 | D8-107、D8-112、D8-019、D8-024、D8-004 |
| 允许修改 | `backend/app/ai/`（调用仓储、加密原文、清理），`backend/app/worker.py`（清理任务注册），新增 Alembic 迁移。测试 `backend/tests/integration/ai/test_call_retention.py` |
| 依据 | docs/05 §3，docs/06 §3.4、§3.6，docs/07 §11.6～§11.7、§11.9～§11.10，docs/09 §7 |
| 实现要点 | 1. 学生调用和系统调用沿各自作用域记录，实际或可能写出的尝试使用稳定调用链序号。<br>2. 非法响应也保留加密原文。确认零字节发送时回收意图，未知与部分交接各自记录。<br>3. 原文查询即时检查期限，03:30 清理密文，保留元数据、结构化结果与人工修正引用。<br>4. 清理服务供还原开放前复用，应用日志只记录分类与标识摘要。 |
| 验收标准 | 合成非法响应入库后仅存密文，过期读取立即标为已过期。定时清理与重复执行均保留调用引用及校验结果。确认零字节的尝试不会增加调用行。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_call_retention.py` |
| 建议工具 | Codex |
| 并行组 | L13 |

#### D8-114 文本与图片合成探针

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 1 人日 |
| 依赖 | D8-113、D8-025 |
| 允许修改 | `backend/app/ai/`（探针服务与路由）。测试 `backend/tests/integration/ai/test_synthetic_probe.py` |
| 依据 | docs/07 §10.16、§11.9，docs/08 §16.3（AI-11～AI-12），docs/09 §2 |
| 实现要点 | 1. 固定无个人信息的短文本及合成题图，调用归系统作用域。<br>2. 先持久占用探针名额再发送，重放返回首次结果，另一键的同时探针按契约返回进行中错误。<br>3. 探针成功凭据绑定模型、种类与端点版本。切换端点后旧记录供追溯。 |
| 验收标准 | 对同模型并发发起探针，以桩服务器收到的数据验证防重和合成输入。同键异参被拒绝。更换端点后历史成功记录不能作为新端点验证。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_synthetic_probe.py` |
| 建议工具 | Codex |
| 并行组 | L14 |

#### D8-115 第三方图片厂商清单与接收方变更

| 字段 | 内容 |
| --- | --- |
| 模块 | `profile`、`ai` |
| 估算 | 1.5 人日 |
| 依赖 | D8-114、D8-012、D8-009 |
| 允许修改 | `backend/app/profile/`（图片厂商与授权模型、管理命令），`backend/app/ai/`（厂商配置边界），新增 Alembic 迁移。测试 `backend/tests/integration/profile/test_image_vendor_admin.py`、`backend/tests/integration/ai/test_provider_endpoint_update.py` |
| 依据 | docs/07 §3.10～§3.12，docs/08 §13.1、§16.2（AI-04）、§16.3～§16.4（AI-13～AI-16），docs/09 §2、§4 |
| 实现要点 | 1. 厂商改址和清单编辑共用接收方核验及版本门闩。已存在授权记录（含已撤回）的接收方身份变更受保护。<br>2. 首次授权、停用清单与改前缀共享清单行的并发协议，核实失效与停用一并提交。<br>3. 使用当前端点版本的图片探针证明启用前置，清单管理只返回授权学生数。 |
| 验收标准 | 端点改址或清单更新可拒绝已绑定授权的接收方变更。启用需要新端点的有效图片探针和核实记录。错误密码与旧修订不推进清单版本。与首次授权竞态在 D8-116 联验。 |
| 验证命令 | `uv run pytest tests/integration/profile/test_image_vendor_admin.py tests/integration/ai/test_provider_endpoint_update.py` |
| 建议工具 | Codex |
| 并行组 | L15 |

#### D8-116 家长隐私签署与逐厂商图片授权

| 字段 | 内容 |
| --- | --- |
| 模块 | `profile` |
| 估算 | 1.5 人日 |
| 依赖 | D8-115、D8-015、D8-009、D8-018 |
| 允许修改 | `backend/app/profile/`（家长隐私、授权和管理端签署视图）。测试 `backend/tests/integration/profile/test_student_consents.py` |
| 依据 | docs/05 §2.1，docs/06 §3.4，docs/07 §3.8～§3.12，docs/08 §12.2（§12.2.1～§12.2.5）、§13.4（AU-11～AU-12）、§16.4，docs/09 §4 |
| 实现要点 | 1. 普通隐私同意与逐厂商图片授权分别读写，撤回前者的事务同时撤回该生所有有效外发授权。<br>2. 首次授权从同一清单行锁内重读实际接收方及版本。撤回路径覆盖厂商已经停用的场景。<br>3. 授权变更提交时推进版本并写历史和撤回事件，读时按当前授权生效，重新签署后逐厂商重新授权。<br>4. 管理端签署摘要和图片授权历史使用受控投影。<br>5. 首次签署、并发撤回、重签的锁序与审计按 docs/07 §3.9、docs/08 §5.2.1 与 §12.2 的统一说明（T026 已对齐）。 |
| 验收标准 | 撤回立即关停新处理，事件延迟期间也可读到现行状态。历史可追溯。同生双家长并发、首次授权与接收方变更竞态、清单停用后撤回、过期签署版本及跨学生均有用例。 |
| 验证命令 | `uv run pytest tests/integration/profile/test_student_consents.py` |
| 建议工具 | Codex |
| 并行组 | L16 |

#### D8-117 AI 场景路由配置、阈值与 Prompt 切换

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 1 人日 |
| 依赖 | D8-115 |
| 允许修改 | `backend/app/ai/`（场景配置版本与管理路由）。测试 `backend/tests/integration/ai/test_scene_configuration.py` |
| 依据 | docs/07 §11.3～§11.5，docs/08 §16.5（AI-17～AI-22），docs/09 §3、§5～§6 |
| 实现要点 | 1. 现行配置的推进、切回与 Prompt 切换复用同一能力检查及并发控制。<br>2. 启用前复核探针端点和模型能力。按逻辑任务固定场景配置、Prompt 和 Schema 版本。<br>3. 与题目自动发布暂停使用各自的状态来源，暂停与恢复的端点由 D8-209、D8-212〈题目审核、抽检与 Prompt 暂停〉提供。 |
| 验收标准 | 八个场景均可读取配置版本。并发切换只生效一次，旧配置任务重试仍用原版本。当前能力不匹配的配置无法启用。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_scene_configuration.py` |
| 建议工具 | Codex |
| 并行组 | L16 |

#### D8-118 AI 场景执行、重试与降级

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 1.5 人日 |
| 依赖 | D8-117、D8-019 |
| 允许修改 | `backend/app/ai/`（路由执行、调用链与并发限制）。测试 `backend/tests/integration/ai/test_scene_routing.py` |
| 依据 | docs/06 §3.4，docs/07 §11.3、§11.6、§11.9，docs/09 §1、§3～§5、§7 |
| 实现要点 | 1. 从持久尝试状态恢复次数和工作版本，用注入时钟测试退避、截止时间及跨进程并发。<br>2. 区分可重试故障和终止原因，主备和独立复核各自校验能力，每次交接前都验证当前尝试。<br>3. 图片分支把实际目标、净化载荷与本次一次性写出动作交给门槛。拦截返回明确路径。<br>4. 结构校验失败和有响应的低置信度分别处理，候选分流留给各业务模块。 |
| 验收标准 | 桩服务器实测主模型超时和非法响应的次数符合限额，且最多调用一个备用。门槛终止、认证故障、复核者重复及租约接管覆盖零误投和版本固定。多 worker 合计不超过有效并发额度。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_scene_routing.py` |
| 建议工具 | Codex |
| 并行组 | L17 |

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
| 并行组 | L18 |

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
| 并行组 | L10 |

#### D8-121 数学种子与模板批量导入

| 字段 | 内容 |
| --- | --- |
| 模块 | `curriculum` |
| 估算 | 1.5 人日 |
| 依赖 | D8-120、D8-003 |
| 允许修改 | `backend/app/curriculum/`（导入器和管理路由）。使用 `seeds/curriculum/math-rj2024-5a.json` 与 `seeds/templates/` 作为输入。测试 `backend/tests/integration/curriculum/test_imports.py` |
| 依据 | docs/05 §2.6，docs/07 §4.3，docs/08 §14.4（AC-16），docs/10 §1、§5～§6、§9 |
| 实现要点 | 1. 目录和知识点模板处理 CSV/XLSX，种子目录处理 JSON，逐行校验并保留源行号与跨册前置引用。<br>2. 预览使用文件摘要，提交重验同一内容和当前库状态，任一行不合格即回滚整批。<br>3. 按自然编码和规范内容识别重复。对离线种子保留来源渠道及待审状态，按 §4.3 处理人工追溯。<br>4. 导入调用版本基座判定待审并发，审核再决定生效。 |
| 验收标准 | 数学种子重导时目录与知识点版本数稳定。可复现文件摘要不符、旧预览遇到并发修改、重复编号、无效上级和环状前置。提交失败库内容不变。 |
| 验证命令 | `uv run pytest tests/integration/curriculum/test_imports.py` |
| 建议工具 | Codex |
| 并行组 | L11 |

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
| 并行组 | L13 |

#### D8-123 AI 知识点草拟作业

| 字段 | 内容 |
| --- | --- |
| 模块 | `curriculum`、`ai` |
| 估算 | 1.5 人日 |
| 依赖 | D8-118、D8-120、D8-019、D8-025 |
| 允许修改 | `backend/app/curriculum/`（草拟请求、任务与候选）、`backend/app/worker.py`（草拟任务注册），新增 Alembic 迁移。测试 `backend/tests/integration/curriculum/test_kp_draft_jobs.py` |
| 依据 | docs/05 §1.4、§2.6，docs/06 §2.2、§3.4，docs/07 §4.12、§10.13、§10.16，docs/08 §14.6（AC-26～AC-28），docs/09 §3、§5 |
| 实现要点 | 1. 组合入口将公共教材内容交给已登记的 AI 场景，固定输入上下文、模板和配置。<br>2. 把响应里的缺项、逐字段置信度及系统调用引用保留到待审核候选，分清结构错误与可补录的缺项。<br>3. 幂等重放及租约接管复用请求，重复候选仍按待审唯一性检查。 |
| 验收标准 | 桩的合法、缺项、重复编号、非法 JSON 和超时样例均可从草拟请求列表、详情及待审记录核对。租约接管后仅当前尝试写入结果，所有调用留在系统作用域。 |
| 验证命令 | `uv run pytest tests/integration/curriculum/test_kp_draft_jobs.py` |
| 建议工具 | Codex |
| 并行组 | L18 |

#### D8-124 知识点审核、发布与家长快审

| 字段 | 内容 |
| --- | --- |
| 模块 | `curriculum` |
| 估算 | 1.5 人日 |
| 依赖 | D8-122、D8-123、D8-018 |
| 允许修改 | `backend/app/curriculum/`（审核队列与发布服务）、`backend/app/main.py`（发布事件注册）。测试 `backend/tests/integration/curriculum/test_kp_review.py` |
| 依据 | docs/05 §1.4、§2.6，docs/07 §4.2、§4.8～§4.12、§10.8、§10.15，docs/08 §8.3（§8.3.1～§8.3.2）、§14.7（AC-29～AC-31） |
| 实现要点 | 1. 家长与管理员两个入口复用同一审核决定事务，分别执行业务范围与管理身份校验。<br>2. 缺发布字段时走补齐后通过。修改后通过保留草拟或旧待审版本，更新当前版、关系和审计由同一事务完成。<br>3. 发布事件仅分发给受影响学生，生效版本与事件登记在同一提交边界。<br>回写：审核发布事务替换生效关系出边的时点补进 docs/07 §4.11。 |
| 验收标准 | 两个入口并发处理同条目时只有一笔生效。缺字段原样通过被拒绝，补齐后可发布并保留原内容。驳回后旧版继续生效，事件和发布指针可对账。 |
| 验证命令 | `uv run pytest tests/integration/curriculum/test_kp_review.py` |
| 建议工具 | Codex |
| 并行组 | L19 |

### 4.4 上传、识别作业与图片授权交接

#### D8-125 逐图上传、试卷批次与写作资料

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition` |
| 估算 | 1 人日 |
| 依赖 | D8-107、D8-026、D8-027、D8-025 |
| 允许修改 | `backend/app/recognition/`（上传、批次与资料路由）、`backend/app/main.py`（初次注册路由），新增 Alembic 迁移。测试 `backend/tests/integration/recognition/test_uploads.py` |
| 依据 | docs/05 §2.2，docs/06 §3.5，docs/07 §5.3～§5.4，docs/08 §4.2、§6.2（§6.2.1～§6.2.3、§6.2.5） |
| 实现要点 | 1. 按文件头、大小和可解码性验收 JPEG/PNG，批次与页码使用同生作用域。<br>2. 上传请求重放只复用就绪资产。为重复指纹提示与用户明确继续区分请求幂等键和图像指纹。<br>3. 写作资料和手录配图使用各自用途，只保存供对应业务读取。 |
| 验收标准 | 同一试卷可逐页并发上传，损坏页不影响其他页。HEIC 原件、跨生批次和无权下载被拒。写作资料可列出并保持零识别作业、零 AI 调用。 |
| 验证命令 | `uv run pytest tests/integration/recognition/test_uploads.py` |
| 建议工具 | Codex |
| 并行组 | L13 |

#### D8-126 图像预处理、净化与上传修订

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition` |
| 估算 | 1 人日 |
| 依赖 | D8-125、D8-003 |
| 允许修改 | `backend/app/recognition/`（预处理和上传修订）。测试 `backend/tests/unit/recognition/test_preprocess.py`、`backend/tests/integration/recognition/test_upload_revision.py` |
| 依据 | docs/05 §2.2，docs/06 §3.4～§3.5，docs/07 §5.4，docs/08 §6.2.4，docs/09 §4 |
| 实现要点 | 1. 将旋转、透视纠偏、裁剪与遮挡映射到同一坐标口径，按最终编码核查遮挡像素和元数据净化。<br>2. 原图和派生图按学生前缀隔离，重涂与纠偏撤销从仍受保护的基础图重新生成。<br>3. 写入新修订前校验作业状态及上传者。派生图成功发布后才作为后续可用载荷。 |
| 验收标准 | 用带 EXIF、人工标记和透视边界的合成图验证净化、遮挡与纠偏可撤销。允许重涂的图获得新修订，正在消费的旧版本、跨生访问及过期修订均被拦截。 |
| 验证命令 | `uv run pytest tests/unit/recognition/test_preprocess.py tests/integration/recognition/test_upload_revision.py` |
| 建议工具 | Codex |
| 并行组 | L14 |

#### D8-127 识别作业状态机、入队与重试恢复

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition` |
| 估算 | 1.5 人日 |
| 依赖 | D8-116、D8-117、D8-126、D8-019、D8-008 |
| 允许修改 | `backend/app/recognition/`（状态机、作业仓储、轮询与订阅）、`backend/app/worker.py`（作业和订阅注册），新增 Alembic 迁移。测试 `backend/tests/unit/recognition/test_job_states.py`、`backend/tests/integration/recognition/test_recognition_jobs.py` |
| 依据 | docs/05 §1.1、§3，docs/06 §3.2、§3.4，docs/07 §5.2、§5.5，docs/08 §4.1、§6.3（§6.3.1、§6.3.3～§6.3.4） |
| 实现要点 | 1. 入队固定学科、上传修订与授权上下文。重入队使用同生当前允许的上传修订，沿用任务标识。<br>2. 轮询和列表用同一即时状态投影，先投影再筛选，事件延迟也显示撤回，重授后旧作业保持作废。<br>3. 认领、续租、滞留回收与结果发布均核对当前 attempt 和栅栏，区分作业认领次数与厂商交接尝试。<br>4. 恢复工件发布时根据当前尝试的最终键与暂存件续跑，候选对外可见受就绪边界约束。<br>5. `local_only` 推进为 `done` 后写 `result_source`；同生重试沿用上传修订，冲突按 docs/08 §6.3 返回（docs/07 §5.2、docs/05 §1.1）。`publishing` 不作为识别作业的持久状态：发布阶段由 D8-021 的工件元数据（docs/07 §14.4 `publishing` / `artifact_ready`）承载，识别状态保持 `recognizing` 到工件就绪，对外显示处理中（假设 A3，见 §10.5）。 |
| 验收标准 | 全状态转移、复用任务重试、跨生轮询、并发认领、旧尝试写入及提交后重命名前的中断恢复均有用例。同批一图失败其余仍可完成。 |
| 验证命令 | `uv run pytest tests/unit/recognition/test_job_states.py tests/integration/recognition/test_recognition_jobs.py` |
| 建议工具 | Codex |
| 并行组 | L17 |

#### D8-128 每次图片外发的 image_gate 与授权撤回

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition`、`ai`、`profile` |
| 估算 | 2 人日 |
| 依赖 | D8-102、D8-118、D8-127、D8-004 |
| 允许修改 | `backend/app/recognition/`（门槛、交接与外发仓储），新增 Alembic 迁移。测试 `backend/tests/integration/recognition/test_image_gate.py`、`backend/tests/ops/test_image_dispatch_erasure.py` |
| 依据 | docs/03 §10 第 7、10 项，docs/06 §3.4～§3.5、§3.8.5、§7，docs/07 §3.10～§3.12、§5.8、§11.6，docs/08 §12.2.4、§16.4，docs/09 §1、§4 |
| 实现要点 | 1. 绑定实际端点、最终净化字节和发送尝试号，在锁外做五项预检，实际写出固定先锁清单行再锁授权行，两行都取 `FOR SHARE`（docs/06 §3.4、docs/07 §5.8、docs/09 §4 一致；docs/08 §16.4 R3-1 原写授权行 `FOR UPDATE`，T027 已改正）；只有撤回、清单停用与改接收方取 `FOR UPDATE`。<br>2. 复核通过后持两行锁直至请求数据交接完成，等待响应放在锁外。传输超时先终止交接再放锁。<br>3. 重试、备用、第二视觉复核和租约接管各自重新验证。门槛拦截、已知部分写出和结果不明分开记录。<br>4. 在桩的请求接收端计数，用同步屏障控制撤回、停用和交接顺序，覆盖事件延迟和旧备份补删。 |
| 验收标准 | 撤回或清单停用先提交、准备后撤回、撤回后重试或接管，桩新增零请求。交接先完成时桩收到一笔并保留授权版本，其后的请求为零。未授权备用、存疑身份标签、敏感元数据均零新增请求及调用行。事件投递延迟时轮询立即显示已撤回，可选复核缺授权时保留候选待审。含授权与外发记录的整档删除和旧备份还原补删由本卡与 T022 联合验证。 合成卷头用例须覆盖姓名、学号、班别、考生号、准考证号、座号六类身份标签：任一出现在净化后的发送载荷或元数据，桩收到的请求为零且无调用行；不含身份标签的正常卷头不被误拦。真实样本的漏拦与误拦统计留给 D9-009。 |
| 验证命令 | `uv run pytest tests/integration/recognition/test_image_gate.py tests/ops/test_image_dispatch_erasure.py` |
| 建议工具 | Codex |
| 并行组 | L18 |

#### D8-129 识别执行、模型复核与候选工件

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition` |
| 估算 | 2 人日 |
| 依赖 | D8-128、D8-122、D8-201、D8-202、D8-021、D8-026 |
| 允许修改 | `backend/app/recognition/`（识别执行、候选和字段仓储），新增 Alembic 迁移。测试 `backend/tests/integration/recognition/test_recognition_pipeline.py` |
| 依据 | docs/05 §1.1、§2.2，docs/06 §3.4～§3.5，docs/07 §5.5～§5.7，docs/08 §6.1，docs/09 §3～§5、§7，docs/12 §5 |
| 实现要点 | 1. 同一张图拆出多题并绑定页码、裁剪图和配图，图表作为配图保存，数学结论走程序重算或人工确认。<br>2. 用本地 OCR 交叉比对，第二视觉复核仅针对存疑字段，保留原字段及复核来源。<br>3. 以已发布知识点和净化文本生成知识点、错因候选，缺条件、冲突或低置信度按字段分流。<br>4. 纯本地路径留存来源与人工补全提示，结果和工件使用最新尝试的发布记录。 |
| 验收标准 | 多题页、公式、竖式、几何配图、低置信度、不可辨识、无图片厂商均有合成用例，两种红笔重算冲突各有至少三例。候选读取契约返回相应来源、字段状态和可用的裁剪图。 |
| 验证命令 | `uv run pytest tests/integration/recognition/test_recognition_pipeline.py` |
| 建议工具 | Codex |
| 并行组 | L19 |

#### D8-130 识别候选跨页合并与拆分

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition` |
| 估算 | 1.5 人日 |
| 依赖 | D8-129 |
| 允许修改 | `backend/app/recognition/`（候选结构变更与发布），按 docs/07 §5 落定范围新增 Alembic 迁移。测试 `backend/tests/integration/recognition/test_merge_split.py` |
| 依据 | docs/05 §2.2，docs/06 §3.4～§3.5，docs/07 §5，docs/08 §6.4.5～§6.4.6 |
| 实现要点 | 1. 合并按同生同试卷验证所有页区及锚点，拆分核对新区域仍在原题和源图范围内。<br>2. 再用已核验源页生成派生图并绑定图表，保留父子来源与原修订。<br>3. 持久发布就绪后才交付新候选，原候选废弃与新候选可见采用同一生效边界，失败可重试。<br>4. 派生文件与发布快照按 docs/07 §5.5～§5.6：原候选、新候选与源页区域的父子来源在同一发布边界生效。 |
| 验收标准 | 跨页合并和单题拆分均保留来源、图件及待审状态。跨生或跨卷合并、越界拆分和已确认项被拒。并发结构变更及派生图中断时无半发布候选。 |
| 验证命令 | `uv run pytest tests/integration/recognition/test_merge_split.py` |
| 建议工具 | Codex |
| 并行组 | L20 |

### 4.5 确认入库、错题本与业务读模型

#### D8-131 错题入库内核、重复题组与证据事件

| 字段 | 内容 |
| --- | --- |
| 模块 | `mistakes` |
| 估算 | 2 人日 |
| 依赖 | D8-122、D8-129、D8-015、D8-018 |
| 允许修改 | `backend/app/mistakes/`（错题事务、仓储与事件契约），新增 Alembic 迁移。测试 `backend/tests/integration/mistakes/test_ingestion_and_evidence.py` |
| 依据 | docs/05 §1.2，docs/06 §2.3，docs/07 §5.6、§6.2～§6.5、§6.7～§6.11，docs/11 §2.1～§2.2、§2.6 |
| 实现要点 | 1. 用同生题面指纹复用完全相同的原错题。一次多小问出错共享动作次数，每个答错小问有独立证据来源。<br>2. 同知识点归组保留各自错题，首入库锁定教材历史归属。并发重拍与同一请求重放分开验证。<br>3. 依据来源及有效性发布完整修订快照或撤回，与错题写入同事务登记。练习回流的掌握证据走作答通道。<br>4. 互指外键由两端表均存在后的迁移接入：回流来源作答与题位使用同生可延迟复合外键（docs/07 §7.9、决策 0022 第 2 条）。<br>5. 已有错题再次拍入或手录，确认后只追加有效错误事件并按规则进入掌握度计算，不触发 `Again`、不改错题状态（决策 0022 第 1 条）；同日与跨日重复录入分别验证。<br>6. 发布证据通道事件（docs/07 §10.15，契约在 `mistakes/contracts.py`）：每条 `is_mastery_source=true` 的错误事件发布 `mistakes.MistakeConfirmed`（含同题再次出错，首条与 `MistakeActivated` 同事务）；错题 `revoked` 或 `discarded` 时对其全部错误事件各发一条空证据的 `MistakeEvidenceWithdrawn`。 |
| 验收标准 | 同图重交与独立重复出错有不同计数。并行入库相同题面只产生一张有效原错题卡，多小问证据各可追溯。更正、撤回及重投用例验证修订快照和 outbox 的原子性。 同日与跨日重复录入各追加一条有效错误证据，卡片复习序列不新增 `Again`，错题状态不变；回流来源作答的同生复合外键在整档删除时一并清除。 `MistakeConfirmed` 与 `MistakeEvidenceWithdrawn` 的载荷快照字段齐全，业务回滚时无事件；`mastery` 侧只订阅这三条通道事件（D8-218）。 |
| 验证命令 | `uv run pytest tests/integration/mistakes/test_ingestion_and_evidence.py` |
| 建议工具 | Codex |
| 并行组 | L20 |

#### D8-132 手工错题、内容更正、错因与家长确认

| 字段 | 内容 |
| --- | --- |
| 模块 | `mistakes` |
| 估算 | 2 人日 |
| 依赖 | D8-125、D8-131、D8-009、D8-025 |
| 允许修改 | `backend/app/mistakes/`（手录、版本、错因和路由）、`backend/app/main.py`（初次注册路由），新增 Alembic 迁移。测试 `backend/tests/integration/mistakes/test_mistake_edits_and_causes.py` |
| 依据 | docs/05 §1.2、§2.5，docs/07 §6.6、§6.8～§6.12，docs/08 §6.5.4～§6.5.6、§6.5.8、§8.4.5，docs/11 §2.6、§8 |
| 实现要点 | 1. 手录与更正复用入库及小问校验，核对同生图件和已发布知识点，保留旧题位与历史归属。<br>2. 题面版本和并发修订分别推进。打印资格绑定当前家长确认版本，标记类更新按各自版本语义处理。<br>3. 学生错因是补充候选，证据不足为未知，粗心结论须人工确认。<br>4. 证据属性改动通过已约定的更正与重放契约处理，回流题沿作答归属更新同一份结论。<br>5. 发布 `mistakes.MistakeCorrected`（改知识点、主次角色、错因、难度、题型，以及撤回后恢复 `active`），契约在 `mistakes/contracts.py`。<br>6. 提供练习回流所需的服务接口：按 `source_answer_record_id` 幂等创建、撤销（含 `mastered`）与恢复回流错题，回流首条错误事件 `is_mastery_source=false`；`practice` 只经 `mistakes.service` 调用，不直接改 `mistakes` 的表（D8-214 依赖本卡）。 |
| 验收标准 | 学生手录待家长补确认。改题干或答案使旧确认失效，家长可确认当前版。错因补充与人工结论可分别核对。更正只调度一份有效重放，历史归属和原作答引用仍可读取。 回流接口重复调用不增加行数；撤销与恢复作用于同一条记录；`MistakeCorrected` 载荷快照齐全。 |
| 验证命令 | `uv run pytest tests/integration/mistakes/test_mistake_edits_and_causes.py` |
| 建议工具 | Codex |
| 并行组 | L21 |

#### D8-133 识别确认队列、人工确认与自动入库

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition`、`mistakes` |
| 估算 | 1.5 人日 |
| 依赖 | D8-108、D8-116、D8-129、D8-132 |
| 允许修改 | `backend/app/recognition/`（队列与候选操作）、`backend/app/mistakes/`（确认入库行为）、`backend/app/worker.py`（自动入库装配）。测试 `backend/tests/integration/recognition/test_confirmation_queue.py` |
| 依据 | docs/05 §1.2、§2.2，docs/06 §2.2～§2.3，docs/07 §5.6～§5.7、§6.6，docs/08 §6.3.2、§6.4.1～§6.4.4、§12.1，docs/09 §5 |
| 实现要点 | 1. 候选读模型按上传者、监护人和当前工件就绪状态返回。同一批次稳定排序。<br>2. 把字段人工核对、配图补录与答案冲突处理收敛到确认事务，校验修订后转交错题写入。<br>3. 自动入库和学生操作在生效时读当前设置，按有效的高置信度和本人权限判定。二者与家长确认分别记录题面资格。<br>4. 丢弃仅作用于入库前候选，两位家长同时确认只能产出一份错题入库结果。<br>5. 学生确认开关默认关闭（P-P19，决策 0022 第 3 条）；开启后学生只能确认本人上传、关键字段达标、无红笔冲突且无待补图的 `ready_to_confirm` 条目，确认后仍标 `parent_confirmed=false`，打印须家长确认当前内容修订。 |
| 验收标准 | 队列显示存疑字段、原值及下一条。低置信度、红笔冲突、未补配图或无权操作时没有有效错题。两位家长并发确认只入库一次。高置信度自动或学生确认的题保持待家长补确认。 开关默认关时学生确认被拒；开启后学生确认非本人上传、存在红笔冲突或待补图的条目被拒。 |
| 验证命令 | `uv run pytest tests/integration/recognition/test_confirmation_queue.py` |
| 建议工具 | Codex |
| 并行组 | L22 |

#### D8-134 错题本查询、筛选与练习记录

| 字段 | 内容 |
| --- | --- |
| 模块 | `mistakes` |
| 估算 | 1 人日 |
| 依赖 | D8-132、D8-215、D8-220 |
| 允许修改 | `backend/app/mistakes/`（错题读模型与路由）。测试 `backend/tests/integration/mistakes/test_mistake_queries.py` |
| 依据 | docs/05 §1.2，docs/07 §6.3～§6.6、§7.3～§7.5、§9.2，docs/08 §6.5.1～§6.5.3，docs/11 §2.7、§7 |
| 实现要点 | 1. 列表与详情共享历史归属和实时练习统计口径，筛选和排序使用同样的有效作答及卡片到期来源。<br>2. 练习记录只通过同生题位和本题引用取数，派生字段从已生效判分读取。<br>3. 学生视图默认收起正确答案、解析及含答案图件，家长视图按契约提供完整字段。<br>4. `answer_view_count` 由 D8-135 的查看事件聚合得到，不在 `mistakes` 上读写统计列。 |
| 验收标准 | 换教材与改知识点版本后原题仍可按旧归属筛选。新增或更正有效练习即可反映最近练习、计数与历史排序。跨生题位与答案图件访问被拒。 |
| 验证命令 | `uv run pytest tests/integration/mistakes/test_mistake_queries.py` |
| 建议工具 | Codex |
| 并行组 | L25 |

#### D8-135 学生展开答案与答案图件授权

| 字段 | 内容 |
| --- | --- |
| 模块 | `mistakes` |
| 估算 | 1 人日 |
| 依赖 | D8-134、D8-215、D8-027 |
| 允许修改 | `backend/app/mistakes/`（查看事件、答案可见性、读取路由），新增 Alembic 迁移（`mistake_answer_views`，docs/07 §6.13）。测试 `backend/tests/integration/mistakes/test_answer_views.py` |
| 依据 | docs/06 §3.2、§3.5，docs/07 §6.6、§6.13，docs/08 §4.2、§6.5.7、§7.3.3，docs/11 §7.2 |
| 实现要点 | 1. 在返回答案和图件前按当前版本及小问范围登记同生查看事件，重放沿用已有事件。<br>2. 正在重做原错题时复用活动题位的三级提示核验。直接查询文件也做实时检查。<br>3. 家长更改题面或另一个小问仍待提示确认时，旧的查看资格按范围失效。<br>4. 答案查看次数与最近时间从 `mistake_answer_views` 聚合派生，`mistakes` 不设统计列（docs/07 §6.13，T026 复审后口径）。防重键是同生错题、账号、内容修订与 `client_event_id`；整题或同一动作覆盖多个小问只计一次，重放不改时间。 |
| 验收标准 | 同事件重放只增加一次计数。重做中未经相应小问确认无法从响应或文件入口取得答案。内容换版后旧查看事件不能解锁新答案。 同一动作覆盖多个小问只增加一次计数；`answer_view_count` 与聚合结果一致，`mistakes` 表无统计列；第 3 级提示未确认时响应和文件入口都拿不到答案；该事件表随整档删除清除。 |
| 验证命令 | `uv run pytest tests/integration/mistakes/test_answer_views.py` |
| 建议工具 | Codex |
| 并行组 | L26 |

#### D8-136 学生个人进步与连续学习天数

| 字段 | 内容 |
| --- | --- |
| 模块 | `profile` |
| 估算 | 0.5 人日 |
| 依赖 | D8-107、D8-215、D8-218 |
| 允许修改 | `backend/app/profile/`（进步响应）、`backend/app/main.py`（只读服务装配）。测试 `backend/tests/integration/profile/test_student_progress.py` |
| 依据 | docs/04 §2，docs/08 §5.2.7、§8.1，docs/13 §7（P-S09） |
| 实现要点 | 1. 聚合已结算的同生有效活动，以 Asia/Shanghai 自然日去重。<br>2. 通过已有掌握度查询投影学生用三档，不另存计数。<br>3. 空记录和作答失效都经同一聚合口径，响应只给本人的进步字段。<br>4. 有效活动按“已结算且未失效的判分日”计，当天尚无记录时连续天数截止到前一日、不因今天未做而归零（假设 A8，见 §10.5）；样例写成固定回归用例。 |
| 验收标准 | 无有效活动时返回空进度或零值且无其他学生数据。同一天多次活动只算一天，跨午夜和改判失效的样例按确定性口径计算三档数量及连续天数。 |
| 验证命令 | `uv run pytest tests/integration/profile/test_student_progress.py` |
| 建议工具 | Codex |
| 并行组 | L25 |

#### D8-137 家长单记录追溯与系统原文读取

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 1.0 人日 |
| 依赖 | D8-119、D8-133 |
| 允许修改 | `backend/app/ai/`（追溯与原文路由）、`backend/app/main.py`（登记记录所有者的查验接口）。测试 `backend/tests/integration/ai/test_trace_access.py` |
| 依据 | docs/06 §2.2、§3.2～§3.3，docs/07 §11.6～§11.7、§11.9～§11.10，docs/08 §12.3（§12.3.1～§12.3.2）、§16.7（AI-28），docs/09 §7 |
| 实现要点 | 1. 建立记录所有者查验接口注册表：先由所有者验证同生归属，再交给 AI 追溯读取允许的调用链和对应版本。本卡落地路由、解密、审计与识别候选、错题两类记录的所有者；题目版本、作答、诊断、周报四类所有者由 D8-139 注册（拆分是为了让 P-P04 的 AI 原文抽屉不必等练习、掌握度、报告链）。<br>2. 按角色、学生、记录与调用四项核验后才解密。管理端原文入口仅对系统调用开放。<br>3. 过期、无响应与密文缺失各有响应，单条原文读取走审计，过期后的证据重放仍使用保留引用。 |
| 验收标准 | 识别候选与错题两类记录：同生另一业务记录的调用与跨生调用均拒绝。纯管理员可读系统原文，学生原文由有监护关系的家长按原记录读。过期返回状态且无原文，已保留的证据引用仍可复核。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_trace_access.py` |
| 建议工具 | Codex |
| 并行组 | L23 |

#### D8-138 AI 场景队列与厂商负载概览

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 0.5 人日 |
| 依赖 | D8-119、D8-123、D8-129、D8-019、D8-208、D8-225 |
| 允许修改 | `backend/app/ai/`（队列投影路由）、`backend/app/main.py`（登记各模块的队列聚合契约）。测试 `backend/tests/integration/ai/test_queue_overview.py` |
| 依据 | docs/06 §2.2、§3.4、§3.7，docs/07 §5.5、§10.13、§10.16，docs/08 §13.1、§16.8（AI-29）、§18.3 |
| 实现要点 | 1. 按组合根登记的只读聚合器填充八个场景，单独呈现图片门槛等待。<br>2. 租约状态和近 24 小时统计按相同采样时点读取，缺样本的分位值保持空值。<br>3. 管理端只读计数、时延、稳定错误码与厂商负载。<br>4. 队列按五条（含 `recognition`）归类，AI-29 与 AS-02 各自统计且不重复计数。 |
| 验收标准 | 使用至少两个学生的识别任务和一个系统草拟请求验证场景计数、门槛等待及低样本响应。响应字段中无学生或全文作业负载。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_queue_overview.py` |
| 建议工具 | Codex |
| 并行组 | L28 |

#### D8-139 追溯所有者登记：题目版本、作答、诊断、周报

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai`（登记）、`generation`、`practice`、`report` |
| 估算 | 0.5 人日 |
| 依赖 | D8-137、D8-205、D8-215、D8-223、D8-225 |
| 允许修改 | `backend/app/generation/trace_owner.py`、`backend/app/practice/trace_owner.py`、`backend/app/report/trace_owner.py`（各只注册查验函数）、`backend/app/main.py`（登记所有者，按卡串行）。测试 `backend/tests/integration/ai/test_trace_owners.py` |
| 依据 | docs/06 §2.2、§3.2；docs/07 §11.6～§11.7；docs/08 §12.3（§12.3.1～§12.3.2）；docs/09 §7 |
| 实现要点 | 1. 每个模块只实现 `verify_owner(scope, record_id)`：返回同生归属与关联的调用 ID，不返回内容，不 import `ai` 的内部实现。<br>2. 题目版本按题库归属加监护人；作答、诊断、周报按各自表的学生与家长作用域。<br>3. 证据过期后仍通过保留引用校验，与 D8-137 的过期响应一致。 |
| 验收标准 | 四类记录各有同生通过、跨生拒绝、拿他类记录 ID 来查被拒的用例；家长可读本生四类记录的调用链，纯管理员不能读学生调用原文。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_trace_owners.py` |
| 建议工具 | Codex |
| 并行组 | L28 |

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
| docs/08 §12 | §12.1.1～§12.1.2（设置），§12.2.1～§12.2.5（隐私和授权），§12.3.1～§12.3.2（单记录追溯） | D8-108、D8-116、D8-137、D8-139 |
| docs/08 §13 | AU-01～AU-04、AU-09～AU-10、AU-13（账号与目录及监护），AU-05～AU-08（凭据），AU-11～AU-12（签署与授权历史），AU-14～AU-16（同意书版本） | D8-109、D8-110、D8-116、D8-106 |
| docs/08 §14.2～§14.4 | AC-01～AC-06（教材册次），AC-07～AC-15（目录），AC-16（预览与提交） | D8-104、D8-105、D8-121 |
| docs/08 §14.5～§14.7 | AC-17～AC-25（版本），AC-26～AC-28（AI 草拟），AC-29～AC-31（审核） | D8-120、D8-123、D8-124 |
| docs/08 §16.2～§16.4 | AI-01～AI-03、AI-05～AI-10（厂商、模型与密钥），AI-11～AI-12（探针），AI-04、AI-13～AI-16（改址与清单） | D8-111、D8-114、D8-115 |
| docs/08 §16.5 | AI-17～AI-22（现行配置与切换），AI-23～AI-24（模板与版本） | D8-117、D8-112 |
| docs/08 §16.6～§16.8 | AI-25～AI-27（统计与日志），AI-28（系统原文），AI-29（队列） | D8-119、D8-137、D8-138 |
| V1.1 范围 | docs/08 §5.2.6（升学期）、§5.3.1～§5.3.4（学习目标）、§8.5.1（知识点图谱）。§12.1 的每日预算与遗忘提醒、§16.1 的 Prompt 编辑随 V1.1 启用 | 后续批次（docs/14 §1.1） |
| docs/06 §7 | 静态检查、单元测试、集成测试、越权与身份验证 | §2.4 通用门槛。D8-101、D8-102、D8-126～D8-128 验证适配、OCR、净化与状态，所有 API 和作业接入 D8-016〈越权测试生成器〉 |
| docs/06 §7 | 作业可靠性（重复执行、接管、旧尝试、重复事件、发布中断恢复） | D8-118、D8-123、D8-127～D8-131、D8-133 |
| docs/06 §7 | 隐私门槛、整档删除与还原演练 | D8-115～D8-116、D8-125～D8-129、D8-137 提供业务用例。D8-128 与 D8-038〈整档删除与删除登记〉、〈备份与还原〉联合验收 |
| docs/06 §7 | 供应链扫描与 SBOM | D8-003〈依赖锁定与发行物审查〉统一负责，D8-101、D8-121、D8-126 沿用审查结果 |

## 5. 第八阶段：后端 B（D8-201～299）— T024

> T024 填写，T027 收口。28 张卡，估算合计 34.0 人日。`mathcheck`（D8-201～204）只依赖工程骨架 D8-001 与依赖锁定 D8-003（D8-204 另依赖 D8-202、D8-203），掌握度纯函数（D8-217）只依赖工程骨架，二者可与本号段其余工作并行。跨号段依赖已由 T027 全部换成卡号。迁移只追加、文件名带卡号，不改已有迁移；并列开工的迁移在合并时再把 `down_revision` 串成一条链。组合根 `app/main.py`、`app/worker.py` 由 D8-001 建立，本号段只在各模块的 `api.py`、`tasks.py`、`subscriptions.py` 声明。静态检查命令以 D8-001 落定的为准，下面各卡只写本卡测试。

**本节预期提供的能力**：〈mathcheck 判分与重算：D8-201、D8-202、D8-203、D8-204〉〈题库与题目版本：D8-205、D8-210〉〈出题与发布校验管线：D8-206、D8-207、D8-208〉〈题目审核、抽检与 Prompt 暂停：D8-209、D8-212〉〈公共题库管理：D8-210、D8-211〉〈练习任务与组题：D8-213〉〈作答与判分：D8-215〉〈改判与重放触发：D8-216、D8-219、D8-222、D8-226〉〈练习回流错题：D8-214〉〈掌握度引擎：D8-217、D8-218〉〈掌握度重放与参数版本：D8-219、D8-222〉〈FSRS 卡片与今日复习：D8-220、D8-221、D8-222〉〈仪表盘与诊断：D8-223、D8-224〉〈周报：D8-225〉〈组卷与 PDF 渲染：D8-227、D8-228〉

#### D8-201 mathcheck 等价答案判分

| 字段 | 内容 |
| --- | --- |
| 模块 | `libs/mathcheck` |
| 估算 | 1.0 人日 |
| 依赖 | D8-001 |
| 允许修改 | `backend/libs/mathcheck/equivalence.py`、`backend/libs/mathcheck/parse.py`、`backend/tests/unit/mathcheck/test_equivalence.py` |
| 依据 | docs/12 §5、§5.1；docs/05 §1.7 |
| 实现要点 | 只把白名单文法得到的语法树映射成 SymPy 对象，禁止对原始字符串调用 `parse_expr`。空白是未作答，不是错误；最终提交的非空非法答案才记错；判分器故障返回可进入 `awaiting_manual` 的失败，不能当成答错。精确值用既约有理数比较，四舍五入在精确值上做、半数远离零。单位只走 docs/12 §5 的白名单，金额的「分」不要解析成时间，也不要另加浮点容差。 |
| 验收标准 | 参数化用例与 docs/12 §5.1 的 EQ01～EQ38 逐条一致（EQ31～EQ38 为 T026 新增的带分数、百分数、比的等价、格式不接受与不等价用例，必须走解析，不能走「无法解析即判错」）。格式不接受返回格式提示，不直接判错。选择题比选项集合，判断题走有限枚举。 |
| 验证命令 | `pytest backend/tests/unit/mathcheck/test_equivalence.py` |
| 建议工具 | Claude |
| 并行组 | L2 |

#### D8-202 mathcheck 数值重算

| 字段 | 内容 |
| --- | --- |
| 模块 | `libs/mathcheck` |
| 估算 | 1.5 人日 |
| 依赖 | D8-001、D8-003 |
| 允许修改 | `backend/libs/mathcheck/numeric.py`、`backend/tests/unit/mathcheck/test_numeric.py` |
| 依据 | docs/12 §4（U02、U03、U06-K02 各行）、§8 三角形面积示例 |
| 实现要点 | 求解器只读题面条件槽，不把模型给出的算式补进题面。除数非零；循环节求解超过 100 次余数、字面量超过 12 位、表达式超过 64 个节点或深度超过 12，都按无法重算返回，不猜答案。分段计费只在题面写明「不足一单位按一单位」时对指定段向上取整。估算题只有估值能支持「够/不够」时才放行。SymPy 由 T022 锁定版本与哈希，本库不另写未锁定依赖。 |
| 验收标准 | 覆盖小数乘除、积与商的近似、循环小数、分段计费临界、进一与去尾、公顷与平方千米进率。零除数、量纲不一致、估算无法支持结论时返回无法重算。docs/12 §8 的三角形示例：3.2×2.5÷2 得到 4 cm² 且唯一对应选项 B；声明 A 或额外 4.0 cm² 选项失败。 |
| 验证命令 | `pytest backend/tests/unit/mathcheck/test_numeric.py` |
| 建议工具 | Claude |
| 并行组 | L3 |

#### D8-203 mathcheck 结构重算

| 字段 | 内容 |
| --- | --- |
| 模块 | `libs/mathcheck` |
| 估算 | 1.5 人日 |
| 依赖 | D8-001、D8-003 |
| 允许修改 | `backend/libs/mathcheck/structure.py`、`backend/tests/unit/mathcheck/test_structure.py` |
| 依据 | docs/12 §4（U05、U06 除 K02、U07、U08 各行） |
| 实现要点 | 字母表达式只接受题面声明的变量、括号、有限常量、加减乘、除以非零常数和模板允许的平方；含变量的分母直接拒收。等式必须有唯一且满足值域的解，并代回原式。面积公式只在底与高的对应关系、分块关系由文字确定时计算，逆求无唯一解则无法重算。概率与植树只接受题面写明的有限结果空间或栽法，开放设计不放行。 |
| 验收标准 | 平行四边形、三角形、梯形、组合图形与不规则图形估计各有正例和「关系无法由文字确定」的反例。等式基本性质、化简代入、用字母表示规律有正例；开放解释、仅列几项的规律题无法重算。可能性与公平性按枚举比较；植树四种栽法与逆求总长可重算。 |
| 验证命令 | `pytest backend/tests/unit/mathcheck/test_structure.py` |
| 建议工具 | Claude |
| 并行组 | L3 |

#### D8-204 mathcheck 四十一知识点边界

| 字段 | 内容 |
| --- | --- |
| 模块 | `libs/mathcheck` |
| 估算 | 1.0 人日 |
| 依赖 | D8-202、D8-203 |
| 允许修改 | `backend/libs/mathcheck/boundary.py`、`backend/tests/unit/mathcheck/test_boundary.py` |
| 依据 | docs/12 §4 整表；docs/10 §5 |
| 实现要点 | 支持边界是一张以知识点完整编号为键的登记，发布管线只问这张登记，不要在业务模块里复制一份「哪些能算」。标不可重算的题返回无法重算，禁止用图形启发式或模型答案顶上。同一知识点下的开放推导、只靠图的条件，即使用了可重算编号，也要拒绝。 |
| 验收标准 | docs/12 §4 的 41 个编号各恰好一条登记，可重算与不可重算与该表一致。不可重算的 11 个编号（U01 三个、U04 五个、U05-K08、U06-K07、S01-K01）调用求解器不得返回数值答案。可重算编号能转到 D8-202 或 D8-203。 |
| 验证命令 | `pytest backend/tests/unit/mathcheck/test_boundary.py` |
| 建议工具 | Codex |
| 并行组 | L4 |

#### D8-205 学生题库与题目版本

| 字段 | 内容 |
| --- | --- |
| 模块 | `generation` |
| 估算 | 1.0 人日 |
| 依赖 | D8-006、D8-015、D8-120 |
| 允许修改 | `backend/app/generation/models.py`、`repository.py`、`service.py`（版本读取）、`contracts.py`、新增 Alembic 迁移（学生题库、出题请求、题位与 `prompt_pauses`）、`backend/tests/integration/generation/test_versions.py` |
| 依据 | docs/07 §12.1～§12.5、§12.9、§12.19；docs/12 §2 |
| 实现要点 | 学生题全部走 `ScopedRepository`。内容版本不可变；任一改动（含解析、知识点、选项顺序）都新版本并使旧校验失效，旧的全通过记录不能发布或打印。读取练习与组卷可用题时，同时核对状态、发布指针和内容摘要。本卡建 `question_embeddings` 表，不计算向量、不调用模型。`prompt_pauses` 只建表，暂停行为在 D8-209、D8-212。 |
| 验收标准 | 改数值、选项、解析或知识点后，旧版本的校验不能使新版本成为 `verified`。并发写入下，针对旧版本的校验不能发布新版本。学生 A 的仓储查询看不到学生 B 的题。未启用 Embedding 时，缺向量不改变题目状态。 |
| 验证命令 | `pytest backend/tests/integration/generation/test_versions.py` |
| 建议工具 | Codex |
| 并行组 | L11 |

#### D8-206 相似度与题库优先

| 字段 | 内容 |
| --- | --- |
| 模块 | `generation` |
| 估算 | 1.0 人日 |
| 依赖 | D8-205 |
| 允许修改 | `backend/app/generation/similarity.py`、`backend/tests/unit/generation/test_similarity.py` |
| 依据 | docs/12 §6、§8「相似度边界」 |
| 实现要点 | 第八阶段只用本地规则：题文 Jaccard 与数值多重集，不调用 Embedding，也不为排序临时算向量。同题判断要规范化空白、全半角和同量纲单位；只改题号、解析或普通计算题干扰项不能消掉重复。结构不完整时不能把疑似重复自动放行。选题只取 `verified` 且摘要一致的最终版，排除原题、已作答（含同题旧版）和本练习已选题；题库够数时模型调用数为 0。 |
| 验收标准 | 同题换标号或等价单位判重复。换数值必须有参与运算的已知量变化，换场景必须换情境类别并保留主知识点。`S_text`、`S_num` 与 docs/12 §6.1 的模式区间各有落在区间内、外的用例。缺原题条件不走「无原题」路径。无原题专项仍做批内、有权题库和该生已做题去重。 |
| 验证命令 | `pytest backend/tests/unit/generation/test_similarity.py` |
| 建议工具 | Claude |
| 并行组 | L12 |

#### D8-207 出题请求与七种模式

| 字段 | 内容 |
| --- | --- |
| 模块 | `generation` |
| 估算 | 1.0 人日 |
| 依赖 | D8-205、D8-206、D8-101、D8-118、D8-019 |
| 允许修改 | `backend/app/generation/tasks.py`、`service.py`（请求与入队）、`schemas.py`、`backend/tests/integration/generation/test_requests.py` |
| 依据 | docs/12 §1、§2.1；docs/05 §2.3 步骤 1～3；docs/09 §5 |
| 实现要点 | 发给 `generate_question` 的只有去标识题文、必要条件、错因类别、知识点白名单、难度、模式和模板。不带学生标识、本地业务 ID、学生答案原文、图片和链接。低置信度错因和未确认的「粗心」不作为输入。需要原题的模式在原题结构无法核验时拒绝并提示改选，不自动换模式。已到难度 1 或 5 时，降难或提难不可用。题量不是 1～5 的整数则拒绝。请求和题位按 docs/07 §12.6～§12.7 幂等，重领不重置重试预算。部分命中只为缺量入队。 |
| 验收标准 | 七种模式 `same_type`、`change_numbers`、`change_context`、`target_cause`、`variant`、`easier`、`harder` 都能入队，桩模型收到的请求不含学生标识。越界题量被拒绝。题库已满足题量时模型调用数为 0。离页后同一请求继续，重领复用已填题位。测试不使用真实 API Key。 |
| 验证命令 | `pytest backend/tests/integration/generation/test_requests.py` |
| 建议工具 | Codex |
| 并行组 | L18 |

#### D8-208 七项发布校验管线

| 字段 | 内容 |
| --- | --- |
| 模块 | `generation` |
| 估算 | 2.0 人日 |
| 依赖 | D8-201、D8-204、D8-206、D8-207、D8-101、D8-019、D8-006 |
| 允许修改 | `backend/app/generation/validation.py`、`tasks.py`（校验作业）、新增 Alembic 迁移（`validation_runs`）、`backend/tests/integration/generation/test_validation.py` |
| 依据 | docs/12 §3、§3.1、§3.2、§8（合格题与版本失效、输入与两层重试、选择题与模型独立性、五上与低置信度）；docs/05 §1.3；docs/07 §12.8、§12.19 |
| 实现要点 | 七项都要落成 `check_code`：`schema_binding`、`independent_review`、`mathcheck`、`choice_uniqueness`、`curriculum_scope`、`kp_mode_match`、`similarity_dedup`。docs/05 §1.3 只写了六项，少了知识点与模式匹配，以实现本卡的七项为准。`verified` 只能由发布事务写入，接口请求体不得带状态或发布指针。审题模型必须与实际生成模型不同，主备切换后也要重新检查。自动重生成最多 2 次，预算按题位持久化，重领和重启不重置。发布事务要再读当前版本摘要，并与 Prompt 暂停串行；暂停中的题即使其余项通过也进 `needs_review`（`prompt_paused`）。冷启动计数经 core 的服务接口递增，不 import `core.models`。本卡已满 2.0 人日；若做超时，把发布事务与 Prompt 暂停串行拆到 D8-209 或新号，不要砍七项失败去向。<br>验证顺序固定：Schema、本地硬性检查与重算、独立审题、范围与知识点模式、相似度。重生成预算耗尽时保留最近合法草稿与失败原因，不再对旧草稿重复复验。 |
| 验收标准 | 七项各有通过和失败用例，失败去向与 docs/12 §3 的表一致（可重生成或 `needs_review`，不得直接给学生）。单选 0 个或 2 个正确、多选集合不符或选项不可判定，都失败。无独立审题模型不能发布。始终没有合法草稿为 `gen_failed`；可审草稿连续失败转为 `needs_review`。二次方程拒绝，已学范围内的平方简写允许。家长认可无法重算的题不能在本卡被发布。图上独有的条件不能靠模型算式通过。测试只用桩模型。 |
| 验证命令 | `pytest backend/tests/integration/generation/test_validation.py` |
| 建议工具 | Claude |
| 并行组 | L19 |

#### D8-209 学生题审核、抽检与下架

| 字段 | 内容 |
| --- | --- |
| 模块 | `generation` |
| 估算 | 1.0 人日 |
| 依赖 | D8-208、D8-009、D8-018 |
| 允许修改 | `backend/app/generation/api.py`（§7.5 路由）、`service.py`（审核与抽检）、新增 Alembic 迁移（`question_reviews`、`sampling_audits`）、`backend/tests/integration/generation/test_review.py` |
| 依据 | docs/08 §7.5.1～§7.5.4；docs/12 §7、§8「家长复审」「下架与恢复」；docs/05 §2.3 步骤 7～8 |
| 实现要点 | 家长认可或改写数学题只回到 `validating`，不能直达 `verified`。抽检判错、该版本下架、暂停同一 `generate_question` Prompt、写审计，放在同一事务。抽检序号用内容版本与配置的 SHA-256 前 64 位和阈值比较，不用随机数；冷启动前 50 道全抽，同一道题重复验证不占名额。过期版本的确认必须拒绝。下架发布 `generation.QuestionRetired`，按受影响学生拆事件。已经 `retired` 的记录保持终态，修改后的内容是新候选。 |
| 验收标准 | docs/08 §7.5.1～§7.5.4 的权限、幂等和错误码按契约测试。家长认可无法重算的题仍不能发布；改写成可重算并走完 D8-208 后才能 `verified`。第 50 道冷启动必抽，第 51 道按 `R_sample`。并发和重领不重复登记抽检。暂停生效前已在校验中的同 Prompt 题，在发布写入时若其余项通过，必须进 `needs_review` 并记下 `prompt_paused`。下架后的版本不能再被练习或打印读取。 |
| 验证命令 | `pytest backend/tests/integration/generation/test_review.py` |
| 建议工具 | Codex |
| 并行组 | L20 |

#### D8-210 公共题库录入、导入与配图

| 字段 | 内容 |
| --- | --- |
| 模块 | `generation` |
| 估算 | 1.5 人日 |
| 依赖 | D8-204、D8-006、D8-026、D8-120 |
| 允许修改 | `backend/app/generation/public_models.py`、`public_api.py`、`public_service.py`、新增 Alembic 迁移（`public_question_*` 与 `public_question_figures`）、`backend/tests/integration/generation/test_public_crud.py`、`backend/tests/authz/test_public_questions.py` |
| 依据 | docs/07 §12.12～§12.16、§12.20；docs/08 §15.1～§15.3 的 AQ-01～AQ-03、§15.5 的 AQ-08、AQ-09、AQ-15 |
| 实现要点 | 管理端只碰公共题库，不设学生 AI 题的逐条读写。请求模型里不能出现 `state`、`verified_version_id`、`verified_run_no`、`result`。创建后是 `validating` 并起第 1 轮校验，本卡不把题写成 `verified`。`CHN`、`ENG` 返回 `SUBJECT_NOT_ENABLED`。导入任一行有错则整批不写。配图只进 `system/` 前缀，重新编码去掉 EXIF；AQ-15 与学生 `/files` 不是同一条读取路径。完全重复不阻断保存，交给校验项。 |
| 验收标准 | AQ-01、AQ-02、AQ-03、AQ-08、AQ-09、AQ-15 可调用，非管理员 403。响应不含学生标识和学生作答。同一文件摘要返回同一个 `figure_id`。孤立配图超过 7 天且未被版本引用时可由清理任务收掉（本卡提供查询条件，调度登记到 D8-019〈作业框架与租约〉）。OpenAPI 模型测试断言没有发布指针字段。 |
| 验证命令 | `pytest backend/tests/integration/generation/test_public_crud.py backend/tests/authz/test_public_questions.py` |
| 建议工具 | Codex |
| 并行组 | L11 |

#### D8-211 公共题审核与校验轮次

| 字段 | 内容 |
| --- | --- |
| 模块 | `generation` |
| 估算 | 1.0 人日 |
| 依赖 | D8-208、D8-210、D8-009 |
| 允许修改 | `backend/app/generation/public_api.py`（审核与轮次）、`public_validation.py`、新增 Alembic 迁移（`public_validation_runs`、`public_question_reviews`）、`backend/tests/integration/generation/test_public_validation.py` |
| 依据 | docs/07 §12.17～§12.19；docs/08 §15.3 的 AQ-04～AQ-05、§15.4 的 AQ-06～AQ-07；docs/12 §3.1 |
| 实现要点 | `approve` 和 `edit` 只回到 `validating` 并新起一轮。`edit` 已发布题时同事务清掉发布指针。`retire` 必须带页面上看到的 `before_version_no`。公共题没有 AI 审题，`independent_review` 用模板约束和管理员录入证据，不调用模型，也没有自动重生成。已 `verified` 的题要重验只能走 `edit`，不能对旧版本再开一轮。同一版本已有未完成轮次时 AQ-07 复用该轮。 |
| 验收标准 | AQ-04～AQ-07 的四种动作只在 docs/08 §15.3 允许的状态下成功，其余返回 `QUESTION_STATE_INVALID` 且带 `allowed_actions`。七项 `check_code` 与学生题相同，但失败动作只有 `needs_review`。没有任何测试路径用接口直接把公共题写成 `verified`；通过全部适用项后仍由 D8-208 的发布事务落状态。 |
| 验证命令 | `pytest backend/tests/integration/generation/test_public_validation.py` |
| 建议工具 | Claude |
| 并行组 | L20 |

#### D8-212 Prompt 暂停恢复与质量聚合

| 字段 | 内容 |
| --- | --- |
| 模块 | `generation` |
| 估算 | 1.0 人日 |
| 依赖 | D8-208、D8-209、D8-009、D8-018 |
| 允许修改 | `backend/app/generation/admin_prompt.py`、`backend/tests/integration/generation/test_prompt_pause.py` |
| 依据 | docs/08 §15.6～§15.8 的 AQ-10～AQ-14；docs/12 §7；docs/09 §6 |
| 实现要点 | 管理员暂停不影响已经 `verified` 的题，那些题只通过抽检下架才变。恢复必须有 `review_note` 且 `acknowledge=true`，并给每个受影响学生登记重验，没有「不重验」的选项。重验后仍要跑完全部校验，不能直达 `verified`。AQ-13 只返回计数和配置，不返回题目内容、题目 ID 和学生 UUID。A 阶段只有 `generate_question` 的 Prompt 版本可暂停。切换场景所用模板走 D8-112〈厂商、模型与 Prompt 版本管理〉，本卡不实现 `prompt-switch`。 |
| 验收标准 | AQ-10～AQ-14 的幂等与错误码按契约测试：已暂停再暂停 `changed=false`，未恢复就重验返回 `PROMPT_STILL_PAUSED`。恢复事件的幂等键重复投递只处理一次。聚合响应的静态测试禁止学生内容列。`held_question_count` 只是计数，接口不返回这些题的 ID。 |
| 验证命令 | `pytest backend/tests/integration/generation/test_prompt_pause.py` |
| 建议工具 | Codex |
| 并行组 | L21 |

#### D8-213 练习任务与组题

| 字段 | 内容 |
| --- | --- |
| 模块 | `practice` |
| 估算 | 1.0 人日 |
| 依赖 | D8-206、D8-207、D8-131、D8-108、D8-019 |
| 允许修改 | `backend/app/practice/api.py`（§7.2）、`contracts.py`、`service.py`（任务与题位）、`tasks.py`（每日巩固与过期）、新增 Alembic 迁移（`practice_tasks`、`practice_slots`）、`backend/tests/integration/practice/test_tasks.py` |
| 依据 | docs/07 §7.0～§7.3、§7.8；docs/08 §7.2；docs/05 §1.6、§2.4 步骤 1～2、§3 |
| 实现要点 | `POST` 只接受 `special`、`similar`、`parent_assigned`。今日复习和每日巩固不是这个接口创建的：巩固由 04:00 前的定时任务按家长设置组题，今日复习由 D8-221 领取。组题只读 `verified` 最终版或家长已确认的原错题。题位一旦写入 `question_version_id` 就不再改。零题取消时发布 `practice.TaskCancelled` 并给出家长待办，部分题量以 `partially_ready` 再转入 `ready` 并提示实际题数。04:00 把跨日未开始的 `ready` 标 `expired`。学生开始后才能拿到题面；监护人可读选题依据和参考解析，生成中的题位只回进度。 |
| 验收标准 | docs/08 §7.2.1～§7.2.4 的状态码、幂等和错误码按契约测试。举一反三默认 2 道、超过 5 道拒绝。题库全中时返回 201 且无模型调用；需要生成时返回 202。同一 Idempotency-Key 不产生第二份任务。学生不能读到未 `verified` 的题面。每日巩固同一学生同一天只有一份。 |
| 验证命令 | `pytest backend/tests/integration/practice/test_tasks.py` |
| 建议工具 | Codex |
| 并行组 | L21 |

#### D8-214 练习回流错题

| 字段 | 内容 |
| --- | --- |
| 模块 | `practice` |
| 估算 | 1.0 人日 |
| 依赖 | D8-209、D8-132、D8-113、D8-006、D8-018 |
| 允许修改 | `backend/app/practice/backflow.py`、`contracts.py`、`subscriptions.py`、`backend/tests/integration/practice/test_backflow.py` |
| 依据 | docs/07 §7.9、§8.4；docs/05 §2.5 步骤 3；docs/11 §2.1、§7.2 |
| 实现要点 | 回流错题的关联在 `mistakes` 一侧，以 `source_answer_record_id` 为幂等键，`practice` 不保存错题 ID，也不给这条关联加跨模块外键。同一小问始终至多一条。判错改对时，`active` 和 `mastered` 都改为 `revoked`（docs/05 §1.2 尚未写 `mastered → revoked`，本卡按 docs/07 §7.9）。改回错时恢复同一条，不新建第二条。回流的首条错误事件 `is_mastery_source=false`，不另写掌握度证据。`source_mistake_id` 非空的原错题题位答错不再回流第二条，只作为原卡片的 Again。指向其他错题的题位答错仍回流新错题。订阅 `generation.QuestionRetired` 与 `ai.CallMetadataMissing` 后，在同一事务撤销回流（下架不因题目恢复而自动恢复）并发布 `practice.AnswerValidityChanged`，契约在 `practice/contracts.py`。 |
| 验收标准 | 错 → 对 → 错 之后回流记录仍是一条，最终状态与最后一次判分一致。原错题题位答错不新增错题。非原错题的复习题位答错会新增一条，并保留原卡片的复习输入。下架后该小问的回流错题为 `revoked`，且发出一条 `AnswerValidityChanged`，载荷能让证据 `source_valid=false`。调用元数据丢失同样发该事件，原因是判分来源失效。重复调用创建接口不增加行数，重复投递下架事件不发第二件有效性事件。 R7：同一题两小问一对一错，只有小问 2 回流一条错题，小问 1 不回流，两个知识点互不影响。 |
| 验证命令 | `pytest backend/tests/integration/practice/test_backflow.py` |
| 建议工具 | Codex |
| 并行组 | L22 |

#### D8-215 作答、提示、过程照片与交卷判分

| 字段 | 内容 |
| --- | --- |
| 模块 | `practice` |
| 估算 | 1.5 人日 |
| 依赖 | D8-201、D8-213、D8-214、D8-026、D8-019 |
| 允许修改 | `backend/app/practice/api.py`（§7.3、§7.4.1）、`contracts.py`、`grading.py`、新增 Alembic 迁移（`answer_records`、`grading_records`、`hint_usages`、`answer_photos`）、`backend/tests/integration/practice/test_grading.py` |
| 依据 | docs/07 §7.0、§7.4～§7.8、§8.4；docs/08 §7.3、§7.4.1；docs/05 §1.6、§1.7、§2.4 步骤 3～6、8；docs/12 §5 |
| 实现要点 | 判分追加新行，不改旧的 `grading_records`；用过第 3 级提示时结果是 `answer_viewed`，即使填写是对的或看完后留空。先写提示记录再返回内容，第 3 级必须已确认。过程照只接受计算题和应用题，去掉 EXIF 后本地保存，A 阶段不调用视觉模型和 `image_gate`。客户端时间夹在开始时间与服务端收到时间之间，同一任务只接受一次交卷。已判分（含看答案）与交卷在同一事务发布 `practice.AnswerGraded`、`practice.TaskSubmitted`，契约在 `practice/contracts.py`，载荷带 docs/07 §8.5 的快照；未作答不发 `AnswerGraded`、不回流，答错调用 D8-214。学生在结果页只能看到已结算且有效小问的答案和解析，用时只存储、不参与对错。 |
| 验收标准 | docs/08 §7.3.1～§7.3.5、§7.4.1 按契约测试。同一题位并发交卷只产生一组判分。EQ01 的 `0.5` 与 `1/2` 在交卷路径上判对。看答案的 `AnswerGraded` 载荷含快照且结果为 `answer_viewed`；未作答不发该事件；交卷同时有一条 `TaskSubmitted`。过程照测试断言桩模型收到 0 个请求。超期未交的进行中任务变为 `abandoned`，已答小问仍结算，未答为未作答。判分器故障进入 `awaiting_manual`，不写成答错。 EQ32、EQ34、EQ37、EQ38 在作答中返回格式提示、不立即判错；最终交卷时非空非法答案才判错，空白按未作答。 |
| 验证命令 | `pytest backend/tests/integration/practice/test_grading.py` |
| 建议工具 | Claude |
| 并行组 | L23 |

#### D8-216 改判入口

| 字段 | 内容 |
| --- | --- |
| 模块 | `practice` |
| 估算 | 1.0 人日 |
| 依赖 | D8-214、D8-215、D8-009、D8-018 |
| 允许修改 | `backend/app/practice/api.py`（§7.4.2）、`contracts.py`、`service.py`（改判）、`backend/tests/integration/practice/test_regrade.py` |
| 依据 | docs/08 §7.4.2；docs/05 §2.5 步骤 1～2；docs/07 §7.5、§8.4 |
| 实现要点 | 改判只追加人工判分行、增加作答修订、写审计，并调用 D8-214 处理回流。本卡不写掌握度分数、状态或 FSRS 到期日，只在同一事务发出 `practice.AnswerCorrected`，载荷带 docs/07 §8.5 的快照。相同判定的重复提交直接返回当前结果。请求体不能携带新的掌握度或卡片字段。步骤诊断确认是 V1.1（docs/08 §7.4.3），本卡路由返回 `FEATURE_UNAVAILABLE`，不调用模型。 |
| 验收标准 | docs/08 §7.4.2 仅监护人可调用。错改对、对改错各触发一次回流协作，且 `student_kp_mastery` 在本请求的事务里不变。`AnswerCorrected` 载荷含快照字段。同一 Idempotency-Key 与同值更正不增加判分行、不重复发事件。学生调用返回 403。V1.1 的步骤诊断确认端点不存在可用实现。 |
| 验证命令 | `pytest backend/tests/integration/practice/test_regrade.py` |
| 建议工具 | Codex |
| 并行组 | L24 |

#### D8-217 掌握度纯函数

| 字段 | 内容 |
| --- | --- |
| 模块 | `mastery` |
| 估算 | 2.0 人日 |
| 依赖 | D8-001 |
| 允许修改 | `backend/app/mastery/engine.py`、`backend/tests/regression/mastery/test_engine.py` |
| 依据 | docs/11 §1～§6、§11.1、§12.0～§12.2 |
| 实现要点 | 分数只由证据序列、参数版本和知识点难度决定，函数不读当前时间（可信度的 `as_of` 是显式参数）、不读耗时、不调用 AI。答错取 `min(P, 带学习转移的后验)`，概率夹在 0.01 与 0.99。状态用 `score = floor(100×P+0.5)` 的整数判断，不用原始 P。同日判重按小问作答组，不按知识点；答错不受当日去重。看答案清掉连续独立正确，但不增加 `n_valid`。`composite` 与 docs/11 §10 的公式不进入本函数。参数常量以 `mastery-20261204-1` 为键，改数值必须新版本，本卡不改这组数。本卡已满 2.0 人日；若回归写超时，协同编号只留 P 给调用方，不把落库拆进本卡。 |
| 验收标准 | 主责 docs/11 §12.1 的 R1～R7、R10～R14、R17～R19、R23～R25：`P` 对照 §12.2，绝对误差不超过 1e-9，`score` 与 `assessed_status` 相等。协同只断言 §5.1 对照表中的 P、不落库：R8、R9、R16、R20、R22、R26、R36、R37。R10 修改 `duration_sec` 后分数、状态、可信度不变。不负责 R15、R21、R27～R35、R38～R40。单次作答不能得到 `proficient`（R1）。 |
| 验证命令 | `pytest backend/tests/regression/mastery/test_engine.py` |
| 建议工具 | Claude |
| 并行组 | L2 |

#### D8-218 证据快照与掌握度读取

| 字段 | 内容 |
| --- | --- |
| 模块 | `mastery` |
| 估算 | 1.0 人日 |
| 依赖 | D8-214、D8-215、D8-217、D8-006、D8-015、D8-120、D8-018 |
| 允许修改 | `backend/app/mastery/models.py`、`repository.py`、`api.py`（§8.4.1～§8.4.4）、`subscriptions.py`（证据创建）、新增 Alembic 迁移（`mastery_evidence`、`student_kp_mastery`、`mastery_snapshots`）、`backend/tests/integration/mastery/test_evidence.py` |
| 依据 | docs/07 §8.4～§8.7、§8.10；docs/08 §8.1、§8.4.1～§8.4.4；docs/11 §2 |
| 实现要点 | `mastery` 不 import `ai`、`practice`、`mistakes`；证据只从事件载荷里的快照创建，不回表补字段。错题证据只订阅 `MistakeConfirmed`、`MistakeCorrected`、`MistakeEvidenceWithdrawn`；练习证据订阅 `AnswerGraded`（按题目版本每个知识点建一行，看答案 `w=0`）和 `AnswerValidityChanged`（`source_valid=false` 并保留行）。练习证据 ID 是 `(answer_record_id, kp_code)`，错题证据 ID 用错误事件 ID；`is_mastery_source=false` 的回流事件不建证据。数值列用 `double precision`，失效证据保留行，原始输出过期不改 `trace_ok`。教学进度变化不写库，读取时把未到进度显示成 `unlearned`。学生端把 `not_mastered`/`weak` 显示成「需要加油」，不要把内部状态名直接给学生。D8-215、D8-214 未合并时用契约替身投递，合并后再接真实事件。 |
| 验收标准 | docs/08 §8.4.1～§8.4.4 按学生隔离。主责 R9、R16、R37。未作答不产生证据行。契约替身投递看答案的 `AnswerGraded` 后产生 `w=0` 的证据；投递 `AnswerValidityChanged` 后证据失效但不删行。确认记录还在但调用元数据被删时 `trace_ok=false`。原始输出标记过期后分数不变。另一学生的证据接口返回 404 或空，不返回行。 R16：知识点所在单元晚于学生当前教学进度时，读取显示 `unlearned` 且不进排行；进度推进到该单元后显示实际状态，期间不重放、分数不变。 |
| 验证命令 | `pytest backend/tests/integration/mastery/test_evidence.py` |
| 建议工具 | Codex |
| 并行组 | L24 |

#### D8-219 掌握度重放与参数版本

| 字段 | 内容 |
| --- | --- |
| 模块 | `mastery` |
| 估算 | 1.5 人日 |
| 依赖 | D8-218、D8-019、D8-020、D8-018、D8-120 |
| 允许修改 | `backend/app/mastery/replay.py`、`api.py`（§8.4.5）、`tasks.py`、新增 Alembic 迁移（`mastery_param_versions`、`mastery_param_rollouts`、`mastery_corrections`）、`backend/tests/integration/mastery/test_replay.py` |
| 依据 | docs/07 §8.2、§8.3、§8.8、§8.9；docs/08 §8.4.5；docs/11 §8、§11 |
| 实现要点 | 人工更正只改证据和 `mastery_corrections`，分数只由重放或增量写出；本卡订阅 `AnswerCorrected`。增量仅当新证据晚于该知识点最后一条、且晚于作答组里已有的全部作答；否则整组知识点重放。摘要包含 `same_day_dup` 和 `w`，避免同组其他作答变了却被跳过。从头重放，读证据不读原始输出。参数切换保留旧快照，曲线标注不靠相邻快照的知识点版本差异。提交必须走 D8-222 的租约栅栏；本卡单测注入假租约，真正的并发拒绝在 D8-222。<br>家长端“改小问知识点”入口 V1.0-a 不做（docs/08 无对应路由）；R36 ② 只测 `mastery.service` 接口（假设 A6，见 §10.5）。 |
| 验收标准 | 主责 R8、R15、R20、R22、R26、R36。R8：同一更正重复提交时摘要不变；错 → 对 → 错 的最终分数等于直接输入最终证据。R15：乱序补录与按时间重放相同。R22：逐条增量与一次重放的状态和快照逐位相同。R36：改绑或补录更早同日作答后，同组知识点全部重放。docs/08 没有「改小问知识点」的端点，R36 ② 直接调用 `mastery.service`，家长入口不在本号段。更正接口不接受调用方传入的分数。切换测试参数版本后两套快照都在。 |
| 验证命令 | `pytest backend/tests/integration/mastery/test_replay.py` |
| 建议工具 | Claude |
| 并行组 | L25 |

#### D8-220 FSRS 卡片推导

| 字段 | 内容 |
| --- | --- |
| 模块 | `review` |
| 估算 | 1.5 人日 |
| 依赖 | D8-214、D8-215、D8-217、D8-131、D8-019、D8-020、D8-003 |
| 允许修改 | `backend/app/review/derive.py`、`models.py`、`tasks.py`、新增 Alembic 迁移（`review_cards`、`review_logs`）、`backend/tests/regression/review/test_fsrs.py` |
| 依据 | docs/07 §9.2、§9.3、§9.7、§9.8；docs/11 §7 |
| 实现要点 | 一张有效错题一张卡片，知识点不建卡。评级、连续次数和到期日在收到 `AnswerGraded`、`AnswerCorrected` 或 `AnswerValidityChanged` 后，从当前有效作答重推，不沿用旧日志；日志在同一事务里整段替换。绑定看题位上的 `target_mistake_id`，不看题目由哪道错题生成；建卡事件和建卡当天的作答都不是复习。同一天多个小问取最差结果，当天只取第一次。Easy 用连续独立正确不少于 3，不用耗时；看答案不把 `mastered` 打回 `active`，答错才回去。`py-fsrs` 关闭抖动、学习步长为空、间隔上限 120 天。`active`/`mastered` 经 `mistakes.service` 同事务写入，`revoked` 与 `discarded` 不由本函数决定。重复拍入不额外记 `Again`（决策 0022 第 1 条），卡片复习序列只按绑定题位的有效复习结果推导。 |
| 验收标准 | R21、R28～R31、R33～R35、R39 的评级序列、错题状态和连续次数符合 docs/11 §12.1。同一输入推导两次，到期日相同；同一前态下 Easy 的间隔不短于 Good。锁定 `fsrs` 版本后把这些用例的到期日写进测试快照，版本不变时逐位一致。R39：题被复用到错题 B 的题位时，错题 A 的卡片不变。建卡事件无效时卡片停止排期并保留记录。 |
| 验证命令 | `pytest backend/tests/regression/review/test_fsrs.py` |
| 建议工具 | Claude |
| 并行组 | L24 |

#### D8-221 今日复习清单

| 字段 | 内容 |
| --- | --- |
| 模块 | `review` |
| 估算 | 1.0 人日 |
| 依赖 | D8-213、D8-218、D8-220、D8-019 |
| 允许修改 | `backend/app/review/api.py`、`daily.py`、`tasks.py`（04:00 清单）、新增 Alembic 迁移（`daily_review_lists`、`daily_review_items`）、`backend/tests/integration/review/test_daily.py` |
| 依据 | docs/07 §9.4～§9.6；docs/08 §9.1～§9.2；docs/11 §9；docs/05 §3 |
| 实现要点 | 清单每天 04:00 前生成一份，不是实时查询。知识点入选不看可信度门槛，薄弱点排行才看。生成后新变薄弱或新到期的项不追加，次日再判断。读取和开始时只对尚未开始的项做失效；已经开始的项只按完成规则结算。失效不计入完成，也不进任务完成率分母。`GET .../today` 会把失效项写库，响应禁止缓存，并按 docs/08 §9.2.1 做同源校验。未来日期不在本卡，V1.1 的学习计划端点返回 `FEATURE_UNAVAILABLE`。完成信号只来自复习日志或任务进入判分；`practice.TaskCancelled` 是失效信号（该项失效、不计入完成率分母），不是完成信号；不要在清单里重算 BKT。 |
| 验收标准 | docs/08 §9.2.1、§9.2.2 按契约测试。R32：完成后仍是 `weak` 的知识点当天不再出现，次日若仍薄弱则重新入选。R40：清单生成后错题被撤销，再次读取时该项为已失效，完成率和分母都不计它。已开始项在交卷前不会因分数变化被标失效。非同源的今日清单请求被拒绝。 练习任务被取消后，对应项变为已失效，完成率与分母都不计它，也不记为完成。 |
| 验证命令 | `pytest backend/tests/integration/review/test_daily.py` |
| 建议工具 | Codex |
| 并行组 | L25 |

#### D8-222 掌握度与复习卡片的租约栅栏

| 字段 | 内容 |
| --- | --- |
| 模块 | `mastery`、`review` |
| 估算 | 1.0 人日 |
| 依赖 | D8-219、D8-220、D8-019、D8-020 |
| 允许修改 | `backend/app/mastery/lease.py`、`backend/app/review/lease.py`、`backend/tests/integration/mastery/test_lease.py`、`backend/tests/integration/review/test_lease.py` |
| 依据 | docs/06 §3.4「掌握度与复习卡片的租约与版本校验」；docs/11 §7.5、§8.3 |
| 实现要点 | 掌握度键是 `mastery:{student_id}:{kp_code}`，卡片键是 `review:{student_id}:{mistake_id}`。先原子认领并递增该键自己的 `fence`，再读输入。两个不同作业 ID 仍抢同一业务键。提交前在同一事务里核对未过期的 `fence`、作业 `attempt` 和输入版本；任一不符就整笔放弃并按最新输入重排。证据、作答和错题的写事务必须更新对应输入版本，不能只比较第一次读到的行。本卡不替换 T022 的通用作业租约，只接上这两类业务键。 |
| 验收标准 | R27：同一知识点上「新证据」和「改判」两种顺序的最终状态与一次重放相同，没有交错写入。R38：卡片推导在锁外读到旧修订号后不能覆盖撤销，写入被拒绝并重排，最终卡片停止排期。模拟租约过期后，旧 `attempt` 的提交影响行数为 0。同步屏障测试能复现「先撤回、后提交」和「先提交、后撤回」。 |
| 验证命令 | `pytest backend/tests/integration/mastery/test_lease.py backend/tests/integration/review/test_lease.py` |
| 建议工具 | Claude |
| 并行组 | L26 |

#### D8-223 诊断

| 字段 | 内容 |
| --- | --- |
| 模块 | `report` |
| 估算 | 1.0 人日 |
| 依赖 | D8-218、D8-131、D8-006 |
| 允许修改 | `backend/app/report/diagnoses.py`、`api.py`（§10.2.3）、新增 Alembic 迁移（`diagnoses`、`diagnosis_evidence`）、`backend/tests/integration/report/test_diagnoses.py` |
| 依据 | docs/07 §13.2、§13.3；docs/08 §10.2.3；docs/11 §5.4、§9；docs/05 §2.8 |
| 实现要点 | A 阶段诊断由确定性规则写入：薄弱点使用已学、可信度达标的 `not_mastered`/`weak`，每条事实必须带同生证据。带 `maybe_not_learned` 的知识点可以进排行，文案写「可能未学过」，禁止出现「遗忘」。无证据的句子丢掉，不调用模型补写。建议动作只生成 `start_practice` 或 `print` 的参数，链路由服务端拼。docs/11 §10 的前置缺失、遗忘诊断、重复错误模式和学习画像不实现，对应 V1.1 路由返回 `FEATURE_UNAVAILABLE`。 |
| 验收标准 | docs/08 §10.2.3 只返回当前有效诊断，学生隔离。可信度低于 0.5 的知识点不进薄弱事实。样本为 0 时不产生假的 AI 结论，桩模型收到 0 个请求。每条返回的诊断至少有一条同生证据，证据不属于该学生时整条不写入。 |
| 验证命令 | `pytest backend/tests/integration/report/test_diagnoses.py` |
| 建议工具 | Codex |
| 并行组 | L25 |

#### D8-224 家长待办与仪表盘

| 字段 | 内容 |
| --- | --- |
| 模块 | `report` |
| 估算 | 1.0 人日 |
| 依赖 | D8-209、D8-213、D8-218、D8-221、D8-223、D8-133、D8-124 |
| 允许修改 | `backend/app/report/dashboard.py`、`api.py`（§10.2.1、§10.2.2）、`backend/tests/integration/report/test_dashboard.py` |
| 依据 | docs/08 §10.1、§10.2.1、§10.2.2；docs/05 §2.8 步骤 1～2；docs/11 §9 |
| 实现要点 | 待办和仪表盘是读模型，不新建事实表，也不在请求里调用模型。学习时间按 `answer_record_id` 去重，复习作答只计一次。掌握率的分母是查询范围内已学且已评估的知识点。薄弱点用可信度门槛，今日复习完成率用 D8-221 的口径，两者不要混用。`latest_recommendations` 只读取已落库且仍有效的诊断；文档没有指定单独的推荐作业，本卡不临时生成。待办里的识别候选数和失败任务数分列，不把一道作业和它的子题加在一起。下钻链接只用 docs/08 §10.1 的四种 `target`。<br>`latest_recommendations` 只读已落库且仍有效的 `diagnoses`，不新增写入方（假设 A7，见 §10.5）。 |
| 验收标准 | docs/08 §10.2.1、§10.2.2 按契约测试，监护人可调用，学生调用待办被拒绝。零练习时掌握率和完成率按文档为空或零分母为空，不报错。同一小问关联两个知识点时，学习时间仍按作答计一次。仪表盘请求期间桩模型收到 0 个请求。另一学生的计数不会混入。 |
| 验证命令 | `pytest backend/tests/integration/report/test_dashboard.py` |
| 建议工具 | Codex |
| 并行组 | L26 |

#### D8-225 周报与数据已更新标记

| 字段 | 内容 |
| --- | --- |
| 模块 | `report` |
| 估算 | 1.5 人日 |
| 依赖 | D8-223、D8-224、D8-101、D8-108、D8-019、D8-303 |
| 允许修改 | `backend/app/report/weekly.py`、`api.py`（§10.3）、`tasks.py`、新增 Alembic 迁移（`reports`）、`backend/tests/integration/report/test_weekly.py` |
| 依据 | docs/07 §13.1；docs/08 §10.3；docs/05 §2.5 步骤 7、§2.8 步骤 3～5、§3；docs/09 §5 |
| 实现要点 | 先固定统计快照和证据代号，再决定是否调用 `write_report`。发给模型的是净化后的统计和本次请求的证据代号，持久 ID 留在服务端映射，请求里没有学生标识。本周 0 次练习只发布统计版，调用数为 0。模型失败时先发布统计和规则建议，沿用仍有效的快照重试补写。学生版正文走 T025 的适龄词表，出现分数、排名或负面评价则丢弃该段或改用模板。已发布正文不覆盖；证据被改判后只写 `data_changed_at`，重生成是新版本。定时时刻读家长设置，默认上海周日 20:00。V1.1 的画像和扩展报告返回 `FEATURE_UNAVAILABLE`。 |
| 验收标准 | docs/08 §10.3.1～§10.3.3 按契约测试。无证据或引用了不存在证据的模型输出被丢弃。学生视图看不到家长版统计里的原始诊断。重复的定时触发不产生同一周期的第二份同一版本。改判后旧报告正文不变，且 `data_changed_at` 非空。测试不使用真实 API Key。 |
| 验证命令 | `pytest backend/tests/integration/report/test_weekly.py` |
| 建议工具 | Claude |
| 并行组 | L27 |

#### D8-226 改判、重放、卡片与报告标记

| 字段 | 内容 |
| --- | --- |
| 模块 | `practice`、`mastery`、`review`、`report` |
| 估算 | 1.0 人日 |
| 依赖 | D8-214、D8-215、D8-216、D8-218、D8-219、D8-220、D8-222、D8-225 |
| 允许修改 | `backend/tests/integration/chain/test_regrade_replay.py` |
| 依据 | docs/05 §2.5；docs/11 §8.1 |
| 实现要点 | 本卡不新增业务入口，只把已有服务串成一条可重复的链路。断言写在最终证据、卡片和报告标记上，不接受测试里手改分数。并发的新练习提交必须和重放串行，两种到达顺序的掌握度与一次重放相同。前置卡未合并时用事件契约替身先跑通，合并后再换真实实现。 |
| 验收标准 | 同一小问错 → 对 → 错：回流错题始终一条且最终为 `active`；受影响知识点的分数等于最终证据的重放；绑定卡片的评级和到期日与直接输入最终结果的推导相同；该时段已发布周报正文不变且标上数据已更新。题目下架后相关证据退出计算并触发同一链路。重复投递同一改判事件，行数和分数不变。链路期间桩模型可以收到周报重试，但不得收到改判本身触发的出题或识图请求。 |
| 验证命令 | `pytest backend/tests/integration/chain/test_regrade_replay.py` |
| 建议工具 | Claude |
| 并行组 | L28 |

#### D8-227 组卷与预览

| 字段 | 内容 |
| --- | --- |
| 模块 | `printing` |
| 估算 | 1.0 人日 |
| 依赖 | D8-205、D8-211、D8-132、D8-026 |
| 允许修改 | `backend/app/printing/api.py`（§11.2.1～§11.2.4）、`eligibility.py`、新增 Alembic 迁移（`print_jobs`、`print_job_items`）、`backend/tests/integration/printing/test_draft.py` |
| 依据 | docs/07 §14.1、§14.2；docs/08 §11.1、§11.2.1～§11.2.4；docs/05 §2.7；docs/06 §2.2 |
| 实现要点 | docs/06 §2.2 不允许 `printing` 依赖 `practice`。在依赖表改动前，本模块不 import `practice`，只接受题目版本或错题 ID；`practice_task_id` 由调用方（组合根的应用服务）先展开成题目版本或错题 ID，再传入本模块（假设 A4，见 §10.5）。选题时题库和 AI 题必须是当前 `verified` 最终版；原错题必须 `active` 或 `mastered`、家长已确认且确认修订等于内容修订。练习回流按所关联原题的当前资格，不按回流错题自己的确认状态。未确认的错题留在候选里并置灰，带上确认入口。预览时再次核对资格，失效项标原因并阻止把旧卷当成可导出。裁剪模式只用已遮挡的题目区域。编辑题单使 `revision` 增加，旧工件立即失效。 |
| 验收标准 | docs/08 §11.2.1、§11.2.1A、§11.2.2、§11.2.3、§11.2.4 按契约测试。未确认错题不能进入草稿题单。下架发生在预览之前时，该项为失效且渲染接口不会被本卡标成就绪。学生调用返回 403。另一学生的题目版本不能写入本生卷。 |
| 验证命令 | `pytest backend/tests/integration/printing/test_draft.py` |
| 建议工具 | Codex |
| 并行组 | L22 |

#### D8-228 PDF 渲染与下载

| 字段 | 内容 |
| --- | --- |
| 模块 | `printing` |
| 估算 | 1.5 人日 |
| 依赖 | D8-227、D8-019、D8-021、D8-026、D8-027、D8-002、D8-304 |
| 允许修改 | `backend/app/printing/render.py`、`tasks.py`、新增 Alembic 迁移（`artifacts`）、`backend/tests/integration/printing/test_render.py` |
| 依据 | docs/07 §14.3、§14.4；docs/08 §11.2.5、§11.2.6；docs/06 §3.4 文件发布与 `worker-render`；决策 0017 |
| 实现要点 | PDF 只用无头 Chromium，并且只跑在 `worker-render`。公式 HTML 复用前端 `math-render`，不在 Python 里再实现一套 KaTeX。渲染走两阶段：尝试目录、栅栏事务写入 `publishing`、再改名，`artifact_ready` 之后才签发下载凭证。`publishing` 租约过期时，有最终文件就只补就绪，只有暂存就继续改名，两处都没有则该尝试作废并用新尝试重渲。下载、发布和签发前都再查题源资格，旧令牌在题目失效后也不能下到旧卷。版式失败时降为 `raster_pdf` 并在预览里提示人工看版式。服务端只存下载令牌的摘要。 |
| 验收标准 | docs/08 §11.2.5、§11.2.6 按契约测试。同一修订的并发渲染只发布一份工件。杀进程在改名之前：作业仍对外是处理中，恢复后要么补就绪要么重渲，不会出现成功但文件缺失。杀进程在改名之后、就绪标记之前：恢复后补上 `artifact_ready` 且不覆盖另一尝试的文件。题源在就绪后被下架，下载返回 `PRINT_SOURCE_INVALID`。测试不启动第二份 Chromium，也不在 API 进程里渲染。 |
| 验证命令 | `pytest backend/tests/integration/printing/test_render.py` |
| 建议工具 | Claude |
| 并行组 | L23 |

### 5.1 覆盖对照

估算合计 34.0 人日。V1.1 端点不实现，路由按各卡返回 `FEATURE_UNAVAILABLE`：docs/08 §7.4.3、§8.5.1、§8.5.2、§9.3.1、§9.3.2、§10.4.1、§10.4.2。

| docs/07 表 | 卡号 | 未覆盖原因 |
| --- | --- | --- |
| `practice_tasks`、`practice_slots` | D8-213 | 无 |
| `answer_records`、`grading_records`、`hint_usages`、`answer_photos` | D8-215 | 无 |
| `mastery_evidence`、`student_kp_mastery`、`mastery_snapshots` | D8-218 | 无 |
| `mastery_param_versions`、`mastery_param_rollouts`、`mastery_corrections` | D8-219 | 无 |
| `review_cards`、`review_logs` | D8-220 | 无 |
| `daily_review_lists`、`daily_review_items` | D8-221 | 无 |
| `question_groups`、`questions`、`question_versions`、`question_kp_links`、`generation_requests`、`generation_request_slots` | D8-205 建表，D8-207 写出题行为 | 无 |
| `question_embeddings` | D8-205 | 只建表。在线向量未选型，第八阶段不计算 |
| `validation_runs` | D8-208 | 无 |
| `prompt_pauses` | D8-205 建表，D8-209、D8-212 写入 | 无 |
| `sampling_audits`、`question_reviews` | D8-209 | 无 |
| `public_question_groups`、`public_questions`、`public_question_versions`、`public_question_kp_links`、`public_question_figures` | D8-210 | 无 |
| `public_question_embeddings` | D8-210 | 与学生题向量相同，第八阶段不计算 |
| `public_validation_runs`、`public_question_reviews` | D8-211 | 无 |
| `diagnoses`、`diagnosis_evidence` | D8-223 | 无 |
| `reports` | D8-225 | 无 |
| `print_jobs`、`print_job_items` | D8-227 | 无 |
| `artifacts` | D8-228 | 无 |

| docs/08 小节 | 卡号 | 未覆盖原因 |
| --- | --- | --- |
| §7.2.1～§7.2.4 | D8-213 | 无 |
| §7.3.1～§7.3.5、§7.4.1 | D8-215 | 无 |
| §7.4.2 | D8-216 | 无 |
| §7.4.3 | 无 | V1.1，不实现 |
| §7.5.1～§7.5.4 | D8-209 | 无 |
| §8.2.1～§8.2.3、§8.3.1～§8.3.2 | 无 | 课程目录与家长知识点快审属于 D8-122〈教材目录与知识点查询〉〈知识点审核与 AI 草拟〉 |
| §8.4.1～§8.4.4 | D8-218 | 无 |
| §8.4.5 | D8-219 | 无 |
| §8.5.1、§8.5.2 | 无 | V1.1，不实现 |
| §9.2.1、§9.2.2 | D8-221 | 无 |
| §9.3.1、§9.3.2 | 无 | V1.1，不实现 |
| §10.2.1、§10.2.2 | D8-224 | 无 |
| §10.2.3 | D8-223 | 无 |
| §10.3.1～§10.3.3 | D8-225 | 无 |
| §10.4.1、§10.4.2 | 无 | V1.1，不实现 |
| §11.2.1～§11.2.4 | D8-227 | 无 |
| §11.2.5、§11.2.6 | D8-228 | 无 |
| §15.2～§15.3 的 AQ-01～AQ-03，§15.5 的 AQ-08、AQ-09、AQ-15 | D8-210 | 无 |
| §15.3 的 AQ-04～AQ-05，§15.4 的 AQ-06～AQ-07 | D8-211 | 无 |
| §15.6～§15.7 的 AQ-10～AQ-14 | D8-212 | 无 |

| docs/06 §7 门槛 | 卡号 | 未覆盖原因 |
| --- | --- | --- |
| 单元测试中的等价答案 | D8-201，交卷路径再测于 D8-215 | 无 |
| 单元测试中的掌握度回归 | D8-217、D8-218、D8-219、D8-220、D8-221、D8-222 | 编号归属见下方对照表 |
| 集成测试用桩模型、不用真实 API Key | D8-207、D8-208、D8-225 | 无 |
| 越权与身份验证 | 凡新增路由的卡 | 用例由 D8-016〈越权测试生成器〉按路由表生成，本号段不手写豁免 |
| 作业可靠性（并发、过期接管、旧尝试、`publishing` 恢复） | D8-208、D8-215、D8-222、D8-228 | 无 |
| 隐私门槛 | D8-207 的出题去标识、D8-215 的过程照不外发、D8-225 的周报不外发学生标识 | `image_gate` 本身属于 T023 |
| 删除与还原演练 | 无 | 演练步骤属于 D8-038〈整档删除与删除登记〉〈备份与还原〉。本号段学生表必须能被一次整档删除清掉，表名见上表 |
| 供应链 | 无 | SymPy 与 `fsrs` 的锁定和许可证审查属于 D8-003〈依赖锁定与发行物审查〉 |

号段内依赖：D8-204 依赖 D8-202 与 D8-203；D8-206 依赖 D8-205；D8-207 依赖 D8-205 与 D8-206；D8-208 依赖 D8-201、D8-204、D8-206、D8-207；D8-209 依赖 D8-208；D8-211 依赖 D8-208 与 D8-210；D8-212 依赖 D8-208 与 D8-209；D8-213 依赖 D8-206 与 D8-207；D8-214 依赖 D8-209；D8-215 依赖 D8-201、D8-213、D8-214；D8-216 依赖 D8-214 与 D8-215；D8-218 依赖 D8-214、D8-215、D8-217；D8-219 依赖 D8-218；D8-220 依赖 D8-214、D8-215、D8-217；D8-221 依赖 D8-213、D8-218、D8-220；D8-222 依赖 D8-219 与 D8-220；D8-223 依赖 D8-218；D8-224 依赖 D8-209、D8-213、D8-218、D8-221、D8-223；D8-225 依赖 D8-223 与 D8-224；D8-226 依赖 D8-214、D8-215、D8-216、D8-218、D8-219、D8-220、D8-222、D8-225；D8-227 依赖 D8-205 与 D8-211；D8-228 依赖 D8-227。D8-210 只依赖 D8-204 与 T022、T023，不依赖 D8-211。上面没有从后卡指回前卡的边。

docs/11 §12 回归用例的主责以本表为准。协同卡只做备注里的那一件事，不重复实现主责卡的断言。

| 用例 | 主责 | 协同 |
| --- | --- | --- |
| R1～R5、R11～R13、R17～R19、R23～R25 | D8-217 | 无 |
| R6、R10、R14 | D8-217 | R6、R14 的重放相等由 D8-219 复核；R10 的到期日由 D8-220 断言不变 |
| R7 | D8-217 | D8-214 只断言小问 2 回流 |
| R8、R15、R20、R22、R26、R36 | D8-219 | D8-217 只提供这些编号的 P。R36 ② 无家长端点，直接调服务 |
| R9、R16、R37 | D8-218 | D8-217 只提供 P。R16 的显示状态不重算分数 |
| R21、R28～R31、R33、R34、R39 | D8-220 | 无 |
| R35 | D8-220 | D8-214 断言没有第二条回流错题 |
| R27、R38 | D8-222 | R27 协同 D8-219，R38 协同 D8-220 |
| R32、R40 | D8-221 | 无 |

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
| 依赖 | D8-001、D8-003 |
| 允许修改 | `frontend/package.json`、`frontend/pnpm-workspace.yaml`、`frontend/.npmrc`、`frontend/tsconfig.base.json`、`frontend/eslint.config.*`、`frontend/.prettierrc*`、`frontend/packages/shared/styles/tokens.css`、`.github/workflows/frontend-ci.yml`（只新增独立前端 CI 工作流文件，不改 T022 创建的工作流） |
| 依据 | docs/06 §2.1、§6.1～§6.2、§7；docs/13 §5.1～§5.5；`prototypes/assets/tokens.css`；决策 0013 |
| 实现要点 | 1. `.npmrc` 指向国内镜像（npmmirror）并启用 `frozen-lockfile`，不破坏哈希校验。<br>2. 把 `docs/13 §5.2～§5.4` 的青绿·冷灰 token（`--c-primary: #0B7A69` 等）沉淀为单一 CSS 变量源，并提供 Vant 4（`--van-*`）与 Element Plus（`--el-*`）主题变量映射文件；页面与业务组件禁止硬编码色值与字号（通过 ESLint/Stylelint 规则拦截）。<br>3. CI 集成 `eslint`、`prettier --check`、`vue-tsc --noEmit`、`vitest` 与 `license-checker`（出现 GPL/AGPL 或未登记的 LGPL 即失败）。<br>4. 编写静态/单测断言验证所有“文字/背景”token 组合对比度 ≥ 4.5:1，且不包含深色模式分支。 |
| 验收标准 | `pnpm install --frozen-lockfile` 在国内镜像源下可复现；CI 静态检查与 `license-checker` 全部通过；硬编码颜色值提交会被 lint 拦截；token 对比度单测（≥ 4.5:1）通过。 |
| 验证命令 | `pnpm --dir frontend lint && pnpm --dir frontend format:check && pnpm --dir frontend typecheck && pnpm --dir frontend test && pnpm --dir frontend license:check` |
| 建议工具 | Codex / Antigravity |
| 并行组 | L3 |

#### D8-302 `packages/api-client` OpenAPI 类型生成与请求封装

| 字段 | 内容 |
| --- | --- |
| 模块 | `packages/api-client` |
| 估算 | 1.5 人日 |
| 依赖 | D8-301、D8-008、D8-011、D8-013、D8-022、D8-025、D8-027 |
| 允许修改 | `frontend/packages/api-client/**` |
| 依据 | docs/06 §2.4、§3.1、§3.4～§3.5、§9；docs/08 §1、§3.2、§4、§19 |
| 实现要点 | 1. 使用 `openapi-typescript` 从后端导出的 OpenAPI Schema 生成类型，CI 校验生成产物与后端 Schema 无 diff；前端代码禁止手写后端接口 DTO。<br>2. 统一请求封装自动附带 Cookie 凭据与 `X-CSRF-Protection: 1`（含带写库副作用的 `GET .../daily-reviews/today`），写操作按需透传 `Idempotency-Key`。<br>3. 统一解析 `{code, message, detail?}`，按错误码分派全局钩子：`AUTH_REQUIRED` 跳登录、`MAINTENANCE` 跳 P-C04（不自动重放写请求）、`REAUTH_REQUIRED` / `REAUTH_RATE_LIMITED` 交调用方弹窗处理。<br>4. 封装 `/api/v1/jobs/{id}` 轮询器（按 `JOB_POLL_INTERVAL`，支持取消与离页清理）及限时文件下载器（通过 `X-Download-Token` 请求头传凭证，禁止写入 URL 查询串或浏览器历史）。 |
| 验收标准 | OpenAPI 类型生成与 CI 一致性校验脚本通过；单测覆盖 CSRF 请求头、`Idempotency-Key`、错误码分发（401/403/429/503）、作业轮询终止条件及 `X-Download-Token` 下载不泄露至 URL。 |
| 验证命令 | `pnpm --dir frontend --filter @app/api-client generate:check && pnpm --dir frontend --filter @app/api-client test` |
| 建议工具 | Codex |
| 并行组 | L12 |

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
| 并行组 | L4 |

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
| 并行组 | L5 |

#### D8-305 `apps/web` 骨架、角色路由、公共页（P-C01～P-C04）与共用弹层

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 2.0 人日 |
| 依赖 | D8-302、D8-303、D8-011、D8-013、D8-012、D8-030、D8-107、D8-116 |
| 允许修改 | `frontend/apps/web/src/main.ts`、`frontend/apps/web/src/App.vue`、`frontend/apps/web/src/router/**`、`frontend/apps/web/src/stores/**`、`frontend/apps/web/src/layouts/**`、`frontend/apps/web/src/components/**`、`frontend/apps/web/src/views/common/**`、`frontend/apps/web/tests/common/**` |
| 依据 | docs/04 §1～§3、§5、§8；docs/08 §3.3、§5.2.1、§12.2；docs/13 §2、§3.1、§5.4、§5.6～§5.7、§10.4～§10.6；`prototypes/admin/c04-maintenance.html` |
| 实现要点 | 1. 接入 Vant 4 与 `tokens.css` 主题变量；按 `/api/v1/me` 角色加载学生端（`data-audience="student"`，正文 17 px、按钮 48/56 px）或家长端（正文 16 px、按钮 44/52 px）底部 4 标签 + 中间 `[拍错题]` 导航；375 px 设计、≥ 768 px 居中限宽 720 px、所有交互热区 ≥ 44 px。<br>2. 实现公共页：**P-C01 登录**（密码或学生登录码，不泄露账号是否存在，5 次失败按 `Retry-After` 倒计时）；**P-C02 初始化向导**（令牌仅放请求体、首账号创建后永久关闭 `/setup`、阅读同意书 + 重输密码首次建档、可选跳转模型与授权）；**P-C03 异常兜底**（403/404/失败/离线，不泄露受限详情）；**P-C04 系统维护**（仅轮询 `/ready`，维护期无法验权时一律回落公共卡，不自动重放写请求，同时适配 375 与 1280 宽）。<br>3. 封装共用组件：重输密码弹窗（不写剩余次数，限速按 `retry_after_seconds`，关闭即清空密码）、AI 原始输出只读抽屉（含 180 天过期/未响应/缺失态，手机底部 85% / ≥768 右侧 480 px，学生端永不挂载）、双指缩放图片查看器、后台任务进度条、骨架屏/空态/错误重试块。 |
| 验收标准 | 复现 `docs/13 §10.4` P-C04 全部 12 种状态及 P-C01～P-C03 布局表状态；学生与家长角色路由互访被守卫拦截并跳 P-C03；同时满足本节通用页面验收（含 P-C04 375 与 1280 双宽验收）；组件与页面单测全部通过。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/common && pnpm --dir frontend --filter @app/web typecheck` |
| 建议工具 | Antigravity / Codex |
| 并行组 | L17 |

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
| 并行组 | L18 |

---

### 6.2 拍照预处理专项与学生端页面（D8-307～D8-312）

#### D8-307 拍错题、HEIC 前端转码、裁剪涂抹与兼容矩阵实测（P-S04，复用 `/p/capture`）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 2.0 人日 |
| 依赖 | D8-304、D8-305、D8-126、D8-129、D8-132 |
| 允许修改 | `frontend/apps/web/src/views/capture/**`、`frontend/apps/web/src/composables/useHeicConvert*`、`frontend/apps/web/tests/capture/**` |
| 依据 | docs/05 §2.2；docs/06 §3.5（HEIC 与兼容矩阵）、§6.2；docs/08 §6.2、§6.3.3～§6.3.4、§6.5.4；docs/13 §1 第 2/10 条、§3.2、§7.2；`prototypes/student/s04-capture.html`；决策 0017 |
| 实现要点 | 1. 严格落实 3 步主路径（取景/多选 → 预处理确认 → 提交返回原页）；取景页常驻“请避开试卷姓名栏、班级和学校”提示。<br>2. **HEIC 前端转码管线**：文件选择 `accept="image/jpeg,image/png"`；读取文件头魔数检测是否仍为 HEIC，若是则尝试 `createImageBitmap` → canvas → JPEG；仍失败时弹出可执行替代指引（截图后上传或改相机格式），**绝不把 HEIC 原文件发往后端**。<br>3. 集成 `cropperjs` 实现裁剪框、四角透视、旋转、关闭纠偏回原图与涂抹遮挡矩形（离线涂黑）；支持批量多张提交且单张失败不阻塞其余入队；覆盖 `pii-remask` 重涂黑、重复图提示、手工录题（接入数字键盘）与写作资料保存面板。<br>4. 处理家长端 `/p/capture` 复用差异（监护学生作用域、手工录入 `is_parent_confirmed=true`、返回原页提示去 P-P03、`awaiting_auth` 引导 P-P18）。<br>5. 按 `docs/06 §3.5` 兼容矩阵在真机/浏览器（iOS 16.4、iOS 17+ Safari、iOS/安卓微信内置浏览器、安卓 Chrome）实测相册与拍照路径，并在任务执行记录中留存每格实测结果。 |
| 验收标准 | 复现 `docs/13 §7.2` 全部 12 种状态；单测覆盖 HEIC 魔数识别、转码成功与失败阻断上传、单张失败不阻塞批量提交；兼容矩阵实测表填写完整；与后端桩识别联调跑通 3 步入队；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/capture && pnpm --dir frontend check:student-copy` |
| 建议工具 | Claude / Antigravity |
| 并行组 | L22 |

#### D8-308 学生端首页与今日复习（P-S01、P-S14）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.5 人日 |
| 依赖 | D8-305、D8-306、D8-107、D8-129、D8-133、D8-213、D8-221 |
| 允许修改 | `frontend/apps/web/src/views/student/HomeView.vue`、`frontend/apps/web/src/views/student/TodayReviewView.vue`、`frontend/apps/web/src/components/student/UploadPreviewDrawer.vue`、`frontend/apps/web/tests/student/home-review.spec.ts` |
| 依据 | docs/08 §4.1、§5.2.2、§5.2.7、§6.3.1～§6.3.2、§6.4.1～§6.4.3、§7.2.1、§7.2.4、§9.2.1～§9.2.2；docs/13 §7.1、§7.6（P-S14）；`prototypes/student/s01-home.html` |
| 实现要点 | 1. P-S01 展示问候与连续学习天数、今日复习、每日巩固、待完成练习与最近上传；最近上传支持在途任务轮询、本页预览抽屉（学生投影不含标准答案与解析）、补充错因，仅在 `can_confirm=true` 时显示 `[确认入库]`。<br>2. P-S14 调用 `GET .../daily-reviews/today` 时必须附带 `X-CSRF-Protection: 1` 且走网络直连不走缓存；开始复习项遇到 `REVIEW_ITEM_UNAVAILABLE` 时友好提示并自动刷新列表。<br>3. 全页文案严格通过学生端适龄词表检查，不出现分数、名次与负面评价词。 |
| 验收标准 | 复现 `docs/13 §7.1` 全部 8 种状态（含 `upload-states` 与 `practice-states`）及 P-S14 正常/空态/失效刷新/离线态；`check:student-copy` 通过；与后端联调跑通首页 → 今日复习 → 进入答题；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/student/home-review.spec.ts && pnpm --dir frontend check:student-copy` |
| 建议工具 | Antigravity / Codex |
| 并行组 | L26 |

#### D8-309 学生端错题列表与错题详情（P-S02、P-S03）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.5 人日 |
| 依赖 | D8-304、D8-305、D8-134、D8-135、D8-213、D8-027 |
| 允许修改 | `frontend/apps/web/src/views/student/MistakeListView.vue`、`frontend/apps/web/src/views/student/MistakeDetailView.vue`、`frontend/apps/web/src/components/mistake/**`、`frontend/apps/web/tests/student/mistakes.spec.ts` |
| 依据 | docs/08 §4.2、§6.2.1、§6.5.1～§6.5.7、§7.2.2；docs/13 §1 第 4 条、§7.3、§7.6（P-S02）；`prototypes/student/s03-mistake-detail.html` |
| 实现要点 | 1. P-S02 实现游标分页与多维筛选抽屉（历史年级学期/教材/单元/课时/知识点/题型/难度/错因/来源试卷），学生视图默认过滤且不展示 `revoked` 错题，列表卡不剧透答案。<br>2. P-S03 答案与解析**默认折叠**，点击 `[查看答案]` 带幂等 `client_event_id` 与 `content_revision` 调 §6.5.7；若服务端返回 `ANSWER_VIEW_CONFIRMATION_REQUIRED` 则引导跳回正在重做的 P-S11；学生端不渲染编辑按钮与 AI 原始输出入口。<br>3. 补充错因面板默认不强勾“粗心”；举一反三底部面板支持选题量（1～5，默认 2）与 7 种模式，支持 `202` 后台准备提示；组件预留家长视图插槽供 `D8-320` 复用。 |
| 验收标准 | 复现 `docs/13 §7.3` 全部 11 种状态（含默认折叠、`answer-shown`、`mastered`、`active-attempt`）及 P-S02 筛选/空态/分页；`check:student-copy` 通过；与后端联调验证看答案防剧透与举一反三跳转；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/student/mistakes.spec.ts && pnpm --dir frontend check:student-copy` |
| 建议工具 | Codex / Antigravity |
| 并行组 | L27 |

#### D8-310 学生端答题页与练习结果（P-S11、P-S12）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 2.0 人日 |
| 依赖 | D8-304、D8-305、D8-306、D8-213、D8-215、D8-027 |
| 允许修改 | `frontend/apps/web/src/views/student/PracticeAnswerView.vue`、`frontend/apps/web/src/views/student/PracticeResultView.vue`、`frontend/apps/web/tests/student/practice.spec.ts` |
| 依据 | docs/08 §4.1～§4.2、§7.1、§7.2.3～§7.4.3；docs/13 §1 第 7 条、§3.4、§6.2～§6.4、§7.4～§7.5；`prototypes/student/s11-answer.html`、`prototypes/student/s12-result.html`；决策 0014 |
| 实现要点 | 1. P-S11 按题型渲染单/多选/判断/内嵌填空/计算/应用题与多小问，数学输入框接入 `D8-304` 数字键盘并按 `unit_choices`/`has_preprinted_unit` 控制单位条；顶部计时器支持点击折叠隐藏；编辑停顿或切题静默保存草稿，断网写入本机待同步队列。<br>2. 计算题/应用题显示 `[拍作答过程]` 及固定旁注“仅保存供家长查看，不调用 AI 诊断”；三级提示按 1→2→3 级开放，第 3 级必须经二次确认并传 `confirmed_at`。<br>3. P-S12 **严禁显示正确率百分比、分数与排名**（决策 0014），只显示答对小问数与用时；答错小问用橙色“再想想”标签（不用红色）；不显示改判按钮与 AI 原始输出抽屉。 |
| 验收标准 | 复现 `docs/13 §7.4` 全部 12 种状态与 `§7.5` 全部 9 种状态；单测断言学生结果页 DOM 不含 `%`/正确率/改判按钮；答题选项高 ≥ 52 px、键盘无遮挡当前输入框；`check:student-copy` 通过；与后端联调跑通作答→草稿→交卷→判分轮询→结果查看；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/student/practice.spec.ts && pnpm --dir frontend check:student-copy` |
| 建议工具 | Claude / Antigravity |
| 并行组 | L24 |

#### D8-311 学生端学习入口、知识点库、自选练习与练习历史（P-S05～P-S08、P-S13）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.5 人日 |
| 依赖 | D8-304、D8-305、D8-122、D8-213 |
| 允许修改 | `frontend/apps/web/src/views/student/LearnHubView.vue`、`frontend/apps/web/src/views/student/KpCatalogView.vue`、`frontend/apps/web/src/views/student/KpDetailView.vue`、`frontend/apps/web/src/views/student/PracticeNewView.vue`、`frontend/apps/web/src/views/student/PracticeHistoryView.vue`、`frontend/apps/web/tests/student/learn-kp.spec.ts` |
| 依据 | docs/08 §4.1、§5.2.4、§6.5.1、§7.2.1～§7.2.3、§7.4.1、§8.2.1～§8.2.3；docs/13 §7.6（P-S05～P-S08、P-S13） |
| 实现要点 | 1. P-S05 纯前端三大入口卡（离线时自选练习置灰）；P-S06 按教学顺序展开单元/课时树与关键词搜索，仅展示本生授权教材已发布知识点与学生三档标签（未学/待评估不贴负面标签）。<br>2. P-S07 自编教学例题答案默认折叠，前置知识点 `is_maybe_not_learned=true` 给温和提示，预留家长视图插槽供 `D8-320` 复用。<br>3. P-S08 自选练习支持按单元/课时/知识点多选，处理 `202` 后台准备轮询与 `cancelled` 提示；P-S13 按来源/日期游标分页，进行中跳 P-S11、已结算跳 P-S12。 |
| 验收标准 | 覆盖 P-S05～P-S08、P-S13 布局表全部区块与加载/空态/失败/离线/无权限状态；`check:student-copy` 通过；与后端联调跑通浏览知识点→发起自选练习→查看历史；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/student/learn-kp.spec.ts && pnpm --dir frontend check:student-copy` |
| 建议工具 | Codex |
| 并行组 | L22 |

#### D8-312 学生端我的、个人进步与学生版周报（P-S09、P-S10）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.0 人日 |
| 依赖 | D8-305、D8-107、D8-225 |
| 允许修改 | `frontend/apps/web/src/views/student/MeView.vue`、`frontend/apps/web/src/views/student/StudentReportView.vue`、`frontend/apps/web/tests/student/me-report.spec.ts` |
| 依据 | docs/08 §3.3.3～§3.3.4、§3.3.6、§5.2.2、§5.2.7、§10.3.1～§10.3.2；docs/13 §1 第 7～8 条、§7.6（P-S09、P-S10） |
| 实现要点 | 1. P-S09 只读展示昵称、年级学期、当前教材版本（无真实姓名/学校/班级），个人进步仅展示连续学习天数与三档数量分布（无积分/段位/排名/分数）；修改密码成功后强制注销全部会话并回 P-C01。<br>2. P-S10 列表仅展示已有适龄正文的已发布周报，详情请求 `view=student`，不显示“数据已更新/重生成”与 AI 原始输出入口，遇到 `REPORT_NOT_PUBLISHED` 给温和提示。<br>3. 前端渲染学生版周报时只读取 `student_text` 适龄正文，忽略响应中可能附带的家长统计/诊断字段；新账号无进步数据时展示鼓励式空态，不显示 0 分或空白图表。 |
| 验收标准 | 覆盖 P-S09、P-S10 布局表全部状态；单测覆盖改密后跳转登录、家长字段过滤与 `REPORT_NOT_PUBLISHED` 处理；`check:student-copy` 通过；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/student/me-report.spec.ts && pnpm --dir frontend check:student-copy` |
| 建议工具 | Antigravity |
| 并行组 | L28 |

---

### 6.3 家长端页面（D8-313～D8-321）

#### D8-313 家长端工作台与待办总览（P-P01、P-P02）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.5 人日 |
| 依赖 | D8-305、D8-107、D8-133、D8-224、D8-213 |
| 允许修改 | `frontend/apps/web/src/views/parent/ParentHomeView.vue`、`frontend/apps/web/src/views/parent/TodoHubView.vue`、`frontend/apps/web/tests/parent/home-todo.spec.ts` |
| 依据 | docs/08 §3.3.6、§5.2.2、§6.3.1～§6.3.2、§6.4.1、§6.4.3、§6.5.2、§7.2.1、§7.5.1、§8.3.1、§10.2.1～§10.2.2；docs/13 §8.1、§8.5；`prototypes/parent/p01-home.html` |
| 实现要点 | 1. 待办与底栏红点严格区分“待确认候选（按题）”与“待授权/隐私拦截/失败图片（按张）”，不可相加混计；所有计数为 0 时消除红点。<br>2. 最近上传卡片仅对 `ready_to_confirm` 且 `can_confirm=true` 提供一键确认（带 `revision`）；修订冲突或需人工核对时跳转 P-P04 并说明原因；自动入库/学生确认的未家长确认题引导至 `/p/mistakes/:id` 补确认。<br>3. 最新建议严格按 `certainty` 着色三标签（事实/推测/待确认），仅展示带有效依据的建议；局部区块请求失败不阻断已成功区块。 |
| 验收标准 | 复现 `docs/13 §8.1` 全部 19 种状态与 `§8.5` P-P02 状态；与后端联调验证待办红点、一键确认与各入口跳转；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/parent/home-todo.spec.ts` |
| 建议工具 | Codex / Antigravity |
| 并行组 | L27 |

#### D8-314 家长端识别确认队列与单题确认（P-P03、P-P04）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 2.0 人日 |
| 依赖 | D8-304、D8-305、D8-307、D8-129、D8-133、D8-122、D8-137 |
| 允许修改 | `frontend/apps/web/src/views/parent/RecognitionQueueView.vue`、`frontend/apps/web/src/views/parent/RecognitionConfirmView.vue`、`frontend/apps/web/src/components/parent/MergeSplitSheet.vue`、`frontend/apps/web/tests/parent/recognition.spec.ts` |
| 依据 | docs/08 §4.1～§4.2、§6.2.1、§6.2.4、§6.3～§6.4、§8.2.2、§12.2.1、§12.3；docs/13 §3.3、§6.5、§8.2～§8.3；`prototypes/parent/p03-recognition-queue.html`、`prototypes/parent/p04-recognition-confirm.html`；决策 0014 |
| 实现要点 | 1. P-P03 按试卷（`exam_batch_id` + `exam_page_no`）与独立上传分组，只轮询在途任务（`is_polling_complete=true` 即停）；“去授权”带 `target_vendor_id` 跳 P-P18 并支持返回原条重试；“涂黑后重传”复用 `/p/capture` 预处理分支。<br>2. P-P04 上半屏对照净化原图与橙框 `bbox_norm`（支持双指缩放与切换配图、补录 `figure_supplements`）；下半屏逐小问编辑，接入 `D8-304` 双模式公式编辑器，低置信度与红笔冲突标橙并要求逐项核对（`reviewed_fields`）；主知识点单选、次知识点多选、错因默认 `cause_unknown`（粗心须显式勾选）。<br>3. 支持同批候选合并（限同一来源试卷）与拆分；点击 `[确认，下一题]` 按服务端 `next_item_id` 原地翻题并重置缩放；**不提供入库后撤销**（决策 0014），末题回执提示可去错题详情更正；`CONFLICT_REVISION` 保留本地草稿供对照；右上角接入只读 AI 原始输出抽屉。<br>4. P-P03 重试沿用同生 `upload_revision`；`local_only` 完成后按 `result_source` 显示 OCR 来源标识（docs/08 §6.1、§6.3）。 |
| 验收标准 | 复现 `docs/13 §8.2` 全部 20 种状态与 `§8.3` 全部 20 种状态；单测覆盖合并/拆分、红笔冲突拦截未核对提交、`CONFLICT_REVISION` 保留草稿、180 天过期抽屉；与后端桩识别联调跑通连续确认入库；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/parent/recognition.spec.ts` |
| 建议工具 | Claude / Antigravity |
| 并行组 | L24 |

#### D8-315 家长端 AI 题目审核抽检与知识点快审（P-P05、P-P06）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.5 人日 |
| 依赖 | D8-304、D8-305、D8-209、D8-212、D8-124、D8-139 |
| 允许修改 | `frontend/apps/web/src/views/parent/QuestionReviewView.vue`、`frontend/apps/web/src/views/parent/KpReviewView.vue`、`frontend/apps/web/tests/parent/review.spec.ts` |
| 依据 | docs/08 §4.1～§4.2、§7.5、§8.3、§12.3；docs/13 §3.5、§8.4、§8.6；`prototypes/parent/p05-question-review.html` |
| 实现要点 | 1. P-P05 双标签切换“待审核 / 已发布抽检”，按题展开当前版本或 `verified_version_id` 与 7 项校验结果（含程序重算值 `recomputed_answers`）；认可并复验/改写后轮询 `question_validation`，明确标出 `prompt_paused` 需管理员在 P-A11 恢复。<br>2. 抽检判错须二次确认并填原因，提交后显示“已下架”及 `is_prompt_paused` 提示并跟踪 `evidence_replay`；处理版本冲突与只读 AI 原始输出抽屉（绑 `question_version`）。<br>3. P-P06 仅开放当前教材 `KpText` 轻量修改后通过或驳回（必填原因），不暴露目录结构维护；提交绑定 `kind` 与 `revision`。 |
| 验收标准 | 复现 `docs/13 §8.4` 全部 18 种状态与 `§8.6` P-P06 状态；单测覆盖抽检下架联动提示、版本冲突刷新与抽屉过期态；与后端联调跑通审核复验与抽检下架；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/parent/review.spec.ts` |
| 建议工具 | Codex |
| 并行组 | L29 |

#### D8-316 家长端学情仪表盘、掌握度列表与详情（P-P07、P-P08、P-P09）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 2.0 人日 |
| 依赖 | D8-305、D8-224、D8-218、D8-219、D8-122 |
| 允许修改 | `frontend/apps/web/src/views/parent/DashboardView.vue`、`frontend/apps/web/src/views/parent/MasteryListView.vue`、`frontend/apps/web/src/views/parent/MasteryDetailView.vue`、`frontend/apps/web/src/components/charts/**`、`frontend/apps/web/tests/parent/dashboard-mastery.spec.ts` |
| 依据 | docs/08 §4.1、§5.2.2、§8.2.1、§8.2.3、§8.4、§10.2.2；docs/13 §5.2、§9.1～§9.2、§9.6.1；`prototypes/parent/p07-dashboard.html`、`prototypes/parent/p09-mastery-detail.html` |
| 实现要点 | 1. 集成 **ECharts**（按需引入折线/柱状/条形图，系列色直接读取 `tokens.css` 掌握度状态字色，禁止硬编码）；375 px 与 720 px 响应式自适应。<br>2. P-P07 全部 4 张指标卡与 3 张图表严格按 `Dashboard.link`（`Drilldown`）携带学科与时间窗下钻，禁止硬编码丢筛选；A 阶段语文/英语胶囊禁用并提示“V1.0-b 开放”。<br>3. P-P08 展示六态汇总条与筛选列表（自动承接 P-P07 下钻参数）；P-P09 历史曲线渲染参数版本与知识点改版虚线、点击数据点定位下方证据，完整展示 F-MAS-06 11 项评估因素（明确区分 `active`/`record_only`/`deferred`），支持修正证据知识点并轮询 `evidence_replay`。 |
| 验收标准 | 复现 `docs/13 §9.1` 全部 7 种状态、`§9.2` 全部 9 种状态与 `§9.6.1` 状态；单测验证 ECharts 图表点击下钻参数完整性、11 项评估因素分类展示与重放轮询；ECharts 图表在 375 px 与 720 px 下自适应无裁切；与后端联调跑通仪表盘→掌握度详情→修正知识点重放；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/parent/dashboard-mastery.spec.ts` |
| 建议工具 | Claude / Antigravity |
| 并行组 | L27 |

#### D8-317 家长端练习历史、作答详情与人工改判（P-P20）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.5 人日 |
| 依赖 | D8-304、D8-305、D8-213、D8-216、D8-139、D8-027 |
| 允许修改 | `frontend/apps/web/src/views/parent/PracticeHistoryView.vue`、`frontend/apps/web/src/views/parent/PracticeRegradeView.vue`、`frontend/apps/web/tests/parent/regrade.spec.ts` |
| 依据 | docs/08 §4.1～§4.2、§7.2.1、§7.2.3、§7.4、§12.3；docs/13 §3.4、§9.3；`prototypes/parent/p20-result-regrade.html` |
| 实现要点 | 1. `/p/practice/history` 支持承接仪表盘按日/来源下钻参数并显示区间对账字段（`period_answered_count`、`period_duration_sec`）。<br>2. `/p/practice/:id/result` 默认展开标准答案与解析，展示学生过程照片缩放查看器（固定旁注“A 阶段仅保存供家长查看，不调用 AI 步骤诊断”）及右上角只读 AI 原始输出抽屉。<br>3. 支持 `awaiting_manual` 人工补判与已判小问改判弹窗（必填 ≤500 字原因）；提交后轮询 `evidence_replay`，展示受影响知识点（跳 P-P09）、相关周报“数据已更新”（跳 P-P14），并将由错改对的原回流错题标为 `[已撤销]`（可再次改回恢复）。 |
| 验收标准 | 复现 `docs/13 §9.3` 全部 11 种状态；单测覆盖改判提交、冲突修订与回流错题撤销展示；与后端联调跑通改判→重放→掌握度与周报联动；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/parent/regrade.spec.ts` |
| 建议工具 | Antigravity / Codex |
| 并行组 | L29 |

#### D8-318 家长端诊断、布置练习与周报（P-P10、P-P11、P-P14、P-P15）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.5 人日 |
| 依赖 | D8-305、D8-224、D8-213、D8-225、D8-122、D8-139 |
| 允许修改 | `frontend/apps/web/src/views/parent/DiagnosisView.vue`、`frontend/apps/web/src/views/parent/AssignPracticeView.vue`、`frontend/apps/web/src/views/parent/ReportListView.vue`、`frontend/apps/web/src/views/parent/ReportDetailView.vue`、`frontend/apps/web/tests/parent/diagnosis-report.spec.ts` |
| 依据 | docs/08 §4.1、§6.5.2、§7.2.2～§7.2.3、§7.4.1、§8.2.1～§8.2.2、§10.2.3、§10.3、§11.2.1～§11.2.2、§12.3；docs/13 §9.6.2～§9.6.5 |
| 实现要点 | 1. P-P10 按“事实/推测/待确认”三标签筛选诊断结论，每条展示同生证据链接（跳错题/作答）、行动按钮与只读 AI 追溯抽屉。<br>2. P-P11 支持 5 种范围选择并自动预选从 P-P07/P-P09/P-P15 传入的 `kp_codes`，提交后展示 `selection_basis` 并轮询 `practice_preparation`。<br>3. P-P14/P-P15 支持查看历史版本、手动触发重生成（不覆写旧版，轮询 `report`）、`data_changed_at != null` 展示“数据已更新”提示条、`published_stats` 仅统计版说明、分段切换“家长版 / 学生版预览”及只读 AI 追溯抽屉。 |
| 验收标准 | 覆盖 `docs/13 §9.6.2～§9.6.5` 全部区块与状态；单测验证参数预填、三标签着色、学生版预览无分数/负面词与重生成不覆写旧版；与后端联调跑通诊断→布置练习与周报重生成；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/parent/diagnosis-report.spec.ts` |
| 建议工具 | Codex |
| 并行组 | L29 |

#### D8-319 家长端组卷打印与 A4 预览下载（P-P12、P-P13）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 2.0 人日 |
| 依赖 | D8-304、D8-305、D8-228、D8-134、D8-027 |
| 允许修改 | `frontend/apps/web/src/views/parent/PrintComposeView.vue`、`frontend/apps/web/src/views/parent/PrintPreviewView.vue`、`frontend/apps/web/tests/parent/printing.spec.ts` |
| 依据 | docs/08 §4.1～§4.2、§6.5.8、§8.2.1～§8.2.2、§11.2；docs/13 §3.5、§9.4～§9.5；`prototypes/parent/p12-print-compose.html`、`prototypes/parent/p13-print-preview.html` |
| 实现要点 | 1. P-P12 强校验打印资格：仅 `is_eligible=true` 允许勾选；未确认原错题置灰并提供 `[一键去确认]`（核对后调 §6.5.8 即时刷新可勾选）；草稿含 `invalidated_at != null` 失效题时置顶告警并禁用 `[保存并去预览]`，支持 `[一键替换同考点题]` 与历史卷列表（§11.2.1A）。<br>2. P-P13 按 210:297 比例渲染 A4 预览画布（含留白示意框与“试题页 / 答案页”切换）、配图缩放核对、排版参数即时保存推进 `revision`；触发渲染后轮询 `print` 作业，兼容 `raster_pdf` 降级提示与 `PRINT_SOURCE_INVALID` 一键回退 P-P12。<br>3. 下载 PDF 时先调 §11.2.6 签发限时凭证，通过 `X-Download-Token` 请求头调用 §4.2 下载，不把令牌暴露在 URL。 |
| 验收标准 | 复现 `docs/13 §9.4` 全部 7 种状态与 `§9.5` 全部 10 种状态；单测覆盖未确认错题不可勾选、失效题阻断导出、限时令牌走请求头；A4 预览画布（210:297）在 375 px 宽下完整缩放不撑破页面；与后端联调跑通组卷→预览→生成并下载 PDF；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/parent/printing.spec.ts` |
| 建议工具 | Claude / Antigravity |
| 并行组 | L26 |

#### D8-320 共享页面家长视图差异（`/p/mistakes`、`/p/kp`）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.0 人日 |
| 依赖 | D8-309、D8-311、D8-134、D8-139、D8-218 |
| 允许修改 | `frontend/apps/web/src/views/parent/ParentMistake*`、`frontend/apps/web/src/views/parent/ParentKp*`、`frontend/apps/web/src/components/mistake/**`、`frontend/apps/web/tests/parent/shared-views.spec.ts` |
| 依据 | docs/08 §6.5.1～§6.5.2、§6.5.5～§6.5.6、§6.5.8、§8.2.1～§8.2.3、§8.4.1～§8.4.2、§12.3；docs/13 §9.7 |
| 实现要点 | 1. `/p/mistakes`（复用 P-S02）：开放 `revoked` 状态与 `is_parent_confirmed` 筛选，标注未确认打印资格与完整历史归属快照，支持多选直接跳 P-P12 组卷。<br>2. `/p/mistakes/:id`（复用 P-S03）：**答案与解析默认展开且不触发学生看答案计数**；支持编辑题干/答案/主次知识点（改题干/答案后提示重新确认打印资格）、显式确认错因、未确认项顶部 `[确认以允许打印]` 与右上角只读 AI 原始输出抽屉。<br>3. `/p/kp`、`/p/kp/:code`（复用 P-S06/P-S07）：切换为六种掌握度状态 + 分数 + 可信度（直达 P-P09），自编例题默认展开，提供 `[布置专项练习]` 与 `[组卷打印]` 入口。 |
| 验收标准 | 逐项验证 `docs/13 §9.7` 4 个共享页面的全部家长视图差异；单测断言家长打开错题详情不调用 `answer-views` 且学生路由不可见编辑/AI 抽屉；与后端联调通过；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/parent/shared-views.spec.ts` |
| 建议工具 | Codex |
| 并行组 | L29 |

#### D8-321 家长端我的、孩子档案、隐私授权与家长设置（P-P16～P-P19）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.5 人日 |
| 依赖 | D8-305、D8-107、D8-116、D8-108、D8-012 |
| 允许修改 | `frontend/apps/web/src/views/parent/ParentMeView.vue`、`frontend/apps/web/src/views/parent/StudentProfileView.vue`、`frontend/apps/web/src/views/parent/PrivacyAuthView.vue`、`frontend/apps/web/src/views/parent/ParentSettingsView.vue`、`frontend/apps/web/tests/parent/me-privacy.spec.ts` |
| 依据 | docs/08 §3.3.3～§3.3.4、§3.3.6、§5.2.1～§5.2.6、§6.3.4、§12.1～§12.2；docs/13 §8.7～§8.10、§10.6 |
| 实现要点 | 1. P-P16 展示本人角色、受监护学生切换、改密/退出，仅 `account.roles` 同时含 `parent` 与 `admin` 时显示“系统管理”跳 `/admin`。<br>2. P-P17 既有档案年级/学期只读、昵称提示“不填真实姓名”，支持教材版本/当前单元/选学配置，以及未建档时的首次签署+建档流程。<br>3. P-P18 同意书签署/撤回与第三方图片厂商逐项开关**均在服务端确认后才变更 UI 状态**，操作前先说明后果再弹重输密码弹窗（绑定 `version`/`list_version`/`consent_version_id`），支持从 P-P03 定位 `target_vendor_id` 并提供“返回识别待办”重试。<br>4. P-P19 仅开放 V1.0-a 两开关（默认均关，标注自动/学生确认后仍须家长核对才能打印）与上海时间周报时间（乐观锁 `revision`）。 |
| 验收标准 | 覆盖 `docs/13 §8.7～§8.10` 全部区块与状态；单测覆盖重输密码失败保留旧开关值、版本冲突刷新与 `target_vendor_id` 定位回跳；与后端联调通过；同时满足本节通用页面验收。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test tests/parent/me-privacy.spec.ts` |
| 建议工具 | Antigravity / Codex |
| 并行组 | L18 |

---

### 6.4 管理端骨架与管理端页面（D8-322～D8-330）

#### D8-322 `apps/admin` 骨架（vue-pure-admin + Element Plus）与系统概览（P-A01）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/admin` |
| 估算 | 1.5 人日 |
| 依赖 | D8-302、D8-303、D8-011、D8-013、D8-012、D8-030、D8-047、D8-048 |
| 允许修改 | `frontend/apps/admin/src/main.ts`、`frontend/apps/admin/src/App.vue`、`frontend/apps/admin/src/layout/**`、`frontend/apps/admin/src/router/**`、`frontend/apps/admin/src/components/**`、`frontend/apps/admin/src/views/dashboard/IndexView.vue`、`frontend/apps/admin/tests/skeleton.spec.ts` |
| 依据 | docs/04 §4、§8；docs/06 §2.1、§6.2；docs/08 §13.1、§15.7、§17.7、§18.2；docs/13 §2、§5.4、§5.6、§10、§10.5（P-A01）、§10.6 |
| 实现要点 | 1. 基于 `vue-pure-admin`（MIT，保留版权声明与 LICENSE）裁剪搭建管理端，入口 `/admin`，仅保留 6 组左侧两级菜单（220 px）与顶部面包屑，剔除无用模板模块与外部字体/CDN。<br>2. Element Plus 主题变量映射 `tokens.css`，按 1280 px 设计宽布局；交互按钮按 `docs/13 §5.6` 落实热区下限（若需调整为 Element Plus 默认尺寸须在任务记录中交用户确认）。<br>3. 实现纯管理员路由守卫、全局 `503 MAINTENANCE` 跳 `/maintenance`（P-C04）、管理端共用重输密码弹窗（不写剩余次数，限速按 `retry_after_seconds`）与只读原文抽屉。<br>4. 实现 **P-A01 概览**：待办统计（展示 `as_of`）、今日调用与队列（未知费用与零字节拦截单列）、备份/独立删除登记健康与告警跳转。 |
| 验收标准 | 非管理员会话被守卫拦截；维护态响应跳转 P-C04；`vue-pure-admin` 版权声明完整保留；单测与类型检查通过；同时满足本节通用页面验收（1280×800 两级菜单与 P-A01 布局无溢出）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/admin test tests/skeleton.spec.ts && pnpm --dir frontend --filter @app/admin typecheck` |
| 建议工具 | Codex |
| 并行组 | L16 |

#### D8-323 管理端教材版本、目录树与批量导入（P-A02、P-A03）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/admin` |
| 估算 | 1.5 人日 |
| 依赖 | D8-322、D8-122、D8-121 |
| 允许修改 | `frontend/apps/admin/src/views/curriculum/EditionsView.vue`、`frontend/apps/admin/src/views/curriculum/CatalogView.vue`、`frontend/apps/admin/src/components/curriculum/ImportPreviewDialog.vue`、`frontend/apps/admin/tests/curriculum/catalog.spec.ts` |
| 依据 | docs/08 §14.1～§14.4；docs/13 §10.5（P-A02、P-A03） |
| 实现要点 | 1. P-A02 按学科过滤教材版本与册次，V1.0-a 仅启用数学，操作后支持携带册次直达 P-A03。<br>2. P-A03 展示单元/综合与实践/课时树及知识点计数；同级调序提交完整同级 ID 顺序，冲突或失败后刷新目录树；删除前二次确认并按服务端关联阻断提示处理。<br>3. 封装通用的“先预览后提交”批量导入弹窗（供 P-A03、P-A04 共用）：提交严格绑定预览文件摘要，逐行展示错误行号与原因，存在错误时阻断提交并引导整批修正后重预览。 |
| 验收标准 | 覆盖 P-A02、P-A03 布局表全部区块与加载/空态/冲突/错误状态；单测覆盖同级调序与批量导入预览摘要绑定；与后端联调跑通版本创建、目录维护与 CSV 导入；同时满足本节通用页面验收（表格与目录树窄屏可横滑/折叠）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/admin test tests/curriculum/catalog.spec.ts` |
| 建议工具 | Codex |
| 并行组 | L17 |

#### D8-324 管理端知识点版本、AI 草拟与审核（P-A04、P-A05、P-A06）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/admin` |
| 估算 | 1.5 人日 |
| 依赖 | D8-322、D8-323、D8-124、D8-121 |
| 允许修改 | `frontend/apps/admin/src/views/curriculum/KpListView.vue`、`frontend/apps/admin/src/views/curriculum/KpDraftView.vue`、`frontend/apps/admin/src/views/curriculum/KpReviewView.vue`、`frontend/apps/admin/tests/curriculum/kp.spec.ts` |
| 依据 | docs/08 §14.4～§14.7；docs/13 §10.5（P-A04、P-A05、P-A06） |
| 实现要点 | 1. P-A04 支持册/单元树筛选、稳定编码检索、新建/编辑元信息与版本草稿、送审、复用 `D8-323` 导入弹窗，以及版本历史与两版文本差异对比（明确区分生效发布版与待审草稿）。<br>2. P-A05 选择册次与目录范围提交 AI 草拟后轮询进度（允许离页），完成后引导去 P-A06。<br>3. P-A06 按来源/单元/条目类型/置信度筛选，低置信度显式标注并与已有发布版左右对照，支持通过、修改后通过、驳回（校验 `revision`）。 |
| 验收标准 | 覆盖 P-A04～P-A06 全部区块与状态；单测覆盖版本差异展示、草拟轮询与修订冲突处理；与后端桩 AI 联调跑通草拟→审核发布；同时满足本节通用页面验收（表格与对照视图窄屏可横滑/折叠）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/admin test tests/curriculum/kp.spec.ts` |
| 建议工具 | Antigravity / Codex |
| 并行组 | L20 |

#### D8-325 管理端公共题库与双轨题目审核抽检（P-A07、P-A08、`/admin/questions/review`）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/admin` |
| 估算 | 2.0 人日 |
| 依赖 | D8-304、D8-322、D8-210、D8-211、D8-209、D8-212、D8-139 |
| 允许修改 | `frontend/apps/admin/src/views/questions/**`、`frontend/apps/admin/tests/questions/**` |
| 依据 | docs/08 §3.3.6、§7.5、§12.3、§13.2、§15.1～§15.5；docs/13 §10.2、§10.5（P-A07、P-A08）；`prototypes/admin/a-question-review.html` |
| 实现要点 | 1. P-A07 仅查询公共题（手工/导入），明确不设按 Prompt 筛选（AI 题 Prompt 聚合在 P-A11）。<br>2. P-A08 题目编辑器接入 `D8-304` KaTeX 预览，支持子题、答案、条件槽、主次知识点与配图，展示 7 项校验结果与重算证据，支持基础设施故障重跑校验与先预览后提交的批量导入。<br>3. `/admin/questions/review` 双栏（2:3）支持切换“公共题库 / 监护学生的 AI 题”：公共题审核与下架不联动 AI Prompt；监护学生 AI 题仅对兼任监护人的管理员开放，纯管理员显示 `guardian-required` 无逐题内容与原文入口，有监护权时复用 P-P05 逻辑与只读 AI 原始输出抽屉。 |
| 验收标准 | 复现 `docs/13 §10.2` 全部 17 种状态与 P-A07/P-A08 布局表状态；单测验证纯管理员无学生题内容/原文入口、公共题与 AI 题双轨隔离；与后端联调通过；同时满足本节通用页面验收（1280 宽双栏无溢出、窄于 1024 px 纵向折叠）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/admin test tests/questions` |
| 建议工具 | Claude / Antigravity |
| 并行组 | L29 |

#### D8-326 管理端 AI 厂商、模型探针与图片厂商清单（P-A09）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/admin` |
| 估算 | 2.0 人日 |
| 依赖 | D8-322、D8-111、D8-114、D8-115、D8-012 |
| 允许修改 | `frontend/apps/admin/src/views/ai/ProvidersView.vue`、`frontend/apps/admin/src/components/ai/ProviderKeyDialog.vue`、`frontend/apps/admin/src/components/ai/ImageVendorDialog.vue`、`frontend/apps/admin/tests/ai/providers.spec.ts` |
| 依据 | docs/08 §16.1～§16.4；docs/13 §10.1、§10.6；`prototypes/admin/a09-providers.html`；决策 0014 |
| 实现要点 | 1. 三标签（厂商 / 模型与连接测试 / 第三方图片厂商清单）；API Key 只写不读：长度 8～15 显“已配置”、≥16 显掩码+末四位，设置/更换（AI-05）与清除（AI-06）及创建时带 Key（AI-03）**均须走重输密码弹窗**，弹窗关闭即清空输入。<br>2. 修改 `base_url` 提示停用厂商并废弃旧探针，重新启用须确认端点身份并带 `confirm_endpoint_identity`；同步文本/合成图片探针（AI-11）带 `Idempotency-Key`、单模型一次在飞，区分结构/超时/传输/厂商错误与中断未知态。<br>3. 第三方图片厂商清单的新增、编辑、启停、核实（身份/地域/图片能力三项勾选）均弹重输密码；已有授权时锁定接收方身份，变更引导新增清单。 |
| 验收标准 | 复现 `docs/13 §10.1` 全部 19 种状态；单测覆盖 API Key 三种掩码态、弹窗关闭清空凭据、重输密码错误保留草稿且不显示剩余次数、限速倒计时与单模型探针互斥锁；与后端桩服务器联调通过；同时满足本节通用页面验收（表格窄屏可横滑）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/admin test tests/ai/providers.spec.ts` |
| 建议工具 | Claude / Codex |
| 并行组 | L17 |

#### D8-327 管理端场景路由、Prompt 版本与调用日志队列（P-A10、P-A11、P-A12）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/admin` |
| 估算 | 2.0 人日 |
| 依赖 | D8-322、D8-326、D8-118、D8-112、D8-117、D8-119、D8-209、D8-212 |
| 允许修改 | `frontend/apps/admin/src/views/ai/ScenariosView.vue`、`frontend/apps/admin/src/views/ai/PromptsView.vue`、`frontend/apps/admin/src/views/ai/LogsQueuesView.vue`、`frontend/apps/admin/tests/ai/scenarios-logs.spec.ts` |
| 依据 | docs/08 §12.3、§15.6～§15.7、§16.5～§16.8、§18.3；docs/13 §10.5（P-A10、P-A11、P-A12） |
| 实现要点 | 1. P-A10 展示各场景主备模型就绪状态（未就绪跳 P-A09），支持版本化保存阈值/路由与切回历史配置。<br>2. P-A11 V1.0-a 模板正文与 Schema 只读预览、切换场景所用版本；展示 AI 题质量聚合与出题 Prompt 暂停状态，支持手动暂停、记录审核说明后恢复并重登记滞留题重验。<br>3. P-A12 调用统计区分未知用量、未知费用与零外发拦截；调用日志分页查询与系统调用原文抽屉（学生调用仅当存在 `guardian_trace` 时走 §12.3，纯管理员只看元数据）；队列与全局死信仅只读监控，不提供页面执行生产作业按钮。 |
| 验收标准 | 覆盖 P-A10～P-A12 布局表全部区块与状态；单测验证纯管理员不展示学生调用原文、Prompt 恢复必填审核说明与队列页无写操作入口；与后端联调通过；同时满足本节通用页面验收（统计表与日志表窄屏可横滑）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/admin test tests/ai/scenarios-logs.spec.ts` |
| 建议工具 | Codex / Antigravity |
| 并行组 | L22 |

#### D8-328 管理端账号角色与同意书版本管理（P-A13、P-A16）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/admin` |
| 估算 | 1.5 人日 |
| 依赖 | D8-322、D8-109、D8-110、D8-116 |
| 允许修改 | `frontend/apps/admin/src/views/users/AccountsView.vue`、`frontend/apps/admin/src/views/ops/ConsentsView.vue`、`frontend/apps/admin/tests/users/accounts-consents.spec.ts` |
| 依据 | docs/08 §13.3～§13.5；docs/13 §10.5（P-A13、P-A16） |
| 实现要点 | 1. P-A13 支持成人账号增改/停用/重置密码（保护最后一个管理员不可停用/降权），为已有学生档案创建独立登录账号、生成或撤销登录码（**登录码明文仅当次弹窗展示，关闭后不可再查**），维护监护关系与主监护人。<br>2. 停用账号或重置密码前明确提示“目标账号所有现有会话将立即失效”（`docs/08 §13.3`）；拦截并清晰提示“最后一个管理员”保护错误码，不误改当前列表状态。<br>3. P-A16 展示同意书版本历史与正文（已发布正文只读），发布新版本前确认设为现行版；支持按只读学生目录核对签署/撤回与图片授权历史（不暴露家长授权写操作）。 |
| 验收标准 | 覆盖 P-A13、P-A16 全部区块与状态；单测覆盖登录码明文一次性展示、停用/重密会话失效提示、最后一个管理员保护与已发布同意书只读态；与后端联调通过；同时满足本节通用页面验收（表格窄屏可横滑）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/admin test tests/users/accounts-consents.spec.ts` |
| 建议工具 | Codex |
| 并行组 | L17 |

#### D8-329 管理端备份与还原（P-A14）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/admin` |
| 估算 | 1.5 人日 |
| 依赖 | D8-322、D8-035、D8-040、D8-030、D8-012 |
| 允许修改 | `frontend/apps/admin/src/views/ops/BackupRestoreView.vue`、`frontend/apps/admin/tests/ops/backup-restore.spec.ts` |
| 依据 | docs/05 §2.9；docs/06 §3.8.4；docs/08 §3.3.1、§17.2～§17.3、§17.7；docs/13 §10.3、§10.6；`prototypes/admin/a14-backup.html` |
| 实现要点 | 1. 展示自动备份策略（北京时间 03:00、30 天保留）与独立删除登记健康；手动备份（AO-03）带 `Idempotency-Key` 入队并按 AO-02 轮询。<br>2. 申请还原先按 AO-02 核实 `is_restorable`（区分到期与物理清除），弹窗要求勾选覆盖与补删确认 + 重输密码提交 AO-05；仅 `approved` 且 `cancellable` 时展示宿主机命令与取消按钮（AO-08）。<br>3. 业务返回 `503 MAINTENANCE` 时跳转 P-C04 仅观测 `/ready`；开放后重新验证管理员会话并回本页核对 AO-07 与 AO-19 最终结果与告警。 |
| 验收标准 | 复现 `docs/13 §10.3` 全部 19 种状态；单测覆盖不可还原行拦截、取消与接管冲突刷新、重输密码错误保留目标与勾选状态；与后端联调通过；同时满足本节通用页面验收（备份与请求表窄屏可横滑）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/admin test tests/ops/backup-restore.spec.ts` |
| 建议工具 | Antigravity / Codex |
| 并行组 | L17 |

#### D8-330 管理端操作审计日志与学生数据导出删除（P-A15、P-A17）

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/admin` |
| 估算 | 1.5 人日 |
| 依赖 | D8-322、D8-047、D8-048、D8-036、D8-037、D8-038、D8-012、D8-027 |
| 允许修改 | `frontend/apps/admin/src/views/ops/AuditLogsView.vue`、`frontend/apps/admin/src/views/ops/StudentDataView.vue`、`frontend/apps/admin/tests/ops/audit-student-data.spec.ts` |
| 依据 | docs/08 §4.2、§13.4、§17.4～§17.5、§18.4～§18.5；docs/13 §1 第 9 条、§5.7、§10.5（P-A15、P-A17）、§10.6 |
| 实现要点 | 1. P-A15 只读游标分页查询审计日志（不展示请求载荷、题文或学生内容），支持同步审计链校验（区分校验失败与从未校验）。<br>2. P-A17 仅经只读学生目录选择目标（无学习内容预览）；整档导出弹重输密码，仅发起人且工件在 24 小时有效期内显示下载按钮（走 `X-Download-Token`）。<br>3. 整档删除按危险确认流执行：查看删除预览与备份保留期 → 弹重输密码 + 输入学生昵称（不一致时禁用 `[永久删除]`）+ 确认保留期，单次提交 AO-15；展示登记/阻断/清除/完成阶段，仅接口标 `retryable=true` 的管理员请求显示续跑按钮（同样弹重输密码）。 |
| 验收标准 | 覆盖 P-A15、P-A17 全部区块与状态；单测覆盖昵称不一致禁用删除、导出下载权属限制与 `retryable=false` 隐藏续跑；与后端联调通过；同时满足本节通用页面验收（审计日志表窄屏可横滑）。 |
| 验证命令 | `pnpm --dir frontend --filter @app/admin test tests/ops/audit-student-data.spec.ts` |
| 建议工具 | Claude / Codex |
| 并行组 | L17 |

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

## 7. 第九阶段：AI 接入与效果测试（D9-001～099）

> 状态：T027 已填写（16 张卡，D9-001～D9-016，估算合计 21.5 人日）。第九阶段**不新增功能**，只接真实厂商、实装 PaddleOCR、建样本集、校准阈值、迭代 Prompt、出准确率报告（决策 0015）。第八阶段全部里程碑通过（§10.1 M5）后才开始写代码；样本照片由用户提供，可以在第八阶段进行中先采集和标注（不涉及代码）。

**本节预期提供的能力**：〈样本集与标注规范〉D9-001 · 〈评测框架〉D9-002 · 〈DeepSeek 适配〉D9-003 · 〈百炼视觉适配〉D9-004 · 〈第二视觉模型对比〉D9-005 · 〈PaddleOCR 实装〉D9-006 · 〈Embedding 选型〉D9-007 · 〈阈值校准〉D9-008 · 〈隐私样本回归〉D9-009 · 〈识别 Prompt 迭代〉D9-010 · 〈AI 出题抽查〉D9-011 · 〈知识点匹配评测〉D9-012 · 〈诊断与周报评估〉D9-013 · 〈厂商故障实测〉D9-014 · 〈资源与参数实测〉D9-015 · 〈准确率报告〉D9-016

**约定**：命令从 `backend/` 运行；本节卡通用完成标准同 §2.4。真实厂商调用只在手动联调时做，测试默认用录制回放或桩，不含真实 Key；评测数据与报告原始文件只放 `samples/`（`.gitignore` 已忽略）。不预设达标值，所有指标写明样本数与日期，未实测的写“未测”（AGENTS 原则 7）。第六阶段与 T026 遗留的“转 D9”项已落到卡：T006 P2-1→D9-004，P2-3→D9-004，P2-4→D9-003，P3（身份标签）→D9-009。

#### D9-001 样本集建立与标注规范

| 字段 | 内容 |
| --- | --- |
| 模块 | `samples/`、`backend/scripts/evaluation` |
| 估算 | 1.5 人日 |
| 依赖 | D8-001 |
| 允许修改 | `samples/**`（被 `.gitignore` 忽略，只放本地）、`backend/scripts/evaluation/schema.py`、`backend/scripts/evaluation/validate_samples.py`、`backend/tests/unit/scripts/test_sample_schema.py`、`docs/15-测试与验收方案.md` §2 |
| 依据 | docs/15 §1～§2；PRD（docs/03）§10 第 2、4、7 项；docs/09 §5；F-REC-12 |
| 实现要点 | 1. 作业与试卷照片不少于 100 张，只做数学五年级上册，类型分层覆盖印刷、手写、批改痕迹、公式与分数、竖式、几何图形、表格和整张多页试卷（F-REC-12）；知识点匹配标注不少于 200 题；AI 题抽查表不少于 50 道（抽查结果由 D9-011 填）。照片由用户提供，本卡不替用户采集。<br>2. 标注格式用 Pydantic 模型加 JSON Schema 定义：逐字段真值（题干、学生答案、拆题边界、红笔、主知识点、次知识点）、`source_paper_id`、题型、`masked` 标记、样本版本号。校准集与留出集**按来源试卷**拆分，不按单张图拆（docs/09 §5）。<br>3. 图片与真值只放在 `samples/`；姓名、班级、学号入库前人工遮挡并标 `masked=true`。仓库里只提交 schema、校验脚本与单测，不提交任何图片或真值（AGENTS“数据与安全”）。<br>4. 另备一组含身份标签的脱敏样本（姓名、学号、班别、考生号、准考证号、座号），优先用合成卷头，真实照片须先遮挡，供 D9-009 使用。<br>5. 样本清单文件记录样本版本、数量、日期与标注人；换样本集必须升版本号。 |
| 验收标准 | 用 3 份合成样本跑 `validate_samples`，schema 校验通过并输出各类型数量；缺字段、`source_paper_id` 缺失、校准集与留出集共用同一来源试卷都报错。`git status --short` 看不到 `samples/` 下任何文件。真实样本的数量与类型分布在 D9-016 引用。 |
| 验证命令 | `uv run python -m scripts.evaluation.validate_samples samples/`<br>`uv run pytest tests/unit/scripts/test_sample_schema.py`<br>`git status --short` |
| 建议工具 | Claude（标注由用户完成） |
| 并行组 | L2 |

#### D9-002 评测框架：识别链路逐字段指标

| 字段 | 内容 |
| --- | --- |
| 模块 | `backend/scripts/evaluation` |
| 估算 | 1.5 人日 |
| 依赖 | D8-129、D8-133、D9-001 |
| 允许修改 | `backend/scripts/evaluation/run_recognition.py`、`backend/scripts/evaluation/metrics.py`、`backend/tests/unit/scripts/test_metrics.py`、`backend/tests/integration/scripts/test_run_recognition.py` |
| 依据 | docs/09 §5、§7；docs/15 §1；PRD §10 第 2、3 项；docs/06 §7 |
| 实现要点 | 1. 评测只经 `app.ai` 与识别服务接口调用，图片逐次经 D8-128 的 `image_gate`，不直连厂商 SDK、不绕过授权。<br>2. 输出逐字段、分类型的指标：通过阈值的错误数与总数、转人工比例、不同分数段的实际正确率、拆题边界准确率；每份报告写明样本版本、数量、模型、Prompt 版本、阈值与运行日期。<br>3. 校准集与留出集严格分开：选阈值只允许读校准集，脚本在留出集上请求选阈值即报错。<br>4. 没有样本也要能测代码：用桩模型与合成样本跑通指标计算，单测覆盖空分母显示“无数据”而不是 0。<br>5. 原始输出与逐例结果写在 `samples/reports/`（不入库），汇总表由 D9-016 写进 docs/15。 |
| 验收标准 | 桩模型加 3 份合成样本跑出报告，字段齐全且分母为 0 的项显示无数据；在留出集上选阈值被拒绝；报告里没有学生标识。 |
| 验证命令 | `uv run pytest tests/unit/scripts/test_metrics.py tests/integration/scripts/test_run_recognition.py` |
| 建议工具 | Claude |
| 并行组 | L23 |

#### D9-003 DeepSeek 文本适配与官方文档确认

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 1.0 人日 |
| 依赖 | D8-101、D8-111、D8-114 |
| 允许修改 | `backend/app/ai/providers/deepseek.py`、`backend/tests/integration/ai/test_deepseek_replay.py`、`docs/09-AI模型接入设计.md` §2（核对记录） |
| 依据 | docs/09 §1～§3；docs/06 §3.4；决策 0015；T006 审核遗留 P2-4（见 T026 处理表） |
| 实现要点 | 1. 先按当期官方文档确认 `deepseek-flash` 是否支持图片输入与 JSON 模式，再用合成探针（D8-114）实测；文档日期、链接、结论写进 docs/09 §2，不凭记忆。<br>2. 图片能力不成立时只把它配置给文本场景（出题、审题、周报、知识点草拟），P-A09 标明不可用于识别；成立时才进入识别候选，仍须逐次经 `image_gate`。<br>3. 适配代码只放 `app/ai/providers/deepseek.py`，业务代码不得 import 厂商 SDK；API Key 只经管理端加密存储，测试里不出现真实 Key。<br>4. 用录制回放测试固定请求与响应形状，真实调用只在手动联调时做，并记录用量与耗时。 |
| 验收标准 | 合成探针对文本与（若支持）图片能力给出确定结论；回放测试通过；docs/09 §2 有本次核对记录（日期、链接、结论）；`rg "sk-" backend` 无命中。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_deepseek_replay.py`<br>`uv run pytest tests/integration/ai/test_synthetic_probe.py` |
| 建议工具 | Codex |
| 并行组 | L15 |

#### D9-004 通义千问视觉（百炼）适配与独立复核验证

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai`、`recognition` |
| 估算 | 1.5 人日 |
| 依赖 | D8-101、D8-114、D8-128 |
| 允许修改 | `backend/app/ai/providers/bailian.py`、`backend/tests/integration/ai/test_bailian_replay.py`、`backend/tests/integration/recognition/test_independent_review.py`、`docs/09-AI模型接入设计.md` §2 |
| 依据 | docs/09 §2～§5；docs/06 §3.4；T006 审核遗留 P2-1、P2-3（见 T026 处理表） |
| 实现要点 | 1. 对照百炼官方 API 模型文档核对模型标识、图片输入限制（大小、分辨率、数量）与区域端点；docs/09 里引用了工作流节点的地方改引模型 API 文档（T006 P2-3）。<br>2. 接收方进入图片厂商清单，逐次经 `image_gate`：合成卷头含姓名、学号等标签时零字节外发。<br>3. 独立复核：识别用的模型与复核用的模型必须不同；若只有同一视觉模型可用，复核保持人工（T006 P2-1），不得显示为“已独立复核”。<br>4. 用录制回放固定响应形状；真实调用只在手动联调时做。 |
| 验收标准 | 回放测试通过；复核模型与识别模型相同时不产生“独立复核”标记；`image_gate` 拦截的合成样本零外发；docs/09 引用已更新。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_bailian_replay.py tests/integration/recognition/test_independent_review.py` |
| 建议工具 | Codex |
| 并行组 | L19 |

#### D9-005 第二视觉模型对比

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai`（评测） |
| 估算 | 1.0 人日 |
| 依赖 | D9-002、D9-004 |
| 允许修改 | `backend/scripts/evaluation/compare_models.py`、`backend/tests/unit/scripts/test_compare_models.py`、`docs/09-AI模型接入设计.md` §5（对比结论） |
| 依据 | docs/09 §3、§5；docs/02 路线图；PRD §10 第 2 项 |
| 实现要点 | 1. 在同一批校准集样本上比较候选视觉模型（至少百炼的两个视觉模型，或百炼加另一厂商），指标与 D9-002 相同，另列单张成本与延迟。<br>2. 结论只给数据与建议，选哪个由用户确认；未确认前路由配置不改。<br>3. 被比较的第二模型同样逐次经 `image_gate`，其厂商需先入清单。 |
| 验收标准 | 对比表含样本数、日期、模型与 Prompt 版本、各指标、成本与延迟；用户确认结论后才改路由；对比脚本单测通过。 |
| 验证命令 | `uv run pytest tests/unit/scripts/test_compare_models.py` |
| 建议工具 | Claude |
| 并行组 | L24 |

#### D9-006 PaddleOCR 实装与模型文件打包

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition`、`deploy` |
| 估算 | 1.5 人日 |
| 依赖 | D8-102、D8-031、D9-001 |
| 允许修改 | `backend/app/recognition/ocr/paddle.py`、`backend/tests/integration/recognition/test_paddle_ocr.py`、`deploy/images/backend/Dockerfile`（模型文件层）、`backend/pyproject.toml`（按 D8-003 流程单独提交） |
| 依据 | docs/06 §6.1、§9；docs/09 §5；docs/16 §3；决策 0015、0017 |
| 实现要点 | 1. 在 D8-102 的 OCR 接口下实装 PaddleOCR（CPU），与固定结果替身通过同一套契约测试；模型文件打包进镜像，运行时不下载。<br>2. 依赖与模型权重按 D8-003 的流程锁定版本与哈希，补许可证与发行物审查，更新 SBOM（D8-032）。<br>3. 在识别队列运行，设置超时与内存上限；耗时与内存的实测值交 D9-015。<br>4. 本地 OCR 只作交叉比对与纯本地路径的来源，不替代视觉模型的结论。 |
| 验收标准 | 契约测试对替身与实装都通过；容器在断网下完成一次识别；SBOM 含新增依赖；样本集上的识别结果可被 D9-002 消费。 |
| 验证命令 | `uv run pytest tests/integration/recognition/test_paddle_ocr.py`<br>`uv run python scripts/sbom_check.py --image sh-backend:review` |
| 建议工具 | Codex |
| 并行组 | L14 |

#### D9-007 Embedding 选型对比

| 字段 | 内容 |
| --- | --- |
| 模块 | `generation`（评测） |
| 估算 | 1.0 人日 |
| 依赖 | D8-205、D8-206、D9-001 |
| 允许修改 | `backend/scripts/evaluation/compare_embeddings.py`、`backend/tests/unit/scripts/test_compare_embeddings.py`、`DECISIONS.md`（选型结论）、`docs/12-AI出题与质量校验设计.md` §6.1（在线向量） |
| 依据 | docs/09 §8；docs/12 §6.1；docs/07 §12.8、§12.16 |
| 实现要点 | 1. 用同一批脱敏题对比较百炼 `text-embedding-v4` 与本地 `bge-small-zh-v1.5`：同知识点异表述召回、仅数字不同的近重复误判、CPU 耗时、每千题费用。<br>2. 只对去标识的题干与知识点文本向量化。选定后记录模型、修订版、维度与归一化策略；切换须分版本重建索引并重新校准相似度阈值。<br>3. 结论写成 DECISIONS.md 的一条新决策，由用户确认后才启用；启用后“缺向量进审核”才生效（D8-205、D8-210 只建表）。 |
| 验收标准 | 对比表含样本数、日期与四项指标；用户确认后写决策并启用；近重复用例（仅数字不同）不被误判为重复题。 |
| 验证命令 | `uv run pytest tests/unit/scripts/test_compare_embeddings.py` |
| 建议工具 | Claude |
| 并行组 | L13 |

#### D9-008 识别置信度阈值 `T_conf` 校准

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai`、`recognition` |
| 估算 | 2.0 人日 |
| 依赖 | D9-002、D9-003、D9-004、D9-006 |
| 允许修改 | `backend/scripts/evaluation/calibrate_thresholds.py`、`backend/tests/unit/scripts/test_calibrate.py`、`docs/09-AI模型接入设计.md` §5（校准记录） |
| 依据 | docs/09 §5（`T_conf` 初始值与第九阶段校准段）；PRD §10 第 2、3 项 |
| 实现要点 | 1. 按适用字段逐个比较候选阈值：统计通过阈值的错误数与总数、转人工比例、不同分数段的实际正确率；选定后在留出集复核，样本不足的字段维持人工确认。<br>2. 结果以 `ai_scene_configs` 新版本发布（D8-117 的版本化配置），不改代码常量；记录样本版本、数量、模型、Prompt、阈值与审批人。<br>3. 换模型或换 Prompt 模板必须重新校准；不得宣称未实测的指标。<br>4. 验证“低置信度 100% 进入待确认队列”：在留出集上，任一适用字段低于阈值的候选没有一条进入 `ready_to_confirm`。 |
| 验收标准 | 校准报告含各字段阈值前后对比与留出集复核；新阈值通过管理端版本化发布并可切回；留出集上低置信度候选 100% 进入待确认队列。 |
| 验证命令 | `uv run pytest tests/unit/scripts/test_calibrate.py` |
| 建议工具 | Claude |
| 并行组 | L24 |

#### D9-009 隐私漏拦、误拦与红笔冲突回归

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition`、`ai` |
| 估算 | 1.0 人日 |
| 依赖 | D9-002、D8-128 |
| 允许修改 | `backend/tests/integration/recognition/test_privacy_samples.py`（读取 `samples/`，无样本时跳过并提示）、`backend/scripts/evaluation/privacy_report.py` |
| 依据 | PRD §10 第 7、10 项；docs/09 §4；docs/06 §7 隐私门槛；T006 审核遗留 P3（见 T026 处理表） |
| 实现要点 | 1. 用 D9-001 的身份标签样本（姓名、学号、班别、考生号、准考证号、座号）逐例跑 `image_gate`：带标签样本 100% 拦截，未授权时零外部调用（以桩与真实适配器的发送计数为准）。<br>2. 统计漏拦与误拦并逐例回归；误拦的正常样本列出原因，是否放宽由用户决定，不自行放宽规则。<br>3. 两类红笔与重算冲突各至少三例，逐例记录结果。<br>4. 验证撤回授权、切换备用厂商、排队重试、作答过程照片四种外发路径都被拦截（PRD 第 10 项）。 |
| 验收标准 | 带身份标签样本拦截率 100%；未授权零外发；四种路径各有通过的用例；报告列出漏拦与误拦的逐例清单。 |
| 验证命令 | `uv run pytest tests/integration/recognition/test_privacy_samples.py -v` |
| 建议工具 | Claude |
| 并行组 | L24 |

#### D9-010 识别 Prompt 迭代与版本发布

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 1.5 人日 |
| 依赖 | D9-008、D9-009 |
| 允许修改 | `backend/app/ai/prompts/`（识别场景模板的新版本）、`backend/tests/unit/ai/test_prompt_versions.py`、`docs/09-AI模型接入设计.md` §6（版本记录） |
| 依据 | docs/09 §5～§6；docs/07 §11.4～§11.5 |
| 实现要点 | 1. 每次 Prompt 修改都是新版本，不覆盖旧版本；用 D9-002 在校准集上比较前后版本，在留出集确认没有退步，再经管理端 P-A11 切换。<br>2. 模板与 Schema 同版本管理，输出仍由 Pydantic 与 JSON Schema 校验；图片与文字内容一律视为数据，加入提示词注入的回归样本。<br>3. 换 Prompt 后触发 D9-008 的重新校准判断，记录是否需要。 |
| 验收标准 | 至少一轮迭代有前后对比；留出集指标不低于旧版本（或记录退步并保留旧版本）；注入样本不改变输出结构。 |
| 验证命令 | `uv run pytest tests/unit/ai/test_prompt_versions.py` |
| 建议工具 | Claude |
| 并行组 | L25 |

#### D9-011 AI 出题质量：50 题抽查与 Prompt 迭代

| 字段 | 内容 |
| --- | --- |
| 模块 | `generation` |
| 估算 | 2.0 人日 |
| 依赖 | D8-208、D9-003、D9-001 |
| 允许修改 | `backend/app/ai/prompts/`（出题与审题模板新版本）、`backend/scripts/evaluation/question_audit.py`、`backend/tests/unit/scripts/test_question_audit.py` |
| 依据 | PRD §10 第 4、9 项；docs/12 §3～§4、§8；docs/15 §2 |
| 实现要点 | 1. 用真实模型生成不少于 50 道五上数学题，覆盖七种出题模式，人工逐题核对答案；抽查表记录抽查人与日期。<br>2. 答案错误必须为 0 才算达标；出现错误时按原因归类（Prompt、校验管线、模型能力），修 Prompt 或补校验后重新抽样，不得从样本里剔除。<br>3. 统计七项校验在真实模型下的通过率、自动重生成次数与进入 `needs_review` 的比例。<br>4. 核对“改写后未重算的题、无法程序化重算的题”仍无法进入练习与打印（PRD 第 9 项）。 |
| 验收标准 | 抽查表有不少于 50 题的逐题结论；答案错误数为 0 或如实记录未达标并写明处理；七项通过率统计齐全。 |
| 验证命令 | `uv run pytest tests/unit/scripts/test_question_audit.py`<br>`uv run pytest tests/integration/generation -k publish_gate` |
| 建议工具 | Claude（抽查由用户完成） |
| 并行组 | L20 |

#### D9-012 知识点匹配准确率评测

| 字段 | 内容 |
| --- | --- |
| 模块 | `recognition`、`curriculum` |
| 估算 | 1.5 人日 |
| 依赖 | D9-002、D9-008 |
| 允许修改 | `backend/scripts/evaluation/run_kp_matching.py`、`backend/tests/unit/scripts/test_kp_matching_metrics.py` |
| 依据 | PRD §10 第 2 项；docs/09 §5；docs/10；docs/15 §2 |
| 实现要点 | 1. 用不少于 200 题的标注集分别报告主知识点与次知识点的匹配准确率，并按题型或类型分列。<br>2. 低于阈值的知识点候选进入待确认，报告转人工比例；匹配只用已发布知识点版本。<br>3. 错误样例按原因归类（知识点边界、教材单元错位、题面缺失），供 D9-010 迭代使用。 |
| 验收标准 | 报告含样本数、日期、主次知识点准确率、转人工比例与错误归类；统计脚本单测通过。 |
| 验证命令 | `uv run pytest tests/unit/scripts/test_kp_matching_metrics.py` |
| 建议工具 | Claude |
| 并行组 | L25 |

#### D9-013 诊断与周报文案的真实模型评估

| 字段 | 内容 |
| --- | --- |
| 模块 | `report` |
| 估算 | 1.0 人日 |
| 依赖 | D8-223、D8-225、D9-003 |
| 允许修改 | `backend/app/ai/prompts/`（周报与诊断文案模板新版本）、`backend/scripts/evaluation/report_audit.py`、`backend/tests/unit/scripts/test_report_audit.py` |
| 依据 | docs/11 §10；docs/12；docs/13 §1 第 6、7 条；AGENTS 原则 4 |
| 实现要点 | 1. AI 只写解释与建议文案，不改任何分数与掌握度状态；校验输出里的数字与确定性计算结果一致，不一致即拒收。<br>2. 抽查不少于 20 份周报与诊断：结论带事实、推测、待确认三标签，学生版不出现排名、分数、负面评价词（`check:student-copy`）。<br>3. 记录抽查人与日期，问题归因后迭代 Prompt 版本。 |
| 验收标准 | 抽查表不少于 20 份，数字一致率与标签使用正确率如实记录；学生版文案检查通过。 |
| 验证命令 | `uv run pytest tests/unit/scripts/test_report_audit.py`<br>`pnpm --dir frontend check:student-copy` |
| 建议工具 | Claude |
| 并行组 | L28 |

#### D9-014 厂商故障、限流与降级实测

| 字段 | 内容 |
| --- | --- |
| 模块 | `ai` |
| 估算 | 1.0 人日 |
| 依赖 | D9-003、D9-004、D8-118 |
| 允许修改 | `backend/tests/integration/ai/test_real_provider_faults.py`（默认跳过，手动联调时开启）、`docs/15-测试与验收方案.md` §4（实测记录） |
| 依据 | docs/09 §3；docs/15 §3 第 12、13 项；docs/06 §3.4 |
| 实现要点 | 1. 用真实厂商逐项触发超时、429 限流、非法 JSON、鉴权失败，验证重试、备用切换与降级路径；触发方式用错误 Key、极小超时等低成本手段，避免大量付费调用。<br>2. 核对重试预算、备用厂商切换后重新过 `image_gate`、失败后任务状态与提示文案。<br>3. 不同厂商可在管理端切换并生效，切换后新作业使用新路由，旧作业不受影响。 |
| 验收标准 | 四类故障各有实测记录与结果；切换厂商与切回均有记录；测试默认跳过且不含真实 Key。 |
| 验证命令 | `uv run pytest tests/integration/ai/test_real_provider_faults.py -m manual` |
| 建议工具 | Claude |
| 并行组 | L20 |

#### D9-015 资源与参数实测、docs/06 §9 参数修正

| 字段 | 内容 |
| --- | --- |
| 模块 | `core`、`deploy` |
| 估算 | 1.5 人日 |
| 依赖 | D9-006、D9-004、D9-014 |
| 允许修改 | `docs/06-技术选型与架构设计.md` §9（参数表与版本号）、`backend/app/core/config.py`（默认值）、`deploy/compose.yaml`（资源限制）、`docs/15-测试与验收方案.md` §4（实测记录） |
| 依据 | docs/06 §9、§3.4；docs/16 §1；D8-004 |
| 实现要点 | 1. 在目标规格（4 核 8 GB、无 GPU）上实测：单张照片识别耗时、PaddleOCR 与 worker 内存、并发上传、PDF 渲染耗时、备份耗时与磁盘增长。<br>2. 按实测修正 `DISPATCH_LOCK_TIMEOUT`、租约时长、队列并发、请求超时等参数，参数表升新版本号，`Settings` 默认值与之同步。<br>3. 每项调整写明实测值、日期与规格；未实测的参数保持初值并标注。 |
| 验收标准 | 参数表有新版本号与实测依据；`Settings` 与参数表一致性测试通过；容器在限定内存下完成一次完整识别与一次 PDF 渲染。 |
| 验证命令 | `uv run pytest tests/unit/core/test_settings_match_doc.py`<br>`docker compose -f deploy/compose.yaml config` |
| 建议工具 | Codex |
| 并行组 | L21 |

#### D9-016 准确率报告与 PRD 验收数据汇总

| 字段 | 内容 |
| --- | --- |
| 模块 | 文档 |
| 估算 | 1.0 人日 |
| 依赖 | D9-008、D9-009、D9-011、D9-012、D9-013 |
| 允许修改 | `docs/15-测试与验收方案.md` §5（准确率报告）、`CHANGELOG.md`；`PROGRESS.md` 由规划者在合并后更新 |
| 依据 | docs/15 §1；PRD §10 第 2～4、7、9、10 项 |
| 实现要点 | 1. 汇总题干识别、学生答案识别、拆题、知识点匹配的准确率，按 F-REC-12 类型分别列出；每个数字注明样本数与日期。<br>2. 不预设达标值：未达标的项如实写出，由用户决定接受或回到 D9-008、D9-010 继续迭代。<br>3. 列出 PRD §10 中依赖 AI 效果的各项（识别 2、低置信度 3、AI 题 4、隐私 7、发布规则 9、外发路径 10）的实测结果与证据位置。<br>4. 没有实测数据的项写“未测”，不写估计值。 |
| 验收标准 | docs/15 §5 的每个指标都有样本数与日期；PRD 第 2、3、4、7、9、10 项各有结果或“未测”及原因；用户阶段验收时可逐项复核。 |
| 验证命令 | `rg -n "样本数|日期" docs/15-测试与验收方案.md` |
| 建议工具 | Claude |
| 并行组 | L29 |

## 8. 第十阶段：联调、测试、部署与验收（D10-001～099）

> 状态：T027 已填写（16 张卡，D10-001～D10-016，估算合计 24.0 人日）。第十阶段**不新增功能**：发现缺陷回到对应开发卡修复，不在本节的卡里改业务逻辑。

**本节预期提供的能力**：〈主流程端到端〉D10-001～D10-004 · 〈越权与隔离复测〉D10-005 · 〈删除与还原演练复测〉D10-006 · 〈验证清单执行〉D10-007、D10-008 · 〈性能冒烟〉D10-009 · 〈真机与 HEIC 复测〉D10-010 · 〈docs/15 定稿〉D10-011 · 〈docs/16 定稿〉D10-012、D10-013 · 〈生产镜像〉D10-014 · 〈生产部署与演练〉D10-015 · 〈用户验收〉D10-016

**约定**：端到端用例对应 docs/05 §2 的九条主流程（2.1～2.9），分四张卡；docs/15 §3 的 17 项验证清单分两张卡执行。涉及真实服务器、域名、备案号与生产密钥的步骤由用户执行或在场确认，生产密钥与真实学生信息不写入仓库。打标签、推送、部署须用户在当次会话明确授权（AGENTS §4）。

#### D10-001 端到端（一）：初始化、账号、授权、拍错题确认入库

| 字段 | 内容 |
| --- | --- |
| 模块 | `frontend/e2e` |
| 估算 | 2.0 人日 |
| 依赖 | D8-306、D8-305、D8-307、D8-314、D8-321 |
| 允许修改 | `frontend/e2e/flows/01-setup-and-capture.spec.ts`、`frontend/e2e/fixtures/` |
| 依据 | docs/05 §2.1、§2.2；docs/13 §8.2～§8.3、§8.7～§8.10；PRD §10 第 5 项 |
| 实现要点 | 1. 默认用桩模型跑，真实模型的路径由 D10-007 的手工清单覆盖；测试数据全部合成。<br>2. 覆盖：首次初始化向导、创建家长与学生、首次签署与逐厂商授权、手机视口拍照上传、识别队列、低置信度人工确认、入库；未授权时零外发、撤回授权后排队任务显示已撤回。<br>3. 每个用例用独立数据库与存储目录，失败时保留截图与网络日志（不含学生真实信息）。 |
| 验收标准 | 本条主流程的用例全部通过；撤回授权与未授权的外发计数为零；失败用例会留下可复盘的截图。 |
| 验证命令 | `pnpm --dir frontend e2e -- 01-setup-and-capture` |
| 建议工具 | Codex |
| 并行组 | L25 |

#### D10-002 端到端（二）：举一反三、审核、作答、判分、掌握度与复习

| 字段 | 内容 |
| --- | --- |
| 模块 | `frontend/e2e` |
| 估算 | 2.0 人日 |
| 依赖 | D8-306、D8-308、D8-310、D8-315、D8-316 |
| 允许修改 | `frontend/e2e/flows/02-generate-practice-mastery.spec.ts` |
| 依据 | docs/05 §2.3、§2.4；docs/13 §7；PRD §10 第 5、9、12 项 |
| 实现要点 | 1. 覆盖：从错题发起举一反三、AI 题经七项校验后发布、家长抽检与下架、学生作答含三级提示与过程照片、交卷判分、掌握度变化、复习排期与今日复习。<br>2. 验证未经校验的 AI 题进不了练习，改写后未重算的题进不了练习与打印。<br>3. 学生端页面不出现正确率百分比、排名与负面评价词。 |
| 验收标准 | 主流程用例全部通过；无法重算的题无法发布；今日复习与每日巩固各自可完成。 |
| 验证命令 | `pnpm --dir frontend e2e -- 02-generate-practice-mastery` |
| 建议工具 | Codex |
| 并行组 | L30 |

#### D10-003 端到端（三）：改判重放、知识点建设、组卷打印

| 字段 | 内容 |
| --- | --- |
| 模块 | `frontend/e2e` |
| 估算 | 2.0 人日 |
| 依赖 | D8-306、D8-317、D8-324、D8-319、D8-226 |
| 允许修改 | `frontend/e2e/flows/03-regrade-kp-print.spec.ts` |
| 依据 | docs/05 §2.5～§2.7；docs/13 §8、§9、§10；PRD §10 第 1、5、11 项 |
| 实现要点 | 1. 覆盖：家长人工改判后重放、卡片与周报“数据已更新”标记；管理员导入知识点草稿、家长快审与发布；组卷、预览、生成 PDF 与限时下载，失效题被拦。<br>2. 验证换学期或教材版本后原错题仍可按原年级学期和教材查到，最近练习时间随练习更新（PRD 第 11 项）。<br>3. PDF 以文件存在、页数与关键文字断言，版式由 D10-008 的人工清单复核。 |
| 验收标准 | 主流程用例全部通过；改判后掌握度与卡片重放；失效题无法加入组卷。 |
| 验证命令 | `pnpm --dir frontend e2e -- 03-regrade-kp-print` |
| 建议工具 | Codex |
| 并行组 | L30 |

#### D10-004 端到端（四）：诊断、周报、导出、删除、备份与还原

| 字段 | 内容 |
| --- | --- |
| 模块 | `frontend/e2e` |
| 估算 | 2.0 人日 |
| 依赖 | D8-306、D8-316、D8-318、D8-329、D8-330 |
| 允许修改 | `frontend/e2e/flows/04-report-ops.spec.ts` |
| 依据 | docs/05 §2.8、§2.9；docs/13 §10.2～§10.3；PRD §10 第 5、6、12 项 |
| 实现要点 | 1. 覆盖：仪表盘下钻到练习记录、诊断三标签、周报生成与阅读；管理员整档导出下载、整档删除、手动备份、申请还原并取消。<br>2. 真实还原执行在 Linux 或 WSL2 的 D10-006 演练里做，本卡只覆盖管理端页面行为与维护页 P-C04。<br>3. 维护期间业务端点返回 503，页面落到维护卡，开放后重新验证会话。 |
| 验收标准 | 主流程用例全部通过；下钻链接可达；维护页与开放后的会话重验行为正确。 |
| 验证命令 | `pnpm --dir frontend e2e -- 04-report-ops` |
| 建议工具 | Codex |
| 并行组 | L30 |

#### D10-005 越权与学生隔离复测

| 字段 | 内容 |
| --- | --- |
| 模块 | `tests/authz` |
| 估算 | 1.5 人日 |
| 依赖 | D8-016、D8-049、D8-226 |
| 允许修改 | `backend/tests/authz/`（补全跳过项的收口）、`backend/tests/integration/test_isolation_e2e.py` |
| 依据 | PRD §10 第 6 项；docs/06 §3.2、§7；docs/15 §3 第 15 项；AGENTS“数据与安全” |
| 实现要点 | 1. `AUTHZ_FINAL=1` 下越权测试不允许任何剩余跳过项；新增路由和作业类型自动进入生成器。<br>2. 用两个学生、两位家长、一位管理员的真实数据，对每个家庭端与管理端路由检查跨学生访问、学生访问家长端、家长访问管理端，期望 401、403 或 404 的一致语义。<br>3. 检查日志、错误响应与 OpenAPI 示例没有泄露他生 ID、存储路径与 API Key。 |
| 验收标准 | `AUTHZ_FINAL=1 pytest tests/authz` 零失败零跳过；隔离集成测试通过；泄露检查无命中。 |
| 验证命令 | `AUTHZ_FINAL=1 uv run pytest tests/authz -rs`<br>`uv run pytest tests/integration/test_isolation_e2e.py` |
| 建议工具 | Claude |
| 并行组 | L29 |

#### D10-006 删除与还原演练复测（含“删除后还原”）

| 字段 | 内容 |
| --- | --- |
| 模块 | `tests/ops`、`deploy` |
| 估算 | 1.5 人日 |
| 依赖 | D8-045、D8-046、D10-005 |
| 允许修改 | `backend/tests/ops/drills/`（补缺口）、`docs/15-测试与验收方案.md` §4（演练记录） |
| 依据 | PRD §10 第 6 项；docs/06 §3.8.5；docs/15 §3 第 16 项；docs/07 §16 |
| 实现要点 | 1. 在 Linux（或 WSL2）用真实 Docker 卷跑完 docs/06 §3.8.5 的全部行，含“导出整档后删除该学生，再从含该包的备份还原，被删数据补删”。<br>2. 演练记录每一行的命令、结果与日期，失败项回到对应开发卡修复，不在本卡改业务逻辑。<br>3. 确认还原后审计链重建、登记合并与分阶段开放都正常。 |
| 验收标准 | docs/06 §3.8.5 全部行有通过记录；“删除后还原”场景通过；还原后 `/ready` 为就绪且孤立行检查为零。 |
| 验证命令 | `uv run pytest tests/ops/drills -v` |
| 建议工具 | Claude |
| 并行组 | L30 |

#### D10-007 验证清单逐项执行（一）：第 1～9 项

| 字段 | 内容 |
| --- | --- |
| 模块 | 验收 |
| 估算 | 1.5 人日 |
| 依赖 | D9-016、D10-001、D10-002、D10-003 |
| 允许修改 | `docs/15-测试与验收方案.md` §3（逐项结果）、`samples/reports/`（不入库） |
| 依据 | docs/15 §3 第 1～9 项；PRD §10 |
| 实现要点 | 1. 逐项执行并记录：教材与知识点对应、拍照识别错题、一图多题拆分、学科与知识点匹配、低置信度进人工确认、相似题范围、AI 题答案、答题后记录更新、新错题自动回流。<br>2. 每项写命令或操作步骤、结果、日期与执行人；依赖真实模型的项引用 D9-016 的数据，不重复宣称。<br>3. 失败项登记到 PROGRESS 待办并指向开发卡，不在清单里改写标准。 |
| 验收标准 | 第 1～9 项均有通过、失败或未测的明确记录；没有只写“通过”不写依据的项。 |
| 验证命令 | `rg -n "第 ?[1-9] ?项" docs/15-测试与验收方案.md` |
| 建议工具 | Claude（用户参与人工项） |
| 并行组 | L31 |

#### D10-008 验证清单逐项执行（二）：第 10～17 项

| 字段 | 内容 |
| --- | --- |
| 模块 | 验收 |
| 估算 | 1.5 人日 |
| 依赖 | D10-004、D10-005、D10-006、D10-010 |
| 允许修改 | `docs/15-测试与验收方案.md` §3（逐项结果） |
| 依据 | docs/15 §3 第 10～17 项；PRD §10 |
| 实现要点 | 1. 逐项执行并记录：掌握度变化合理（docs/11 §12 回归用例）、诊断有真实数据依据、厂商可切换、失败可重试降级、手机端体验、学生隔离、备份与恢复、组卷打印 PDF 版式。<br>2. PDF 版式用人工清单复核：A4、页边距、公式、配图、答案页，样张存 `samples/reports/`。<br>3. 同样写明命令或步骤、结果、日期与执行人。 |
| 验收标准 | 第 10～17 项均有明确记录；PDF 版式人工清单有勾选与样张；掌握度回归 R1～R40 全部通过。 |
| 验证命令 | `uv run pytest tests/regression/mastery -v` |
| 建议工具 | Claude（用户参与人工项） |
| 并行组 | L31 |

#### D10-009 性能与并发冒烟

| 字段 | 内容 |
| --- | --- |
| 模块 | `tests/perf` |
| 估算 | 1.0 人日 |
| 依赖 | D9-015、D10-001 |
| 允许修改 | `backend/tests/perf/test_smoke_load.py`、`docs/15-测试与验收方案.md` §4 |
| 依据 | docs/06 §9；docs/02 容量假设；docs/16 §1 |
| 实现要点 | 1. 按“一户一学生两位家长、少量并发”的规模做冒烟：并发上传、并发提交同一题位、并发读取仪表盘，核对没有重复判分、没有死锁、响应时间在参数表范围内。<br>2. 不做大规模压测，不宣称吞吐指标。<br>3. 实测数据写入 docs/15 并与 D9-015 的参数表交叉核对。 |
| 验收标准 | 冒烟脚本通过且无重复写入；数据与日期记入 docs/15。 |
| 验证命令 | `uv run pytest tests/perf/test_smoke_load.py -m perf` |
| 建议工具 | Codex |
| 并行组 | L26 |

#### D10-010 手机真机体验与 HEIC 兼容矩阵复测

| 字段 | 内容 |
| --- | --- |
| 模块 | `apps/web` |
| 估算 | 1.0 人日 |
| 依赖 | D8-307、D8-310 |
| 允许修改 | `docs/15-测试与验收方案.md` §3 第 14 项（记录）、`frontend/apps/web/src/capture/compat.md`（兼容矩阵） |
| 依据 | docs/06 §3.5；决策 0017；docs/13 §6、§7.2；docs/15 §3 第 14 项 |
| 实现要点 | 1. 在用户实际使用的手机与浏览器上真机操作拍错题、裁剪涂抹、答题与数字键盘；记录机型、系统、浏览器与结果。<br>2. 复测 HEIC 转码与大图内存，失败机型写进兼容矩阵并给出替代路径（如改用相机直出 JPEG）。<br>3. 弱网与离线提示按 D8-306 的行为复核。 |
| 验收标准 | 兼容矩阵每行有机型、日期与结果；主流程在目标手机上完成；不兼容项有明确提示与替代方案。 |
| 验证命令 | `pnpm --dir frontend --filter @app/web test capture` |
| 建议工具 | 用户 + Codex |
| 并行组 | L25 |

#### D10-011 docs/15 测试与验收方案定稿

| 字段 | 内容 |
| --- | --- |
| 模块 | 文档 |
| 估算 | 1.0 人日 |
| 依赖 | D10-007、D10-008 |
| 允许修改 | `docs/15-测试与验收方案.md`、`README.md`（文档状态）、`CHANGELOG.md` |
| 依据 | docs/15；AGENTS 阶段 10；PRD §10 |
| 实现要点 | 1. 把骨架中的“待建立、待编写”换成实际：样本集规模、验证清单结果、自动化测试清单、回归用例清单与执行命令。<br>2. 每个指标带样本数与日期，未测项明确列出。<br>3. 版本升到 v1.0，写修订记录。 |
| 验收标准 | docs/15 无“待编写”“待建立”残留；每条验证都能追到命令或记录。 |
| 验证命令 | `rg -n "待编写|待建立" docs/15-测试与验收方案.md` |
| 建议工具 | Claude |
| 并行组 | L32 |

#### D10-012 docs/16 部署步骤与配置密钥定稿

| 字段 | 内容 |
| --- | --- |
| 模块 | 文档、`deploy` |
| 估算 | 1.5 人日 |
| 依赖 | D8-031、D8-013、D8-004 |
| 允许修改 | `docs/16-系统部署说明.md` §4～§5、`deploy/README.md`、`.env.example`（核对） |
| 依据 | docs/16；docs/06 §3.6、§3.7、§3.10；决策 0017、0018 |
| 实现要点 | 1. 写清从空服务器到可用的步骤：安装 Docker、拉镜像、配置域名与 HTTPS、`.env`、初始化令牌、首次登录；每步给命令与预期输出。<br>2. 配置与密钥：哪些在 `.env`、哪些在系统里加密保存、`MASTER_KEY` 与删除登记密钥的备份位置与轮换；`.env` 不进仓库。<br>3. 在一台干净的 Linux 机器或虚拟机上按文档逐条执行验证，文档里每个命令都是实际运行过的。 |
| 验收标准 | 按文档从零完成一次部署演练并记录；文档中无未运行过的命令。 |
| 验证命令 | `docker compose -f deploy/compose.yaml config` |
| 建议工具 | Claude |
| 并行组 | L14 |

#### D10-013 docs/16 备份恢复与升级回滚定稿

| 字段 | 内容 |
| --- | --- |
| 模块 | 文档 |
| 估算 | 1.0 人日 |
| 依赖 | D8-046、D8-044、D10-012 |
| 允许修改 | `docs/16-系统部署说明.md` §6～§7 |
| 依据 | docs/16；docs/06 §3.8、§3.9；决策 0018 |
| 实现要点 | 1. 备份：自动备份时间、保留、异地存放；还原：宿主机 `restore` 脚本的完整步骤、取消与放弃、墓碑含义、还原后检查。<br>2. 升级与回滚：迁移前备份、镜像版本标签、迁移失败的回滚、不可逆迁移的限制。<br>3. 每步引用实际演练记录（D10-006、D10-015）。 |
| 验收标准 | 备份、还原、升级、回滚四节完整，每个步骤能指向一次实际演练记录。 |
| 验证命令 | `rg -n "待编写" docs/16-系统部署说明.md` |
| 建议工具 | Claude |
| 并行组 | L20 |

#### D10-014 生产镜像构建与国内镜像仓库

| 字段 | 内容 |
| --- | --- |
| 模块 | `deploy` |
| 估算 | 1.5 人日 |
| 依赖 | D8-032、D9-006、D10-012 |
| 允许修改 | `deploy/images/`、`deploy/scripts/build_and_push.sh`、CI 工作流文件（平台以 D8-001 与 §10.5 待确认 A1 的结论为准） |
| 依据 | docs/06 §6.1、§3.10；docs/16 §3；决策 0017 |
| 实现要点 | 1. 在本机或 CI 构建生产镜像（后端、前端静态、nginx、含 PaddleOCR 模型与 Chromium 的 worker），推送到国内镜像仓库；服务器只拉镜像，不访问 GitHub。<br>2. 构建用国内依赖镜像源，依赖锁版本并校验哈希；镜像用固定标签与摘要。<br>3. 构建后跑 SBOM 与许可证检查（D8-032），结果存档。 |
| 验收标准 | 干净环境能从零构建并推送；服务器拉取成功；SBOM 与许可证检查通过。 |
| 验证命令 | `bash deploy/scripts/build_and_push.sh --dry-run`<br>`uv run python scripts/sbom_check.py --image sh-backend:review` |
| 建议工具 | Codex |
| 并行组 | L15 |

#### D10-015 生产部署与还原演练

| 字段 | 内容 |
| --- | --- |
| 模块 | 部署 |
| 估算 | 2.0 人日 |
| 依赖 | D10-014、D10-013、D10-011 |
| 允许修改 | `docs/16-系统部署说明.md`（演练记录）、`docs/ai/tasks/`（本卡对应任务记录） |
| 依据 | docs/16；docs/06 §3.8.5；PRD §10 第 6 项 |
| 实现要点 | 1. 在真实的大陆云服务器上按 docs/16 部署：域名、HTTPS、备案号展示、首次初始化、备份计划。<br>2. 部署后做一次真实还原演练：备份、模拟事故、宿主机还原、校验数据与登记、开放服务；再做一次“删除后还原”。<br>3. 记录实际耗时、遇到的问题与文档修订；生产密钥与真实学生信息不写入仓库或任务记录。 |
| 验收标准 | 服务器上完整跑通部署与两次还原演练，记录齐全；`/ready` 就绪；备份计划在跑。 |
| 验证命令 | `curl -fsS https://<域名>/api/v1/ready` |
| 建议工具 | 用户 + Claude |
| 并行组 | L33 |

#### D10-016 用户验收与上线

| 字段 | 内容 |
| --- | --- |
| 模块 | 验收 |
| 估算 | 1.0 人日 |
| 依赖 | D10-015、D9-016、D10-011 |
| 允许修改 | `docs/ai/tasks/`（验收记录）、`CHANGELOG.md`、`README.md`；`PROGRESS.md` 由规划者更新 |
| 依据 | PRD §10；docs/15；AGENTS 阶段 10 |
| 实现要点 | 1. 按 PRD §10 的 12 项逐条给出证据位置与结论，未达标项由用户决定接受或回到对应开发卡。<br>2. 汇总遗留问题与 V1.0-b、V1.1 的待办。<br>3. 用户确认后标记 V1.0-a 上线；打版本标签、推送与部署须用户在当次会话明确授权。 |
| 验收标准 | PRD §10 的 12 项都有结论与证据；用户书面确认；遗留问题已登记。 |
| 验证命令 | `rg -n "V1.0-a" PROGRESS.md` |
| 建议工具 | 用户 |
| 并行组 | L34 |

## 9. 依赖图、关键路径与覆盖对照

> 本节由 T027 生成并核对：全部 178 张卡（D8 146、D9 16、D10 16）依赖无环、无未知卡号（用脚本解析本文件检查：拓扑排序，发现环或不存在的卡号即失败）；估算均在 0.5～2.0 人日。

### 9.1 依赖图与并行层次

下图按号段分组，只画分组间的依赖（已做传递规约）。卡与卡的精确依赖看各卡“依赖”字段。别号段对“作业框架与租约”的引用已按 §3 开头的映射表替换，因此没有展开成环。

```mermaid
flowchart LR
  subgraph P8["第八阶段"]
    G01["D8 工程骨架与依赖<br>001～003"]
    G02["D8 配置、库与日志<br>004～008"]
    G03["D8 审计、认证与权限<br>009～016"]
    G04["D8 事件、作业、文件<br>017～027"]
    G05["D8 删除登记与维护屏障<br>028～030"]
    G06["D8 部署骨架与供应链<br>031～032"]
    G07["D8 授权、备份、导出、整档删除<br>033～039"]
    G08["D8 还原<br>040～044"]
    G09["D8 演练与管理端接口<br>045～049"]
    G10["D8 身份基座与档案<br>101～110"]
    G11["D8 AI 配置与调用<br>111～119"]
    G12["D8 知识点库<br>120～124"]
    G13["D8 上传与识别<br>125～130"]
    G14["D8 错题本与追溯<br>131～139"]
    G15["D8 mathcheck<br>201～204"]
    G16["D8 题库与出题<br>205～212"]
    G17["D8 练习与判分<br>213～216"]
    G18["D8 掌握度<br>217～219"]
    G19["D8 复习卡片<br>220～222"]
    G20["D8 诊断、周报与改判链<br>223～226"]
    G21["D8 组卷打印<br>227～228"]
    G22["D8 前端基础<br>301～306"]
    G23["D8 学生端<br>307～312"]
    G24["D8 家长端<br>313～321"]
    G25["D8 管理端<br>322～330"]
  end
  subgraph P9["第九阶段"]
    G26["D9 样本、评测与厂商接入<br>001～006"]
    G27["D9 校准、迭代与报告<br>007～016"]
  end
  subgraph P10["第十阶段"]
    G28["D10 端到端与复测<br>001～011"]
    G29["D10 部署与验收<br>012～016"]
  end
  G01 --> G02
  G01 --> G15
  G05 --> G22
  G06 --> G08
  G06 --> G26
  G07 --> G08
  G08 --> G09
  G09 --> G25
  G13 --> G14
  G20 --> G14
  G21 --> G09
  G21 --> G24
  G22 --> G20
  G23 --> G24
  G24 --> G28
  G25 --> G28
  G26 --> G27
  G27 --> G28
  G28 --> G29
```

**并行层次**：卡的“并行组”写作 `L<n>`，n 是该卡在全局依赖图中的层次（它与它所依赖的卡中最深者之后一层）。同层的卡互不依赖，依赖满足即可同时开工；同层卡若都登记组合根（`app/main.py`、`app/worker.py`）或追加 Alembic 迁移，按合并顺序串行登记，迁移的 `down_revision` 在合并时串成一条链。共 34 层：

| 层 | 卡数 | 人日 | 卡 |
| --- | --- | --- | --- |
| L1 | 2 | 1.5 | D8-001、D8-002 |
| L2 | 5 | 6.0 | D8-003、D8-102、D8-201、D8-217、D9-001 |
| L3 | 6 | 8.5 | D8-004、D8-008、D8-101、D8-202、D8-203、D8-301 |
| L4 | 6 | 6.5 | D8-005、D8-006、D8-026、D8-028、D8-204、D8-303 |
| L5 | 5 | 8.0 | D8-007、D8-009、D8-029、D8-103、D8-304 |
| L6 | 2 | 3.0 | D8-010、D8-011 |
| L7 | 2 | 1.5 | D8-012、D8-014 |
| L8 | 4 | 4.0 | D8-015、D8-047、D8-104、D8-106 |
| L9 | 5 | 7.0 | D8-017、D8-019、D8-027、D8-105、D8-111 |
| L10 | 7 | 9.0 | D8-016、D8-018、D8-021、D8-022、D8-024、D8-112、D8-120 |
| L11 | 7 | 9.0 | D8-013、D8-023、D8-025、D8-033、D8-121、D8-205、D8-210 |
| L12 | 6 | 8.5 | D8-030、D8-034、D8-037、D8-107、D8-206、D8-302 |
| L13 | 10 | 13.0 | D8-031、D8-035、D8-036、D8-038、D8-108、D8-109、D8-113、D8-122、D8-125、D9-007 |
| L14 | 8 | 9.5 | D8-032、D8-039、D8-040、D8-110、D8-114、D8-126、D10-012、D9-006 |
| L15 | 6 | 8.0 | D8-041、D8-045、D8-048、D8-115、D10-014、D9-003 |
| L16 | 4 | 5.5 | D8-042、D8-116、D8-117、D8-322 |
| L17 | 9 | 14.5 | D8-043、D8-118、D8-127、D8-305、D8-323、D8-326、D8-328、D8-329、D8-330 |
| L18 | 7 | 10.5 | D8-044、D8-119、D8-123、D8-128、D8-207、D8-306、D8-321 |
| L19 | 5 | 9.0 | D8-046、D8-124、D8-129、D8-208、D9-004 |
| L20 | 8 | 11.0 | D8-130、D8-131、D8-209、D8-211、D8-324、D10-013、D9-011、D9-014 |
| L21 | 5 | 6.5 | D8-020、D8-132、D8-212、D8-213、D9-015 |
| L22 | 6 | 9.0 | D8-133、D8-214、D8-227、D8-307、D8-311、D8-327 |
| L23 | 4 | 5.5 | D8-137、D8-215、D8-228、D9-002 |
| L24 | 8 | 11.5 | D8-216、D8-218、D8-220、D8-310、D8-314、D9-005、D9-008、D9-009 |
| L25 | 9 | 11.0 | D8-134、D8-136、D8-219、D8-221、D8-223、D10-001、D10-010、D9-010、D9-012 |
| L26 | 6 | 7.5 | D8-135、D8-222、D8-224、D8-308、D8-319、D10-009 |
| L27 | 4 | 6.5 | D8-225、D8-309、D8-313、D8-316 |
| L28 | 6 | 5.0 | D8-049、D8-138、D8-139、D8-226、D8-312、D9-013 |
| L29 | 7 | 10.0 | D8-315、D8-317、D8-318、D8-320、D8-325、D10-005、D9-016 |
| L30 | 4 | 7.5 | D10-002、D10-003、D10-004、D10-006 |
| L31 | 2 | 3.0 | D10-007、D10-008 |
| L32 | 1 | 1.0 | D10-011 |
| L33 | 1 | 2.0 | D10-015 |
| L34 | 1 | 1.0 | D10-016 |

### 9.2 关键路径

按估算人日加权的最长依赖链共 34 张卡、47.5 人日（含第九、十阶段）；只看第八阶段的最长链为 40.5 人日。关键路径上的卡排期延误会直接推迟上线，应优先排人手；链外的卡（如全部 `mathcheck`、前端页面卡、运维卡）可在链上卡之间并行填充。

| 序 | 卡 | 标题 | 人日 |
| --- | --- | --- | --- |
| 1 | D8-001 | 工程骨架与 CI（后端） | 1.0 |
| 2 | D8-003 | 后端依赖锁定、镜像源与许可证扫描 | 1.0 |
| 3 | D8-004 | 配置与密钥 | 1.0 |
| 4 | D8-006 | 数据库基座与 Alembic | 1.5 |
| 5 | D8-009 | 审计日志：表、哈希链与独立事务写入 | 1.5 |
| 6 | D8-011 | 会话认证 | 1.5 |
| 7 | D8-014 | 权限声明与路由自检 | 1.0 |
| 8 | D8-015 | StudentScope 与 ScopedRepository | 1.5 |
| 9 | D8-019 | 作业基座 | 1.5 |
| 10 | D8-024 | 定时任务与清理框架 | 1.0 |
| 11 | D8-025 | 请求防重回执 | 1.0 |
| 12 | D8-107 | 学生档案、首签与各科教材进度 | 2.0 |
| 13 | D8-113 | 调用尝试、加密原文与 180 天清理 | 1.5 |
| 14 | D8-114 | 文本与图片合成探针 | 1.0 |
| 15 | D8-115 | 第三方图片厂商清单与接收方变更 | 1.5 |
| 16 | D8-116 | 家长隐私签署与逐厂商图片授权 | 1.5 |
| 17 | D8-127 | 识别作业状态机、入队与重试恢复 | 1.5 |
| 18 | D8-128 | 每次图片外发的 image_gate 与授权撤回 | 2.0 |
| 19 | D8-129 | 识别执行、模型复核与候选工件 | 2.0 |
| 20 | D8-131 | 错题入库内核、重复题组与证据事件 | 2.0 |
| 21 | D8-132 | 手工错题、内容更正、错因与家长确认 | 2.0 |
| 22 | D8-214 | 练习回流错题 | 1.0 |
| 23 | D8-215 | 作答、提示、过程照片与交卷判分 | 1.5 |
| 24 | D8-220 | FSRS 卡片推导 | 1.5 |
| 25 | D8-221 | 今日复习清单 | 1.0 |
| 26 | D8-224 | 家长待办与仪表盘 | 1.0 |
| 27 | D8-225 | 周报与数据已更新标记 | 1.5 |
| 28 | D8-139 | 追溯所有者登记：题目版本、作答、诊断、周报 | 0.5 |
| 29 | D8-315 | 家长端 AI 题目审核抽检与知识点快审（P-P05、P-P06） | 1.5 |
| 30 | D10-002 | 端到端（二）：举一反三、审核、作答、判分、掌握度与复习 | 2.0 |
| 31 | D10-007 | 验证清单逐项执行（一）：第 1～9 项 | 1.5 |
| 32 | D10-011 | docs/15 测试与验收方案定稿 | 1.0 |
| 33 | D10-015 | 生产部署与还原演练 | 2.0 |
| 34 | D10-016 | 用户验收与上线 | 1.0 |

关键路径经过 D8-113～D8-116（AI 配置、探针、图片厂商与授权）和识别链、错题链，再接练习与报告。要缩短它，优先保证 D8-001、D8-003、D8-004、D8-006、D8-009、D8-011 连续开工，并让 D8-017～D8-019、D8-024、D8-025 与 D8-103 并行。

### 9.3 覆盖对照

核对方法：脚本解析本文件各卡的“依据、实现要点、验收标准”中的 docs 小节号、表名、接口编号与页面编号（含 `～` 范围展开），逐项对照 docs/07 §2 总表、docs/08 端点标题与管理端编号、docs/04 页面编号。结果：docs/07 的 106 张表、docs/08 的 98 个家庭端端点与 117 个管理端编号、docs/04 的 63 个页面，**没有遗漏**；未拆卡的是 V1.1 的 12 个家庭端端点与 8 个页面（原因见各表）。各号段末尾的覆盖对照表（§3.9.2、§4.6、§5.1、§6.5）是本节的细化来源。

#### 9.3.1 docs/07 表 → 卡

按“依据”引用的小节归属；一张表出现多张卡时，第一张是建表卡，其余是使用或补迁移的卡。

| 模块 | 表 | 类别 | docs/07 | 卡 |
| --- | --- | --- | --- | --- |
| `profile` | `users` | 系统 | §3.2 | D8-103、D8-109、D8-110 |
| `profile` | `user_roles` | 系统 | §3.3 | D8-103、D8-109、D8-110 |
| `profile` | `students` | 学生（根表） | §3.4 | D8-103、D8-107、D8-109、D8-110 |
| `profile` | `student_guardians` | 学生 | §3.5 | D8-103、D8-107、D8-109 |
| `profile` | `student_terms` | 学生 | §3.6 | D8-107 |
| `profile` | `student_settings` | 学生 | §3.7 | D8-107、D8-108 |
| `profile` | `consent_versions` | 系统 | §3.8 | D8-106、D8-116 |
| `profile` | `consents` | 学生 | §3.9 | D8-107、D8-116 |
| `profile` | `image_vendor_allowlist` | 系统 | §3.10 | D8-115、D8-116、D8-128 |
| `profile` | `image_consents` | 学生 | §3.11 | D8-115、D8-116、D8-128 |
| `profile` | `image_consent_histories` | 学生 | §3.12 | D8-115、D8-116、D8-128 |
| `curriculum` | `textbook_editions` | 系统 | §4.4 | D8-104、D8-122 |
| `curriculum` | `terms` | 系统 | §4.5 | D8-104、D8-122 |
| `curriculum` | `units` | 系统 | §4.6 | D8-105、D8-122 |
| `curriculum` | `lessons` | 系统 | §4.7 | D8-105、D8-122 |
| `curriculum` | `knowledge_points` | 系统 | §4.8 | D8-120、D8-122、D8-124 |
| `curriculum` | `knowledge_point_versions` | 系统 | §4.9 | D8-120、D8-122、D8-124 |
| `curriculum` | `knowledge_point_lessons` | 系统 | §4.10 | D8-120、D8-122、D8-124 |
| `curriculum` | `knowledge_point_relations` | 系统 | §4.11 | D8-120、D8-122、D8-124 |
| `curriculum` | `kp_drafts` | 系统 | §4.12 | D8-123、D8-124 |
| `recognition` | `exam_batches` | 学生 | §5.3 | D8-125、D8-130 |
| `recognition` | `upload_images` | 学生 | §5.4 | D8-125、D8-126、D8-130 |
| `recognition` | `recognition_tasks` | 学生 | §5.5 | D8-127、D8-129、D8-130、D8-138 |
| `recognition` | `recognition_items` | 学生 | §5.6 | D8-129、D8-130、D8-131、D8-133 |
| `recognition` | `recognition_fields` | 学生 | §5.7 | D8-129、D8-130、D8-133 |
| `recognition` | `image_dispatches` | 学生 | §5.8 | D8-128、D8-130 |
| `mistakes` | `mistake_groups` | 学生 | §6.7 | D8-131 |
| `mistakes` | `mistakes` | 学生 | §6.8 | D8-131、D8-132 |
| `mistakes` | `mistake_sub_items` | 学生 | §6.9 | D8-131、D8-132 |
| `mistakes` | `mistake_error_events` | 学生 | §6.10 | D8-131、D8-132 |
| `mistakes` | `mistake_kp_links` | 学生 | §6.11 | D8-131、D8-132 |
| `mistakes` | `mistake_causes` | 学生 | §6.12 | D8-132 |
| `mistakes` | `mistake_answer_views` | 学生 | §6.13 | D8-135 |
| `practice` | `practice_tasks` | 学生 | §7.2 | D8-213 |
| `practice` | `practice_slots` | 学生 | §7.3 | D8-134、D8-213 |
| `practice` | `answer_records` | 学生 | §7.4 | D8-134、D8-215 |
| `practice` | `grading_records` | 学生 | §7.5 | D8-134、D8-215、D8-216 |
| `practice` | `hint_usages` | 学生 | §7.6 | D8-215 |
| `practice` | `answer_photos` | 学生 | §7.7 | D8-215 |
| `mastery` | `mastery_param_versions` | 系统 | §8.2 | D8-219 |
| `mastery` | `mastery_param_rollouts` | 系统 | §8.3 | D8-219 |
| `mastery` | `mastery_evidence` | 学生 | §8.5 | D8-215、D8-216、D8-218 |
| `mastery` | `student_kp_mastery` | 学生 | §8.6 | D8-218 |
| `mastery` | `mastery_snapshots` | 学生 | §8.7 | D8-218 |
| `mastery` | `mastery_corrections` | 学生 | §8.8 | D8-219 |
| `review` | `review_cards` | 学生 | §9.2 | D8-134、D8-220 |
| `review` | `review_logs` | 学生 | §9.3 | D8-220 |
| `review` | `daily_review_lists` | 学生 | §9.4 | D8-221 |
| `review` | `daily_review_items` | 学生 | §9.6 | D8-221 |
| `core` | `sessions` | 系统 | §10.1 | D8-011、D8-109、D8-110 |
| `core` | `student_sessions` | 学生 | §10.2 | D8-011、D8-109、D8-110 |
| `core` | `login_attempts` | 系统 | §10.3 | D8-004、D8-011、D8-110 |
| `core` | `system_state` | 系统 | §10.4 | D8-013 |
| `core` | `init_tokens` | 系统 | §10.5 | D8-013、D8-041、D8-127 |
| `core` | `audit_logs` | 系统 | §10.6 | D8-004、D8-009、D8-044 |
| `core` | `audit_anchors` | 系统 | §10.7 | D8-009、D8-010、D8-044 |
| `core` | `outbox` | 学生 | §10.8 | D8-017、D8-124 |
| `core` | `outbox_deliveries` | 学生 | §10.9 | D8-017、D8-018 |
| `core` | `processed_events` | 学生 | §10.10 | D8-018 |
| `core` | `dead_events` | 学生 | §10.11 | D8-018 |
| `core` | `job_leases` | 学生 | §10.12 | D8-020 |
| `core` | `download_tokens` | 学生 | §10.14 | D8-027 |
| `core` | `api_request_replays` | 学生 | §10.16 | D8-025、D8-114、D8-123、D8-138 |
| `core` | `admin_request_replays` | 系统 | §10.16 | D8-025、D8-114、D8-123、D8-138 |
| `core` | `kp_draft_requests` | 系统 | §10.16 | D8-025、D8-114、D8-123、D8-138 |
| `ai` | `ai_providers` | 系统 | §11.1 | D8-111 |
| `ai` | `ai_models` | 系统 | §11.2 | D8-111 |
| `ai` | `ai_scene_configs` | 系统 | §11.3 | D8-112、D8-117、D8-118 |
| `ai` | `prompt_templates` | 系统 | §11.4 | D8-112、D8-117、D9-010 |
| `ai` | `prompt_versions` | 系统 | §11.5 | D8-112、D8-117、D9-010 |
| `ai` | `ai_calls` | 学生 | §11.6 | D8-113、D8-118、D8-119、D8-128、D8-137、D8-139 |
| `ai` | `ai_raw_outputs` | 学生 | §11.7 | D8-113、D8-119、D8-137、D8-139 |
| `ai` | `ai_usage_daily` | 学生 | §11.8 | D8-119 |
| `ai` | `ai_system_calls` | 系统 | §11.9 | D8-113、D8-114、D8-118、D8-119、D8-137 |
| `ai` | `ai_system_raw_outputs` | 系统 | §11.10 | D8-113、D8-119、D8-137 |
| `ai` | `ai_system_usage_daily` | 系统 | §11.11 | D8-119 |
| `generation` | `question_groups` | 学生 | §12.1 | D8-205 |
| `generation` | `questions` | 学生 | §12.2 | D8-205 |
| `generation` | `question_versions` | 学生 | §12.3 | D8-205 |
| `generation` | `question_kp_links` | 学生 | §12.4 | D8-205 |
| `generation` | `question_embeddings` | 学生 | §12.5 | D8-205 |
| `generation` | `generation_requests` | 学生 | §12.6 | D8-207 |
| `generation` | `generation_request_slots` | 学生 | §12.7 | D8-207 |
| `generation` | `validation_runs` | 学生 | §12.8 | D8-208、D9-007 |
| `generation` | `prompt_pauses` | 系统 | §12.9 | D8-205 |
| `generation` | `sampling_audits` | 学生 | §12.10 | D8-209 |
| `generation` | `question_reviews` | 学生 | §12.11 | D8-209 |
| `generation` | `public_question_groups` | 系统 | §12.12 | D8-210 |
| `generation` | `public_questions` | 系统 | §12.13 | D8-210 |
| `generation` | `public_question_versions` | 系统 | §12.14 | D8-210 |
| `generation` | `public_question_kp_links` | 系统 | §12.15 | D8-210 |
| `generation` | `public_question_embeddings` | 系统 | §12.16 | D8-210、D9-007 |
| `generation` | `public_validation_runs` | 系统 | §12.17 | D8-211 |
| `generation` | `public_question_reviews` | 系统 | §12.18 | D8-211 |
| `generation` | `public_question_figures` | 系统 | §12.20 | D8-210 |
| `report` | `reports` | 学生 | §13.1 | D8-225 |
| `report` | `diagnoses` | 学生 | §13.2 | D8-223 |
| `report` | `diagnosis_evidence` | 学生 | §13.3 | D8-223 |
| `printing` | `print_jobs` | 学生 | §14.1 | D8-227 |
| `printing` | `print_job_items` | 学生 | §14.2 | D8-227 |
| `printing` | `artifacts` | 学生 | §14.3 | D8-228 |
| `ops` | `purge_requests` | 控制 | §15.1 | D8-033、D8-037、D8-038 |
| `ops` | `admin_grants` | 控制 | §15.2 | D8-033 |
| `ops` | `restore_requests` | 控制 | §15.3 | D8-040、D8-041、D8-044 |
| `ops` | `export_requests` | 学生 | §15.4 | D8-025、D8-036 |
| `ops` | `backup_records` | 系统 | §15.5 | D8-035 |

#### 9.3.2 docs/08 家庭端端点 → 卡

| docs/08 | 端点 | 卡 |
| --- | --- | --- |
| §3.3.1 | `GET /ready` | D8-009、D8-030、D8-103、D8-305、D8-329 |
| §3.3.2 | `POST /auth/login` | D8-009、D8-011、D8-103、D8-305 |
| §3.3.3 | `POST /auth/logout` | D8-009、D8-011、D8-103、D8-305、D8-312、D8-321 |
| §3.3.4 | `PATCH /auth/password` | D8-009、D8-011、D8-103、D8-305、D8-312、D8-321 |
| §3.3.5 | `POST /setup/initialization` | D8-009、D8-013、D8-103、D8-305 |
| §3.3.6 | `GET /me` | D8-009、D8-011、D8-103、D8-107、D8-305、D8-312、D8-313、D8-321、D8-325 |
| §4.1 | `GET /jobs/{id}` | D8-022、D8-127、D8-302、D8-308、D8-310、D8-311、D8-314、D8-315、D8-316、D8-317、D8-318、D8-319 |
| §4.2 | `GET /files/{file_id}` | D8-027、D8-125、D8-135、D8-302、D8-309、D8-310、D8-314、D8-315、D8-317、D8-319、D8-330 |
| §5.2.1 | `POST /students` | D8-107、D8-116、D8-305、D8-321 |
| §5.2.2 | `GET /students/{student_id}/profile` | D8-107、D8-308、D8-312、D8-313、D8-316、D8-321 |
| §5.2.3 | `PATCH /students/{student_id}/profile` | D8-107、D8-321 |
| §5.2.4 | `GET /students/{student_id}/terms` | D8-107、D8-311、D8-321 |
| §5.2.5 | `PATCH /students/{student_id}/terms/{student_term_id}` | D8-107、D8-321 |
| §5.2.6 | `POST /students/{student_id}/term-transitions` | V1.1，不实现（路由返回 `FEATURE_UNAVAILABLE`） |
| §5.2.7 | `GET /students/{student_id}/progress` | D8-136、D8-308、D8-312 |
| §5.3.1 | `GET /students/{student_id}/learning-goals` | V1.1，不实现（路由返回 `FEATURE_UNAVAILABLE`） |
| §5.3.2 | `POST /students/{student_id}/learning-goals` | V1.1，不实现（路由返回 `FEATURE_UNAVAILABLE`） |
| §5.3.3 | `PATCH /students/{student_id}/learning-goals/{goal_id}` | V1.1，不实现（路由返回 `FEATURE_UNAVAILABLE`） |
| §5.3.4 | `POST /students/{student_id}/learning-goals/{goal_id}/revocation` | V1.1，不实现（路由返回 `FEATURE_UNAVAILABLE`） |
| §6.2.1 | `GET /students/{student_id}/exam-batches` | D8-125、D8-307、D8-309、D8-314 |
| §6.2.2 | `POST /students/{student_id}/exam-batches` | D8-125、D8-307 |
| §6.2.3 | `POST /students/{student_id}/uploads` | D8-125、D8-307 |
| §6.2.4 | `PATCH /students/{student_id}/uploads/{upload_image_id}` | D8-125、D8-126、D8-307、D8-314 |
| §6.2.5 | `GET /students/{student_id}/uploads` | D8-125、D8-307 |
| §6.3.1 | `GET /students/{student_id}/recognition-tasks` | D8-127、D8-308、D8-313、D8-314 |
| §6.3.2 | `GET /students/{student_id}/recognition-items` | D8-127、D8-133、D8-308、D8-313、D8-314 |
| §6.3.3 | `POST /students/{student_id}/recognition-tasks` | D8-127、D8-307、D8-314 |
| §6.3.4 | `POST /students/{student_id}/recognition-tasks/{task_id}/retries` | D8-127、D8-307、D8-314、D8-321 |
| §6.4.1 | `GET /students/{student_id}/recognition-items/{item_id}` | D8-133、D8-308、D8-313、D8-314 |
| §6.4.2 | `PATCH /students/{student_id}/recognition-items/{item_id}/student-causes` | D8-133、D8-308、D8-314 |
| §6.4.3 | `POST /students/{student_id}/recognition-items/{item_id}/confirmation` | D8-133、D8-308、D8-313、D8-314 |
| §6.4.4 | `POST /students/{student_id}/recognition-items/{item_id}/discard` | D8-133、D8-314 |
| §6.4.5 | `POST /students/{student_id}/recognition-merges` | D8-130、D8-314 |
| §6.4.6 | `POST /students/{student_id}/recognition-items/{item_id}/splits` | D8-130、D8-314 |
| §6.5.1 | `GET /students/{student_id}/mistakes` | D8-134、D8-309、D8-311、D8-320 |
| §6.5.2 | `GET /students/{student_id}/mistakes/{mistake_id}` | D8-134、D8-309、D8-313、D8-318、D8-320 |
| §6.5.3 | `GET /students/{student_id}/mistakes/{mistake_id}/practice-records` | D8-134、D8-309 |
| §6.5.4 | `POST /students/{student_id}/mistakes` | D8-132、D8-307、D8-309 |
| §6.5.5 | `PATCH /students/{student_id}/mistakes/{mistake_id}` | D8-132、D8-309、D8-320 |
| §6.5.6 | `POST /students/{student_id}/mistakes/{mistake_id}/cause-submissions` | D8-132、D8-309、D8-320 |
| §6.5.7 | `POST /students/{student_id}/mistakes/{mistake_id}/answer-views` | D8-135、D8-309 |
| §6.5.8 | `POST /students/{student_id}/mistakes/{mistake_id}/parent-confirmation` | D8-132、D8-319、D8-320 |
| §7.2.1 | `GET /students/{student_id}/practice-tasks` | D8-213、D8-308、D8-311、D8-313、D8-317 |
| §7.2.2 | `POST /students/{student_id}/practice-tasks` | D8-213、D8-309、D8-311、D8-318 |
| §7.2.3 | `GET /students/{student_id}/practice-tasks/{task_id}` | D8-213、D8-310、D8-311、D8-317、D8-318 |
| §7.2.4 | `POST /students/{student_id}/practice-tasks/{task_id}/starts` | D8-213、D8-308 |
| §7.3.1 | `GET /students/{student_id}/practice-tasks/{task_id}/answers/{answer_record_id}` | D8-215 |
| §7.3.2 | `PATCH /students/{student_id}/practice-tasks/{task_id}/answers/{answer_record_id}` | D8-215 |
| §7.3.3 | `POST /students/{student_id}/practice-tasks/{task_id}/answers/{answer_record_id}/hint-usages` | D8-135、D8-215 |
| §7.3.4 | `POST /students/{student_id}/practice-tasks/{task_id}/slots/{slot_id}/answer-photos` | D8-215 |
| §7.3.5 | `POST /students/{student_id}/practice-tasks/{task_id}/submissions` | D8-215 |
| §7.4.1 | `GET /students/{student_id}/practice-tasks/{task_id}/result` | D8-215、D8-311、D8-317、D8-318 |
| §7.4.2 | `POST /students/{student_id}/practice-tasks/{task_id}/answers/{answer_record_id}/regrades` | D8-216、D8-317 |
| §7.4.3 | `POST /students/{student_id}/practice-tasks/{task_id}/answers/{answer_record_id}/step-diagnosis-confirmations` | V1.1，不实现（路由返回 `FEATURE_UNAVAILABLE`） |
| §7.5.1 | `GET /students/{student_id}/question-reviews` | D8-209、D8-313、D8-315、D8-325 |
| §7.5.2 | `GET /students/{student_id}/question-reviews/{question_id}` | D8-209、D8-315、D8-325 |
| §7.5.3 | `POST /students/{student_id}/question-reviews/{question_id}/decisions` | D8-209、D8-315、D8-325 |
| §7.5.4 | `POST /students/{student_id}/question-reviews/{question_id}/sampling-decisions` | D8-209、D8-315、D8-325 |
| §8.2.1 | `GET /students/{student_id}/curriculum/catalog` | D8-122、D8-311、D8-316、D8-318、D8-319、D8-320 |
| §8.2.2 | `GET /students/{student_id}/curriculum/knowledge-points` | D8-122、D8-311、D8-314、D8-318、D8-319、D8-320 |
| §8.2.3 | `GET /students/{student_id}/curriculum/knowledge-points/{kp_code}` | D8-122、D8-311、D8-316、D8-320 |
| §8.3.1 | `GET /students/{student_id}/curriculum/reviews` | D8-124、D8-313、D8-315 |
| §8.3.2 | `POST /students/{student_id}/curriculum/reviews/{review_id}/decisions` | D8-124、D8-315 |
| §8.4.1 | `GET /students/{student_id}/mastery` | D8-218、D8-316、D8-320 |
| §8.4.2 | `GET /students/{student_id}/mastery/{kp_code}` | D8-218、D8-316、D8-320 |
| §8.4.3 | `GET /students/{student_id}/mastery/{kp_code}/evidence` | D8-218、D8-316 |
| §8.4.4 | `GET /students/{student_id}/mastery/{kp_code}/history` | D8-218、D8-316 |
| §8.4.5 | `POST /students/{student_id}/mastery/{kp_code}/evidence/{evidence_id}/corrections` | D8-132、D8-219、D8-316 |
| §8.5.1 | `GET /students/{student_id}/curriculum/knowledge-point-graph` | V1.1，不实现（路由返回 `FEATURE_UNAVAILABLE`） |
| §8.5.2 | `GET /students/{student_id}/mastery-heatmap` | V1.1，不实现（路由返回 `FEATURE_UNAVAILABLE`） |
| §9.2.1 | `GET /students/{student_id}/daily-reviews/today` | D8-221、D8-306、D8-308 |
| §9.2.2 | `POST /students/{student_id}/daily-review-items/{item_id}/starts` | D8-221、D8-308 |
| §9.3.1 | `GET /students/{student_id}/learning-plans` | V1.1，不实现（路由返回 `FEATURE_UNAVAILABLE`） |
| §9.3.2 | `POST /students/{student_id}/learning-plan-items/{item_id}/starts` | V1.1，不实现（路由返回 `FEATURE_UNAVAILABLE`） |
| §10.2.1 | `GET /students/{student_id}/todo-summary` | D8-224、D8-313 |
| §10.2.2 | `GET /students/{student_id}/dashboard` | D8-224、D8-313、D8-316 |
| §10.2.3 | `GET /students/{student_id}/diagnoses` | D8-223、D8-318 |
| §10.3.1 | `GET /students/{student_id}/reports` | D8-225、D8-312、D8-318 |
| §10.3.2 | `GET /students/{student_id}/reports/{report_id}` | D8-225、D8-312、D8-318 |
| §10.3.3 | `POST /students/{student_id}/reports` | D8-225、D8-318 |
| §10.4.1 | `GET /students/{student_id}/learning-profile` | V1.1，不实现（路由返回 `FEATURE_UNAVAILABLE`） |
| §10.4.2 | `POST /students/{student_id}/report-requests` | V1.1，不实现（路由返回 `FEATURE_UNAVAILABLE`） |
| §11.2.1 | `GET /students/{student_id}/print-candidates` | D8-227、D8-318、D8-319 |
| §11.2.1A | `GET /students/{student_id}/print-jobs` | D8-227、D8-318、D8-319 |
| §11.2.2 | `POST /students/{student_id}/print-jobs` | D8-227、D8-318、D8-319 |
| §11.2.3 | `GET /students/{student_id}/print-jobs/{print_job_id}` | D8-227、D8-319 |
| §11.2.4 | `PATCH /students/{student_id}/print-jobs/{print_job_id}` | D8-227、D8-319 |
| §11.2.5 | `POST /students/{student_id}/print-jobs/{print_job_id}/renders` | D8-228、D8-319 |
| §11.2.6 | `POST /students/{student_id}/print-jobs/{print_job_id}/download-tokens` | D8-228、D8-319 |
| §12.1.1 | `GET /students/{student_id}/settings` | D8-009、D8-108、D8-133、D8-321 |
| §12.1.2 | `PATCH /students/{student_id}/settings` | D8-009、D8-108、D8-133、D8-321 |
| §12.2.1 | `GET /students/{student_id}/privacy` | D8-009、D8-116、D8-305、D8-314、D8-321 |
| §12.2.2 | `GET /students/{student_id}/privacy-consents` | D8-009、D8-116、D8-305、D8-321 |
| §12.2.3 | `POST /students/{student_id}/privacy-consents` | D8-009、D8-116、D8-305、D8-321 |
| §12.2.4 | `PUT /students/{student_id}/image-consents/{vendor_id}` | D8-009、D8-116、D8-128、D8-305、D8-321 |
| §12.2.5 | `GET /students/{student_id}/image-consents/{vendor_id}/history` | D8-009、D8-116、D8-305、D8-321 |
| §12.3.1 | `GET /students/{student_id}/ai-traces/{record_kind}/{record_id}` | D8-009、D8-137、D8-139、D8-314、D8-315、D8-317、D8-318、D8-320、D8-325、D8-327 |
| §12.3.2 | `GET /students/{student_id}/ai-traces/{record_kind}/{record_id}/{ai_call_id}` | D8-009、D8-137、D8-139、D8-314、D8-315、D8-317、D8-318、D8-320、D8-325、D8-327 |

#### 9.3.3 docs/08 管理端编号 → 卡

| 管理端接口编号 | 卡 |
| --- | --- |
| AC-01～AC-06 | D8-104 |
| AC-07～AC-15 | D8-105 |
| AC-16 | D8-121 |
| AC-17～AC-25 | D8-120 |
| AC-26～AC-28 | D8-123 |
| AC-29～AC-31 | D8-124 |
| AI-01～AI-02 | D8-111 |
| AI-03 | D8-111、D8-326 |
| AI-04 | D8-115 |
| AI-05～AI-06 | D8-111、D8-326 |
| AI-07～AI-10 | D8-111 |
| AI-11 | D8-025、D8-114、D8-326 |
| AI-12 | D8-114 |
| AI-13～AI-16 | D8-115 |
| AI-17～AI-22 | D8-117 |
| AI-23～AI-24 | D8-112 |
| AI-25～AI-27 | D8-119 |
| AI-28 | D8-137 |
| AI-29 | D8-138 |
| AO-01 | D8-035 |
| AO-02 | D8-035、D8-329 |
| AO-03 | D8-025、D8-035、D8-329 |
| AO-04 | D8-035 |
| AO-05 | D8-040、D8-329 |
| AO-06 | D8-040 |
| AO-07～AO-08 | D8-040、D8-329 |
| AO-09 | D8-025、D8-036 |
| AO-10～AO-13 | D8-036 |
| AO-14 | D8-037 |
| AO-15 | D8-037、D8-330 |
| AO-16～AO-17 | D8-037、D8-038 |
| AO-18 | D8-033、D8-038 |
| AO-19 | D8-048、D8-329 |
| AQ-01～AQ-03 | D8-210 |
| AQ-04～AQ-07 | D8-211 |
| AQ-08～AQ-09 | D8-210 |
| AQ-10～AQ-14 | D8-212 |
| AQ-15 | D8-210 |
| AS-01 | D8-048 |
| AS-02 | D8-048、D8-138 |
| AS-03～AS-07 | D8-047 |
| AU-01～AU-04 | D8-109 |
| AU-05～AU-08 | D8-110 |
| AU-09～AU-10 | D8-109 |
| AU-11～AU-12 | D8-116 |
| AU-13 | D8-109 |
| AU-14～AU-16 | D8-106 |

#### 9.3.4 docs/04 页面 → 卡

V1.0-a 共 55 页，V1.1 共 8 页（P-A18、P-P21、P-P22、P-P23、P-P24、P-P25、P-P26、P-S15），按 docs/14 §1.1 不拆卡。

| 页面 | 卡 |
| --- | --- |
| P-A01 | D8-322 |
| P-A02 | D8-323 |
| P-A03 | D8-323 |
| P-A04 | D8-324 |
| P-A05 | D8-324 |
| P-A06 | D8-324 |
| P-A07 | D8-325 |
| P-A08 | D8-325 |
| P-A09 | D8-326 |
| P-A10 | D8-327 |
| P-A11 | D8-327 |
| P-A12 | D8-327 |
| P-A13 | D8-328 |
| P-A14 | D8-329 |
| P-A15 | D8-330 |
| P-A16 | D8-328 |
| P-A17 | D8-330 |
| P-A18 | V1.1，不拆卡 |
| P-C01 | D8-305 |
| P-C02 | D8-305 |
| P-C03 | D8-305 |
| P-C04 | D8-305 |
| P-P01 | D8-313 |
| P-P02 | D8-313 |
| P-P03 | D8-314 |
| P-P04 | D8-314 |
| P-P05 | D8-315 |
| P-P06 | D8-315 |
| P-P07 | D8-316 |
| P-P08 | D8-316 |
| P-P09 | D8-316 |
| P-P10 | D8-318 |
| P-P11 | D8-318 |
| P-P12 | D8-319 |
| P-P13 | D8-319 |
| P-P14 | D8-318 |
| P-P15 | D8-318 |
| P-P16 | D8-321 |
| P-P17 | D8-321 |
| P-P18 | D8-321 |
| P-P19 | D8-321 |
| P-P20 | D8-317 |
| P-P21 | V1.1，不拆卡 |
| P-P22 | V1.1，不拆卡 |
| P-P23 | V1.1，不拆卡 |
| P-P24 | V1.1，不拆卡 |
| P-P25 | V1.1，不拆卡 |
| P-P26 | V1.1，不拆卡 |
| P-S01 | D8-308 |
| P-S02 | D8-309 |
| P-S03 | D8-309 |
| P-S04 | D8-307 |
| P-S05 | D8-311 |
| P-S06 | D8-311 |
| P-S07 | D8-311 |
| P-S08 | D8-311 |
| P-S09 | D8-312 |
| P-S10 | D8-312 |
| P-S11 | D8-310 |
| P-S12 | D8-310 |
| P-S13 | D8-311 |
| P-S14 | D8-308 |
| P-S15 | V1.1，不拆卡 |

#### 9.3.5 docs/06 §7 测试门槛 → 卡

| 门槛 | 卡 |
| --- | --- |
| 静态检查（后端、前端） | D8-001、D8-301；全卡通用完成标准（§2.4） |
| 单元测试 | 各卡自带；`mathcheck` D8-201～D8-204；掌握度纯函数 D8-217；删除登记链与锚点 D8-010、D8-028、D8-029 |
| 集成测试（真实 PostgreSQL） | D8-006 提供夹具，各模块卡使用 |
| 越权与身份验证 | D8-016 生成器；各路由卡补跳过项；D10-005 在 `AUTHZ_FINAL=1` 下收口 |
| 作业可靠性（并发、租约接管、重复投递、`publishing` 恢复） | D8-019、D8-021、D8-023；各作业卡在验收里引用 |
| 隐私门槛（`image_gate`） | D8-128；真实样本 D9-009；端到端 D10-001 |
| 删除与还原演练 | D8-045、D8-046、D8-049；复测 D10-006 |
| 回归用例（docs/11 §12 R1～R40、docs/12 §5.1 EQ01～EQ38） | D8-201、D8-217～D8-220、D8-226（§5.1 有 R 编号对照）；D10-008 |
| 供应链（SBOM、许可证） | D8-003、D8-032、D8-301、D8-302；生产镜像 D10-014 |
| 端到端（Playwright） | 骨架 D8-306；九条主流程 D10-001～D10-004 |

#### 9.3.6 PRD §10 V1.0-a 验收项 → 卡

| # | 验收项 | 实现与验证的卡 | 依赖 AI 实测 |
| --- | --- | --- | --- |
| 1 | 五上目录与知识点已导入并通过家长审核 | D8-121、D8-123、D8-124、D8-323、D8-324、D8-315；D10-003 | 否 |
| 2 | 不少于 100 张照片的识别、知识点匹配准确率 | D9-001、D9-002、D9-008、D9-012、D9-016 | 是 |
| 3 | 低置信度 100% 进入待确认队列 | D8-129、D8-133；D9-008 | 是 |
| 4 | AI 题全部经程序校验，抽查 50 道答案错误为 0 | D8-208、D8-209；D9-011 | 是 |
| 5 | 完整闭环：拍照→确认→举一反三→作答→掌握度→复习→周报→打印 | M1～M5；D8-226；D10-001～D10-004 | 否 |
| 6 | 越权测试与备份还原演练（含“删除后还原”） | D8-016、D8-045、D8-046；D10-005、D10-006、D10-015 | 否 |
| 7 | 隐私门槛：带姓名标签样本 100% 拦截，未授权零外部调用 | D8-128；D9-009 | 是 |
| 8 | 验收范围为五年级上册 | D8-121；D9-001 | 否 |
| 9 | AI 数学题发布规则 | D8-208、D8-209；D9-011；D10-002 | 是 |
| 10 | 图片外发逐次检查四种路径 | D8-127、D8-128；D9-009；D10-001 | 是 |
| 11 | 错题历史归属测试 | D8-131、D8-134；D10-003 | 否 |
| 12 | 仪表盘与每日任务 | D8-221、D8-224、D8-308、D8-313、D8-316；D10-002 | 否 |

#### 9.3.7 未拆卡的项目

| 项目 | 原因 |
| --- | --- |
| docs/08 V1.1 端点（§5.2.6、§5.3、§7.4.3、§8.5、§9.3、§10.4） | V1.1，路由返回 `FEATURE_UNAVAILABLE` |
| docs/04 的 P-A18、P-P21～P-P26、P-S15 | V1.1 |
| 家长端“改小问知识点”入口 | docs/08 没有该路由；R36 ② 只测服务接口（§10.5 A6） |
| P-P06 按单一知识点浏览完整审阅历史 | V1.0-a 不需要（docs/13 §11.4） |
| V1.0-b（语文、英语）与 V1.1、V2.0 | docs/14 §1.1 只列批次，不拆卡 |

## 10. 里程碑与工作量

### 10.1 第八阶段里程碑

里程碑按依赖闭包划分：每个里程碑 = 它的演示目标卡及其前置卡去掉更早里程碑已有的卡，因此天然满足依赖顺序（脚本核对：每张卡的依赖都在本里程碑或更早的里程碑内）。第八阶段全部用桩模型，所有验收命令不需要真实 API Key。里程碑内的卡数与人日是“要做的总量”，不是日历时间。

**M1 骨架可运行**（36 张卡，45.0 人日）

- 可演示的闭环：开发机一条命令起库，空库迁移，用初始化令牌创建首个管理员并登录；权限声明、越权测试生成器、作业框架、文件下载、维护屏障与 `/ready`、生产 compose 骨架可构建；前端工作区、OpenAPI 类型生成与 CI 可跑。
- 本里程碑新增的卡：D8-001、D8-002、D8-003、D8-004、D8-005、D8-006、D8-007、D8-008、D8-009、D8-010、D8-011、D8-012、D8-013、D8-014、D8-015、D8-016、D8-017、D8-018、D8-019、D8-021、D8-022、D8-023、D8-024、D8-025、D8-026、D8-027、D8-028、D8-029、D8-030、D8-031、D8-032、D8-103、D8-301、D8-302、D8-303、D8-304
- 验收命令：`docker compose -f deploy/compose.dev.yaml up -d`；`uv run python scripts/check.py`；`uv run pytest tests/authz -rs`；`uv run pytest tests/jobs`；`docker compose -f deploy/compose.yaml config`；`pnpm --dir frontend lint && pnpm --dir frontend typecheck && pnpm --dir frontend test`

**M2 档案与知识库**（35 张卡，49.0 人日）

- 可演示的闭环：家长在 P-C02 完成首次签署并建档、逐厂商授权；管理员配置桩厂商与场景路由，导入五上目录与知识点（桩草拟）、家长快审发布；管理端骨架与备份入口可用。
- 本里程碑新增的卡：D8-033、D8-035、D8-040、D8-047、D8-048、D8-101、D8-104、D8-105、D8-106、D8-107、D8-108、D8-109、D8-110、D8-111、D8-112、D8-113、D8-114、D8-115、D8-116、D8-117、D8-118、D8-119、D8-120、D8-121、D8-122、D8-123、D8-124、D8-305、D8-306、D8-321、D8-322、D8-323、D8-324、D8-326、D8-328
- 验收命令：`uv run pytest tests/integration/profile tests/integration/curriculum tests/integration/ai`；`uv run pytest tests/authz -rs`；`pnpm --dir frontend --filter @app/web test`；`pnpm --dir frontend --filter @app/admin test`

**M3 拍错题闭环**（16 张卡，23.5 人日）

- 可演示的闭环：手机拍照、预处理、`image_gate`、桩识别、候选进入确认队列、家长确认入库为错题；撤回授权后桩零请求；业务键租约可用。
- 本里程碑新增的卡：D8-020、D8-102、D8-125、D8-126、D8-127、D8-128、D8-129、D8-130、D8-131、D8-132、D8-133、D8-137、D8-201、D8-202、D8-307、D8-314
- 验收命令：`uv run pytest tests/integration/recognition tests/integration/mistakes`；`pnpm --dir frontend --filter @app/web test capture`；`pnpm --dir frontend e2e:smoke`

**M4 练习、判分、掌握度、复习闭环**（39 张卡，49.0 人日）

- 可演示的闭环：举一反三（桩出题加七项校验）、家长抽检、学生作答、判分、掌握度变化、复习卡片与今日复习、人工改判后的重放；学生端、家长端主要页面接通；后端周报与仪表盘数据可读。
- 本里程碑新增的卡：D8-134、D8-135、D8-136、D8-139、D8-203、D8-204、D8-205、D8-206、D8-207、D8-208、D8-209、D8-210、D8-211、D8-212、D8-213、D8-214、D8-215、D8-216、D8-217、D8-218、D8-219、D8-220、D8-221、D8-222、D8-223、D8-224、D8-225、D8-226、D8-308、D8-309、D8-310、D8-311、D8-312、D8-313、D8-315、D8-316、D8-317、D8-320、D8-327
- 验收命令：`uv run pytest tests/integration/generation tests/integration/practice tests/integration/mastery tests/integration/review tests/integration/chain`；`uv run pytest tests/regression`；`pnpm --dir frontend --filter @app/web test`

**M5 周报页、组卷打印、运维演练（第八阶段出口）**（20 张卡，28.5 人日）

- 可演示的闭环：家长诊断与周报页、组卷与 PDF 下载、整档导出与删除、备份与还原演练、全部管理端页面；docs/06 §7 的门槛全部进 CI 并通过。
- 本里程碑新增的卡：D8-034、D8-036、D8-037、D8-038、D8-039、D8-041、D8-042、D8-043、D8-044、D8-045、D8-046、D8-049、D8-138、D8-227、D8-228、D8-318、D8-319、D8-325、D8-329、D8-330
- 验收命令：`uv run python scripts/check.py`；`AUTHZ_FINAL=1 uv run pytest tests/authz -rs`；`uv run pytest tests/ops/drills -v`；`uv run pytest tests/schema`；`pnpm --dir frontend e2e:smoke`

**第八阶段出口**：M5 通过，即 docs/14 §1.2 的“V1.0-a 全部页面和流程在开发环境用桩模型跑通；docs/06 §7 的测试门槛全部进 CI 并通过”。

**第九阶段出口**：D9-016 完成。PRD §10 中依赖 AI 效果的第 2、3、4、7、9、10 项都有实测数据（注明样本数与日期），未达标项由用户决定接受或回到 D9-008、D9-010。

**第十阶段出口**：D10-016 完成，用户书面验收，V1.0-a 上线。

### 10.2 估算口径

每张卡按“1 名全栈开发者 + AI 编程助手”估算 0.5～2.0 人日，已包含 §2.4 的通用完成标准（lint、类型检查、越权与回归用例、文档回写），不含评审等待与缓冲。docs/02 的粗估是设计前的估算，误差 ±30%（docs/02 工作量评估）。

### 10.3 工作量与 docs/02 粗估对照

docs/02 的 V1.0-a 粗估是 66 人日；按开发卡累计，第八阶段 195.0 人日，加第九阶段 21.5、第十阶段 24.0，共 **240.5 人日**，约为粗估的 3.6 倍，远超 30%。（T027 任务书写的 195.5 人日是汇总前的口头数；脚本逐卡累加为第八阶段 195.0。）

| docs/02 模块（V1.0-a） | docs/02 粗估（人日） | 卡数 | docs/14 估算（人日） |
| --- | --- | --- | --- |
| 工程基础（骨架、认证、权限、审计、档案、Docker） | 7 | 24 | 27.5 |
| 教材知识库 | 6 | 7 | 10.0 |
| AI 接入层（含调用日志与追溯） | 5 | 13 | 16.0 |
| 图片上传与预处理 | 4 | 2 | 2.0 |
| 识别流水线、确认页与知识点匹配 | 12 | 6 | 9.0 |
| 错题本与个人进步（docs/02 未单列） | — | 5 | 6.5 |
| 出题与自动校验 | 7 | 11 | 13.5 |
| 在线答题与判分 | 5 | 5 | 5.5 |
| 掌握度引擎与复习 | 4 | 6 | 8.0 |
| 报告、薄弱点、仪表盘 | 3 | 4 | 4.5 |
| 组卷打印 | 4 | 2 | 2.5 |
| 横切与运维：事件、作业、文件、删除登记、维护屏障、备份、导出、整档删除、还原、演练（docs/02 未单列） | — | 31 | 42.0 |
| 前端三端（docs/02 分散计入各模块） | — | 30 | 48.0 |
| 第八阶段小计 | 61（不含下两行） | 146 | 195.0 |
| 第九阶段 AI 接入与效果测试（D9） | 含在“测试样本集与验收 4”与各模块内 | 16 | 21.5 |
| 第十阶段联调、测试、部署与验收（D10） | 含在“测试样本集与验收 4”与“工程基础”内 | 16 | 24.0 |
| **合计** | **66** | **178** | **240.5** |

**差异原因**（按影响从大到小）：

1. **横切与运维（docs/02 未单列）**：事件、作业可靠性、文件、删除登记、维护屏障、备份、导出、整档删除、还原与演练合计 42.0 人日。它们来自儿童数据保护与“删除后还原”要求（AGENTS“数据与安全”、PRD §10 第 6 项），docs/02 估算时只有“工程基础 7 人日”。T022 估计其中删除登记、还原、维护屏障与作业可靠性约 20 人日。
2. **三端前端 48.0 人日**：docs/02 把界面工作分散计入各模块；阶段 6 之后确定 63 页（V1.0-a 55 页）、手机优先、数字键盘与拍照预处理，页面量远超粗估时的设想。
3. **AI 全程可追溯与图片外发门槛**：每次调用记录、加密原文、逐次 `image_gate`、授权撤回竞态，使 `ai` 与 `recognition` 的实际工作多于“接入层 5 + 识别 8”。
4. **错题本与个人进步（6.5 人日）**：docs/02 未单列。
5. **第九、十阶段 45.5 人日**：docs/02 只有“测试样本集与验收 4 人日”，没有单列厂商接入、阈值校准、Prompt 迭代、端到端、部署演练与文档定稿。
6. **口径差异**：卡片估算含通用完成标准里的测试、文档回写；粗估只含开发。

**按 22 个工作日一个月折算**：240.5 人日约 10.9 个月（不含 10%～20% 缓冲）；docs/02 的 66 人日约 3.0 个月。docs/02 路线图的日期是节奏参考（决策 0015 之前写成），应按本节顺延，具体由用户确认。

**可选调整方向（交用户决定，本版卡片按“全部保留”写）**

| 方向 | 做法 | 节省 | 代价与风险 |
| --- | --- | --- | --- |
| A 全部保留（推荐） | 按 240.5 人日排期，关键路径优先 | 0 | 周期长；换来删除、还原、审计、越权门槛一次到位，与 PRD §10 第 6、7、10 项直接对应 |
| B 推迟低风险项 | 推迟 D8-138（队列与厂商负载概览）、D8-136（连续学习天数与个人进步）、D8-306 中的 PWA 离线与草稿暂存（约 0.5）、D8-130 的跨页合并（约 1.0）；P-A12 先只做调用统计与日志 | 约 2.5 人日 | 不影响 PRD §10 的 12 项；学生端少一个进步卡片，弱网体验降级，跨页试卷需分别处理 |
| C 缩小 V1.0-a 范围 | 先交付“拍错题→确认→练习→掌握度→复习”，把组卷打印（D8-227、D8-228、D8-319）、周报（D8-225、D8-312、D8-318 的周报部分）、公共题库（D8-210、D8-211、D8-325 的公共题部分）推到 V1.0-a 之后 | 约 12.5 人日（含前端部分估计 4.0） | 与 docs/02 已确认的“组卷打印加入 V1.0-a”冲突，PRD §10 第 5 项要改；需用户改需求 |

### 10.4 按实际耗时修正

第一批卡完成后按实际耗时修正本节估算：规划者在每批合并后更新下表，累计偏差超过 ±20% 时重估后续同类卡。

| 批次 | 卡 | 估算（人日） | 实际（人日） | 偏差与原因 |
| --- | --- | --- | --- | --- |
| 第一批 | 待执行 |  |  |  |

### 10.5 假设与待确认（用户 2026-12-05 已确认全部按推荐，A1～A10 均以“推荐”列为准）

| # | 事项 | 推荐（卡片已按此写） | 备选 | 影响的卡 |
| --- | --- | --- | --- | --- |
| A1 | CI 平台未定（决策 0018 第 5 条） | GitHub Actions；D8-001 同时交付平台无关的 `scripts/check.py` | 本地脚本、自托管 CI | D8-001、D8-301、D10-014 |
| A2 | `failed` 墓碑何时写（docs/08 §17.3 只规定 `cancelled`、`done`） | 部署者用 `restore --abandon <请求ID>` 显式放弃时持宿主机锁写入 | 由 `worker-ops` 超时自动写 | D8-040、D8-041 |
| A3 | 识别作业 `publishing` 持久态（docs/06 §3.4 要求，docs/07 §5.2 的 13 态没有） | 不新增第 14 态：发布阶段由工件元数据 `publishing` / `artifact_ready`（docs/07 §14.4）承载，识别状态保持 `recognizing` 至工件就绪 | 在 docs/07 §5.2 新增持久态并同步 docs/08 §4.1、§6.3 | D8-021、D8-022、D8-127、D8-129 |
| A4 | `printing` 不得依赖 `practice`（docs/06 §2.2）与 `PrintSelection.practice_task_id`（docs/08 §11.1）冲突 | 由调用方（组合根的应用服务）先展开成题目版本或错题 ID，`printing` 不 import `practice` | 把 `practice` 加入 `printing` 的允许依赖 | D8-227 |
| A5 | 历史备份格式口径 | V1 未发布，没有历史格式：`KNOWN_LEGACY_BACKUP_FORMATS` 初始为空；docs/07 §15.5 补 `backup_format` 枚举，当前格式记为 `v1` | 无 | D8-035、D8-043 |
| A6 | 家长端“改小问知识点”入口（docs/05 §2.5 提到，docs/08 没有路由） | V1.0-a 不做，R36 ② 只测 `mastery.service` | 补 docs/08 端点后加一张卡 | D8-219 |
| A7 | `Dashboard.latest_recommendations` 来源 | 只读已落库且有效的诊断，不新增写入方 | 增加推荐作业与写入卡 | D8-224 |
| A8 | 连续学习天数口径 | 已结算且未失效的判分日，按上海日界线去重；当天尚无记录时截止到前一日 | 当天无记录即归零 | D8-136 |
| A9 | 管理端热区 44 px 与 Element Plus 默认 32～40 px | 管理端按桌面使用，热区以 docs/13 §5.6 为准，不满足处在 D8-322 提出 | 全部放大到 44 px | D8-322 |
| A10 | 工作量与范围（§10.3） | 方向 A 全部保留 | 方向 B、C | 见 §10.3 |

### 10.6 T022～T026 跨任务事项处理结果

| 来源 | 事项 | 结果 |
| --- | --- | --- |
| T022-1 | 账号与学生根表卡 | **已落卡**：D8-103 只依赖 D8-001、D8-003、D8-006，不依赖 D8-015；全局依赖无环（脚本核对） |
| T022-2 | CI 平台 | 待确认 A1 |
| T022-3 | 删除登记文件格式 | 决策 0018 已定；字段表由 D8-028 回填 |
| T022-4 | HKDF `info` 标签 | D8-004 定名并回写 docs/06 §3.6 |
| T022-5 | 宿主机 `restore` 脚本语言 | 决策 0018 第 4 条已定 |
| T022-6 | 审计动作码未汇总 | D8-009 建汇总表并回写 docs/08 §18.6 |
| T022-7 | 队列四条与五条 | D8-048、D8-138 按五条（含 `recognition`）；D8-048 回写 docs/08 §18.3 |
| T022-8 | 历史备份格式 | 待确认 A5 |
| T022-9 | `outbox_deliveries` 固化订阅目标 | D8-017 回写 docs/07 §10.8 |
| T022-10 | `download_tokens` 复合外键顺序 | D8-027 先建表；D8-036 与 D8-228 的迁移补外键 |
| T022-11 | `/health` 未入 docs/08 | D8-030 落地后回写 docs/08 §2、§3.3.1 |
| T022-12 | 工作量 | §10.3 |
| T022-13 | 跨号段依赖 | 已全部换成卡号；D8-020 依赖 D8-120、D8-131；D8-049 依赖各表建表卡 |
| T022-14 | `failed` 墓碑 | 待确认 A2 |
| T022-15 | 作业能力引用映射 | 已替换：默认 D8-019；写文件的作业加 D8-021、D8-026（D8-129、D8-228）；业务键租约 D8-020（D8-219、D8-220、D8-222）；轮询 D8-022（D8-302）；定时清理 D8-024（D8-113） |
| T022-16、17 | 安装状态读取与开放收尾阶段 | D8-013、D8-044 回写 docs/06 §3.8.4、§3.8.5 |
| T023-1 | 授权行锁模式 | **已改**：docs/08 §16.4 R3-1 授权行改为 `FOR SHARE`，与 docs/06、07、09 一致；D8-128 写明 |
| T023-2 | `publishing` 与识别快照 | 待确认 A3；固定学科、同生修订、OCR 来源、跨页拆并已在 D8-127、D8-130、D8-314 补入 |
| T023-3 | 组合边界 | D8-103 为身份基座、D8-107 为档案选项；组合根注入的服务按卡登记，组合根文件按卡串行登记（§9.1） |
| T023-4 | 知识点关系生效时点 | D8-124 回写 docs/07 §4.11 |
| T023-5 | 与 T024 的错题接缝 | D8-131 发布 `MistakeConfirmed`、`MistakeEvidenceWithdrawn`，D8-132 发布 `MistakeCorrected` 并提供回流接口；D8-218 只订阅这三条 |
| T023-6 | 连续学习天数 | 待确认 A8 |
| T023-7 | 追溯与队列归属 | 拆出 D8-139（四类记录所有者），D8-137 只含识别候选与错题；队列按五条 |
| T024-1 | 七项与六项 | **已改**：docs/05 §1.3 改为七项 |
| T024-2 | 打印与练习依赖方向 | 待确认 A4 |
| T024-3 | 冷启动计数递增接口 | D8-013 提供，D8-208 调用 |
| T024-4、5 | 整档删除清单；组合根与依赖锁定 | §2.4 第 3 条与 D8-007、D8-049 校验；D8-001、D8-003 |
| T024-6、7 | T026 第 7、8 项 | 决策 0022 已定；D8-214、D8-220、D8-133、D8-212 已按口径改 |
| T024-8 | `latest_recommendations` | 待确认 A7 |
| T024-9 | docs/08 §8.2、§8.3 | 由 D8-104、D8-105、D8-122、D8-124 覆盖 |
| T024-10 | Embedding | D9-007 |
| T024-11、12 | 词表与公式渲染、每日巩固题量 | 已换成 D8-303、D8-304、D8-108 |
| T024-13 | 回流服务接口 | D8-132 提供，D8-214 调用 |
| T024-14 | 练习事件发布方 | 练习侧在 D8-213～D8-216；错题侧补在 D8-131、D8-132 |
| T024-15 | 改小问知识点入口 | 待确认 A6 |
| T024 P3 | D8-221 的 `TaskCancelled`；D8-214 补 R7；D8-218 补 R16 | 均已改 |
| T025-1 | `@playwright/test` 登记 | D8-306 已写入要点，随依赖审查回写 docs/06 §6.2 |
| T025-2 | 管理端热区 | 待确认 A9 |
| T025-3 | 前端脚本命名 | §2.4 第 1 条已写明命令（D8-001、D8-301） |
| T025-4 | 与 T026 衔接 | P-C04 按决策 0022；P-P03 已补；`latest_recommendations` 见 A7 |
| T026-1～6 | 表、识别快照、重试、判分用例、P-A07、首签 | 落到 D8-007、D8-135、D8-127、D8-130、D8-314、D8-201、D8-215、D8-116、D8-321、D8-325 |
| T026-7、8 | 重复拍入、回流、学生确认、纯管理员 | 决策 0022；D8-131、D8-133、D8-214、D8-220 |
| T026-9 | P-C04 身份来源 | 决策 0022 第 5 条；D8-030、D8-048、D8-305、D8-329；docs/13 §10.4、§11.4 已同步 |
| T026-10 | 审核遗留 | 转 D9：T006 P2-1、P2-3→D9-004，P2-4→D9-003，P3→D8-128、D9-009；转 D8：T008 P2-1、P3-2→D8-208 |

## 11. 第一批转 T 任务清单

第一批只选无前置依赖或只依赖骨架的卡，共 5 张。D8-001、D8-002 无依赖，可同时开工；D8-003 等 D8-001 合并；D8-201、D8-217 只依赖 D8-001（纯库，不碰数据库），可与 D8-003 并行。第二批预计是 D8-004～D8-008、D8-028、D8-101、D8-102、D8-301（依赖 D8-003 或 D8-001），由规划者在第一批合并后选定。

| 顺序 | 卡 | 标题 | 估算 | 依赖 | 建议工具 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | D8-001 | 工程骨架与 CI（后端） | 1.0 | 无 | Codex | 先做，后面所有卡靠它的命令验收 |
| 1 | D8-002 | 开发环境 compose 与 `.env.example` | 0.5 | 无 | Codex | 与 D8-001 并行，改不同目录 |
| 2 | D8-003 | 后端依赖锁定、镜像源与许可证扫描 | 1.0 | D8-001 | Claude | 关键路径；依赖新增须先审后锁 |
| 2 | D8-201 | mathcheck 等价答案判分 | 1.0 | D8-001 | Claude | 纯库；EQ01～EQ38 |
| 2 | D8-217 | 掌握度纯函数 | 2.0 | D8-001 | Claude | 纯库；R1～R7 等回归；参数打版本号 |

建任务时：每卡一个 `task/<ID>` 分支（`ai-kit task new`），任务详情写“对应开发卡 D8-xxx”，验收以本文的卡片为准（决策 0016）。D8-001、D8-002 分别改 `backend/` 与 `deploy/`，互不冲突；D8-003 与 D8-201、D8-217 的 `pyproject.toml`、`uv.lock` 只由 D8-003 修改。

## 12. 修订记录

| 版本 | 日期 | 修订 |
| --- | --- | --- |
| v0.1 | 2026-12-04 | 骨架：交付批次。 |
| v0.2 | 2026-12-05 | 第七阶段规划：阶段划界（决策 0015）、开发卡编号/粒度/模板/通用完成标准、§3～§11 章节骨架与负责任务。 |
| v0.3～v0.6 | 2026-12-05 | T022～T025 分别填写 §3～§6；T022、T024、T025 经审核修订。 |
| v1.0 | 2026-12-05 | T027 收口：§3～§6 的 108 处跨号段占位全部换成卡号；拆出 D8-139 并调整相关依赖；并行组统一为全局层次 `L<n>`；补 D8-128 身份标签四项、T026 口径与 T024 P3；新增 §7、§8（D9 16 张、D10 16 张）、§9 依赖图与覆盖对照、§10 里程碑与工作量、§11 第一批；同步 docs/05 §1.3（七项）、docs/08 §16.4（授权行 `FOR SHARE`）、docs/13、docs/02 注记。待用户阶段验收。 |

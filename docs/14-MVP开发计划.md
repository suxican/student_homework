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
- **并行组**：组号等于依赖层次（本号段内最长依赖链长度；别号段的依赖按估计层次计入），同组的卡互不依赖、改不同文件，依赖满足后可同时开工。T027 按全局依赖图复核。
- `pyproject.toml`、`uv.lock`：D8-001 建立最小版（只含 Python 版本约束与工具链，并已生成锁文件，使第一张卡可在干净检出上冷启动验收）；D8-003 扩充运行依赖并成为唯一维护入口。之后任何卡需要新依赖，按 D8-003 写明的流程单独提交，不夹在功能提交里。
- 学生数据表的外键写法、枚举写法、UUID v7 等遵守 docs/07 §1；卡片不重复。
- 需要 Linux 语义（`flock`、`fsync`、`docker compose`）的测试，在 Windows 开发机上于 WSL2 内运行，CI 用 Linux。

**依赖的两个特别说明**

1. `users`、`user_roles`、`students` 三张根表归 `profile`（T023）。D8-011、D8-013、D8-015、D8-027、D8-033 需要它们，所以 T023 须拆出**首张卡只建这三张表和账号端口实现**，且只依赖 D8-006，不依赖 D8-015，否则形成环（见本节末“跨任务事项”）。下文写作“T023 的〈学生档案与监护〉（根表）”。
2. `core` 不得 import 业务模块（docs/06 §2.2 规则 3）。认证、`/me`、下载、`/jobs/{id}` 这些落在 `core` 的路由，通过 `core` 中定义的端口协议（账号端口、文件拥有者注册表、作业类型注册表）调用业务模块，实现由组合根在启动时注入。

### 3.1 工程骨架、配置、数据库与日志

#### D8-001 工程骨架与 CI（后端）

| 字段 | 内容 |
| --- | --- |
| 模块 | 仓库根、`backend/` |
| 估算 | 1 人日 |
| 依赖 | 无 |
| 允许修改 | `backend/pyproject.toml`、`backend/.importlinter`、`backend/app/**`（`core` 与 12 个业务模块的空骨架，每个业务模块只含带 docstring 的 `service.py`、`contracts.py`）、`backend/app/main.py`、`backend/app/worker.py`（只含占位与 docstring，不 import 第三方运行库）、`backend/libs/{mathcheck,storage}/__init__.py`、`backend/tests/{unit,integration,authz,regression,ops}/`、`backend/scripts/check.py`、`backend/uv.lock`、CI 配置文件（平台见跨任务事项 2）、`docs/14-MVP开发计划.md` §2.4（写入具体命令）、`README.md` 的“开发命令”小节 |
| 依据 | docs/06 §2.1、§2.2、§7“静态检查”；docs/14 §2.4；CLAUDE.md“代码约定” |
| 实现要点 | 1. 目录与模块名严格按 docs/06 §2.1。空骨架也要让 import-linter 契约能跑通，所以每个业务模块先放 `service.py`、`contracts.py`。<br>2. `.importlinter` 落实 docs/06 §2.2 的五条规则：①跨模块只许 import 对方 `service`、`contracts`，禁 `models/repository/api/schemas/tasks/subscriptions`；②依赖方向按 §2.2 表（`contracts` 不计入），`mastery` 禁依赖 `ai`；③`core` 不得 import 业务模块，只有 `main.py`、`worker.py` 可同时 import 各模块 `api/tasks/subscriptions`；④`libs/mathcheck`、`libs/storage` 不得 import `app.*`，`mathcheck` 另禁网络库与数据库驱动；⑤`httpx` 与厂商 SDK 只许出现在 `app.ai`。<br>3. 每条规则配一个“故意违规”的负例测试：测试里往临时目录写违规文件，断言 `lint-imports` 失败。没有负例的契约容易悄悄失效。<br>4. `scripts/check.py` 依次跑 `ruff check`、`ruff format --check`、`mypy --strict`（`app`、`libs`、`tests` 全开）、`lint-imports`、`pytest`；`pytest` 配 `asyncio_mode=auto` 与 `integration` 标记。<br>5. CI 平台文档没定：先交付与平台无关的 `check.py`，再给一份 GitHub Actions 示例（含 PostgreSQL service container）；用户已确认此做法（决策 0018 第 5 条）。<br>6. `pyproject.toml` 与 `uv.lock` 由本卡建立最小版：只含 Python 版本约束与 ruff、mypy、pytest、pytest-asyncio、import-linter，并提交已生成的 `uv.lock`。FastAPI 等运行依赖、`create_app()` 与 `export_openapi.py` 由 D8-003 加入。 |
| 验收标准 | 1. 干净检出上 `uv run python scripts/check.py --fast` 通过。<br>2. 负例：`app/core` 里 import `app.practice.service`、`practice` import `ai.models`、`mastery` import `ai.service`、`libs/mathcheck` import `app` 四种均使 `lint-imports` 失败。<br>3. 干净检出上 `uv sync --frozen` 成功；`app.main`、`app.worker` 可 import 且不依赖第三方运行库。<br>4. docs/14 §2.4 已写入后端检查命令。 |
| 验证命令 | `uv sync --frozen`<br>`uv run python scripts/check.py --fast`<br>`uv run lint-imports` |
| 建议工具 | Codex |
| 并行组 | 组-0 |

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
| 并行组 | 组-0 |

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
| 并行组 | 组-1 |

#### D8-004 配置与密钥

| 字段 | 内容 |
| --- | --- |
| 模块 | `core` |
| 估算 | 1 人日 |
| 依赖 | D8-001、D8-003 |
| 允许修改 | `backend/app/core/config.py`、`backend/app/core/crypto.py`、`backend/tests/unit/core/test_config.py`、`backend/tests/unit/core/test_crypto.py`、`deploy/.env.example`（追加） |
| 依据 | docs/06 §3.6、§9 全表、§3.8.1（`REGISTRY_KEYS`、`kv`） |
| 实现要点 | 1. `Settings`（pydantic-settings）包含 §9 全部参数，参数表版本号 `arch-20261204-4` 作为常量；密钥类字段用 `SecretStr`，`repr`、日志里不泄露；缺必需项启动即失败。<br>2. `APP_MASTER_KEYS`（“版本:base64”列表）、`APP_MASTER_KEY_CURRENT`、`REGISTRY_KEYS` 解析校验：32 字节、版本唯一、当前版本存在。**`REGISTRY_KEYS` 独立于主密钥，不参与轮换。**<br>3. HKDF 派生 `k_secrets[v]`、`k_raw_output[v]`、`k_backup[v]`。docs/07 还用到两类 HMAC 密钥：登录限速（`login_attempts.key_ver`）和审计对象引用（`audit_logs.ref_key_ver`），文档没列它们的 HKDF `info` 标签，本卡定名，写进 `crypto.py` 注释（跨任务事项 4）。<br>4. AES-GCM：`encrypt(purpose, plaintext, aad)` 输出带 `key_ver`；`decrypt` 按密文自带版本取密钥，版本缺失抛明确错误，**不回退到别的版本**；提供 `rewrap` 给后台重加密。<br>5. 所有 HMAC 用途带不同标签（域分离）；测试断言同一输入在不同用途下结果不同。<br>6. 代码里不生成也不打印真实密钥；`.env.example` 只给占位符和生成命令示例。 |
| 验收标准 | 1. 轮换后旧密文仍能解，新数据用新版本；从环境里删掉旧版本后解密失败且错误明确。<br>2. 缺 `REGISTRY_KEYS` 或当前版本不在列表中，启动失败。<br>3. `repr(settings)` 与日志捕获里不含任何密钥。<br>4. 默认参数与 docs/06 §9 表逐项一致（测试内放一份期望表）。 |
| 验证命令 | `uv run pytest tests/unit/core -k "config or crypto"` |
| 建议工具 | Claude |
| 并行组 | 组-2 |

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
| 并行组 | 组-3 |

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
| 并行组 | 组-3 |

#### D8-007 迁移静态校验与表清单白名单

| 字段 | 内容 |
| --- | --- |
| 模块 | `core`、`tests/schema` |
| 估算 | 1 人日 |
| 依赖 | D8-006 |
| 允许修改 | `backend/app/core/schema_registry.py`、`backend/tests/schema/test_schema_rules.py`、`backend/tests/schema/test_orphans.py` |
| 依据 | docs/07 §16.1～§16.4（①②③④）、§17“迁移验证”；docs/06 §7“越权与身份验证”末行 |
| 实现要点 | 1. 把 docs/07 §16.1～§16.3 的三张清单（学生表、控制表、系统表）落成 `schema_registry`；清单随 T026 可能微调，以 docs/07 §16 当时的内容为准。新表未登记即失败。<br>2. 对**迁移后的真实库反射**检查：①有 `student_id` 的表，外键为 `ON DELETE CASCADE` 且有以 `student_id` 开头的索引，例外只有 `admin_grants.student_id`、`purge_requests.student_uuid`（docs/07 §16.2）；②无 `student_id` 的表必须在控制表或系统表清单；③学生表指向学生表的外键不得是 `RESTRICT`。<br>3. 模块卡陆续落表，所以“清单里有、库里还没有”不报错，“库里有、清单里没有”报错。<br>4. 提供 `find_orphan_student_rows(conn)`：对每张学生表查 `student_id NOT IN (SELECT id FROM students)`，供启动自检（D8-030、D8-039）与还原（D8-044）调用；用构造的孤立行验证它。<br>5. 这组测试进 `check.py` 默认集合，每次迁移后都跑（docs/07 §17）。 |
| 验收标准 | 1. 人为建一张带 `student_id` 但无级联外键的表，测试失败；建一张未登记的无 `student_id` 表，测试失败。<br>2. 两个临时目标字段不被误报。<br>3. 构造孤立行，`find_orphan_student_rows` 返回非零并指出表名。 |
| 验证命令 | `uv run pytest tests/schema` |
| 建议工具 | Codex |
| 并行组 | 组-4 |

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
| 并行组 | 组-2 |

### 3.2 审计、认证与权限

#### D8-009 审计日志：表、哈希链与独立事务写入

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/audit` |
| 估算 | 1.5 人日 |
| 依赖 | D8-004、D8-006 |
| 允许修改 | `backend/app/core/audit/{models,service,canonical,codes}.py`、新增 Alembic 迁移（`audit_logs`、`audit_anchors`，含对 `app` 角色仅授 `INSERT, SELECT`）、`backend/tests/unit/core/test_audit_chain.py`、`backend/tests/integration/core/test_audit.py` |
| 依据 | docs/06 §3.3；docs/07 §10.6、§10.7；docs/08 §13.1“鉴权失败与审计”、§18.6 |
| 实现要点 | 1. 两种写入：`append`（在**调用方事务**内，业务审计与业务写入同事务）和 `append_independent`（另开连接事务并立即提交，用于越权与重输密码失败，不随原请求回滚）。<br>2. 两者共用 `pg_advisory_xact_lock(审计链锁)` 后读链末、分配 `chain_seq`、写入。**死锁陷阱**：业务事务里先 `append` 持有锁到事务结束，之后若又调 `append_independent`，独立连接会一直等外层事务释放锁，外层又在等它。约定“业务审计放在事务最后一步；需要独立写入的路径先写独立审计再写业务审计”，并用测试固定这个顺序。<br>3. 规范序列化（`hash_format=1`）固定字段顺序和编码；`entry_hash = SHA-256(prev_hash ‖ 规范序列化)`；每个 epoch 首条用零摘要。<br>4. `action_code`、`object_kind`、`result_code` 只接受允许列表（单一注册表 `codes.py`），含 docs/08 §18.6 的全部动作码、`restore_start`、`restore_boundary`、授权消费与 `system:registry` 补删等系统码。T013 的登录、授权变更、改判等动作码文档没有汇总（跨任务事项 6），本卡先按 docs/08 §3.3、§12 的“审计”列补全并标注来源。<br>5. 学生业务对象只写 `object_hash`（带用途标签的 HMAC）和 `ref_key_ver`，不写学生 UUID；审计 API 不接受自由文本、不接受任意字典。<br>6. 迁移授予 `app` 仅 `INSERT, SELECT`；`audit_anchors` 同样；本卡只建表与授权，锚点读写在 D8-010。 |
| 验收标准 | 1. 50 个并发追加得到连续的 `chain_seq`，链可顺序验证。<br>2. 用超级用户篡改中间一行，链校验失败。<br>3. 外层事务回滚后，独立事务写入的审计仍在。<br>4. 以 `app` 角色 `UPDATE`/`DELETE` `audit_logs` 被拒。<br>5. 未登记的 `action_code` 抛错。<br>6. 业务审计后再调独立写入的错误顺序有测试保证会被发现（超时失败而不是挂死）。 |
| 验证命令 | `uv run pytest tests/unit/core/test_audit_chain.py tests/integration/core/test_audit.py` |
| 建议工具 | Claude |
| 并行组 | 组-4 |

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
| 并行组 | 组-5 |

#### D8-011 会话认证

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/auth` |
| 估算 | 1.5 人日 |
| 依赖 | D8-004、D8-006、D8-008、D8-009、T023 的〈学生档案与监护〉（根表） |
| 允许修改 | `backend/app/core/auth/{ports,passwords,sessions,csrf,ratelimit,models,api}.py`、新增 Alembic 迁移（`sessions`、`student_sessions`、`login_attempts`）、`backend/tests/integration/core/test_auth.py`、`backend/tests/authz/test_auth_baseline.py` |
| 依据 | docs/06 §3.1；docs/07 §10.1～§10.3；docs/08 §3.2、§3.3.2～§3.3.4、§3.3.6；F-PRO-01、F-PRO-07、NFR-04 |
| 实现要点 | 1. `core` 不能 import `profile`：在 `core/auth/ports.py` 定义账号端口（按用户名取凭据与角色、停用状态、学生绑定、监护学生列表、写密码哈希、建首个账号）和学生链接提供者，真实实现由 T023 提供并在组合根注入。本卡测试用内存替身，真实接线在 T023 对应卡验收。<br>2. Argon2id（argon2-cffi），参数可升级，登录成功按新参数重哈希；用户不存在时也做一次假哈希，避免时间差泄露账号是否存在。<br>3. 令牌 256 位随机，库中只存 SHA-256，Cookie 属性 `HttpOnly`、`Secure`、`SameSite=Lax`（本地 http 开发用配置项放宽 `Secure`，生产强制）。`sessions` 与 `student_sessions` 的令牌摘要全局唯一：签发前在同一摘要的事务锁下查两表（docs/07 §10.2）。空闲与绝对期限都在读取时校验，滑动期限不超过绝对期限。<br>4. 停用、重置密码、改密都与“删除该账号全部会话”同事务；`PATCH /auth/password`：已有密码走 D8-012，仅登录码的学生首次设密码用登录码校验，同样受重验限速。<br>5. 登录限速：`login_attempts(purpose='login')` 以“规范化用户名 HMAC + 客户端 IP HMAC”为键，连续失败 5 次后按 `LOGIN_LOCK_STEPS` 递增等待，响应带 `Retry-After`；用户名不存在也计数；成功重置；成功、失败、限速都写审计。客户端 IP 只信任配置的代理传来的头。<br>6. CSRF：写请求要求 `X-CSRF-Protection: 1` 且 `Origin` 同源，登录与初始化也适用，失败 `CSRF_FAILED`。<br>7. `GET /me`：仅管理员角色的账号普通学生列表为空，双角色账号用监护关系生成列表；`include_student_setup` 只对家长返回。 |
| 验收标准 | 1. 未登录访问非 `public` 路由得 401；停用账号后下一次请求 401。<br>2. 连续 5 次错误密码后第 6 次得 429 且带 `Retry-After`；未知用户名同样计数。<br>3. 令牌摘要碰撞（两表间）被拒绝。<br>4. 缺 CSRF 头或 `Origin` 不一致得 `CSRF_FAILED`。<br>5. 数据库里查不到令牌明文和密码明文。 |
| 验证命令 | `uv run pytest tests/integration/core/test_auth.py tests/authz/test_auth_baseline.py` |
| 建议工具 | Claude |
| 并行组 | 组-5 |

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
| 并行组 | 组-6 |

#### D8-013 初始化令牌与向导

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/setup` |
| 估算 | 1 人日 |
| 依赖 | D8-009、D8-011、D8-016、T023 的〈学生档案与监护〉（根表） |
| 允许修改 | `backend/app/core/setup/{models,service,api,state}.py`、`backend/app/core/cli.py`（`init-token` 子命令）、`deploy/scripts/init-token`、新增 Alembic 迁移（`system_state`、`init_tokens`，迁移里插入单例行）、`backend/tests/integration/core/test_setup.py`、`backend/tests/authz/test_scenarios.py`、`backend/tests/authz/skips.toml`（只关闭、删除本卡负责的 skip 与登记项） |
| 依据 | docs/06 §3.1“初始化令牌”“初始化向导”；docs/07 §10.4、§10.5；docs/08 §3.3.5；docs/03 §3 第 1 条 |
| 实现要点 | 1. `init-token` 命令：令牌**只打印到该终端**，库中只存 SHA-256 和 24 小时过期时间；不经应用日志；日志脱敏器另对 `init_token` 字段二次过滤。重签在单例行锁下替换原哈希。<br>2. `POST /setup/initialization`：同一事务内锁 `system_state` 单例、校验令牌、通过账号端口建**同时具有 `admin` 与 `parent` 角色的首个账号**、写 `initialized_at/by`、删除令牌哈希，成功后签发会话。<br>3. 初始化完成后一律拒绝（令牌未过期也不行）`SETUP_CLOSED`；无令牌、错误、过期统一 `SETUP_TOKEN_INVALID`，响应不区分原因。<br>4. 并发两次初始化只成功一次（单例行锁）。<br>5. `system_state.ai_math_first_verified_count` 本卡只建列，递增由 T024 的发布事务负责。<br>6. **安装状态来源**：`state.py` 提供 `read_installation_state() -> Initialized | NotInitialized | Unreadable`，只执行一条 `SELECT initialized_at FROM system_state`（单例行，迁移已插入），使用独立短连接与短超时，不经 ORM 业务仓储；迁移已完成但 `initialized_at` 为空为 `NotInitialized`，表不存在、连接失败、超时、多行或其他错误一律为 `Unreadable`。D8-030 的启动自检通过它得到 `installation_initialized`，`Unreadable` 时**保持维护**（既不当作空白安装，也不开放）。 |
| 验收标准 | docs/06 §3.2 测试表“初始化”一行：无令牌、过期令牌、已用令牌、初始化完成后再次访问均被拒绝；首个账号角色集合恰为 {admin, parent}；两个并发初始化请求只有一个成功；`read_installation_state()` 在“未初始化”“已初始化”“表缺失”“连接失败”四种情形分别返回 `NotInitialized / Initialized / Unreadable / Unreadable`。 |
| 验证命令 | `uv run pytest tests/integration/core/test_setup.py` |
| 建议工具 | Claude |
| 并行组 | 组-10 |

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
| 并行组 | 组-6 |

#### D8-015 StudentScope 与 ScopedRepository

| 字段 | 内容 |
| --- | --- |
| 模块 | `core` |
| 估算 | 1.5 人日 |
| 依赖 | D8-006、D8-008、D8-009、D8-014、T023 的〈学生档案与监护〉（根表） |
| 允许修改 | `backend/app/core/scope.py`、`backend/app/core/db_scoped.py`、`backend/tests/integration/core/test_scoped_repository.py`、`backend/tests/authz/test_scope_static.py` |
| 依据 | docs/06 §3.2 第 2 层、“后台作业的作用域来源”、“作用域能力按动作限定”、“403 审计的持久化”；docs/07 §1.1、§16.4 ① |
| 实现要点 | 1. `StudentScope`（学生本人，或家长监护的学生集合）按请求实时构造；`JobStudentScope` 只能由作业记录的 `student_id` 构造。`ScopedRepository` 构造必须传作用域，缺失在运行时抛错；读查询自动追加 `student_id IN (...)`，写入校验目标 `student_id` 在范围内。<br>2. 基类提供 `select_scoped()`，仓储里**禁止裸 `select(Model)`**，静态测试扫描仓储文件。原生 SQL 同样要经基类带范围条件。<br>3. 作用域带 `action`（普通 / export / purge），接口按类别标记（读、写、清除）；类别不符一律拒绝并在独立事务写安全审计。`AdminStudentScope`、`SystemPurgeScope` 的构造函数在 D8-033，本卡只定义 `ScopeAction`、校验入口和基类。<br>4. 学生处于 `purging`：普通作用域构造即抛 `STUDENT_PURGING`；只有清除作用域可进入。**学生根行被删除之后控制记录仍须继续阻断**（D8-038 在清库事务里删除 `students` 行，docs/07 §15.6）：`core` 提供 `PurgeBlockRegistry`（由 `ops` 注册“该 `student_id` 的清除请求是否已提交 `purging` 或之后的清除阶段、且未到 `done`”）。**阻断起点是已提交的 `purging`**：`purge_requests` 处于 `pending/registered`（尚未提交阻断）不阻断，任何普通访问照常。**先授权、后返回状态**：构造作用域时先按调用者当前作用域（会话 → 允许的学生集合）判断，目标不在集合内一律走统一的 403（越权与查无同响应，docs/08 §3.2），不泄漏清除状态；目标在集合内且 `students.status='purging'` 或注册表命中才抛 `STUDENT_PURGING`。根行级联清除会带走监护关系，因此根行清除后普通请求自然落到统一 403；`JobStudentScope`（作业侧不经监护判断）与内部入口仍由注册表命中返回 `STUDENT_PURGING`。<br>5. 同学生记录之间的跨表引用依赖复合外键（docs/07 §1.1），提供测试夹具：两个学生的数据互相引用时数据库层拒绝。<br>6. 作业记录与资源 `student_id` 不一致时中止：提供 `assert_same_student(job, resource)`，失败写安全审计。<br>7. 静态检查：所有含 `student_id` 列的模型，其仓储必须继承 `ScopedRepository`（docs/06 §3.2 表末行），与 D8-007 的表清单联动。 |
| 验收标准 | 1. 不传作用域构造仓储抛错；学生 A 的作用域读不到学生 B 的行；写入他生 `student_id` 被拒。<br>2. 裸 `select(Model)` 出现在仓储里，静态测试失败。<br>3. 四种情形（桩注册表）：①清除请求仍为 `pending/registered`：有权主体正常访问，不被阻断；②已提交 `purging`、**有权**主体：`STUDENT_PURGING`；③已提交 `purging`、**无权**主体（非监护家长、他生账号）：与查无同样的 403，响应与审计不含清除状态；④根行已清除（监护关系已不存在）：普通重试得统一 403，`JobStudentScope` 构造得 `STUDENT_PURGING`。<br>4. 动作与接口类别不符被拒且审计已提交。 |
| 验证命令 | `uv run pytest tests/integration/core/test_scoped_repository.py tests/authz/test_scope_static.py` |
| 建议工具 | Claude |
| 并行组 | 组-7 |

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
| 并行组 | 组-9 |

### 3.3 事件、作业、文件与存储

#### D8-017 outbox 发布

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/events` |
| 估算 | 1 人日 |
| 依赖 | D8-006、D8-015 |
| 允许修改 | `backend/app/core/events/{contracts_base,registry,outbox,models}.py`、新增 Alembic 迁移（`outbox`、`outbox_deliveries`）、`backend/tests/integration/core/test_outbox_publish.py` |
| 依据 | docs/06 §2.3“契约”“发布”；docs/07 §10.8、§10.9、§10.15 |
| 实现要点 | 1. 事件契约基类（Pydantic）：`event_id`、`event_type`、`occurred_at`、`student_id`、`payload_version`，各模块在自己的 `contracts.py` 继承。注册表 `register_event_type(type, model, version)`：未注册类型、负载校验不过一律拒绝。<br>2. `publish(session, event)` 只能在业务事务内调用，写 `outbox` 随业务一起提交或回滚。同学生追加锁 + `stream_seq` 分配，`occurred_at` 在流锁内取服务端时钟。<br>3. docs/07 §10.8 要求“固化当前注册的订阅目标”，但表里没有存订阅集合的列。实现方式：**发布时就为每个订阅方插入一行 `outbox_deliveries(state='pending')`**，既固化目标又给 D8-018 作为投递进度。此做法写入跨任务事项 12，建议 docs/07 §10.8 注明。<br>4. 全局知识点发布、公共题下架需要“按学生扇出”：本卡提供扇出辅助（组合根提供受影响学生迭代器，各学生一条事件）；没有受影响学生时不写事件。<br>5. 空快照（撤回）事件合法，不因“无证据”被拒。 |
| 验收标准 | 1. 业务事务回滚则无事件；提交则事件与业务同时可见。<br>2. 同一学生并发 50 次发布，`stream_seq` 严格递增、无重复。<br>3. 未注册事件类型、负载不合模型、`payload_version < 1` 均被拒。<br>4. 每个注册订阅方在发布时各有一条 `pending` 投递行。 |
| 验证命令 | `uv run pytest tests/integration/core/test_outbox_publish.py` |
| 建议工具 | Claude |
| 并行组 | 组-8 |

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
| 并行组 | 组-9 |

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
| 并行组 | 组-8 |

#### D8-020 业务键租约 `job_leases`

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/jobs` |
| 估算 | 1 人日 |
| 依赖 | D8-019、T023 的〈教材目录与知识点查询〉、T023 的〈错题本〉（只需其入库内核建出 `mistakes` 表，见本节“作业能力的引用映射”） |
| 允许修改 | `backend/app/core/jobs/leases.py`、新增 Alembic 迁移（`job_leases`，含对 `knowledge_points`、`mistakes` 的外键）、`backend/tests/integration/core/test_job_leases.py` |
| 依据 | docs/06 §3.4“掌握度与复习卡片的租约与版本校验”；docs/07 §10.12；docs/11 §7.5、§8.3 |
| 实现要点 | 1. 租约键：`mastery:{student_id}:{kp_code}`、`review:{student_id}:{mistake_id}`。`claim_key()` 原子认领并递增该键 `fence`（释放时保留，永不回退）；认领不到返回 `Deferred`，调用方延后重排；租约过期可接管。<br>2. `commit_guard(session, key, fence, job_attempt, input_versions)` 在**结果事务内**：锁住租约行 → 核对未过期、同键 `fence`、当前作业 `attempt` → 再按**固定顺序**锁定各输入版本行并比对摘要 → 任一不符抛 `StaleResult`，调用方整笔放弃并安排按最新输入重算。固定锁序是为了避免与更正事务互相死锁。<br>3. 输入版本由 `mastery`、`review` 通过各自 `service` 提供，本卡只定义 `InputVersion` 协议与摘要计算，不 import 业务模块。<br>4. 表按 `lease_kind` 恰好一列非空（`CHECK`），两个部分唯一索引。<br>5. Procrastinate 的 `lock` 只用于排程，`queueing_lock` 只用于减少重复入队，二者都不是正确性依赖：测试用**两个不同作业 ID** 竞争同一业务键。 |
| 验收标准 | 1. 两个作业竞争同一键，只有一个能提交。<br>2. 旧 `fence` 的提交失败；租约过期被接管后旧执行的提交失败。<br>3. 输入在读取后被更正，提交失败并留下重算入口。<br>4. 多键并发提交无死锁（固定锁序）。 |
| 验证命令 | `uv run pytest tests/integration/core/test_job_leases.py` |
| 建议工具 | Claude |
| 并行组 | 组-9 |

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
| 并行组 | 组-9 |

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
| 并行组 | 组-9 |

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
| 并行组 | 组-10 |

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
| 并行组 | 组-9 |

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
| 并行组 | 组-10 |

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
| 并行组 | 组-3 |

#### D8-027 文件下载与下载凭证

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/files` |
| 估算 | 1.5 人日 |
| 依赖 | D8-008、D8-009、D8-014、D8-015、D8-026、T023 的〈学生档案与监护〉（根表） |
| 允许修改 | `backend/app/core/files/{api,tokens,registry,models}.py`、新增 Alembic 迁移（`download_tokens`，先不含对 `artifacts`、`export_requests` 的外键）、`backend/tests/integration/core/test_files.py` |
| 依据 | docs/06 §3.5“下载鉴权”；docs/07 §10.14；docs/08 §4.2 |
| 实现要点 | 1. `FileKind` 注册表：每个 kind 由拥有者服务注册 `authorize_read(scope, file_id, variant, region_id)`，返回存储键或拒绝；`core` 不 import 业务模块。八种 `FileKind` 的拥有者在各模块卡注册，本卡用测试拥有者。<br>2. 鉴权通过后响应体为空，只返回 `X-Accel-Redirect: /_protected/<key>`；存储键不出现在任何响应；带正确 MIME、`Content-Disposition`、`Cache-Control: private, no-store`；Range 由 nginx 处理。<br>3. 限时凭证（`print_download`、`export_download`）：随机令牌、库存 SHA-256；令牌通过 `X-Download-Token` 请求头传入（链接形如 `…?kind=…#token=…`，片段不会到达服务器，前端取出后放头里）。校验用户、令牌摘要、有效期、撤销状态、学生非 `purging`，再回调拥有者核验工件**当前**资格（题单、修订、就绪），旧缓存或未过期令牌也要过这关。<br>4. 提供 `revoke_for_student()`（整档删除排空步骤 D8-037 调用）与 `revoke_for_export(export_id)`（D8-036 重签链接时使该导出已有的有效令牌作废）；限时 PDF 与导出包的下载写审计。有效令牌在期内可重复使用，含 Range 断点续传，撤销与到期读时即时生效。<br>5. 迁移只建 `download_tokens`，用 `CHECK` 保证 `artifact_id` 与 `export_request_id` 恰一列非空。到 `artifacts`（T024 的〈组卷与 PDF 渲染〉）和 `export_requests`（D8-036）的复合外键，由这两张表所在卡的迁移补建（跨任务事项 10）。 |
| 验收标准 | 1. 无权限用户访问返回 403 且审计已提交；`purging` 学生的文件返回 `STUDENT_PURGING`。<br>2. 他人的令牌、过期令牌、已撤销令牌均被拒；错误码分别为 `AUTH_FORBIDDEN`、`FILE_EXPIRED` 等 docs/08 §4.2 所列。<br>3. 响应体与头里找不到存储键。<br>4. 库里查不到令牌明文。 |
| 验证命令 | `uv run pytest tests/integration/core/test_files.py` |
| 建议工具 | Claude |
| 并行组 | 组-8 |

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
| 并行组 | 组-3 |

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
| 并行组 | 组-4 |

#### D8-030 开放挑战、`/health`、`/ready` 与维护屏障

| 字段 | 内容 |
| --- | --- |
| 模块 | `core`、`ops/control_loop` |
| 估算 | 2 人日 |
| 依赖 | D8-007、D8-008、D8-013、D8-019、D8-029 |
| 允许修改 | `backend/app/core/maintenance.py`、`backend/app/core/startup_gate.py`、`backend/app/core/health_api.py`、`backend/app/ops/control_loop.py`、`backend/app/main.py`（中间件）、`backend/app/worker.py`（启动自检）、`backend/tests/integration/core/test_maintenance.py`、`backend/tests/ops/test_open_challenge.py` |
| 依据 | docs/06 §3.7“健康检查”；§3.8.1“每次开放的独立校验”；§3.8.4“应用层兜底”“启动自检”；docs/08 §3.3.1、§13.1“维护期行为”；docs/06 §3.8.5 中“登记与 mirror-verified.json 一起回退并带回旧启动结果”“mirror-verified.json 落后于已提交的删除记录”“独立镜像不可读或 worker-ops 无法答复本次启动”“还原过程中有人重启 api/worker”四行 |
| 实现要点 | 1. 中间件在**路由与鉴权之前**判断：`maintenance.flag` 存在、登记自检失败或本次开放校验未通过，返回 `503 MAINTENANCE`（带 `Retry-After` 与 `detail`），此时进程**不连接业务表**，只放行 `/api/v1/health` 与 `/api/v1/ready`。<br>2. 进程启动：在 `control/procs/<进程ID>.lock` 持有操作系统文件锁直到退出（`ops-restore` 靠它判断进程已停）；在 `control/open/` 写入内存里保存的一次性 `nonce`，等 `worker-ops` 答复。<br>3. `worker-ops` 的控制循环（`MAINT_POLL_INTERVAL`）：读独立镜像 → 在登记锁内重读 → 确认 `CURRENT`、镜像与“已补删版本”精确一致 → 签发绑定 `nonce`、`current_sha256`、登记版本的结果（签名带 `kv`）。api 与 worker 在登记锁保护下比对结果签名、内存 `nonce`、本地 `CURRENT`、`mirror-verified.json` 与维护标记，**全部满足才开放**；结果过期或登记版本变化重新挑战。`worker-ops` 自身直接核对独立卷。<br>4. 运行中轮询维护标记与本地凭据，记录上次接受的登记版本，版本回退或凭据失配即进入维护；读到还原标记则停止接收新请求与新作业并退出。含 `restore_id` 的标记由还原流程管理；登记故障触发的标记在修复并重新核验后由 `worker-ops` 解除。<br>5. `/ready`：`200 {state:"ready"}`，或 `503` 且 `detail` 只含 `maintenance_kind / phase / step_code / error_code / since` 的枚举与时间（无 UUID、路径、错误原文）；`/health` 只表示进程存活。<br>6. 启动自检汇总：路由权限（D8-014）、登记校验、孤立行检查（D8-007）。**补删不在本卡实现**：`core/startup_gate.py` 定义可注入的 `SweepGate` 接口（`swept_version()`、`run_sweep()`），签发开放结果时要求 `swept_version` 等于当前登记版本；本卡用桩实现验证“未补删则不签发”，真实补删与“补删完成后才签发”的接线由 D8-039 完成并验收，这样 D8-030 不依赖 D8-039。任一失败保持维护。<br>7. 启动时先调 D8-013 的 `read_installation_state()`（维护期间对业务表的**唯一例外**：只读 `system_state` 单行，不连接业务表），再把结果交给 D8-029 的 `bootstrap_registry`；读取失败（`Unreadable`）保持维护，不开放、不初始化。 |
| 验收标准 | 1. 上述 docs/06 §3.8.5 四行各有自动化用例（登记、凭据、旧结果一起回退→拒绝开放；凭据落后→先同步再开放；镜像不可读→保持维护；维护标记存在时重启的进程只能健康检查）。<br>2. 维护期间对任意业务端点返回 503 且数据库连接数不增加。<br>3. `/ready` 响应字段白名单测试，且无需会话即可访问。<br>4. 用**真实**的 `system_state`（D8-013 迁移与 `read_installation_state()`）验证：空卷且未初始化可首次开放；已初始化安装缺失登记保持维护；`system_state` 读取失败保持维护；`SweepGate` 桩报告未补删时不签发开放结果。 |
| 验证命令 | `uv run pytest tests/integration/core/test_maintenance.py tests/ops/test_open_challenge.py` |
| 建议工具 | Claude |
| 并行组 | 组-11 |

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
| 并行组 | 组-12 |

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
| 并行组 | 组-13 |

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
| 并行组 | 组-10 |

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
| 并行组 | 组-11 |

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
| 并行组 | 组-12 |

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
| 并行组 | 组-12 |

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
| 并行组 | 组-11 |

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
| 并行组 | 组-12 |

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
| 并行组 | 组-13 |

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
| 并行组 | 组-13 |

#### D8-041 宿主机 `restore` 脚本：接管与物理屏障

| 字段 | 内容 |
| --- | --- |
| 模块 | `deploy/scripts` |
| 估算 | 1.5 人日 |
| 依赖 | D8-030、D8-031、D8-040 |
| 允许修改 | `deploy/scripts/restore`、`deploy/scripts/lib/`（接管与控制文件函数）、`deploy/nginx/maintenance.conf`（如 D8-031 已建则复用）、`backend/tests/ops/test_restore_host.py` |
| 依据 | docs/06 §3.8.4“物理屏障”步骤 1～4（含接管三步与重入规则）；docs/06 §3.8.5“还原期间持续有 API 请求、worker 有在途作业”；docs/07 §15.3 |
| 实现要点 | 1. **文档没规定脚本语言和访问数据库的方式**（跨任务事项 5）。本卡建议：bash，运行在宿主机、不需要容器 Docker 权限；数据库校验与条件更新经 `docker compose exec -T postgres psql`（`restore` 角色）完成。该选择已记入决策 0018（已采纳）。<br>2. 接管三步幂等、顺序固定：①取 `flock control/restore-host.lock`（早于首次写记录，取不到就退出）；校验 `<请求ID>` 对应已批准请求、其 `backup_manifest_sha256` 与备份卷上实际清单摘要一致、无墓碑；原子写 `control/restore-host-<请求ID>.json`（阶段 `taking_over`）。②`UPDATE restore_requests SET state='running' WHERE id=… AND state='approved'`，与管理端取消互斥，输的一方退出（只有“本次自己创建了记录”的进程才把记录写成 `abandoned`，不覆盖已是 `running` 及之后阶段的记录）。③写审计与 `control/maintenance.flag`（含 `restore_id`）。<br>3. 重入按“记录阶段 + 库内状态”判定，不是只看库内 `approved`：`taking_over`+`approved` 重新校验后从②继续；`taking_over/running`+`running` 补写维护标记后续跑；`db_restored` 依据本机记录与维护标记继续并重建投影；`cancelled/failed` 墓碑一律拒绝；`done` 墓碑只有一种例外——本机记录阶段为 `closing`（D8-044 的开放收尾）且维护标记仍含同一 `restore_id` 时，进入**收尾重入**：持宿主机锁后只调用 D8-044 的收尾步骤（补写缺失的完成审计与 `restore_requests=done`、清除维护标记、释放还原锁、把记录置 `completed`），**不接管、不重跑库与文件还原或任何破坏性阶段**；记录为 `completed`、维护标记已清除，或 `closing` 记录与标记的 `restore_id` 不符时，同一 ID 一律拒绝；记录缺失而库内 `running` 则拒绝并输出原因。墓碑读写使用 D8-040 的 `tombstone.py`；`failed` 墓碑文档没有规定写入时机，本卡提供 `restore --abandon <请求ID>` 子命令（部署者明确放弃已无法续跑的请求时，持锁写入），并记入跨任务事项。`running` 而长时间没有维护标记，管理端告警 `restore_takeover_incomplete`。<br>4. nginx 切到维护配置并 reload，**等旧工作进程全部退出**（含在途文件传输），上限 `NGINX_DRAIN_TIMEOUT`；`docker compose stop` 停止 api 与全部 `worker-*`（宽限 `STOP_TIMEOUT`）并确认均为 `exited`。任一步失败或超时：保持维护标记、不进入还原，输出原因。<br>5. 通过后执行 `docker compose run --rm ops-restore <请求ID>`（D8-042）。 |
| 验收标准 | 1. 接管三步、每个重入点（`taking_over`、`running`、`db_restored`、墓碑、记录缺失）各有用例（用假 `docker`/`psql` 与临时控制目录）。<br>2. 两个脚本实例并发只有一个继续。<br>3. 备份清单摘要不符则拒绝。<br>4. 取消先赢时脚本退出，且不覆盖状态；有 `cancelled/done/failed` 墓碑时，即使库内状态被还原回 `approved` 也拒绝。<br>5. 旧 nginx 进程未退出时超时中止并保持维护。<br>6. 收尾重入（与 D8-044 联合）：记录为 `closing`、`done` 墓碑已写、标记仍在时再次运行同一 ID 的脚本，只执行收尾步骤（断言库还原与文件还原函数零调用）并清除标记；收尾完成后同一 ID 再运行被拒。 |
| 验证命令 | `uv run pytest tests/ops/test_restore_host.py`（需 Linux 或 WSL2） |
| 建议工具 | Claude |
| 并行组 | 组-14 |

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
| 并行组 | 组-15 |

#### D8-043 `ops-restore`：登记取并集、补删与作业清理

| 字段 | 内容 |
| --- | --- |
| 模块 | `ops/restore` |
| 估算 | 1.5 人日 |
| 依赖 | D8-029、D8-039、D8-040、D8-042 |
| 允许修改 | `backend/app/ops/restore/{registry_merge,post_restore}.py`、`backend/tests/ops/test_restore_registry.py` |
| 依据 | docs/06 §3.8.4 还原步骤 5～6；§3.8.1；docs/07 §15.6；docs/06 §3.8.5 对应各行 |
| 实现要点 | 1. 先校验现有登记，**必须通过，否则中止并保持维护**。读备份 `manifest.json`：`registry_copy: present` → 校验副本（链、`CURRENT` 验签、各条 `kv` 对应密钥均在 `REGISTRY_KEYS` 中），失败（含旧密钥缺失）一律中止；`registry_copy: none` 且 `backup_format` **明确等于**受信的历史格式标识 → 只用现有登记；其他情形（缺 manifest、`backup_format` 缺失或未知、清单损坏）一律中止并保持维护。<br>2. 两份有效登记按 `subject_hash` 去重合并为新代（`gen=max+1`），经 D8-029 的提交点切换并更新镜像；合并输入先持久化。<br>3. 补删：调 D8-039（`ops-restore` 独占，`worker-ops` 只等待 `verified` 阶段）。然后在还原出的作业表中把 `running` 作业置失败、清空租约和业务键拥有者（保留 `fence` 计数，由滞留回收按状态机重新处理）、处理过期密文与下载凭证，并调 D8-040 的 `supersede_others`。<br>4. **历史格式判据**：`KNOWN_LEGACY_BACKUP_FORMATS` 常量按“清单里 `backup_format` 字段的取值**正向命中**”判定，不以“缺字段”推断。本项目 V1 尚未发布，目前没有已知的历史格式，所以常量初始为空；测试里用一个仅测试可见的伪历史格式及受信样本验证放行路径，缺字段或未知取值的清单必须保持维护。真实历史格式一旦出现，由规划者补常量与样本（跨任务事项 8，交 T027 明确口径）。 |
| 验收标准 | docs/06 §3.8.5 中以下各行有通过的自动化用例：还原登记机制上线前的受信历史格式、无副本的备份（不复活）；清单缺 `backup_format`、格式未知或损坏（保持维护）；备份副本损坏，或其引用的旧 `kv` 缺失（中止、保持维护）；备份副本有独有条目，合并后补删对应学生；导出整档后删除该学生，再从含导出包的备份还原（导出包被补删，旧下载凭证不可用）。 |
| 验证命令 | `uv run pytest tests/ops/test_restore_registry.py`（需 Linux 或 WSL2） |
| 建议工具 | Claude |
| 并行组 | 组-16 |

#### D8-044 `ops-restore`：审计链重建与分阶段开放

| 字段 | 内容 |
| --- | --- |
| 模块 | `ops/restore` |
| 估算 | 2 人日 |
| 依赖 | D8-010、D8-019、D8-035、D8-043 |
| 允许修改 | `backend/app/ops/restore/{audit_rebuild,open_phases}.py`、`backend/tests/ops/test_restore_open.py` |
| 依据 | docs/06 §3.3“还原后的链重建”；§3.8.4 还原步骤 6 末与步骤 7；docs/07 §10.6、§10.7、§15.3 |
| 实现要点 | 1. 审计重建：还原完成后开启新的 `chain_epoch`，先写 `restore_boundary`（引用旧链**最终锚点**，不是备份当时的锚点）→ 按原顺序重新追加携带记录（标 `restored_from_epoch/seq`）→ 追加还原审计。`audit_anchors` 由外部锚点重建投影，`backup_records` 由 D8-035 的 `rebuild_records()` 重建。<br>2. 分阶段开放，阶段写入 `restore-<id>.json` 的 `phase`：①`verified`：核对登记、独立镜像、密钥与孤立行检查，同步 `mirror-verified.json`，并把“已补删且精确校验”的 `current_sha256` 随该阶段持久化；②`services_up`：宿主机执行 `docker compose up -d`，`worker-ops` 答复启动挑战，`/ready` 报告“登记校验通过，等待解除维护”；③`ingress_ready`：nginx 恢复正常配置并 reload，探测 `/api/v1/health` 与静态页，业务接口仍返回 503 `MAINTENANCE`；④**开放提交点**：确认各进程本次结果仍绑定同一登记版本，最后清除 `maintenance.flag`，释放还原锁，写完成审计，`restore_requests` 置 `done`，并用 D8-040 的 `tombstone.py` 在宿主机锁内写 `done` 墓碑。**这一步拆成持久化的“开放收尾”阶段**：进入提交点前先把 `restore-<id>.json` 的 `phase` 写为 `closing` 并记 `closing_step`，顺序固定为 ①写 `done` 墓碑（失败则不得清除维护标记）→ ②`restore_requests=done` 与完成审计 → ③清除 `maintenance.flag` → ④释放还原锁 → ⑤`phase=completed`；每步幂等并先更新 `closing_step`。①～④之间任意中断，维护标记仍在，**同一 ID 再次运行宿主机脚本时按 D8-041 的“收尾重入”规则只跑未完成的收尾步骤**，不会重新接管或重跑破坏性阶段；⑤之后同一 ID 一律被拒。<br>3. 开放提交前任一阶段失败或中断都保留维护标记；续跑重新确认独占条件并按已持久化的 `phase` 恢复。服务启动失败、nginx 切换失败、两步之间被中断，对外一律“维护中”。<br>4. 分工写清：`up` 与 nginx reload 在宿主机脚本（D8-041），`ops-restore` 只做阶段判定与控制文件；协议（谁在何时写哪个文件）写入本卡的模块 docstring，并补充到 docs/06 §3.8.4 的跨任务事项。 |
| 验收标准 | 1. 备份之后仍有审计记录时还原：`restore_boundary` 引用旧链最终锚点，D8-010 的按 epoch 校验通过。<br>2. 开放阶段：服务启动失败、nginx 切换失败、两步之间中断，各自都保留维护标记，可从 `phase` 续跑，最后一步删除标记之前业务不开放。<br>3. 每个 `phase` 各有重入用例。<br>4. 开放提交后 `done` 墓碑存在、`phase=completed`；**同一请求 ID 再次执行脚本被拒**（正常开放之后的拒绝）。<br>5. **墓碑持久化之后的崩溃**：分别在 ①之后、②之后、③之后、④之后注入崩溃，维护标记按位置保留或已清；同一 ID 再次运行脚本进入收尾重入并完成剩余步骤，断言期间库与文件还原函数零调用、不重新接管；与第 4 条成对：重入完成后同一 ID 被拒。 |
| 验证命令 | `uv run pytest tests/ops/test_restore_open.py`（需 Linux 或 WSL2） |
| 建议工具 | Claude |
| 并行组 | 组-17 |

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
| 并行组 | 组-14 |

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
| 并行组 | 组-18 |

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
| 并行组 | 组-7 |

#### D8-048 管理端系统概览、队列与维护状态

| 字段 | 内容 |
| --- | --- |
| 模块 | `core/admin_overview`、`ops` |
| 估算 | 1 人日 |
| 依赖 | D8-018、D8-019、D8-030、D8-035、D8-040 |
| 允许修改 | `backend/app/core/admin_overview/{api,providers}.py`、`backend/app/ops/api_maintenance.py`、`backend/tests/integration/core/test_admin_overview.py` |
| 依据 | docs/08 §18.1～§18.3（AS-01、AS-02）、§17.7（AO-19）；docs/06 §2.2“管理端聚合契约”、§3.7 |
| 实现要点 | 1. 聚合契约：管理端不持有学生读作用域，只经“聚合视图”触及学生侧数据。各模块在自己的 `service` 提供聚合查询（作业类型聚合、识别外发拦截计数、待抽检计数与 `ai_math_first_verified_count`），只返回计数与分组。本卡定义 `OverviewProvider` 协议与注册表，用桩提供者测试；缺提供者的项显示“不可用”而不是整体报错。<br>2. 列白名单写在代码里，静态测试禁止 `SELECT *`；不走 `ScopedRepository`，不得返回任何学生内容列。<br>3. 概览展示：队列积压、失败与死信数（D8-018）、最近备份时间（D8-035）、删除登记与审计锚点校验状态（读 `registry` 卷的外部控制文件，只返回枚举与计数，不返回路径与内容）、未完成的还原请求与告警（含 `restore_takeover_incomplete`）。慢视图返回上次缓存并标 `as_of`，单次响应 1 秒内。<br>4. AS-02：docs/08 §18.3 写“四条队列”，docs/06 §3.4 实际有五条（含 `recognition`），本卡按五条实现并记入跨任务事项 7。<br>5. AO-19 只在开放状态可用，维护期由 `/ready` 承担（docs/08 §13.1）。 |
| 验收标准 | 1. 响应脱敏检查（docs/08 §18.7）通过；非管理员访问被拒。<br>2. 缺失某模块提供者时仍返回 200 并标记该项不可用。<br>3. 死信数与 D8-018 的实际死信行数一致。<br>4. 维护期间该端点返回 503（由 D8-030 中间件保证）。 |
| 验证命令 | `uv run pytest tests/integration/core/test_admin_overview.py` |
| 建议工具 | Codex |
| 并行组 | 组-14 |

#### D8-049 全表级联与孤立行演练夹具

| 字段 | 内容 |
| --- | --- |
| 模块 | `tests/schema` |
| 估算 | 1 人日 |
| 依赖 | D8-007、D8-038、D8-045、T023 的〈错题本〉、T023 的〈图片上传与预处理〉、T023 的〈AI 调用日志与追溯〉、T024 的〈作答与判分〉、T024 的〈掌握度引擎〉、T024 的〈FSRS 卡片与今日复习〉、T024 的〈出题与发布校验管线〉、T024 的〈周报〉、T024 的〈组卷与 PDF 渲染〉 |
| 允许修改 | `backend/tests/schema/{sample_factories.py,test_cascade_drill.py}`，以及各模块为自己的表补样本工厂（只加工厂，不改业务代码） |
| 依据 | docs/07 §16.4 ③④、§17“迁移验证”、§15.6 |
| 实现要点 | 1. 以 D8-007 的学生表清单自动构造“互引样本”（题目与版本、错题与作答、事件与投递、工件与下载凭证）；每张学生表至少一行。样本工厂随各模块卡增量登记，**缺工厂的表使测试失败**，强制各卡随表补工厂。<br>2. 对该学生执行 `DELETE FROM students`，要在**单事务内成功**，各学生表对该生行数为零；再按 docs/07 §15.6 验证三种续跑（登记补删、数据已清但文件未清、`done` 事务中断），复用 D8-045 的夹具。<br>3. 孤立行检查（D8-007 的函数）在删除后为零。<br>4. 每次迁移后在 CI 里运行（docs/07 §17）。 |
| 验收标准 | 清单中全部学生表都有样本且都被清除；人为让某张表缺少级联外键时测试失败并指出该表；孤立行检查为零。 |
| 验证命令 | `uv run pytest tests/schema/test_cascade_drill.py` |
| 建议工具 | Codex |
| 并行组 | 组-15 |

### 3.9 本节收口

#### 3.9.1 依赖速查（本号段内）

| 卡 | 依赖 | 卡 | 依赖 |
| --- | --- | --- | --- |
| D8-001 | — | D8-026 | 001、004 |
| D8-002 | — | D8-027 | 008、009、014、015、026、T023 的〈学生档案与监护〉（根表） |
| D8-003 | 001 | D8-028 | 001、004 |
| D8-004 | 001、003 | D8-029 | 028 |
| D8-005 | 003、004 | D8-030 | 007、008、013、019、029 |
| D8-006 | 002、004 | D8-031 | 003、019、027、030 |
| D8-007 | 006 | D8-032 | 003、031 |
| D8-008 | 001、003 | D8-033 | 009、012、015、016、028 |
| D8-009 | 004、006 | D8-034 | 015、033 |
| D8-010 | 009 | D8-035 | 004、010、024、025、026、029、030 |
| D8-011 | 004、006、008、009、T023 的〈学生档案与监护〉（根表） | D8-036 | 012、016、021、023、024、025、027、033、034 |
| D8-012 | 011 | D8-037 | 011、012、016、019、027、029、033 |
| D8-013 | 009、011、016、T023 的〈学生档案与监护〉（根表） | D8-038 | 015、026、034、037 |
| D8-014 | 008、009、011 | D8-039 | 007、029、030、038 |
| D8-015 | 006、008、009、014、T023 的〈学生档案与监护〉（根表） | D8-040 | 009、012、019、033、035 |
| D8-016 | 012、014、015、019 | D8-041 | 030、031、040 |
| D8-017 | 006、015 | D8-042 | 010、029、035、041 |
| D8-018 | 017 | D8-043 | 029、039、040、042 |
| D8-019 | 006、015 | D8-044 | 010、019、035、043 |
| D8-020 | 019、T023 的〈教材目录与知识点查询〉、T023 的〈错题本〉 | D8-045 | 016、023、036、038、039 |
| D8-021 | 019、026 | D8-046 | 035、044、045 |
| D8-022 | 014、015、019 | D8-047 | 009、010、014 |
| D8-023 | 018、019、021、026 | D8-048 | 018、019、030、035、040 |
| D8-024 | 019 | D8-049 | 007、038、045、T023、T024 各表卡 |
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
| `download_tokens` | D8-027（外键补建：D8-036 与 T024 的〈组卷与 PDF 渲染〉） |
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
| §3.4（队列、认领、租约、两阶段发布） | D8-019～D8-024；图片门槛与撤回授权属 T023 的〈image_gate〉，不在本号段 |
| §3.5 | D8-026、D8-027；图片处理顺序与 HEIC 属 T023、T025 |
| §3.6 | D8-004 |
| §3.7 | D8-005、D8-030、D8-031（nginx 超时）、D8-048 |
| §3.8.1 | D8-028、D8-029、D8-030 |
| §3.8.2 | D8-033、D8-037、D8-038、D8-039 |
| §3.8.3 | D8-035 |
| §3.8.4 | D8-040～D8-044 |
| §3.8.5 | D8-045（删除类）、D8-046（还原类）；各行同时在对应实现卡的验收标准中点名 |
| §3.9 | D8-006、D8-007 |
| §3.10 | D8-031（nginx 与容器基线）；上传校验与解码炸弹属 T023 的〈图片上传与预处理〉 |
| §6.1、§6.2 | D8-003、D8-032；各依赖随引入它们的卡补审 |
| docs/06 §7 静态检查 | D8-001 |
| §7 单元测试（删除登记链与锚点校验） | D8-028、D8-029、D8-010 |
| §7 集成测试 | D8-006（真实 PostgreSQL 夹具） |
| §7 越权与身份验证 | D8-016（及 D8-011～D8-015、D8-033 补上 skip） |
| §7 作业可靠性 | D8-023（及 D8-021） |
| §7 隐私门槛（`image_gate`） | 不在本号段：T023 的〈image_gate〉 |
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

> 待 T023 填写。

**本节预期提供的能力**：〈学生档案与监护〉〈同意书与图片授权〉〈家长设置〉〈管理端账号与学生目录〉〈教材目录与知识点查询〉〈知识点种子导入〉〈知识点审核与 AI 草拟〉〈AI 适配层与桩服务器〉〈场景路由与降级〉〈AI 调用日志与追溯〉〈厂商、模型与 Prompt 版本管理〉〈图片上传与预处理〉〈image_gate〉〈OCR 接口〉〈识别作业〉〈识别确认队列〉〈错题本〉〈错题证据事件〉

## 5. 第八阶段：后端 B（D8-201～299）— T024

> 待 T024 填写。

**本节预期提供的能力**：〈mathcheck 判分与重算〉〈题库与题目版本〉〈出题与发布校验管线〉〈题目审核、抽检与 Prompt 暂停〉〈公共题库管理〉〈练习任务与组题〉〈作答与判分〉〈改判与重放触发〉〈练习回流错题〉〈掌握度引擎〉〈掌握度重放与参数版本〉〈FSRS 卡片与今日复习〉〈仪表盘与诊断〉〈周报〉〈组卷与 PDF 渲染〉

## 6. 第八阶段：前端（D8-301～399）— T025

> 待 T025 填写。

**本节预期提供的能力**：〈前端工作区与 CI〉〈api-client 生成〉〈math-render 与数字键盘〉〈shared 词表与枚举〉〈web 布局、路由与登录〉〈学生端页面〉〈家长端页面〉〈admin 骨架〉〈管理端页面〉〈PWA 与离线提示〉〈拍照、HEIC 转码与裁剪涂抹〉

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

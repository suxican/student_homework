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

> 待 T023 填写。

**本节预期提供的能力**：〈学生档案与监护〉〈同意书与图片授权〉〈家长设置〉〈管理端账号与学生目录〉〈教材目录与知识点查询〉〈知识点种子导入〉〈知识点审核与 AI 草拟〉〈AI 适配层与桩服务器〉〈场景路由与降级〉〈AI 调用日志与追溯〉〈厂商、模型与 Prompt 版本管理〉〈图片上传与预处理〉〈image_gate〉〈OCR 接口〉〈识别作业〉〈识别确认队列〉〈错题本〉〈错题证据事件〉

## 5. 第八阶段：后端 B（D8-201～299）— T024

> T024 填写。28 张卡，估算合计 34.0 人日。`mathcheck`（D8-201～204）只依赖 T022 的〈工程骨架与 CI〉和〈依赖锁定与发行物审查〉（D8-204 另依赖 D8-202、D8-203），掌握度纯函数（D8-217）只依赖工程骨架，二者可与本号段其余工作并行。跨号段能力在对方写出卡号前写成「T0xx 的〈能力名〉」，由 T027 替换。迁移只追加、文件名带卡号，不改已有迁移；并列开工的迁移在合并时再把 `down_revision` 串成一条链。组合根 `app/main.py`、`app/worker.py` 由 T022 登记，本号段只在各模块的 `api.py`、`tasks.py`、`subscriptions.py` 声明。静态检查命令以 T022 的〈工程骨架与 CI〉落定的为准，下面各卡只写本卡测试。

**本节预期提供的能力**：〈mathcheck 判分与重算：D8-201、D8-202、D8-203、D8-204〉〈题库与题目版本：D8-205、D8-210〉〈出题与发布校验管线：D8-206、D8-207、D8-208〉〈题目审核、抽检与 Prompt 暂停：D8-209、D8-212〉〈公共题库管理：D8-210、D8-211〉〈练习任务与组题：D8-213〉〈作答与判分：D8-215〉〈改判与重放触发：D8-216、D8-219、D8-222、D8-226〉〈练习回流错题：D8-214〉〈掌握度引擎：D8-217、D8-218〉〈掌握度重放与参数版本：D8-219、D8-222〉〈FSRS 卡片与今日复习：D8-220、D8-221、D8-222〉〈仪表盘与诊断：D8-223、D8-224〉〈周报：D8-225〉〈组卷与 PDF 渲染：D8-227、D8-228〉

#### D8-201 mathcheck 等价答案判分

| 字段 | 内容 |
| --- | --- |
| 模块 | `libs/mathcheck` |
| 估算 | 1.0 人日 |
| 依赖 | T022 的〈工程骨架与 CI〉 |
| 允许修改 | `backend/libs/mathcheck/equivalence.py`、`backend/libs/mathcheck/parse.py`、`backend/tests/unit/mathcheck/test_equivalence.py` |
| 依据 | docs/12 §5、§5.1；docs/05 §1.7 |
| 实现要点 | 只把白名单文法得到的语法树映射成 SymPy 对象，禁止对原始字符串调用 `parse_expr`。空白是未作答，不是错误；最终提交的非空非法答案才记错；判分器故障返回可进入 `awaiting_manual` 的失败，不能当成答错。精确值用既约有理数比较，四舍五入在精确值上做、半数远离零。单位只走 docs/12 §5 的白名单，金额的「分」不要解析成时间，也不要另加浮点容差。 |
| 验收标准 | 参数化用例与 docs/12 §5.1 的 EQ01～EQ30 逐条一致。T026 将把 `1 1/2`、`25%`、`3:4` 补进该表；落地前这三条不作为失败条件，落地后必须走解析，不能走「无法解析即判错」。选择题比选项集合，判断题走有限枚举。 |
| 验证命令 | `pytest backend/tests/unit/mathcheck/test_equivalence.py` |
| 建议工具 | Claude |
| 并行组 | pure-grade |

#### D8-202 mathcheck 数值重算

| 字段 | 内容 |
| --- | --- |
| 模块 | `libs/mathcheck` |
| 估算 | 1.5 人日 |
| 依赖 | T022 的〈工程骨架与 CI〉、T022 的〈依赖锁定与发行物审查〉 |
| 允许修改 | `backend/libs/mathcheck/numeric.py`、`backend/tests/unit/mathcheck/test_numeric.py` |
| 依据 | docs/12 §4（U02、U03、U06-K02 各行）、§8 三角形面积示例 |
| 实现要点 | 求解器只读题面条件槽，不把模型给出的算式补进题面。除数非零；循环节求解超过 100 次余数、字面量超过 12 位、表达式超过 64 个节点或深度超过 12，都按无法重算返回，不猜答案。分段计费只在题面写明「不足一单位按一单位」时对指定段向上取整。估算题只有估值能支持「够/不够」时才放行。SymPy 由 T022 锁定版本与哈希，本库不另写未锁定依赖。 |
| 验收标准 | 覆盖小数乘除、积与商的近似、循环小数、分段计费临界、进一与去尾、公顷与平方千米进率。零除数、量纲不一致、估算无法支持结论时返回无法重算。docs/12 §8 的三角形示例：3.2×2.5÷2 得到 4 cm² 且唯一对应选项 B；声明 A 或额外 4.0 cm² 选项失败。 |
| 验证命令 | `pytest backend/tests/unit/mathcheck/test_numeric.py` |
| 建议工具 | Claude |
| 并行组 | pure-numeric |

#### D8-203 mathcheck 结构重算

| 字段 | 内容 |
| --- | --- |
| 模块 | `libs/mathcheck` |
| 估算 | 1.5 人日 |
| 依赖 | T022 的〈工程骨架与 CI〉、T022 的〈依赖锁定与发行物审查〉 |
| 允许修改 | `backend/libs/mathcheck/structure.py`、`backend/tests/unit/mathcheck/test_structure.py` |
| 依据 | docs/12 §4（U05、U06 除 K02、U07、U08 各行） |
| 实现要点 | 字母表达式只接受题面声明的变量、括号、有限常量、加减乘、除以非零常数和模板允许的平方；含变量的分母直接拒收。等式必须有唯一且满足值域的解，并代回原式。面积公式只在底与高的对应关系、分块关系由文字确定时计算，逆求无唯一解则无法重算。概率与植树只接受题面写明的有限结果空间或栽法，开放设计不放行。 |
| 验收标准 | 平行四边形、三角形、梯形、组合图形与不规则图形估计各有正例和「关系无法由文字确定」的反例。等式基本性质、化简代入、用字母表示规律有正例；开放解释、仅列几项的规律题无法重算。可能性与公平性按枚举比较；植树四种栽法与逆求总长可重算。 |
| 验证命令 | `pytest backend/tests/unit/mathcheck/test_structure.py` |
| 建议工具 | Claude |
| 并行组 | pure-struct |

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
| 并行组 | math-boundary |

#### D8-205 学生题库与题目版本

| 字段 | 内容 |
| --- | --- |
| 模块 | `generation` |
| 估算 | 1.0 人日 |
| 依赖 | T022 的〈数据库基座与迁移〉、T022 的〈权限声明与 ScopedRepository〉、T023 的〈教材目录与知识点查询〉 |
| 允许修改 | `backend/app/generation/models.py`、`repository.py`、`service.py`（版本读取）、`contracts.py`、新增 Alembic 迁移（学生题库、出题请求、题位与 `prompt_pauses`）、`backend/tests/integration/generation/test_versions.py` |
| 依据 | docs/07 §12.1～§12.5、§12.9、§12.19；docs/12 §2 |
| 实现要点 | 学生题全部走 `ScopedRepository`。内容版本不可变；任一改动（含解析、知识点、选项顺序）都新版本并使旧校验失效，旧的全通过记录不能发布或打印。读取练习与组卷可用题时，同时核对状态、发布指针和内容摘要。本卡建 `question_embeddings` 表，不计算向量、不调用模型。`prompt_pauses` 只建表，暂停行为在 D8-209、D8-212。 |
| 验收标准 | 改数值、选项、解析或知识点后，旧版本的校验不能使新版本成为 `verified`。并发写入下，针对旧版本的校验不能发布新版本。学生 A 的仓储查询看不到学生 B 的题。未启用 Embedding 时，缺向量不改变题目状态。 |
| 验证命令 | `pytest backend/tests/integration/generation/test_versions.py` |
| 建议工具 | Codex |
| 并行组 | gen-schema |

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
| 并行组 | after-schema |

#### D8-207 出题请求与七种模式

| 字段 | 内容 |
| --- | --- |
| 模块 | `generation` |
| 估算 | 1.0 人日 |
| 依赖 | D8-205、D8-206、T023 的〈AI 适配层与桩服务器〉、T023 的〈场景路由与降级〉、T022 的〈作业框架与租约〉 |
| 允许修改 | `backend/app/generation/tasks.py`、`service.py`（请求与入队）、`schemas.py`、`backend/tests/integration/generation/test_requests.py` |
| 依据 | docs/12 §1、§2.1；docs/05 §2.3 步骤 1～3；docs/09 §5 |
| 实现要点 | 发给 `generate_question` 的只有去标识题文、必要条件、错因类别、知识点白名单、难度、模式和模板。不带学生标识、本地业务 ID、学生答案原文、图片和链接。低置信度错因和未确认的「粗心」不作为输入。需要原题的模式在原题结构无法核验时拒绝并提示改选，不自动换模式。已到难度 1 或 5 时，降难或提难不可用。题量不是 1～5 的整数则拒绝。请求和题位按 docs/07 §12.6～§12.7 幂等，重领不重置重试预算。部分命中只为缺量入队。 |
| 验收标准 | 七种模式 `same_type`、`change_numbers`、`change_context`、`target_cause`、`variant`、`easier`、`harder` 都能入队，桩模型收到的请求不含学生标识。越界题量被拒绝。题库已满足题量时模型调用数为 0。离页后同一请求继续，重领复用已填题位。测试不使用真实 API Key。 |
| 验证命令 | `pytest backend/tests/integration/generation/test_requests.py` |
| 建议工具 | Codex |
| 并行组 | gen-request |

#### D8-208 七项发布校验管线

| 字段 | 内容 |
| --- | --- |
| 模块 | `generation` |
| 估算 | 2.0 人日 |
| 依赖 | D8-201、D8-204、D8-206、D8-207、T023 的〈AI 适配层与桩服务器〉、T022 的〈作业框架与租约〉、T022 的〈数据库基座与迁移〉 |
| 允许修改 | `backend/app/generation/validation.py`、`tasks.py`（校验作业）、新增 Alembic 迁移（`validation_runs`）、`backend/tests/integration/generation/test_validation.py` |
| 依据 | docs/12 §3、§3.1、§3.2、§8（合格题与版本失效、输入与两层重试、选择题与模型独立性、五上与低置信度）；docs/05 §1.3；docs/07 §12.8、§12.19 |
| 实现要点 | 七项都要落成 `check_code`：`schema_binding`、`independent_review`、`mathcheck`、`choice_uniqueness`、`curriculum_scope`、`kp_mode_match`、`similarity_dedup`。docs/05 §1.3 只写了六项，少了知识点与模式匹配，以实现本卡的七项为准。`verified` 只能由发布事务写入，接口请求体不得带状态或发布指针。审题模型必须与实际生成模型不同，主备切换后也要重新检查。自动重生成最多 2 次，预算按题位持久化，重领和重启不重置。发布事务要再读当前版本摘要，并与 Prompt 暂停串行；暂停中的题即使其余项通过也进 `needs_review`（`prompt_paused`）。冷启动计数经 core 的服务接口递增，不 import `core.models`。本卡已满 2.0 人日；若做超时，把发布事务与 Prompt 暂停串行拆到 D8-209 或新号，不要砍七项失败去向。 |
| 验收标准 | 七项各有通过和失败用例，失败去向与 docs/12 §3 的表一致（可重生成或 `needs_review`，不得直接给学生）。单选 0 个或 2 个正确、多选集合不符或选项不可判定，都失败。无独立审题模型不能发布。始终没有合法草稿为 `gen_failed`；可审草稿连续失败转为 `needs_review`。二次方程拒绝，已学范围内的平方简写允许。家长认可无法重算的题不能在本卡被发布。图上独有的条件不能靠模型算式通过。测试只用桩模型。 |
| 验证命令 | `pytest backend/tests/integration/generation/test_validation.py` |
| 建议工具 | Claude |
| 并行组 | gen-validate |

#### D8-209 学生题审核、抽检与下架

| 字段 | 内容 |
| --- | --- |
| 模块 | `generation` |
| 估算 | 1.0 人日 |
| 依赖 | D8-208、T022 的〈审计日志〉、T022 的〈outbox 与事件分发〉 |
| 允许修改 | `backend/app/generation/api.py`（§7.5 路由）、`service.py`（审核与抽检）、新增 Alembic 迁移（`question_reviews`、`sampling_audits`）、`backend/tests/integration/generation/test_review.py` |
| 依据 | docs/08 §7.5.1～§7.5.4；docs/12 §7、§8「家长复审」「下架与恢复」；docs/05 §2.3 步骤 7～8 |
| 实现要点 | 家长认可或改写数学题只回到 `validating`，不能直达 `verified`。抽检判错、该版本下架、暂停同一 `generate_question` Prompt、写审计，放在同一事务。抽检序号用内容版本与配置的 SHA-256 前 64 位和阈值比较，不用随机数；冷启动前 50 道全抽，同一道题重复验证不占名额。过期版本的确认必须拒绝。下架发布 `generation.QuestionRetired`，按受影响学生拆事件。已经 `retired` 的记录保持终态，修改后的内容是新候选。 |
| 验收标准 | docs/08 §7.5.1～§7.5.4 的权限、幂等和错误码按契约测试。家长认可无法重算的题仍不能发布；改写成可重算并走完 D8-208 后才能 `verified`。第 50 道冷启动必抽，第 51 道按 `R_sample`。并发和重领不重复登记抽检。暂停生效前已在校验中的同 Prompt 题，在发布写入时若其余项通过，必须进 `needs_review` 并记下 `prompt_paused`。下架后的版本不能再被练习或打印读取。 |
| 验证命令 | `pytest backend/tests/integration/generation/test_review.py` |
| 建议工具 | Codex |
| 并行组 | gen-review |

#### D8-210 公共题库录入、导入与配图

| 字段 | 内容 |
| --- | --- |
| 模块 | `generation` |
| 估算 | 1.5 人日 |
| 依赖 | D8-204、T022 的〈数据库基座与迁移〉、T022 的〈storage〉、T023 的〈教材目录与知识点查询〉 |
| 允许修改 | `backend/app/generation/public_models.py`、`public_api.py`、`public_service.py`、新增 Alembic 迁移（`public_question_*` 与 `public_question_figures`）、`backend/tests/integration/generation/test_public_crud.py`、`backend/tests/authz/test_public_questions.py` |
| 依据 | docs/07 §12.12～§12.16、§12.20；docs/08 §15.1～§15.3 的 AQ-01～AQ-03、§15.5 的 AQ-08、AQ-09、AQ-15 |
| 实现要点 | 管理端只碰公共题库，不设学生 AI 题的逐条读写。请求模型里不能出现 `state`、`verified_version_id`、`verified_run_no`、`result`。创建后是 `validating` 并起第 1 轮校验，本卡不把题写成 `verified`。`CHN`、`ENG` 返回 `SUBJECT_NOT_ENABLED`。导入任一行有错则整批不写。配图只进 `system/` 前缀，重新编码去掉 EXIF；AQ-15 与学生 `/files` 不是同一条读取路径。完全重复不阻断保存，交给校验项。 |
| 验收标准 | AQ-01、AQ-02、AQ-03、AQ-08、AQ-09、AQ-15 可调用，非管理员 403。响应不含学生标识和学生作答。同一文件摘要返回同一个 `figure_id`。孤立配图超过 7 天且未被版本引用时可由清理任务收掉（本卡提供查询条件，调度登记到 T022 的〈作业框架与租约〉）。OpenAPI 模型测试断言没有发布指针字段。 |
| 验证命令 | `pytest backend/tests/integration/generation/test_public_crud.py backend/tests/authz/test_public_questions.py` |
| 建议工具 | Codex |
| 并行组 | after-schema |

#### D8-211 公共题审核与校验轮次

| 字段 | 内容 |
| --- | --- |
| 模块 | `generation` |
| 估算 | 1.0 人日 |
| 依赖 | D8-208、D8-210、T022 的〈审计日志〉 |
| 允许修改 | `backend/app/generation/public_api.py`（审核与轮次）、`public_validation.py`、新增 Alembic 迁移（`public_validation_runs`、`public_question_reviews`）、`backend/tests/integration/generation/test_public_validation.py` |
| 依据 | docs/07 §12.17～§12.19；docs/08 §15.3 的 AQ-04～AQ-05、§15.4 的 AQ-06～AQ-07；docs/12 §3.1 |
| 实现要点 | `approve` 和 `edit` 只回到 `validating` 并新起一轮。`edit` 已发布题时同事务清掉发布指针。`retire` 必须带页面上看到的 `before_version_no`。公共题没有 AI 审题，`independent_review` 用模板约束和管理员录入证据，不调用模型，也没有自动重生成。已 `verified` 的题要重验只能走 `edit`，不能对旧版本再开一轮。同一版本已有未完成轮次时 AQ-07 复用该轮。 |
| 验收标准 | AQ-04～AQ-07 的四种动作只在 docs/08 §15.3 允许的状态下成功，其余返回 `QUESTION_STATE_INVALID` 且带 `allowed_actions`。七项 `check_code` 与学生题相同，但失败动作只有 `needs_review`。没有任何测试路径用接口直接把公共题写成 `verified`；通过全部适用项后仍由 D8-208 的发布事务落状态。 |
| 验证命令 | `pytest backend/tests/integration/generation/test_public_validation.py` |
| 建议工具 | Claude |
| 并行组 | pub-validate |

#### D8-212 Prompt 暂停恢复与质量聚合

| 字段 | 内容 |
| --- | --- |
| 模块 | `generation` |
| 估算 | 1.0 人日 |
| 依赖 | D8-208、D8-209、T022 的〈审计日志〉、T022 的〈outbox 与事件分发〉 |
| 允许修改 | `backend/app/generation/admin_prompt.py`、`backend/tests/integration/generation/test_prompt_pause.py` |
| 依据 | docs/08 §15.6～§15.8 的 AQ-10～AQ-14；docs/12 §7；docs/09 §6 |
| 实现要点 | 管理员暂停不影响已经 `verified` 的题，那些题只通过抽检下架才变。恢复必须有 `review_note` 且 `acknowledge=true`，并给每个受影响学生登记重验，没有「不重验」的选项。重验后仍要跑完全部校验，不能直达 `verified`。AQ-13 只返回计数和配置，不返回题目内容、题目 ID 和学生 UUID。A 阶段只有 `generate_question` 的 Prompt 版本可暂停。切换场景所用模板走 T023 的〈厂商、模型与 Prompt 版本管理〉，本卡不实现 `prompt-switch`。 |
| 验收标准 | AQ-10～AQ-14 的幂等与错误码按契约测试：已暂停再暂停 `changed=false`，未恢复就重验返回 `PROMPT_STILL_PAUSED`。恢复事件的幂等键重复投递只处理一次。聚合响应的静态测试禁止学生内容列。`held_question_count` 只是计数，接口不返回这些题的 ID。 |
| 验证命令 | `pytest backend/tests/integration/generation/test_prompt_pause.py` |
| 建议工具 | Codex |
| 并行组 | prompt-admin |

#### D8-213 练习任务与组题

| 字段 | 内容 |
| --- | --- |
| 模块 | `practice` |
| 估算 | 1.0 人日 |
| 依赖 | D8-206、D8-207、T023 的〈错题本〉、T023 的〈家长设置〉、T022 的〈作业框架与租约〉 |
| 允许修改 | `backend/app/practice/api.py`（§7.2）、`contracts.py`、`service.py`（任务与题位）、`tasks.py`（每日巩固与过期）、新增 Alembic 迁移（`practice_tasks`、`practice_slots`）、`backend/tests/integration/practice/test_tasks.py` |
| 依据 | docs/07 §7.0～§7.3、§7.8；docs/08 §7.2；docs/05 §1.6、§2.4 步骤 1～2、§3 |
| 实现要点 | `POST` 只接受 `special`、`similar`、`parent_assigned`。今日复习和每日巩固不是这个接口创建的：巩固由 04:00 前的定时任务按家长设置组题，今日复习由 D8-221 领取。组题只读 `verified` 最终版或家长已确认的原错题。题位一旦写入 `question_version_id` 就不再改。零题取消时发布 `practice.TaskCancelled` 并给出家长待办，部分题量以 `partially_ready` 再转入 `ready` 并提示实际题数。04:00 把跨日未开始的 `ready` 标 `expired`。学生开始后才能拿到题面；监护人可读选题依据和参考解析，生成中的题位只回进度。 |
| 验收标准 | docs/08 §7.2.1～§7.2.4 的状态码、幂等和错误码按契约测试。举一反三默认 2 道、超过 5 道拒绝。题库全中时返回 201 且无模型调用；需要生成时返回 202。同一 Idempotency-Key 不产生第二份任务。学生不能读到未 `verified` 的题面。每日巩固同一学生同一天只有一份。 |
| 验证命令 | `pytest backend/tests/integration/practice/test_tasks.py` |
| 建议工具 | Codex |
| 并行组 | practice-task |

#### D8-214 练习回流错题

| 字段 | 内容 |
| --- | --- |
| 模块 | `practice` |
| 估算 | 1.0 人日 |
| 依赖 | D8-209、T023 的〈错题本〉、T023 的〈AI 调用日志与追溯〉、T022 的〈数据库基座与迁移〉、T022 的〈outbox 与事件分发〉 |
| 允许修改 | `backend/app/practice/backflow.py`、`contracts.py`、`subscriptions.py`、`backend/tests/integration/practice/test_backflow.py` |
| 依据 | docs/07 §7.9、§8.4；docs/05 §2.5 步骤 3；docs/11 §2.1、§7.2 |
| 实现要点 | 回流错题的关联在 `mistakes` 一侧，以 `source_answer_record_id` 为幂等键，`practice` 不保存错题 ID，也不给这条关联加跨模块外键。同一小问始终至多一条。判错改对时，`active` 和 `mastered` 都改为 `revoked`（docs/05 §1.2 尚未写 `mastered → revoked`，本卡按 docs/07 §7.9）。改回错时恢复同一条，不新建第二条。回流的首条错误事件 `is_mastery_source=false`，不另写掌握度证据。`source_mistake_id` 非空的原错题题位答错不再回流第二条，只作为原卡片的 Again。指向其他错题的题位答错仍回流新错题。订阅 `generation.QuestionRetired` 与 `ai.CallMetadataMissing` 后，在同一事务撤销回流（下架不因题目恢复而自动恢复）并发布 `practice.AnswerValidityChanged`，契约在 `practice/contracts.py`。 |
| 验收标准 | 错 → 对 → 错 之后回流记录仍是一条，最终状态与最后一次判分一致。原错题题位答错不新增错题。非原错题的复习题位答错会新增一条，并保留原卡片的复习输入。下架后该小问的回流错题为 `revoked`，且发出一条 `AnswerValidityChanged`，载荷能让证据 `source_valid=false`。调用元数据丢失同样发该事件，原因是判分来源失效。重复调用创建接口不增加行数，重复投递下架事件不发第二件有效性事件。 |
| 验证命令 | `pytest backend/tests/integration/practice/test_backflow.py` |
| 建议工具 | Codex |
| 并行组 | practice-backflow |

#### D8-215 作答、提示、过程照片与交卷判分

| 字段 | 内容 |
| --- | --- |
| 模块 | `practice` |
| 估算 | 1.5 人日 |
| 依赖 | D8-201、D8-213、D8-214、T022 的〈storage〉、T022 的〈作业框架与租约〉 |
| 允许修改 | `backend/app/practice/api.py`（§7.3、§7.4.1）、`contracts.py`、`grading.py`、新增 Alembic 迁移（`answer_records`、`grading_records`、`hint_usages`、`answer_photos`）、`backend/tests/integration/practice/test_grading.py` |
| 依据 | docs/07 §7.0、§7.4～§7.8、§8.4；docs/08 §7.3、§7.4.1；docs/05 §1.6、§1.7、§2.4 步骤 3～6、8；docs/12 §5 |
| 实现要点 | 判分追加新行，不改旧的 `grading_records`；用过第 3 级提示时结果是 `answer_viewed`，即使填写是对的或看完后留空。先写提示记录再返回内容，第 3 级必须已确认。过程照只接受计算题和应用题，去掉 EXIF 后本地保存，A 阶段不调用视觉模型和 `image_gate`。客户端时间夹在开始时间与服务端收到时间之间，同一任务只接受一次交卷。已判分（含看答案）与交卷在同一事务发布 `practice.AnswerGraded`、`practice.TaskSubmitted`，契约在 `practice/contracts.py`，载荷带 docs/07 §8.5 的快照；未作答不发 `AnswerGraded`、不回流，答错调用 D8-214。学生在结果页只能看到已结算且有效小问的答案和解析，用时只存储、不参与对错。 |
| 验收标准 | docs/08 §7.3.1～§7.3.5、§7.4.1 按契约测试。同一题位并发交卷只产生一组判分。EQ01 的 `0.5` 与 `1/2` 在交卷路径上判对。看答案的 `AnswerGraded` 载荷含快照且结果为 `answer_viewed`；未作答不发该事件；交卷同时有一条 `TaskSubmitted`。过程照测试断言桩模型收到 0 个请求。超期未交的进行中任务变为 `abandoned`，已答小问仍结算，未答为未作答。判分器故障进入 `awaiting_manual`，不写成答错。 |
| 验证命令 | `pytest backend/tests/integration/practice/test_grading.py` |
| 建议工具 | Claude |
| 并行组 | practice-grade |

#### D8-216 改判入口

| 字段 | 内容 |
| --- | --- |
| 模块 | `practice` |
| 估算 | 1.0 人日 |
| 依赖 | D8-214、D8-215、T022 的〈审计日志〉、T022 的〈outbox 与事件分发〉 |
| 允许修改 | `backend/app/practice/api.py`（§7.4.2）、`contracts.py`、`service.py`（改判）、`backend/tests/integration/practice/test_regrade.py` |
| 依据 | docs/08 §7.4.2；docs/05 §2.5 步骤 1～2；docs/07 §7.5、§8.4 |
| 实现要点 | 改判只追加人工判分行、增加作答修订、写审计，并调用 D8-214 处理回流。本卡不写掌握度分数、状态或 FSRS 到期日，只在同一事务发出 `practice.AnswerCorrected`，载荷带 docs/07 §8.5 的快照。相同判定的重复提交直接返回当前结果。请求体不能携带新的掌握度或卡片字段。步骤诊断确认是 V1.1（docs/08 §7.4.3），本卡路由返回 `FEATURE_UNAVAILABLE`，不调用模型。 |
| 验收标准 | docs/08 §7.4.2 仅监护人可调用。错改对、对改错各触发一次回流协作，且 `student_kp_mastery` 在本请求的事务里不变。`AnswerCorrected` 载荷含快照字段。同一 Idempotency-Key 与同值更正不增加判分行、不重复发事件。学生调用返回 403。V1.1 的步骤诊断确认端点不存在可用实现。 |
| 验证命令 | `pytest backend/tests/integration/practice/test_regrade.py` |
| 建议工具 | Codex |
| 并行组 | practice-regrade |

#### D8-217 掌握度纯函数

| 字段 | 内容 |
| --- | --- |
| 模块 | `mastery` |
| 估算 | 2.0 人日 |
| 依赖 | T022 的〈工程骨架与 CI〉 |
| 允许修改 | `backend/app/mastery/engine.py`、`backend/tests/regression/mastery/test_engine.py` |
| 依据 | docs/11 §1～§6、§11.1、§12.0～§12.2 |
| 实现要点 | 分数只由证据序列、参数版本和知识点难度决定，函数不读当前时间（可信度的 `as_of` 是显式参数）、不读耗时、不调用 AI。答错取 `min(P, 带学习转移的后验)`，概率夹在 0.01 与 0.99。状态用 `score = floor(100×P+0.5)` 的整数判断，不用原始 P。同日判重按小问作答组，不按知识点；答错不受当日去重。看答案清掉连续独立正确，但不增加 `n_valid`。`composite` 与 docs/11 §10 的公式不进入本函数。参数常量以 `mastery-20261204-1` 为键，改数值必须新版本，本卡不改这组数。本卡已满 2.0 人日；若回归写超时，协同编号只留 P 给调用方，不把落库拆进本卡。 |
| 验收标准 | 主责 docs/11 §12.1 的 R1～R7、R10～R14、R17～R19、R23～R25：`P` 对照 §12.2，绝对误差不超过 1e-9，`score` 与 `assessed_status` 相等。协同只断言 §5.1 对照表中的 P、不落库：R8、R9、R16、R20、R22、R26、R36、R37。R10 修改 `duration_sec` 后分数、状态、可信度不变。不负责 R15、R21、R27～R35、R38～R40。单次作答不能得到 `proficient`（R1）。 |
| 验证命令 | `pytest backend/tests/regression/mastery/test_engine.py` |
| 建议工具 | Claude |
| 并行组 | pure-mastery |

#### D8-218 证据快照与掌握度读取

| 字段 | 内容 |
| --- | --- |
| 模块 | `mastery` |
| 估算 | 1.0 人日 |
| 依赖 | D8-214、D8-215、D8-217、T022 的〈数据库基座与迁移〉、T022 的〈权限声明与 ScopedRepository〉、T023 的〈教材目录与知识点查询〉、T022 的〈outbox 与事件分发〉 |
| 允许修改 | `backend/app/mastery/models.py`、`repository.py`、`api.py`（§8.4.1～§8.4.4）、`subscriptions.py`（证据创建）、新增 Alembic 迁移（`mastery_evidence`、`student_kp_mastery`、`mastery_snapshots`）、`backend/tests/integration/mastery/test_evidence.py` |
| 依据 | docs/07 §8.4～§8.7、§8.10；docs/08 §8.1、§8.4.1～§8.4.4；docs/11 §2 |
| 实现要点 | `mastery` 不 import `ai`、`practice`、`mistakes`；证据只从事件载荷里的快照创建，不回表补字段。错题证据只订阅 `MistakeConfirmed`、`MistakeCorrected`、`MistakeEvidenceWithdrawn`；练习证据订阅 `AnswerGraded`（按题目版本每个知识点建一行，看答案 `w=0`）和 `AnswerValidityChanged`（`source_valid=false` 并保留行）。练习证据 ID 是 `(answer_record_id, kp_code)`，错题证据 ID 用错误事件 ID；`is_mastery_source=false` 的回流事件不建证据。数值列用 `double precision`，失效证据保留行，原始输出过期不改 `trace_ok`。教学进度变化不写库，读取时把未到进度显示成 `unlearned`。学生端把 `not_mastered`/`weak` 显示成「需要加油」，不要把内部状态名直接给学生。D8-215、D8-214 未合并时用契约替身投递，合并后再接真实事件。 |
| 验收标准 | docs/08 §8.4.1～§8.4.4 按学生隔离。主责 R9、R16、R37。未作答不产生证据行。契约替身投递看答案的 `AnswerGraded` 后产生 `w=0` 的证据；投递 `AnswerValidityChanged` 后证据失效但不删行。确认记录还在但调用元数据被删时 `trace_ok=false`。原始输出标记过期后分数不变。另一学生的证据接口返回 404 或空，不返回行。 |
| 验证命令 | `pytest backend/tests/integration/mastery/test_evidence.py` |
| 建议工具 | Codex |
| 并行组 | mastery-store |

#### D8-219 掌握度重放与参数版本

| 字段 | 内容 |
| --- | --- |
| 模块 | `mastery` |
| 估算 | 1.5 人日 |
| 依赖 | D8-218、T022 的〈作业框架与租约〉、T022 的〈outbox 与事件分发〉、T023 的〈教材目录与知识点查询〉 |
| 允许修改 | `backend/app/mastery/replay.py`、`api.py`（§8.4.5）、`tasks.py`、新增 Alembic 迁移（`mastery_param_versions`、`mastery_param_rollouts`、`mastery_corrections`）、`backend/tests/integration/mastery/test_replay.py` |
| 依据 | docs/07 §8.2、§8.3、§8.8、§8.9；docs/08 §8.4.5；docs/11 §8、§11 |
| 实现要点 | 人工更正只改证据和 `mastery_corrections`，分数只由重放或增量写出；本卡订阅 `AnswerCorrected`。增量仅当新证据晚于该知识点最后一条、且晚于作答组里已有的全部作答；否则整组知识点重放。摘要包含 `same_day_dup` 和 `w`，避免同组其他作答变了却被跳过。从头重放，读证据不读原始输出。参数切换保留旧快照，曲线标注不靠相邻快照的知识点版本差异。提交必须走 D8-222 的租约栅栏；本卡单测注入假租约，真正的并发拒绝在 D8-222。 |
| 验收标准 | 主责 R8、R15、R20、R22、R26、R36。R8：同一更正重复提交时摘要不变；错 → 对 → 错 的最终分数等于直接输入最终证据。R15：乱序补录与按时间重放相同。R22：逐条增量与一次重放的状态和快照逐位相同。R36：改绑或补录更早同日作答后，同组知识点全部重放。docs/08 没有「改小问知识点」的端点，R36 ② 直接调用 `mastery.service`，家长入口不在本号段。更正接口不接受调用方传入的分数。切换测试参数版本后两套快照都在。 |
| 验证命令 | `pytest backend/tests/integration/mastery/test_replay.py` |
| 建议工具 | Claude |
| 并行组 | mastery-replay |

#### D8-220 FSRS 卡片推导

| 字段 | 内容 |
| --- | --- |
| 模块 | `review` |
| 估算 | 1.5 人日 |
| 依赖 | D8-214、D8-215、D8-217、T023 的〈错题本〉、T022 的〈作业框架与租约〉、T022 的〈依赖锁定与发行物审查〉 |
| 允许修改 | `backend/app/review/derive.py`、`models.py`、`tasks.py`、新增 Alembic 迁移（`review_cards`、`review_logs`）、`backend/tests/regression/review/test_fsrs.py` |
| 依据 | docs/07 §9.2、§9.3、§9.7、§9.8；docs/11 §7 |
| 实现要点 | 一张有效错题一张卡片，知识点不建卡。评级、连续次数和到期日在收到 `AnswerGraded`、`AnswerCorrected` 或 `AnswerValidityChanged` 后，从当前有效作答重推，不沿用旧日志；日志在同一事务里整段替换。绑定看题位上的 `target_mistake_id`，不看题目由哪道错题生成；建卡事件和建卡当天的作答都不是复习。同一天多个小问取最差结果，当天只取第一次。Easy 用连续独立正确不少于 3，不用耗时；看答案不把 `mastered` 打回 `active`，答错才回去。`py-fsrs` 关闭抖动、学习步长为空、间隔上限 120 天。`active`/`mastered` 经 `mistakes.service` 同事务写入，`revoked` 与 `discarded` 不由本函数决定。重复拍入是否额外记 Again 待 T026 第 7 项，本卡不另做这条路径。 |
| 验收标准 | R21、R28～R31、R33～R35、R39 的评级序列、错题状态和连续次数符合 docs/11 §12.1。同一输入推导两次，到期日相同；同一前态下 Easy 的间隔不短于 Good。锁定 `fsrs` 版本后把这些用例的到期日写进测试快照，版本不变时逐位一致。R39：题被复用到错题 B 的题位时，错题 A 的卡片不变。建卡事件无效时卡片停止排期并保留记录。 |
| 验证命令 | `pytest backend/tests/regression/review/test_fsrs.py` |
| 建议工具 | Claude |
| 并行组 | review-card |

#### D8-221 今日复习清单

| 字段 | 内容 |
| --- | --- |
| 模块 | `review` |
| 估算 | 1.0 人日 |
| 依赖 | D8-213、D8-218、D8-220、T022 的〈作业框架与租约〉 |
| 允许修改 | `backend/app/review/api.py`、`daily.py`、`tasks.py`（04:00 清单）、新增 Alembic 迁移（`daily_review_lists`、`daily_review_items`）、`backend/tests/integration/review/test_daily.py` |
| 依据 | docs/07 §9.4～§9.6；docs/08 §9.1～§9.2；docs/11 §9；docs/05 §3 |
| 实现要点 | 清单每天 04:00 前生成一份，不是实时查询。知识点入选不看可信度门槛，薄弱点排行才看。生成后新变薄弱或新到期的项不追加，次日再判断。读取和开始时只对尚未开始的项做失效；已经开始的项只按完成规则结算。失效不计入完成，也不进任务完成率分母。`GET .../today` 会把失效项写库，响应禁止缓存，并按 docs/08 §9.2.1 做同源校验。未来日期不在本卡，V1.1 的学习计划端点返回 `FEATURE_UNAVAILABLE`。完成信号来自复习日志、任务进入判分，或 `practice.TaskCancelled`；不要在清单里重算 BKT。 |
| 验收标准 | docs/08 §9.2.1、§9.2.2 按契约测试。R32：完成后仍是 `weak` 的知识点当天不再出现，次日若仍薄弱则重新入选。R40：清单生成后错题被撤销，再次读取时该项为已失效，完成率和分母都不计它。已开始项在交卷前不会因分数变化被标失效。非同源的今日清单请求被拒绝。 |
| 验证命令 | `pytest backend/tests/integration/review/test_daily.py` |
| 建议工具 | Codex |
| 并行组 | review-today |

#### D8-222 掌握度与复习卡片的租约栅栏

| 字段 | 内容 |
| --- | --- |
| 模块 | `mastery`、`review` |
| 估算 | 1.0 人日 |
| 依赖 | D8-219、D8-220、T022 的〈作业框架与租约〉 |
| 允许修改 | `backend/app/mastery/lease.py`、`backend/app/review/lease.py`、`backend/tests/integration/mastery/test_lease.py`、`backend/tests/integration/review/test_lease.py` |
| 依据 | docs/06 §3.4「掌握度与复习卡片的租约与版本校验」；docs/11 §7.5、§8.3 |
| 实现要点 | 掌握度键是 `mastery:{student_id}:{kp_code}`，卡片键是 `review:{student_id}:{mistake_id}`。先原子认领并递增该键自己的 `fence`，再读输入。两个不同作业 ID 仍抢同一业务键。提交前在同一事务里核对未过期的 `fence`、作业 `attempt` 和输入版本；任一不符就整笔放弃并按最新输入重排。证据、作答和错题的写事务必须更新对应输入版本，不能只比较第一次读到的行。本卡不替换 T022 的通用作业租约，只接上这两类业务键。 |
| 验收标准 | R27：同一知识点上「新证据」和「改判」两种顺序的最终状态与一次重放相同，没有交错写入。R38：卡片推导在锁外读到旧修订号后不能覆盖撤销，写入被拒绝并重排，最终卡片停止排期。模拟租约过期后，旧 `attempt` 的提交影响行数为 0。同步屏障测试能复现「先撤回、后提交」和「先提交、后撤回」。 |
| 验证命令 | `pytest backend/tests/integration/mastery/test_lease.py backend/tests/integration/review/test_lease.py` |
| 建议工具 | Claude |
| 并行组 | lease |

#### D8-223 诊断

| 字段 | 内容 |
| --- | --- |
| 模块 | `report` |
| 估算 | 1.0 人日 |
| 依赖 | D8-218、T023 的〈错题本〉、T022 的〈数据库基座与迁移〉 |
| 允许修改 | `backend/app/report/diagnoses.py`、`api.py`（§10.2.3）、新增 Alembic 迁移（`diagnoses`、`diagnosis_evidence`）、`backend/tests/integration/report/test_diagnoses.py` |
| 依据 | docs/07 §13.2、§13.3；docs/08 §10.2.3；docs/11 §5.4、§9；docs/05 §2.8 |
| 实现要点 | A 阶段诊断由确定性规则写入：薄弱点使用已学、可信度达标的 `not_mastered`/`weak`，每条事实必须带同生证据。带 `maybe_not_learned` 的知识点可以进排行，文案写「可能未学过」，禁止出现「遗忘」。无证据的句子丢掉，不调用模型补写。建议动作只生成 `start_practice` 或 `print` 的参数，链路由服务端拼。docs/11 §10 的前置缺失、遗忘诊断、重复错误模式和学习画像不实现，对应 V1.1 路由返回 `FEATURE_UNAVAILABLE`。 |
| 验收标准 | docs/08 §10.2.3 只返回当前有效诊断，学生隔离。可信度低于 0.5 的知识点不进薄弱事实。样本为 0 时不产生假的 AI 结论，桩模型收到 0 个请求。每条返回的诊断至少有一条同生证据，证据不属于该学生时整条不写入。 |
| 验证命令 | `pytest backend/tests/integration/report/test_diagnoses.py` |
| 建议工具 | Codex |
| 并行组 | report-dx |

#### D8-224 家长待办与仪表盘

| 字段 | 内容 |
| --- | --- |
| 模块 | `report` |
| 估算 | 1.0 人日 |
| 依赖 | D8-209、D8-213、D8-218、D8-221、D8-223、T023 的〈识别确认队列〉、T023 的〈知识点审核与 AI 草拟〉 |
| 允许修改 | `backend/app/report/dashboard.py`、`api.py`（§10.2.1、§10.2.2）、`backend/tests/integration/report/test_dashboard.py` |
| 依据 | docs/08 §10.1、§10.2.1、§10.2.2；docs/05 §2.8 步骤 1～2；docs/11 §9 |
| 实现要点 | 待办和仪表盘是读模型，不新建事实表，也不在请求里调用模型。学习时间按 `answer_record_id` 去重，复习作答只计一次。掌握率的分母是查询范围内已学且已评估的知识点。薄弱点用可信度门槛，今日复习完成率用 D8-221 的口径，两者不要混用。`latest_recommendations` 只读取已落库且仍有效的诊断；文档没有指定单独的推荐作业，本卡不临时生成。待办里的识别候选数和失败任务数分列，不把一道作业和它的子题加在一起。下钻链接只用 docs/08 §10.1 的四种 `target`。 |
| 验收标准 | docs/08 §10.2.1、§10.2.2 按契约测试，监护人可调用，学生调用待办被拒绝。零练习时掌握率和完成率按文档为空或零分母为空，不报错。同一小问关联两个知识点时，学习时间仍按作答计一次。仪表盘请求期间桩模型收到 0 个请求。另一学生的计数不会混入。 |
| 验证命令 | `pytest backend/tests/integration/report/test_dashboard.py` |
| 建议工具 | Codex |
| 并行组 | report-dash |

#### D8-225 周报与数据已更新标记

| 字段 | 内容 |
| --- | --- |
| 模块 | `report` |
| 估算 | 1.5 人日 |
| 依赖 | D8-223、D8-224、T023 的〈AI 适配层与桩服务器〉、T023 的〈家长设置〉、T022 的〈作业框架与租约〉、T025 的〈shared 词表与枚举〉 |
| 允许修改 | `backend/app/report/weekly.py`、`api.py`（§10.3）、`tasks.py`、新增 Alembic 迁移（`reports`）、`backend/tests/integration/report/test_weekly.py` |
| 依据 | docs/07 §13.1；docs/08 §10.3；docs/05 §2.5 步骤 7、§2.8 步骤 3～5、§3；docs/09 §5 |
| 实现要点 | 先固定统计快照和证据代号，再决定是否调用 `write_report`。发给模型的是净化后的统计和本次请求的证据代号，持久 ID 留在服务端映射，请求里没有学生标识。本周 0 次练习只发布统计版，调用数为 0。模型失败时先发布统计和规则建议，沿用仍有效的快照重试补写。学生版正文走 T025 的适龄词表，出现分数、排名或负面评价则丢弃该段或改用模板。已发布正文不覆盖；证据被改判后只写 `data_changed_at`，重生成是新版本。定时时刻读家长设置，默认上海周日 20:00。V1.1 的画像和扩展报告返回 `FEATURE_UNAVAILABLE`。 |
| 验收标准 | docs/08 §10.3.1～§10.3.3 按契约测试。无证据或引用了不存在证据的模型输出被丢弃。学生视图看不到家长版统计里的原始诊断。重复的定时触发不产生同一周期的第二份同一版本。改判后旧报告正文不变，且 `data_changed_at` 非空。测试不使用真实 API Key。 |
| 验证命令 | `pytest backend/tests/integration/report/test_weekly.py` |
| 建议工具 | Claude |
| 并行组 | report-weekly |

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
| 并行组 | chain-e2e |

#### D8-227 组卷与预览

| 字段 | 内容 |
| --- | --- |
| 模块 | `printing` |
| 估算 | 1.0 人日 |
| 依赖 | D8-205、D8-211、T023 的〈错题本〉、T022 的〈storage〉 |
| 允许修改 | `backend/app/printing/api.py`（§11.2.1～§11.2.4）、`eligibility.py`、新增 Alembic 迁移（`print_jobs`、`print_job_items`）、`backend/tests/integration/printing/test_draft.py` |
| 依据 | docs/07 §14.1、§14.2；docs/08 §11.1、§11.2.1～§11.2.4；docs/05 §2.7；docs/06 §2.2 |
| 实现要点 | docs/06 §2.2 不允许 `printing` 依赖 `practice`。在依赖表改动前，本模块不 import `practice`，只接受题目版本或错题 ID；`practice_task_id` 的展开放到跨任务事项。选题时题库和 AI 题必须是当前 `verified` 最终版；原错题必须 `active` 或 `mastered`、家长已确认且确认修订等于内容修订。练习回流按所关联原题的当前资格，不按回流错题自己的确认状态。未确认的错题留在候选里并置灰，带上确认入口。预览时再次核对资格，失效项标原因并阻止把旧卷当成可导出。裁剪模式只用已遮挡的题目区域。编辑题单使 `revision` 增加，旧工件立即失效。 |
| 验收标准 | docs/08 §11.2.1、§11.2.1A、§11.2.2、§11.2.3、§11.2.4 按契约测试。未确认错题不能进入草稿题单。下架发生在预览之前时，该项为失效且渲染接口不会被本卡标成就绪。学生调用返回 403。另一学生的题目版本不能写入本生卷。 |
| 验证命令 | `pytest backend/tests/integration/printing/test_draft.py` |
| 建议工具 | Codex |
| 并行组 | print-draft |

#### D8-228 PDF 渲染与下载

| 字段 | 内容 |
| --- | --- |
| 模块 | `printing` |
| 估算 | 1.5 人日 |
| 依赖 | D8-227、T022 的〈作业框架与租约〉、T022 的〈文件下载与下载凭证〉、T022 的〈开发环境 compose〉、T025 的〈math-render 与数字键盘〉 |
| 允许修改 | `backend/app/printing/render.py`、`tasks.py`、新增 Alembic 迁移（`artifacts`）、`backend/tests/integration/printing/test_render.py` |
| 依据 | docs/07 §14.3、§14.4；docs/08 §11.2.5、§11.2.6；docs/06 §3.4 文件发布与 `worker-render`；决策 0017 |
| 实现要点 | PDF 只用无头 Chromium，并且只跑在 `worker-render`。公式 HTML 复用前端 `math-render`，不在 Python 里再实现一套 KaTeX。渲染走两阶段：尝试目录、栅栏事务写入 `publishing`、再改名，`artifact_ready` 之后才签发下载凭证。`publishing` 租约过期时，有最终文件就只补就绪，只有暂存就继续改名，两处都没有则该尝试作废并用新尝试重渲。下载、发布和签发前都再查题源资格，旧令牌在题目失效后也不能下到旧卷。版式失败时降为 `raster_pdf` 并在预览里提示人工看版式。服务端只存下载令牌的摘要。 |
| 验收标准 | docs/08 §11.2.5、§11.2.6 按契约测试。同一修订的并发渲染只发布一份工件。杀进程在改名之前：作业仍对外是处理中，恢复后要么补就绪要么重渲，不会出现成功但文件缺失。杀进程在改名之后、就绪标记之前：恢复后补上 `artifact_ready` 且不覆盖另一尝试的文件。题源在就绪后被下架，下载返回 `PRINT_SOURCE_INVALID`。测试不启动第二份 Chromium，也不在 API 进程里渲染。 |
| 验证命令 | `pytest backend/tests/integration/printing/test_render.py` |
| 建议工具 | Claude |
| 并行组 | print-pdf |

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
| §8.2.1～§8.2.3、§8.3.1～§8.3.2 | 无 | 课程目录与家长知识点快审属于 T023 的〈教材目录与知识点查询〉〈知识点审核与 AI 草拟〉 |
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
| 越权与身份验证 | 凡新增路由的卡 | 用例由 T022 的〈越权测试生成器〉按路由表生成，本号段不手写豁免 |
| 作业可靠性（并发、过期接管、旧尝试、`publishing` 恢复） | D8-208、D8-215、D8-222、D8-228 | 无 |
| 隐私门槛 | D8-207 的出题去标识、D8-215 的过程照不外发、D8-225 的周报不外发学生标识 | `image_gate` 本身属于 T023 |
| 删除与还原演练 | 无 | 演练步骤属于 T022 的〈整档删除与删除登记〉〈备份与还原〉。本号段学生表必须能被一次整档删除清掉，表名见上表 |
| 供应链 | 无 | SymPy 与 `fsrs` 的锁定和许可证审查属于 T022 的〈依赖锁定与发行物审查〉 |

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

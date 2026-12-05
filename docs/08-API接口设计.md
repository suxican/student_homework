# 08 API 接口设计

> 状态：v0.2（T026 补识别读写与答案展开契约；第五阶段收口：§2、§19 已汇总，§3～§12 来自 T013，§13～§18 来自 T014；第六阶段 T021 按原型缺口补了若干只读字段、1 个列表端点和 API Key 重输密码，决策 0014）
> 分工见 `docs/ai/plans/第五阶段-数据库与API设计.md`。实现阶段改动接口时，先改对应章节，再同步 §2、§19。

## 1. 总则（所有章节共同遵守）

### 1.1 来自 docs/06 §2.4、§3.1、§3.2 的硬约束

- REST + JSON，前缀 `/api/v1`；管理员接口前缀 `/api/v1/admin/*`，一律权限 `admin`，非管理员 403 并写审计。
- OpenAPI 由 FastAPI 生成，前端类型由 `openapi-typescript` 生成，不手写。
- 认证：会话 Cookie（`HttpOnly`、`Secure`、`SameSite=Lax`）；写操作要求自定义请求头并校验 `Origin`（CSRF）。
- 每个路由必须声明权限，取值只有：`public`、`student_self`、`guardian_of_student`、`parent`、`admin`。
- `guardian_of_student` 按**账号与该生的监护绑定**判定，不排斥其他角色：同时具有 `admin` 与 `parent` 角色、且是该生监护人的账号，可使用全部 `guardian_of_student` 端点（含 P-P05 的 AI 题审核与抽检、§12.3.2 的原文追溯）；纯 `admin` 账号没有学生读作用域（§13.1）。
- 学生维度资源路径带 `students/{student_id}`；服务端由 `StudentScope` 校验归属，越权 403 并写审计；学生处于 `purging` 返回 `STUDENT_PURGING`。
- 错误响应 `{code, message, detail?}`，`code` 为稳定字符串（已定：`AUTH_FORBIDDEN`、`REAUTH_REQUIRED`、`IMAGE_GATE_BLOCKED_PII`、`MAINTENANCE`、`STUDENT_PURGING`）。
- 长耗时操作返回作业 ID，前端轮询 `GET /api/v1/jobs/{id}`（间隔 `JOB_POLL_INTERVAL`）；V1 不用 WebSocket/SSE。
- **重输密码**的五类操作（整档导出、整档删除、还原备份、修改第三方图片授权、修改第三方图片厂商清单）：请求体带 `current_password`，每次请求单独校验，不设免密窗口。

### 1.2 本阶段补充约定

- **路径**：资源名小写复数、连字符分词；动作用子资源表达（如 `POST .../mistakes/{id}/confirmation`），避免 `/doSomething`。
- **分页**：列表统一 `?cursor=&limit=`（默认 20，上限 100），响应 `{items, next_cursor}`；管理端表格需要总数时另加 `total`，须注明。
- **幂等**：会产生作业、外发或计费的 `POST` 接受请求头 `Idempotency-Key`（同一用户 24 小时内重复返回首次结果）；其他写操作靠资源状态和 `revision` 防重。
- **乐观并发**：可被多人编辑的资源，更新请求带 `revision`，不一致返回 `409 CONFLICT_REVISION`。
- **时间**：ISO 8601 带时区；日期类参数（如“今日清单”）按 Asia/Shanghai 解释。
- **文件**：上传用 `multipart/form-data`；下载经 `/api/v1/files/{file_id}` 鉴权后由 nginx 内部重定向发送，不暴露存储路径。
- **AI 结果**：响应中凡来自 AI 的字段同时返回 `confidence` 与 `source`，低于阈值的进入待确认，不作为事实返回（AGENTS 原则 3）。

### 1.3 每个端点的写法

每个端点一行或一小节：方法、路径、权限、对应页面编号（docs/04）、请求模型、响应模型、可能的错误码、是否需 `current_password`、是否写审计、是否返回作业 ID、幂等方式。请求/响应模型用 Pydantic 风格写字段与类型，名称与 docs/07 列名一致。

## 2. 端点总表与页面对照

docs/04 的 63 个页面全部对应到端点小节（含“同页复用”和维护页）。表由 §3.1（公共、学生、家长，T013）与 §13.2（管理端，T014）汇总而成；**细则以来源节为准**，本节只做索引，编号变更时同步。P-C04 维护页不属管理端，其数据来自公开的 `GET /api/v1/ready`（§3.3.1）。

管理端共 117 个端点（AU 16、AC 31、AQ 15、AI 29、AO 19、AS 7），前缀 `/api/v1/admin/`，编号与路径的完整清单见 §13～§18 各节表格。

| 页面 | 用途 | 接口小节 | 来源 |
| --- | --- | --- | --- |
| P-C01 | 登录 | §3.3.2、§3.3.6 | §3.1 |
| P-C02 | 初始化和首次建档 | §3.3.5～§3.3.6、§5.2.1、§12.2 | §3.1 |
| P-C03 | 异常提示 | 纯前端。按当前请求的 HTTP 状态和 `code` 显示，离线由客户端检测 | §3.1 |
| P-C04 | 系统维护 | §3.3.1 | §3.1 |
| P-S01 | 学生首页 | §4.1、§5.2.2、§5.2.7、§6.3.1～§6.3.2、§6.4.1～§6.4.3、§7.2.1、§7.2.4、§9.2.1 | §3.1 |
| P-S02 | 错题列表 | §6.5.1 | §3.1 |
| P-S03 | 错题详情 | §4.2、§6.5.2～§6.5.8、§7.2.2、§12.3 | §3.1 |
| P-S04 | 拍照、手录和写作资料 | §6.2、§6.3.3、§6.5.4 | §3.1 |
| P-S05 | 学习入口 | 纯前端导航，进入子页后加载 | §3.1 |
| P-S06 | 知识点目录与搜索 | §8.2.1～§8.2.2 | §3.1 |
| P-S07 | 知识点详情 | §8.2.3、§6.5.1、§7.2.2 | §3.1 |
| P-S08 | 自选练习 | §8.2.1～§8.2.2、§7.2.2 | §3.1 |
| P-S09 | 我的与个人进步 | §3.3.3～§3.3.4、§3.3.6、§5.2.2、§5.2.7 | §3.1 |
| P-S10 | 学生版周报 | §10.3.1～§10.3.2 | §3.1 |
| P-S11 | 作答 | §4.1、§4.2、§7.2.3～§7.3.5 | §3.1 |
| P-S12 | 练习结果 | §4.2、§7.4.1～§7.4.3 | §3.1 |
| P-S13 | 练习历史 | §7.2.1、§7.4.1 | §3.1 |
| P-S14 | 今日复习 | §9.2.1～§9.2.2、§7.2.4、§7.3 | §3.1 |
| P-S15 | 每日学习任务（V1.1） | §9.3.1～§9.3.2 | §3.1 |
| P-P01 | 家长首页 | §5.2.2、§10.2.1～§10.2.2 | §3.1 |
| P-P02 | 待办 | §10.2.1 | §3.1 |
| P-P03 | 识别确认队列 | §6.3；重涂后读修订 §6.2.4 | §3.1 |
| P-P04 | 单题确认 | §4.2、§6.4、§12.3 | §3.1 |
| P-P05 | AI 题审核与抽检 | §7.5、§12.3 | §3.1 |
| P-P06 | 知识点审核 | §8.3 | §3.1 |
| P-P07 | 学情仪表盘 | §10.2.2、§6.5.1、§7.2.1、§8.4.1、§9.2.1 | §3.1 |
| P-P08 | 掌握度列表 | §8.4.1 | §3.1 |
| P-P09 | 掌握度详情 | §8.4.2～§8.4.5 | §3.1 |
| P-P10 | 诊断 | §10.2.3、§6.5.2、§7.4.1、§12.3 | §3.1 |
| P-P11 | 布置练习 | §7.2.2～§7.2.3、§8.2.1～§8.2.2 | §3.1 |
| P-P12 | 组卷 | §11.2.1～§11.2.4、§11.2.1A | §3.1 |
| P-P13 | 预览与下载 | §11.2.3～§11.2.6、§4.1～§4.2 | §3.1 |
| P-P14 | 周报列表 | §10.3.1、§10.3.3 | §3.1 |
| P-P15 | 周报详情 | §10.3.2、§12.3、§7.2.2、§11.2.1～§11.2.2 | §3.1 |
| P-P16 | 我的、系统管理入口 | §3.3.3～§3.3.4、§3.3.6 | §3.1 |
| P-P17 | 孩子档案与学期 | §5.2.1～§5.2.6 | §3.1 |
| P-P18 | 隐私与按厂商授权 | §12.2 | §3.1 |
| P-P19 | 家长设置 | §12.1 | §3.1 |
| P-P20 | 练习历史、过程照、改判 | §7.2.1、§7.4、§4.1～§4.2、§12.3 | §3.1 |
| P-P21 | 知识点图谱（V1.1） | §8.5.1 | §3.1 |
| P-P22 | 掌握度热力图（V1.1） | §8.5.2、§8.4.2 | §3.1 |
| P-P23 | 学习画像（V1.1） | §10.4.1 | §3.1 |
| P-P24 | 多周期与学科报告（V1.1） | §10.3、§10.4.2 | §3.1 |
| P-P25 | 个性化学习计划（V1.1） | §9.3.1、§7.2.2 | §3.1 |
| P-P26 | 学习目标（V1.1） | §5.3、§10.2.2 | §3.1 |
| P-A01 | 概览 | AS-01（§18.2）；告警取 AO-19（§17.7），待抽检取 AQ-13（§15.7） | §13.2 |
| P-A02 | 教材版本与册 | AC-01～AC-06（§14.2） | §13.2 |
| P-A03 | 目录与批量导入 | AC-07～AC-16（§14.3、§14.4） | §13.2 |
| P-A04 | 知识点列表与版本 | AC-16（导入，与 P-A03 共用）、AC-17～AC-25（§14.4、§14.5） | §13.2 |
| P-A05 | AI 草拟知识点 | AC-26～AC-28（§14.6） | §13.2 |
| P-A06 | 知识点审核 | AC-29～AC-31（§14.7） | §13.2 |
| P-A07 | 题目列表 | AQ-01、AQ-02、AQ-04、AQ-15（§15.2、§15.3、§15.5）。AI 来源的学生题目不在管理端逐条列出，见下注 | §13.2 |
| P-A08 | 题目编辑与导入 | AQ-03～AQ-09、AQ-15（§15.3～§15.5） | §13.2 |
| P-A09 | 厂商、模型与图片厂商清单 | AI-01～AI-16（§16.2～§16.4） | §13.2 |
| P-A10 | 场景路由与阈值 | AI-17～AI-21（§16.5） | §13.2 |
| P-A11 | Prompt 版本管理 | AI-22～AI-24（§16.5）、AQ-10～AQ-14（§15.6、§15.7） | §13.2 |
| P-A12 | 调用统计、日志与队列 | AI-25～AI-29（§16.6～§16.8）、AS-02（§18.3） | §13.2 |
| P-A13 | 账号与角色管理 | AU-01～AU-10、AU-13（§13.3、§13.4） | §13.2 |
| P-A14 | 备份与还原 | AO-01～AO-08（§17.2、§17.3）、AO-19（§17.7） | §13.2 |
| P-A15 | 操作审计日志 | AS-03～AS-07（§18.4、§18.5） | §13.2 |
| P-A16 | 同意书版本管理 | AU-11、AU-12（§13.4）、AU-14～AU-16（§13.5） | §13.2 |
| P-A17 | 数据导出与整档删除 | AU-09、AU-10（选择学生，§13.4）、AO-09～AO-13（§17.4）、AO-14～AO-18（§17.5） | §13.2 |
| P-A18 | 预算告警、缓存与批量作业（V1.1） | **本版不设端点**：F-AIC-06、F-AIC-08 的厂商批量接口属 1.1；A 阶段只有异步队列，其监控在 P-A12。V1.1 时在 `/api/v1/admin/ai/` 下新增，并复用 §13.1 的约定 | §13.2 |

## 3. 认证、初始化与当前用户（`auth`、`setup`、`me`）— T013

### 3.1 公共、学生、家长页面对照

优先级按 docs/04。家长端复用的学生页面使用同一端点的监护人视图。标记 V1.1 的接口在该版本开放。

| 页面 | 用途 | 接口小节 |
| --- | --- | --- |
| P-C01 | 登录 | §3.3.2、§3.3.6 |
| P-C02 | 初始化和首次建档 | §3.3.5～§3.3.6、§5.2.1、§12.2 |
| P-C03 | 异常提示 | 纯前端。按当前请求的 HTTP 状态和 `code` 显示，离线由客户端检测 |
| P-C04 | 系统维护 | §3.3.1 |
| P-S01 | 学生首页 | §4.1、§5.2.2、§5.2.7、§6.3.1～§6.3.2、§6.4.1～§6.4.3、§7.2.1、§7.2.4、§9.2.1 |
| P-S02 | 错题列表 | §6.5.1 |
| P-S03 | 错题详情 | §4.2、§6.5.2～§6.5.8、§7.2.2、§12.3 |
| P-S04 | 拍照、手录和写作资料 | §6.2、§6.3.3、§6.5.4 |
| P-S05 | 学习入口 | 纯前端导航，进入子页后加载 |
| P-S06 | 知识点目录与搜索 | §8.2.1～§8.2.2 |
| P-S07 | 知识点详情 | §8.2.3、§6.5.1、§7.2.2 |
| P-S08 | 自选练习 | §8.2.1～§8.2.2、§7.2.2 |
| P-S09 | 我的与个人进步 | §3.3.3～§3.3.4、§3.3.6、§5.2.2、§5.2.7 |
| P-S10 | 学生版周报 | §10.3.1～§10.3.2 |
| P-S11 | 作答 | §4.1、§4.2、§7.2.3～§7.3.5 |
| P-S12 | 练习结果 | §4.2、§7.4.1～§7.4.3 |
| P-S13 | 练习历史 | §7.2.1、§7.4.1 |
| P-S14 | 今日复习 | §9.2.1～§9.2.2、§7.2.4、§7.3 |
| P-S15 | 每日学习任务（V1.1） | §9.3.1～§9.3.2 |
| P-P01 | 家长首页 | §5.2.2、§10.2.1～§10.2.2 |
| P-P02 | 待办 | §10.2.1 |
| P-P03 | 识别确认队列 | §6.3 |
| P-P04 | 单题确认 | §4.2、§6.4、§12.3 |
| P-P05 | AI 题审核与抽检 | §7.5、§12.3 |
| P-P06 | 知识点审核 | §8.3 |
| P-P07 | 学情仪表盘 | §10.2.2、§6.5.1、§7.2.1、§8.4.1、§9.2.1 |
| P-P08 | 掌握度列表 | §8.4.1 |
| P-P09 | 掌握度详情 | §8.4.2～§8.4.5 |
| P-P10 | 诊断 | §10.2.3、§6.5.2、§7.4.1、§12.3 |
| P-P11 | 布置练习 | §7.2.2～§7.2.3、§8.2.1～§8.2.2 |
| P-P12 | 组卷 | §11.2.1～§11.2.4、§11.2.1A |
| P-P13 | 预览与下载 | §11.2.3～§11.2.6、§4.1～§4.2 |
| P-P14 | 周报列表 | §10.3.1、§10.3.3 |
| P-P15 | 周报详情 | §10.3.2、§12.3、§7.2.2、§11.2.1～§11.2.2 |
| P-P16 | 我的、系统管理入口 | §3.3.3～§3.3.4、§3.3.6 |
| P-P17 | 孩子档案与学期 | §5.2.1～§5.2.6 |
| P-P18 | 隐私与按厂商授权 | §12.2 |
| P-P19 | 家长设置 | §12.1 |
| P-P20 | 练习历史、过程照、改判 | §7.2.1、§7.4、§4.1～§4.2、§12.3 |
| P-P21 | 知识点图谱（V1.1） | §8.5.1 |
| P-P22 | 掌握度热力图（V1.1） | §8.5.2、§8.4.2 |
| P-P23 | 学习画像（V1.1） | §10.4.1 |
| P-P24 | 多周期与学科报告（V1.1） | §10.3、§10.4.2 |
| P-P25 | 个性化学习计划（V1.1） | §9.3.1、§7.2.2 |
| P-P26 | 学习目标（V1.1） | §5.3、§10.2.2 |

### 3.2 端点通用约定

- 下述路径均相对于 `/api/v1`。请求中的路径参数必填，`*_id` 和 `/jobs/{id}` 使用 `UUID`，`kp_code` 用稳定教材编码。模型写作 `{字段: 类型}`，注明可选的字段可省略，`T | None` 表示值可为 `null`。未知输入字段返回 `VALIDATION_FAILED`。日期筛选区间按 Asia/Shanghai 解释，包含起点且截止值不含在内。所有分页输入沿用 §1.2，`Page[T] = {items: list[T], next_cursor: str | None}`。游标绑定学生、视图、筛选与稳定排序末键，筛选变动须重新从第一页读取。
- 权限并列表示组合已有 `require` 检查，按实际会话身份进入其中一支，再用该分支的视图和业务限制处理。无学生路径的本人操作从会话取得对应身份。所有既有学生记录使用路径中的学生构建 `StudentScope`，嵌套 ID 同时校验父资源和学生。无会话返回 `AUTH_REQUIRED`。作用域或记录绑定失败返回 `AUTH_FORBIDDEN` 并独立提交审计，查找失败和越权使用相同响应以防枚举。监护关系和账号角色按每次请求的实时状态判断。对已授权但正在清除的学生返回 `STUDENT_PURGING`。未完成开放校验时业务端点统一返回 `MAINTENANCE`。儿童隐私同意撤回后，新内容处理按 §12.2.3 拒绝并返回 `CONSENT_REVOKED`。
- 写请求带 `X-CSRF-Protection: 1` 并校验同源 `Origin`，失败为 `CSRF_FAILED`。该约定也用于登录和初始化。表中“审计”指端点自己的业务审计，越权和重输密码失败按总则独立记审计。审计记录只含操作、经用途限定的对象引用和结果。密码、令牌、题文、答卷与模型原文留在各自的受限存储或请求内。
- 标为 `Idempotency-Key` 的写请求须带该请求头，漏传返回 `IDEMPOTENCY_KEY_REQUIRED`，注明可选的端点除外。服务端按当前用户及该键在 24 小时窗口内记首次提交的响应状态和最少结果标识，绑定方法、实际路径、作用域与规范化请求的摘要。相同键和请求返回第一次提交的结果，换参数返回 `IDEMPOTENCY_KEY_REUSED`。并发请求在同一唯一键下只提交一份业务变更。认证、作用域、当前清除状态与要求的重输密码先校验，再检查重放。涉及披露的响应仍核对当前访问资格。下游队列与事件仍各自按业务键和栅栏防重。文件签发使用 §11.2.6 的时限规则。
- 单请求重输密码字段为 `current_password: SecretStr | None`，业务上必填。缺失、空值或错误返回 `403 REAUTH_REQUIRED` 并记独立审计和计数。命中重验锁定后返回 `429 REAUTH_RATE_LIMITED` 与等待时长。先鉴权，再校验当前密码，再校验其余请求字段与业务前置条件，最后写业务数据或签发作业（与 §13.1 同口径）。
- `Subject = Literal["MATH", "CHN", "ENG"]`。A 阶段开放 `MATH`，B 阶段随学科上线开放 `CHN` 和 `ENG`。`TermHalf = Literal["A", "B"]`。`Source = Literal["ai", "rule", "human"]`。AI 字段带 `source` 与区间 `[0, 1]` 的 `confidence`，同一内容块同源时可共用此对字段。未确认的预测只出现在明确标为候选、待审、推测或待确认的视图。
- `JobRef = {job_id: UUID, job_kind: JobKind}`。轮询使用 §4.1 的作业引用。`FileRef = {file_id: UUID, kind: FileKind, variant: str | None, region_id: UUID | None}`。链接按 §4.2 生成。文件、原文、会话、学生和家长的私有响应使用 `Cache-Control: private, no-store`。
- 下文错误栏列出端点特有的业务错误。鉴权、维护、请求校验、并发和幂等的共用错误按本节及 §12.5 处理。请求中的服务端派生字段、状态、操作者、存储键和可信度都由服务端填写。

### 3.3 认证与初始化

`AccountView = {id: UUID, username: str, account_kind: Literal["adult", "student"], roles: list[Literal["admin", "parent", "student"]], password_changed_at: datetime | None}`。角色来自 `user_roles`。`StudentLink = {student_id: UUID, nickname: str, grade: int, term_half: TermHalf, is_primary: bool | None}`，从本人档案或现行监护关系生成。

#### 3.3.1 `GET /ready`

- 权限 `public` · 页面 `P-C04`
- 请求 无。响应 `200 {state: Literal["ready"]}` 表示可用。`503 {code, message, detail: {maintenance_kind: str | None, phase: str | None, step_code: str | None, error_code: str | None, since: datetime | None}}` 表示暂不可用。只使用预定义分类和时间。开放校验与受控维护标记按 docs/06 §3.7～§3.8 读取，API 容器停服时由前置网关返回同形状的 `503`。
- 错误 `MAINTENANCE`。面向未认证请求只显示维护状态和允许公开的进度分类，具体告警由管理侧呈现。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 3.3.2 `POST /auth/login`

- 权限 `public` · 页面 `P-C01`
- 请求 `{username: str, password: SecretStr | None, login_code: SecretStr | None}`，两种凭据恰填一种。仅学生登录可使用未过期的登录码。
- 响应 `200 AccountView` 与会话 Cookie。写入 `sessions` 或 `student_sessions`，服务端按空闲与绝对期限校验，成功后重置对应登录计数。登录凭据和会话令牌只按 docs/07 §3.2、§10.1～§10.3 存哈希。
- 错误 `AUTH_INVALID_CREDENTIALS`、`RATE_LIMITED`。未找到、凭据错误、账号停用及过期登录码使用同一错误。以规范化用户名和可信客户端 IP 做限速，连续失败 5 次后按 `LOGIN_LOCK_STEPS` 递增等待，限速响应带 `Retry-After`。
- 重输密码 否（登录凭据） · 审计 是（成功、失败和限速） · 作业 否 · 幂等 每次成功签发新会话。

#### 3.3.3 `POST /auth/logout`

- 权限 `public` · 页面 `P-S09`、`P-P16`
- 请求 无。响应 `204`，只撤销当前 Cookie 匹配的会话并清除 Cookie。会话缺失或已失效时仍清除 Cookie。
- 错误 共用错误。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 重复注销得到相同终态。

#### 3.3.4 `PATCH /auth/password`

- 权限 `student_self`、`parent`、`admin` · 页面 `P-S09`、`P-P16`
- 请求 `{current_password: SecretStr | None, login_code: SecretStr | None, new_password: SecretStr}`。已有密码用当前密码校验。仅凭登录码使用的学生账号首次设密码时，用当前有效的登录码校验，亦受重验限速。
- 响应 `204`。按账号行锁写新哈希与 `password_changed_at`，注销该账号全部会话并清除 Cookie，客户端返回登录。
- 错误 `REAUTH_REQUIRED`、`VALIDATION_FAILED`。
- 重输密码 是（已有密码的账号） · 审计 是 · 作业 否 · 幂等 凭据变更和会话注销同事务，已注销会话无法再次写入。

#### 3.3.5 `POST /setup/initialization`

- 权限 `public` · 页面 `P-C02`
- 请求 `{init_token: SecretStr | None, username: str, password: SecretStr}`。令牌放请求体，由部署者通过受控终端取得。
- 响应 `201 AccountView` 与首个账号的会话 Cookie。在同一事务锁定安装单例、校验 24 小时令牌、创建 `admin` + `parent` 双角色账号、初始化并消耗令牌。后续建档进入 §5.2.1，选配模型由管理员入口完成，向导的后半段使用已鉴权端点。
- 错误 `SETUP_TOKEN_INVALID`（缺失、错误或过期）、`SETUP_CLOSED`（初始化已完成）。错误响应使用通用提示。
- 重输密码 否（设置首个密码） · 审计 是 · 作业 否 · 幂等 单例行锁与一次性令牌只允许创建一个首账号。成功回包若丢失，可用已设置的凭据登录。

#### 3.3.6 `GET /me`

- 权限 `student_self`、`parent`、`admin` · 页面 `P-C01`、`P-C02`、`P-S09`、`P-P16`、`P-P17`
- 请求 查询 `include_student_setup: bool = False`。响应 `200 {account: AccountView, students: list[StudentLink], student_setup: StudentSetupOptions | None}`。`StudentSetupOptions` 见 §5.1，仅家长请求时返回。
- 错误 共用错误。学生列表限本人或当前监护学生。仅管理员角色用于显示管理入口，其普通学生列表为空。双角色账号使用监护关系生成列表。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

## 4. 作业与文件（`jobs`、`files`）— T013

### 4.1 `GET /jobs/{id}`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S01`、`P-S04`、`P-S08`、`P-S11`、`P-S12`、`P-S14`、`P-P03`、`P-P05`、`P-P11`、`P-P13`、`P-P14`、`P-P20`。
- 请求 查询 `kind: JobKind` 必填。响应 `200 JobStatus`，按 `JOB_POLL_INTERVAL` 轮询。暂停待用户处理、完成、失败或取消均停止当前轮询，手工重新触发后恢复。
- 错误 `AUTH_FORBIDDEN`、`STUDENT_PURGING`、`JOB_RESULT_EXPIRED`。HTTP 200 仅代表成功读取作业。作业自己的失败或拦截通过 `error_code` 表示。
- 重输密码 否 · 审计 否 · 作业 否（查询已有作业） · 幂等 只读。

`JobKind = Literal["recognition", "practice_preparation", "practice_grading", "question_validation", "evidence_replay", "report", "print"]`。

`JobStatus = {id: UUID, kind: JobKind, state: str, is_polling_complete: bool, started_at: datetime | None, finished_at: datetime | None, next_run_at: datetime | None, error_code: str | None, error_message: str | None, result: JobResult | None}`。`kind` 区分下面的响应分支。子分支只有列出的业务字段，租约、栅栏、存储路径、调用原文和其他学生的 ID 均在服务端。

| kind | 注册的所有者与 ID | 调用角色及安全边界 | result 分支及状态口径 |
| --- | --- | --- | --- |
| `recognition` | `recognition_tasks.id` | 本人上传的学生、监护家长 | `RecognitionJobView`（§6.1）。按读取时的授权即时投影 `revoked`，`awaiting_auth`、`blocked_pii` 亦停止轮询，成功完成后才返回待确认入口 |
| `practice_preparation` | `practice_tasks.id` 的组题投影 | 本人、监护家长 | `PracticeSummary`（§7.1）。`preparing`、`partially_ready` 继续轮询，`ready`、`cancelled` 及后续状态结算本阶段。实际后台出题使用 `generation_requests` 的作业和栅栏 |
| `practice_grading` | `practice_tasks.id` 的交卷判分投影 | 本人、监护家长 | `PracticeSummary`。`grading` 继续轮询，`awaiting_manual`、`graded`、`abandoned` 结算。本投影在交卷已被接受或超时已结算后可用 |
| `question_validation` | `validation_runs.id`（本轮 `schema_binding` 行） | 监护家长 | `{question_id: UUID, question_version_id: UUID, run_no: int, question_state: str, review_reason: str \| None}`。轮询绑定同版本同轮，运行可能结算为 `needs_review`，换版导致旧轮失效则返回 `cancelled` |
| `evidence_replay` | 更正事务登记的回执 ID | 监护家长 | `{affected_kp_codes: list[str], affected_mistake_ids: list[UUID], affected_report_ids: list[UUID]}`。关联本次事务的全部必要交付，状态为 `pending / succeeded / failed`。重放、卡片和报告标记提交后结算。必要交付进入死信返回 `REPLAY_FAILED` |
| `report` | `reports.id` | 监护家长。学生通过已发布报告读接口查看 | `{report_id: UUID, publication_state: str, data_changed_at: datetime \| None}`。允许先发布统计版，详情按发布状态开放 |
| `print` | `print_jobs.id` | 监护家长 | `{print_job_id: UUID, revision: int, artifact_ready: bool, render_kind: str \| None}`。`publishing` 视为处理中，只有当前修订及工件均具备下载资格才报告就绪 |

组合根按注册的 `kind` 路由到一个所有者服务。普通请求先由当前会话得到允许的学生集合，再按 `id` 和该集合同时查询。客户端传来的类型用于选择查询契约，身份、归属和结果资格全部从服务端重新核验。管理作业进度由 §14、§17 的管理员端点经各自的控制视图查询，尤其删除完成后从控制记录取终态，维护期间按 §3.3.1 与宿主机进度通道查询。任务执行参数遵循 docs/07 §10.13 的持久化作业 ID 约定。

### 4.2 `GET /files/{file_id}`

- 权限 `student_self`、`guardian_of_student`、`admin` · 页面 `P-S03`、`P-S04`、`P-S11`、`P-S12`、`P-P04`、`P-P05`、`P-P13`、`P-P20`（管理员导出见 §17）。
- 请求 查询 `{kind: FileKind, variant: str | None, region_id: UUID | None}`，限时下载带请求头 `X-Download-Token`，由客户端从 §11.2.6 或 §17.4 的签发链接片段提取。响应 `200` 或支持 Range 的 `206` 二进制，含正确的 MIME、`Content-Disposition` 和 `private, no-store`。鉴权后服务端使用内部 `X-Accel-Redirect`，存储键仅供 nginx 内部转发。
- 错误 `AUTH_FORBIDDEN`、`STUDENT_PURGING`、`FILE_NOT_READY`、`FILE_EXPIRED`、`PRINT_SOURCE_INVALID`。过期或资格变化仅在确认调用者有权查看该凭证对应状态后返回。
- 重输密码 否 · 审计 限时 PDF/导出包下载记审计，普通图片读取按通用拒绝审计 · 作业 否 · 幂等 只读，同一有效凭证可继续下载。

`FileKind = Literal["upload_image", "recognition_item", "mistake", "practice_slot", "question_version", "answer_photo", "print_download", "export_download"]`。

| FileKind | file_id 对应 | 作用域与读取条件 |
| --- | --- | --- |
| `upload_image` | `upload_images.id` | 本人上传或已授权业务记录引用的图件、监护家长。按 `purpose` 与记录所属阶段选 `preview` 或 `crop`，只提供面向浏览器的重新编码预览、遮挡图或裁剪图 |
| `recognition_item` | `recognition_items.id` | 本人可访问的上传项或监护家长，且关联任务派生工件已就绪。允许 `crop`、`figure`，后者的 `region_id` 必须属于该题 |
| `mistake` | `mistakes.id` | 按错题视图和当前题面修订校验，允许 `crop`、`figure`。图件采用 §6.5.2 和 §6.5.7 的答案披露规则，含答案的学生图件须核对本人的展开记录与当前题面版本 |
| `practice_slot` | `practice_slots.id` | 当前答题或结果视图中的图件，核对 `region_id` 和固定题目版本。答题时仅可读题干配图 |
| `question_version` | `question_versions.id` | 监护家长。只从审核记录或可选题视图读取该版本绑定的 `figure` |
| `answer_photo` | `answer_photos.id` | 学生仅本人作答照片。监护家长经所属练习读取。图件一律按本地照片处理 |
| `print_download` | `download_tokens.id` | 监护家长。校验 `user_id`、令牌摘要、有效期、撤销状态、档案和对应 `artifact_id`。再次核对当前组卷修订、发布尝试、题单指纹和所有题源资格（§11） |
| `export_download` | `download_tokens.id` | 仅管理员经 `ops` 验证下载凭证、授权绑定和对应 `export_request_id`，同时核验导出工件已发布、未过期且学生未进入清除 |

拥有模块按当前调用者的作用域读文件及关联记录，`file_id`、`variant`、`region_id` 只能选择服务端已登记的图件。普通图片使用会话授权。打印与整档导出额外使用有效期最多 24 小时且按用户绑定的随机令牌，签发链接形如 `/api/v1/files/{file_id}?kind=export_download#token=…`，打印使用 `kind=print_download`。客户端去掉片段后发同源请求，在 `X-Download-Token` 传送令牌。签发响应和浏览器请求头须脱敏，HTTP URL 不携带明文，前端直接处理短链并避免写入浏览器历史。清除开始即阻断访问，PDF 旧缓存或未过期令牌均须通过当前资格检查。

## 5. 学生档案与学期（`students`）— T013

### 5.1 档案模型（docs/07 §3）

- `StudentProfile = {id: UUID, nickname: str, grade: int, term_half: TermHalf, default_textbook_edition_id: UUID | None, revision: int}`。`nickname` 去首尾空白后 1～32 字符，`grade` 为 1～9。
- `TermChoice = {subject: Subject, textbook_edition_id: UUID, term_id: UUID, current_unit_id: UUID | None, is_include_optional: bool = False}`。`StudentTerm` 在 `TermChoice` 上增加 `{id: UUID, grade: int, term_half: TermHalf, is_current: bool, started_at: datetime, ended_at: datetime | None, revision: int}`。服务端校验教材、册次、单元与学科的层级关系。
- `StudentSetupOptions = {consent_version: ConsentVersion, textbook_editions: list[TextbookEdition], terms: list[Term], units: list[UnitSummary]}`。类型见 §8.1 和 §12.2，由 `GET /me?include_student_setup=true` 取得当前启用的教材选项和生效同意书。
- 档案允许填写昵称、年级学期和教材学习进度。账号绑定由管理员处理。历次错题归属使用入库所写 `hist_*` 列。

### 5.2 档案、教材进度与个人进步

#### 5.2.1 `POST /students`

- 权限 `parent` · 页面 `P-C02`、`P-P17`
- 请求 `{nickname: str, grade: int, term_half: TermHalf, default_textbook_edition_id: UUID | None, student_terms: list[TermChoice], consent_version_id: UUID, action: Literal["granted"], current_password: SecretStr | None}`。每个正在学习的学科仅选一册，默认主教材须来自所选版本。
- 响应 `201 {profile: StudentProfile, student_terms: list[StudentTerm], consent: ConsentRecord}`。此为新建集合入口，调用时尚无学生 ID。服务端分配 ID，以该 ID 同事务创建最小档案、首个监护关系、学期、默认设置和有效同意记录。已有学生的全部操作从带 ID 的作用域入口办理。
- 错误 `CONSENT_REQUIRED`、`CONSENT_VERSION_STALE`、`REAUTH_REQUIRED`、`CURRICULUM_SCOPE_INVALID`。
- 重输密码 是（同时首次签署儿童隐私同意书） · 审计 是 · 作业 否 · 幂等 `Idempotency-Key`，重试使用首次建档结果且须保有该生监护权限。

#### 5.2.2 `GET /students/{student_id}/profile`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S01`、`P-S09`、`P-P01`、`P-P17`
- 请求 路径参数。响应 `200 {profile: StudentProfile, student_terms: list[StudentTerm]}`，随档案返回当期各科教材与当前教学进度。
- 错误 共用错误。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 5.2.3 `PATCH /students/{student_id}/profile`

- 权限 `guardian_of_student` · 页面 `P-P17`
- 请求 `{revision: int, nickname: str, default_textbook_edition_id: UUID | None}`。变更字段可省略。默认教材来自当期绑定版本，设 `null` 取消默认教材。年级学期迁移走 §5.2.6。
- 响应 `200 StudentProfile`。错误 `CURRICULUM_SCOPE_INVALID`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 是 · 作业 否 · 幂等 档案 `revision` 和相同值比较。

#### 5.2.4 `GET /students/{student_id}/terms`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S06`、`P-P17`
- 请求 查询 `{subject: Subject | None, is_current: bool | None}` 和分页。响应 `200 Page[StudentTerm]`。
- 错误 共用错误。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 5.2.5 `PATCH /students/{student_id}/terms/{student_term_id}`

- 权限 `guardian_of_student` · 页面 `P-P17`
- 请求 `{revision: int, textbook_edition_id: UUID | None, term_id: UUID | None, current_unit_id: UUID | None, is_include_optional: bool | None}`。变更字段可省略。换教材时成对提交版本与册次，并提供本册进度或置空。只编辑当期绑定。
- 响应 `200 StudentTerm`。教材变更使原默认引用失效时，在同一事务重新校验并清空该默认引用，推进档案修订。按新进度派生显示状态 `unlearned`。
- 错误 `CURRICULUM_SCOPE_INVALID`、`STATE_CONFLICT`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 是 · 作业 否 · 幂等 当期绑定的 `revision` 和相同值比较。

#### 5.2.6 `POST /students/{student_id}/term-transitions`（V1.1）

- 权限 `guardian_of_student` · 页面 `P-P17`
- 请求 `{revision: int, grade: int, term_half: TermHalf, student_terms: list[TermChoice], current_terms: list[{id: UUID, revision: int}]}`。带档案及全部当前册次修订。
- 响应 `200 {profile: StudentProfile, student_terms: list[StudentTerm]}`。同事务结束旧册并启用目标册，保留旧学习记录，用档案和每学科当前册次唯一约束锁定并发切换。
- 错误 `FEATURE_UNAVAILABLE`、`CURRICULUM_SCOPE_INVALID`、`STATE_CONFLICT`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 是 · 作业 否 · 幂等 `Idempotency-Key` 和修订校验。

#### 5.2.7 `GET /students/{student_id}/progress`

- 权限 `student_self` · 页面 `P-S09`
- 请求 路径参数。响应 `200 {learning_streak_days: int, progress_bands: list[{band: StudentProgressBand, count: int}], as_of: datetime}`，按已结算的有效学习活动和 §8.1 三档展示口径聚合。学习天数按 Asia/Shanghai 自然日计算。
- 错误 共用错误。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

### 5.3 学习目标（V1.1）

`GoalInput = {kind: Literal["unit_mastery", "kp_mastery", "weekly_days", "weekly_minutes"], unit_id: UUID | None, kp_code: str | None, target_status: Literal["basic"] | None, target_value: int | None, due_date: date | None}`。单元或知识点目标填写对应目标、`basic` 和截止日期。周目标填写天数（1～7）或分钟数。`GoalView` 在输入上增加 `{id: UUID, state: Literal["active", "revoked"], revision: int, progress: {current: int, total: int, is_achieved: bool}}`。所选目标须在本生的学科和教材范围内，完成量由 §8 和 §10 的同一统计口径派生。

#### 5.3.1 `GET /students/{student_id}/learning-goals`（V1.1）

- 权限 `guardian_of_student` · 页面 `P-P07`、`P-P26`
- 请求 查询 `state: str | None` 和分页。响应 `200 Page[GoalView]`。错误 `FEATURE_UNAVAILABLE`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 5.3.2 `POST /students/{student_id}/learning-goals`（V1.1）

- 权限 `guardian_of_student` · 页面 `P-P26`
- 请求 `GoalInput`。响应 `201 GoalView`。错误 `FEATURE_UNAVAILABLE`、`CURRICULUM_SCOPE_INVALID`。
- 重输密码 否 · 审计 是 · 作业 否 · 幂等 `Idempotency-Key`。

#### 5.3.3 `PATCH /students/{student_id}/learning-goals/{goal_id}`（V1.1）

- 权限 `guardian_of_student` · 页面 `P-P26`
- 请求 `{revision: int, goal: GoalInput}`。响应 `200 GoalView`。错误 `FEATURE_UNAVAILABLE`、`CURRICULUM_SCOPE_INVALID`、`STATE_CONFLICT`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 是 · 作业 否 · 幂等 `revision` 和相同值比较。

#### 5.3.4 `POST /students/{student_id}/learning-goals/{goal_id}/revocation`（V1.1）

- 权限 `guardian_of_student` · 页面 `P-P26`
- 请求 `{revision: int}`。响应 `200 GoalView`，保留已撤销目标。错误 `FEATURE_UNAVAILABLE`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 是 · 作业 否 · 幂等 已撤销目标重复请求返回当前撤销结果。

## 6. 拍照识别与错题（`recognition`、`mistakes`）— T013

### 6.1 图片、作业和候选模型（docs/07 §5）

- `Box = {x1: float, y1: float, x2: float, y2: float}`，使用归一化坐标并验证边界和面积。`PreprocessParams = {rotation_deg: int, is_auto_deskew: bool, perspective_quad: list[tuple[float, float]] | None, crop_box_norm: Box | None, mask_rects_norm: list[Box]}`，四角按既定顺序指定有效四边形。服务端重编码剥离元数据后再应用处理参数，每次外发重新验证实际裁剪与遮挡。
- `UploadPurpose = Literal["mistake_scan", "manual_figure", "writing_material"]`。过程照片由 §7.3.4 按题位接收。`UploadView = {id: UUID, purpose: UploadPurpose, exam_batch_id: UUID | None, exam_page_no: int | None, mime_type: str, width_px: int, height_px: int, preprocess_params: PreprocessParams, revision: int, file: FileRef, is_possible_duplicate: bool}`。重复提示来自同生图像指纹，换新键可明确重新上传。
- `ExamBatch = {id: UUID, title: str, subject: Subject | None, exam_date_at: datetime | None, page_count: int, revision: int}`。多页图片同归 `exam_batch_id`，按 `exam_page_no` 和 ID 稳定展示。
- `RecognitionState = Literal["queued", "preprocessing", "local_only", "gate_checking", "blocked_pii", "awaiting_auth", "revoked", "recognizing", "fallback_gate", "fallback", "cross_checking", "done", "failed"]`。`RecognitionResultSource = Literal["local_ocr", "vision_model"]`。 `RecognitionJobView = {id: UUID, state: RecognitionState, upload_image_id: UUID, exam_batch_id: UUID | None, exam_page_no: int | None, target_vendor_id: UUID | None, revision: int, upload_revision: int, result_source: RecognitionResultSource | None, is_artifact_ready: bool, pii_blocked_boxes: list[{bbox_norm: Box, rule_code: str}], error_code: str | None, error_message: str | None, review_item_count: int, created_at: datetime}`。`upload_revision` 从当前任务同生源图读取；任务的 `revision` 是独立的并发令牌。仅已发布 `done` 有 `result_source`，与 docs/07 §5.5 一致。PII 命中只返回规则类别和坐标。对学生的待授权提示指向联系家长，对家长附厂商入口。
- `ReviewState = Literal["ready_to_confirm", "pending_review", "unrecognizable", "discarded", "confirmed"]`。`RecognitionItemSummary = {id: UUID, recognition_task_id: UUID, exam_batch_id: UUID | None, item_order: int, review_state: ReviewState, is_low_confidence: bool, has_red_pen_conflict: bool, has_figure_pending_supplement: bool, unrecognizable_reason: str | None, discard_reason: str | None, confirmed_mistake_id: UUID | None, stem_preview: str | None, can_confirm: bool, source: Source, confidence: float | None, revision: int}`。`confirmed_mistake_id` 供打开已入库记录或确认后打印。`stem_preview` 为清洗后题干的前 40 字摘要，不含答案、不含姓名等去标识前的内容，供首页和队列列表一行展示，免去逐条调 §6.4.1。`can_confirm` 按当前调用者派生：学生为 §6.4.3 学生分支的全部前置条件（开关开启、本人上传、`ready_to_confirm`、字段达标）；家长为 `ready_to_confirm` 或 `pending_review`。它只决定按钮是否显示，实际提交仍由 §6.4.3 重读状态判定（T021 补，来自 T017 跨任务事项 1）。
- `FigureView = {region_id: UUID, region_kind: Literal["geometry", "table", "diagram"], bbox_norm: Box, supplement_note: str | None, file: FileRef}`。A 阶段配图为裁剪图和人工补录，图中文字或图形推断不作自动评分依据。
- `RecognitionFieldName = Literal["bbox", "subject", "question_type", "stem", "options", "student_answer", "teacher_mark", "correct_answer", "solution", "primary_kp", "secondary_kps", "difficulty", "cause_candidates"]`。`FieldRef = {sub_index: int, field_name: RecognitionFieldName}`，单问题或整题属性为 0，多小问从 1 起。`FieldValue` 在 DTO 中按 `field_name` 判别，依次为 `Box | Subject | QuestionType | str | list[Option] | str | TeacherMark | str | str | list[KpCandidate] | list[KpCandidate] | int | list[CauseView]`。未知值为 `null`。知识点候选最多 3 项，`KpCandidate = {kp_code: str, name: str, source: Source, confidence: float | None}`，仅已发布版本。
- `RecognitionField` 在 `FieldRef` 上增加 `{field_value: FieldValue | None, source: Source, confidence: float | None, threshold_applied: float, is_below_threshold: bool}`。监护人详情可附 `initial_ai_value`、`initial_confidence`、`recheck_ai_value`、`recheck_confidence`，预测值供人工对照。`TeacherMark` 为 `Literal["correct", "wrong", "partial", "unseen", "unclear"]`。`unseen` 指图中无明确批改标记，`unclear` 进入人工核查。
- `RecognitionItemDetail` 在 `RecognitionItemSummary` 上增加 `{upload_image_id: UUID, bbox_norm: Box, source_regions: list[RecognitionSourceRegion], files: list[FileRef], figure_regions: list[FigureView], fields: list[RecognitionField], student_draft_causes: list[CauseCode], can_confirm: bool, next_item_id: UUID | None}`。学生预览使用允许披露字段的投影，标准答案和解析留给家长审核或 §6.5.7 的显式查看流程。已入库时跟随错题详情的答案规则。
- `RecognitionSourceRegion = {region_id: UUID, upload_image_id: UUID, upload_revision: int, bbox_norm: Box, file: FileRef}`。按发布快照顺序返回裁剪区域，首项对应主图；文件入口核验同生候选及区域。存储键和页图摘要仅在服务端使用。

### 6.2 试卷批次和上传

#### 6.2.1 `GET /students/{student_id}/exam-batches`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S04`、`P-S02`、`P-P03`
- 请求 查询 `subject: Subject | None` 和分页，按创建时间及 ID 倒序。响应 `200 Page[ExamBatch]`。错误 共用错误。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 6.2.2 `POST /students/{student_id}/exam-batches`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S04`
- 请求 `{title: str | None, subject: Subject | None, exam_date_at: datetime | None}`，空标题按日期用默认试卷名。
- 响应 `201 ExamBatch`，初始页数为 0。错误 `VALIDATION_FAILED`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 `Idempotency-Key`，离线恢复继续使用原批次。

#### 6.2.3 `POST /students/{student_id}/uploads`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S04`
- 请求 `multipart/form-data`。字段 `{file: UploadFile, purpose: UploadPurpose, exam_batch_id: UUID | None, exam_page_no: int | None, preprocess_params: PreprocessParams | None}`，预处理对象为表单 JSON。服务端按文件头收 JPEG/PNG，HEIC 由客户端先转码。批次与页码同时填或同时省略，仅错题扫描用。
- 响应 `201 UploadView`，服务端使用同生暂存路径，文件发布和资产登记都完成后返回。传输中断的重试只复用已就绪资产，未引用暂存件由回收流程清理。客户端按图独立上传，单张失败可单独恢复。写作资料只保存，写作资料和手录配图均无识别作业。
- 错误 `FILE_FORMAT_UNSUPPORTED`、`FILE_TOO_LARGE`、`IMAGE_DECODE_FAILED`、`AUTH_FORBIDDEN`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 `Idempotency-Key`，按每张图的文件内容与参数核对。

#### 6.2.4 `PATCH /students/{student_id}/uploads/{upload_image_id}`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S04`、`P-P03`
- 请求 `{revision: int, preprocess_params: PreprocessParams}`。学生只能修改自己上传的图。已开始且可继续运行或已进入确认流程的图片，用新上传替换。
- 响应 `200 UploadView`。允许未入队的图或 `blocked_pii` 的图重画遮挡、调整裁剪、关闭纠偏并保留基础图。拦截图的再次提交走 §6.3.4，使用本次返回的上传修订。
- 错误 `STATE_CONFLICT`、`CONFLICT_REVISION`、`VALIDATION_FAILED`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 图片修订与相同参数比较。

#### 6.2.5 `GET /students/{student_id}/uploads`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S04`
- 请求 查询 `purpose: Literal["writing_material"]` 和分页。响应 `200 Page[UploadView]`，按上传时间及 ID 倒序。错误 共用错误。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

### 6.3 识别入队与轮询

#### 6.3.1 `GET /students/{student_id}/recognition-tasks`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S01`、`P-P03`
- 请求 查询 `{state: list[RecognitionState] | None, exam_batch_id: UUID | None}` 和分页。响应 `200 Page[RecognitionJobView]`，学生只取本人上传，家长可按来源试卷归组。先计算即时状态再筛选。按任务的 `student_id` 与 `upload_image_id` 同时定位源图，返回当前 `upload_revision`，P-P03 用它发起重试。
- 错误 共用错误。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 6.3.2 `GET /students/{student_id}/recognition-items`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S01`、`P-P03`、`P-P04`
- 请求 查询 `{recognition_task_id: UUID | None, exam_batch_id: UUID | None, review_state: list[ReviewState] | None}` 和分页。响应 `200 Page[RecognitionItemSummary]`。学生只取本人上传，按允许学生读取的状态展示。按批次查询时以页码、题序和 ID 排序，供连续处理。
- 错误 `FILE_NOT_READY`（指定任务的候选工件尚在发布）。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 6.3.3 `POST /students/{student_id}/recognition-tasks`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S04`
- 请求 `{upload_image_id: UUID, upload_revision: int, subject: Subject | None}`。每次一张，只处理同生的 `mistake_scan`。未选学科依次取来源试卷学科或档案默认学科，写入 `subject_snapshot`，同一任务的重试保持该学科。
- 响应 `202 {job: JobRef, task: RecognitionJobView}`。检查上传用途、上传者和修订，原子写任务与入队意图。一张图只建一个任务。用户提交多图时逐张创建，页面按接受数提示后返回。
- 错误 `UPLOAD_PURPOSE_INVALID`、`FILE_NOT_READY`、`CONFLICT_REVISION`。后续 `image_gate` 拦截通过 §4.1 返回。
- 重输密码 否 · 审计 否（外发尝试按 docs/07 §5.8 持久化） · 作业 是（`recognition`） · 幂等 `Idempotency-Key` 与 `(student_id, upload_image_id)` 双重防重。

#### 6.3.4 `POST /students/{student_id}/recognition-tasks/{task_id}/retries`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S01`、`P-S04`、`P-P03`
- 请求 `{revision: int, upload_revision: int}`。失败可重试。隐私拦截先重新涂黑并提交新上传修订。待授权由家长完成授权或厂商恢复可用后重新触发。已撤回的作业保持作废，重新发起需新提交一份图片。
- 响应 `202 {job: JobRef, task: RecognitionJobView}`。可重试作业复用任务 ID，重试在同生作用域锁定任务和源图，核验任务 `revision` 与源图 `upload_revision`，再保存当前上传修订和授权快照。重涂后取 §6.2.4 响应中的上传 `revision`。领取后增加尝试号。
- 错误 `IMAGE_GATE_AWAITING_AUTH`、`IMAGE_GATE_REVOKED`、`STATE_CONFLICT`、`CONFLICT_REVISION`（`detail.field` 为 `revision` 或 `upload_revision`，重新读取 §6.3.1 后再提交）。
- 重输密码 否 · 审计 否（同 §6.3.3） · 作业 是（`recognition`） · 幂等 `Idempotency-Key` 与可重试状态。

**轮询状态。** `blocked_pii` 对应 `IMAGE_GATE_BLOCKED_PII`，`awaiting_auth` 对应 `IMAGE_GATE_AWAITING_AUTH`，`revoked` 对应 `IMAGE_GATE_REVOKED`。入队成功后通过 `GET /jobs/{id}` 的 `error_code` 返回这些结果。预检拦截的尝试写出零请求数据。主模型切换、重试和视觉复核均按目标厂商重新过门槛。仅第二视觉复核受限且已有本地主结果时，留候选给待确认。无图片模型时走 `local_only`，生成待人工补充的 OCR 草稿。任务到 `done` 且图件发布就绪后开放候选和配图。P-P03 从 §6.3.1 的 `result_source` 识别草稿来源：`local_ocr` 显示“本地 OCR，待人工核对”，`vision_model` 按字段置信度显示后续处理。

### 6.4 识别确认、合并与拆分

#### 6.4.1 `GET /students/{student_id}/recognition-items/{item_id}`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S01`、`P-P04`
- 请求 路径参数。响应 `200 RecognitionItemDetail`。家长可对照本页净化图、裁剪及配图、字段原值和冲突高亮。学生只预览自己上传的题和当前可执行动作。
- 错误 `AUTH_FORBIDDEN`、`FILE_NOT_READY`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 6.4.2 `PATCH /students/{student_id}/recognition-items/{item_id}/student-causes`

- 权限 `student_self` · 页面 `P-S01`
- 请求 `{revision: int, student_draft_causes: list[CauseCode]}`，仅本人上传、待确认的题。
- 响应 `200 RecognitionItemDetail`，学生补充保留为候选，家长在确认页选择实际生效的错因。
- 错误 `STATE_CONFLICT`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 题目修订与相同候选比较。

#### 6.4.3 `POST /students/{student_id}/recognition-items/{item_id}/confirmation`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S01`、`P-P04`
- 请求 `{revision: int, fields: list[FieldEdit], reviewed_fields: list[FieldRef], figure_supplements: list[{region_id: UUID, supplement_note: str}], causes: list[CauseInput] | None}`。`FieldEdit` 在 `FieldRef` 上增加 `{field_value: FieldValue}`。家长认可存疑字段时逐个列入 `reviewed_fields`，冲突的答案须选定有效值。图表待补录的必要条件须补全。学生分支只带 `revision`，其他编辑和确认字段可省略。保存意见走 §6.4.2。
- 响应 `201 {recognition_item_id: UUID, mistake_id: UUID, review_state: Literal["confirmed"], status: MistakeStatus, is_parent_confirmed: bool, occurrence_no: int, revision: int, next_item_id: UUID | None}`。
- 错误 `CONFIRMATION_REQUIRED`（学生权限开关关闭、或字段仍需家长确认）、`RECOGNITION_INCOMPLETE`、`STATE_CONFLICT`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 是 · 作业 否（证据和复习通知由事务 outbox 投递） · 幂等 `Idempotency-Key`，候选行修订与确认绑定防重复落库。

确认时重读状态、关键字段、当前开关和来源。家长可确认已完整核对的 `ready_to_confirm` 与 `pending_review`。学生确认开关默认关闭（§12.1，家长可在 P-P19 设置）。学生分支要求 `is_student_confirm_allowed=true`、本账号上传且处于 `ready_to_confirm`，字段达标、无红笔冲突、无待补配图。自动入库也只处理达标题。学生确认和自动入库均以 `is_parent_confirmed=false` 入库，打印前由家长补确认。人工认可和修改记入来源与审计，保留 AI 初值。写错题、错误事件、历史归属和候选确认指针后才生成下一题入口。重复题复用有效卡片并追加本次 `occurrence_no`，每个错误小问一行。证据只走 `MistakeConfirmed`、`MistakeCorrected`、`MistakeEvidenceWithdrawn`。建卡及启停通知按 docs/07 §10.15 投递，重复拍入不产生额外复习事件。

#### 6.4.4 `POST /students/{student_id}/recognition-items/{item_id}/discard`

- 权限 `guardian_of_student` · 页面 `P-P04`
- 请求 `{revision: int, discard_reason: Literal["not_a_mistake", "duplicate_upload", "user_discarded"]}`。可丢弃未确认候选。
- 响应 `200 {id: UUID, review_state: Literal["discarded"], revision: int, next_item_id: UUID | None}`。客户端可在实际提交前撤回操作。已确认的题从错题详情更正。
- 错误 `STATE_CONFLICT`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 是 · 作业 否 · 幂等 相同原因的已丢弃记录返回原结果。

#### 6.4.5 `POST /students/{student_id}/recognition-merges`

- 权限 `guardian_of_student` · 页面 `P-P04`
- 请求 `{item_refs: list[{id: UUID, revision: int}], anchor_item_id: UUID, fields: list[FieldEdit], parts: list[{upload_image_id: UUID, bbox_norm: Box}]}`，至少两条未确认候选。跨页合并仅限同一来源试卷。主条目及各页区域须属于同生所选候选的已发布快照（docs/07 §5.6），第一个区域对应主条目。
- 响应 `201 RecognitionItemDetail`，合并结果回到人工核对状态。原候选同事务标记 `discarded` 并通过 `merged_from_item_ids` 留痕。裁剪图可用后才交付。
- 错误 `RECOGNITION_STRUCTURE_INVALID`、`STATE_CONFLICT`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 是 · 作业 否（本地裁图） · 幂等 `Idempotency-Key`，一次按稳定顺序锁定并比对全部原候选修订。

#### 6.4.6 `POST /students/{student_id}/recognition-items/{item_id}/splits`

- 权限 `guardian_of_student` · 页面 `P-P04`
- 请求 `{revision: int, parts: list[{source_region_id: UUID | None, bbox_norm: Box, fields: list[FieldEdit]}]}`，至少两条，各自位于原题的一个已发布源区块内。原题含多个源区块时必传 `source_region_id`，否则默认使用唯一源区块。
- 响应 `201 {items: list[RecognitionItemDetail], discarded_item_id: UUID}`。新候选沿用试卷关联，以 `split_from_item_id` 保留来源。服务端按新区块保留或重新分配配图并进入人工核对。
- 错误 `RECOGNITION_STRUCTURE_INVALID`、`STATE_CONFLICT`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 是 · 作业 否（本地裁图） · 幂等 `Idempotency-Key`，原题修订与丢弃状态约束并发拆分。

`unrecognizable` 允许按原因重拍、改手工录入或丢弃。一次确认以前可撤回提交动作。入库后保留错误事件与确认审计，修订题面和错因使用下节接口。**已入库后的“撤销”本版不提供**：它牵动错题状态、错误事件、掌握度重放、FSRS 卡片与打印资格，须同时改 docs/05、07，已记入 PROGRESS 待办留待第七阶段前定义（T021 裁定，决策 0014）。P-P04 的“撤销上一题”只在提交前可用，入库后改动走 §6.5.5、§6.5.6 的内容更正。`next_item_id` 的范围：同一 `recognition_task_id`（跨页试卷为同一 `exam_batch_id`）内，按 `item_order` 排在当前项之后、仍为 `ready_to_confirm` 或 `pending_review` 的第一项；已确认和已丢弃的项跳过；没有则为 `null`。

### 6.5 错题本

- `MistakeStatus = Literal["active", "mastered", "revoked"]`。`QuestionType = Literal["single_choice", "multiple_choice", "true_false", "fill_blank", "calculation", "word_problem", "short_answer", "reading_comp", "composite"]`。A 阶段使用数学六种小问题型和整题 `composite`。`Option = {id: str, text: str}`。`CauseCode` 采用 docs/07 §6.12 的 16 项枚举。`CauseInput = {cause_code: CauseCode, explanation: str | None, is_primary: bool}`。`CauseView` 再含 `{is_effective: bool, is_human_confirmed: bool, source: Source, confidence: float | None}`。
- `KpLinkInput = {kp_code: str, kp_role: Literal["primary", "secondary"]}`。`KpLinkView` 再含 `{knowledge_point_version_id: UUID, kp_name: str, source: Source, confidence: float | None}`，`kp_name` 取绑定的知识点版本的名称，只读展示字段（T021 补，来自 T017 跨任务事项 2）。主/次关联以小问为单位，发布版本由服务端核验并写入。
- `MistakeSummary = {id: UUID, status: MistakeStatus, source_type: Literal["recognition", "manual", "practice"], entry_mode: str, stem: str, question_type: QuestionType, difficulty: int, difficulty_source: Source, difficulty_confidence: float | None, exam_batch_id: UUID | None, exam_title_snapshot: str | None, mistake_group_id: UUID | None, occurrence_count: int, first_error_at: datetime, last_error_at: datetime, last_practiced_at: datetime | None, due_at: datetime | None, due_date: date | None, is_parent_confirmed: bool, revision: int, content_revision: int, history: MistakeHistory, source: Source, confidence: float | None}`。`MistakeHistory` 含 `hist_subject`、`hist_grade`、`hist_term_half`、`hist_textbook_edition_id`、`hist_textbook_edition_code`、`hist_term_id`、`hist_term_code`、`hist_unit_id`、`hist_unit_code` 各原列，另有只读展示字段 `hist_textbook_edition_name: str`、`hist_unit_name: str | None`，由服务端按已存的历史 ID 联表取名称，不新增存储列（docs/07 不变；T021 补，来自 T017 跨任务事项 2）。学科、年级、学期和教材册次为已存快照，单元可空。
- `MistakeSubItem = {id: UUID, sub_index: int, stem: str | None, question_type: QuestionType, question_type_source: Source, question_type_confidence: float | None, options: list[Option], latest_student_answer: str | None, is_wrong_sub_item: bool, kp_links: list[KpLinkView], causes: list[CauseView], source: Source, confidence: float | None, revision: int}`。`MistakeDetail` 在 `MistakeSummary` 上增加 `{sub_items: list[MistakeSubItem], files: list[FileRef], figure_crops: list[FigureView], practice_count: int, correct_count: int, streak: int, answer_view_count: int, confirmed_content_revision: int | None, source_answer_record_id: UUID | None, source_practice_task_id: UUID | None, origin_mistake_id: UUID | None, has_ai_trace: bool}`。`answer_view_count` 从已提交的错题答案展开动作派生（§6.5.7、docs/07 §6.13）。
- `MistakeAnswers = {solution_note: str | None, sub_items: list[{id: UUID, sub_index: int, correct_answer: str | None, solution: str | None, source: Source, confidence: float | None}], files: list[FileRef]}`。仅家长详情附 `answers: MistakeAnswers`，学生通过 §6.5.7 主动展开。答案结构化契约用于服务端判分。
- `MistakeContentInput = {stem: str, question_type: QuestionType, difficulty: int, solution_note: str | None, primary_upload_image_id: UUID | None, figure_upload_image_ids: list[UUID], sub_items: list[{sub_index: int, stem: str | None, question_type: QuestionType, options: list[Option], latest_student_answer: str | None, correct_answer: str | None, answer_spec: AnswerSpec | None, solution: str | None, is_wrong_sub_item: bool, kp_links: list[KpLinkInput], causes: list[CauseInput]}]}`。`AnswerSpec` 使用 docs/12 §2.1 的精确答案类型。服务端核验选择项编号、来源和必要条件，裁剪及配图使用同生的允许图件。对练习回流题可修订其知识点或错因，对关联原题的题面问题进入对应题目处理流程。

#### 6.5.1 `GET /students/{student_id}/mistakes`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S02`、`P-S07`、`P-P07`
- 请求 分页和可选筛选 `{hist_subject: Subject, hist_grade: int, hist_term_half: TermHalf, hist_textbook_edition_id: UUID, hist_term_id: UUID, hist_unit_id: UUID, lesson_id: UUID, kp_code: str, question_type: QuestionType, difficulty: int, cause_code: CauseCode, source_type: str, exam_batch_id: UUID, first_error_from: datetime, first_error_to: datetime, last_error_from: datetime, last_error_to: datetime, last_practiced_from: datetime, last_practiced_to: datetime, occurrence_count_min: int, occurrence_count_max: int, status: MistakeStatus, is_repeated: bool, is_due: bool, is_parent_confirmed: bool, sort: Literal["last_error_at", "last_practiced_at", "due_at"]}`。课时由绑定的知识点版本关联派生。
- 响应 `200 Page[MistakeSummary]`。默认按最近出错和 ID 倒序。重复按有效出错动作数 `≥ 2`，到期按卡片 `due_date`，学生视图只含 `active`、`mastered`。
- 错误 `VALIDATION_FAILED`、`AUTH_FORBIDDEN`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 6.5.2 `GET /students/{student_id}/mistakes/{mistake_id}`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S03`、`P-P09`、`P-P10`
- 请求 路径参数。响应 `200 MistakeDetail`，家长可读撤销态及 `answers`。学生默认只取题干、自己的答案和允许的图件。可能直接显示标准答案的原图区域随主动展开响应提供，文件入口执行同一规则。
- 错误 `AUTH_FORBIDDEN`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 6.5.3 `GET /students/{student_id}/mistakes/{mistake_id}/practice-records`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S03`
- 请求 分页。响应 `200 Page[{practice_task_id: UUID, practice_slot_id: UUID, answer_record_id: UUID, sub_index: int, answered_at: datetime, result: AnswerResult, is_valid: bool}]`，按时间和 ID 倒序。服务端按本生 `target_mistake_id` 与小问记录关联查询，结果链接到 §7.4.1。
- 错误 `AUTH_FORBIDDEN`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 6.5.4 `POST /students/{student_id}/mistakes`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S04`、`P-P04`
- 请求 `{subject: Subject, exam_batch_id: UUID | None, content: MistakeContentInput}`。可选手工图件先按 §6.2 保存。
- 响应 `201 {mistake: MistakeSummary, occurrence_no: int}`，家长手工录入确认当前题面，学生录入待家长补确认。入库、去重和事件遵循 §6.4.3。
- 错误 `CURRICULUM_SCOPE_INVALID`、`UPLOAD_PURPOSE_INVALID`、`VALIDATION_FAILED`。
- 重输密码 否 · 审计 是 · 作业 否 · 幂等 `Idempotency-Key`，相同题面但新上报的独立错误仍增加一次 `occurrence_no`。

#### 6.5.5 `PATCH /students/{student_id}/mistakes/{mistake_id}`

- 权限 `guardian_of_student` · 页面 `P-S03`
- 请求 `{revision: int, content_revision: int, content: MistakeContentInput, confirm_content: bool = False}`。整题和小问整体替换后重核主次知识点、图件和粗心人工确认标志。已存在的作答与历史归属仍使用对应历史引用。回流错题的知识点和错因更正走 §6.5.6、§8.4.5。
- 响应 `200` 或 `202 {mistake: MistakeDetail, job: JobRef | None}`。内容变更增加 `content_revision`。同次显式确认时写入新确认版本，否则清除打印确认。需要证据重放时返回 `202`。
- 错误 `CONFLICT_REVISION`、`CURRICULUM_SCOPE_INVALID`、`STATE_CONFLICT`。
- 重输密码 否 · 审计 是 · 作业 按需（`evidence_replay`） · 幂等 `Idempotency-Key` 和两类修订核对。

#### 6.5.6 `POST /students/{student_id}/mistakes/{mistake_id}/cause-submissions`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S03`
- 请求 `{revision: int, sub_item_id: UUID | None, mistake_error_event_id: UUID | None, causes: list[CauseInput], is_confirmation: bool = False}`。学生只能追加补充，家长确认或撤销生效结论。粗心必须显式人工确认。可按整题、同题小问或指定错误事件提交。
- 响应 `200` 或 `202 {causes: list[CauseView], revision: int, job: JobRef | None}`。有效粗心或其他证据属性变更时触发重放。回流题通过作答证据服务写入同一份有效结论。
- 错误 `AUTH_FORBIDDEN`、`CONFLICT_REVISION`、`STATE_CONFLICT`。
- 重输密码 否 · 审计 是 · 作业 按需（`evidence_replay`） · 幂等 `Idempotency-Key`，同值更正无新增证据。

#### 6.5.7 `POST /students/{student_id}/mistakes/{mistake_id}/answer-views`

- 权限 `student_self` · 页面 `P-S03`
- 请求 `{client_event_id: UUID, content_revision: int, sub_index: int | None}`。核对当前答案版本。空小问编号表示展开整题。每次主动展开生成新的 `client_event_id`，同一动作的各范围请求及重试沿用它。
- 响应 `200 {answers: MistakeAnswers, answer_view_count: int}`。成功记录后才释放对应范围内的答案和含答案的图件。若本人正在重做同一确认版原错题，相关活动题位的小问须已有经二次确认的第 3 级提示，否则返回相应小问入口。本人重做的题位内容版本以 `practice_slots.source_mistake_revision` 与错题 `content_revision` 比对。返回提交后从 `mistake_answer_views` 派生的历史展开次数，按同生错题的 `(viewer_user_id, content_revision, client_event_id)` 去重。整题展开计一次，同一动作覆盖多个小问时也只计一次（docs/07 §6.13）。
- 错误 `CONFLICT_REVISION`、`ANSWER_VIEW_CONFIRMATION_REQUIRED`（正在作答时应从对应小问显式确认）、`STATE_CONFLICT`。
- 重输密码 否 · 审计 否（记录查看事件） · 作业 否 · 幂等 按同生错题、会话账号、`content_revision`、`client_event_id` 和小问范围防重（docs/07 §6.13）。重放同一范围复用事件，不增加查看次数或更新查看时间。事务提交后才释放答案。每次重放和文件读取仍核验当前版本、已登记范围和提示条件。

#### 6.5.8 `POST /students/{student_id}/mistakes/{mistake_id}/parent-confirmation`

- 权限 `guardian_of_student` · 页面 `P-S03`、`P-P12`
- 请求 `{revision: int, content_revision: int}`。家长核对当前有效原错题的题干、答案和图件。练习回流题以关联原题资格判断。
- 响应 `200 MistakeSummary`，确认绑定当前 `content_revision`。关闭前端待确认标志，组卷仍按实时资格检查。
- 错误 `STATE_CONFLICT`、`CONFLICT_REVISION`、`CONFIRMATION_REQUIRED`。
- 重输密码 否 · 审计 是 · 作业 否 · 幂等 同一已确认内容版本返回当前结果。

**错题详情的派生口径。** 最近练习时间由 `practice.service` 取该生绑定题位下有效且已结算小问的 `MAX(answer_records.answered_at)`。依据 docs/07 §7.4、§7.9 的实际列，查询 `result` 和作答有效性。练习/正确次数按题位聚合，多小问按最差结果，连续独立正确和到期日来自 `review_cards.streak`、`due_date`。错题历史归属和原始证据时间保持可追溯。

## 7. 练习与作答（`practice`）— T013

### 7.1 任务、题位与作答模型（docs/07 §7、§12）

- `PracticeSource = Literal["daily_review", "daily_consolidation", "similar", "special", "parent_assigned", "daily_plan"]`。`PracticeStatus = Literal["preparing", "partially_ready", "ready", "in_progress", "grading", "graded", "awaiting_manual", "cancelled", "expired", "abandoned"]`。
- `PracticeSummary = {id: UUID, subject: Subject, source: PracticeSource, status: PracticeStatus, plan_date: date | None, requested_count: int, actual_count: int | None, valid_until: datetime | None, started_at: datetime | None, submitted_at: datetime | None, graded_at: datetime | None, duration_sec: int | None, revision: int, created_at: datetime}`。
- `SelectionBasis = {reason_codes: list[str], kp_codes: list[str], mistake_ids: list[UUID], cause_codes: list[CauseCode], selection_kind: Literal["reused", "generated", "original_mistake"] | None}`。`PracticeOpen = {practice: PracticeSummary, preparation_job: JobRef | None, grading_job: JobRef | None, selection_basis: SelectionBasis, slots: list[PracticeSlot]}`。
- `PracticeSlot = {id: UUID, slot_no: int, state: Literal["filling", "filled", "dropped"], question_version_id: UUID | None, source_mistake_id: UUID | None, source_mistake_revision: int | None, target_mistake_id: UUID | None, target_kp_code: str | None, question_invalidated_at: datetime | None, selection_basis: SelectionBasis, stem: str | None, question_type: QuestionType | None, figures: list[FileRef], subquestions: list[PracticeSubQuestion], source: Source | None, confidence: float | None}`。`PracticeSubQuestion = {sub_index: int, stem: str | None, question_type: QuestionType, options: list[Option], hints_available: list[int], unit_choices: list[str] | None, has_preprinted_unit: bool, answer: AnswerDraftView | None}`。`unit_choices` 是题面绑定的同量纲单位候选（如 `["元", "角", "分"]`），供 docs/13 §6.2～§6.3 数字键盘的单位条使用，只含候选集合、不标出正确单位；`has_preprinted_unit=true`（空后已印单位）时前端不显示单位条（T021 补，来自 T017 跨任务事项 3）。题位 ID 即算法的 `attempt_id`。题面持有固定版本引用，AI 派生内容按 §3.2 带来源与置信度，答题投影的字段白名单仅包括题面所需内容。
- `AnswerDraftView = {id: UUID, practice_slot_id: UUID, sub_index: int, phase: Literal["draft", "submitted", "graded"], answer_text: str | None, answer_options: list[str] | None, saved_at: datetime | None, duration_sec: int | None, revision: int, highest_hint_level: int | None}`。`AnswerInput = {revision: int, answer_text: str | None, answer_options: list[str] | None, saved_at: datetime | None, duration_sec: int | None}`。按题型选择文字或选项，空白用两者均空表示。判断题文本为 `true` 或 `false`，数学答案按 docs/12 的精确字符串传输。
- `AnswerResult = Literal["independent_correct", "hint1_correct", "hint2_correct", "answer_viewed", "wrong", "unanswered"]`。`GradeVerdict = Literal["correct", "wrong", "unanswered"]`。`AnswerPhoto = {id: UUID, practice_slot_id: UUID, sub_index: int | None, content_type: str, size_bytes: int, taken_at: datetime, file: FileRef}`。
- `PracticeAccepted = {practice: PracticeSummary, job: JobRef | None}`。有后台工作返回 `202` 和阶段作业引用。题库直接成卷、无需等待时返回 `201`，复用已有任务时返回 `200`。

### 7.2 练习领取、组题和开始

#### 7.2.1 `GET /students/{student_id}/practice-tasks`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S01`、`P-S13`、`P-P01`、`P-P07`、`P-P20`
- 请求 分页及可选条件 `{subject: Subject, source: PracticeSource, status: list[PracticeStatus], plan_date: date, from_date: date, to_date: date, date_field: Literal["created_at", "answered_at"]}`。历史按创建时间及 ID 倒序，按日下钻选 `answered_at`，仅按区间内同一学生的有效小问作答时间筛选与汇总。此模式随每个任务返回 `period_answered_count: int`、`period_duration_sec: int`，用于与仪表盘对账。
- 响应 `200 Page[PracticeSummary]`。每日巩固练习按 `daily_consolidation` 和当日 `plan_date` 找已排任务。用状态区分后台准备中、可开始、待家长确认、完成和异常终态。
- 错误 `VALIDATION_FAILED`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 7.2.2 `POST /students/{student_id}/practice-tasks`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S03`、`P-S08`、`P-P11`、`P-P15`
- 请求 `{subject: Subject, source: Literal["special", "similar", "parent_assigned"], requested_count: int | None, config: PracticeConfig}`。学生可自选或从错题发起举一反三。家长可布置专项或为孩子发起举一反三。
- 响应 `201 / 202 PracticeAccepted`。优先检索同主知识点同档的可用题，过滤已做过的题及其旧版，缺量再走出题和校验。等待中可离页，回到主页或 §7.2.3 查进度。部分可用先记 `partially_ready`，就绪或耗尽后按实际数转 `ready`，零题转 `cancelled` 并提示家长。
- 错误 `CURRICULUM_SCOPE_INVALID`、`QUESTION_MODE_UNAVAILABLE`、`QUESTION_COUNT_INVALID`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 否 · 作业 按需（`practice_preparation`） · 幂等 `Idempotency-Key`，每个出题请求及题位另按 docs/07 §12.6～§12.7 去重。

`PracticeConfig` 按 `source` 判别。专项/布置为 `{scope: Literal["knowledge_points", "lesson", "unit", "subject", "weak_points", "repeated_mistakes"], kp_codes: list[str] | None, lesson_id: UUID | None, unit_id: UUID | None, target_difficulty: int | None, target_question_type: QuestionType | None, estimated_minutes: int | None}`。范围字段须与所选类型一致。选题依据随任务和题位记录。举一反三为 `{source_mistake_id: UUID, source_sub_index: int, source_mistake_content_revision: int, mode: GenerationMode, confirmed_cause_code: CauseCode | None}`。`GenerationMode = Literal["same_type", "change_numbers", "change_context", "target_cause", "variant", "easier", "harder"]`。举一反三默认 2 道、范围 1～5，模式、确认错因、原题结构完整性和难度边界按 docs/12 §1 验证。所有类型以服务器当前已发布、教材范围内的知识点和题目版本为准。每日巩固与今日复习通过既有任务或 §9.2.2 领取。

#### 7.2.3 `GET /students/{student_id}/practice-tasks/{task_id}`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S08`、`P-S11`、`P-P11`、`P-P20`
- 请求 路径参数。响应 `200 PracticeOpen`。学生在开始作答后取得合资格的题面与本人草稿。监护家长可读选题依据、已合规题目的 `answer_key: list[QuestionAnswer]` 和参考解析。尚在生成或校验的学生题位只返回进度。
- 错误 `AUTH_FORBIDDEN`。曾被下架或失效的学生题位只显示失效状态，历史详情仍可在结果页看已提交作答。
- 重输密码 否 · 审计 否 · 作业 否（可附已有阶段作业） · 幂等 只读。

#### 7.2.4 `POST /students/{student_id}/practice-tasks/{task_id}/starts`

- 权限 `student_self` · 页面 `P-S01`、`P-S11`、`P-S14`、`P-S15`
- 请求 `{revision: int}`。按有效期判定，读取题库最终资格或原错题当前确认版，锁定任务后从 `ready` 进入 `in_progress`，一次为全部可用题位初始化小问。
- 响应 `200 PracticeOpen`。已开始的任务回同一作答会话和最新草稿。原错题题位用 `source_mistake_id` 加固定修订，卡片归属取 `target_mistake_id`。
- 错误 `PRACTICE_NOT_READY`、`PRACTICE_EXPIRED`、`PRACTICE_ITEMS_UNAVAILABLE`、`STATE_CONFLICT`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 资源状态、修订和小问唯一键。

### 7.3 小问草稿、提示、过程照片和交卷

已鉴权客户端丢线时只在本机保留当前学生的待提交草稿，复网后按小问并发版本同步。服务端将客户端 `saved_at`、`used_at` 和交卷 `answered_at` 限在开始时间与服务端收到时间之间，另记 `received_at`。同状态同值重传不覆盖较新的修改。A 阶段用时只记录用于展示和学时统计。

#### 7.3.1 `GET /students/{student_id}/practice-tasks/{task_id}/answers/{answer_record_id}`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S11`、`P-S12`、`P-P20`
- 请求 路径参数。响应 `200 AnswerDraftView`，已提交小问的判分和解析在 §7.4.1。家长访问练习历史，以实际作答状态展示已保存数据。
- 错误 `AUTH_FORBIDDEN`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 7.3.2 `PATCH /students/{student_id}/practice-tasks/{task_id}/answers/{answer_record_id}`

- 权限 `student_self` · 页面 `P-S11`
- 请求 `AnswerInput`。同题位的选项编号按固定版本校验。
- 响应 `200 AnswerDraftView`。写本人未交卷的草稿并更新作答修订。版本冲突时客户端重取后由学生选择保留哪份答案。
- 错误 `CONFLICT_REVISION`、`PRACTICE_EXPIRED`、`PRACTICE_ITEMS_UNAVAILABLE`、`STATE_CONFLICT`、`ANSWER_INVALID`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 `revision`，对相同编辑的重传可返回已保存值。

#### 7.3.3 `POST /students/{student_id}/practice-tasks/{task_id}/answers/{answer_record_id}/hint-usages`

- 权限 `student_self` · 页面 `P-S11`（错题详情关联揭示见 §6.5.7）
- 请求 `{client_event_id: UUID, level: Literal[1, 2, 3], used_at: datetime | None, confirmed_at: datetime | None}`。第 3 级须先由学生确认。非第 3 级的 `confirmed_at` 为空。逐级开放，重复获取已用级别可重新记录新的显式操作。
- 响应 `200 {id: UUID, answer_record_id: UUID, level: int, used_at: datetime, highest_hint_level: int, text: str, answer: QuestionAnswer | None, source: Source, confidence: float | None}`。思路、步骤和查看答案取题目已准备的内容。先写记录再返回内容，第 3 级将该小问最终结果优先判为 `answer_viewed`，包括看完答案后未填写或超时的情形。
- 错误 `ANSWER_VIEW_CONFIRMATION_REQUIRED`、`HINT_UNAVAILABLE`、`PRACTICE_EXPIRED`、`PRACTICE_ITEMS_UNAVAILABLE`、`STATE_CONFLICT`、`IDEMPOTENCY_KEY_REUSED`。
- 重输密码 否 · 审计 否（记录提示使用） · 作业 否 · 幂等 `(student_id, answer_record_id, client_event_id)`，同事件参数一致才重放。

#### 7.3.4 `POST /students/{student_id}/practice-tasks/{task_id}/slots/{slot_id}/answer-photos`

- 权限 `student_self` · 页面 `P-S11`、`P-S12`
- 请求 `multipart/form-data` 的 `{file: UploadFile, sub_index: int | None}`，空表示整题。只接受计算题、应用题的本人进行中题位。文件需符合 §6.2.3 的 JPEG/PNG 规则。
- 响应 `201 AnswerPhoto`。A 阶段仅保存元数据剥离后的过程照供本人和家长看，第三方图片授权状态与本地保存独立。V1.1 的步骤诊断须另过逐次门槛。
- 错误 `FILE_FORMAT_UNSUPPORTED`、`FILE_TOO_LARGE`、`IMAGE_DECODE_FAILED`、`STATE_CONFLICT`、`PRACTICE_EXPIRED`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 `Idempotency-Key`，并按同题位图像摘要去重。同一图片如归属小问参数不同，返回冲突等待重新选择。

#### 7.3.5 `POST /students/{student_id}/practice-tasks/{task_id}/submissions`

- 权限 `student_self` · 页面 `P-S11`、`P-S12`、`P-S14`、`P-S15`
- 请求 `{revision: int, submitted_at: datetime | None, answers: list[SubmittedAnswer]}`。`SubmittedAnswer` 在 `AnswerInput` 上增加 `{answer_record_id: UUID, answered_at: datetime | None}`。附上离线待同步的小问，省略的小问使用服务端当前草稿。所有小问 ID、版本及题目状态校验后同事务提交。未同步的提示事件先同步。
- 响应 `202 PracticeAccepted`。写 `submit_key`、提交时间及小问状态，轮询判分。超期的任务按 docs/07 §7.8 结算为 `expired` 或 `abandoned`。已失效的题位留存作答记录，按无效作答处理。有效小问据存储答案判分。
- 错误 `PRACTICE_EXPIRED`、`STATE_CONFLICT`、`CONFLICT_REVISION`、`ANSWER_INVALID`、`IDEMPOTENCY_KEY_REUSED`。
- 重输密码 否 · 审计 否 · 作业 是（`practice_grading`） · 幂等 `Idempotency-Key` 及 `practice_tasks.submit_key`。提交、冻结草稿和持久化判分调度同事务。相同任务只接受一次交卷，判分以每小问与判分序号防重。

### 7.4 结果、历史详情与人工更正

- `QuestionAnswer = {sub_index: int, correct_answer: str | None, solution: str | None, source: Source, confidence: float | None}`。`AnswerGrade = {seq: int, source: Source, method: str, verdict: GradeVerdict, confidence: float | None, rules_version: str | None, reason: str | None}`。
- `AnswerResultView` 在 `AnswerDraftView` 上增加 `{answered_at: datetime | None, result: AnswerResult | None, grade: AnswerGrade | None, is_valid: bool, mistake_id: UUID | None, answer_key: QuestionAnswer | None, cause_candidates: list[CauseView], step_diagnoses: list[Diagnosis] | None}`。`mistake_id` 由同生 `mistakes.source_answer_record_id` 回查，重做原错题时返回原题关联。低置信度错因只以待确认候选展示。V1.1 的步骤诊断在监护视图展示带证据的推测与确认状态。

#### 7.4.1 `GET /students/{student_id}/practice-tasks/{task_id}/result`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S12`、`P-S13`、`P-P07`、`P-P20`、`P-P09`、`P-P10`
- 请求 查询 `answer_record_id: UUID | None`，可定位同任务小问。响应 `200 {practice: PracticeSummary, correct_count: int, graded_count: int, accuracy: float | None, slots: list[{id: UUID, slot_no: int, question_invalidated_at: datetime | None, question: ResultQuestionView, answers: list[AnswerResultView], photos: list[AnswerPhoto]}]}`。`ResultQuestionView = {stem: str | None, question_type: QuestionType | None, figures: list[FileRef], subquestions: list[{sub_index: int, stem: str | None, question_type: QuestionType, options: list[Option]}]}` 是 §7.1 题位的答题投影（不含答案与解析），使结果页和 P-P20 不必再额外调用 §7.2.3（T021 补，来自 T017 跨任务事项 4、T019 跨任务事项 3）。适用流程状态为 `grading`、`awaiting_manual`、`graded`、`abandoned`。正确率依据有效已判小问，零分母时为空。用时使用 `practice.duration_sec`，统计学习时间用小问用时。
- 错误 `PRACTICE_NOT_READY`、`AUTH_FORBIDDEN`。仅对已结算的有效小问向学生显示正确答案、解析和错题跳转，待人工复核的小问保留待确认态。家长可查看过程照及待人工复核参考答案与评分要点。V1.1 的步骤诊断另以待确认或推测字段呈现。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 7.4.2 `POST /students/{student_id}/practice-tasks/{task_id}/answers/{answer_record_id}/regrades`

- 权限 `guardian_of_student` · 页面 `P-S12`、`P-P20`
- 请求 `{revision: int, verdict: GradeVerdict, reason: str}`，原因最长 500 字。可对已提交待人工判分的小问补判，或对已判分小问改判。
- 响应 `200` 或 `202 {answer: AnswerResultView, practice_status: PracticeStatus, job: JobRef | None, affected_kp_codes: list[str]}`。追加人工判分，同时修改小问修订、记录审计、处理回流并调度证据重放。相同判定直接返回当前结果。回流撤销和恢复按 §7.4.3 下文，重放进度由 §4.1 查询。
- 错误 `STATE_CONFLICT`、`CONFLICT_REVISION`、`PRACTICE_ITEMS_UNAVAILABLE`。
- 重输密码 否 · 审计 是 · 作业 按需（`evidence_replay`） · 幂等 `Idempotency-Key`、判分表唯一键和同值更正。

#### 7.4.3 `POST /students/{student_id}/practice-tasks/{task_id}/answers/{answer_record_id}/step-diagnosis-confirmations`（V1.1）

- 权限 `guardian_of_student` · 页面 `P-S12`、`P-P20`
- 请求 `{revision: int, diagnosis_id: UUID, cause_code: CauseCode, reason: str}`。诊断须关联本小问过程照与有效步骤候选。确认前的 AI 内容只做推测展示。
- 响应 `200` 或 `202 {answer: AnswerResultView, job: JobRef | None}`，按人工证据更正记录生效错因。原判分仍由上述判分接口处理。
- 错误 `FEATURE_UNAVAILABLE`、`CONFLICT_REVISION`、`STATE_CONFLICT`。
- 重输密码 否 · 审计 是 · 作业 按需（`evidence_replay`） · 幂等 `Idempotency-Key` 和人工更正修订。

**判分与回流。** 以小问为最小单位。A 阶段客观题按规则，数学最终答案经 `mathcheck`，B 阶段开放题或无法判分时进入 `awaiting_manual`。按 `seq` 最大的有效判分和最高提示等级推导 `result`。答错的小问以 `source_answer_record_id` 幂等回流，原错题重做的错误只反馈原卡片。错改对时撤销回流记录，改回错时恢复同一条。二次派生只以当前有效证据重算掌握度、卡片与报告失效标志，回流自身的首条错误事件不重复记掌握度证据。前端读取重放回执成功后刷新受影响的详情。

### 7.5 家长审核和抽检 AI 题

`QuestionVersionView = {id: UUID, question_id: UUID, version_no: int, stem: str, question_type: QuestionType, difficulty: int, subquestions: list[QuestionReviewSubItem], template_code: str | None, template_version: str | None, condition_slots: dict[str, JsonValue] | None, figure_refs: list[FileRef], source: Source, confidence: float | None}`。`QuestionReviewSubItem` 含 `{sub_index: int, stem: str | None, question_type: QuestionType, options: list[Option], answer_spec: AnswerSpec | None, solution: str | None, kp_links: list[KpLinkView]}`。`QuestionEdit` 使用上述内容字段，可用登记模板和条件槽更新数学题，请求中的小问知识点取 `KpLinkInput`，候选图件 ID 按本生校验。来源、版本、摘要和求解结果由服务端填写。

`QuestionState = Literal["generating", "validating", "gen_failed", "needs_review", "verified", "rejected", "retired"]`。`QuestionReviewItem = {id: UUID, subject: Subject, state: QuestionState, current_version_id: UUID, verified_version_id: UUID | None, generation_prompt_version_id: UUID | None, review_reason: str | None, stem_preview: str | None, revision: int, sampling_audit_id: UUID | None, sampling_state: str | None}`，`stem_preview` 为当前版本题干前 40 字（学生 AI 题的 `guardian_of_student` 视图提供，仍绑定本生、管理员不能绕过监护权限）。`ValidationCheck = {run_no: int, check_code: str, result: str, reason_code: str | None, confidence: float | None, source: Source, checked_version_id: UUID, recomputed_answers: list[{sub_index: int, answer_text: str}] | None}`，`checked_version_id` 为被校验的题目版本，`recomputed_answers` 为程序重算值（仅家长与管理员的审核视图返回，不进入学生答题投影；T021 补，来自 T018、T020 跨任务事项） 使用 docs/07 §12.8 七项枚举。待审核原因包含 `prompt_paused`，抽检按指定已发布版本。

#### 7.5.1 `GET /students/{student_id}/question-reviews`

- 权限 `guardian_of_student` · 页面 `P-P02`、`P-P05`
- 请求 查询 `{queue: Literal["needs_review", "sampling"], subject: Subject | None}` 和分页。响应 `200 Page[QuestionReviewItem]`。家长视图仅列本生 AI 题的待审核或待抽检工作。
- 错误 `VALIDATION_FAILED`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 7.5.2 `GET /students/{student_id}/question-reviews/{question_id}`

- 权限 `guardian_of_student` · 页面 `P-P05`
- 请求 查询 `question_version_id: UUID | None`，默认当前版本。响应 `200 {question: QuestionReviewItem, version: QuestionVersionView, validation: list[ValidationCheck], has_ai_trace: bool}`。包含同题指定版本、待处理原因、最终计算条件和审核用的答案。
- 错误 `AUTH_FORBIDDEN`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 7.5.3 `POST /students/{student_id}/question-reviews/{question_id}/decisions`

- 权限 `guardian_of_student` · 页面 `P-P05`
- 请求 `{revision: int, before_version_id: UUID, action: Literal["approve", "edit", "reject"], content: QuestionEdit | None, reason_code: str | None, review_note: str | None}`。改写须提交完整内容，驳回须写原因。当前待审状态和版本同时核验。
- 响应 `200` 或 `202 {question: QuestionReviewItem, question_review_id: UUID, job: JobRef | None}`。数学题认可或改写后固定内容，开启新一轮全项校验，只有当前内容全部过检且 Prompt 允许发布才进 `verified`。B 阶段语英开放题按审核契约放行。驳回写 `rejected`。审核人与前后版本写入 `question_reviews`。
- 错误 `STATE_CONFLICT`、`CONFLICT_REVISION`、`QUESTION_EDIT_INVALID`。
- 重输密码 否 · 审计 是 · 作业 按需（`question_validation`） · 幂等 `Idempotency-Key` 与当前状态、修订。

#### 7.5.4 `POST /students/{student_id}/question-reviews/{question_id}/sampling-decisions`

- 权限 `guardian_of_student` · 页面 `P-P05`
- 请求 `{revision: int, question_version_id: UUID, sampling_audit_id: UUID | None, state: Literal["passed", "failed"], reason_code: str | None, review_note: str | None}`。抽检绑定该版本的待检记录。使用中发现错误可提交 `failed` 和原因，由服务端登记事件抽检。
- 响应 `200` 或 `202 {question: QuestionReviewItem, sampling_audit_id: UUID, is_prompt_paused: bool, job: JobRef | None}`。判错、下架精确版本、暂停同 Prompt 自动发布和审计同事务提交。资格即时失效，关联作答与报告通过事件重放。允许通过的抽检只更新同版抽检决定。
- 错误 `STATE_CONFLICT`、`CONFLICT_REVISION`、`QUESTION_VERSION_INVALID`。
- 重输密码 否 · 审计 是 · 作业 按需（`evidence_replay`） · 幂等 `Idempotency-Key` 与版本、抽检记录约束。

## 8. 掌握度与知识点浏览（`mastery`、只读 `curriculum`）— T013

### 8.1 教材、知识点与掌握度模型

- `TextbookEdition = {id: UUID, code: str, subject: Subject, publisher: str, approved_year: int, display_name: str}`。`Term = {id: UUID, code: str, textbook_edition_id: UUID, grade: int, term_half: TermHalf, display_name: str}`。`UnitSummary = {id: UUID, code: str, term_id: UUID, unit_type: str, sort_order: int, name: str, catalog_status: str}`。`LessonSummary = {id: UUID, code: str, unit_id: UUID, sort_order: int, name: str, is_optional: bool}`。
- `StudentProgressBand = Literal["needs_practice", "doing_well", "strong"]`。学生视图中 `not_mastered` 和 `weak` 为“需要加油”，`basic` 为“还不错”，`proficient` 为“很棒”。对 `unlearned`、`unassessed` 展示未学或待积累样本，档位为空。
- `KpSummary = {code: str, name: str, subject: Subject, unit_id: UUID | None, lesson_ids: list[UUID], current_published_version_id: UUID, is_optional: bool, is_maybe_not_learned: bool, source: Source, confidence: float | None, progress_band: StudentProgressBand | None}`。`KpText = {name: str, description: str | None, objectives: list[str], core_concepts: list[str], key_points: list[str], difficulties: list[str], common_errors: list[str], methods: list[str]}`。`KpDetail = {point: KpSummary, content: KpText, version_no: int, difficulty: int, importance: int, examples: list[{stem: str, answer: str | None, solution: str | None}], relations: list[KpRelation]}`。`KpRelation = {to_code: str, relation_type: str, sort_order: int, is_maybe_not_learned: bool, transition_note: str | None}`。
- `MasteryState = Literal["unlearned", "unassessed", "not_mastered", "weak", "basic", "proficient"]`。`MasteryRow = {kp_code: str, name: str, status: MasteryState, assessed_status: MasteryState | None, score: int | None, confidence: float, n_valid: int, streak: int, variant_passed: bool, param_version_id: UUID, kp_version_id: UUID, computed_at: datetime | None, as_of: datetime, is_spot_check_needed: bool}`。读取时按教学进度叠加 `unlearned`，无有效样本时以 `unassessed` 表示，缺少实测分数可为空。可信度随 `as_of` 衰减。薄弱排行仅收录已学、置信度达标的 `not_mastered` / `weak`，今日复习知识点选入条件另见 §9。
- `EvidenceLink = {mistake_id: UUID | None, practice_task_id: UUID | None, answer_record_id: UUID | None}`，只包含同生且允许访问的来源。小问引用带所属练习 ID 供 §7.4.1 跳转。`MasteryEvidence = {id: UUID, kp_code: str, source_type: Literal["mistake", "practice"], occurred_at: datetime, sub_index: int, outcome: str, kp_role: Literal["primary", "secondary"], q_difficulty: int, q_type: QuestionType, is_variant: bool, duration_sec: int | None, valid: bool, invalid_reason: str | None, trace_ok: bool, attr_sources: list[AttributeSource], same_day_dup: bool | None, w: float | None, revision: int, link: EvidenceLink}`。`AttributeSource = {attribute: str, source: Source, confidence: float | None, ref_type: str, ref_id: UUID | None}`。权重和同日判重取所选参数版本的计算结果。人工归因和 AI 调用引用由拥有者核对。分数、权重、可信度以及六种状态全部由确定性算法产生。

### 8.2 已发布课程目录

#### 8.2.1 `GET /students/{student_id}/curriculum/catalog`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S06`、`P-S08`、`P-P11`、`P-P17`
- 请求 查询 `{subject: Subject, term_id: UUID | None}`。响应 `200 {term: Term, edition: TextbookEdition, units: list[{unit: UnitSummary, lessons: list[LessonSummary]}], current_unit_id: UUID | None}`。默认本生该科当前册次，册次切换和前置点跳转仅在本生授权教材范围内。按教学顺序返回目录。
- 错误 `CURRICULUM_SCOPE_INVALID`、`NOT_FOUND`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 8.2.2 `GET /students/{student_id}/curriculum/knowledge-points`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S06`、`P-S07`、`P-S08`、`P-P04`、`P-P11`
- 请求 分页和可选筛选 `{subject: Subject, term_id: UUID, unit_id: UUID, lesson_id: UUID, q: str, include_optional: bool}`。响应 `200 Page[KpSummary]`，按教材、单元、知识点顺序和稳定编码排序。搜索已发布名称、目标与关键词。
- 错误 `CURRICULUM_SCOPE_INVALID`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 8.2.3 `GET /students/{student_id}/curriculum/knowledge-points/{kp_code}`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S07`、`P-P08`、`P-P09`
- 请求 路径参数。响应 `200 KpDetail`，读取已发布生效版。前置关系可显示跨册“可能未学过”的提示。自编例题使用独立教学示例内容，与正在作答的题目版本隔离。
- 错误 `NOT_FOUND`、`CURRICULUM_SCOPE_INVALID`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

### 8.3 家长知识点快审

`KpReviewItem = {id: UUID, kind: Literal["ai_draft", "point_version"], unit_id: UUID, proposed_code: str, version_no: int | None, review_status: Literal["pending", "published", "rejected"], draft_payload: KpText, field_confidences: dict[str, float], source: Source, confidence: float | None, revision: int, reviewed_by: UUID | None, reviewed_at: datetime | None, materialized_version_id: UUID | None}`。流转目标为 `kp_drafts` 或知识点待审版本，对后者核对知识点主行修订及待审版本 ID。候选限定在本生的当期教材范围，审定后发布的是共享教材内容。系统草拟的调用原文和目录变更由管理端处理。

#### 8.3.1 `GET /students/{student_id}/curriculum/reviews`

- 权限 `guardian_of_student` · 页面 `P-P02`、`P-P06`
- 请求 查询 `{subject: Subject | None, review_status: Literal["pending", "published", "rejected"] = "pending"}` 和分页。响应 `200 Page[KpReviewItem]`，带审核前的文本、来源、各字段置信度及审核结果。
- 错误 `CURRICULUM_SCOPE_INVALID`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 8.3.2 `POST /students/{student_id}/curriculum/reviews/{review_id}/decisions`

- 权限 `guardian_of_student` · 页面 `P-P06`
- 请求 `{kind: Literal["ai_draft", "point_version"], revision: int, review_action: Literal["approve", "modify_approve", "reject"], revised_payload: KpText | None, review_note: str | None}`。轻量修改限定 `KpText` 字段，改后通过须提供修订文本，驳回写明原因。
- 响应 `200 KpReviewItem`。保存候选前后版本和审核人、时间，事务内与管理员入口共用行锁和修订。发布后才开放给选题和诊断。对影响计算的发布按 docs/07 §10.15 发事件。
- 错误 `CURRICULUM_SCOPE_INVALID`、`CONFLICT_REVISION`、`STATE_CONFLICT`。
- 重输密码 否 · 审计 是 · 作业 否 · 幂等 相同状态同意图去重，修订不同重新读取。

### 8.4 家长掌握度列表、证据及历史

#### 8.4.1 `GET /students/{student_id}/mastery`

- 权限 `guardian_of_student` · 页面 `P-P01`、`P-P07`、`P-P08`
- 请求 可选筛选 `{subject: Subject, term_id: UUID, unit_id: UUID, status: list[MasteryState], score_min: int, score_max: int, confidence_min: float, confidence_max: float, weak_only: bool}` 和分页。
- 响应 `200 Page[MasteryRow]`。常规列表含已发布且尚未评估的知识点，薄弱排序按分数、可信度与稳定编码，教学状态过滤在合成显示状态后执行。
- 错误 `CURRICULUM_SCOPE_INVALID`、`VALIDATION_FAILED`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 8.4.2 `GET /students/{student_id}/mastery/{kp_code}`

- 权限 `guardian_of_student` · 页面 `P-P08`、`P-P09`、`P-P22`
- 请求 路径参数。响应 `200 {mastery: MasteryRow, factors: list[MasteryFactor]}`。`MasteryFactor = {factor_no: int, usage: list[str], applicability: Literal["active", "record_only", "deferred"], value: JsonValue | None, evidence_ids: list[UUID], links: list[EvidenceLink]}`。值和适用性按下表，证据 ID 供 §8.4.3、§8.4.4 查看。
- 错误 `NOT_FOUND`、`CURRICULUM_SCOPE_INVALID`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

| factor_no | A 阶段的掌握度依据（docs/11 §6） |
| --- | --- |
| 1 | 历史及最近 30 天正确率，显示统计分母和证据范围 |
| 2 | 连续独立正确次数 `streak`，用于状态门槛与 FSRS |
| 3 | 有效错误次数、重复错题组和来源，错误动作独立记证据 |
| 4 | 各证据的题目难度及 BKT 难度档 |
| 5 | `duration_sec`，用途 `record_only` |
| 6 | 独立、提示级别、看答案等作答方式及该证据有效权重 |
| 7 | 变式记录与 `variant_passed` |
| 8 | 综合题分配标 `deferred`，A 阶段仍有主/次证据标注 |
| 9 | 距上次作答天数、相关错题下次复习日期 |
| 10 | 前置知识点及各自状态，前置缺失诊断标 `deferred` |
| 11 | `n_valid`、可信度值和置信等级 |

#### 8.4.3 `GET /students/{student_id}/mastery/{kp_code}/evidence`

- 权限 `guardian_of_student` · 页面 `P-P09`
- 请求 查询 `{param_version_id: UUID | None, evidence_id: UUID | None, valid: bool | None}` 和分页。响应 `200 Page[MasteryEvidence]`，按证据时间和同时间排序键返回。指定 ID 时校验其知识点归属。
- 错误 `AUTH_FORBIDDEN`、`NOT_FOUND`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 8.4.4 `GET /students/{student_id}/mastery/{kp_code}/history`

- 权限 `guardian_of_student` · 页面 `P-P09`
- 请求 查询 `{param_version_id: UUID | None, from_date: date | None, to_date: date | None}` 和分页。
- 响应 `200 {items: list[MasterySnapshot], next_cursor: str | None, parameter_versions: list[{id: UUID, version: str, activated_at: datetime | None}], knowledge_point_versions: list[{id: UUID, version_no: int, published_at: datetime}]}`。`MasterySnapshot = {seq: int, occurred_at: datetime, evidence_id: UUID, param_version_id: UUID, kp_version_id: UUID, score: int, assessed_status: MasteryState, n_valid: int, n_eff: float, same_day_dup: bool, w: float}`。
- 错误 `NOT_FOUND`、`VALIDATION_FAILED`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。版本标线按参数 `activated_at` 和教材服务的版本发布时间生成，教材版本用已发布版 `reviewed_at` 投影，曲线点按 `evidence_id` 下钻。游标绑定所选版本及其序列摘要，发生重放时重新从首段获取。

#### 8.4.5 `POST /students/{student_id}/mastery/{kp_code}/evidence/{evidence_id}/corrections`

- 权限 `guardian_of_student` · 页面 `P-P09`、`P-S03`、`P-P20`
- 请求 `{revision: int, source_revision: int, kp_links: list[KpLinkInput], reason: str}`。修改证据所属小问主/次知识点，须校验已发布范围、同生原记录、原记录修订和证据修订。
- 响应 `200` 或 `202 {affected_kp_codes: list[str], job: JobRef | None}`。更正从源错题或作答服务生效，按原发生时间迁移证据，并记录 `mastery_corrections`。改判由 §7.4.2 处理，掌握度输出由重放产生。
- 错误 `CURRICULUM_SCOPE_INVALID`、`STATE_CONFLICT`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 是 · 作业 按需（`evidence_replay`） · 幂等 `Idempotency-Key` 与源、证据修订及同值更正。

### 8.5 图谱和热力图（V1.1）

#### 8.5.1 `GET /students/{student_id}/curriculum/knowledge-point-graph`（V1.1）

- 权限 `guardian_of_student` · 页面 `P-P21`
- 请求 查询 `{subject: Subject, term_id: UUID | None, unit_id: UUID | None}`。响应 `200 {nodes: list[KpSummary], edges: list[{from_code: str, to_code: str, relation_type: str, is_maybe_not_learned: bool}]}`。按所选范围取有限子图，相关前置点可以打开 §8.2.3。
- 错误 `FEATURE_UNAVAILABLE`、`CURRICULUM_SCOPE_INVALID`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 8.5.2 `GET /students/{student_id}/mastery-heatmap`（V1.1）

- 权限 `guardian_of_student` · 页面 `P-P22`
- 请求 查询 `{subject: Subject, term_id: UUID | None, unit_id: UUID | None}`。响应 `200 {as_of: datetime, units: list[{unit: UnitSummary, cells: list[MasteryRow]}]}`，单元格按 `kp_code` 去详情。
- 错误 `FEATURE_UNAVAILABLE`、`CURRICULUM_SCOPE_INVALID`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读.

## 9. 复习（`review`）— T013

### 9.1 清单模型（docs/07 §9、docs/11 §9）

- `ReviewItemStatus = Literal["pending", "started", "completed", "invalidated"]`。`ReviewInvalidReason = Literal["mistake_inactive", "not_due", "kp_not_weak", "kp_unlearned", "no_questions_available"]`。
- `DailyReviewList = {id: UUID, list_date: date, param_version_id: UUID, item_total: int, generated_at: datetime}`。`DailyReviewItem = {id: UUID, list_id: UUID, position: int, item_type: Literal["mistake", "knowledge_point"], mistake_id: UUID | None, kp_code: str | None, basis: ReviewBasis, status: ReviewItemStatus, practice_task_id: UUID | None, started_at: datetime | None, completed_at: datetime | None, invalidated_at: datetime | None, invalid_reason: ReviewInvalidReason | None, revision: int}`。`ReviewBasis` 按项类型使用 `{due_date: date}` 或 `{score: int, status: MasteryState, confidence: float}`，学生显示使用简版状态与选入原因，数值用于家长视图。
- `Completion = {completed_count: int, due_count: int, invalidated_count: int, completion_rate: float | None, link: Drilldown | None}`。`link` 仅仪表盘 §10.2.2 的 `daily_review`、`daily_consolidation` 填写：复习卡为 `target=daily_reviews`，巩固卡为 `target=practice_history` 且 `filters` 含 `source=daily_consolidation`（T021 补，对齐 `Drilldown.target` 四个取值，来自 T019 审核 P2-1）。分母为清单总项数扣除失效项。零分母时比率为空。A 阶段每日巩固练习另按 `practice_tasks.source="daily_consolidation"` 领取，两个模块分别完成。

### 9.2 今日复习与历史清单

#### 9.2.1 `GET /students/{student_id}/daily-reviews/today`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S01`、`P-S14`、`P-P01`、`P-P07`
- 请求 查询 `{list_date: date | None, include_settled: bool = False}` 和分页，`list_date` 默认上海当日。响应 `200 {list: DailyReviewList | None, items: list[DailyReviewItem], next_cursor: str | None, completion: Completion}`。未生成时 `list=null`，界面显示待生成。默认仅列 `pending` 与 `started`，指定 `include_settled=true` 可查当日或历史的完成和失效明细。
- 错误 `CSRF_FAILED`、`VALIDATION_FAILED`。未来日期使用 V1.1 的学习计划入口。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 当日 GET **有写库副作用**，将已失去入选条件的 `pending` 转 `invalidated`，按同一次核对后的数据返回和计数。筛选及分页在核对后应用。历史日期只读。

当日读通过同生作用域核查清单现存项，按 `pending` 与修订条件锁定后逐项落状态，已开始项按结算规则处理。响应禁缓存，客户端显式请求，避免链接预抓取或 Service Worker 预缓存。此入口带 `X-CSRF-Protection: 1`。浏览器发送 `Origin` 时核对本站，省略时以 `Sec-Fetch-Site: same-origin` 证明请求来自本站，缺少 Fetch Metadata 时以可用且同源的 `Referer` 核验。无法证明同源则拒绝。家长仪表盘用同一资格投影计算进度，状态落库仍由清单读取和开始动作执行。

#### 9.2.2 `POST /students/{student_id}/daily-review-items/{item_id}/starts`

- 权限 `student_self` · 页面 `P-S14`
- 请求 `{revision: int}`。只允许开始当前清单项。按当前卡片或教学状态重新核验未开始项。失效时持久化失效原因并提示刷新。已开始项复用已有组题任务。
- 响应 `200 / 201 / 202 {item: DailyReviewItem, practice: PracticeSummary, job: JobRef | None}`。锁定当前清单项，创建或复用 `daily_review` 练习，写 `practice_task_id` 和 `started_at` 后开放答题入口。可重做的原错题直接绑定确认版题位，或经可用题库和生成组题。薄弱知识点按已学状态选题。
- 错误 `REVIEW_ITEM_UNAVAILABLE`（带 `invalid_reason`）、`CONFLICT_REVISION`、`PRACTICE_EXPIRED`、`STATE_CONFLICT`。
- 重输密码 否 · 审计 否 · 作业 按需（`practice_preparation`） · 幂等 `Idempotency-Key` 加清单项锁与任务绑定。

**完成规则。** 今日有效复习日志写出即结算同卡片清单项，包括从其他任务完成的复习。知识点项在关联任务进入 `grading`、`graded` 或 `awaiting_manual` 时结算。已开始而组卷取消的项通过 `TaskCancelled` 标 `no_questions_available`，从分母移除。作答超时按 §7 结算。今日清单生成后份数固定，新到期或变薄的项在下一日重新评估。前端按 `completed` 移出活动列表。

### 9.3 个性化每日清单和学习计划（V1.1）

`LearningPlanDay = {plan_date: date, daily_study_limit_minutes: int | None, items: list[LearningPlanItem], completion: Completion}`。`LearningPlanItem = {id: UUID, position: int, item_type: Literal["mistake", "knowledge_point", "daily_consolidation", "targeted_practice"], status: Literal["pending", "started", "completed", "deferred", "skipped", "invalidated"], estimated_minutes: int, actual_duration_sec: int | None, basis: SelectionBasis, kp_codes: list[str], deferred_to: date | None, is_priority_override: bool, practice_task_id: UUID | None, revision: int}`。预算外顺延项次日重排，标明高优先级的超额项。

#### 9.3.1 `GET /students/{student_id}/learning-plans`（V1.1）

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S15`、`P-P25`
- 请求 查询 `{from_date: date | None, to_date: date | None}` 和分页。默认学生读当天，家长最多取未来一周，前端按日呈现。响应 `200 Page[LearningPlanDay]`，包括顺延标记、每项依据和完成率。家长按依据打开 §7.2.2 布置练习。
- 错误 `FEATURE_UNAVAILABLE`、`VALIDATION_FAILED`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 9.3.2 `POST /students/{student_id}/learning-plan-items/{item_id}/starts`（V1.1）

- 权限 `student_self` · 页面 `P-S15`、`P-P25`（跳转学生答题入口）
- 请求 `{revision: int}`。响应 `200 / 201 / 202 {item: LearningPlanItem, practice: PracticeSummary, job: JobRef | None}`，本人领取当前应做项，顺延、跳过和已完成项返回当前状态。
- 错误 `FEATURE_UNAVAILABLE`、`REVIEW_ITEM_UNAVAILABLE`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 否 · 作业 按需（`practice_preparation`） · 幂等 `Idempotency-Key` 和清单项绑定。

## 10. 报告（`reports`）— T013

### 10.1 仪表盘、诊断和报告模型（docs/07 §13）

- `Drilldown = {target: Literal["mistakes", "mastery", "practice_history", "daily_reviews"], filters: JsonValue}`。按 `target` 分别校验 §6.5.1、§8.4.1、§7.2.1、§9.2.1 的查询模型，结果页链接另由同生证据生成。所有链接使用本站固定目的地。
- `Metric = {value: float | None, numerator: int | None, denominator: int | None, link: Drilldown | None}`。`Dashboard = {subject: Subject, as_of: datetime, from_date: date, to_date: date, mastery_rate: Metric, mistakes: list[TrendPoint], accuracy: list[TrendPoint], study_time: list[TrendPoint], repeated_mistakes: list[{mistake: MistakeSummary, link: Drilldown}], weak_points: list[MasteryRow], causes: list[{cause_code: CauseCode, count: int, link: Drilldown}], daily_review: Completion, daily_consolidation: Completion, latest_recommendations: list[Diagnosis], learning_goals: list[GoalView] | None}`。`TrendPoint = {from_date: date, to_date: date, metric: Metric}`。日期区间为上海当天起、截止日期不含。学习时间取有效小问 `duration_sec`，按 `answer_record_id` 去重，复习作答只汇总一次。掌握率以本范围已学已评估知识点中 `basic` 与 `proficient` 的占比呈现，分母随响应返回。薄弱点用 §8 的门槛。两个 A 阶段任务完成率分别计算。每日巩固分母为该科当日的有效派发数，完成以已交卷为准，复习分母按 §9.1。V1.1 按个性化清单与同源学习目标统计。
- `Diagnosis = {id: UUID, kp_code: str | None, finding_kind: Literal["finding", "recommendation"], certainty: Literal["fact", "hypothesis", "pending_confirmation"], body: str, source: Source, confidence: float | None, evidence: list[DiagnosisEvidence], action: LearningAction | None}`。`DiagnosisEvidence = {source_revision: int, link: EvidenceLink}`。`LearningAction = {action_kind: Literal["start_practice", "print"], action_config: PracticeConfig | PrintSelection}`，按动作判别并重验范围。报告或诊断中每条可显示的结论都有同生的有效证据引用。已发布报告的证据快照与引用版本保留，后续更正标 `data_changed_at`。
- `ReportSummary = {id: UUID, report_kind: str, subject: Subject, period_start_at: datetime, period_end_at: datetime, report_version_no: int, supersedes_report_id: UUID | None, state: Literal["queued", "running", "succeeded", "failed", "cancelled"], publication_state: Literal["draft", "published_stats", "published_complete"], first_published_at: datetime | None, data_changed_at: datetime | None}`。`ParentReport = {report: ReportSummary, stats_snapshot: ReportStats | None, stats_rule_version: str | None, diagnoses: list[Diagnosis], has_ai_trace: bool}`。`ReportStats` 以 `Dashboard` 的统计组件表示周期任务完成、学时、正确率与掌握度变化和主要错因，另带 `{new_mistake_ids: list[UUID], consolidated_mistake_ids: list[UUID], repeated_mistake_ids: list[UUID]}`。已发布版读冻结的统计快照。学生列表和详情的来源、置信度取该版学生文本的来源记录。
- `StudentReport = {id: UUID, subject: Subject, period_start_at: datetime, period_end_at: datetime, first_published_at: datetime, student_text: str, source: Source, confidence: float | None}`。学生列表仅含日期、学科和可读 ID。正文通过适龄词表，数据不足或模型异常时可用确定性模板。

### 10.2 家长首页、待办、仪表盘与诊断

#### 10.2.1 `GET /students/{student_id}/todo-summary`

- 权限 `guardian_of_student` · 页面 `P-P01`、`P-P02`
- 请求 路径参数。响应 `200 {recognition_items: int, awaiting_auth_tasks: int, blocked_pii_tasks: int, failed_tasks: int, question_reviews: int, sampling_audits: int, knowledge_point_reviews: int, cancelled_practice_tasks: int, as_of: datetime}`。按当前作用域临时聚合，任务类计数和候选题数分别展示，避免按同一作业与其子题重复计数。`recognition_items` 只计 `ready_to_confirm` 与 `pending_review` 的候选，不含 `unrecognizable`（无法识别的候选按图片计入 `failed_tasks` 所属任务，不重复计数）；首页徽标由“是否存在待处理项”派生，图片任务数与候选数分开显示（T021 补，来自 T018 跨任务事项）。教材快审范围与 §8.3.1 一致。
- 错误 共用错误。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 10.2.2 `GET /students/{student_id}/dashboard`

- 权限 `guardian_of_student` · 页面 `P-P01`、`P-P07`、`P-P26`
- 请求 查询 `{subject: Subject, from_date: date | None, to_date: date | None, granularity: Literal["day", "week"] = "day"}`。响应 `200 Dashboard`，日或周明细携带与聚合相同的筛选。薄弱知识点可直接去 §8.4.2，学习时间和任务完成率分别下钻到练习或清单的同日记录。
- 错误 `VALIDATION_FAILED`、`CURRICULUM_SCOPE_INVALID`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 10.2.3 `GET /students/{student_id}/diagnoses`

- 权限 `guardian_of_student` · 页面 `P-P10`
- 请求 查询 `{kp_code: str | None, certainty: Literal["fact", "hypothesis", "pending_confirmation"] | None}` 和分页。响应 `200 Page[Diagnosis]`，独立诊断取当前有效版本，按最近写入和 ID 倒序。
- 错误 `CURRICULUM_SCOPE_INVALID`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

### 10.3 周报、学生版与重生成

#### 10.3.1 `GET /students/{student_id}/reports`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S10`、`P-P14`、`P-P24`
- 请求 可选查询 `{subject: Subject, report_kind: str, from_date: date, to_date: date, include_history: bool}` 和分页。A 阶段 `report_kind=weekly`，默认每周期的最新可读版本，按周期和版本倒序。
- 响应 `200 Page[ReportSummary]`（监护人），学生返回 `Page[{id: UUID, subject: Subject, period_start_at: datetime, period_end_at: datetime, first_published_at: datetime}]`。学生视图只取已有适龄正文的发布版本。监护人可查历史版本和数据已变更标志。
- 错误 `VALIDATION_FAILED`、`FEATURE_UNAVAILABLE`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 10.3.2 `GET /students/{student_id}/reports/{report_id}`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S10`、`P-P15`、`P-P24`
- 请求 查询 `view: Literal["student", "parent"] | None`，默认按角色。响应 `200 StudentReport` 或 `200 ParentReport`。家长可请求学生版预览。报告中的练习或打印链接对应 §7.2.2、§11.2，AI 追溯走 §12.3。
- 错误 `REPORT_NOT_PUBLISHED`、`AUTH_FORBIDDEN`。学生分支仅返回已发布的适龄文本及来源信息，家长在生成中可按发布态展示统计版或进度。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 10.3.3 `POST /students/{student_id}/reports`

- 权限 `guardian_of_student` · 页面 `P-P14`、`P-P15`
- 请求 `{report_kind: Literal["weekly"], subject: Subject, period_start_at: datetime, supersedes_report_id: UUID | None}`，起点须为上海自然周边界，截止时点由服务端推导。重生成目标必须是同学生、同学科、同报告周期的最新可更正版本。
- 响应 `202 {report: ReportSummary, job: JobRef}`。创建按周期有序的新报告版本。定时周报取家长设置，手动请求去重。少样本直接发布统计版。模型失败时可先发布统计与规则建议，后续补全使用已固定且仍有效的快照。历史更正保留旧报告及其证据并打数据已更新标志。
- 错误 `REPORT_PERIOD_INVALID`、`STATE_CONFLICT`、`AUTH_FORBIDDEN`。
- 重输密码 否 · 审计 否 · 作业 是（`report`） · 幂等 `Idempotency-Key` 及同一周期版本与任务唯一约束。

### 10.4 学习画像与扩展报告（V1.1）

#### 10.4.1 `GET /students/{student_id}/learning-profile`（V1.1）

- 权限 `guardian_of_student` · 页面 `P-P23`
- 请求 查询 `{subject: Subject, term_id: UUID | None}`。响应 `200 {overview: Dashboard, units: list[{unit_id: UUID, mastery_rate: Metric}], metrics: list[ProfileMetric], diagnoses: list[Diagnosis]}`。
- `ProfileMetric = {key: Literal["efficiency", "stability", "transfer"], status: Literal["available", "insufficient_data"], value: float | None, rule_version: str, from_date: date, to_date: date, sample_count: int, links: list[EvidenceLink]}`。三项公式、样本门槛和时间窗按 docs/11 §10.3，样本不足时为空并说明数据不足。效率和稳定性取近 14 天，迁移能力取近 60 天，分母口径待用户在启用前确认。
- 错误 `FEATURE_UNAVAILABLE`、`CURRICULUM_SCOPE_INVALID`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 10.4.2 `POST /students/{student_id}/report-requests`（V1.1）

- 权限 `guardian_of_student` · 页面 `P-P24`
- 请求 `{report_kind: Literal["daily", "monthly", "unit", "subject"], subject: Subject, period_start_at: datetime, period_end_at: datetime | None, unit_id: UUID | None, supersedes_report_id: UUID | None}`，按报告类型校验周期、学科和单元归属。
- 响应 `202 {report: ReportSummary, job: JobRef}`，沿用统计、证据、发布与旧版保留规则。列表和详情通过 §10.3.1～§10.3.2 读取。
- 错误 `FEATURE_UNAVAILABLE`、`REPORT_PERIOD_INVALID`、`CURRICULUM_SCOPE_INVALID`、`STATE_CONFLICT`。
- 重输密码 否 · 审计 否 · 作业 是（`report`） · 幂等 `Idempotency-Key`。

## 11. 打印（`printing`）— T013

### 11.1 题源与版式模型（docs/07 §14）

- `PrintSelection = {kp_codes: list[str] | None, mistake_ids: list[UUID] | None, practice_task_id: UUID | None, subject: Subject | None}`。`PrintSource = {question_version_id: UUID | None, mistake_id: UUID | None, mistake_content_revision: int | None, print_mode: PrintMode}`，题目版和错题恰填一类，错题必带内容修订。`PrintMode = Literal["reflow_text", "cropped_image"]`。题库题总为重排，原错题裁剪模式只用已遮挡题目区域。
- `PrintCandidate = {item: PrintSource, question_id: UUID | None, question_type: QuestionType, stem: str, figures: list[FileRef], is_eligible: bool, invalid_reason_code: str | None, confirm_mistake_id: UUID | None, source: Source, confidence: float | None}`。`source` 映射题目版本或错题题文来源。
- `PrintInput = {title: str, paper_day: date, has_answer_sheet: bool, calculation_space_mm: int, word_problem_space_mm: int, render_mode: PrintMode, items: list[PrintSource]}`。题号按请求顺序生成，留白范围使用 A4 版式参数，题单须非空。
- `PrintJobState = Literal["draft", "queued", "running", "publishing", "succeeded", "failed", "cancelled"]`。`PrintView = {id: UUID, state: PrintJobState, title: str, paper_day: date, has_answer_sheet: bool, calculation_space_mm: int, word_problem_space_mm: int, render_mode: PrintMode, layout_version: str, revision: int, items: list[PrintItem], artifact_ready: bool, render_kind: Literal["pdf", "raster_pdf"] | None, error_code: str | None}`。`PrintItem = {id: UUID, position_no: int, source: PrintSource, preview: PrintCandidate, invalidated_at: datetime | None, invalid_reason_code: str | None}`。失效项保留题号和原因，便于替换。

选择题源时检查题库或 AI 题的当前 `verified` 最终版、最近一轮对应内容和公共题库原版。原错题须 `active` / `mastered` 且 `is_parent_confirmed=true`、`confirmed_content_revision=content_revision`。练习回流题按关联的 `source_question_version_id` 当前资格判定。未家长确认和已撤销的候选均置灰。公开题在学生题库中的同生复用版本由 `generation` 服务提供，接口以该版本引用题源。渲染前、发布前、签发令牌和下载时均再次检查资格，保证旧版工件在题源失效后立即停用。

### 11.2 组卷、预览、渲染与下载

#### 11.2.1 `GET /students/{student_id}/print-candidates`

- 权限 `guardian_of_student` · 页面 `P-P12`、`P-P15`
- 请求 `PrintSelection` 中可用条件及 `source_type: Literal["question", "mistake"] | None`、分页。响应 `200 Page[PrintCandidate]`。可按已选练习、知识点或错题范围查询，未确认的原错题带补确认入口。
- 错误 `CURRICULUM_SCOPE_INVALID`、`AUTH_FORBIDDEN`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 11.2.1A `GET /students/{student_id}/print-jobs`

- 权限 `guardian_of_student` · 页面 `P-P12`
- 请求 查询 `{state: list[PrintJobState] | None}` 和分页。响应 `200 Page[{id: UUID, state: PrintJobState, title: str, paper_day: date, item_count: int, artifact_ready: bool, revision: int, updated_at: datetime}]`，按 `updated_at` 和 ID 倒序，只列本生任务。用于组卷页续编未完成的 `draft` 和查看历史打印卷，详情仍取 §11.2.3（T021 补，来自 T019 跨任务事项 1）。
- 错误 `AUTH_FORBIDDEN`、`VALIDATION_FAILED`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 11.2.2 `POST /students/{student_id}/print-jobs`

- 权限 `guardian_of_student` · 页面 `P-P12`、`P-P15`
- 请求 `PrintInput`。验证每道题的资格、题面修订、图件和版式范围。
- 响应 `201 PrintView`，创建 `draft` 题单。错误 `PRINT_SOURCE_INVALID`（`detail` 列出题号、分类、可补确认的错题 ID）、`PRINT_LAYOUT_INVALID`。
- 重输密码 否 · 审计 否 · 作业 否（草稿） · 幂等 `Idempotency-Key`。

#### 11.2.3 `GET /students/{student_id}/print-jobs/{print_job_id}`

- 权限 `guardian_of_student` · 页面 `P-P12`、`P-P13`
- 请求 路径参数。响应 `200 PrintView`，按当前版本和选题资格返回 A4 预览数据、排版参数、配图及待替换项。失败或超时保留题单。降级为 `raster_pdf` 时建议核对版式。
- 错误 `AUTH_FORBIDDEN`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 11.2.4 `PATCH /students/{student_id}/print-jobs/{print_job_id}`

- 权限 `guardian_of_student` · 页面 `P-P12`、`P-P13`
- 请求 `{revision: int, worksheet: PrintInput}`。题单有序整体替换。编辑前对仍选中的原题源复核资格。
- 响应 `200 PrintView`。变更推进当前 `revision`，旧工件和授权因当前修订不符失效。若旧尝试仍在运行，以同一作业的修订和栅栏阻止其发布，变更后当前版进入草稿。
- 错误 `PRINT_SOURCE_INVALID`、`PRINT_LAYOUT_INVALID`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 `revision` 与同值比较。

#### 11.2.5 `POST /students/{student_id}/print-jobs/{print_job_id}/renders`

- 权限 `guardian_of_student` · 页面 `P-P13`
- 请求 `{revision: int}`，按当前修订检查题源和版式，渲染失败可对同题单重试。
- 响应 `202 {print_job: PrintView, job: JobRef}`。当前修订已有就绪且合资格工件时返回 `200`。固定版式和题单摘要，提交渲染使用两阶段发布。前端轮询 `print` 直到 `artifact_ready=true`。
- 错误 `CONFLICT_REVISION`、`PRINT_SOURCE_INVALID`、`PRINT_LAYOUT_INVALID`。渲染失败与超时在作业结果返回 `PRINT_RENDER_FAILED` 或 `JOB_TIMEOUT`。
- 重输密码 否 · 审计 否 · 作业 按需（`print`） · 幂等 `Idempotency-Key` 和当前组卷修订。同版进行中的渲染复用已有作业，一个尝试只发布一份工件。

#### 11.2.6 `POST /students/{student_id}/print-jobs/{print_job_id}/download-tokens`

- 权限 `guardian_of_student` · 页面 `P-P13`
- 请求 `{revision: int}`。再次验证当前版、作业成功、工件就绪、题单摘要与题源。
- 响应 `201 {download_url: str, expires_at: datetime}`。签发链接片段携带随机令牌，服务端只存摘要。使用 `kind=print_download`，`file_id` 对应 `download_tokens.id`。客户端按 §4.2 请求并接收 PDF。
- 错误 `FILE_NOT_READY`、`PRINT_SOURCE_INVALID`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 是 · 作业 否 · 幂等 每次成功签发一个限时凭证，网络重试可重新签发，继续引用同一就绪工件。

**工件发布。** 只有发布尝试、当前组卷修订和题单摘要都匹配，才返回就绪标志。文件先以尝试隔离路径渲染并写 `publishing`，确认移动到最终位置后才将该工件状态置为 `artifact_ready`。同一资格规则用于候选、预览、渲染、发布和下载，异步标记滞后时仍以请求当时的资格为准。

## 12. 家长设置、图片授权与单记录 AI 追溯 — T013

### 12.1 家长设置

`StudentSettings = {is_auto_confirm_high_conf: bool, is_student_confirm_allowed: bool, weekly_report_weekday: int, weekly_report_minute_of_day: int, daily_study_limit_minutes: int | None, is_forget_reminder_enabled: bool, revision: int}`。默认两个确认开关均为关闭，周报为上海时间周日 20:00。每日时间预算和遗忘提醒在 V1.1 开放。

#### 12.1.1 `GET /students/{student_id}/settings`

- 权限 `guardian_of_student` · 页面 `P-P19`
- 请求 路径参数。响应 `200 StudentSettings`。
- 错误 共用错误。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 12.1.2 `PATCH /students/{student_id}/settings`

- 权限 `guardian_of_student` · 页面 `P-P19`
- 请求 `{revision: int, is_auto_confirm_high_conf: bool, is_student_confirm_allowed: bool, weekly_report_weekday: int, weekly_report_minute_of_day: int, daily_study_limit_minutes: int | None, is_forget_reminder_enabled: bool}`。只交要改的字段与修订，星期 1～7、分钟 0～1439、每日上限 5～240 或为空。
- 响应 `200 StudentSettings`。排队识别在确认事务内读取最新开关。家长已核对的当前版本保留原确认结果。
- 错误 `CONFLICT_REVISION`、`VALIDATION_FAILED`、`FEATURE_UNAVAILABLE`。
- 重输密码 否 · 审计 是 · 作业 否 · 幂等 `revision` 与同值比较。

### 12.2 儿童隐私同意书与第三方图片授权

- `ConsentVersion = {id: UUID, version_no: str, title: str, body_markdown: str, body_sha256: str, published_at: datetime}`。`ConsentRecord = {id: UUID, consent_version_id: UUID, seq_no: int, action: Literal["granted", "revoked"], is_latest: bool, acted_at: datetime}`。
- `ImageConsentView = {vendor_id: UUID, vendor_code: str, display_name: str, purpose_summary: str, service_region: str, is_enabled: bool, list_version: int, is_granted: bool, version: int | None, consent_version_id: UUID | None, changed_at: datetime | None}`。授权行尚未创建时 `is_granted=false` 且 `version=null`。家长只看到厂商的公开说明、启用与授权信息。
- `ImageConsentChange = {vendor_id: UUID, consent_version_id: UUID, version: int, action: Literal["granted", "revoked"], acted_at: datetime}`。

#### 12.2.1 `GET /students/{student_id}/privacy`

- 权限 `guardian_of_student` · 页面 `P-P18`
- 请求 路径参数。响应 `200 {consent_version: ConsentVersion, latest_consent: ConsentRecord | None, vendors: list[ImageConsentView]}`。返回当前启用厂商及本生有历史授权的厂商。禁用厂商可查看或撤回既有授权。
- 错误 共用错误。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 12.2.2 `GET /students/{student_id}/privacy-consents`

- 权限 `guardian_of_student` · 页面 `P-P18`
- 请求 分页。响应 `200 Page[ConsentRecord]`，按 `seq_no` 倒序。
- 错误 共用错误。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 12.2.3 `POST /students/{student_id}/privacy-consents`

- 权限 `guardian_of_student` · 页面 `P-P18`
- 请求 `{consent_version_id: UUID, action: Literal["granted", "revoked"], seq_no: int, current_password: SecretStr | None}`，`seq_no` 必须是此前读取的当前序号。签署选现行条款，撤回关联最近生效的签署版本。
- 响应 `201 ConsentRecord`。锁定该生同意书当前态，追加历史并推进最新序号。儿童隐私同意撤回后阻止新的学习内容处理、识别和外发，保留监护人的隐私设置和管理员受控的数据权利入口。在同一事务按固定顺序锁定该生的有效图片授权行并撤回，待发送作业即时读到变化。重新签署后由家长按厂商重新授权。
- 错误 `CONSENT_VERSION_STALE`、`REAUTH_REQUIRED`、`CONFLICT_REVISION`、`STATE_CONFLICT`。
- 重输密码 是 · 审计 是 · 作业 否 · 幂等 同生单调 `seq_no`，可用 `Idempotency-Key` 重放且每次重验密码。

#### 12.2.4 `PUT /students/{student_id}/image-consents/{vendor_id}`

- 权限 `guardian_of_student` · 页面 `P-P18`
- 请求 `{is_granted: bool, version: int | None, list_version: int, consent_version_id: UUID, current_password: SecretStr | None}`。`version` 是调用者读取的授权版本，首次为 `null`。`list_version` 与生效同意书版本用于防止按旧说明开启授权。撤回按当前已有授权记录执行，不因厂商停用而失效。
- 响应 `200 ImageConsentView`。先校验密码，再**先取 `image_vendor_allowlist` 该清单行锁（`FOR SHARE`，与管理端 AI-15/AI-04 的 `FOR UPDATE` 互斥）并在锁内复核 `list_version`、`is_enabled` 与接收方字段**（首次授权须如此，旧版本回 `CONFLICT_REVISION`；撤回不受清单状态影响），再按同生厂商授权行加锁、推进 `version`、写历史和审计。锁序固定为清单行→授权行（docs/09 §4）。撤回事务追加 `profile.ImageConsentRevoked`，在提交时即生效。已整笔交接的尝试仍有追溯记录，待交接和新重试按当前授权重新核验。授权后的重试须走 §6.3.4。
- 错误 `REAUTH_REQUIRED`、`IMAGE_VENDOR_DISABLED`、`CONSENT_REQUIRED`、`CONSENT_VERSION_STALE`、`CONFLICT_REVISION`。每次开启或撤回使用 §3.2 的密码和限速协议。
- 重输密码 是（开启、撤回均逐次校验） · 审计 是 · 作业 否 · 幂等 按 `version`、现行值和同一撤回动作处理，同一已生效状态的重传不重复记流水。

#### 12.2.5 `GET /students/{student_id}/image-consents/{vendor_id}/history`

- 权限 `guardian_of_student` · 页面 `P-P18`
- 请求 分页。响应 `200 Page[ImageConsentChange]`，仅返回当前学生、指定厂商的签署与撤回历史。
- 错误 `AUTH_FORBIDDEN`。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

**厂商清单写入交给 §16。** 新增、修改、启用、停用与核实均由管理员在 P-A09 操作（§16.4 的 `/admin/ai/image-vendors` 及该条的 `/admin/ai/image-vendors/{vendor_code}` 和 `/admin/ai/image-vendors/{vendor_code}/verification`）。每次提交体都要有 `current_password`，服务端先校验，漏传或错误返回 `REAUTH_REQUIRED` 并审计，成功时写清单版本。P-P18 的授权写入及以上只读视图共用 §16 所维护的厂商记录。

### 12.3 家长单记录 AI 追溯（docs/07 §11.6～§11.7）

`TraceRecordKind = Literal["recognition_item", "mistake", "question_version", "report", "diagnosis", "answer_record"]`。识别条目可溯源到所属识别任务及字段复核调用。错题可溯及录入、知识点和错因所绑定的调用及人工修正。题目按不可变版本绑定生成、审题和人工审核。报告按该版报告和它的诊断条目查找精确调用。单条诊断及小问作答仅能追溯本条关联的解释、已记录的辅助判分或步骤诊断调用。所有者先验证同生业务记录存在，再返回属于该记录的调用及同一有据可查的调用链。调用查询同时绑定 `student_id` 与已获授权的调用集合。系统知识点草拟的原文和跨记录调用日志在管理端。

`AiTrace = {id: UUID, scene_code: str, provider_code: str, requested_model: str, actual_model: str | None, prompt_version_id: UUID, prompt_version: str, schema_version: str, route_kind: str, attempt_no: int, state: str, sent_at: datetime, elapsed_ms: int | None, request_sha256: str, image_sha256: str | None, image_bytes: int | None, input_tokens: int | None, output_tokens: int | None, cache_read_tokens: int | None, cache_write_tokens: int | None, estimated_cost: Decimal | None, currency: str | None, parsed_result: JsonValue | None, validation_summary: JsonValue | None, confidence: float | None, raw_expires_at: datetime | None, raw_state: RawState, review_history: list[TraceReview]}`。`RawState = Literal["available", "expired", "no_response", "missing"]`。`TraceReview = {reviewed_at: datetime, action: str, from_revision: int | None, to_revision: int | None, field_names: list[str]}`，由业务记录自己的确认、审核或改判版本投影。日期截止前可读取密文原文，截止后即时返回 `expired` 并保留调用元数据。未到期却缺数据时区分 `missing` 并告警。原文过期不改变掌握度证据的追溯有效性。

#### 12.3.1 `GET /students/{student_id}/ai-traces/{record_kind}/{record_id}`

- 权限 `guardian_of_student` · 页面 `P-P04`、`P-P05`、`P-P15`、`P-S03`、`P-P10`、`P-P20`（家长视图）
- 请求 路径参数及分页。响应 `200 Page[AiTrace]`，按实际调用时间和 ID 排序，暴露本记录的解析及校验结果和原文状态。模型生成元数据按具体业务版本提供。
- 错误 `AUTH_FORBIDDEN`。
- 重输密码 否 · 审计 否（仅列调用元数据） · 作业 否 · 幂等 只读。

#### 12.3.2 `GET /students/{student_id}/ai-traces/{record_kind}/{record_id}/{ai_call_id}`

- 权限 `guardian_of_student` · 页面 `P-P04`、`P-P05`、`P-P15`、`P-S03`、`P-P10`、`P-P20`（家长视图）
- 请求 路径参数。响应 `200 {trace: AiTrace, raw_output: str | None}`。到期或无响应时 `raw_output=null`。服务器在权限、绑定和期限检查之后才解密，客户端按纯文本渲染原始输出。
- 错误 `AUTH_FORBIDDEN`。同学生另一业务记录的调用 ID 也返回 403。
- 重输密码 否 · 审计 是（打开单条原文视图，审计仅记引用及结果） · 作业 否 · 幂等 只读，重复查看可以留下独立的访问审计。

### 12.4 与 docs/04 §8 权限矩阵逐条对照

| docs/04 权限条目 | 本章组的路由权限及业务限制 | 管理端对应 |
| --- | --- | --- |
| 初始化向导 | §3.3.5 `public` + 部署者的有效一次性令牌 | 首账号获家长、管理员双角色 |
| 上传错题、手录、写作资料 | §6.2、§6.5.4 `student_self` / `guardian_of_student` | — |
| 确认识别结果入库 | §6.4.3 `guardian_of_student`，学生默认预览和补错因。切换开关后仅 `student_self` 的自传达标题可确认，打印资格由家长补确认 | — |
| 编辑错因、改已入库知识点 | §6.5.5～§6.5.6、§8.4.5，学生只补充错因，家长核对和修改生效属性 | — |
| 做练习、今日复习、上传过程照 | §7.2.4、§7.3 的写端点和 §9.2.2 为 `student_self` | — |
| 作答前查看答案与解析 | §7.2.3 家长可看合资格题参考答案。学生答题视图默认隐去，主动确认后按 §7.3.3 或 §6.5.7 的规则记录 | — |
| 查看过程照及人工改判 | §4.2、§7.4，本人照片可读，改判需 `guardian_of_student` | — |
| 布置练习、组卷、学情与周报 | §7.2.2、§8、§10、§11，家长有布置、打印与学情全视图，学生只取自选练习和学生版周报等适龄视图 | — |
| 审核/改写 AI 题与抽检下架 | §7.5 `guardian_of_student`，限同生题并绑定版本 | 双角色监护人在 §7.5 处理学生题。§15 `admin` 管理公共题库和 Prompt |
| 知识点通过、轻量修改、驳回 | §8.3 `guardian_of_student`，限定教材范围和文本字段 | §14 `admin` |
| 编辑档案和学习目标 | §5.2～§5.3，已建档编辑和目标为 `guardian_of_student`，首次建档为 `parent` | §13 `admin` 负责档案与账号绑定 |
| 同意书签署、按厂商开关 | §5.2.1、§12.2，首次签署与变更均重验本次密码，已有学生须是其监护家长 | §17 管理同意书版本 |
| 单记录 AI 元数据与原文 | §12.3 `guardian_of_student`，双角色家长通过监护关系访问 | §16 `admin` 从管理调用日志进入相应的只读视图 |
| 教材目录、结构与版本管理、题库维护 | 共享教材只读与家长快审在 §8 | §14～§15 `admin` |
| 模型、路由、厂商清单、Prompt、全局调用 | §12.2.1 仅展示授权用途的公开厂商摘要 | §16 `admin`，清单写入须重输密码 |
| 账号管理 | §3 仅本人会话与凭据 | §13 `admin`，保留最后一个管理员 |
| 整档导出和删除 | §4.2 提供该管理员的导出文件下载 | §17 `admin`，创建操作重输密码 |
| 备份还原、审计、同意书版本 | §3.3.1 提供公开维护状态，§12.2 为家长条款与个人签署记录 | §17～§18 `admin`，还原重输密码 |

#### 12.4.1 操作审计（供 docs/07 §10.6 汇总）

| action_code | 对象 | 关联调用 |
| --- | --- | --- |
| `authz_denied`、`reauth_failed` | 对应的路由或请求目标 | §3.2 规定的独立事务 |
| `login`、`login_rate_limited`、`password_change`、`setup_initialize` | 账号或安装单例 | §3.3 |
| `student_profile_create`、`student_profile_update`、`student_term_update`、`student_term_transition` | 学生档案或学期绑定 | §5.2 |
| `learning_goal_create`、`learning_goal_update`、`learning_goal_revoke` | 学习目标 | §5.3 |
| `recognition_confirm`、`recognition_discard`、`recognition_merge`、`recognition_split` | 识别条目 | §6.4 |
| `mistake_create`、`mistake_update`、`mistake_cause_submit`、`mistake_parent_confirm` | 错题 | §6.5 |
| `answer_regrade`、`step_diagnosis_confirm`、`mastery_evidence_correct` | 小问或证据 | §7.4、§8.4.5 |
| `question_review_decide`、`question_sampling_decide`、`prompt_pause` | 学生题或 Prompt | §7.5 |
| `kp_review_decide` | 共享知识点或待审草稿 | §8.3.2 |
| `print_link_issue`、`file_download` | PDF 工件或导出请求 | §11.2.6、§4.2 |
| `student_settings_update`、`child_consent_change`、`image_consent_change` | 学生设置或授权记录 | §12.1～§12.2（首次签署见 §5.2.1） |
| `ai_raw_output_view` | AI 调用 | §12.3.2 |

`result_code` 按 §18.6 的允许值填写。学生操作者与学生业务对象使用按用途计算的 HMAC。审核差异与改判前后值保存在同生业务历史和版本表，通过审计 ID 串联。公开和受控系统对象按 docs/07 §10.6 的列白名单写入。

### 12.5 T013 错误码（供 §19 汇总）

作业内错误使用同一稳定 `code` 作为 `error_code`。轮询授权成功时 HTTP 为 200。消息面向用户，敏感底层异常只记录内部分类。冲突返回对应可见对象的最新修订（如 `current_revision`）。输入校验的 `detail` 含字段路径。业务时间区间的结束值默认不含该时点。

| code | HTTP / 位置 | 触发条件 |
| --- | --- | --- |
| `AUTH_REQUIRED` | 401 | 会话缺失、过期或已失效 |
| `AUTH_INVALID_CREDENTIALS` | 401 | 登录凭据不可用 |
| `AUTH_FORBIDDEN` | 403 | 角色、学生范围、资源或凭证绑定失败（§1 既有） |
| `RATE_LIMITED` | 429 | 登录失败限速 |
| `CSRF_FAILED` | 403 | 请求头或同源校验失败 |
| `REAUTH_REQUIRED` | 403 | 当前密码缺失、空值或错误（§1 既有） |
| `REAUTH_RATE_LIMITED` | 429 | 本次未允许重验，`detail.retry_after_seconds` 与 `Retry-After` 给出等待时长 |
| `SETUP_TOKEN_INVALID` | 403 | 初始化令牌缺失、错误或过期 |
| `SETUP_CLOSED` | 404 | 初始化入口已关闭 |
| `MAINTENANCE` | 503 | 维护或开放校验未通过（§1 既有） |
| `STUDENT_PURGING` | 409 | 已授权档案正在清除（§1 既有） |
| `VALIDATION_FAILED` | 422 | 输入或查询校验失败 |
| `NOT_FOUND` | 404 | 已有权限的资源视图内无请求条目 |
| `FEATURE_UNAVAILABLE` | 404 | 当前交付阶段尚未开放 |
| `STATE_CONFLICT` | 409 | 当前业务状态拒绝该动作 |
| `CONFLICT_REVISION` | 409 | 资源、内容或授权版本失配（§1 既有） |
| `IDEMPOTENCY_KEY_REQUIRED` | 400 | 入口要求的请求头缺失 |
| `IDEMPOTENCY_KEY_REUSED` | 409 | 同键再次使用但内容或目标不同 |
| `CONSENT_REQUIRED` | 409 | 缺少生效的儿童隐私同意 |
| `CONSENT_REVOKED` | 409 | 儿童隐私同意已撤回，本次处理受阻 |
| `CONSENT_VERSION_STALE` | 409 | 获取条款后，现行版本已变更 |
| `IMAGE_VENDOR_DISABLED` | 409 | 开启授权时目标厂商未启用 |
| `CURRICULUM_SCOPE_INVALID` | 422 | 学科、教材、单元、知识点或进度范围组合不成立 |
| `FILE_FORMAT_UNSUPPORTED` | 415 | 文件类型非受支持的 JPEG/PNG |
| `FILE_TOO_LARGE` | 413 | 文件大小或图像尺寸超过服务器配置 |
| `FILE_NOT_READY` | 409 | 文件或派生图件尚未安全发布 |
| `FILE_EXPIRED` | 410 | 已确认归属的凭证过期或撤销，或导出工件已到期 |
| `IMAGE_DECODE_FAILED` | 422 或作业内 | 图像无法解码 |
| `IMAGE_GATE_BLOCKED_PII` | 作业内 | 疑似 PII 或遮挡/元数据预检阻断（§1 既有），`detail` 只含框及类别 |
| `IMAGE_GATE_AWAITING_AUTH` | 409 或作业内 | 当前目标无有效授权或未获清单放行 |
| `IMAGE_GATE_REVOKED` | 409 或作业内 | 已授权快照在等待处理时被撤回 |
| `IMAGE_TRANSPORT_FAILED` | 作业内 | 图像允许交接但传输失败，是否有字节交接按实际记录 |
| `RECOGNITION_FAILED` | 作业内 | 识别或复核失败且本轮无法继续 |
| `UPLOAD_PURPOSE_INVALID` | 422 | 图件用途与当前动作不符 |
| `RECOGNITION_INCOMPLETE` | 422 | 题目必要字段、纠冲突或配图补录未齐 |
| `RECOGNITION_STRUCTURE_INVALID` | 422 | 跨来源或区域无效，无法合并、拆题 |
| `CONFIRMATION_REQUIRED` | 409 | 必须由家长确认，或当前内容仍缺必要确认 |
| `QUESTION_MODE_UNAVAILABLE` | 422 | 出题模式缺少原题、已确认错因或超出难度档 |
| `QUESTION_COUNT_INVALID` | 422 | 题量超出入口允许范围 |
| `QUESTION_EDIT_INVALID` | 422 | 人工改写不符合题目结构 |
| `QUESTION_VERSION_INVALID` | 409 | 抽检或复验目标版本已改变或失效 |
| `PRACTICE_NOT_READY` | 409 | 当前尚不能开始作答或读取结果 |
| `PRACTICE_EXPIRED` | 409 | 已超有效期，按未开始或超时未提交处理 |
| `PRACTICE_ITEMS_UNAVAILABLE` | 409 或作业内 | 题位来源失效，或组题没有可用题 |
| `ANSWER_INVALID` | 422 | 小问作答类型、选项或输入无效 |
| `ANSWER_VIEW_CONFIRMATION_REQUIRED` | 409 | 查看答案前须确认对应小问 |
| `HINT_UNAVAILABLE` | 409 | 该提示尚未开放或当前题目无可用提示 |
| `REVIEW_ITEM_UNAVAILABLE` | 409 | 清单项已经失效或当天不可领，`detail.invalid_reason` 见 §9 |
| `REPLAY_FAILED` | 作业内 | 必要的证据重放、复习或报告更新交付失败 |
| `REPORT_NOT_PUBLISHED` | 409 | 当前请求的报告版本尚无可读内容 |
| `REPORT_PERIOD_INVALID` | 422 | 报告周期、范围或报告类型不匹配 |
| `PRINT_SOURCE_INVALID` | 409 或作业内 | 题单有题源不具备当前资格，`detail` 逐题给出题号、原因及可确认的错题 |
| `PRINT_LAYOUT_INVALID` | 422 | 留白或布局参数不可用 |
| `PRINT_RENDER_FAILED` | 作业内 | 渲染及可用兜底失败 |
| `JOB_TIMEOUT` | 作业内 | 作业耗尽允许的运行或重试预算 |
| `JOB_RESULT_EXPIRED` | 410 | 已核验归属的阶段回执超过保留期 |

### 12.6 主流程调用顺序（docs/05 §2.2～§2.5）

以下步骤中的学生路径均复用同一个 `student_id`。前端的关键操作数以 docs/13 为准，后台轮询与查询可在同一页面中完成。

| 流程 | 请求顺序 | 可观察的状态 |
| --- | --- | --- |
| 拍照录入 | 需要时 §6.2.1～§6.2.2 选/建试卷 → 每张 §6.2.3 上传 → §6.3.3 入队 → §4.1 轮询 → §6.3.2、§6.4.1 打开候选 → §6.4.3 确认 → §6.5.2 看错题 | `blocked_pii` 走 §6.2.4 重涂与 §6.3.4，`awaiting_auth` 可由家长到 §12.2.4 授权后重试，`revoked` 显示作废。低置信度或冲突必须家长逐字段核对。自动入库或学生确认后用 §6.5.8 补打印确认。 |
| 在线练习 | §7.2.1 领已布置/每日巩固，或 §7.2.2 自选/变式 → 必要时 §4.1 轮询组题 → §7.2.4 开始 → §7.3.2 逐小问保存，按需 §7.3.3 提示与 §7.3.4 上传过程照 → §7.3.5 交卷 → §4.1 轮询判分 → §7.4.1 读结果与错题跳转 | 部分题量就绪显示实际题数，零题取消。三级提示先记使用后出答案。错题以错误小问回流。家长 §7.4.2 更正并轮询重放后刷新掌握度、复习与报告标记。 |
| 今日复习 | §9.2.1 看当日清单 → §9.2.2 开始指定项组题 → 必要时 §4.1 轮询 → §7.2.4 开始练习 → §7.3.2～§7.3.5 作答交卷 → §7.4.1 结果 → §9.2.1 刷新清单 | 读取或领取时失效项移出活动列表，组题为零也移出分母。题位绑定卡片，按有效小问结果推导 FSRS。知识点项在提交时结算，错题项待当日复习日志后移出。 |
| 组卷与下载 | §11.2.1 选题 → §11.2.2 保存草稿 → §11.2.3 预览、§11.2.4 调整 → §11.2.5 提交渲染 → §4.1 轮询就绪 → §11.2.6 签发 → §4.2 下载 | 每个开放节点都查当前资格，已修改或下架的题返回定位信息，替换后重新渲染。 |

## 13. 管理端：用户与学生档案 — T014

本节开头的 §13.1～§13.2 是 §13～§18 全部管理端点共用的约定和页面对照，后续各节不再重复。决策依据见 [0011](ai/decisions/0011-管理端API边界与重输密码协议.md)。

### 13.1 管理端共用约定

**权限与前缀**

- 本节至 §18 的全部端点前缀为 `/api/v1/admin/`，权限声明一律为 `admin`（§1.1 五种取值之一）。一个账号同时具备 `admin` 与 `parent` 角色时，管理端点只认 `admin`；路由权限每次按当前 `user_roles` 判定（docs/07 §10.1）。
- 表中“重输密码”列写“是”的端点，请求体必带 `current_password`；其余端点不要求。
- 表中路径参数的 `{xxx_id}` 为 UUID，`{code}`、`{scene_code}` 为稳定业务编码（docs/10 §1、docs/07 §11.3）。

**鉴权失败与审计**（对应 docs/06 §3.2 测试表与 docs/04 §8）

| 情形 | 响应 | 审计（`audit_logs`，独立事务提交，不随被拒请求回滚） |
| --- | --- | --- |
| 未登录或会话失效 | 401 | 不写。无身份可记，匿名请求逐条入链会写满审计表；由登录限速与访问日志覆盖 |
| 已登录但无 `admin` 角色（家长、学生账号） | 403 `AUTH_FORBIDDEN` | 写 1 条：`action_code=authz_denied`、`object_kind=admin_route`、`result_code=denied`；`actor_kind=guardian` 时 `actor_id` 为账号 ID，`actor_kind=student` 时只写 `actor_hash`。**不写**请求路径、路径参数、查询串、请求体和任何学生 UUID（docs/07 §10.6：审计表无自由文本列，学生内容与载荷一律排除）。路由组不另记，由访问日志按 `request_id` 定位 |
| 角色具备但 Origin 或自定义头不符（CSRF，§1.1） | 403 `AUTH_FORBIDDEN` | 同上一行，`result_code=denied` |
| 管理员账号已停用 | 401（停用时已删除该账号全部会话，docs/06 §3.1） | 不写 |

**维护期行为**（docs/06 §3.8.4、§3.8.1）

- `maintenance.flag` 存在、删除登记自检失败或独立校验未通过时，api 在**路由与鉴权之前**由中间件返回 `503 MAINTENANCE`，`detail = {maintenance_kind: restore/registry/migration, restore_id?, phase?, retry_after_seconds}`，并带 `Retry-After`。此时进程不连接业务表，无法校验会话。
- 因此**没有任何 `/api/v1/admin/*` 端点在维护期仍可用**。“维护状态查询”在维护期由公开的基础设施端点 `GET /api/v1/ready` 承担（docs/06 §3.7，不属于 `/admin`，无需会话；其维护字段只含枚举值：`maintenance_kind`、`phase`、`step_code`、`error_code`、`since`，不含 UUID 与路径）。管理端的 `GET /api/v1/admin/system/maintenance`（§17.7）只在开放状态下可用，用于查看最近一次维护记录、待执行还原请求与告警。
- 维护解除后，`restore_requests.state` 才由宿主机置 `done`；管理端据此展示结果，不依赖维护期内的接口。

**重输密码协议**（五类操作中管理端承担四类：整档导出、整档删除、还原备份、修改第三方图片厂商清单；修改第三方图片授权在家长端，归 T013。T021 另增一类：写入或清除厂商 API Key，AI-05、AI-06 及带 Key 的 AI-03，决策 0014）

1. 请求体含 `current_password: str`，校验对象是**当前会话账号**自己的密码（Argon2id），不接受别人的密码，也不返回任何密码相关字段。
2. 校验顺序固定：权限（`admin`）→ **重输密码** → 请求体其余字段校验（422）→ 业务前置条件 → 副作用。这样密码缺失或错误时不泄露业务状态，也保证无副作用。
3. `current_password` 缺失、为空或错误，一律 `403 REAUTH_REQUIRED`（不返回 422）。业务数据不变，只写审计 `action_code=reauth_failed`、`result_code=reauth_failed`，`object_kind` 取该操作的对象类型；同时在 `login_attempts(purpose='reauth')` 计数。连续失败达 `LOGIN_FAIL_LIMIT` 后按 `LOGIN_LOCK_STEPS` 返回 `429 REAUTH_RATE_LIMITED`（`detail.retry_after_seconds`），锁定期内连正确密码也拒绝，且不写 `reauth_failed`（已有限速审计）。
4. 一次校验只对本次请求有效，不设免密窗口；同一会话连续两次敏感操作，第二次不带密码即被拒。校验通过后的成功操作，审计事件与业务写入同事务。
5. 日志与审计不记录密码；请求体日志脱敏器按 `password`、`current_password`、`api_key`、`token` 过滤（docs/06 §3.7）。

**幂等、并发、分页**

- 会产生作业或外发的 `POST` 的幂等方式写在各端点行的“幂等/并发”列：整档导出必带 `Idempotency-Key`（`export_requests` 有该列，docs/07 §15.4）；整档删除、备份、还原请求靠“同一目标/同类只能有一个进行中请求”自然幂等，重复提交返回已有记录（`reused: true`），不新建。
- 带 `revision` 的资源（`users`、`students`、`knowledge_points`、`kp_drafts`、`public_questions`、`ai_providers`、`ai_models`、`ai_scene_configs`、`prompt_pauses`）更新必带 `revision`，不一致 `409 CONFLICT_REVISION`。图片厂商清单行用 `list_version` 作并发令牌。教材目录四张表（`textbook_editions`、`terms`、`units`、`lessons`）没有 `revision`，按“后写覆盖 + 审计”处理（）。
- 分页统一 `?cursor=&limit=`（§1.2）。**返回 `total` 的列表**在各节端点表里逐个标注；未标注的不返回 `total`。
- 时间 ISO 8601 带时区；“日”类参数按 Asia/Shanghai（§1.2）。

**响应脱敏通则**（验收：逐个检查响应模型；各节末尾有逐模型检查表）

- 任何响应都不含：API Key 明文或密文、`password_hash`、`login_code_hash`、任何令牌或其哈希、会话标识、`api_key_ciphertext`、原始输出**密文**、`storage_key`/`temp_key`（不暴露存储路径）、`student_uuid`（删除控制的临时字段，终态前也不返回，只返回 `student_id`）。
- 学生相关信息只以 `student_id`（UUID）出现；昵称仅出现在 §13.4 的学生目录与 §17.5 的删除确认里，不出现在审计、AI 日志、作业与队列响应中。
- **三处受控例外**，在各自端点写明、写审计、响应带 `Cache-Control: no-store`：①一次性登录码明文（§13.3，生成时展示一次）；②**系统调用**（教材草拟、连接探针）的 AI 原始输出明文（§16.7，docs/09 §7、F-AIC-07）；学生调用的原文**不**经管理端，由监护人经 T013 §12.3.2 按业务记录读取；③导出包下载链接中的一次性令牌（§17.4，仅签发时出现一次）。

**管理员读取学生侧表的边界**（决策 0011 第 1 条）

管理员账号**不能**构造普通 `StudentScope`，导出/清除授权也不能用于普通读取（docs/06 §3.2）。管理端因此只经下列三类“管理读视图”触及学生侧表，每类在服务层单独实现，不走 `ScopedRepository`，列白名单写在代码并有静态测试：

| 读视图 | 允许读的内容 | 用在 |
| --- | --- | --- |
| 管理目录（`profile`） | `students` 的 `id、nickname、grade、term_half、status、user_id、revision`；监护关系；`consents`、`image_consent_histories` 的变更记录；**不含**任何学习数据 | §13.4、§13.5 |
| 控制记录视图（`ops`） | `export_requests`、`purge_requests`、`restore_requests`、`backup_records`、`admin_grants` 的状态与进度列，不含学生内容与文件路径 | §17 |
| 聚合视图（各模块） | 只返回计数、求和与分组结果，不返回行级学生内容；AI 调用日志另有受限的元数据行视图（§16.6），不含 `parsed_result` 与请求摘要 | §15.7、§16.6～§16.8、§18.2 |

### 13.2 P-A01～P-A18 页面对照

| 页面 | 名称 | 端点（节） |
| --- | --- | --- |
| P-A01 | 概览 | AS-01（§18.2）；告警取 AO-19（§17.7），待抽检取 AQ-13（§15.7） |
| P-A02 | 教材版本与册 | AC-01～AC-06（§14.2） |
| P-A03 | 目录与批量导入 | AC-07～AC-16（§14.3、§14.4） |
| P-A04 | 知识点列表与版本 | AC-16（导入，与 P-A03 共用）、AC-17～AC-25（§14.4、§14.5） |
| P-A05 | AI 草拟知识点 | AC-26～AC-28（§14.6） |
| P-A06 | 知识点审核 | AC-29～AC-31（§14.7） |
| P-A07 | 题目列表 | AQ-01、AQ-02、AQ-04、AQ-15（§15.2、§15.3、§15.5）。AI 来源的学生题目不在管理端逐条列出，见下注 |
| P-A08 | 题目编辑与导入 | AQ-03～AQ-09、AQ-15（§15.3～§15.5） |
| 同 P-P05 | `/admin/questions/review` 页面 | **纯前端复用**家长端 P-P05 的 `guardian_of_student` 端点（T013 负责，端点所在章节以合并后的 §2 为准），管理端无独立端点；仅限同时是该生监护人的管理员，见下注。同一路由另有“公共题库”视图（标签页切换），复用 AQ-01、AQ-02、AQ-04～AQ-07，只需 `admin` 角色，不涉及学生监护权限（T021 登记，来自 T020 跨任务事项） |
| P-A09 | 厂商、模型与图片厂商清单 | AI-01～AI-16（§16.2～§16.4） |
| P-A10 | 场景路由与阈值 | AI-17～AI-21（§16.5） |
| P-A11 | Prompt 版本管理 | AI-22～AI-24（§16.5）、AQ-10～AQ-14（§15.6、§15.7） |
| P-A12 | 调用统计、日志与队列 | AI-25～AI-29（§16.6～§16.8）、AS-02（§18.3） |
| P-A13 | 账号与角色管理 | AU-01～AU-10、AU-13（§13.3、§13.4） |
| P-A14 | 备份与还原 | AO-01～AO-08（§17.2、§17.3）、AO-19（§17.7） |
| P-A15 | 操作审计日志 | AS-03～AS-07（§18.4、§18.5） |
| P-A16 | 同意书版本管理 | AU-11、AU-12（§13.4）、AU-14～AU-16（§13.5） |
| P-A17 | 数据导出与整档删除 | AU-09、AU-10（选择学生，§13.4）、AO-09～AO-13（§17.4）、AO-14～AO-18（§17.5） |
| P-A18 | 预算告警、缓存与批量作业（V1.1） | **本版不设端点**：F-AIC-06、F-AIC-08 的厂商批量接口属 1.1；A 阶段只有异步队列，其监控在 P-A12。V1.1 时在 `/api/v1/admin/ai/` 下新增，并复用 §13.1 的约定 |
| P-C04（维护页，非管理端） | 维护中 | 公开的 `GET /api/v1/ready`（docs/06 §3.7，不属 `/admin`，由 T013/§2 汇总）；管理端 AO-19 只在开放状态可用 |

> **注：AI 来源的学生题目为何没有管理端逐条端点。** 为某学生生成的题与家长私有题只存在该生的 `questions`（docs/07 §12 开头），管理员没有读学生内容的作用域（§13.1）。docs/04 §8 矩阵中“管理员 ✓”按现行数据边界解释为：**同时是该生监护人**的管理员（首个账号即家长 + 管理员，F-PRO-01）可在 `/admin/questions/review` 页面使用家长端的审核/抽检端点；只有管理员角色、没有监护关系的账号不能逐条审核学生题目，但能看到不含题目内容的聚合状态（§15.7）并暂停/恢复 Prompt（§15.6）。这一解释写入决策 0011 并列入“待用户确认”。

### 13.3 账号（P-A13）

| 编号 | 方法与路径 | 页面 | 请求 → 响应 | 错误码 | 重输密码 | 审计 | 作业 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AU-01 | `GET /api/v1/admin/users` | P-A13 | 查询 `role` `account_kind` `is_active` `q`（用户名前缀）→ `Page[AdminUserItem]`，**含 `total`** | — | 否 | 否 | 否 | — |
| AU-02 | `GET /api/v1/admin/users/{user_id}` | P-A13 | → `AdminUserItem` | `NOT_FOUND` | 否 | 否 | 否 | — |
| AU-03 | `POST /api/v1/admin/users` | P-A13 | `AdminAdultUserCreate` → 201 `AdminUserItem` | `USERNAME_TAKEN` `ROLE_COMBINATION_INVALID` `GUARDIAN_SET_INVALID` `VALIDATION_FAILED` | 否 | `user_create` | 否 | 用户名唯一键防重 |
| AU-04 | `PATCH /api/v1/admin/users/{user_id}` | P-A13 | `AdminUserPatch` → `AdminUserItem` | `LAST_ADMIN_PROTECTED` `ROLE_COMBINATION_INVALID` `GUARDIAN_SET_INVALID` `CONFLICT_REVISION` | 否 | `user_update`（含被拒） | 否 | `revision` |
| AU-05 | `POST /api/v1/admin/users/{user_id}/password-reset` | P-A13 | `{new_password}` → 204 | `SELF_PASSWORD_RESET_FORBIDDEN` `VALIDATION_FAILED` | 否 | `user_password_reset` | 否 | 重复提交等价（覆盖同值） |
| AU-06 | `POST /api/v1/admin/users/{user_id}/login-code` | P-A13 | `{expires_in_hours?}` → 201 `LoginCodeIssued` | `ROLE_COMBINATION_INVALID`（非学生账号）`NOT_FOUND` | 否 | `login_code_issue` | 否 | 每次调用换新码，旧码立即失效 |
| AU-07 | `DELETE /api/v1/admin/users/{user_id}/login-code` | P-A13 | → 204 | `CREDENTIAL_REQUIRED` | 否 | `login_code_revoke` | 否 | 幂等 |
| AU-08 | `POST /api/v1/admin/students/{student_id}/login-account` | P-A13 | `StudentAccountCreate` → 201 `StudentAccountCreated` | `STUDENT_ACCOUNT_EXISTS` `USERNAME_TAKEN` `CREDENTIAL_REQUIRED` `STUDENT_PURGING` | 否 | `student_account_create` | 否 | 学生 `user_id` 唯一键防重 |

规则：

- **新增家长/管理员账号（AU-03）**：`roles` 取 `parent`、`admin` 的非空子集；学生账号不能走这个端点。`guardian_student_ids` 只对含 `parent` 的账号有效，同事务写 `student_guardians`（`is_primary=false`）。创建者写 `created_by`。成功响应不回显任何凭据。
- **停用/改角色（AU-04）**：`is_active=false` 或去掉 `admin` 角色时，服务层在事务内按下文统一锁序锁定全部启用的管理员并计数，剩余少于 1 个即 `409 LAST_ADMIN_PROTECTED` 并写审计 `result_code=rejected`（docs/07 §3.3、F-PRO-07）；停用同事务删除该账号在 `sessions` 与 `student_sessions` 的全部会话（下一次请求即 401）。账号类型与角色必须符合 `user_roles` 的 CHECK（学生账号只能是 `student`），否则 `ROLE_COMBINATION_INVALID`。**监护不变量**（AU-04 与 AU-13 共同维护）：每个学生始终至少有一名**启用且具备 `parent` 角色**的监护人，且恰好一名主监护人（`is_primary=true`）是这样的账号。**共同的最先一把锁是“被变更账号”的 `users` 行**（R2-4）：AU-04 先 `SELECT … FOR UPDATE` 该账号行；**随后**才按“锁定全部启用管理员”规则取管理员集合的锁，且全局锁序为：账号行（`user_id` 升序，目标账号与全部启用管理员**合并去重后统一按此序**）→ 学生行 → 监护关系，故两位管理员各自以不同目标发起时按同一顺序取锁，不会各持目标行互相等待（R3-3）；AU-13 对 `guardians` 里**每个**`user_id` 也先按 `user_id` 升序锁其 `users` 行（`FOR SHARE` 与 AU-04 的 `FOR UPDATE` 互斥即可），再按学生锁序继续。这样“停用某账号”与“把该账号绑给一个此前未绑定的学生”必然串行：后到者在锁后**重新读取**该账号当前的启用状态、角色与监护关系，再枚举受影响学生，不依赖锁之前读到的集合。锁序固定为：账号行（按 `user_id` 升序）→ 学生行（按 student_id 升序）→ 监护关系。AU-04 在“停用”或“去掉 `parent` 角色”时，对锁内重新读取到的该账号监护的每个学生，在锁内检查**变更后**的有效监护人：①没有任何有效监护人 → `422 GUARDIAN_SET_INVALID`，`detail.reason=last_guardian`，`detail.student_ids` 不返回（只返回数量 `detail.student_count`，避免借错误信息枚举学生）；②该账号是某生的主监护人而仍有其他有效监护人 → `422 GUARDIAN_SET_INVALID`，`detail.reason=primary_handover_required`，须先用 AU-13 移交主监护人。**不自动改派主监护人，也不自动解除绑定**（停用只是暂时失效，重新启用后绑定仍在）；去掉 `parent` 角色且检查通过时，同事务解除该账号对这些学生的监护绑定。
- **重置密码（AU-05）**：管理员给出 `new_password`（长度 10～128，不得等于用户名；其余强度规则第八阶段定）。同事务写 `password_hash`、`password_changed_at`，并删除该账号全部会话。**不允许重置自己的密码**（防止绕开 `/me` 的“当前密码”校验），`409 SELF_PASSWORD_RESET_FORBIDDEN`，应走 T013 的账号设置。
- **学生登录码（AU-06/07）**：仅学生账号。服务端生成随机码，**只在本次响应里出现一次**（`Cache-Control: no-store`），库里只存 Argon2id 哈希（docs/07 §3.2）；`expires_in_hours` 为 1～720，缺省为空表示不设过期。码的长度与字母表第八阶段定，须满足离线穷举不可行的熵要求并走 `login_attempts` 限速。撤销时账号必须仍有密码，否则 `CREDENTIAL_REQUIRED`（`users` 的 CHECK 要求至少一种凭据）。
- **学生独立账号（AU-08）**：为已存在的学生档案创建登录账号并写 `students.user_id`、`user_roles(student)`；`password` 与 `issue_login_code` 至少给一项，否则 `CREDENTIAL_REQUIRED`；该生已有账号 `STUDENT_ACCOUNT_EXISTS`；档案处于 `purging` 返回 `STUDENT_PURGING`。

```python
class AdminUserItem(BaseModel):
    id: UUID
    username: str
    account_kind: Literal["adult", "student"]
    roles: list[Literal["admin", "parent", "student"]]
    is_active: bool
    has_password: bool                      # password_hash IS NOT NULL，不返回哈希
    has_login_code: bool                    # login_code_hash IS NOT NULL，不返回哈希
    login_code_expires_at: datetime | None
    student_id: UUID | None                 # 学生账号：由 students.user_id 反查
    guardian_student_ids: list[UUID]        # 家长账号：监护的学生
    last_login_at: datetime | None
    password_changed_at: datetime | None
    created_by: UUID | None
    created_at: datetime
    revision: int

class AdminAdultUserCreate(BaseModel):
    username: str                           # 3～64，规范化为小写比较
    password: str                           # 10～128
    roles: list[Literal["admin", "parent"]] # 非空，去重
    guardian_student_ids: list[UUID] = []   # 仅 roles 含 parent 时允许

class AdminUserPatch(BaseModel):
    revision: int
    is_active: bool | None = None
    roles: list[Literal["admin", "parent"]] | None = None   # 学生账号不可改

class LoginCodeIssued(BaseModel):
    login_code: str                         # 仅此一次出现；Cache-Control: no-store
    expires_at: datetime | None

class StudentAccountCreate(BaseModel):
    username: str
    password: str | None = None
    issue_login_code: bool = False
    login_code_expires_in_hours: int | None = None

class StudentAccountCreated(BaseModel):
    user: AdminUserItem
    login_code: LoginCodeIssued | None      # issue_login_code=true 时返回
```

### 13.4 学生目录与监护绑定（P-A13、P-A16、P-A17）

学生档案本身由初始化向导与家长端 P-P17 创建、编辑（T013）；管理端只读目录并管理监护绑定。目录供三处使用：P-A13 的账号与监护管理、P-A16 的签署核对、P-A17 选择导出/删除对象。

| 编号 | 方法与路径 | 页面 | 请求 → 响应 | 错误码 | 重输密码 | 审计 | 作业 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AU-09 | `GET /api/v1/admin/students` | P-A13、P-A16、P-A17 | 查询 `status` `q`（昵称包含）→ `Page[AdminStudentItem]`，**含 `total`** | — | 否 | 否 | 否 | — |
| AU-10 | `GET /api/v1/admin/students/{student_id}` | 同上 | → `AdminStudentItem` | `NOT_FOUND` | 否 | 否 | 否 | — |
| AU-11 | `GET /api/v1/admin/students/{student_id}/consents` | P-A16 | → `list[AdminConsentRecord]`（按 `seq_no` 升序，条数很少，不分页） | `NOT_FOUND` | 否 | 否 | 否 | — |
| AU-12 | `GET /api/v1/admin/students/{student_id}/image-consent-histories` | P-A16 | `?cursor=&limit=` → `Page[AdminImageConsentRecord]` | `NOT_FOUND` | 否 | 否 | 否 | — |
| AU-13 | `PUT /api/v1/admin/students/{student_id}/guardians` | P-A13 | `GuardiansReplace` → `AdminStudentItem` | `GUARDIAN_SET_INVALID` `CONFLICT_REVISION` `STUDENT_PURGING` | 否 | `student_guardians_set` | 否 | `revision`（`students.revision`）；整体替换，重复提交等价 |

- **目录只返回最小档案**：`AdminStudentItem` 只含昵称、年级、学期、状态、账号与监护摘要、同意摘要、进行中的导出/删除标记；不含教材、进度、学习数据、图片授权明细。理由与边界见 §13.1 与决策 0011。
- **删除中的学生**（`status=purging`）仍出现在目录里，`jobs.purge_request_id` 指向进度（§17.5），其他管理操作（AU-08、AU-13、§17.4 导出）一律 `STUDENT_PURGING`。删除 `done` 后该行消失。
- **监护绑定（AU-13）**：`guardians` 整体替换，须满足：至少 1 人；恰好 1 个 `is_primary=true`；每个 `user_id` 为启用的成人账号且具备 `parent` 角色；无重复。违反即 `422 GUARDIAN_SET_INVALID`，`detail.reason ∈ {empty, no_primary, multiple_primary, not_parent, inactive, duplicate, last_guardian, primary_handover_required}`（后两项来自 AU-04，见 §13.3）。AU-13 与 AU-04 共用 §13.3 的锁序（先锁被绑定/被变更账号行，再锁学生行），故并发的“停用唯一监护人”与“替换监护人”、以及“停用账号”与“把该账号新增绑定到另一学生”都不会同时通过检查；AU-13 在锁内再次核对每个 `user_id` 的启用状态与角色，已被并发停用的返回 `reason=inactive`。被移出的家长，其会话中的学生作用域在下一次请求按新绑定重新构造（docs/07 §10.2），无需注销会话。

```python
class GuardianRef(BaseModel):
    user_id: UUID
    username: str
    is_primary: bool
    is_active: bool

class ConsentSummary(BaseModel):
    state: Literal["granted", "revoked", "none"]   # 最新一条 consents 记录
    version_no: str | None                         # consent_versions.version_no
    is_current_version: bool | None                # 是否为现行版本
    acted_at: datetime | None

class StudentJobsSummary(BaseModel):
    export_active: bool                            # 有 queued/running/publishing 的导出
    purge_request_id: UUID | None                  # 进行中的删除请求
    purge_state: Literal["pending", "registered", "purging", "data_cleared", "failed"] | None

class AdminStudentItem(BaseModel):
    id: UUID
    nickname: str
    grade: int
    term_half: Literal["A", "B"]
    status: Literal["active", "purging"]
    has_login_account: bool
    login_username: str | None
    guardians: list[GuardianRef]
    consent: ConsentSummary
    jobs: StudentJobsSummary
    created_at: datetime
    revision: int

class GuardiansReplace(BaseModel):
    revision: int
    guardians: list[GuardianInput]                 # GuardianInput{user_id: UUID, is_primary: bool}

class AdminConsentRecord(BaseModel):
    seq_no: int
    action: Literal["granted", "revoked"]
    version_no: str
    is_latest: bool
    acted_by: UUID
    acted_by_username: str
    acted_at: datetime
    was_reauthenticated: bool                      # reauth_verified_at IS NOT NULL；不返回 audit_log_id

class AdminImageConsentRecord(BaseModel):
    vendor_code: str
    vendor_display_name: str
    action: Literal["granted", "revoked"]
    version: int                                   # image_consents.version 变更后值
    consent_version_no: str
    acted_by_username: str
    acted_at: datetime
```

### 13.5 同意书版本（P-A16）

规则文本是公共内容，不含学生数据。已发布版本不可变，只能新增版本并切换现行（docs/07 §3.8）。

| 编号 | 方法与路径 | 页面 | 请求 → 响应 | 错误码 | 重输密码 | 审计 | 作业 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AU-14 | `GET /api/v1/admin/consent-versions` | P-A16 | → `Page[ConsentVersionItem]`，**含 `total`** | — | 否 | 否 | 否 | — |
| AU-15 | `GET /api/v1/admin/consent-versions/{version_id}` | P-A16 | → `ConsentVersionDetail` | `NOT_FOUND` | 否 | 否 | 否 | — |
| AU-16 | `POST /api/v1/admin/consent-versions` | P-A16 | `ConsentVersionCreate` → 201 `ConsentVersionDetail` | `CONSENT_VERSION_EXISTS` `VALIDATION_FAILED` | 否 | `consent_version_publish` | 否 | `version_no` 唯一键防重 |

- 发布即成为现行版本：同事务把旧现行版本的 `is_current` 置 `false`、新版本置 `true`（`uq_consent_versions_current`），`body_sha256` 由服务端按 UTF-8 正文计算，不由客户端提供。已有学生的最新签署仍指向旧版本，不自动失效；是否要求重新签署由 T013 的 P-P18 / P-C02 流程按 `is_current_version` 判断。本端点只在 `ConsentVersionItem` 里给出统计，让管理员知道有多少学生落后于现行版本。
- 没有 `PUT`、`PATCH`、`DELETE`：发布后正文不可修改，也不可删除（学生的签署记录引用它，`ON DELETE RESTRICT`）。

```python
class ConsentVersionItem(BaseModel):
    id: UUID
    version_no: str                                # 语义版本 1.0.0
    title: str
    is_current: bool
    published_at: datetime
    created_by: UUID | None
    granted_student_count: int                     # 最新记录为 granted 且指向此版本的学生数
    revoked_student_count: int                     # 最新记录为 revoked 且指向此版本的学生数
    behind_student_count: int | None               # 仅现行版本有值：最新为 granted 但指向旧版本的学生数

class ConsentVersionDetail(ConsentVersionItem):
    body_markdown: str
    body_sha256: str                               # 十六进制

class ConsentVersionCreate(BaseModel):
    version_no: str                                # 形如 1.1.0
    title: str                                     # 1～100
    body_markdown: str                             # 1～50000
```

### 13.6 本节响应脱敏检查与新增错误码

| 响应模型 | 来源列 | 明确不返回 |
| --- | --- | --- |
| `AdminUserItem` | `users`、`user_roles`、`students.user_id`、`student_guardians` | `password_hash`、`login_code_hash`、会话与令牌 |
| `LoginCodeIssued` | 生成时的明文 | 仅此一次；哈希不返回；响应 `no-store`；日志与审计不记录 |
| `AdminStudentItem`、`GuardianRef`、`StudentJobsSummary` | 管理目录视图（§13.1） | 教材、进度、任何学习与作答数据、图片授权状态、学生登录凭据 |
| `AdminConsentRecord`、`AdminImageConsentRecord` | `consents`、`image_consent_histories`、`image_vendor_allowlist` | `audit_log_id`、重输密码时间戳原值（只给布尔） |
| `ConsentVersionItem`、`ConsentVersionDetail` | `consent_versions` + 聚合计数 | 学生标识（计数只是整数） |

新增错误码（供合并者汇总到 §19）：

| 错误码 | HTTP | 含义与 `detail` |
| --- | --- | --- |
| `USERNAME_TAKEN` | 409 | 用户名（规范化后）已存在 |
| `LAST_ADMIN_PROTECTED` | 409 | 操作会使启用的管理员少于 1 个（停用或去掉 `admin` 角色） |
| `ROLE_COMBINATION_INVALID` | 422 | 账号类型与角色不符（学生账号不得有家长/管理员角色，反之亦然），或对非学生账号签发登录码 |
| `SELF_PASSWORD_RESET_FORBIDDEN` | 409 | 不允许经管理端重置自己的密码 |
| `CREDENTIAL_REQUIRED` | 409 或 422 | 账号至少要保留/具备一种凭据（密码或登录码） |
| `STUDENT_ACCOUNT_EXISTS` | 409 | 该生已有独立登录账号 |
| `GUARDIAN_SET_INVALID` | 422 | 监护人集合不合法，`detail.reason` 见 §13.4 |
| `CONSENT_VERSION_EXISTS` | 409 | 同意书 `version_no` 已存在 |

通用码 `VALIDATION_FAILED`（422，字段校验失败，`detail.errors[]`）、`NOT_FOUND`（404）、`CONFLICT_REVISION`（409，§1.2）、`AUTH_FORBIDDEN`、`REAUTH_REQUIRED`（403）、`MAINTENANCE`（503）、`STUDENT_PURGING` 沿用 §1.1/§1.2；若 T013 对这些通用码的 HTTP 状态另有定义，以合并后的 §19 为准。

## 14. 管理端：教材与知识点（导入、AI 草拟审核）— T014

覆盖 P-A02～P-A06。教材、目录、知识点都是**系统数据**（docs/07 §16.3），不含学生内容；路径用稳定业务编码（`code`）而不是 UUID，与 docs/10 §1 和导入幂等键一致。通用约定见 §13.1。

### 14.1 状态与规则

- 知识点状态沿用 docs/05 §1.4 与 docs/07 §4.2：`draft → pending → published / rejected`。**API 里没有任何“直接发布”的端点**：发布只发生在审核决定（§14.7）里；导入只能落到 `draft`/`pending`（导入文件里写 `published` 整行报错，批量导入不能绕过审核）。
- 版本不可变（docs/07 §4.9 触发器）：所谓“编辑”一律是新建 `version_no + 1` 的版本。已有 `published` 版本的知识点被编辑时，新版本直接是 `pending`，旧版本继续生效；新版被驳回旧版零中断（docs/07 §4.2 第 3 条）。没有已发布版本的知识点（新建、驳回后），编辑得到 `draft`，提交后 `pending`。
- 知识点前置/关联关系随版本提交（`relations` 字段，对应 `relations_snapshot`），**在该版本被发布的同一事务里**整体替换 `knowledge_point_relations` 中该知识点的出边；提交与发布时都做无环校验（拓扑排序）。该替换时机 docs/07 §4.11 未写明。
- 发布成功后写 `curriculum.KnowledgePointVersionPublished`，由组合根按受影响学生拆成每生一条 outbox 事件（docs/07 §10.8、§10.15），接口响应不等待事件投递。
- 教材目录（版本、册、单元、课时）的 `code` 创建后不可改（docs/10 §1）；格式由服务端按 docs/10 §1 校验：教材版本 `{SUBJ}-{出版社缩写}{审核年}`，册 `{版本}-{年级}{A/B}`，单元 `{册}-U{两位}`、综合与实践 `{册}-S{两位}`，课时 `{单元}-L{两位}`，知识点 `{单元}-K{两位}`、跨册前置 `{SUBJ}-PRE-{主题}-{序号}`。
- 所有写操作写审计（§18.6），不要求重输密码。

### 14.2 教材版本与册（P-A02）

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- |
| AC-01 | `GET /api/v1/admin/curriculum/editions` | 查询 `subject` `is_active` → `list[EditionItem]`（每个含其 `terms` 概要，条数很少，不分页） | — | 否 | — |
| AC-02 | `POST /api/v1/admin/curriculum/editions` | `EditionCreate` → 201 `EditionItem` | `CATALOG_CODE_INVALID` `CATALOG_CODE_EXISTS` | `curriculum_edit` | `code` 唯一键 |
| AC-03 | `PATCH /api/v1/admin/curriculum/editions/{edition_id}` | `EditionPatch` → `EditionItem` | `NOT_FOUND` | `curriculum_edit` | 无 `revision`，后写覆盖 |
| AC-04 | `GET /api/v1/admin/curriculum/editions/{edition_id}/terms` | → `list[TermItem]` | `NOT_FOUND` | 否 | — |
| AC-05 | `POST /api/v1/admin/curriculum/editions/{edition_id}/terms` | `TermCreate` → 201 `TermItem` | `CATALOG_CODE_INVALID` `CATALOG_CODE_EXISTS` | `curriculum_edit` | `code` 与 `(版本, 年级, 上下册)` 唯一键 |
| AC-06 | `PATCH /api/v1/admin/curriculum/terms/{term_id}` | `TermPatch` → `TermItem` | `NOT_FOUND` | `curriculum_edit` | 同 AC-03 |

- 版本与册都**不提供删除**：已被学生档案引用（`ON DELETE RESTRICT`），要下线用 `is_active=false`（只影响新档案能否选择，已绑定的学生不受影响）。
- 不可改的列：`code`、`subject`、`grade`、`term_half`、`textbook_edition_id`。

### 14.3 目录：单元与课时（P-A03）

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- |
| AC-07 | `GET /api/v1/admin/curriculum/terms/{term_id}/catalog` | → `CatalogTree`（单元、课时、各单元知识点数量） | `NOT_FOUND` | 否 | — |
| AC-08 | `POST /api/v1/admin/curriculum/terms/{term_id}/units` | `UnitCreate` → 201 `UnitItem`（不带 `sort_order` 时排在末尾） | `CATALOG_CODE_INVALID` `CATALOG_CODE_EXISTS` | `curriculum_edit` | `code`、`(册, 序号)` 唯一键 |
| AC-09 | `PATCH /api/v1/admin/curriculum/units/{unit_id}` | `UnitPatch` → `UnitItem` | `NOT_FOUND` | `curriculum_edit` | 后写覆盖 |
| AC-10 | `DELETE /api/v1/admin/curriculum/units/{unit_id}` | → 204 | `CATALOG_IN_USE` | `curriculum_edit` | 幂等（已删返回 404） |
| AC-11 | `POST /api/v1/admin/curriculum/units/{unit_id}/lessons` | `LessonCreate` → 201 `LessonItem` | `CATALOG_CODE_INVALID` `CATALOG_CODE_EXISTS` | `curriculum_edit` | `code`、`(单元, 序号)` 唯一键 |
| AC-12 | `PATCH /api/v1/admin/curriculum/lessons/{lesson_id}` | `LessonPatch` → `LessonItem` | `NOT_FOUND` | `curriculum_edit` | 后写覆盖 |
| AC-13 | `DELETE /api/v1/admin/curriculum/lessons/{lesson_id}` | → 204 | `CATALOG_IN_USE` | `curriculum_edit` | 同 AC-10 |
| AC-14 | `PUT /api/v1/admin/curriculum/terms/{term_id}/unit-order` | `{unit_ids: list[UUID]}` → `CatalogTree` | `CATALOG_ORDER_MISMATCH` | `curriculum_edit` | 整体替换，重复提交等价 |
| AC-15 | `PUT /api/v1/admin/curriculum/units/{unit_id}/lesson-order` | `{lesson_ids: list[UUID]}` → `UnitItem`（含课时） | `CATALOG_ORDER_MISMATCH` | `curriculum_edit` | 同 AC-14 |

- **删除前置条件（`CATALOG_IN_USE`）**：单元必须没有课时、没有归属它的知识点（含历史版本）、没有 `student_terms.current_unit_id` 指向它、没有 `kp_drafts`；课时必须没有 `knowledge_point_lessons` 引用。`detail` 返回各类阻挡数量。
- **排序（AC-14/15）**：`unit_ids`/`lesson_ids` 必须是该册/该单元现有全部 ID 的一个排列，否则 `CATALOG_ORDER_MISMATCH`；单元顺序决定“晚于学生当前进度”的判定（docs/07 §4.6、docs/11 §5.1），因此改序会改变相关学生知识点的“未学”显示，响应的 `CatalogTree.affects_student_progress` 恒为 `true` 以便前端二次确认。服务端在同一事务里用两段式更新避开 `(term_id, sort_order)` 唯一冲突。

```python
class EditionItem(BaseModel):
    id: UUID
    code: str                       # MATH-RJ2024
    subject: Literal["MATH", "CHN", "ENG"]
    publisher: str
    approved_year: int
    display_name: str
    is_active: bool
    terms: list[TermItem]           # AC-01 才展开；其余端点为空列表
    updated_at: datetime

class EditionCreate(BaseModel):
    code: str; subject: Literal["MATH", "CHN", "ENG"]; publisher: str
    approved_year: int; display_name: str; is_active: bool = True

class EditionPatch(BaseModel):
    publisher: str | None = None; approved_year: int | None = None
    display_name: str | None = None; is_active: bool | None = None

class TermItem(BaseModel):
    id: UUID; code: str; textbook_edition_id: UUID
    grade: int; term_half: Literal["A", "B"]; display_name: str
    first_used_ym: str | None; catalog_verified_at: datetime | None; status_note: str | None
    unit_count: int; updated_at: datetime

class TermCreate(BaseModel):
    code: str; grade: int; term_half: Literal["A", "B"]; display_name: str
    first_used_ym: str | None = None; status_note: str | None = None

class TermPatch(BaseModel):
    display_name: str | None = None; first_used_ym: str | None = None
    catalog_verified_at: datetime | None = None; status_note: str | None = None

class UnitItem(BaseModel):
    id: UUID; code: str; term_id: UUID
    unit_type: Literal["unit", "practice"]; sort_order: int; name: str
    catalog_status: Literal["draft", "section_verified"]
    page_start: int | None; page_end: int | None; lessons_note: str | None
    lessons: list[LessonItem]; knowledge_point_count: int

class UnitCreate(BaseModel):
    code: str; unit_type: Literal["unit", "practice"] = "unit"; name: str
    sort_order: int | None = None
    catalog_status: Literal["draft", "section_verified"] = "draft"
    page_start: int | None = None; page_end: int | None = None; lessons_note: str | None = None

class UnitPatch(BaseModel):                    # 字段均可省略；code、term_id、sort_order 不可改
    name: str | None = None; unit_type: Literal["unit", "practice"] | None = None
    catalog_status: Literal["draft", "section_verified"] | None = None
    page_start: int | None = None; page_end: int | None = None; lessons_note: str | None = None

class LessonItem(BaseModel):
    id: UUID; code: str; unit_id: UUID; sort_order: int; name: str; is_optional: bool

class LessonCreate(BaseModel):
    code: str; name: str; is_optional: bool = False; sort_order: int | None = None

class LessonPatch(BaseModel):
    name: str | None = None; is_optional: bool | None = None

class CatalogTree(BaseModel):
    term: TermItem
    units: list[UnitItem]
    affects_student_progress: bool = True
```

### 14.4 批量导入（P-A03、P-A04）

F-CUR-02 要求导入前预览与逐行校验；编号重复、上级不存在时整批阻断并逐行提示错误行号（docs/05 §2.6）。预览数据不落库，故不另设“预览”表：**预览与提交是同一个端点的两种模式，提交时重新校验同一份文件**（校验是确定性的），用文件摘要把两步绑定。

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- |
| AC-16 | `POST /api/v1/admin/curriculum/imports` | `multipart/form-data`：`file`（`.csv`、`.xlsx`、`.json`，≤ `UPLOAD_MAX_MB`）、`kind`（`catalog` / `knowledge_points` / `seed`）、`mode`（`preview` / `commit`）、`expected_file_sha256`（`commit` 必填，取自预览响应）→ `ImportReport` | `IMPORT_FILE_INVALID` `IMPORT_VALIDATION_FAILED`（422）`IMPORT_PREVIEW_MISMATCH` | `curriculum_import`（仅 `commit`） | 导入器以 `code` 为幂等键（docs/07 §4.3）；`commit` 重复提交同一文件，摘要未变的行全部 `unchanged` |

- `kind` 对应模板：`catalog` 为 `seeds/templates/catalog_template.csv` 的列（单元、课时）；`knowledge_points` 为 `seeds/templates/knowledge_points_template.csv`（多值字段以 `|` 分隔）；`seed` 为 `seeds/curriculum/*.json`（教材版本、册、单元、课时、知识点与跨册前置知识点一次导入）。`.xlsx` 与 CSV 同列，第一个工作表有效。
- **校验项**（docs/10 §9）：编号格式；上级存在（可以是同文件内先出现的行）；编号唯一；前置/关联知识点存在（库内或同文件）；必填字段非空；`review_status` 只允许 `draft`、`pending`（`published`、`rejected` 报 `IMPORT_STATUS_NOT_ALLOWED`）；前置关系无环；课时与知识点同属一个单元。
- **`preview`**：只校验，不写库，返回 `ImportReport`；`can_commit=false`（有错）时不得提交。**`commit`**：服务端先核对 `file_sha256 == expected_file_sha256`（否则 `409 IMPORT_PREVIEW_MISMATCH`），再在**一个事务**里校验并写入；任何一行有错整批回滚，返回 422 与同样的逐行报告。
- **知识点行的落法**（docs/07 §4.3）：新编号 → 新建主表行与 `v1`，`origin_channel` 取文件 `source` 映射值（`ai_draft/manual/import`），统一追溯列 `source='human'`、`ai_call_id=NULL`，`review_status` 取文件值；已存在且规范内容摘要 `content_sha256` 未变 → `unchanged`，不生成新版本；摘要变化 → 新版本（旧版本已发布则新版为 `pending`，否则为文件指定的 `draft/pending`），旧发布版继续生效。**与 AC-21 同一前置**：该知识点已有 `pending` 版本时，该行报 `error`（`code=KP_VERSION_PENDING`），整批阻断；导入、管理端编辑、家长端 P-P06 都经 `curriculum.service` 的同一个“新建版本”函数，在锁住 `knowledge_points` 行后检查，不会并存两个待审版本。
- 报告只列 `create/update/error` 行（上限 500 条，超出置 `truncated=true`，计数仍完整）；`unchanged` 只计数。

```python
class ImportRowIssue(BaseModel):
    field: str | None
    code: str                       # CODE_FORMAT / PARENT_MISSING / DUPLICATE_CODE / PREREQ_MISSING
                                    # / REQUIRED_EMPTY / IMPORT_STATUS_NOT_ALLOWED / RELATION_CYCLE / LESSON_UNIT_MISMATCH
                                    # / KP_VERSION_PENDING
    message: str

class ImportRowReport(BaseModel):
    row_no: int                     # 文件内行号（JSON 为元素序号）
    object_type: Literal["edition", "term", "unit", "lesson", "knowledge_point"]
    code: str | None
    action: Literal["create", "update", "unchanged", "error"]
    issues: list[ImportRowIssue]

class ImportReport(BaseModel):
    kind: Literal["catalog", "knowledge_points", "seed"]
    mode: Literal["preview", "commit"]
    file_sha256: str                # 十六进制；commit 时必须等于预览得到的值
    can_commit: bool
    committed: bool
    counts: dict[str, dict[str, int]]   # {object_type: {create, update, unchanged, error}}
    rows: list[ImportRowReport]
    truncated: bool
```

### 14.5 知识点与版本（P-A04）

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- |
| AC-17 | `GET /api/v1/admin/curriculum/knowledge-points` | 查询 `subject` `term_id` `unit_code` `kp_kind` `review_status` `q`（编码或名称）`has_pending` → `Page[KnowledgePointListItem]`，**含 `total`** | — | 否 | — |
| AC-18 | `GET /api/v1/admin/curriculum/knowledge-points/{code}` | → `KnowledgePointDetail`（最新版、已发布版、关系与被依赖方） | `NOT_FOUND` | 否 | — |
| AC-19 | `POST /api/v1/admin/curriculum/knowledge-points` | `KnowledgePointCreate` → 201 `KnowledgePointDetail` | `CATALOG_CODE_INVALID` `KP_CODE_EXISTS` `KP_RELATION_INVALID` `KP_CONTENT_INCOMPLETE` | `kp_version_create`（`submit=true` 另写 `kp_version_submit`） | `code` 唯一键 |
| AC-20 | `PATCH /api/v1/admin/curriculum/knowledge-points/{code}` | `KnowledgePointMetaPatch` → `KnowledgePointDetail` | `CONFLICT_REVISION` | `curriculum_edit` | `revision` |
| AC-21 | `POST /api/v1/admin/curriculum/knowledge-points/{code}/versions` | `KnowledgePointVersionCreate` → 201 `KnowledgePointDetail` | `KP_VERSION_PENDING` `KP_RELATION_INVALID` `KP_CONTENT_INCOMPLETE` `CONFLICT_REVISION` | `kp_version_create` | `revision`（`knowledge_points.revision`） |
| AC-22 | `POST /api/v1/admin/curriculum/knowledge-points/{code}/versions/{version_no}/submission` | `{revision}` → `KnowledgePointDetail` | `KP_VERSION_NOT_SUBMITTABLE` `KP_CONTENT_INCOMPLETE` `KP_RELATION_INVALID` `CONFLICT_REVISION` | `kp_version_submit` | `revision`；已是 `pending` 再提交返回当前状态 |
| AC-23 | `GET /api/v1/admin/curriculum/knowledge-points/{code}/versions` | `?cursor=&limit=` → `Page[KnowledgePointVersionBrief]` | `NOT_FOUND` | 否 | — |
| AC-24 | `GET /api/v1/admin/curriculum/knowledge-points/{code}/versions/{version_no}` | → `KnowledgePointVersionDetail` | `NOT_FOUND` | 否 | — |
| AC-25 | `GET /api/v1/admin/curriculum/knowledge-points/{code}/version-diff` | 查询 `from`、`to`（版本号）→ `VersionDiff` | `NOT_FOUND` | 否 | — |

- **新建（AC-19）**：创建主表行与 `v1`，`origin_channel='manual'`、`source='human'`；`submit=true` 直接 `pending`，否则 `draft`。`kind=standard` 必须给 `unit_code`，`kind=prerequisite_stub` 不给。
- **编辑（AC-21）**：必须带最新的 `revision` 与 `based_on_version_no`；若最新版本是 `pending`（等待审核），不允许再编辑，返回 `409 KP_VERSION_PENDING`——先审核或驳回。已有 `published` 版本时 `submit` 被忽略，新版本直接 `pending`；否则按 `submit` 落 `draft` 或 `pending`。
- **提交（AC-22）**：只允许把**最新版本**且处于 `draft` 的版本置 `pending`；`rejected` 版本不能重新提交，要“修改后重新提交”须用 AC-21 另建新版本（docs/07 §4.9：版本行的内容与状态只前进一次）。
- **内容完整性（`KP_CONTENT_INCOMPLETE`）**：`standard` 知识点提交与审核通过时，`name`（≤ 50 字，界面引导 ≤ 20）、`description`、`objectives`、`common_errors` 必须非空（docs/10 §2 必填项）；`prerequisite_stub` 允许空说明。`detail.fields` 列出缺项。
- **关系校验（`KP_RELATION_INVALID`）**：前置/关联编码必须存在，不得指向自己，前置关系不得成环；`detail.reason ∈ {unknown_code, self_reference, cycle}`，成环时 `detail.path` 给出环上编码。`is_maybe_not_learned` 只允许用在前置边上（docs/07 §4.11 的 CHECK）。
- **`PATCH`（AC-20）只改主表的非版本化列**：`is_maybe_not_learned`、`source_term_note`、`sort_order`；其他内容走新版本。

```python
class PrerequisiteEdge(BaseModel):
    code: str
    is_maybe_not_learned: bool = False
    transition_note: str | None = None

class KnowledgePointContent(BaseModel):          # 对应 docs/10 §2 与 knowledge_point_versions 内容列
    name: str
    description: str
    objectives: list[str]
    core_concepts: list[str] = []
    key_points: list[str] = []
    difficulties: list[str] = []
    common_errors: list[str]
    methods: list[str] = []
    examples: list[ExampleItem] = []             # ExampleItem{stem, answer, solution}，自编，不抄教材
    importance: int = 2                          # 1～3
    difficulty: int = 3                          # 1～5
    is_optional: bool = False
    lesson_codes: list[str] = []                 # 须与知识点同属一个单元
    prerequisites: list[PrerequisiteEdge] = []
    related: list[str] = []

class KnowledgePointCreate(BaseModel):
    code: str
    kind: Literal["standard", "prerequisite_stub"] = "standard"
    unit_code: str | None = None
    is_maybe_not_learned: bool = False
    source_term_note: str | None = None
    content: KnowledgePointContent
    submit: bool = False

class KnowledgePointMetaPatch(BaseModel):
    revision: int
    is_maybe_not_learned: bool | None = None
    source_term_note: str | None = None
    sort_order: int | None = None

class KnowledgePointVersionCreate(BaseModel):
    revision: int
    based_on_version_no: int
    content: KnowledgePointContent
    submit: bool = False

class KnowledgePointListItem(BaseModel):
    code: str; name: str; subject: str
    kp_kind: Literal["standard", "prerequisite_stub"]
    unit_code: str | None
    review_status: Literal["draft", "pending", "published", "rejected"]   # 最新工作流状态
    published_version_no: int | None
    latest_version_no: int
    importance: int; difficulty: int; is_optional: bool; is_maybe_not_learned: bool
    updated_at: datetime; revision: int

class KnowledgePointVersionBrief(BaseModel):
    version_no: int
    review_status: Literal["draft", "pending", "published", "rejected"]
    origin_channel: Literal["ai_draft", "manual", "import"]
    source: Literal["ai", "rule", "human"]
    confidence: float | None                      # AI 草拟版本才有
    ai_call_id: UUID | None                       # 指向 ai_system_calls，仅管理员可见（§16.6 查询）
    based_on_version_no: int | None
    reviewed_by_username: str | None; reviewed_at: datetime | None; review_note: str | None
    created_at: datetime

class KnowledgePointVersionDetail(KnowledgePointVersionBrief):
    content: KnowledgePointContent
    content_sha256: str

class KnowledgePointDetail(BaseModel):
    code: str; kp_kind: str; unit_code: str | None
    review_status: str
    is_maybe_not_learned: bool; source_term_note: str | None
    latest: KnowledgePointVersionDetail
    published: KnowledgePointVersionDetail | None  # 与 latest 相同时也返回，便于前端并排对比
    dependents: list[str]                         # 以本点为前置的知识点编码（knowledge_point_relations 反查）
    revision: int

class VersionDiff(BaseModel):
    from_version_no: int; to_version_no: int
    changes: list[FieldChange]                    # FieldChange{field, before, after}，含 relations 与 lesson_codes
```

### 14.6 AI 草拟知识点（P-A05）

`draft_knowledge_point` 是八个场景之一（docs/09 §3），在 `worker-ai` 队列执行，主模型 30 s、重试 1 次，可能含备用，所以**异步**：接口返回作业 ID，前端轮询。草拟结果写 `kp_drafts`（`review_status=pending`，AI 草拟不经 `draft`，docs/07 §4.2），调用写 `ai_system_calls`（无学生可归属，§11.9）。

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 审计 | 作业 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- |
| AC-26 | `POST /api/v1/admin/curriculum/kp-draft-requests` | `KpDraftRequestCreate` → 202 `KpDraftRequestItem`（`request_id` 即作业 ID） | `AI_SCENE_NOT_READY` `NOT_FOUND`（单元或课时） | `kp_draft_request` | **是** | 请求头 `Idempotency-Key` 必填，同一管理员 24 小时内重复返回首次请求 |
| AC-27 | `GET /api/v1/admin/curriculum/kp-draft-requests/{request_id}` | → `KpDraftRequestItem` | `NOT_FOUND` | 否 | — | — |
| AC-28 | `GET /api/v1/admin/curriculum/kp-draft-requests` | `?cursor=&limit=` → `Page[KpDraftRequestItem]`（最近的在前） | — | 否 | — | — |

- 作业状态 `queued / running / succeeded / failed / cancelled`；前端按 `JOB_POLL_INTERVAL` 轮询 AC-27。**该作业用管理端自己的轮询端点，不走 T013 的 `/api/v1/jobs/{id}`**（系统作业没有学生作用域），见决策 0011。
- **作业表**：教材草拟请求落在系统作业表 `kp_draft_requests`（docs/07 §10.16；docs/06 §3.4 要求每个后台作业都有持久化记录），列：`unit_id`、`lesson_id`、`requested_count`、`ai_scene_config_id`、`prompt_version_id`、`idempotency_key`、`result_draft_ids`，不含 `student_id`。
- **前置条件**：`draft_knowledge_point` 场景必须有 `is_current` 且 `is_enabled` 的配置，主模型与 Prompt 可用，否则 `409 AI_SCENE_NOT_READY`（`detail.scene_code`）。草拟用的输入只有教材公共内容（单元名、课时名、已发布知识点编码），**不含学生信息**；AI 输出里的“教材原文”按 docs/10 §3 版权边界由 Prompt 与审核人把关，接口不做内容判断。
- 结果：`succeeded` 后 `draft_ids` 指向新建的 `pending` 草拟；它们出现在审核队列（§14.7）里，**未审核通过前不参与任何自动匹配与诊断**（BR-07）。同一 `proposed_code` 已有待审草拟时不重复创建（`uq_kp_drafts_pending_code`），该项在 `skipped` 里列出。

```python
class KpDraftRequestCreate(BaseModel):
    unit_code: str
    lesson_code: str | None = None                # 指定则只针对该课时
    max_items: int = 5                            # 1～10

class KpDraftRequestItem(BaseModel):
    request_id: UUID
    state: Literal["queued", "running", "succeeded", "failed", "cancelled"]
    unit_code: str
    lesson_code: str | None
    requested_count: int
    draft_ids: list[UUID]                         # 成功创建的 kp_drafts.id
    skipped: list[SkippedDraft]                   # SkippedDraft{proposed_code, reason: pending_duplicate / schema_invalid}
    error_code: str | None                        # 稳定分类码，不含厂商原文
    created_by: UUID
    created_at: datetime
    finished_at: datetime | None
```

### 14.7 知识点审核（P-A06）

审核队列把两个来源合在一起：**AI 草拟**（`kp_drafts`，`pending`）和**人工/导入版本**（`knowledge_point_versions`，`pending`）。家长端 P-P06 读写同一批数据，由 T013 另设非 `/admin` 的端点，二者共用 `curriculum.service`，用 `revision` 防并发（docs/07 §4.12 已为此设 `kp_drafts.revision`）。

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- |
| AC-29 | `GET /api/v1/admin/curriculum/kp-reviews` | 查询 `item_kind` `unit_code` `source` `max_confidence` → `Page[KpReviewItem]`（按创建时间由早到晚），**含 `total`** | — | 否 | — |
| AC-30 | `GET /api/v1/admin/curriculum/kp-reviews/{item_kind}/{item_id}` | → `KpReviewDetail` | `NOT_FOUND` | 否 | — |
| AC-31 | `POST /api/v1/admin/curriculum/kp-reviews/{item_kind}/{item_id}/decision` | `KpReviewDecision` → `KpReviewDecisionResult` | `KP_REVIEW_ALREADY_DECIDED` `CONFLICT_REVISION` `KP_CONTENT_INCOMPLETE` `KP_RELATION_INVALID` `VALIDATION_FAILED` | `kp_review_decide` | `revision`；对已决定条目再次提交 `KP_REVIEW_ALREADY_DECIDED`，不重复生效 |

- `item_kind ∈ ai_draft / version`。`item_id` 在 `ai_draft` 时是 `kp_drafts.id`，在 `version` 时是 `knowledge_point_versions.id`。`revision` 在 `ai_draft` 时是 `kp_drafts.revision`，在 `version` 时是该知识点主表的 `revision`（每次新建版本、审核、发布都使其递增）。
- **决定的前置条件（固定审核对象）**：AC-31 在事务内先锁住目标（`ai_draft` 锁 `kp_drafts` 行；`version` 先锁 `knowledge_points` 行再锁版本行），然后同时检查：①目标 `review_status` 仍是 `pending`，否则 `409 KP_REVIEW_ALREADY_DECIDED`；②请求的 `revision` 与当前一致，否则 `409 CONFLICT_REVISION`；③`version` 目标必须仍是该知识点**唯一**的 `pending` 版本（由上面的“同一新建版本函数”保证至多一个）。管理端与家长端 P-P06 共用这一函数与同一组条件，谁先提交谁生效，另一方得到 `KP_REVIEW_ALREADY_DECIDED`。
- **缺名称的草拟仍可审核**（R2-5）：`KpReviewItem.name` 可空，`ai_draft` 取 `draft_payload.name`，为空时返回 `null`，列表与详情靠稳定的 `kp_code`（`proposed_code`）定位；`missing_fields` 必含 `name`，审核人只能走 `modify_approve` 补全名称后通过。`version` 目标的名称恒非空。
- **AI 草拟的内容契约**（docs/07 §4.12 `draft_payload`；docs/09 §5 的 `KnowledgePointDraft` 已与之对齐（含 `objectives`、`common_errors` 等发布必填项））：AC-30 对 `ai_draft` 返回 `draft: KpDraftContent`，其中**每个字段可为 `null`**，并给出 `missing_fields`（发布必填而草拟没给的字段）与逐字段置信度 `field_confidences`；`missing_fields` 非空时，`approve` 一律 `422 KP_CONTENT_INCOMPLETE`（`detail.missing_fields`），审核人必须走 `modify_approve` 并在 `revised_content` 里补全到可发布内容（再经 §14.5 同一完整性校验）。`version` 目标的内容本来就完整，`missing_fields=[]`。
- **决定**：
  - `approve`：原样通过。`ai_draft` 在同事务内创建（或复用）主表行、写 `published` 版本（`source='ai'`，保留 `ai_call_id`、`confidence`，`origin_channel='ai_draft'`）并**同事务**更新 `latest_version_id`、`current_published_version_id`、主表状态与 `revision`；`version` 直接把该版本置 `published` 并同样更新两条指针（`latest_version_id` 指向它，`current_published_version_id` 指向它）、主表状态与 `revision`。同事务按版本替换关系出边（§14.1）。
  - `modify_approve`：必须给 `revised_content`（完整 `KnowledgePointContent`）。**不覆写**原草拟或原版本，新建 `based_on` 它的版本，`source='human'`、`published`；`kp_drafts.revised_payload` 保存修订内容、`draft_payload` 保持 AI 原值（docs/07 §4.2 第 4 条、§4.12）。`version` 目标的原待审版本**在同一事务里结算**为 `rejected`（版本不可变，只改 `review_status` 与 `reviewed_*`），`review_note` 记 `modified_approved_as_v<n>`，使它离开待审队列且保留原内容；docs/07 的版本状态没有“被取代”一项，用 `rejected` + 标记承载（T015 收口记录（docs/ai/tasks/T015.md）：建议增加 `superseded`）。同事务把**新建的发布版**写入 `latest_version_id` 与 `current_published_version_id`（使 `latest_version_id` 不再指向刚结算为 `rejected` 的旧待审版，P-A04 不会把它当最新版或编辑基准，docs/07 §4.2、§4.8）、更新主表状态、递增 `knowledge_points.revision`、替换关系出边（§14.1）。
  - `reject`：`note` 必填；`ai_draft` 置 `rejected`，`version` 置该版本 `rejected`。已有已发布版本的知识点不受影响。
- **`ai_draft` 复用已有知识点时**（`proposed_code` 对应的主表行已存在）：同样先锁该 `knowledge_points` 行，并执行与 `version` 目标相同的版本前置条件（该知识点没有其他 `pending` 版本、`revision` 一致），再按上面的指针规则写入新发布版；不满足时 `409 KP_REVIEW_ALREADY_DECIDED` / `CONFLICT_REVISION`，草拟保持 `pending`。
- 发布前再做一次 `KP_CONTENT_INCOMPLETE` 与 `KP_RELATION_INVALID` 校验（内容可能是导入的），失败不改状态。发布后异步发布事件（§14.1）；响应里 `events_scheduled=true` 只表示已写入 outbox。

```python
class KpReviewItem(BaseModel):
    item_kind: Literal["ai_draft", "version"]
    item_id: UUID
    kp_code: str                                  # draft 为 proposed_code
    name: str | None                              # ai_draft 草拟缺名称时为 null；前端回退显示 kp_code，详情仍可打开（R2-5）
    unit_code: str | None
    source: Literal["ai", "human"]
    origin_channel: Literal["ai_draft", "manual", "import"]
    confidence: float | None                      # 仅 ai_draft
    has_published_version: bool                   # 为 true 时是“已发布点的新版本”
    created_at: datetime
    revision: int

class KpDraftContent(BaseModel):                  # draft_payload 的投影；全部可空，缺项显式表达
    name: str | None = None
    description: str | None = None
    objectives: list[str] | None = None
    core_concepts: list[str] | None = None
    key_points: list[str] | None = None
    difficulties: list[str] | None = None
    common_errors: list[str] | None = None
    methods: list[str] | None = None
    examples: list[ExampleItem] | None = None
    importance: int | None = None
    difficulty: int | None = None
    lesson_codes: list[str] | None = None
    prerequisite_codes: list[str] | None = None   # 对应 docs/09 的 prerequisite_codes
    source_refs: list[str] | None = None

class KpReviewDetail(KpReviewItem):
    content: KnowledgePointContent | None         # version 取版本内容；ai_draft 为 null
    draft: KpDraftContent | None                  # 仅 ai_draft，取 draft_payload
    missing_fields: list[str]                     # 发布必填而内容缺失的字段；非空则不能 approve
    field_confidences: dict[str, float] | None    # 仅 ai_draft
    published_content: KnowledgePointContent | None   # 供并排对比
    ai_call_id: UUID | None                       # 可经 §16.6 的系统调用查询追溯

class KpReviewDecision(BaseModel):
    revision: int
    action: Literal["approve", "modify_approve", "reject"]
    revised_content: KnowledgePointContent | None = None   # modify_approve 必填
    note: str | None = None                       # reject 必填；其余可选

class KpReviewDecisionResult(BaseModel):
    item_kind: Literal["ai_draft", "version"]
    item_id: UUID
    review_status: Literal["published", "rejected"]
    kp_code: str
    published_version_no: int | None
    settled_version_no: int | None                # modify_approve 时被结算的原待审版本号
    events_scheduled: bool
```

### 14.8 本节响应脱敏检查与新增错误码

本节全部是系统数据，不返回学生信息。需要留意的两处：①`ai_call_id` 指向 `ai_system_calls`（不是学生调用），返回它只是给管理员追溯；②导入报告里的 `message` 只含文件行内容的校验结果，不回显整行原文。

| 错误码 | HTTP | 含义与 `detail` |
| --- | --- | --- |
| `CATALOG_CODE_INVALID` | 422 | 编号不符合 docs/10 §1 格式或与父级不一致 |
| `CATALOG_CODE_EXISTS` | 409 | 编号已存在 |
| `CATALOG_IN_USE` | 409 | 目录节点仍被引用，`detail` 给各类阻挡数量 |
| `CATALOG_ORDER_MISMATCH` | 422 | 排序列表不是现有全部节点的一个排列 |
| `IMPORT_FILE_INVALID` | 400 | 文件类型、编码或结构无法解析（415 用于扩展名不支持） |
| `IMPORT_VALIDATION_FAILED` | 422 | 逐行校验失败，`detail` 为 `ImportReport` |
| `IMPORT_STATUS_NOT_ALLOWED` | 422 | 导入行 `review_status` 不是 `draft`/`pending`（出现在 `ImportRowIssue.code`，整批失败时随 `IMPORT_VALIDATION_FAILED` 返回） |
| `IMPORT_PREVIEW_MISMATCH` | 409 | `commit` 的文件摘要与 `expected_file_sha256` 不符 |
| `KP_CODE_EXISTS` | 409 | 知识点编号已存在 |
| `KP_VERSION_PENDING` | 409 | 最新版本正在待审，不能再编辑 |
| `KP_VERSION_NOT_SUBMITTABLE` | 409 | 该版本不是最新的 `draft` |
| `KP_CONTENT_INCOMPLETE` | 422 | 必填内容缺失，`detail.fields` |
| `KP_RELATION_INVALID` | 422 | 前置/关联不合法，`detail.reason` 见 §14.5 |
| `KP_REVIEW_ALREADY_DECIDED` | 409 | 该审核项已被决定（含家长端 P-P06 先审的情形） |
| `AI_SCENE_NOT_READY` | 409 | 对应场景没有可用的当前配置，`detail.scene_code`（§14.6、同用于 §16） |

## 15. 管理端：题库、出题校验、抽检与 Prompt 暂停 — T014

覆盖 P-A07、P-A08 与 P-A11 中“暂停/恢复自动发布”的部分（Prompt 版本的查看与切换在 §16.5）。通用约定见 §13.1。

### 15.1 范围：管理端管的是“公共题库”

docs/07 §12 把题分成两处：**学生题库**（AI 为某生生成的题、家长私有题、公共题的学生投影，带 `student_id`）和**公共题库**（`public_questions` 等 7 张系统表，只含管理员手工录入或导入的非 AI 题，来源限定 `human / rule`）。管理端点据此划分：

- **公共题库（本节 §15.2～§15.5）**：管理员有完整的录入、编辑、导入、审核、下架与校验查看能力。
- **学生题库中的 AI 题**：管理员没有读学生内容的作用域（§13.1），**不设逐条端点**。管理员能看到的是不含题目内容的聚合状态（§15.7：每个 Prompt 版本下各状态题数、待抽检数、冷启动进度），并能暂停/恢复某个 Prompt 版本的自动发布（§15.6）。逐题审核、改写、抽检、下架由同时是监护人的账号在家长端 P-P05 完成（见 §13.2 注）。
- **硬规则（F-GEN-06、BR-03）**：**没有任何端点能写 `verified`、发布指针或校验结果**。题目只能经“校验轮次全部通过 + 发布事务”成为 `verified`；本节所有写操作最多把题推到 `validating`（并新起一轮校验）、`needs_review`、`rejected`、`retired`。OpenAPI 的请求模型里不存在 `state`、`verified_version_id`、`verified_run_no`、`result` 字段，由测试断言（第八阶段）。
- 学科：A 阶段只开放 `MATH`；`CHN`、`ENG` 在 B 阶段启用前返回 `422 SUBJECT_NOT_ENABLED`。小问题型沿用 `single_choice / multiple_choice / true_false / fill_blank / calculation / word_problem`，整题另有 `composite`（docs/07 §12 开头）。
- 校验在 `worker-compute` 异步执行，作业记录就是 `public_validation_runs` 的轮次行（开始时按七项写齐 `pending`，docs/07 §12.8）。因此本节**没有作业 ID**，前端轮询题目详情（AQ-02）或校验轮次（AQ-06），间隔 `JOB_POLL_INTERVAL`。

### 15.2 公共题列表与详情（P-A07）

| 编号 | 方法与路径 | 页面 | 请求 → 响应 | 错误码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- |
| AQ-01 | `GET /api/v1/admin/public-questions` | P-A07 | 查询 `subject` `state` `origin` `question_type` `difficulty` `kp_code`（任一小问的主/次知识点）`review_reason` `q`（题干包含）→ `Page[PublicQuestionItem]`，**含 `total`** | — | 否 | — |
| AQ-02 | `GET /api/v1/admin/public-questions/{question_id}` | P-A07、P-A08 | → `PublicQuestionDetail` | `NOT_FOUND` | 否 | — |

### 15.3 创建与审核（P-A08）

| 编号 | 方法与路径 | 页面 | 请求 → 响应 | 错误码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- |
| AQ-03 | `POST /api/v1/admin/public-questions` | P-A08 | `PublicQuestionCreate` → 201 `PublicQuestionDetail`（`state=validating`，已起第 1 轮校验） | `QUESTION_CONTENT_INVALID` `KP_NOT_PUBLISHED` `SUBJECT_NOT_ENABLED` `FIGURE_INVALID` | `public_question_create` | 请求头 `Idempotency-Key` 必填；同键同参返回首次结果 |
| AQ-04 | `POST /api/v1/admin/public-questions/{question_id}/reviews` | P-A07、P-A08 | `PublicQuestionReviewAction` → `PublicQuestionReviewResult` | `QUESTION_STATE_INVALID` `QUESTION_VERSION_STALE` `QUESTION_CONTENT_INVALID` `KP_NOT_PUBLISHED` `CONFLICT_REVISION` | 按 `action`：`public_question_approve` `public_question_edit` `public_question_reject` `public_question_retire` | 请求头 `Idempotency-Key` 必填（写 `public_question_reviews.idempotency_key`）；`revision` |
| AQ-05 | `GET /api/v1/admin/public-questions/{question_id}/reviews` | P-A08 | `?cursor=&limit=` → `Page[PublicQuestionReviewItem]`（新的在前） | `NOT_FOUND` | 否 | — |

**四种动作与状态迁移**（对照 docs/05 §1.3、docs/07 §12.19）：

| `action` | 允许的当前状态 | 结果 | 说明 |
| --- | --- | --- | --- |
| `approve` | `needs_review` | `validating`，新起一轮校验 | “人认为可用”不能替代重算（F-GEN-06）：认可后回到校验，通过全部适用项才可能 `verified`。B 阶段语英主观题的 `needs_review → verified` 路径本版不开放 |
| `edit` | `needs_review`、`validating`、`verified` | `validating`，新版本 + 新一轮校验 | 请求带完整新内容 `content`；内容不可变，故新增一行 `public_question_versions`（docs/07 §12.14）；已发布题被改，同事务清除发布指针（旧校验立即作废，F-GEN-04），旧版立刻失去被选用/作答/打印资格 |
| `reject` | `needs_review` | `rejected`（终态） | 保留版本与审核记录 |
| `retire` | `verified` | `retired`（终态） | 请求须带 `before_version_no` = 页面上看到的当前已发布版本，不一致 `QUESTION_VERSION_STALE`（过期确认须重看内容，docs/12 §7）。同事务发布 `generation.QuestionRetired`，按受影响学生拆成每生一条事件（docs/07 §10.8）；响应里的 `affected_student_count` 是提交时刻引用该公共题版本的学生数（只是计数） |

- 任何动作都先核对 `revision` 与（对 `retire`/`edit`）`before_version_no`，决策、版本、状态与审计同事务（docs/07 §12.11）。状态不允许该动作时返回 `409 QUESTION_STATE_INVALID`，`detail.allowed_actions` 给出当前可做的动作，供前端置灰。
- **创建（AQ-03）**：落 `validating`（A 阶段数学题；B 阶段开放题落 `needs_review`），`origin=admin_manual`。知识点用 `knowledge_point_code`，服务端绑定其**当前已发布版本**并固化到 `kp_links`（`KP_NOT_PUBLISHED` 拒绝未发布的点，BR-07）。数学题要通过校验须带 `template_code`、`template_version` 与 `condition_slots`（docs/12 §2.2）；不带则能保存，但 `schema_binding` 项必然失败并转 `needs_review`，响应里不另拦。
- **重复**：创建与编辑后按 docs/12 §6.1 对公共题做同题判断；完全重复不阻断保存，由 `similarity_dedup` 校验项记录并转 `needs_review`。

```python
class ChoiceOption(BaseModel):
    option_id: str                                # 稳定选项 ID，如 "A"
    text: str

class SubQuestionInput(BaseModel):
    sub_index: int                                # 从 1 起，单问为 1
    question_type: Literal["single_choice", "multiple_choice", "true_false",
                           "fill_blank", "calculation", "word_problem"]
    prompt: str
    options: list[ChoiceOption] | None = None     # 选择题必填，顺序即展示顺序
    declared_answer: list[str]                    # 选项 ID 列表，或填空/计算/应用题的答案文本
    answer_constraints: dict[str, Any] = {}       # 单位、精度、取整方式、是否要求简写等，键集合与 docs/12 §5 一致
    solution: str                                 # 解析
    scoring_points: list[str] = []                # B 阶段开放题

class KpLinkInput(BaseModel):
    sub_index: int
    knowledge_point_code: str
    kp_role: Literal["primary", "secondary"]      # 每小问恰一个 primary

class PublicQuestionContent(BaseModel):
    stem: str
    question_type: Literal["single_choice", "multiple_choice", "true_false", "fill_blank",
                           "calculation", "word_problem", "composite"]
    difficulty: int                               # 1～5
    subquestions: list[SubQuestionInput]          # 单问也是 1 项
    kp_links: list[KpLinkInput]
    template_code: str | None = None
    template_version: str | None = None
    condition_slots: dict[str, Any] | None = None
    figure_ids: list[UUID] = []                   # 来自 AQ-09

class PublicQuestionCreate(BaseModel):
    subject: Literal["MATH", "CHN", "ENG"]
    content: PublicQuestionContent

class PublicQuestionReviewAction(BaseModel):
    action: Literal["approve", "edit", "reject", "retire"]
    revision: int                                 # public_questions.revision
    before_version_no: int                        # 审核时看到的版本
    content: PublicQuestionContent | None = None  # edit 必填，其余不得提供
    reason_code: str | None = None                # 分类码，枚举第八阶段与审核原因表一并定
    review_note: str | None = None                # ≤ 500 字，公共题备注，不得含学生信息

class PublicQuestionReviewResult(BaseModel):
    question: PublicQuestionDetail
    review_id: UUID
    validation_run_no: int | None                 # approve / edit 起的新一轮
    affected_student_count: int | None            # retire / edit 已发布题时
```

```python
class PublicQuestionItem(BaseModel):
    id: UUID
    subject: Literal["MATH", "CHN", "ENG"]
    origin: Literal["admin_manual", "admin_import"]
    state: Literal["validating", "needs_review", "verified", "rejected", "retired"]
    review_reason: str | None                     # needs_review 时必有
    question_type: str
    difficulty: int
    stem_preview: str                             # 前 80 字，公共内容
    sub_count: int
    primary_kp_codes: list[str]
    current_version_no: int | None
    verified_version_no: int | None
    updated_at: datetime
    revision: int

class PublicQuestionVersionBrief(BaseModel):
    version_no: int
    previous_version_no: int | None
    source: Literal["human", "rule"]              # 公共题无 AI 来源
    content_sha256: str
    comparison_sha256: str
    created_by_username: str | None
    created_at: datetime

class PublicQuestionDetail(PublicQuestionItem):
    current: PublicQuestionContent | None         # 当前版本全文（公共内容，含答案与解析）
    versions: list[PublicQuestionVersionBrief]
    figures: list[FigureRef]                      # 当前版本引用的配图
    latest_run: ValidationRunItem | None
    allowed_actions: list[Literal["approve", "edit", "reject", "retire"]]

class PublicQuestionReviewItem(BaseModel):
    id: UUID
    action: Literal["approve", "edit", "reject", "retire"]
    before_version_no: int
    after_version_no: int | None
    reviewed_by_username: str
    reviewed_at: datetime
    reason_code: str | None
    review_note: str | None
```

### 15.4 校验轮次（P-A08）

| 编号 | 方法与路径 | 页面 | 请求 → 响应 | 错误码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- |
| AQ-06 | `GET /api/v1/admin/public-questions/{question_id}/validation-runs` | P-A08 | 查询 `run_no`（缺省返回最近 5 轮）→ `list[ValidationRunItem]` | `NOT_FOUND` | 否 | — |
| AQ-07 | `POST /api/v1/admin/public-questions/{question_id}/validation-runs` | P-A08 | `{revision}` → 202 `ValidationRunItem`（新一轮，七项均 `pending`） | `QUESTION_STATE_INVALID` `CONFLICT_REVISION` | `validation_run_start` | `revision`；同一版本已有未完成轮次时返回该轮（`reused: true`，不再起新轮） |

- AQ-07 用于校验基础设施故障（项目停在 `not_run`）或规则版本升级后重验，只允许 `validating`、`needs_review` 的当前版本；`verified` 的题要重验只能走 `edit`（内容不变也要新版本，保证“最终版本”的轮次与摘要绑定，docs/12 §2.2）。
- 七个 `check_code` 与 docs/07 §12.8 一致：`schema_binding`、`independent_review`、`mathcheck`、`choice_uniqueness`、`curriculum_scope`、`kp_mode_match`、`similarity_dedup`。公共题没有 AI 审题调用，`independent_review` 用模板约束与管理员审核证据（docs/12 §3.1），因此无 `review_ai_call_id`、无置信度。

```python
class ValidationCheckItem(BaseModel):
    check_code: Literal["schema_binding", "independent_review", "mathcheck",
                        "choice_uniqueness", "curriculum_scope", "kp_mode_match", "similarity_dedup"]
    result: Literal["pending", "passed", "failed", "not_applicable", "not_run"]
    reason_code: str | None
    failure_action: Literal["regenerate", "needs_review"] | None   # 公共题只会是 needs_review
    text_similarity: float | None
    number_similarity: float | None
    proof_snapshot: dict[str, Any] | None         # 程序结果、知识点证据、比较版本等（公共内容）
    finished_at: datetime | None

class ValidationRunItem(BaseModel):
    run_no: int
    version_no: int
    content_sha256: str
    rule_version: str
    calibration_version: str | None
    is_complete: bool                             # 七项均已出结果
    is_publishable: bool                          # 全部适用项 passed（发布事务仍会再核对）
    checks: list[ValidationCheckItem]             # 恒为七项
    created_at: datetime
```

### 15.5 导入与配图（P-A08）

| 编号 | 方法与路径 | 页面 | 请求 → 响应 | 错误码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- |
| AQ-08 | `POST /api/v1/admin/public-questions/imports` | P-A08 | `multipart/form-data`：`file`（`.json`、`.csv`、`.xlsx`）、`mode`（`preview` / `commit`）、`expected_file_sha256`（`commit` 必填）→ `QuestionImportReport` | `IMPORT_FILE_INVALID` `IMPORT_VALIDATION_FAILED` `IMPORT_PREVIEW_MISMATCH` | `public_question_import`（仅 `commit`） | 预览/提交两步绑定文件摘要；规范比较摘要 `comparison_sha256` 相同的行记 `duplicate` 并跳过 |
| AQ-15 | `GET /api/v1/admin/public-questions/figures/{figure_id}` | P-A07、P-A08 | → 图片二进制（`image/jpeg` 或 `image/png`，`Cache-Control: private, no-store`） | `NOT_FOUND` | 否 | 只读，不写审计 |
| AQ-09 | `POST /api/v1/admin/public-questions/figures` | P-A08 | `multipart/form-data`：`file`（JPEG/PNG，≤ `UPLOAD_MAX_MB`）→ 201 `FigureRef` | `FIGURE_INVALID` | 否 | 同一文件摘要返回同一 `figure_id` |

- 导入的模式、整批阻断、摘要绑定与 §14.4 相同：任何一行有错整批不写入；成功提交的每道题落 `validating`、`origin=admin_import`，各自起第 1 轮校验。导入列与 `PublicQuestionContent` 一一对应，模板文件由第八阶段与 docs/10 §9 的模板放在同一目录。
- **配图读取（AQ-15）**：公共题详情的 `figures: list[FigureRef]` 只带 `figure_id` 与元数据；P-A08 重新打开已有公共题要渲染原图校对题面时，用 `FigureRef.read_path`（即 `/api/v1/admin/public-questions/figures/{figure_id}`）取图。权限 `admin`；只能读 `system/` 前缀下已登记且被某个公共题版本引用、或上传后尚未过期的孤立配图（上传者本人）；不存在或不属于公共配图一律 `404 NOT_FOUND`，不区分原因。鉴权后用内部 `X-Accel-Redirect` 发送，不暴露存储键。**这是独立于 T013 `/files/{file_id}` 的管理端读取路径**：学生侧配图仍走 `/files`，两者的资产与作用域不同（T015 收口记录（docs/ai/tasks/T015.md）：若合并者希望统一入口，在 T013 §4.2 的 `FileKind` 增加 `public_question_figure`，并限定 `admin`）。
- 配图只存**系统存储前缀 `system/`**，不含学生内容：服务端重新编码以剥离 EXIF，计算摘要，返回 `figure_id`；`figure_refs`（docs/07 §12.14）固化 `figure_id` 与摘要。元数据存 docs/07 §12.20 `public_question_figures`；上传后 7 天内未被任何版本引用的孤立文件由每日清理回收。

```python
class QuestionImportRow(BaseModel):
    row_no: int
    action: Literal["create", "duplicate", "error"]
    duplicate_of_question_id: UUID | None
    issues: list[ImportRowIssue]                  # 同 §14.4；另有 KP_NOT_PUBLISHED、SUBJECT_NOT_ENABLED、CONTENT_INVALID

class QuestionImportReport(BaseModel):
    mode: Literal["preview", "commit"]
    file_sha256: str
    can_commit: bool
    committed: bool
    created_question_ids: list[UUID]              # commit 后
    counts: dict[str, int]                        # create / duplicate / error
    rows: list[QuestionImportRow]
    truncated: bool

class FigureRef(BaseModel):
    figure_id: UUID
    read_path: str                             # /api/v1/admin/public-questions/figures/{figure_id}
    sha256: str
    media_type: Literal["image/jpeg", "image/png"]
    width: int
    height: int
```

### 15.6 Prompt 暂停与恢复（P-A11）

docs/12 §7、docs/09 §6：学生题库抽检判错时由同一事务**自动**暂停同一 `generate_question` Prompt 版本的自动发布（该动作在家长端下架流程里，不是管理端端点）。管理员在这里查看原因、**手动暂停**，并在审核原因后**明确恢复**。A 阶段只有 `generate_question` 的 Prompt 版本可暂停。

| 编号 | 方法与路径 | 页面 | 请求 → 响应 | 错误码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- |
| AQ-10 | `GET /api/v1/admin/prompt-pauses` | P-A11 | 查询 `is_paused` → `list[PromptPauseItem]`（该场景全部 Prompt 版本，条数很少，不分页） | — | 否 | — |
| AQ-11 | `POST /api/v1/admin/prompt-versions/{prompt_version_id}/pause` | P-A11 | `PromptPauseRequest` → `PromptPauseItem` | `PROMPT_NOT_PAUSABLE` `CONFLICT_REVISION` | `prompt_pause` | `revision`（尚无暂停行时为 0）；已暂停再次提交返回当前状态，`changed=false` |
| AQ-12 | `POST /api/v1/admin/prompt-versions/{prompt_version_id}/resume` | P-A11 | `PromptResumeRequest` → `PromptPauseItem` | `PROMPT_NOT_PAUSED` `CONFLICT_REVISION` | `prompt_resume` | `revision`；已恢复再次提交返回当前状态 |
| AQ-14 | `POST /api/v1/admin/prompt-versions/{prompt_version_id}/requeue` | P-A11 | `PromptRequeueRequest` → `PromptPauseItem` | `PROMPT_STILL_PAUSED` `NOT_FOUND` | `prompt_requeue` | 幂等登记，见下 |

- **暂停**：同一事务锁定该 Prompt 版本行与（若有）`prompt_pauses` 行，写 `is_paused=true`、`reason_code`、`paused_at` 与审计引用（docs/07 §12.9）。此后该版本新生成的题即使通过全部校验，发布写入时也转 `needs_review`（`review_reason=prompt_paused`），不可被练习、选题、打印读取；**已经 `verified` 的题不受影响**，它们只有经抽检/下架才变化。
- **恢复**：必须给 `review_note`（“审核原因”，docs/12 §7，随审计事件引用保存）并 `acknowledge=true`（“明确恢复”）。同事务置 `is_paused=false`、`resumed_at`，并**必定**为每个受影响学生登记一条重验事件（没有“不重验”的选项；docs/09 §6、docs/12 §7 要求恢复后滞留题重新进入 `validating`、跑完全部校验，不直达 `verified`）；已 `retired` 的保持终态。事件由组合根按学生拆分，写入 outbox，幂等键为 `(prompt_version_id, resumed_at, student)`，同一次恢复重复提交或 outbox 重投都只处理一次。
- **重验入口（AQ-14）**：恢复后若重验事件被丢失或某生处理失败（`held_question_count` 仍大于 0），管理员可对**未暂停**的该版本再次登记重验；幂等键为 `(prompt_version_id, requeue_request_id)`，服务端对仍处于 `needs_review / prompt_paused` 的题按学生重新登记，已在 `validating` 或终态的题不受影响。该版本仍在暂停时 `409 PROMPT_STILL_PAUSED`。响应里的 `requeue_student_count` 是本次登记的学生数，进度看 `held_question_count`（AQ-10 / AQ-13）下降。
- 换用修订模板与恢复是两条路：把场景指向另一个已发布的 Prompt 版本（只影响新任务）用 §16.5 的 `prompt-switch`；本节只管当前版本的自动发布开关。

```python
class PromptPauseItem(BaseModel):
    prompt_version_id: UUID
    template_code: str
    version: str
    schema_version: str
    is_in_current_scene_config: bool              # 是否被 generate_question 当前配置使用
    is_paused: bool
    reason_code: str | None                       # sampling_failed / admin_manual / ...
    paused_at: datetime | None
    resumed_at: datetime | None
    held_question_count: int                      # 全部学生中 needs_review 且 prompt_paused 的 AI 题数（只是计数）
    affected_student_count: int
    revision: int
    changed: bool | None = None                   # 仅 AQ-11/12 的响应
    requeue_student_count: int | None = None      # 仅 AQ-12/14 的响应：本次登记重验的学生数

class PromptPauseRequest(BaseModel):
    revision: int
    reason_code: Literal["admin_manual", "quality_incident"]
    review_note: str | None = None

class PromptResumeRequest(BaseModel):
    revision: int
    review_note: str                              # 1～500 字，必填
    acknowledge: Literal[True]                    # 明确恢复

class PromptRequeueRequest(BaseModel):
    requeue_request_id: UUID                      # 客户端生成，重复提交同值只处理一次
```

### 15.7 AI 题质量聚合（P-A01、P-A11）

| 编号 | 方法与路径 | 页面 | 请求 → 响应 | 错误码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- |
| AQ-13 | `GET /api/v1/admin/question-quality/summary` | P-A01、P-A11 | → `QualitySummary` | — | 否 | — |

只返回计数与配置，**无题目内容、无学生标识**，由 `generation` 的聚合视图计算（§13.1）。

```python
class PromptVersionQuality(BaseModel):
    prompt_version_id: UUID
    template_code: str
    version: str
    is_paused: bool
    state_counts: dict[str, int]                  # generating / validating / gen_failed / needs_review / verified / rejected / retired
    prompt_paused_count: int
    sampling_counts: dict[str, int]               # not_selected / pending / passed / failed / superseded
    student_count: int

class QualitySummary(BaseModel):
    ai_math_first_verified_count: int             # system_state.ai_math_first_verified_count
    cold_start_target: int                        # T_sample_cold，初值 50
    cold_start_remaining: int
    sample_rate: float                            # R_sample，初值 0.10
    by_prompt_version: list[PromptVersionQuality]
    public_bank_state_counts: dict[str, int]      # public_questions 各状态题数
    sampling_pending_total: int                   # 待抽检总数（P-A01 的“待抽检”）
```

### 15.8 本节响应脱敏检查与新增错误码

| 响应模型 | 来源 | 明确不返回 |
| --- | --- | --- |
| `PublicQuestionDetail`、`PublicQuestionContent` 等 | `public_*` 系统表 | 学生标识、学生作答；公共题没有学生内容。`created_by_username` 只给管理员用户名 |
| `ValidationRunItem` | `public_validation_runs` | AI 调用 ID（公共题无）；`proof_snapshot` 只含公共内容 |
| `PromptPauseItem`、`QualitySummary` | `prompt_pauses`、`prompt_versions` 与学生表聚合 | 学生 UUID、题目内容、题目 ID、抽检备注（`review_note` 在学生作用域内，不出现在聚合） |
| `QuestionImportReport` | 上传文件的校验结果 | 不回显整行原文，只给行号、字段与问题码 |

| 错误码 | HTTP | 含义与 `detail` |
| --- | --- | --- |
| `QUESTION_STATE_INVALID` | 409 | 当前状态不允许该动作，`detail.allowed_actions` |
| `QUESTION_VERSION_STALE` | 409 | `before_version_no` 已不是当前/已发布版本，需重新查看内容 |
| `QUESTION_CONTENT_INVALID` | 422 | 题目内容不合法，`detail.errors[]`（字段路径、问题码） |
| `KP_NOT_PUBLISHED` | 422 | 引用的知识点没有已发布版本，`detail.codes` |
| `SUBJECT_NOT_ENABLED` | 422 | 该学科本阶段未开放（B 阶段前的 `CHN`、`ENG`） |
| `FIGURE_INVALID` | 422 | 配图类型、大小或解码失败 |
| `PROMPT_NOT_PAUSABLE` | 422 | 该 Prompt 版本不属于 `generate_question` |
| `PROMPT_NOT_PAUSED` | 409 | 该版本当前未暂停 |
| `PROMPT_STILL_PAUSED` | 409 | 该版本仍在暂停，不能登记重验（先恢复） |

导入类错误码 `IMPORT_FILE_INVALID`、`IMPORT_VALIDATION_FAILED`、`IMPORT_PREVIEW_MISMATCH` 与 §14.8 共用。

## 16. 管理端：AI 厂商、模型、场景、Prompt 版本、调用日志与计量 — T014

覆盖 P-A09～P-A12。依据 docs/09 §2～§7、docs/07 §3.10、§11。通用约定见 §13.1；编号 `AI-xx`。

### 16.1 规则

- **API Key 只写不读**：只有 AI-03（创建时可带）与 AI-05 能提交明文 Key；AI-05 与 AI-06（清除）须带 `current_password`，AI-03 在请求带 `api_key` 时同样须带（不带 Key 的创建不要求；决策 0014、docs/13 §10.6）；任何响应只返回 `has_api_key` 与 `api_key_last4`（授权接口临时解密后截取，docs/07 §11.1），既不返回密文、`api_key_key_ver`，也不返回完整 Key 或其哈希。请求体日志脱敏器过滤 `api_key`（§13.1）。
- **端点变更使旧测试失效**：`base_url` 变化时同事务 `endpoint_revision + 1`，并把厂商 `is_enabled` 置 `false`，旧探针结果不再被采信；重新启用须给 `confirm_endpoint_identity=true`（管理员已核实厂商身份、服务地域与能力，docs/09 §2）。
- **启用顺序**：厂商必须已配 Key 才能启用（`PROVIDER_KEY_MISSING`）；模型可在厂商启用前登记和测试；场景配置要求主/备模型与其厂商均已启用且探针通过（§16.5）。已被当前场景引用的厂商/模型可以停用，历史调用继续可查，被影响的场景变为“未就绪”，响应里的 `warnings` 列出（docs/07 §11.2）。
- **出站安全**：`base_url` 须 `https`，不得带用户信息、查询串、片段，主机名不得解析到内网/回环/链路本地地址（防 SSRF），每次实际调用前再校验一次；违反 `422 BASE_URL_INVALID`。
- **重输密码范围**：厂商、模型、场景、Prompt 切换、探针**不要求** `current_password`；第三方图片厂商清单的**每一个写操作**（新增、修改、启停、核实）都要求（§16.4，docs/07 §3.10）。
- **配置版本化**：场景路由、阈值或 Prompt 有变化时新增 `ai_scene_configs` 行，旧行只关闭 `is_current`；已入队的任务继续用入队时固定的版本（docs/07 §11.3），响应里不提供“修改既有配置行”的路径，**唯一能改既有行的是启用开关**（AI-21）。
- **没有 Prompt 内容的写入口**：A 阶段 Prompt 由代码导入、不可修改（docs/07 §11.5）；管理端只读查看与切换（AI-22～24），V1.1 开放编辑时新增端点。
- **调用日志的受限读取**：行级日志只经“元数据行视图”（§13.1）：不含 `parsed_result`、`validation_summary`、`request_options`、请求/图片摘要、`business_id`、重试链外的业务内容。原始输出明文只经 AI-28（受控例外 ②），且 AI-28 只服务系统调用；学生调用的原文须按学生与业务记录授权，走 T013 §12.3.2（见 §16.7）。

### 16.2 厂商与 API Key（P-A09）

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 重输密码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- |
| AI-01 | `GET /api/v1/admin/ai/providers` | → `AiProviderList`（条数很少，不分页） | — | 否 | 否 | — |
| AI-02 | `GET /api/v1/admin/ai/providers/{provider_id}` | → `AiProviderItem` | `NOT_FOUND` | 否 | 否 | — |
| AI-03 | `POST /api/v1/admin/ai/providers` | `AiProviderCreate` → 201 `AiProviderItem`（`is_enabled=false`） | `PROVIDER_CODE_EXISTS` `BASE_URL_INVALID` `VALIDATION_FAILED` | 否 | `ai_provider_create` | `code` 唯一键防重 |
| AI-04 | `PATCH /api/v1/admin/ai/providers/{provider_id}` | `AiProviderPatch` → `AiProviderResult` | `BASE_URL_INVALID` `PROVIDER_KEY_MISSING` `ENDPOINT_NOT_CONFIRMED` `IMAGE_VENDOR_IDENTITY_LOCKED` `CONFLICT_REVISION` | 否 | `ai_provider_update` | `revision` |
| AI-05 | `PUT /api/v1/admin/ai/providers/{provider_id}/api-key` | `AiProviderKeySet` → `AiProviderResult` | `VALIDATION_FAILED` `CONFLICT_REVISION` `REAUTH_REQUIRED` `REAUTH_RATE_LIMITED` | 是 | `ai_provider_key_set` | `revision`；覆盖式，重复提交同值等价 |
| AI-06 | `POST /api/v1/admin/ai/providers/{provider_id}/api-key/clear` | `AiProviderKeyClear` → `AiProviderResult`（同事务 `is_enabled=false`） | `CONFLICT_REVISION` `REAUTH_REQUIRED` `REAUTH_RATE_LIMITED` | 是 | `ai_provider_key_clear` | `revision`；无 Key 时幂等返回当前状态 |

- 厂商编码 `code` 创建后不可改（历史调用快照引用）；`adapter_kind` 创建后不可改，换协议须新建厂商。AI-04 可改 `display_name`、`base_url`、`max_concurrency`、`is_enabled`。**若该厂商已关联图片厂商清单行且该行已有学生授权记录，`base_url` 的主机（scheme + host + port）不可变更**（接收方变化，见 §16.4），否则 `409 IMAGE_VENDOR_IDENTITY_LOCKED`；仅路径部分的变化按“改前缀”处理，使关联清单行停用并待重新核实。
- **启用（`is_enabled: false → true`）前置**：已有 Key，且 `confirm_endpoint_identity=true`；否则分别返回 `409 PROVIDER_KEY_MISSING`、`422 ENDPOINT_NOT_CONFIRMED`。停用不需要确认。
- AI-05 的 Key 由服务端立即用当前 `k_secrets` 版本加密，响应只带末四位；Key 的字符集与长度只做通用校验（8～512 字符、无空白），其格式不由本接口判断，以探针结果为准；短于 8 的值 `422 VALIDATION_FAILED`。
- **统一掩码规则**（AI-01～AI-06 及一切返回 `AiProviderItem` 的响应共用同一函数）：只有当 Key 长度 ≥ 16 时才返回 `api_key_last4`（末四位至多暴露 25%）；长度 8～15 时 `api_key_last4=null`，只返回 `has_api_key=true`，响应与界面都不显示任何 Key 字符。末四位由授权的配置接口临时解密后在服务内计算，不另存。

```python
class AiProviderItem(BaseModel):
    id: UUID
    code: str
    display_name: str
    base_url: str
    adapter_kind: str                          # 已注册类型，A 阶段只有 "openai_compatible"
    endpoint_revision: int
    has_api_key: bool
    api_key_last4: str | None                  # 仅 Key 长度 ≥ 16 时给末四位；更短的 Key 或无 Key 为 null
    max_concurrency: int
    is_enabled: bool
    used_by_scenes: list[str]                  # 当前场景配置引用该厂商模型的 scene_code
    image_vendor_code: str | None              # 关联的图片厂商清单行（若有，§16.4）
    updated_by_username: str | None
    updated_at: datetime
    revision: int

class AiProviderList(BaseModel):
    items: list[AiProviderItem]
    adapter_kinds: list[str]                   # 供创建表单下拉

class AiProviderCreate(BaseModel):
    code: str                                  # 小写字母、数字、下划线，2～32
    display_name: str
    base_url: str
    adapter_kind: str
    max_concurrency: int = 2                   # ≥ 1
    api_key: str | None = None                 # 可在创建时一并写入；永不回显
    current_password: str | None = None        # 带 api_key 时必填（§13.1）

class AiProviderPatch(BaseModel):
    revision: int
    display_name: str | None = None
    base_url: str | None = None                # 变化 → endpoint_revision + 1 且停用
    max_concurrency: int | None = None
    is_enabled: bool | None = None
    confirm_endpoint_identity: bool = False    # 启用时必须为 true

class AiProviderKeySet(BaseModel):
    revision: int
    api_key: str
    current_password: str                      # 重输密码（§13.1）

class AiProviderKeyClear(BaseModel):
    revision: int
    current_password: str

class AiProviderResult(BaseModel):
    provider: AiProviderItem
    warnings: list[AiWarning]                  # AiWarning{code, scene_code?, model_id?}，如 SCENE_NOT_READY
```

### 16.3 模型与连接测试（P-A09）

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 重输密码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- |
| AI-07 | `GET /api/v1/admin/ai/models` | 查询 `provider_id` `is_enabled` → `list[AiModelItem]`（不分页） | — | 否 | 否 | — |
| AI-08 | `GET /api/v1/admin/ai/models/{model_id}` | → `AiModelItem` | `NOT_FOUND` | 否 | 否 | — |
| AI-09 | `POST /api/v1/admin/ai/models` | `AiModelCreate` → 201 `AiModelItem`（`is_enabled=false`） | `MODEL_EXISTS` `NOT_FOUND`（厂商）`VALIDATION_FAILED` | 否 | `ai_model_create` | `(provider, model_code, model_revision)` 唯一键防重 |
| AI-10 | `PATCH /api/v1/admin/ai/models/{model_id}` | `AiModelPatch` → `AiModelResult` | `VALIDATION_FAILED` `CONFLICT_REVISION` | 否 | `ai_model_update` | `revision` |
| AI-11 | `POST /api/v1/admin/ai/models/{model_id}/probes` | `ProbeRequest` → 200 `ProbeResult`（**同步**，见下） | `IDEMPOTENCY_KEY_REQUIRED` `IDEMPOTENCY_KEY_REUSED` `PROVIDER_KEY_MISSING` `PROBE_KIND_UNSUPPORTED` `PROBE_IN_PROGRESS` `BASE_URL_INVALID` | 否 | `ai_probe_run` | 请求头 `Idempotency-Key` 必填（探针会产生厂商调用与费用）：同键同参重放返回**首次的 `ProbeResult`**，不再向厂商发请求；同键异参 `IDEMPOTENCY_KEY_REUSED`。另：同一模型同一时刻只有一个探针在飞，不同键的并发请求得 `PROBE_IN_PROGRESS` |
| AI-12 | `GET /api/v1/admin/ai/models/{model_id}/probes` | → `list[ProbeResult]`（当前端点版本下每种探针最近一次，另附上一版本的最近一次） | `NOT_FOUND` | 否 | 否 | — |

- `model_code`、`model_revision`、`ai_provider_id` 创建后不可改（调用快照引用）；要换修订就新建一行。AI-10 可改能力声明、`max_tokens`、`temperature`、超时、重试、价格与 `is_enabled`。价格内容（`price_schedule`）有变化时 `price_version` 必须同时变化，否则 `422 VALIDATION_FAILED`（`detail.errors[].code=price_version_unchanged`），以免历史费用快照与当前价格混淆。
- **探针为什么同步**：docs/07 没有“探针作业”表，探针结果就是 `ai_system_calls` 的一行（`probe_kind` 必填、场景三列为空，§11.9）。探针的有效超时固定为 `min(default_timeout_ms, 60000)` 毫秒（模型字段允许至 120 秒，但探针不超过 60 秒），故这是**唯一一个在请求内等待外部 AI 响应的管理端点**：nginx 对该路径的读超时须 ≥ 75 s（部署项，已在 docs/07 §15.2 落实）。连接断开后探针仍落库，结果可由 AI-12 取回。
- **发送前持久占位**（R2-7）：处理顺序固定为 ①通过权限、校验 `probe_kind` 与同模型互斥；②**同一事务内**先写 `api_request_replays` 回执（唯一键 `(管理员, 键摘要)`，`student_id` 为空）与一行 `ai_system_calls(state=in_flight, probe_kind, endpoint_revision)`，**固定 `call_id`**，回执只保存该 `call_id`，提交；③提交之后才向厂商发请求；④结束时按 `call_id` 条件更新该行为终态（`schema_passed/schema_failed/timeout/transport_error/provider_error`）。此后同键重放一律按该 `call_id` 读取并返回当前 `ProbeResult`：`in_flight`（请求仍在飞，返回当前进度，不再发请求）、终态，或 `interrupted`。**应用在第③步之后、第④步之前退出**（厂商可能已收到请求）时，该行由启动自检/超时清理按 docs/07 §11.6 的口径改为 `interrupted`（交付与用量未知，不重试、不当作成功）；重放得到 `interrupted`，用户若要重试须换一个新的 `Idempotency-Key`（视为新的探针，另计费用）。第②步之后、第③步之前失败则回执与 `in_flight` 行同事务回滚或同样落为 `interrupted`，不产生未对账的外发。
- 探针只使用固定的合成输入（无个人信息的短文本；合成题图），不使用真实作业；**不经 `image_gate`、不要求学生授权、不要求厂商已在图片清单内**，但仍受出站安全约束（§16.1）。探针调用走与业务相同的适配器，只发一次请求，不重试、不切备用，**按实际用量计入系统用量日表**。
- 图片探针要求模型声明 `is_image_capable=true`，文本探针要求能完成约定 JSON；`schema_passed` 才算“能力得到当前端点验证”。`ProbeResult.is_current` 仅当探针的 `endpoint_revision` 等于厂商当前值时为 `true`，场景配置只采信 `is_current` 且 `state=schema_passed` 的结果（docs/07 §11.9）。

```python
class AiModelItem(BaseModel):
    id: UUID
    ai_provider_id: UUID
    provider_code: str
    model_code: str
    model_revision: str
    is_image_capable: bool
    is_schema_capable: bool
    max_tokens: int
    temperature: Decimal
    default_timeout_ms: int
    default_n_retry: int
    price_version: str | None
    currency: str | None                       # 三字母币种
    price_schedule: PriceSchedule | None
    is_enabled: bool
    text_probe_ok: bool                        # 当前端点版本下最近文本探针 schema_passed
    image_probe_ok: bool                       # 同上，图片
    used_by_scenes: list[str]
    updated_by_username: str | None
    updated_at: datetime
    revision: int

class PriceSchedule(BaseModel):
    effective_from: datetime
    unit: Literal["per_million_tokens"]
    rates: dict[Literal["input", "output", "cache_read", "cache_write", "other"], Decimal]

class AiModelCreate(BaseModel):
    ai_provider_id: UUID
    model_code: str
    model_revision: str
    is_image_capable: bool = False
    is_schema_capable: bool = False
    max_tokens: int
    temperature: Decimal                       # 区间随模型能力校验
    default_timeout_ms: int                    # 1000～120000
    default_n_retry: int                       # 0～3
    price_version: str | None = None
    currency: str | None = None
    price_schedule: PriceSchedule | None = None

class AiModelPatch(BaseModel):
    revision: int
    is_image_capable: bool | None = None
    is_schema_capable: bool | None = None
    max_tokens: int | None = None
    temperature: Decimal | None = None
    default_timeout_ms: int | None = None
    default_n_retry: int | None = None
    price_version: str | None = None
    currency: str | None = None
    price_schedule: PriceSchedule | None = None
    is_enabled: bool | None = None

class AiModelResult(BaseModel):
    model: AiModelItem
    warnings: list[AiWarning]

class ProbeRequest(BaseModel):
    probe_kind: Literal["text", "image"]

class ProbeResult(BaseModel):
    call_id: UUID                              # ai_system_calls.id，可到 AI-27/AI-28 查看
    probe_kind: Literal["text", "image"]
    endpoint_revision: int
    is_current: bool
    state: Literal["in_flight", "schema_passed", "schema_failed", "timeout",
                   "transport_error", "provider_error", "interrupted"]
    error_code: str | None                     # 分类码，不含厂商原文
    actual_model: str | None
    elapsed_ms: int | None
    schema_ok: bool | None
    sent_at: datetime
```

### 16.4 第三方图片厂商清单（P-A09，重输密码）

清单决定哪些厂商能收到**裁剪、遮挡后的题目图片**（F-REC-11、BR-11）。每一个写操作都要重输密码（docs/07 §3.10），校验顺序与失败行为见 §13.1。

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 重输密码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- |
| AI-13 | `GET /api/v1/admin/ai/image-vendors` | → `list[ImageVendorItem]`（不分页） | — | 否 | 否 | — |
| AI-14 | `POST /api/v1/admin/ai/image-vendors` | `ImageVendorCreate` → 201 `ImageVendorItem`（`is_enabled=false`） | `REAUTH_REQUIRED` `REAUTH_RATE_LIMITED` `IMAGE_VENDOR_EXISTS` `IMAGE_VENDOR_PREFIX_INVALID` `NOT_FOUND`（关联厂商） | **是** | `image_vendor_create` | `vendor_code` 唯一键防重 |
| AI-15 | `PATCH /api/v1/admin/ai/image-vendors/{vendor_code}` | `ImageVendorPatch` → `ImageVendorItem` | `REAUTH_REQUIRED` `REAUTH_RATE_LIMITED` `IMAGE_VENDOR_PREFIX_INVALID` `IMAGE_VENDOR_IDENTITY_LOCKED` `IMAGE_VENDOR_NOT_READY` `CONFLICT_REVISION` | **是** | `image_vendor_update` | `list_version` |
| AI-16 | `POST /api/v1/admin/ai/image-vendors/{vendor_code}/verification` | `ImageVendorVerify` → `ImageVendorItem` | `REAUTH_REQUIRED` `REAUTH_RATE_LIMITED` `CONFLICT_REVISION` | **是** | `image_vendor_verify` | `list_version` |

- **并发令牌是 `list_version`**（不是 `revision`）：请求带当前 `list_version`，不一致返回 `409 CONFLICT_REVISION`，`detail.field="list_version"`。每次成功写入 `list_version + 1`，`image_gate` 在外发前据此复核（docs/07 §3.10、docs/09 §4 第 2 项）。重输密码失败**不**递增。
- **启用前置**（AI-15 `is_enabled: false → true`）：①已核实（`endpoint_verified_at` 非空且晚于最近一次 `allowed_endpoint_prefix` 变更）；②已关联 `ai_provider_id`，且该厂商已启用；③该厂商下至少一个图片能力模型的图片探针当前有效（§16.3）；④`allowed_endpoint_prefix` 是该厂商 `base_url` 的前缀。任一不满足 `409 IMAGE_VENDOR_NOT_READY`，`detail.missing ⊆ {verification, provider_link, provider_enabled, image_probe, prefix_mismatch}`。
- **接收方身份与授权范围绑定在稳定的清单记录上**（F-PRO-02、F-REC-11）：家长授权以 `image_consents.vendor_id` 为键，授权的是“该厂商、该地域、该用途”。因此一旦该清单行有任何学生授权记录（`image_consents` 存在行，含已撤回），以下字段**不可再改**，否则 `409 IMAGE_VENDOR_IDENTITY_LOCKED`（`detail.fields`）：`vendor_code`（任何时候都不可改）、`ai_provider_id`（不可替换或解除关联）、`service_region`、`purpose_summary`、`allowed_endpoint_prefix` 的主机部分。接收方、地域、用途或主机变化，一律**新建一条清单记录（新 `vendor_code`）**，家长在 P-P18 对新记录重新授权；旧记录可停用，旧授权不会自动迁移。尚无任何授权记录的清单行可以修改这些字段，但同事务清空核实并停用（见下条）。`display_name`、同主机下的路径前缀可改。
- **首次授权与接收方变更串行**（R2-1）：“清单行是否已有授权记录”与“家长首次授权”必须在**同一个清单行锁**下判断并提交。AI-15、AI-04（含改 `base_url`）判断接收方字段能否变更时，先对 `image_vendor_allowlist` 该行 `SELECT … FOR UPDATE`，再检查 `image_consents` 是否存在行并据此写入；T013 §12.2.4 家长首次授权须在同一事务内先取同一清单行的 `FOR UPDATE`（或 `FOR SHARE` 且与本行写入互斥的等价门闩），在锁内复核该行 `list_version`、`is_enabled` 与接收方字段后才插入授权行。两者竞争时只有一个先提交：授权先提交，则接收方变更见到授权行并 `409 IMAGE_VENDOR_IDENTITY_LOCKED`；变更先提交，则授权在锁内发现 `list_version` 已变化，按 T013 的既有口径要求家长重新确认。与最终交接的先后边界：清单停用与接收方变更一经提交，此后任何 `image_gate` 交接（持授权行锁、复核 `list_version`）都按新状态拦截；已越过 `image_gate` 的在途请求不被撤回，只对“提交之前就已进入交接”的请求有效。该约束需 T013 同步，登记于任务记录“T015 收口记录（docs/ai/tasks/T015.md）”。
- **清单停用与实际写出串行**（R3-1）：`image_gate` 的取锁顺序固定为 **先 `image_vendor_allowlist` 该行（`FOR SHARE`），再该生授权行（`FOR UPDATE`）**，且清单行共享锁一直保持到本次请求的请求头与请求体**交接给传输层完成**（写出动作返回）为止，而不是只覆盖复核。AI-15、AI-04、首次授权的清单行写入使用 `FOR UPDATE`，与该共享锁互斥。结果只有两种：①停用/改接收方先提交 → `image_gate` 在锁内看到 `is_enabled=false`（或 `list_version` 变化）→ 本次外发**字节数为零**，拦为 `awaiting_auth`；②交接先取得共享锁 → 停用等待该次写出完成（受传输层写超时约束，不含等待响应）后才提交，**已完成的交接保留原 `image_dispatches` 记录**，其后的所有交接按新状态拦截。响应的等待发生在锁外（docs/09 §2 `image_gate` 行），不延长清单锁。
- **外发交接复核实际接收方**：`image_gate` 在上述两把锁内，比对本次实际请求的目标主机与端点是否匹配该 `vendor_id` 当前的 `allowed_endpoint_prefix`，并核对授权行的 `vendor_id`、`list_version` 与本次发送所依据的一致（docs/09 §4 第 1、2 项）；清单行被停用、前缀不匹配或 `list_version` 已变化的任务一律拦为 `awaiting_auth`，不会因为清单行换了接收方而沿用旧授权。
- **改前缀即失去核实**：`allowed_endpoint_prefix`、`service_region`、`ai_provider_id` 或 `purpose_summary` 变化时同事务清空 `endpoint_verified_at/by` 并置 `is_enabled=false`（docs/09 §2“端点变更须重新核实”）；之后只能经 AI-16 重新核实再启用。**停用立即生效**：此后指向该厂商的图片发送在 `image_gate` 第 2 项被拦为 `awaiting_auth`，排队任务不受额外通知，下次执行即被拦（docs/09 §4）。
- **学生授权不受清单写入影响**：`image_consents` 以 `vendor_id` 为键，清单行的修改与启停不会改写家长的授权状态或版本；撤回仍只在家长端发生（T013）。`granted_student_count` 只是计数，供管理员评估停用影响。
- 核实（AI-16）要求三项声明全部为 `true`（身份、地域、图片能力），服务端写 `endpoint_verified_at = now()`、`endpoint_verified_by = 当前管理员`。

```python
class ImageVendorItem(BaseModel):
    vendor_code: str
    ai_provider_id: UUID | None
    provider_code: str | None
    display_name: str                          # 向家长展示的全称
    purpose_summary: str
    service_region: str
    allowed_endpoint_prefix: str
    is_enabled: bool
    endpoint_verified_at: datetime | None
    endpoint_verified_by_username: str | None
    granted_student_count: int                 # 当前对该厂商授权有效的学生数（只是计数）
    list_version: int
    updated_by_username: str | None
    updated_at: datetime

class ImageVendorCreate(BaseModel):
    current_password: str
    vendor_code: str                           # 小写字母、数字、下划线，2～32
    ai_provider_id: UUID | None = None
    display_name: str                          # 1～100
    purpose_summary: str                       # 1～500，家长可见
    service_region: str                        # 如 cn-mainland
    allowed_endpoint_prefix: str               # 须 https://

class ImageVendorPatch(BaseModel):
    current_password: str
    list_version: int
    ai_provider_id: UUID | None = None         # 显式传 null 表示解除关联
    display_name: str | None = None
    purpose_summary: str | None = None
    service_region: str | None = None
    allowed_endpoint_prefix: str | None = None
    is_enabled: bool | None = None

class ImageVendorVerify(BaseModel):
    current_password: str
    list_version: int
    confirm_vendor_identity: bool
    confirm_service_region: bool
    confirm_image_capability: bool
```

> `ImageVendorPatch` 中，请求里**没出现**的字段表示不修改；`ai_provider_id` 须区分“未出现”与“显式 null”，由服务端按请求 JSON 的键集合判断（Pydantic `model_fields_set`）。

### 16.5 场景路由、阈值与 Prompt 版本（P-A10、P-A11）

八个场景由迁移代码预置（docs/07 §11.3 表），管理端**不能新建或删除场景**，只能为已有场景发布新的配置版本。

| 编号 | 方法与路径 | 页面 | 请求 → 响应 | 错误码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- |
| AI-17 | `GET /api/v1/admin/ai/scenes` | P-A10 | → `list[AiSceneItem]`（恒为 8 项） | — | 否 | — |
| AI-18 | `GET /api/v1/admin/ai/scenes/{scene_code}/configs` | P-A10 | `?cursor=&limit=` → `Page[AiSceneConfigItem]`（新的在前，**含 `total`**） | `NOT_FOUND` | 否 | — |
| AI-19 | `POST /api/v1/admin/ai/scenes/{scene_code}/configs` | P-A10 | `AiSceneConfigCreate` → 201 `AiSceneConfigResult` | `SCENE_CONFIG_INVALID` `CONFLICT_REVISION` `NOT_FOUND` | `ai_scene_config_create`（含 `make_current` 时另写 `ai_scene_config_activate`） | `base_config_id` + `base_revision` 必须是当前配置 |
| AI-20 | `POST /api/v1/admin/ai/scenes/{scene_code}/configs/{config_id}/current` | P-A10 | `{revision}` → `AiSceneConfigResult`（切回某个历史版本） | `SCENE_CONFIG_INVALID` `CONFLICT_REVISION` `NOT_FOUND` | `ai_scene_config_activate` | `revision`（目标行）；已是当前时 `changed=false` |
| AI-21 | `PATCH /api/v1/admin/ai/scenes/{scene_code}/configs/{config_id}` | P-A10 | `{revision, is_enabled}` → `AiSceneConfigResult` | `SCENE_CONFIG_INVALID` `CONFLICT_REVISION` | `ai_scene_config_enable` | `revision`；只能改启用开关 |
| AI-22 | `POST /api/v1/admin/ai/scenes/{scene_code}/prompt-switch` | P-A11 | `PromptSwitch` → `AiSceneConfigResult` | `SCENE_CONFIG_INVALID` `CONFLICT_REVISION` `NOT_FOUND` | `ai_prompt_switch` | `base_config_id` + `base_revision` |
| AI-23 | `GET /api/v1/admin/ai/prompt-templates` | P-A11 | 查询 `scene_code` → `list[PromptTemplateItem]`（含各版本摘要，不含正文） | — | 否 | — |
| AI-24 | `GET /api/v1/admin/ai/prompt-versions/{prompt_version_id}` | P-A11 | → `PromptVersionDetail`（含正文与输出 Schema） | `NOT_FOUND` | 否 | — |

规则：

- **创建配置（AI-19）= 复制当前配置并改动**：请求只带要改的字段，其余沿用 `base_config_id` 指向的行；服务端分配 `config_version`（`ai-<yyyymmdd>-<序号>`，如 `ai-20261204-2`），写新行；`make_current=true`（默认）时同事务把旧当前行 `is_current` 置 `false`、新行置 `true`。`base_*` 不是当前配置时 `409 CONFLICT_REVISION`（防止两个管理员互相覆盖）。
- **Prompt 切换（AI-22）**只是上面的特例：仅替换 `prompt_version_id`，其余沿用，必产生新配置版本并设为当前；**不改任何 Prompt 内容**（A 阶段只读，docs/07 §11.5）。只影响新入队任务，已入队任务沿用旧版本（docs/09 §6）。Prompt 版本的暂停/恢复在 §15.6，与路由切换是两件事。
- **一致性校验**：AI-19～AI-22 在写入前统一校验，失败 `422 SCENE_CONFIG_INVALID`，`detail.errors[] = {field, reason, model_id?}`，`reason` 取值：

| `reason` | 含义 |
| --- | --- |
| `same_model` | 主、备模型相同 |
| `model_not_enabled` / `provider_not_enabled` | 模型或其厂商未启用 |
| `capability_missing` | 缺所需能力：全部场景要 `is_schema_capable`；`recognize_image`、`recheck_image` 还要 `is_image_capable` |
| `probe_missing` | 当前端点版本下没有对应能力的有效探针结果（文本场景要文本探针，图片场景要图片探针，§16.3） |
| `prompt_scene_mismatch` | Prompt 版本不属于该场景，或不是已发布版本 |
| `threshold_out_of_range` | `t_conf_*` 或覆盖值不在 [0,1] |
| `threshold_path_invalid` | `threshold_overrides` 的字段路径不在该场景输出 Schema 中 |
| `param_out_of_range` | 超时、重试、并发非正或超界；`n_retry` 0～3 |
| `review_not_independent` | `review_question` 的主模型与 `generate_question` 当前主模型相同（docs/09 §3；运行时仍按实际生成模型再排除） |
| `fallback_unsupported` | `recheck_image` 没有独立备用时不得配置与主模型相同的备用 |

- **图片场景与图片厂商清单**：配置时只要求能力与探针（上表），**不强制**目标厂商已在清单内启用——未在清单内的厂商在运行时由 `image_gate` 第 2 项拦截为 `awaiting_auth`（docs/09 §4）。服务端对此在 `warnings` 里给出 `IMAGE_VENDOR_NOT_ENABLED{model_id}`，让管理员知道该路由现在不会外发。**修改场景配置不会绕过任何学生授权**；备用厂商对每个学生是否已授权由 `image_gate` 逐次判断。
- **阈值**：`t_conf_critical`、`t_conf_other` 的缺省值 0.900 / 0.850；低于默认值允许，但响应 `warnings` 带 `THRESHOLD_BELOW_DEFAULT` 并在审计 `object_kind=ai_scene_config` 中体现（A 阶段样本校准在第九阶段，`calibration_ref` 只是引用）。
- **启用开关（AI-21）**：`is_enabled=false` 时，新任务对该场景的入队被拒绝 `AI_SCENE_NOT_READY`（§14.8 已定义），已入队任务执行时再检查开关。

```python
class AiSceneItem(BaseModel):
    scene_code: Literal["recognize_image", "recheck_image", "classify_mistake", "analyze_cause",
                        "generate_question", "review_question", "write_report", "draft_knowledge_point"]
    includes_image: bool                       # 该场景是否发送像素
    current: AiSceneConfigItem | None          # is_current 的配置；恒有值，迁移预置
    is_ready: bool                             # is_enabled 且路由校验通过
    not_ready_reasons: list[str]               # 同 SCENE_CONFIG_INVALID 的 reason，另有 scene_disabled
    version_count: int

class AiSceneConfigItem(BaseModel):
    id: UUID
    scene_code: str
    config_version: str
    primary_model: ModelBrief                  # ModelBrief{id, provider_code, model_code, model_revision, is_enabled}
    fallback_model: ModelBrief | None
    prompt_version: PromptVersionBrief         # PromptVersionBrief{id, template_code, version, schema_version, content_sha256}
    timeout_ms: int
    n_retry: int
    max_concurrency: int
    t_conf_critical: Decimal
    t_conf_other: Decimal
    threshold_overrides: dict[str, Decimal]
    calibration_ref: str | None
    is_current: bool
    is_enabled: bool
    updated_by_username: str | None
    created_at: datetime
    revision: int

class AiSceneConfigCreate(BaseModel):
    base_config_id: UUID                       # 必须是该场景当前配置
    base_revision: int
    primary_model_id: UUID | None = None       # 以下字段缺省 = 沿用 base
    fallback_model_id: UUID | None = None
    clear_fallback: bool = False               # true 表示去掉备用（与 fallback_model_id 互斥）
    prompt_version_id: UUID | None = None
    timeout_ms: int | None = None
    n_retry: int | None = None
    max_concurrency: int | None = None
    t_conf_critical: Decimal | None = None
    t_conf_other: Decimal | None = None
    threshold_overrides: dict[str, Decimal] | None = None
    calibration_ref: str | None = None
    is_enabled: bool = True
    make_current: bool = True

class PromptSwitch(BaseModel):
    base_config_id: UUID
    base_revision: int
    prompt_version_id: UUID

class AiSceneConfigResult(BaseModel):
    config: AiSceneConfigItem
    changed: bool                              # false：请求与现状等价，未写新版本
    warnings: list[AiWarning]

class PromptVersionBrief(BaseModel):
    id: UUID
    template_code: str
    version: str
    schema_version: str
    content_sha256: str                        # 十六进制
    published_at: datetime
    is_in_current_config: bool
    is_paused: bool | None                     # 仅 generate_question 的版本有值（§15.6）

class PromptTemplateItem(BaseModel):
    id: UUID
    scene_code: str
    template_code: str
    display_name: str
    versions: list[PromptVersionBrief]         # 新的在前

class PromptVersionDetail(PromptVersionBrief):
    content: str                               # 模板原文，只含模板与变量位，不含学生数据
    output_schema: dict[str, Any]
    published_by_username: str | None          # 代码导入时为 null
```

### 16.6 调用统计与日志（P-A12）

统计与日志是同一事实的两种视图：**统计**来自每日聚合表（`ai_usage_daily` + `ai_system_usage_daily` 合并，docs/07 §11.8、§11.11），**日志**来自逐条调用表（`ai_calls` + `ai_system_calls`）。两者按相同口径过滤，验收要求逐条加总一致（F-AIC-05）。

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 审计 | 说明 |
| --- | --- | --- | --- | --- | --- |
| AI-25 | `GET /api/v1/admin/ai/usage` | 查询见下 → `UsageReport` | `VALIDATION_FAILED` | 否 | 聚合视图；日期区间 ≤ 366 天 |
| AI-26 | `GET /api/v1/admin/ai/calls` | 查询见下 → `AiCallLogPage`（含 `total` 与 `unknown_handoff_total`） | `VALIDATION_FAILED` | 否 | 元数据行视图；`total` 与 AI-25 同过滤下的 `sent_count` 之和按下述“对账口径”可对账 |
| AI-27 | `GET /api/v1/admin/ai/calls/{call_id}?source=student\|system` | → `AiCallDetail` | `NOT_FOUND` | 否 | `source` 必填，因两张调用表的主键各自独立 |

**AI-25 查询**：`from`、`to`（日期，含端点，按 Asia/Shanghai 的 `usage_day`）、`group_by`（可多选 `day`、`model`、`scene`、`provider`、`source`，缺省 `day,model,scene`）、`model_id`、`provider_id`、`scene_code`、`source`（`student`/`system`，缺省两者合并）、`student_id`（仅 `source=student`；聚合表按学生分行，结果仍只是计数）、`include_reconciliation`（默认 `false`）。

**AI-26 查询**：`from`、`to`（按 `sent_at` 的 Asia/Shanghai 自然日）、`source`、`scene_code`、`model_id`、`provider_id`、`state`、`route_kind`、`error_code`、`handoff_state`、`student_id`、`invocation_id`、`cursor`、`limit`。排序固定为 `sent_at DESC, call_id DESC`，游标编码 `(sent_at, source, call_id)`。

- 统计口径照搬 docs/09 §7：**次数** = 已发出的尝试（`sent_count`）；**成功率** = `schema_pass_count ÷ ended_count`；**平均耗时** = `elapsed_ms_sum ÷ ended_count`；分母为 0 时为 `null`（显示“无数据”）；Token 分互斥计费档；费用 = 有价格覆盖的估算和，缺用量或缺价格**单列**（`unknown_usage_count`、`unknown_cost_count`），**不当作零成本**；重试与备用分别计。**不同币种分开汇总**，不折算。
- **对账口径**（F-AIC-05“统计数与调用日志逐条加总一致”）：
  - “**已发出**” = `handoff_state ∈ {sent, partial}`；`handoff_state=unknown`（无法确认是否交出字节）**不计入** `sent_count`，单独计入 `unknown_handoff_count`（docs/07 §11.6、§11.8）。AI-26 的 `handoff_state` 过滤缺省为 `sent,partial`，其 `total` 因此就是“已发出”的行数，与 AI-25 `sent_count` 之和同口径；`unknown_handoff_total` 给出同过滤下 `unknown` 的行数，界面并列显示“待确认交接 N 条”。
  - 两个端点**共用**同一组过滤：`from`、`to`（按 `sent_at` 的 Asia/Shanghai 自然日，即 `usage_day`）、`source`、`scene_code`、`model_id`（路由模型 `ai_model_id`）、`provider_id`、`student_id`；日/模型/场景/来源的归属规则与聚合表一致。AI-26 额外的 `state`、`route_kind`、`error_code`、`invocation_id` 在聚合表中没有对应维度，用了它们时响应 `reconcilable=false`，此时 `total` 不与 AI-25 对账。**显式给出 `handoff_state` 且集合不等于缺省 `{sent, partial}`**（例如只要 `partial` 或只要 `unknown`）时同样 `reconcilable=false`：`total` = 该显式集合下的行数；`unknown_handoff_total` **始终**是“同其余过滤条件下 `handoff_state=unknown` 的行数”，不受 `handoff_state` 过滤影响，界面据此提示待确认交接数。
  - `include_reconciliation=true` 时，另按调用表实时统计同过滤条件下的已发出数、已结束数、`unknown` 数与 Token 和，与聚合表对比，结果放入 `reconciliation`（含 `unknown_handoff_*`）；`matched=false` 通常表示聚合表仍在刷新（见 `as_of`），不是错误。
- **门槛拦截与队列等待**不属于调用（零字节不产生调用行，docs/07 §11.6），在 `UsageReport.gate_blocks` 由识别模块的外发记录聚合给出（按原因计数，不含学生标识），队列等待见 AI-29。
- **日志行含 `student_id`（UUID）**，不含昵称；`business_kind` 给业务类型枚举，**不给 `business_id`/`business_revision`**；`parsed_result`、`validation_summary`、`request_options`、`request_sha256`、`image_sha256`、`image_bytes` 一律不返回，只用 `schema_ok` 表示是否通过结构校验。

```python
class UsageRow(BaseModel):
    usage_day: date | None                     # group_by 含 day 时有值
    ai_model_id: UUID | None
    provider_code: str | None
    model_label: str | None                    # 实际返回的模型名（未返回则为请求模型）
    scene_code: str | None
    probe_kind: Literal["text", "image"] | None
    source: Literal["student", "system"] | None
    currency: str | None                       # 未知币种为 null，单独成行
    sent_count: int
    ended_count: int
    schema_pass_count: int
    in_flight_count: int
    unknown_handoff_count: int
    success_rate: float | None
    avg_elapsed_ms: float | None
    input_tokens: int
    output_tokens: int
    cache_read_tokens: int
    cache_write_tokens: int
    other_tokens: int
    cost_sum: Decimal
    unknown_usage_count: int
    unknown_cost_count: int

class UsageTotals(BaseModel):
    currency: str | None
    sent_count: int
    ended_count: int
    schema_pass_count: int
    success_rate: float | None
    avg_elapsed_ms: float | None
    input_tokens: int
    output_tokens: int
    cost_sum: Decimal
    unknown_cost_count: int

class GateBlockCount(BaseModel):
    reason_code: Literal["awaiting_auth", "revoked", "blocked_pii", "local_only", "failed"]
    count: int

class UsageReconciliation(BaseModel):
    matched: bool
    call_log_unknown_handoff_count: int
    usage_unknown_handoff_count: int
    call_log_sent_count: int
    usage_sent_count: int
    call_log_ended_count: int
    usage_ended_count: int

class UsageReport(BaseModel):
    from_day: date
    to_day: date
    as_of: datetime                            # 聚合表最近刷新时间
    rows: list[UsageRow]
    totals: list[UsageTotals]                  # 按币种
    gate_blocks: list[GateBlockCount]
    reconciliation: UsageReconciliation | None

class AiCallLogPage(BaseModel):
    items: list[AiCallLogItem]
    next_cursor: str | None
    total: int                                 # 同过滤下 handoff_state ∈ {sent, partial} 的行数（缺省）
    unknown_handoff_total: int                 # 同过滤下 handoff_state = unknown 的行数
    reconcilable: bool                         # 用了聚合表没有的维度，或显式 handoff_state 不等于 {sent, partial} 时为 false

class AiCallLogItem(BaseModel):
    call_id: UUID
    source: Literal["student", "system"]
    student_id: UUID | None                    # system 为 null
    scene_code: str | None                     # 探针为 null
    probe_kind: Literal["text", "image"] | None
    provider_code: str
    requested_model: str
    actual_model: str | None
    config_version: str | None                 # ai_scene_configs.config_version
    prompt_version: str | None                 # prompt_versions.version
    invocation_id: UUID
    attempt_no: int
    route_kind: Literal["primary", "retry", "fallback", "review"]
    route_reason_code: str | None
    business_kind: str
    handoff_state: Literal["sent", "partial", "unknown"]
    state: Literal["in_flight", "schema_passed", "schema_failed", "timeout",
                   "transport_error", "provider_error", "interrupted"]
    schema_ok: bool | None
    error_code: str | None
    finish_reason_code: str | None
    input_tokens: int | None
    output_tokens: int | None
    cache_read_tokens: int | None
    cache_write_tokens: int | None
    estimated_cost: Decimal | None
    currency: str | None
    elapsed_ms: int | None
    sent_at: datetime
    raw_status: Literal["available", "expired", "none", "missing"]
    guardian_trace: GuardianTraceRef | None     # 见下；system 行与无监护关系的管理员为 null

class GuardianTraceRef(BaseModel):
    student_id: UUID
    record_kind: Literal["recognition_item", "mistake", "question_version", "report", "diagnosis", "answer_record"]
    record_id: UUID

class AiCallDetail(AiCallLogItem):
    provider_request_ref: str | None
    endpoint_revision: int
    price_version: str | None
    usage_snapshot: dict[str, Any] | None      # 归一化用量档，不含内容
    raw_expires_at: datetime | None
    previous_call_id: UUID | None
    attempts: list[AiCallLogItem]              # 同一 invocation_id 的全部尝试，按 attempt_no
```

`guardian_trace` 仅当当前管理员同时是该学生的监护人时有值（`student` 行）：`{record_kind, record_id}`，供前端跳转到 T013 §12.3.2；其余管理员为 `null`，**不返回 `business_id`**。

`raw_status`：`available` = 有密文且未到期；`expired` = `raw_expires_at` 已过（密文已或将被清除，读取时立即按过期处理，docs/07 §11.7）；`none` = 无响应（超时、传输错误等）；`missing` = 应有而缺失，属异常，管理员界面标红。

### 16.7 AI 原始输出查看（P-A12，受控例外 ②）

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 重输密码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- |
| AI-28 | `GET /api/v1/admin/ai/system-calls/{call_id}/raw-output` | → `RawOutputView`；响应头 `Cache-Control: no-store` | `NOT_FOUND` | 否 | `ai_raw_output_view`（每次成功解密或判定过期都写） | — |

- **只服务系统调用**（`ai_system_calls`：教材草拟、连接探针）。这些输入是公共教材内容或合成探针，没有学生数据（docs/07 §11.9）。`call_id` 不是系统调用时返回 `404 NOT_FOUND`，**不**因 ID 属于某学生调用而给出区别于不存在的响应。
- **学生调用的原文不经管理端读取**。`ai_calls` 的原文含 AI 对学生作业的识别结果（docs/09 §5 的 `student_answer` 等），docs/07 §11.7 要求按学生、业务归属和调用三者过滤后授权解密，T013 §12.3.2 已按此实现：`GET /students/{student_id}/ai-traces/{record_kind}/{record_id}/{ai_call_id}`，权限 `guardian_of_student`，解密前核验监护关系、同生业务记录与调用归属，同学生另一业务记录的调用 ID 也返回 403。具备监护权限的管理员（首个账号即家长 + 管理员）从 AI-26/AI-27 的日志行经 `guardian_trace`（§16.6）跳转到该端点；只有管理员角色、没有监护关系的账号**看不到学生调用的原文**，但仍能做跨记录的元数据检索与统计（docs/04 §4 的 P-A12）。**依据说明**：这条原文读取边界来自 docs/07 §11.7、T013 §12.3.2 与本任务第 1 轮审核后采纳的决定（0011 第 14 条），**不是**用户确认事项；用户已确认的只是另一件事——“AI 题目审核与抽检”由同时是监护人的管理员经家长端 P-P05 完成（§13.2 注）。
- 系统调用原文的受控例外：仅一次解密一条、不批量、不导出；不缓存；不写入应用日志；审计事件记 `object_kind=ai_call`、`object_id`（系统调用无学生，可留 ID），不含任何学生信息。
- 到期不是错误：`raw_status=expired` 时返回 200，`content=null`，界面显示“原始输出已过期”（docs/07 §11.7，F-AIC-07）；仍写一条审计，`result_code=expired`。
- 密文只在服务内解密，响应里没有密文、`output_ciphertext`、`key_ver`。
- 速率：同一管理员每分钟最多 30 次，超出 `429 RATE_LIMITED`（通用码）。

```python
class RawOutputView(BaseModel):
    call_id: UUID                              # ai_system_calls.id
    raw_status: Literal["available", "expired", "none", "missing"]
    content_type: Literal["application/json", "text/plain"] | None
    content: str | None                        # 解密后的响应原文；仅 available 时有值，≤ 256 KB，超出截断并置 truncated
    truncated: bool
    expires_at: datetime | None
```

### 16.8 AI 队列监控（P-A12）

队列的运行状态按场景聚合，只含计数与耗时，不含作业内容或学生标识。全系统四条队列（worker-ai/compute/render/ops）的总览在 §18.3。

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 审计 | 说明 |
| --- | --- | --- | --- | --- | --- |
| AI-29 | `GET /api/v1/admin/ai/queue` | → `AiQueueOverview` | — | 否 | 聚合视图，调用各模块的作业聚合接口 |

```python
class AiSceneQueue(BaseModel):
    scene_code: str
    max_concurrency: int                       # 当前配置值
    running: int
    queued: int
    awaiting_gate: int                         # 因 image_gate 暂停（awaiting_auth / revoked）的图片任务数，仅图片场景
    failed_24h: int
    oldest_queued_age_s: int | None
    wait_p95_ms_24h: int | None                # 入队到开始执行；样本不足为 null

class AiProviderLoad(BaseModel):
    provider_code: str
    max_concurrency: int
    in_flight: int

class AiFailureCount(BaseModel):
    error_code: str
    count_24h: int

class AiQueueOverview(BaseModel):
    as_of: datetime
    global_max_concurrency: int                # 环境配置，初始 2
    global_in_flight: int
    scenes: list[AiSceneQueue]                 # 恒为 8 项
    providers: list[AiProviderLoad]
    top_failures: list[AiFailureCount]         # 最多 10 项
```

> 接口编号：§16 共 AI-01～AI-29。§13.2 的页面对照表按此编号写，不再重复。

### 16.9 本节响应脱敏检查与新增错误码

| 响应模型 | 来源列 | 明确不返回 |
| --- | --- | --- |
| `AiProviderItem`、`AiProviderResult` | `ai_providers` | `api_key_ciphertext`、`api_key_key_ver`、完整 Key；只有 `has_api_key` 与 `api_key_last4` |
| `AiProviderCreate`/`AiProviderKeySet`（请求） | — | 请求中的 `api_key` 不进日志、审计、队列消息、错误 `detail`，校验失败的 422 也不回显该字段值 |
| `AiModelItem`、`ProbeResult` | `ai_models`、`ai_system_calls` | 探针请求/响应正文（经 AI-28 才能看原文，且为受控例外）；厂商原文错误信息，只给分类码 |
| `ImageVendorItem` | `image_vendor_allowlist` + 计数 | 学生标识、学生授权明细（`granted_student_count` 仅为整数） |
| `AiSceneConfigItem`、`PromptVersionDetail` | `ai_scene_configs`、`prompt_versions` | 无学生数据；Prompt 正文只含模板与变量位 |
| `UsageReport`、`AiQueueOverview` | 聚合视图 | 学生标识、作业内容、业务 ID |
| `AiCallLogItem`、`AiCallDetail` | 元数据行视图 | `parsed_result`、`validation_summary`、`request_options`、请求/图片摘要与字节数、`business_id`、`business_revision`；`student_id` 以外无学生字段 |
| `RawOutputView` | 解密后的系统调用响应原文 | 密文、密钥版本、任何学生调用的原文；仅 AI-28 一处在管理端返回原文，且只限系统调用，见受控例外② |

新增错误码（供合并者汇总到 §19）：

| 错误码 | HTTP | 含义与 `detail` |
| --- | --- | --- |
| `PROVIDER_CODE_EXISTS` | 409 | 厂商 `code` 已存在 |
| `BASE_URL_INVALID` | 422 | `base_url` 非 https、带用户信息/查询串，或解析到内网/回环地址；`detail.reason` |
| `PROVIDER_KEY_MISSING` | 409 | 厂商没有 API Key，不能启用或探针 |
| `ENDPOINT_NOT_CONFIRMED` | 422 | 启用厂商未带 `confirm_endpoint_identity=true` |
| `MODEL_EXISTS` | 409 | `(厂商, model_code, model_revision)` 已存在 |
| `PROBE_KIND_UNSUPPORTED` | 422 | 模型未声明该探针所需能力（如对无图片能力的模型做图片探针） |
| `PROBE_IN_PROGRESS` | 409 | 同一模型已有探针在飞 |
| `IMAGE_VENDOR_EXISTS` | 409 | 图片厂商 `vendor_code` 已存在 |
| `IMAGE_VENDOR_PREFIX_INVALID` | 422 | `allowed_endpoint_prefix` 不是 `https://` 前缀或含用户信息/查询串 |
| `IMAGE_VENDOR_IDENTITY_LOCKED` | 409 | 清单行已有学生授权，接收方身份、地域、用途或主机不可修改，须新建清单记录，`detail.fields` |
| `IMAGE_VENDOR_NOT_READY` | 409 | 启用图片厂商的前置不满足，`detail.missing[]` |
| `SCENE_CONFIG_INVALID` | 422 | 场景配置校验失败，`detail.errors[]` 见 §16.5 表 |

沿用的码：`AI_SCENE_NOT_READY`（§14.8）、`REAUTH_REQUIRED`、`REAUTH_RATE_LIMITED`、`RATE_LIMITED`、`IDEMPOTENCY_KEY_REQUIRED`、`IDEMPOTENCY_KEY_REUSED`（T013 §3 已定义）、`CONFLICT_REVISION`、`NOT_FOUND`、`VALIDATION_FAILED`、`MAINTENANCE`。

## 17. 管理端：运维（备份、还原请求、整档导出与删除、维护状态）— T014

覆盖 P-A14、P-A17，并为 P-A01、P-C04 提供维护与告警数据。依据 docs/06 §3.2、§3.8、docs/07 §10.13、§15、docs/05 §2.9。通用约定见 §13.1；编号 `AO-xx`。

### 17.1 规则

- **三类重输密码操作在本节**：整档导出（AO-09）、整档删除（AO-15，及其续跑 AO-18）、还原备份（AO-05）。请求体带 `current_password`，顺序、失败行为、限速见 §13.1“重输密码协议”：**密码缺失或错误一律 `403 REAUTH_REQUIRED`，不创建作业、不签发 `admin_grants`、不改任何业务数据**，只写一条 `reauth_failed` 审计。（第四、五类“修改图片厂商清单”在 §16.4；“修改第三方图片授权”在家长端，归 T013。）
- **授权与作业同事务**：整档导出/删除在密码校验通过后，**同一事务**写 `admin_grants`（`action=export|purge`，`bound_job_id` = 新作业 ID，`expires_at = issued_at + GRANT_TTL`，初始 30 分钟）、作业行与审计。授权只绑定这一个作业、这一个学生、这一个操作（docs/06 §3.2）。作业 ID 即请求 ID（`export_requests.id`、`purge_requests.id`），查询与轮询用本节自己的 `GET`，**不走 T013 的 `/api/v1/jobs/{id}`**（系统控制作业，决策 0011）。
- **授权时限只约束“开始”**：worker 首次认领作业时校验并消费授权；`GRANT_TTL` 内未被认领，作业转 `failed`，`error_code=grant_expired`，需要重新发起（导出）或经 AO-18 重新授权（删除）。已开始的作业后续重试沿用原授权，不再受 `GRANT_TTL` 约束（docs/06 §3.8.2）。
- **管理员无学生内容读取权**：导出包由 worker 在 `AdminStudentScope` 下生成并存文件卷；管理端 API 只返回作业元数据与下载链接，不解包、不预览内容（§13.1）。
- **幂等**：`Idempotency-Key` 缺失返回 `400 IDEMPOTENCY_KEY_REQUIRED`，同键异参 `409 IDEMPOTENCY_KEY_REUSED`（T013 §1 已定义，适用于 §14.6、§15.3、§16.3 AI-11、§17.2、§17.4 全部要求该头的端点）。回执存入 T013 T015 收口记录（docs/ai/tasks/T015.md） 2 建议的 `api_request_replays`（或等效），键为 `(发起管理员, 请求键摘要)`，绑定方法、实际路径与规范化请求摘要（**摘要排除 `current_password` 等凭据**）。**回执的学生归属随目标走（R2-2）**：目标是某个学生的请求（AO-09 整档导出）回执写该生的 `student_id`，与其他学生域数据同样随整档删除级联清除，不留“空归属”残片；只有无学生目标的请求（AI-11 探针、AO-03 备份等）才写 `student_id` 为空。重放仍**先**按当前状态重新核验作用域、`STUDENT_PURGING`/学生存在与密码（重放不是免密通道），再返回首次结果，保存首次响应状态与最少结果标识，24 小时内有效；回执与业务写入同事务（备份入队、探针调用记录、导出授权等），重放时不再触发厂商调用或作业，即使首次作业已结束。备份、还原请求、删除请求靠“同类/同目标只有一个进行中请求”，重复提交返回已有记录并带 `reused=true`。
- **维护期不可用**：本节全部端点在维护期返回 `503 MAINTENANCE`（§13.1）；还原进度在维护期只能看 `GET /api/v1/ready`，解除维护后再看 AO-07 的最终结果。
- **`student_id` 的取值**：作业项的 `student_id` 是学生档案 UUID（§13.1）。整档删除 `done` 之后档案已不存在，该字段为 `null`；`student_uuid` 临时字段永不返回。
- 本节不返回昵称，**除** AO-14 删除预览（用于二次确认，F-OPS-02）。

### 17.2 备份（P-A14）

每日 03:00 自动备份（`scheduled`）、迁移前自动备份（`pre_migration`）与管理员手动备份（`manual`）都在 `backup_records`（docs/07 §15.5）。备份记录是系统级记录，不含学生数据，**不要求重输密码**。

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- |
| AO-01 | `GET /api/v1/admin/ops/backups` | 查询 `state` `source_kind` `restorable`（bool）→ `Page[BackupItem]`（新的在前，**含 `total`**） | — | 否 | — |
| AO-02 | `GET /api/v1/admin/ops/backups/{backup_id}` | → `BackupItem` | `NOT_FOUND` | 否 | — |
| AO-03 | `POST /api/v1/admin/ops/backups` | 请求体 `{}` → 202 `BackupCreateResult` | `IDEMPOTENCY_KEY_REQUIRED` `IDEMPOTENCY_KEY_REUSED` | `backup_start`（手动） | 请求头 `Idempotency-Key` 必填：同键同参在 24 小时内**即使备份已结束也返回首次的 `BackupCreateResult`**（`reused=true`），不再新建备份；同键异参 `IDEMPOTENCY_KEY_REUSED`。不同键且已有 `queued/running` 的备份时返回它，`reused=true` |
| AO-04 | `GET /api/v1/admin/ops/backup-policy` | → `BackupPolicy` | — | 否 | — |

- 备份由 `worker-ops` 执行：校验登记与独立镜像（失败则不备份并告警）→ 打包加密 → 写清单与外部锚点（docs/06 §3.8.3）。**API 只入队**，所以 AO-03 返回 202，进度靠 AO-02 轮询（`JOB_POLL_INTERVAL`）；校验失败时 `state=failed`、`error_code` 为分类码（如 `registry_check_failed`、`disk_full`）。
- `is_restorable` 为服务端计算：`state=succeeded` 且未到期、未物理清除、清单与加密包均在，且（`registry_copy=present`，或 `registry_copy=none` 且 `backup_format` 属登记机制上线前的已知历史格式，docs/06 §3.8.4 第 5 步）。不可还原时给 `not_restorable_reason`。
- 到期与清除是两个状态：`expires_at` 已过只表示“可被清理”，`removed_at` 非空才表示物理清除；两者都可见（docs/07 §15.5）。

```python
class BackupItem(BaseModel):
    id: UUID
    state: Literal["queued", "running", "succeeded", "failed", "expired"]
    source_kind: Literal["scheduled", "manual", "pre_migration"]
    created_by_username: str | None             # 定时/迁移前为 null
    backup_at: datetime | None
    expires_at: datetime | None
    removed_at: datetime | None
    size_bytes: int | None
    backup_format: str | None
    registry_copy: Literal["present", "none"] | None
    manifest_sha256: str | None                 # 十六进制；还原请求固定此值
    has_audit_anchor: bool
    is_restorable: bool
    not_restorable_reason: Literal["not_succeeded", "expired", "removed", "no_manifest",
                                   "registry_copy_unsupported"] | None
    error_code: str | None
    started_at: datetime | None
    finished_at: datetime | None
    created_at: datetime

class BackupCreateResult(BaseModel):
    backup: BackupItem
    reused: bool

class RegistryHealth(BaseModel):
    state: Literal["ok", "pending", "degraded", "failed", "unknown"]
    registry_gen: int | None
    entry_count: int | None                     # 只是条数，不含条目内容
    mirror_confirmed: bool | None
    checked_at: datetime | None
    error_code: str | None

class BackupPolicy(BaseModel):
    schedule_time: str                          # "03:00"，Asia/Shanghai
    ttl_days: int                               # BACKUP_TTL，初始 30
    next_scheduled_at: datetime
    last_success: BackupItem | None
    last_failure: BackupItem | None
    retained_count: int                         # 保留期内可还原的备份数
    registry: RegistryHealth
```

### 17.3 还原请求（P-A14，重输密码）

**管理端只发起请求并查询状态**；真正的还原是部署者在**宿主机**执行 `deploy/scripts/restore <请求ID>`（docs/06 §3.8.4），API 不执行任何还原动作、不接触 Docker。

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 重输密码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- |
| AO-05 | `POST /api/v1/admin/ops/restore-requests` | `RestoreRequestCreate` → 201 `RestoreCreateResult` | `REAUTH_REQUIRED` `REAUTH_RATE_LIMITED` `NOT_FOUND`（备份）`BACKUP_NOT_RESTORABLE` `RESTORE_REQUEST_OPEN` `VALIDATION_FAILED` | **是** | `restore_request_create` | 同备份已有 `approved/running` 请求则返回它，`reused=true`；已有指向**其他**备份的未结束请求 `409 RESTORE_REQUEST_OPEN` |
| AO-06 | `GET /api/v1/admin/ops/restore-requests` | 查询 `state` → `Page[RestoreRequestItem]`（新的在前） | — | 否 | 否 | — |
| AO-07 | `GET /api/v1/admin/ops/restore-requests/{restore_id}` | → `RestoreRequestItem` | `NOT_FOUND` | 否 | 否 | — |
| AO-08 | `POST /api/v1/admin/ops/restore-requests/{restore_id}/cancellation` | 请求体 `{}` → `RestoreRequestItem` | `RESTORE_NOT_CANCELLABLE` `NOT_FOUND` | 否 | `restore_request_cancel` | 条件更新 `state='approved'`；重复取消返回当前状态 |

- **创建（AO-05）**：校验顺序 = 权限 → 重输密码 → `acknowledge_overwrite=true`（422）→ 备份存在且可还原（`BACKUP_NOT_RESTORABLE`，`detail.reason` 同 `not_restorable_reason`）→ 无其他未结束请求。通过后写 `restore_requests(state=approved)`，固定 `backup_record_id` 与 `backup_manifest_sha256`，审计 `restore_request_create` 与记录同事务，`audit_log_id` 写回。响应里的 `host_command` 是页面展示的待执行命令，**固定格式 `deploy/scripts/restore <restore_id>`**，不含密钥或路径。
- **还原的后果在界面确认时已告知**：还原把业务库与文件卷整体回到备份时刻；备份点之后的所有变更（含新增的学生、作业、导出包、备份记录）一并丢失，删除登记取并集后被删学生仍会补删（F-OPS-05）。这是 `acknowledge_overwrite` 的含义；请求体没有“选择性还原”选项。
- **取消（AO-08）**：只允许 `approved`（宿主机尚未开始）。取消用条件更新 `WHERE state='approved'` 完成；宿主机脚本开始时也须以同样的条件更新把 `approved` 抢占为 `running` 再写维护标记（docs/06 §3.8.4 第 1 步已明确），两者互斥，输的一方得到 `409 RESTORE_NOT_CANCELLABLE`。docs/07 `restore_requests.state` 没有 `cancelled`，接口把“管理员取消”存为 `state=failed, error_code=cancelled_by_admin`，对外**派生**为 `state=cancelled`（docs/07 §15.3 已采纳此约定，不新增状态值）。已取消的请求不可复用，需重新发起并重输密码。
- **没有自动过期**：`approved` 的请求当前不设有效期（docs/07 未定义）；`RestoreRequestItem.approved_age_hours` 供界面提示“长期未执行”，同时进入 AO-19 告警。是否加有效期列入“待用户确认”。
- **还原之后，被还原出来的旧批准没有执行资格**：业务库回到备份时刻后，其中的 `restore_requests` 行（含当时尚为 `approved`、之后已被取消或已执行的请求）只是历史。批准资格以下列**独立于业务库**的记录为准，不以库内 `state` 单独为准：
  1. `ops-restore` 在 `pg_restore` 之后、重建当前请求投影的同一步，把还原出的**除当前请求外**的全部 `approved/running` 行置 `failed`、`error_code=superseded_by_restore`，此后它们只能被 AO-06/AO-07 查询，`cancellable=false`、`host_command=null`。
  2. 宿主机脚本取得 `<请求ID>` 后，先在运行时控制目录检查该 ID 的独立记录 `control/restore-host-<id>.json`：已有 `cancelled`、`done`、`failed` 的墓碑即拒绝执行；只有“同一 ID 的 `running` 续跑”才允许重入。AO-08 取消成功后，由 `worker-ops` 追加该 ID 的 `cancelled` 墓碑；墓碑缺失不会让取消失效（业务库条件更新仍是取消的第一道关），但墓碑存在就一定拒绝执行。
  3. 脚本在停服前，对该请求**重新校验当前库中的批准与目标备份**：`state=approved`、`backup_manifest_sha256` 与备份卷上该备份的实际清单摘要一致、备份未过期未被清除；任一不符保持开放状态并输出原因，不进入维护。
  因此，从备份里回来的“已取消的批准”无法凭库内旧状态再次执行；需要还原就重新发起 AO-05（重输密码，重新校验备份）。
- **接管的持久化与中断恢复**（R2-8，docs/06 §3.8.4 第 1 步须按此明确）：接管由宿主机脚本分三步，每步幂等，**顺序固定**：
  1. **写接管记录**：脚本先校验当前批准（上一条第 3 点：`state=approved`、清单摘要一致、无墓碑），通过后写 `control/restore-host-<id>.json`（`state=taking_over`，含 `backup_manifest_sha256`、写入时间），落盘 fsync。此时尚未改库、未进入维护，可随时放弃。
  2. **条件更新** `restore_requests` `WHERE id=<id> AND state='approved'` → `running`（与 AO-08 的取消互斥，输的一方放弃：脚本把记录改为 `abandoned` 并退出，不写维护标记）。
  3. **写维护标记**（docs/06 §3.8.4 的屏障）并把记录改为 `running`。此后才排空与停服。

  **独占写入**（R3-2）：以上三步以及对 `control/restore-host-<id>.json` 的**任何写入**，都在宿主机级排他锁 `control/restore-host.lock`（`flock`，进程退出自动释放）内进行，且**在第 1 步首次写记录之前**取得；取不到锁即拒绝（另一进程正在接管或还原）。记录用“写临时文件 → fsync → 原子 rename”更新；`abandoned` 只由**本次持锁且本次自己创建了 `taking_over` 记录**的进程写入，绝不覆盖已处于 `running` 或之后阶段的记录（条件更新输了的一方先核对：记录若已是他人写入的 `running`，则只退出，不改记录）。此锁早于并独立于 docs/06 §3.8.4 在停服后由 `ops-restore` 获取的还原锁，覆盖接管窗口；`ops-restore` 取得还原锁后再次确认记录属于本次持锁者。
  记录分**阶段**：`taking_over`（接管期，未进入维护）→ `running`（已写维护标记，排空/停服/校验）→ `db_restored`（`pg_restore` 完成，**库内当前请求行可能不存在或已被 `superseded_by_restore` 结算**）→ `projection_rebuilt`（当前请求投影已按记录重建）→ 终态墓碑。
  脚本以同一 `<请求ID>` 重入时按**记录阶段 + 库内状态**判定，而不是只看库内 `approved`：
  | 控制记录 | 库内状态 | 动作 |
  | --- | --- | --- |
  | 无 / `abandoned` | `approved` | 作为**首次接管**，从第 1 步开始（重新校验当前批准）。 |
  | `taking_over` | `approved` | 第 1 步后、第 2 步前中断：**重新校验批准后**从第 2 步继续；期间若已被取消则放弃。 |
  | `db_restored` | 任意（含无此行、`failed`） | **数据库重建期**：库内已是备份时刻内容，不再以库内状态判定。依据本机记录与维护标记继续：确认维护标记在（缺则先补写），按 docs/07 §15.3 用记录重建当前请求投影并结算其他 `approved/running` 行，再续跑余下步骤；清单摘要仍须与备份卷一致。 |
  | `taking_over` 或 `running` | `running` | 第 2 步后、第 3 步前（或之后）中断：**不再要求 `approved`**，依据同一请求的已验证记录**直接补写维护标记**（屏障先于其他任何步骤），再续跑；清单摘要仍须与备份卷一致。 |
  | 任一墓碑（`cancelled/done/failed`） | 任意 | 拒绝（沿用上一条第 2 点）。 |
  | 记录缺失 | `running` 或其他 | 拒绝并输出原因（无法证明这是本机已校验的接管），由部署者按运维手册处理，不自动重放。 |

  因此，“已 `running` 而维护标记未写”的中间态可由脚本恢复，而不会卡在“既不能启动（要求 `approved`）也不能取消（只接受 `approved`）”的死角。该中间态存在期间 api 尚未进入维护，`running` 但无维护标记超过一个阈值进入 AO-19 告警（`restore_takeover_incomplete`）。AO-08 对 `running` 仍返回 `409 RESTORE_NOT_CANCELLABLE`（已越过取消点）。
- **还原完成后的可查询性**：当前请求的投影由宿主机的独立运行记录重建（docs/07 §15.3），所以 `done` 之后仍能查到本请求；备份点之后创建的其他还原请求、备份记录、导出请求等控制记录随业务库回到备份时刻（`backup_records` 可由备份卷重建，docs/07 §15.5）。

```python
class RestoreRequestCreate(BaseModel):
    current_password: str
    backup_record_id: UUID
    acknowledge_overwrite: Literal[True]        # 明确知道会覆盖当前数据

class RestoreRequestItem(BaseModel):
    id: UUID
    backup_record_id: UUID
    backup_at: datetime | None                  # 来自备份记录；记录已不存在时为 null
    backup_source_kind: Literal["scheduled", "manual", "pre_migration"] | None
    backup_manifest_sha256: str                 # 十六进制
    state: Literal["approved", "running", "failed", "done", "cancelled"]   # cancelled 为派生值
    phase: Literal["verified", "services_up", "ingress_ready"] | None
    step_code: str | None                       # 排空/校验/还原/合并/补删/开放 的进度码
    error_code: str | None                      # 分类码
    checked_registry_gen: int | None
    checked_registry_count: int | None
    checked_current_sha256: str | None
    approved_by_username: str | None
    approved_at: datetime
    approved_age_hours: int | None              # 仅 approved
    started_at: datetime | None
    finished_at: datetime | None
    host_command: str | None                    # 仅 approved 时给出
    cancellable: bool                           # state = approved

class RestoreCreateResult(BaseModel):
    request: RestoreRequestItem
    reused: bool
```

### 17.4 整档导出（P-A17，重输密码）

导出包含该生的全部数据（F-MIS-01 字段 JSON + Excel、作答与掌握度历史、裁剪与原始图片，F-OPS-01），**由管理员本人下载**；API 不内联任何导出内容。

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 重输密码 | 审计 | 作业 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AO-09 | `POST /api/v1/admin/students/{student_id}/exports` | `ExportCreate` → 202 `ExportCreateResult` | `REAUTH_REQUIRED` `REAUTH_RATE_LIMITED` `NOT_FOUND` `STUDENT_PURGING` `EXPORT_IN_PROGRESS` `IDEMPOTENCY_KEY_REQUIRED` `IDEMPOTENCY_KEY_REUSED` | **是** | `export_request_create` | **是**（`export_id`） | 请求头 `Idempotency-Key` 必填，同生同发起人同键返回首次请求（回执归属该生、随整档删除清除，见 §17.1；重放前仍核验会话、密码、学生状态）。该生已有 `queued/running/publishing` 的导出时：**同一发起人**返回它，`reused=true`；**其他发起人**返回 `409 EXPORT_IN_PROGRESS`（`detail.export_id`、`detail.created_by_username`），不复用、不签发新授权。判断在锁住该生 `students` 行后进行，并发提交只会有一个成功 |
| AO-10 | `GET /api/v1/admin/ops/exports` | 查询 `student_id` `state` → `Page[ExportRequestItem]`（新的在前，**含 `total`**） | — | 否 | 否 | — | — |
| AO-11 | `GET /api/v1/admin/ops/exports/{export_id}` | → `ExportRequestItem` | `NOT_FOUND` | 否 | 否 | — | — |
| AO-12 | `POST /api/v1/admin/ops/exports/{export_id}/download-links` | 请求体 `{}` → 201 `ExportDownloadLink`（`Cache-Control: no-store`） | `EXPORT_NOT_READY` `EXPORT_EXPIRED` `EXPORT_OWNER_MISMATCH` `STUDENT_PURGING` `NOT_FOUND` | 否 | `export_link_issue` | — | 每次签发使该导出已有的有效链接全部作废（`revoked_at`） |
| AO-13 | `POST /api/v1/admin/ops/exports/{export_id}/cancellation` | 请求体 `{}` → `ExportRequestItem` | `EXPORT_NOT_CANCELLABLE` `NOT_FOUND` | 否 | `export_request_cancel` | — | 条件更新；重复取消返回当前状态 |

- **创建（AO-09）事务**：密码通过后，同一事务写 `admin_grants(action=export, student_id, subject_hash, bound_job_id)`、`export_requests(state=queued, admin_grant_id, idempotency_key)` 与审计；之后后台 worker 认领作业并消费授权（docs/07 §15.2、§15.4）。请求体不带任何导出范围选项——**总是整档**。
- **状态**：`queued / running / publishing / succeeded / failed / cancelled / expired`。导出工件就绪（`is_artifact_ready=true`）时 `state=succeeded`，就绪后 24 小时到期并清理（`expires_at`，F-OPS-01）。下载链接有效期取 `min(DOWNLOAD_TOKEN_TTL, expires_at - now)`，到期立即拒绝。
- **下载链接（AO-12）是受控例外 ③**：响应里的 `download_url` 含一次性随机令牌，**仅此一次出现**，库里只存 `token_sha256`（docs/07 §10.14）；响应 `no-store`，不写日志与审计载荷。**URL 形式与 T013 §4.2 一致**：`/api/v1/files/{file_id}?kind=export_download#token=<令牌>`，`file_id` 是 `download_tokens.id`，令牌放在 URL **片段**里（不随 HTTP 请求发出），客户端取出后在同源请求的 `X-Download-Token` 头传送；`download_tokens.user_id` = 当前管理员。令牌在**有效期内可重复使用**（含 Range/断点续传，同一有效凭证可继续下载，T013 §4.2），“仅展示一次”指的是**明文只在签发响应出现一次**，之后服务端只存 `token_sha256`、无法再显示；撤销时机：再次签发（AO-12，旧令牌作废）、导出到期、学生进入 `purging`、导出被取消。每次下载仍验证会话、令牌、角色、学生非 `purging` 与工件仍可下载（docs/07 §10.14），下载动作由 T013 的 `/files` 记审计。
- **只有发起人能签发链接**（`EXPORT_OWNER_MISMATCH` 403，写 `export_link_denied` 审计）；其他管理员能看列表与状态，但看不到下载入口。理由：导出包是整档学生数据，下载权与“重输密码”的人对应。
- 学生进入 `purging` 时，其排队中的导出被取消、已签发的链接被撤销（docs/06 §3.8.2 第 3 步）；其后 AO-09、AO-12 返回 `STUDENT_PURGING`，AO-10/11 仍可查到记录直到学生清除完成。
- **取消（AO-13）**：只允许 `queued`、`running`（运行中的作业在下次推进前读到取消标记即停止，已写的临时文件由 `LEASE × 2` 后的清理回收，docs/07 §14.4）；`publishing` 与终态不可取消（`EXPORT_NOT_CANCELLABLE`）。

```python
class ExportCreate(BaseModel):
    current_password: str

class ExportRequestItem(BaseModel):
    id: UUID
    student_id: UUID | None                     # 学生被删除后为 null
    state: Literal["queued", "running", "publishing", "succeeded", "failed", "cancelled", "expired"]
    is_artifact_ready: bool
    size_bytes: int | None
    file_sha256: str | None                     # 十六进制，供下载后核对；无存储路径
    ready_at: datetime | None
    expires_at: datetime | None
    grant_consumed: bool                        # 授权是否已被作业消费
    grant_expires_at: datetime | None           # 未消费时给出，到期未开始则 failed
    attempt: int
    error_code: str | None                      # 如 grant_expired、registry_blocked
    created_by_username: str | None
    created_at: datetime
    started_at: datetime | None
    finished_at: datetime | None
    can_issue_link: bool                        # 就绪、未到期、本人发起、学生非 purging

class ExportCreateResult(BaseModel):
    export: ExportRequestItem
    reused: bool

class ExportDownloadLink(BaseModel):
    download_url: str                           # /api/v1/files/{file_id}?kind=export_download#token=…；明文令牌仅此响应出现一次，有效期内可重复使用
    expires_at: datetime
```

### 17.5 整档删除（P-A17，重输密码）

整档删除是**不可逆**操作。流程见 docs/06 §3.8.2：写独立删除登记并确认镜像 → 阻断访问并排空 → 清除数据库与文件 → 原子结束。管理端只负责发起、查看进度与在失败时续跑。

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 重输密码 | 审计 | 作业 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AO-14 | `GET /api/v1/admin/students/{student_id}/purge-preview` | → `PurgePreview` | `NOT_FOUND` | 否 | 否 | — | — |
| AO-15 | `POST /api/v1/admin/students/{student_id}/purge-requests` | `PurgeCreate` → 202 `PurgeCreateResult` | `REAUTH_REQUIRED` `REAUTH_RATE_LIMITED` `NOT_FOUND` `PURGE_CONFIRMATION_MISMATCH` `VALIDATION_FAILED` | **是** | `purge_request_create` | **是**（`purge_id`） | 该生已有未结束请求（含 `failed`）时返回它，`reused=true`；靠 `purge_requests.student_uuid` 部分唯一索引防并发 |
| AO-16 | `GET /api/v1/admin/ops/purge-requests` | 查询 `state` `origin` → `Page[PurgeRequestItem]`（新的在前，**含 `total`**） | — | 否 | 否 | — | — |
| AO-17 | `GET /api/v1/admin/ops/purge-requests/{purge_id}` | → `PurgeRequestItem` | `NOT_FOUND` | 否 | 否 | — | — |
| AO-18 | `POST /api/v1/admin/ops/purge-requests/{purge_id}/retry` | `PurgeRetry` → 202 `PurgeRequestItem` | `REAUTH_REQUIRED` `REAUTH_RATE_LIMITED` `PURGE_NOT_RETRYABLE` `NOT_FOUND` | **是** | `purge_retry` | 同一作业 ID | 条件更新 `state='failed'`；重复提交返回当前状态 |

- **预览（AO-14）**供二次确认页使用，是本节唯一返回昵称的端点：昵称、将被清除的内容摘要（计数，不含内容）、备份保留期说明、是否已有未结束的导出/删除。**预览不改任何状态**，不写审计。
- **创建（AO-15）校验顺序**：权限 → 重输密码 → `confirm_nickname` 与 `acknowledge_backup_retention` 校验（422 `PURGE_CONFIRMATION_MISMATCH` / `VALIDATION_FAILED`；比较前对两边做 NFC 规范化并去首尾空白，区分大小写）→ 学生存在 → 查未结束请求。通过后同事务写 `purge_requests(state=pending, step=authorize, origin=admin)`、`admin_grants(action=purge)`、审计，并入队 `worker-ops`。**昵称不匹配也不产生副作用**，只回 422。
- **已有未结束请求时**：无论 `pending/registered/purging/data_cleared` 还是 `failed`，都返回该请求（`reused=true`），不新建授权；`failed` 的请求由 AO-18 续跑。
- **进度**：`state` 沿用 docs/07 §15.1，`step` 为 `authorize / register / block_and_drain / clear_db / clear_files / finalize / complete`。`purging` 提交后该生所有学生端点返回 `STUDENT_PURGING`（docs/06 §3.8.2 第 3 步）；`done` 之后档案不再存在，`PurgeRequestItem.student_id=null`，并带 `retention_notice`（F-OPS-05：备份中的数据将在保留期满后彻底清除）。
- **续跑（AO-18）**：仅 `origin=admin` 且 `state=failed`，在**开放状态**下可用。同样要重输密码（它是整档删除这一敏感操作的继续）。同一事务内：①校验当前会话账号 A 的密码；②先在事务内读 `admin_grants`：授权**已被消费**（`consumed_at` 非空）则**保持 `purge_requests.admin_id` 与授权的 `admin_id` 都不变**（作业与授权的原绑定须一致，docs/07 §15.2），只条件更新 `purge_requests`（`WHERE state='failed'`）置为可认领并清空 `next_run_at`；续跑人 A 只作为审计的操作者（`audit_logs` 的 actor 列）写入，原发起人不另存审计列，经 `purge_requests.admin_id` / `grant_id` 引用的授权追溯（R3-4），不改变作业主体；③授权**从未被消费**（作业在授权时限内没有被认领）时，才在 `WHERE consumed_at IS NULL` 下重签同一行：`admin_id=A`、`issued_at=now()`、`expires_at=now()+GRANT_TTL`，**并在同一事务内把 `purge_requests.admin_id` 一并置为 A**，`bound_job_id`、`student_id`、`subject_hash` 不变（docs/07 §15.2 的 UNIQUE `(action, bound_job_id)` 要求，需 docs/07 确认，已在 docs/07 §15.2 落实）；④写审计 `purge_retry`，`object_id` 为请求 ID，`grant_id` 为该授权。②③④任一失败整体回滚。故已消费分支下作业与授权保持同一原主体，未消费分支下两侧签发人原子地同为 A，两种情况下 `purge_requests.admin_id` 与授权 `admin_id` 始终一致。
- **`origin=registry` 的补删不走 AO-18**：登记驱动的补删（启动自检或还原开放前）由 `worker-ops` / `ops-restore` 在**服务开放之前**完成并续跑；它失败时 api 保持维护，**所有管理端路由返回 `503 MAINTENANCE`**，管理员无法调用任何 `/admin/*`。此时的进度只来自公开的 `GET /api/v1/ready`（T013 §3.3.1，字段均为枚举且可为 `null`）和部署者终端的宿主机脚本输出；前置网关（api 容器停服）给出同形状的 503，`detail` 字段可能全为 `null`，P-C04 此时只显示“维护中”及 `since`，不显示阶段与错误（见 §17.6）。恢复开放后，这类请求才出现在 AO-16/AO-17，历史可查，`retryable=false`。
- **没有取消删除的端点**：删除一旦 `registered`（登记已写入独立镜像）即不可撤回；`pending` 阶段的撤销也不提供，避免与 worker 认领竞态，需要放弃只能由部署者按运维手册处理（待用户确认）。
- 学生的导出包与 PDF 随清除一并删除；已签发的下载链接在 `purging` 开始时撤销（§17.4）。

```python
class PurgePreview(BaseModel):
    student_id: UUID
    nickname: str                               # 仅此处返回，用于二次确认
    grade: int
    term_half: Literal["A", "B"]
    guardian_usernames: list[str]
    has_login_account: bool
    active_export_id: UUID | None
    open_purge_request_id: UUID | None
    backup_ttl_days: int                        # BACKUP_TTL
    retained_backup_count: int                  # 保留期内的备份数（其中仍含该生数据）
    backups_cleared_after: datetime | None      # 保留期内最晚备份的 expires_at；之后备份中的数据才彻底清除
    requires_nickname_confirmation: Literal[True] = True

class PurgeCreate(BaseModel):
    current_password: str
    confirm_nickname: str                       # 必须与档案昵称一致
    acknowledge_backup_retention: Literal[True] # 已知备份数据在保留期满后才清除

class PurgeRetry(BaseModel):
    current_password: str

class RetentionNotice(BaseModel):
    backup_ttl_days: int
    backups_cleared_after: datetime             # finished_at + BACKUP_TTL 的上界

class PurgeRequestItem(BaseModel):
    id: UUID
    origin: Literal["admin", "registry"]
    state: Literal["pending", "registered", "purging", "data_cleared", "done", "failed"]
    step: Literal["authorize", "register", "block_and_drain", "clear_db",
                  "clear_files", "finalize", "complete"]
    student_id: UUID | None                     # done 之后为 null；孤立目录补删为 null
    requested_by_username: str | None
    attempt: int
    error_code: str | None                      # 分类码，不含异常原文
    grant_consumed: bool | None                 # origin=admin 时给出
    started_at: datetime | None
    finished_at: datetime | None
    next_run_at: datetime | None
    created_at: datetime
    retryable: bool                             # state = failed 且 origin = admin
    retention_notice: RetentionNotice | None    # 仅 done

class PurgeCreateResult(BaseModel):
    purge: PurgeRequestItem
    reused: bool
```

### 17.6 docs/06 §3.8.5 演练步骤与端点对照

演练的**判定动作**（“被删学生数据不可见”“保持维护”）大多由宿主机脚本、外部控制文件与 `/api/v1/ready` 完成；下表只列**需要管理端操作的步骤**及对应端点，以证明没有演练步骤缺端点。

| 演练场景（docs/06 §3.8.5） | 管理端操作 | 端点 |
| --- | --- | --- |
| 删除学生 → 用删除前的自动备份/手动备份还原 | 手动备份；挑选备份（按 `source_kind` 区分）；发起删除；看删除到 `done`；发起还原；还原后确认学生已不在 | AO-03、AO-01、AO-14、AO-15、AO-17、AO-05、AO-07、AU-09/AU-10（目录里该生应为 404 / 无该行） |
| 还原一份无登记副本的历史格式备份 | 挑选 `registry_copy=none` 的备份并发起还原 | AO-01（`restorable`、`registry_copy` 可见）、AO-05 |
| 登记副本损坏/旧密钥缺失，或登记尾截断，或 `CURRENT`/镜像不可用 | 发起还原，观察“中止并保持维护” | AO-05；观察在维护期只能用 `GET /api/v1/ready`（`maintenance_kind`、`phase`、`error_code`），解除维护后 AO-07 的 `error_code` 与 `phase` |
| 清理/合并在提交点前后中断、`CURRENT` 切换后镜像仍 `pending` | 发起还原，宿主机续跑 | AO-05、AO-07（`phase`、`checked_registry_gen/count`） |
| 导出整档后删除该学生，再从含导出包的备份还原 | 发起导出、等就绪、发起删除、发起还原、核对导出包与旧下载链接不可用 | AO-09、AO-11、AO-12、AO-15、AO-05、AO-11（`expired`/记录随学生清除）、AO-12（失败） |
| 删除在登记后/清除中崩溃、数据已清文件未清、终态事务中断 | 观察进度并在 `failed` 时续跑 | AO-17、AO-18；`purging` 起学生端点 `STUDENT_PURGING`（§13.1） |
| 删除作业运行时等待业务作业退出 | 观察删除能到 `done` | AO-17 |
| 档案已删但 `files` 残留目录；登记驱动补删失败 | 不需要管理端操作（启动自检/还原开放前由 `worker-ops`、`ops-restore` 自动补删并续跑）。失败期间 api 保持维护，管理端路由全部 503，**进度只看 `GET /api/v1/ready` 与宿主机终端输出**；开放后结果在告警与历史里可见 | `/api/v1/ready`（维护期）；AO-19（`purge_failed` 与登记告警）、AO-16（`origin=registry`，开放后） |
| 还原期间持续有 API 请求、worker 有在途作业；有人重启 api/worker | 发起还原后持续发请求 | AO-05；所有 `/api/v1/*` 业务请求返回 `503 MAINTENANCE`（§13.1） |
| 备份之后仍有审计记录时还原 | 发起还原后检查审计链 | AO-05、AS-06、AS-07（§18.5） |
| 密钥轮换（新增 `kv`）后还原；`.env` 缺 `kv` | 发起还原 | AO-05（缺 `kv` 时保持维护，经 `/ready` 观察） |

不需要管理端操作的行（进程锁、nginx 排空、`mirror-verified.json`、独立镜像等）只由宿主机与外部控制文件承担，不在 API 内。

### 17.7 维护状态与运维告警（P-A01、P-A14）

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 审计 | 说明 |
| --- | --- | --- | --- | --- | --- |
| AO-19 | `GET /api/v1/admin/system/maintenance` | → `MaintenanceStatus` | — | 否 | 只在开放状态下可用（维护期由 `GET /api/v1/ready` 承担，§13.1） |

`/api/v1/admin/system/maintenance` 的资料来源：`restore_requests`、`purge_requests`、`backup_records`（`ops` 控制记录视图）与登记健康摘要（`ops` 读取独立控制文件，只返回枚举与计数）。**与公开 `/ready` 的区别**：`/ready` 在维护期可用，只含枚举；本端点在开放期可用，带历史与告警。

```python
class OpsAlert(BaseModel):
    code: Literal[
        "restore_request_stale",     # approved 超过 24 小时仍未执行
        "restore_failed",            # 最近一次还原失败
        "restore_takeover_incomplete",   # running 但维护标记长时间未写（§17.3 接管恢复）
        "backup_failed",             # 最近一次备份失败
        "backup_stale",              # 超过 36 小时没有成功备份
        "purge_failed",              # 有 failed 的删除请求
        "purge_stuck",               # 同一阶段停留超过 PURGE_DRAIN_TIMEOUT 的数倍
        "export_failed",
        "registry_degraded",         # 登记/镜像状态不是 ok
        "dead_events",               # 有死信事件
        "audit_chain_unverified",    # 审计链超过 7 天未做校验
        "audit_chain_failed",        # 最近一次审计链校验失败且尚无成功校验（critical）
    ]
    severity: Literal["info", "warning", "critical"]
    count: int | None
    since: datetime | None

class MaintenanceStatus(BaseModel):
    open: Literal[True]                         # 只要能收到响应就是开放状态
    last_restore: RestoreRequestItem | None
    open_restore_request_id: UUID | None       # approved/running 的请求
    last_backup: BackupItem | None
    registry: RegistryHealth
    alerts: list[OpsAlert]
```

告警阈值（24 小时、36 小时、7 天等）为接口默认值，随 docs/06 §3.9 的运维参数表在第八阶段确认；它们不是业务规则。

### 17.8 本节响应脱敏检查与新增错误码

| 响应模型 | 来源列 | 明确不返回 |
| --- | --- | --- |
| `BackupItem`、`BackupPolicy` | `backup_records` | `storage_key`、`file_sha256`、`key_ver`；备份内容与学生行 |
| `RegistryHealth` | 独立控制文件摘要 | 登记条目、`subject_hash`、各 `kv` 密钥、`CURRENT` 签名 |
| `RestoreRequestItem` | `restore_requests` | 备份存储路径、控制文件内容；`audit_log_id`（只给 `approved_by_username`） |
| `ExportRequestItem` | `export_requests` | `temp_key`、`storage_key`、`artifact_attempt`、授权 ID；无昵称、无包内内容 |
| `ExportDownloadLink` | `download_tokens` | 令牌哈希；明文令牌仅在此响应出现一次（受控例外 ③） |
| `PurgePreview` | 管理目录视图 + `backup_records` | 学习数据；只有昵称/年级/学期/监护人用户名等目录字段与计数 |
| `PurgeRequestItem` | `purge_requests` | `student_uuid`、`subject_hash`、`subject_key_ver`、`grant_id`、`registry_gen/entry_seq`；`student_id` 仅在档案存在时给出 |
| `MaintenanceStatus`、`OpsAlert` | 控制记录视图 | 无 |

新增错误码（供合并者汇总到 §19）：

| 错误码 | HTTP | 含义与 `detail` |
| --- | --- | --- |
| `BACKUP_NOT_RESTORABLE` | 409 | 所选备份不可还原，`detail.reason` 同 `not_restorable_reason` |
| `RESTORE_REQUEST_OPEN` | 409 | 已有指向其他备份的未结束还原请求，`detail.restore_id` |
| `RESTORE_NOT_CANCELLABLE` | 409 | 请求已不是 `approved`（宿主机已开始、已结束，或是还原后恢复出的历史批准），`detail.state` |
| `EXPORT_IN_PROGRESS` | 409 | 该生已有他人发起的未结束导出，`detail.export_id`、`detail.created_by_username`；须等其结束或由发起人取消 |
| `EXPORT_NOT_READY` | 409 | 导出尚未就绪，`detail.state` |
| `EXPORT_EXPIRED` | 410 | 导出包已到期并清理，需重新发起 |
| `EXPORT_OWNER_MISMATCH` | 403 | 只有发起人能签发下载链接；写审计 `export_link_denied` |
| `EXPORT_NOT_CANCELLABLE` | 409 | 导出处于 `publishing` 或终态，`detail.state` |
| `PURGE_CONFIRMATION_MISMATCH` | 422 | 二次确认的昵称与档案不一致（不泄露正确昵称） |
| `PURGE_NOT_RETRYABLE` | 409 | 删除请求不是 `failed`，或是登记驱动的补删（`origin=registry`），`detail.state` / `detail.origin` |

沿用的码：`REAUTH_REQUIRED`、`REAUTH_RATE_LIMITED`、`IDEMPOTENCY_KEY_REQUIRED`、`IDEMPOTENCY_KEY_REUSED`（T013 §3 已定义）、`STUDENT_PURGING`、`MAINTENANCE`、`VALIDATION_FAILED`、`NOT_FOUND`。

## 18. 管理端：审计日志与系统概览 — T014

覆盖 P-A01、P-A15，以及 P-A12 的全系统队列。依据 docs/06 §3.3、docs/07 §10.6～§10.7、F-OPS-04。通用约定见 §13.1；编号 `AS-xx`。

### 18.1 规则

- **审计表只读**：本节没有任何写、改、删审计记录的端点；`audit_logs` 对 `app` 只授予 `INSERT / SELECT`（docs/07 §10.6），管理端只经查询视图读取。**读取审计日志本身不写审计**（否则每次翻页都入链，链会被查询写满）；唯一的例外是审计链校验（AS-07），它是一次有成本的检查，写 `audit_chain_verify`。
- **审计记录不含学生内容**：没有自由文本、请求载荷、学生 UUID（docs/07 §10.6）。学生类对象只留带用途标签的 HMAC（`object_hash`、`ref_key_ver`）；管理端按学生检索时，**由服务端对给定 `student_id` 按各密钥版本计算 HMAC 后匹配**，响应里永远不返回学生 UUID。
- **概览与队列是聚合视图**（§13.1）：只含计数、枚举与时间，不含作业内容、学生标识或业务 ID。

### 18.2 系统概览（P-A01）

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 审计 | 说明 |
| --- | --- | --- | --- | --- | --- |
| AS-01 | `GET /api/v1/admin/system/overview` | → `SystemOverview` | — | 否 | 聚合各模块计数；单次响应应在 1 秒内返回，慢视图可返回上次缓存值并标 `as_of` |

对应 docs/04 P-A01 的六块：待审核/待抽检数、AI 今日统计、队列状态、最近备份与删除登记健康状态、告警。每块的数据来源已在其他节定义，这里只做汇总；点击后跳转的页面由前端按 `code` 映射。

```python
class ReviewCounts(BaseModel):
    kp_versions_pending: int                    # §14.7 待审核知识点版本
    kp_drafts_pending: int                      # §14.7 待审核 AI 草拟
    public_questions_needs_review: int          # §15.2
    ai_sampling_pending: int                    # §15.7 待抽检总数（不含内容）
    prompt_versions_paused: int                 # §15.6

class AiTodayStats(BaseModel):
    usage_day: date                             # Asia/Shanghai 今日
    sent_count: int
    ended_count: int
    success_rate: float | None
    avg_elapsed_ms: float | None
    cost_by_currency: list[CurrencyAmount]      # CurrencyAmount{currency: str | None, amount: Decimal}
    unknown_cost_count: int
    gate_blocked_count: int                     # §16.6 门槛拦截（零字节，不在调用里）
    not_ready_scene_count: int                  # §16.5 未就绪场景数
    enabled_image_vendor_count: int

class SecurityCounts(BaseModel):
    authz_denied_24h: int
    reauth_failed_24h: int
    dead_events: int

class SystemOverview(BaseModel):
    as_of: datetime
    reviews: ReviewCounts
    ai_today: AiTodayStats
    queues: list[QueueSummary]                  # QueueSummary{queue, queued, running, failed_24h, stuck_count}
    last_backup: BackupItem | None              # §17.2
    registry: RegistryHealth                    # §17.2
    open_restore_request_id: UUID | None
    security: SecurityCounts
    alerts: list[OpsAlert]                      # §17.7
```

### 18.3 全系统队列（P-A12）

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 审计 | 说明 |
| --- | --- | --- | --- | --- | --- |
| AS-02 | `GET /api/v1/admin/system/queues` | → `SystemQueueOverview` | — | 否 | 四条队列 `worker-ai / worker-compute / worker-render / worker-ops` 的运行状态；AI 场景细分见 AI-29 |

- 作业状态来自**各模块自己的作业表**（docs/07 §10.13：不设通用作业表），由组合根注册的作业类型提供聚合查询；本端点只汇总，不读取作业内容。`stuck_count` = 租约已过期、尚未被滞留回收（每 10 分钟，docs/05 §3）重新认领的运行中作业数。
- **死信**取自 `dead_events`（docs/07 §10.11）的聚合：只按订阅方计数，**不返回事件负载或学生标识**；事件定位与处理是运维动作，不在 V1 管理端提供端点（见“待用户确认”）。

```python
class JobKindStats(BaseModel):
    job_kind: str                               # 组合根注册的作业类型，如 recognition、export、backup、purge
    queued: int
    running: int
    failed_24h: int
    stuck_count: int
    oldest_queued_age_s: int | None

class QueueSummary(BaseModel):
    queue: Literal["ai", "compute", "render", "ops"]
    queued: int
    running: int
    failed_24h: int
    stuck_count: int

class QueueStats(QueueSummary):
    oldest_queued_age_s: int | None
    job_kinds: list[JobKindStats]

class DeadEventBySubscriber(BaseModel):
    subscriber: str
    count: int

class DeadEventStats(BaseModel):
    pending_deliveries: int                     # outbox_deliveries.state = pending
    dead_count: int
    oldest_dead_at: datetime | None
    by_subscriber: list[DeadEventBySubscriber]

class SystemQueueOverview(BaseModel):
    as_of: datetime
    queues: list[QueueStats]                    # 恒为 4 项
    dead_events: DeadEventStats
```

### 18.4 审计日志查询（P-A15）

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 审计 | 说明 |
| --- | --- | --- | --- | --- | --- |
| AS-03 | `GET /api/v1/admin/audit/logs` | 查询见下 → `Page[AuditLogItem]`（**不含 `total`**） | `VALIDATION_FAILED` | 否 | 按 `(created_at DESC, id)` 排序，游标分页 |
| AS-04 | `GET /api/v1/admin/audit/logs/{audit_id}` | → `AuditLogDetail` | `NOT_FOUND` | 否 | 含链位置与哈希，供校验核对 |
| AS-05 | `GET /api/v1/admin/audit/action-codes` | → `list[AuditActionCodeItem]` | — | 否 | 服务端允许列表，供筛选下拉；T014 部分见 §18.6 |

**AS-03 查询**：`from`、`to`（ISO 8601 时间，按 `created_at`）、`action_code`（可重复）、`actor_kind`、`actor_id`、`result_code`、`object_kind`、`object_id`、`student_id`（服务端换算为 HMAC 匹配，见 §18.1）、`grant_id`、`restore_id`、`cursor`、`limit`。

- **不返回 `total`**：审计表只增不减、体量最大，精确计数代价高，且前端无需页码；翻页靠 `next_cursor`。需要某类事件的总量用 AS-01 的 24 小时计数或在 `from/to/action_code` 收窄后数页（第八阶段如需可加近似计数）。
- **只读**：不存在 `POST/PUT/PATCH/DELETE /admin/audit/logs*`；对这些路径的写方法返回 `405`，有测试断言（F-OPS-04“审计记录不可在界面中修改或删除”）。
- **时间**取 `created_at`（写后固定，docs/07 §10.6）。

```python
class AuditLogItem(BaseModel):
    id: UUID
    created_at: datetime
    actor_kind: Literal["admin", "guardian", "student", "system", "system:registry", "anonymous"]
    actor_id: UUID | None                       # 管理员/家长的账号 ID
    actor_username: str | None                  # 由账号 ID 关联；账号已不存在时为 null
    actor_ref: str | None                       # 学生操作者的 HMAC（十六进制），不可逆
    action_code: str
    action_label: str                           # 服务端按允许列表给出的中文名
    object_kind: str
    object_id: UUID | None                      # 系统对象或控制请求
    object_ref: str | None                      # 学生业务对象的 HMAC（十六进制），不可逆
    result_code: Literal["success", "rejected", "denied", "reauth_failed", "expired", "failed"]
    grant_id: UUID | None
    restore_id: UUID | None

class AuditLogDetail(AuditLogItem):
    chain_epoch: UUID
    chain_seq: int
    prev_hash: str                              # 十六进制
    entry_hash: str
    hash_format: int
    ref_key_ver: int | None
    registry_gen: int | None
    registry_entry_seq: int | None
    boundary_anchor_id: UUID | None             # restore_boundary 指向的旧链最终锚点
    restored_from_epoch: UUID | None            # 还原后携带重放的记录保留原 epoch 与序号
    restored_from_seq: int | None

class AuditActionCodeItem(BaseModel):
    code: str
    label: str
    object_kind: str
    category: Literal["auth", "account", "curriculum", "question", "ai", "ops", "audit", "system"]
```

### 18.5 审计链校验（P-A15）

审计链按 epoch 逐条哈希串接，外部锚点写在独立备份卷，用于检测篡改与尾部截断；还原后新 epoch 的 `restore_boundary` 绑定旧链最终锚点（docs/07 §10.7、docs/06 §3.3）。

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 审计 | 说明 |
| --- | --- | --- | --- | --- | --- |
| AS-06 | `GET /api/v1/admin/audit/chain-status` | → `AuditChainStatus` | — | 否 | 各 epoch 概况、最近锚点、最近一次校验结果 |
| AS-07 | `POST /api/v1/admin/audit/chain-verifications` | `AuditChainVerifyRequest` → 200 `AuditChainVerification` | `AUDIT_VERIFY_IN_PROGRESS` `NOT_FOUND`（epoch）`VALIDATION_FAILED` | `audit_chain_verify` | 同步、有上限；同一时刻只允许一个 |

- **AS-07 是同步、有界的**：`max_entries` ≤ 100 000（默认 20 000），从 `from_seq`（缺省为链末往前 `max_entries` 条）起逐条重算 `entry_hash` 并核对 `prev_hash`、序号连续、与外部锚点比对；全链校验是部署者的命令行运维动作（T015 收口记录（docs/ai/tasks/T015.md）），不经 HTTP 长时间占用请求。docs/07 没有“校验作业”表，因此不做异步。
- **结果不另建表**：校验结果就是一条 `audit_chain_verify` 审计（`result_code=success|failed`），AS-06 的 `last_verification` 取最近一条该事件。
- `AuditChainVerification.result` 取 `ok / hash_mismatch / sequence_gap / anchor_mismatch / truncated / boundary_mismatch`；`first_bad_seq` 给出首个异常序号。校验失败**不修改任何数据**，只写审计（`result_code=failed`）；AO-19 的告警列表对此另有 `audit_chain_failed`（`critical`）：触发条件是最近一条 `audit_chain_verify` 审计的 `result_code=failed` 且其后没有成功的校验，持续到下一次成功校验为止；它与 `audit_chain_unverified`（超过 7 天没有任何校验）是两个独立告警，失败不是“未校验”。

```python
class AuditEpochInfo(BaseModel):
    chain_epoch: UUID
    first_at: datetime
    last_at: datetime
    last_seq: int
    is_current: bool
    starts_with_restore_boundary: bool
    latest_anchor_kind: Literal["backup", "restore_final"] | None
    latest_anchor_seq: int | None

class AuditChainStatus(BaseModel):
    epochs: list[AuditEpochInfo]                # 新的在前
    last_verification: AuditChainVerificationBrief | None

class AuditChainVerificationBrief(BaseModel):
    verified_at: datetime
    result: Literal["ok", "failed"]             # 取自审计 result_code

class AuditChainVerifyRequest(BaseModel):
    chain_epoch: UUID | None = None             # 缺省当前 epoch
    from_seq: int | None = None
    max_entries: int = 20000                    # 1～100000

class AuditChainVerification(BaseModel):
    chain_epoch: UUID
    from_seq: int
    to_seq: int
    entries_checked: int
    result: Literal["ok", "hash_mismatch", "sequence_gap", "anchor_mismatch",
                    "truncated", "boundary_mismatch"]
    first_bad_seq: int | None
    anchor_checked: bool
    verified_at: datetime
```

### 18.6 管理端审计动作码

下表列出 §13～§17 端点写入的 `action_code`（T013 的登录、授权变更、改判更正等由 T013 在其章节列出，系统自写的 `restore_start`、`restore_boundary`、授权消费、`system:registry` 补删等见 docs/06 §3.2～§3.3，由合并者在 §19 或 §2 汇总进同一允许列表）。`result_code` 取 `success / rejected / denied / reauth_failed / expired / failed`，被拒绝的操作（如 `LAST_ADMIN_PROTECTED`）也写，`result_code=rejected`。

对象引用方式：**id** = 系统对象或控制请求，写 `object_id`；**hash** = 学生业务对象，只写 `object_hash` + `ref_key_ver`，不写学生 UUID；**—** = 无对象。

| 分类 | `action_code` | `object_kind` | 引用 | 来源端点 |
| --- | --- | --- | --- | --- |
| auth | `authz_denied` | `admin_route` | — | §13.1（所有 `/admin/*`） |
| auth | `reauth_failed` | 同被请求操作的对象类型 | 同该操作 | §13.1；AI-14～AI-16、AO-05、AO-09、AO-15、AO-18 |
| account | `user_create` / `user_update` / `user_password_reset` | `user` | id | AU-03、AU-04、AU-05 |
| account | `login_code_issue` / `login_code_revoke` | `user` | id | AU-06、AU-07 |
| account | `student_account_create` | `student` | hash | AU-08 |
| account | `student_guardians_set` | `student` | hash | AU-13 |
| account | `consent_version_publish` | `consent_version` | id | AU-16 |
| curriculum | `curriculum_edit` | `edition` / `term` / `unit` / `lesson` | id | AC-02～AC-15、AC-20 |
| curriculum | `curriculum_import` | `curriculum_import` | — | AC-16（仅 `commit`） |
| curriculum | `kp_version_create` / `kp_version_submit` | `knowledge_point` | id | AC-19、AC-21、AC-22 |
| curriculum | `kp_draft_request` | `kp_draft_request` | id | AC-26 |
| curriculum | `kp_review_decide` | `knowledge_point` | id | AC-31（决定结果见下注） |
| question | `public_question_create` / `_approve` / `_edit` / `_reject` / `_retire` | `public_question` | id | AQ-03、AQ-04 |
| question | `public_question_import` | `question_import` | — | AQ-08（仅 `commit`） |
| question | `validation_run_start` | `public_question` | id | AQ-07 |
| question | `prompt_pause` / `prompt_resume` / `prompt_requeue` | `prompt_version` | id | AQ-11、AQ-12、AQ-14 |
| ai | `ai_provider_create` / `_update` / `_key_set` / `_key_clear` | `ai_provider` | id | AI-03～AI-06 |
| ai | `ai_model_create` / `_update` | `ai_model` | id | AI-09、AI-10 |
| ai | `ai_probe_run` | `ai_model` | id | AI-11 |
| ai | `image_vendor_create` / `_update` / `_verify` | `image_vendor` | id | AI-14～AI-16 |
| ai | `ai_scene_config_create` / `_activate` / `_enable` | `ai_scene_config` | id | AI-19～AI-21 |
| ai | `ai_prompt_switch` | `ai_scene_config` | id | AI-22 |
| ai | `ai_raw_output_view` | `ai_system_call` | id | AI-28 |
| ops | `backup_start` | `backup` | id | AO-03 |
| ops | `restore_request_create` / `restore_request_cancel` | `restore_request` | id（同时写 `restore_id`） | AO-05、AO-08 |
| ops | `export_request_create` / `export_request_cancel` | `export_request` | id（同时写 `grant_id`） | AO-09、AO-13 |
| ops | `export_link_issue` / `export_link_denied` | `export_request` | id | AO-12 |
| ops | `purge_request_create` / `purge_retry` | `purge_request` | id（同时写 `grant_id`） | AO-15、AO-18 |
| audit | `audit_chain_verify` | `audit_chain` | id（`chain_epoch`） | AS-07 |

- `kp_review_decide` 的决定结果：通过与“修改后通过”都记 `result_code=success`（修改差异保存在新版本本身），驳回记 `rejected`；审计表没有自由文本列，不另记原因（审核意见保存在 `knowledge_point_versions` / `kp_drafts` 的审核列里，§14.7）。
- **审计与业务同事务**，除了“越权 403”与“重输密码失败”：这两类在独立事务提交，不随被拒请求回滚（docs/07 §10.6、§13.1）。限速命中 `REAUTH_RATE_LIMITED` 不再写审计（已有限速记录）。

### 18.7 本节响应脱敏检查与新增错误码

| 响应模型 | 来源列 | 明确不返回 |
| --- | --- | --- |
| `SystemOverview` 及子模型 | 各模块聚合视图 | 学生标识、作业内容、业务 ID；计数不可反推到个人 |
| `SystemQueueOverview`、`DeadEventStats` | 作业表与 `dead_events` 聚合 | 死信负载、事件 ID、学生 UUID；订阅方键只是模块内部名称 |
| `AuditLogItem`、`AuditLogDetail` | `audit_logs` | 学生 UUID、请求路径与载荷（表里本就没有）；`actor_hash`/`object_hash` 以不可逆十六进制给出，无法还原学生 |
| `AuditChainStatus`、`AuditChainVerification` | `audit_logs`、`audit_anchors` | 外部锚点文件路径、签名密钥 |
| `AuditActionCodeItem` | 服务端允许列表 | 无 |

新增错误码（供合并者汇总到 §19）：

| 错误码 | HTTP | 含义与 `detail` |
| --- | --- | --- |
| `AUDIT_VERIFY_IN_PROGRESS` | 409 | 已有审计链校验在执行，`detail.retry_after_seconds` |

沿用的码：`VALIDATION_FAILED`、`NOT_FOUND`、`AUTH_FORBIDDEN`、`MAINTENANCE`。

## 19. 错误码总表

汇总 §12.5（T013）与 §13.6～§18.7（T014）定义的全部错误码，共 105 个，**无重名**。每个码的触发条件与 `detail` 结构以“定义节”为准，本表只做索引。通用码（`REAUTH_REQUIRED`、`REAUTH_RATE_LIMITED`、`IDEMPOTENCY_KEY_REQUIRED`、`RATE_LIMITED`、`MAINTENANCE`、`CONFLICT_REVISION`、`VALIDATION_FAILED` 等）只定义一次，管理端各节直接沿用。HTTP 状态统一取本表（§13.6 末注的统一事项已按 T013 的定义核对：管理端沿用的通用码与 §12.5 一致）。

| 错误码 | HTTP | 定义节 | 含义与触发条件 |
| --- | --- | --- | --- |
| `AUTH_REQUIRED` | 401 | §12.5（T013） | 会话缺失、过期或已失效 |
| `AUTH_INVALID_CREDENTIALS` | 401 | §12.5（T013） | 登录凭据不可用 |
| `AUTH_FORBIDDEN` | 403 | §12.5（T013） | 角色、学生范围、资源或凭证绑定失败（§1 既有） |
| `RATE_LIMITED` | 429 | §12.5（T013） | 登录失败限速 |
| `CSRF_FAILED` | 403 | §12.5（T013） | 请求头或同源校验失败 |
| `REAUTH_REQUIRED` | 403 | §12.5（T013） | 当前密码缺失、空值或错误（§1 既有） |
| `REAUTH_RATE_LIMITED` | 429 | §12.5（T013） | 本次未允许重验，`detail.retry_after_seconds` 与 `Retry-After` 给出等待时长 |
| `SETUP_TOKEN_INVALID` | 403 | §12.5（T013） | 初始化令牌缺失、错误或过期 |
| `SETUP_CLOSED` | 404 | §12.5（T013） | 初始化入口已关闭 |
| `MAINTENANCE` | 503 | §12.5（T013） | 维护或开放校验未通过（§1 既有） |
| `STUDENT_PURGING` | 409 | §12.5（T013） | 已授权档案正在清除（§1 既有） |
| `VALIDATION_FAILED` | 422 | §12.5（T013） | 输入或查询校验失败 |
| `NOT_FOUND` | 404 | §12.5（T013） | 已有权限的资源视图内无请求条目 |
| `FEATURE_UNAVAILABLE` | 404 | §12.5（T013） | 当前交付阶段尚未开放 |
| `STATE_CONFLICT` | 409 | §12.5（T013） | 当前业务状态拒绝该动作 |
| `CONFLICT_REVISION` | 409 | §12.5（T013） | 资源、内容或授权版本失配（§1 既有）；识别重试区分任务 `revision` 与当前 `upload_revision`（§6.3.4） |
| `IDEMPOTENCY_KEY_REQUIRED` | 400 | §12.5（T013） | 入口要求的请求头缺失 |
| `IDEMPOTENCY_KEY_REUSED` | 409 | §12.5（T013） | 同键再次使用但内容或目标不同 |
| `CONSENT_REQUIRED` | 409 | §12.5（T013） | 缺少生效的儿童隐私同意 |
| `CONSENT_REVOKED` | 409 | §12.5（T013） | 儿童隐私同意已撤回，本次处理受阻 |
| `CONSENT_VERSION_STALE` | 409 | §12.5（T013） | 获取条款后，现行版本已变更 |
| `IMAGE_VENDOR_DISABLED` | 409 | §12.5（T013） | 开启授权时目标厂商未启用 |
| `CURRICULUM_SCOPE_INVALID` | 422 | §12.5（T013） | 学科、教材、单元、知识点或进度范围组合不成立 |
| `FILE_FORMAT_UNSUPPORTED` | 415 | §12.5（T013） | 文件类型非受支持的 JPEG/PNG |
| `FILE_TOO_LARGE` | 413 | §12.5（T013） | 文件大小或图像尺寸超过服务器配置 |
| `FILE_NOT_READY` | 409 | §12.5（T013） | 文件或派生图件尚未安全发布 |
| `FILE_EXPIRED` | 410 | §12.5（T013） | 已确认归属的凭证过期或撤销，或导出工件已到期 |
| `IMAGE_DECODE_FAILED` | 422 或作业内 | §12.5（T013） | 图像无法解码 |
| `IMAGE_GATE_AWAITING_AUTH` | 409 或作业内 | §12.5（T013） | 当前目标无有效授权或未获清单放行 |
| `IMAGE_GATE_REVOKED` | 409 或作业内 | §12.5（T013） | 已授权快照在等待处理时被撤回 |
| `UPLOAD_PURPOSE_INVALID` | 422 | §12.5（T013） | 图件用途与当前动作不符 |
| `RECOGNITION_INCOMPLETE` | 422 | §12.5（T013） | 题目必要字段、纠冲突或配图补录未齐 |
| `RECOGNITION_STRUCTURE_INVALID` | 422 | §12.5（T013） | 跨来源或区域无效，无法合并、拆题 |
| `CONFIRMATION_REQUIRED` | 409 | §12.5（T013） | 必须由家长确认，或当前内容仍缺必要确认 |
| `QUESTION_MODE_UNAVAILABLE` | 422 | §12.5（T013） | 出题模式缺少原题、已确认错因或超出难度档 |
| `QUESTION_COUNT_INVALID` | 422 | §12.5（T013） | 题量超出入口允许范围 |
| `QUESTION_EDIT_INVALID` | 422 | §12.5（T013） | 人工改写不符合题目结构 |
| `QUESTION_VERSION_INVALID` | 409 | §12.5（T013） | 抽检或复验目标版本已改变或失效 |
| `PRACTICE_NOT_READY` | 409 | §12.5（T013） | 当前尚不能开始作答或读取结果 |
| `PRACTICE_EXPIRED` | 409 | §12.5（T013） | 已超有效期，按未开始或超时未提交处理 |
| `PRACTICE_ITEMS_UNAVAILABLE` | 409 或作业内 | §12.5（T013） | 题位来源失效，或组题没有可用题 |
| `ANSWER_INVALID` | 422 | §12.5（T013） | 小问作答类型、选项或输入无效 |
| `ANSWER_VIEW_CONFIRMATION_REQUIRED` | 409 | §12.5（T013） | 查看答案前须确认对应小问 |
| `HINT_UNAVAILABLE` | 409 | §12.5（T013） | 该提示尚未开放或当前题目无可用提示 |
| `REVIEW_ITEM_UNAVAILABLE` | 409 | §12.5（T013） | 清单项已经失效或当天不可领，`detail.invalid_reason` 见 §9 |
| `REPORT_NOT_PUBLISHED` | 409 | §12.5（T013） | 当前请求的报告版本尚无可读内容 |
| `REPORT_PERIOD_INVALID` | 422 | §12.5（T013） | 报告周期、范围或报告类型不匹配 |
| `PRINT_SOURCE_INVALID` | 409 或作业内 | §12.5（T013） | 题单有题源不具备当前资格，`detail` 逐题给出题号、原因及可确认的错题 |
| `PRINT_LAYOUT_INVALID` | 422 | §12.5（T013） | 留白或布局参数不可用 |
| `JOB_RESULT_EXPIRED` | 410 | §12.5（T013） | 已核验归属的阶段回执超过保留期 |
| `USERNAME_TAKEN` | 409 | §13.6（T014 用户与档案） | 用户名（规范化后）已存在 |
| `LAST_ADMIN_PROTECTED` | 409 | §13.6（T014 用户与档案） | 操作会使启用的管理员少于 1 个（停用或去掉 `admin` 角色） |
| `ROLE_COMBINATION_INVALID` | 422 | §13.6（T014 用户与档案） | 账号类型与角色不符（学生账号不得有家长/管理员角色，反之亦然），或对非学生账号签发登录码 |
| `SELF_PASSWORD_RESET_FORBIDDEN` | 409 | §13.6（T014 用户与档案） | 不允许经管理端重置自己的密码 |
| `CREDENTIAL_REQUIRED` | 409 或 422 | §13.6（T014 用户与档案） | 账号至少要保留/具备一种凭据（密码或登录码） |
| `STUDENT_ACCOUNT_EXISTS` | 409 | §13.6（T014 用户与档案） | 该生已有独立登录账号 |
| `GUARDIAN_SET_INVALID` | 422 | §13.6（T014 用户与档案） | 监护人集合不合法，`detail.reason` 见 §13.4 |
| `CONSENT_VERSION_EXISTS` | 409 | §13.6（T014 用户与档案） | 同意书 `version_no` 已存在 |
| `CATALOG_CODE_INVALID` | 422 | §14.8（T014 教材与知识点） | 编号不符合 docs/10 §1 格式或与父级不一致 |
| `CATALOG_CODE_EXISTS` | 409 | §14.8（T014 教材与知识点） | 编号已存在 |
| `CATALOG_IN_USE` | 409 | §14.8（T014 教材与知识点） | 目录节点仍被引用，`detail` 给各类阻挡数量 |
| `CATALOG_ORDER_MISMATCH` | 422 | §14.8（T014 教材与知识点） | 排序列表不是现有全部节点的一个排列 |
| `IMPORT_FILE_INVALID` | 400 | §14.8（T014 教材与知识点） | 文件类型、编码或结构无法解析（415 用于扩展名不支持） |
| `IMPORT_VALIDATION_FAILED` | 422 | §14.8（T014 教材与知识点） | 逐行校验失败，`detail` 为 `ImportReport` |
| `IMPORT_STATUS_NOT_ALLOWED` | 422 | §14.8（T014 教材与知识点） | 导入行 `review_status` 不是 `draft`/`pending`（出现在 `ImportRowIssue.code`，整批失败时随 `IMPORT_VALIDATION_FAILED` 返回） |
| `IMPORT_PREVIEW_MISMATCH` | 409 | §14.8（T014 教材与知识点） | `commit` 的文件摘要与 `expected_file_sha256` 不符 |
| `KP_CODE_EXISTS` | 409 | §14.8（T014 教材与知识点） | 知识点编号已存在 |
| `KP_VERSION_PENDING` | 409 | §14.8（T014 教材与知识点） | 最新版本正在待审，不能再编辑 |
| `KP_VERSION_NOT_SUBMITTABLE` | 409 | §14.8（T014 教材与知识点） | 该版本不是最新的 `draft` |
| `KP_CONTENT_INCOMPLETE` | 422 | §14.8（T014 教材与知识点） | 必填内容缺失，`detail.fields` |
| `KP_RELATION_INVALID` | 422 | §14.8（T014 教材与知识点） | 前置/关联不合法，`detail.reason` 见 §14.5 |
| `KP_REVIEW_ALREADY_DECIDED` | 409 | §14.8（T014 教材与知识点） | 该审核项已被决定（含家长端 P-P06 先审的情形） |
| `AI_SCENE_NOT_READY` | 409 | §14.8（T014 教材与知识点） | 对应场景没有可用的当前配置，`detail.scene_code`（§14.6、同用于 §16） |
| `QUESTION_STATE_INVALID` | 409 | §15.8（T014 题库与抽检） | 当前状态不允许该动作，`detail.allowed_actions` |
| `QUESTION_VERSION_STALE` | 409 | §15.8（T014 题库与抽检） | `before_version_no` 已不是当前/已发布版本，需重新查看内容 |
| `QUESTION_CONTENT_INVALID` | 422 | §15.8（T014 题库与抽检） | 题目内容不合法，`detail.errors[]`（字段路径、问题码） |
| `KP_NOT_PUBLISHED` | 422 | §15.8（T014 题库与抽检） | 引用的知识点没有已发布版本，`detail.codes` |
| `SUBJECT_NOT_ENABLED` | 422 | §15.8（T014 题库与抽检） | 该学科本阶段未开放（B 阶段前的 `CHN`、`ENG`） |
| `FIGURE_INVALID` | 422 | §15.8（T014 题库与抽检） | 配图类型、大小或解码失败 |
| `PROMPT_NOT_PAUSABLE` | 422 | §15.8（T014 题库与抽检） | 该 Prompt 版本不属于 `generate_question` |
| `PROMPT_NOT_PAUSED` | 409 | §15.8（T014 题库与抽检） | 该版本当前未暂停 |
| `PROMPT_STILL_PAUSED` | 409 | §15.8（T014 题库与抽检） | 该版本仍在暂停，不能登记重验（先恢复） |
| `PROVIDER_CODE_EXISTS` | 409 | §16.9（T014 AI 配置） | 厂商 `code` 已存在 |
| `BASE_URL_INVALID` | 422 | §16.9（T014 AI 配置） | `base_url` 非 https、带用户信息/查询串，或解析到内网/回环地址；`detail.reason` |
| `PROVIDER_KEY_MISSING` | 409 | §16.9（T014 AI 配置） | 厂商没有 API Key，不能启用或探针 |
| `ENDPOINT_NOT_CONFIRMED` | 422 | §16.9（T014 AI 配置） | 启用厂商未带 `confirm_endpoint_identity=true` |
| `MODEL_EXISTS` | 409 | §16.9（T014 AI 配置） | `(厂商, model_code, model_revision)` 已存在 |
| `PROBE_KIND_UNSUPPORTED` | 422 | §16.9（T014 AI 配置） | 模型未声明该探针所需能力（如对无图片能力的模型做图片探针） |
| `PROBE_IN_PROGRESS` | 409 | §16.9（T014 AI 配置） | 同一模型已有探针在飞 |
| `IMAGE_VENDOR_EXISTS` | 409 | §16.9（T014 AI 配置） | 图片厂商 `vendor_code` 已存在 |
| `IMAGE_VENDOR_PREFIX_INVALID` | 422 | §16.9（T014 AI 配置） | `allowed_endpoint_prefix` 不是 `https://` 前缀或含用户信息/查询串 |
| `IMAGE_VENDOR_IDENTITY_LOCKED` | 409 | §16.9（T014 AI 配置） | 清单行已有学生授权，接收方身份、地域、用途或主机不可修改，须新建清单记录，`detail.fields` |
| `IMAGE_VENDOR_NOT_READY` | 409 | §16.9（T014 AI 配置） | 启用图片厂商的前置不满足，`detail.missing[]` |
| `SCENE_CONFIG_INVALID` | 422 | §16.9（T014 AI 配置） | 场景配置校验失败，`detail.errors[]` 见 §16.5 表 |
| `BACKUP_NOT_RESTORABLE` | 409 | §17.8（T014 运维） | 所选备份不可还原，`detail.reason` 同 `not_restorable_reason` |
| `RESTORE_REQUEST_OPEN` | 409 | §17.8（T014 运维） | 已有指向其他备份的未结束还原请求，`detail.restore_id` |
| `RESTORE_NOT_CANCELLABLE` | 409 | §17.8（T014 运维） | 请求已不是 `approved`（宿主机已开始、已结束，或是还原后恢复出的历史批准），`detail.state` |
| `EXPORT_IN_PROGRESS` | 409 | §17.8（T014 运维） | 该生已有他人发起的未结束导出，`detail.export_id`、`detail.created_by_username`；须等其结束或由发起人取消 |
| `EXPORT_NOT_READY` | 409 | §17.8（T014 运维） | 导出尚未就绪，`detail.state` |
| `EXPORT_EXPIRED` | 410 | §17.8（T014 运维） | 导出包已到期并清理，需重新发起 |
| `EXPORT_OWNER_MISMATCH` | 403 | §17.8（T014 运维） | 只有发起人能签发下载链接；写审计 `export_link_denied` |
| `EXPORT_NOT_CANCELLABLE` | 409 | §17.8（T014 运维） | 导出处于 `publishing` 或终态，`detail.state` |
| `PURGE_CONFIRMATION_MISMATCH` | 422 | §17.8（T014 运维） | 二次确认的昵称与档案不一致（不泄露正确昵称） |
| `PURGE_NOT_RETRYABLE` | 409 | §17.8（T014 运维） | 删除请求不是 `failed`，或是登记驱动的补删（`origin=registry`），`detail.state` / `detail.origin` |
| `AUDIT_VERIFY_IN_PROGRESS` | 409 | §18.7（T014 审计与概览） | 已有审计链校验在执行，`detail.retry_after_seconds` |

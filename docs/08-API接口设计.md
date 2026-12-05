# 08 API 接口设计

> 状态：骨架（第五阶段分节编写中）
> 分工见 `docs/ai/plans/第五阶段-数据库与API设计.md`：§1、§2 由规划者维护；§3～§12 归 T013，§13～§18 归 T014。**只改自己负责的章节。**

## 1. 总则（所有章节共同遵守）

### 1.1 来自 docs/06 §2.4、§3.1、§3.2 的硬约束

- REST + JSON，前缀 `/api/v1`；管理员接口前缀 `/api/v1/admin/*`，一律权限 `admin`，非管理员 403 并写审计。
- OpenAPI 由 FastAPI 生成，前端类型由 `openapi-typescript` 生成，不手写。
- 认证：会话 Cookie（`HttpOnly`、`Secure`、`SameSite=Lax`）；写操作要求自定义请求头并校验 `Origin`（CSRF）。
- 每个路由必须声明权限，取值只有：`public`、`student_self`、`guardian_of_student`、`parent`、`admin`。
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

合并时在此给出 docs/04 63 个页面 → 端点的对照表（含“纯前端”标注）。

## 3. 认证、初始化与当前用户（`auth`、`setup`、`me`）— T013

### 3.1 公共、学生、家长页面对照

优先级按 docs/04。家长端复用的学生页面使用同一端点的监护人视图。标记 V1.1 的接口在该版本开放。

| 页面 | 用途 | 接口小节 |
| --- | --- | --- |
| P-C01 | 登录 | §3.3.2、§3.3.6 |
| P-C02 | 初始化和首次建档 | §3.3.5～§3.3.6、§5.2.1、§12.2 |
| P-C03 | 异常提示 | 纯前端。按当前请求的 HTTP 状态和 `code` 显示，离线由客户端检测 |
| P-C04 | 系统维护 | §3.3.1 |
| P-S01 | 学生首页 | §5.2.2、§6.3.1～§6.3.2、§7.2.1、§9.2.1 |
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
| P-P12 | 组卷 | §11.2.1～§11.2.4 |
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
- `RecognitionState = Literal["queued", "preprocessing", "local_only", "gate_checking", "blocked_pii", "awaiting_auth", "revoked", "recognizing", "fallback_gate", "fallback", "cross_checking", "done", "failed"]`。`RecognitionJobView = {id: UUID, state: RecognitionState, upload_image_id: UUID, exam_batch_id: UUID | None, exam_page_no: int | None, target_vendor_id: UUID | None, revision: int, is_artifact_ready: bool, pii_blocked_boxes: list[{bbox_norm: Box, rule_code: str}], error_code: str | None, error_message: str | None, review_item_count: int, created_at: datetime}`。PII 命中只返回规则类别和坐标。对学生的待授权提示指向联系家长，对家长附厂商入口。
- `ReviewState = Literal["ready_to_confirm", "pending_review", "unrecognizable", "discarded", "confirmed"]`。`RecognitionItemSummary = {id: UUID, recognition_task_id: UUID, exam_batch_id: UUID | None, item_order: int, review_state: ReviewState, is_low_confidence: bool, has_red_pen_conflict: bool, has_figure_pending_supplement: bool, unrecognizable_reason: str | None, discard_reason: str | None, confirmed_mistake_id: UUID | None, source: Source, confidence: float | None, revision: int}`。`confirmed_mistake_id` 供打开已入库记录或确认后打印。
- `FigureView = {region_id: UUID, region_kind: Literal["geometry", "table", "diagram"], bbox_norm: Box, supplement_note: str | None, file: FileRef}`。A 阶段配图为裁剪图和人工补录，图中文字或图形推断不作自动评分依据。
- `RecognitionFieldName = Literal["bbox", "subject", "question_type", "stem", "options", "student_answer", "teacher_mark", "correct_answer", "solution", "primary_kp", "secondary_kps", "difficulty", "cause_candidates"]`。`FieldRef = {sub_index: int, field_name: RecognitionFieldName}`，单问题或整题属性为 0，多小问从 1 起。`FieldValue` 在 DTO 中按 `field_name` 判别，依次为 `Box | Subject | QuestionType | str | list[Option] | str | TeacherMark | str | str | list[KpCandidate] | list[KpCandidate] | int | list[CauseView]`。未知值为 `null`。知识点候选最多 3 项，`KpCandidate = {kp_code: str, name: str, source: Source, confidence: float | None}`，仅已发布版本。
- `RecognitionField` 在 `FieldRef` 上增加 `{field_value: FieldValue | None, source: Source, confidence: float | None, threshold_applied: float, is_below_threshold: bool}`。监护人详情可附 `initial_ai_value`、`initial_confidence`、`recheck_ai_value`、`recheck_confidence`，预测值供人工对照。`TeacherMark` 为 `Literal["correct", "wrong", "partial", "unseen", "unclear"]`。`unseen` 指图中无明确批改标记，`unclear` 进入人工核查。
- `RecognitionItemDetail` 在 `RecognitionItemSummary` 上增加 `{upload_image_id: UUID, bbox_norm: Box, files: list[FileRef], figure_regions: list[FigureView], fields: list[RecognitionField], student_draft_causes: list[CauseCode], can_confirm: bool, next_item_id: UUID | None}`。学生预览使用允许披露字段的投影，标准答案和解析留给家长审核或 §6.5.7 的显式查看流程。已入库时跟随错题详情的答案规则。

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
- 请求 查询 `{state: list[RecognitionState] | None, exam_batch_id: UUID | None}` 和分页。响应 `200 Page[RecognitionJobView]`，学生只取本人上传，家长可按来源试卷归组。先计算即时状态再筛选。
- 错误 共用错误。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 6.3.2 `GET /students/{student_id}/recognition-items`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S01`、`P-P03`、`P-P04`
- 请求 查询 `{recognition_task_id: UUID | None, exam_batch_id: UUID | None, review_state: list[ReviewState] | None}` 和分页。响应 `200 Page[RecognitionItemSummary]`。学生只取本人上传，按允许学生读取的状态展示。按批次查询时以页码、题序和 ID 排序，供连续处理。
- 错误 `FILE_NOT_READY`（指定任务的候选工件尚在发布）。
- 重输密码 否 · 审计 否 · 作业 否 · 幂等 只读。

#### 6.3.3 `POST /students/{student_id}/recognition-tasks`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S04`
- 请求 `{upload_image_id: UUID, upload_revision: int, subject: Subject | None}`。每次一张，只处理同生的 `mistake_scan`。未选学科沿用来源试卷或档案默认学科，固定到该次识别输入。
- 响应 `202 {job: JobRef, task: RecognitionJobView}`。检查上传用途、上传者和修订，原子写任务与入队意图。一张图只建一个任务。用户提交多图时逐张创建，页面按接受数提示后返回。
- 错误 `UPLOAD_PURPOSE_INVALID`、`FILE_NOT_READY`、`CONFLICT_REVISION`。后续 `image_gate` 拦截通过 §4.1 返回。
- 重输密码 否 · 审计 否（外发尝试按 docs/07 §5.8 持久化） · 作业 是（`recognition`） · 幂等 `Idempotency-Key` 与 `(student_id, upload_image_id)` 双重防重。

#### 6.3.4 `POST /students/{student_id}/recognition-tasks/{task_id}/retries`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S01`、`P-S04`、`P-P03`
- 请求 `{revision: int, upload_revision: int}`。失败可重试。隐私拦截先重新涂黑并提交新上传修订。待授权由家长完成授权或厂商恢复可用后重新触发。已撤回的作业保持作废，重新发起需新提交一份图片。
- 响应 `202 {job: JobRef, task: RecognitionJobView}`。可重试作业复用任务 ID，本次重入队重建授权快照，领取后增加尝试号。
- 错误 `IMAGE_GATE_AWAITING_AUTH`、`IMAGE_GATE_REVOKED`、`STATE_CONFLICT`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 否（同 §6.3.3） · 作业 是（`recognition`） · 幂等 `Idempotency-Key` 与可重试状态。

**轮询状态。** `blocked_pii` 对应 `IMAGE_GATE_BLOCKED_PII`，`awaiting_auth` 对应 `IMAGE_GATE_AWAITING_AUTH`，`revoked` 对应 `IMAGE_GATE_REVOKED`。入队成功后通过 `GET /jobs/{id}` 的 `error_code` 返回这些结果。预检拦截的尝试写出零请求数据。主模型切换、重试和视觉复核均按目标厂商重新过门槛。仅第二视觉复核受限且已有本地主结果时，留候选给待确认。无图片模型时走 `local_only`，生成待人工补充的 OCR 草稿。任务到 `done` 且图件发布就绪后开放候选和配图。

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

确认时重读状态、关键字段、当前开关和来源。家长可确认已完整核对的 `ready_to_confirm` 与 `pending_review`。学生分支要求 `is_student_confirm_allowed=true`、本账号上传且处于 `ready_to_confirm`，字段达标、无红笔冲突、无待补配图。自动入库也只处理达标题。学生确认和自动入库均以 `is_parent_confirmed=false` 入库，打印前由家长补确认。人工认可和修改记入来源与审计，保留 AI 初值。写错题、错误事件、历史归属和候选确认指针后才生成下一题入口。重复题复用有效卡片并追加本次 `occurrence_no`，每个错误小问一行。证据只走 `MistakeConfirmed`、`MistakeCorrected`、`MistakeEvidenceWithdrawn`，卡片通知按 docs/07 §10.15 另行投递。

#### 6.4.4 `POST /students/{student_id}/recognition-items/{item_id}/discard`

- 权限 `guardian_of_student` · 页面 `P-P04`
- 请求 `{revision: int, discard_reason: Literal["not_a_mistake", "duplicate_upload", "user_discarded"]}`。可丢弃未确认候选。
- 响应 `200 {id: UUID, review_state: Literal["discarded"], revision: int, next_item_id: UUID | None}`。客户端可在实际提交前撤回操作。已确认的题从错题详情更正。
- 错误 `STATE_CONFLICT`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 是 · 作业 否 · 幂等 相同原因的已丢弃记录返回原结果。

#### 6.4.5 `POST /students/{student_id}/recognition-merges`

- 权限 `guardian_of_student` · 页面 `P-P04`
- 请求 `{item_refs: list[{id: UUID, revision: int}], anchor_item_id: UUID, fields: list[FieldEdit], parts: list[{upload_image_id: UUID, bbox_norm: Box}]}`，至少两条未确认候选。跨页合并仅限同一来源试卷，主条目及各页区域都要核验。
- 响应 `201 RecognitionItemDetail`，合并结果回到人工核对状态。原候选同事务标记 `discarded` 并通过 `merged_from_item_ids` 留痕。裁剪图可用后才交付。
- 错误 `RECOGNITION_STRUCTURE_INVALID`、`STATE_CONFLICT`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 是 · 作业 否（本地裁图） · 幂等 `Idempotency-Key`，一次按稳定顺序锁定并比对全部原候选修订。

#### 6.4.6 `POST /students/{student_id}/recognition-items/{item_id}/splits`

- 权限 `guardian_of_student` · 页面 `P-P04`
- 请求 `{revision: int, parts: list[{bbox_norm: Box, fields: list[FieldEdit]}]}`，至少两条，均在源图和原题区域内。
- 响应 `201 {items: list[RecognitionItemDetail], discarded_item_id: UUID}`。新候选沿用试卷关联，以 `split_from_item_id` 保留来源。服务端按新区块保留或重新分配配图并进入人工核对。
- 错误 `RECOGNITION_STRUCTURE_INVALID`、`STATE_CONFLICT`、`CONFLICT_REVISION`。
- 重输密码 否 · 审计 是 · 作业 否（本地裁图） · 幂等 `Idempotency-Key`，原题修订与丢弃状态约束并发拆分。

`unrecognizable` 允许按原因重拍、改手工录入或丢弃。一次确认以前可撤回提交动作。入库后保留错误事件与确认审计，修订题面和错因使用下节接口。已入库后对拍照确认执行撤销的状态迁移交由合并者统一 docs/05、07、13 后定义。

### 6.5 错题本

- `MistakeStatus = Literal["active", "mastered", "revoked"]`。`QuestionType = Literal["single_choice", "multiple_choice", "true_false", "fill_blank", "calculation", "word_problem", "short_answer", "reading_comp", "composite"]`。A 阶段使用数学六种小问题型和整题 `composite`。`Option = {id: str, text: str}`。`CauseCode` 采用 docs/07 §6.12 的 16 项枚举。`CauseInput = {cause_code: CauseCode, explanation: str | None, is_primary: bool}`。`CauseView` 再含 `{is_effective: bool, is_human_confirmed: bool, source: Source, confidence: float | None}`。
- `KpLinkInput = {kp_code: str, kp_role: Literal["primary", "secondary"]}`。`KpLinkView` 再含 `{knowledge_point_version_id: UUID, source: Source, confidence: float | None}`。主/次关联以小问为单位，发布版本由服务端核验并写入。
- `MistakeSummary = {id: UUID, status: MistakeStatus, source_type: Literal["recognition", "manual", "practice"], entry_mode: str, stem: str, question_type: QuestionType, difficulty: int, difficulty_source: Source, difficulty_confidence: float | None, exam_batch_id: UUID | None, exam_title_snapshot: str | None, mistake_group_id: UUID | None, occurrence_count: int, first_error_at: datetime, last_error_at: datetime, last_practiced_at: datetime | None, due_at: datetime | None, due_date: date | None, is_parent_confirmed: bool, revision: int, content_revision: int, history: MistakeHistory, source: Source, confidence: float | None}`。`MistakeHistory` 含 `hist_subject`、`hist_grade`、`hist_term_half`、`hist_textbook_edition_id`、`hist_textbook_edition_code`、`hist_term_id`、`hist_term_code`、`hist_unit_id`、`hist_unit_code` 各原列。学科、年级、学期和教材册次为已存快照，单元可空。
- `MistakeSubItem = {id: UUID, sub_index: int, stem: str | None, question_type: QuestionType, question_type_source: Source, question_type_confidence: float | None, options: list[Option], latest_student_answer: str | None, is_wrong_sub_item: bool, kp_links: list[KpLinkView], causes: list[CauseView], source: Source, confidence: float | None, revision: int}`。`MistakeDetail` 在 `MistakeSummary` 上增加 `{sub_items: list[MistakeSubItem], files: list[FileRef], figure_crops: list[FigureView], practice_count: int, correct_count: int, streak: int, answer_view_count: int, confirmed_content_revision: int | None, source_answer_record_id: UUID | None, source_practice_task_id: UUID | None, origin_mistake_id: UUID | None, has_ai_trace: bool}`。
- `MistakeAnswers = {solution_note: str | None, sub_items: list[{id: UUID, sub_index: int, correct_answer: str | None, solution: str | None, source: Source, confidence: float | None}], files: list[FileRef]}`。仅家长详情附 `answers: MistakeAnswers`，学生通过 §6.5.7 主动展开。答案结构化契约用于服务端判分。
- `MistakeContentInput = {stem: str, question_type: QuestionType, difficulty: int, solution_note: str | None, primary_upload_image_id: UUID | None, figure_upload_image_ids: list[UUID], sub_items: list[{sub_index: int, stem: str | None, question_type: QuestionType, options: list[Option], latest_student_answer: str | None, correct_answer: str | None, answer_spec: AnswerSpec | None, solution: str | None, is_wrong_sub_item: bool, kp_links: list[KpLinkInput], causes: list[CauseInput]}]}`。`AnswerSpec` 使用 docs/12 §2.1 的精确答案类型。服务端核验选择项编号、来源和必要条件，裁剪及配图使用同生的允许图件。对练习回流题可修订其知识点或错因，对关联原题的题面问题进入对应题目处理流程。

#### 6.5.1 `GET /students/{student_id}/mistakes`

- 权限 `student_self`、`guardian_of_student` · 页面 `P-S02`、`P-S07`、`P-P07`
- 请求 分页和可选筛选 `{hist_subject: Subject, hist_grade: int, hist_term_half: TermHalf, hist_textbook_edition_id: UUID, hist_term_id: UUID, hist_unit_id: UUID, lesson_id: UUID, kp_code: str, question_type: QuestionType, difficulty: int, cause_code: CauseCode, source_type: str, exam_batch_id: UUID, first_error_from: datetime, first_error_to: datetime, last_error_from: datetime, last_error_to: datetime, last_practiced_from: datetime, last_practiced_to: datetime, occurrence_count_min: int, occurrence_count_max: int, status: MistakeStatus, is_repeated: bool, is_due: bool, sort: Literal["last_error_at", "last_practiced_at", "due_at"]}`。课时由绑定的知识点版本关联派生。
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
- 请求 `{client_event_id: UUID, content_revision: int, sub_index: int | None}`。核对当前答案版本，空小问编号表示展开整题。
- 响应 `200 {answers: MistakeAnswers, answer_view_count: int}`。成功记录后才释放对应范围内的答案和含答案的图件。若本人正在重做同一确认版原错题，相关活动题位的小问须已有经二次确认的第 3 级提示，否则返回相应小问入口。读取和文件入口均核验当前内容修订与提示条件。错题查看本身按 docs/07 §6.6 更新查看计数。
- 错误 `CONFLICT_REVISION`、`ANSWER_VIEW_CONFIRMATION_REQUIRED`（正在作答时应从对应小问显式确认）、`STATE_CONFLICT`。
- 重输密码 否 · 审计 否（记录查看事件） · 作业 否 · 幂等 同一 `client_event_id` 与版本只计一次，记录和发放同时完成。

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
- `PracticeSlot = {id: UUID, slot_no: int, state: Literal["filling", "filled", "dropped"], question_version_id: UUID | None, source_mistake_id: UUID | None, source_mistake_revision: int | None, target_mistake_id: UUID | None, target_kp_code: str | None, question_invalidated_at: datetime | None, selection_basis: SelectionBasis, stem: str | None, question_type: QuestionType | None, figures: list[FileRef], subquestions: list[PracticeSubQuestion], source: Source | None, confidence: float | None}`。`PracticeSubQuestion = {sub_index: int, stem: str | None, question_type: QuestionType, options: list[Option], hints_available: list[int], answer: AnswerDraftView | None}`。题位 ID 即算法的 `attempt_id`。题面持有固定版本引用，AI 派生内容按 §3.2 带来源与置信度，答题投影的字段白名单仅包括题面所需内容。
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
- 请求 查询 `answer_record_id: UUID | None`，可定位同任务小问。响应 `200 {practice: PracticeSummary, correct_count: int, graded_count: int, accuracy: float | None, slots: list[{id: UUID, slot_no: int, question_invalidated_at: datetime | None, answers: list[AnswerResultView], photos: list[AnswerPhoto]}]}`。适用流程状态为 `grading`、`awaiting_manual`、`graded`、`abandoned`。正确率依据有效已判小问，零分母时为空。用时使用 `practice.duration_sec`，统计学习时间用小问用时。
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

`QuestionState = Literal["generating", "validating", "gen_failed", "needs_review", "verified", "rejected", "retired"]`。`QuestionReviewItem = {id: UUID, subject: Subject, state: QuestionState, current_version_id: UUID, verified_version_id: UUID | None, generation_prompt_version_id: UUID | None, review_reason: str | None, revision: int, sampling_audit_id: UUID | None, sampling_state: str | None}`。`ValidationCheck = {run_no: int, check_code: str, result: str, reason_code: str | None, confidence: float | None, source: Source}` 使用 docs/07 §12.8 七项枚举。待审核原因包含 `prompt_paused`，抽检按指定已发布版本。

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
- `Completion = {completed_count: int, due_count: int, invalidated_count: int, completion_rate: float | None}`。分母为清单总项数扣除失效项。零分母时比率为空。A 阶段每日巩固练习另按 `practice_tasks.source="daily_consolidation"` 领取，两个模块分别完成。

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
- 请求 路径参数。响应 `200 {recognition_items: int, awaiting_auth_tasks: int, blocked_pii_tasks: int, failed_tasks: int, question_reviews: int, sampling_audits: int, knowledge_point_reviews: int, cancelled_practice_tasks: int, as_of: datetime}`。按当前作用域临时聚合，任务类计数和候选题数分别展示，避免按同一作业与其子题重复计数。教材快审范围与 §8.3.1 一致。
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
- 响应 `200 ImageConsentView`。先校验密码，再按同生厂商授权行加锁、推进 `version`、写历史和审计。撤回事务追加 `profile.ImageConsentRevoked`，在提交时即生效。已整笔交接的尝试仍有追溯记录，待交接和新重试按当前授权重新核验。授权后的重试须走 §6.3.4。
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

（待编写）

## 14. 管理端：教材与知识点（导入、AI 草拟审核）— T014

（待编写）

## 15. 管理端：题库、出题校验、抽检与 Prompt 暂停 — T014

（待编写）

## 16. 管理端：AI 厂商、模型、场景、Prompt 版本、调用日志与计量 — T014

（待编写）

## 17. 管理端：运维（备份、还原请求、整档导出与删除、维护状态）— T014

（待编写。整档导出、整档删除、还原须带 `current_password`）

## 18. 管理端：审计日志与系统概览 — T014

（待编写）

## 19. 错误码总表 — 合并者

（合并时汇总 T013、T014 新增的错误码）

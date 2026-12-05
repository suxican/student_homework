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

（待编写。对应 P-C01、P-C02）

## 4. 作业与文件（`jobs`、`files`）— T013

（待编写）

## 5. 学生档案与学期（`students`）— T013

（待编写）

## 6. 拍照识别与错题（`recognition`、`mistakes`）— T013

（待编写）

## 7. 练习与作答（`practice`）— T013

（待编写）

## 8. 掌握度与知识点浏览（`mastery`、只读 `curriculum`）— T013

（待编写）

## 9. 复习（`review`）— T013

（待编写）

## 10. 报告（`reports`）— T013

（待编写）

## 11. 打印（`printing`）— T013

（待编写）

## 12. 家长设置、图片授权与单记录 AI 追溯 — T013

（待编写。图片授权与厂商清单的修改须带 `current_password`）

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

**重输密码协议**（五类操作中管理端承担四类：整档导出、整档删除、还原备份、修改第三方图片厂商清单；修改第三方图片授权在家长端，归 T013）

1. 请求体含 `current_password: str`，校验对象是**当前会话账号**自己的密码（Argon2id），不接受别人的密码，也不返回任何密码相关字段。
2. 校验顺序固定：权限（`admin`）→ **重输密码** → 请求体其余字段校验（422）→ 业务前置条件 → 副作用。这样密码缺失或错误时不泄露业务状态，也保证无副作用。
3. `current_password` 缺失、为空或错误，一律 `403 REAUTH_REQUIRED`（不返回 422）。业务数据不变，只写审计 `action_code=reauth_failed`、`result_code=reauth_failed`，`object_kind` 取该操作的对象类型；同时在 `login_attempts(purpose='reauth')` 计数。连续失败达 `LOGIN_FAIL_LIMIT` 后按 `LOGIN_LOCK_STEPS` 返回 `429 REAUTH_RATE_LIMITED`（`detail.retry_after_seconds`），锁定期内连正确密码也拒绝，且不写 `reauth_failed`（已有限速审计）。
4. 一次校验只对本次请求有效，不设免密窗口；同一会话连续两次敏感操作，第二次不带密码即被拒。校验通过后的成功操作，审计事件与业务写入同事务。
5. 日志与审计不记录密码；请求体日志脱敏器按 `password`、`current_password`、`api_key`、`token` 过滤（docs/06 §3.7）。

**幂等、并发、分页**

- 会产生作业或外发的 `POST` 的幂等方式写在各端点行的“幂等/并发”列：整档导出必带 `Idempotency-Key`（`export_requests` 有该列，docs/07 §15.4）；整档删除、备份、还原请求靠“同一目标/同类只能有一个进行中请求”自然幂等，重复提交返回已有记录（`reused: true`），不新建。
- 带 `revision` 的资源（`users`、`students`、`knowledge_points`、`kp_drafts`、`public_questions`、`ai_providers`、`ai_models`、`ai_scene_configs`、`prompt_pauses`）更新必带 `revision`，不一致 `409 CONFLICT_REVISION`。图片厂商清单行用 `list_version` 作并发令牌。教材目录四张表（`textbook_editions`、`terms`、`units`、`lessons`）没有 `revision`，按“后写覆盖 + 审计”处理（见跨任务事项）。
- 分页统一 `?cursor=&limit=`（§1.2）。**返回 `total` 的列表**在各节端点表里逐个标注；未标注的不返回 `total`。
- 时间 ISO 8601 带时区；“日”类参数按 Asia/Shanghai（§1.2）。

**响应脱敏通则**（验收：逐个检查响应模型；各节末尾有逐模型检查表）

- 任何响应都不含：API Key 明文或密文、`password_hash`、`login_code_hash`、任何令牌或其哈希、会话标识、`api_key_ciphertext`、原始输出**密文**、`storage_key`/`temp_key`（不暴露存储路径）、`student_uuid`（删除控制的临时字段，终态前也不返回，只返回 `student_id`）。
- 学生相关信息只以 `student_id`（UUID）出现；昵称仅出现在 §13.4 的学生目录与 §17.5 的删除确认里，不出现在审计、AI 日志、作业与队列响应中。
- **三处受控例外**，在各自端点写明、写审计、响应带 `Cache-Control: no-store`：①一次性登录码明文（§13.3，生成时展示一次）；②AI 原始输出明文（§16.7，管理员查看单条调用的响应原文，docs/09 §7、F-AIC-07）；③导出包下载链接中的一次性令牌（§17.4，仅签发时出现一次）。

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
| P-A07 | 题目列表 | AQ-01、AQ-02、AQ-04（§15.2、§15.3）。AI 来源的学生题目不在管理端逐条列出，见下注 |
| P-A08 | 题目编辑与导入 | AQ-03～AQ-09（§15.3～§15.5） |
| 同 P-P05 | `/admin/questions/review` 页面 | **纯前端复用**家长端 P-P05 的 `guardian_of_student` 端点（T013 负责，端点所在章节以合并后的 §2 为准），管理端无独立端点；仅限同时是该生监护人的管理员，见下注 |
| P-A09 | 厂商、模型与图片厂商清单 | AI-01～AI-16（§16.2～§16.4） |
| P-A10 | 场景路由与阈值 | AI-17～AI-21（§16.5） |
| P-A11 | Prompt 版本管理 | AI-22～AI-24（§16.5）、AQ-10～AQ-13（§15.6、§15.7） |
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
| AU-04 | `PATCH /api/v1/admin/users/{user_id}` | P-A13 | `AdminUserPatch` → `AdminUserItem` | `LAST_ADMIN_PROTECTED` `ROLE_COMBINATION_INVALID` `CONFLICT_REVISION` | 否 | `user_update`（含被拒） | 否 | `revision` |
| AU-05 | `POST /api/v1/admin/users/{user_id}/password-reset` | P-A13 | `{new_password}` → 204 | `SELF_PASSWORD_RESET_FORBIDDEN` `VALIDATION_FAILED` | 否 | `user_password_reset` | 否 | 重复提交等价（覆盖同值） |
| AU-06 | `POST /api/v1/admin/users/{user_id}/login-code` | P-A13 | `{expires_in_hours?}` → 201 `LoginCodeIssued` | `ROLE_COMBINATION_INVALID`（非学生账号）`NOT_FOUND` | 否 | `login_code_issue` | 否 | 每次调用换新码，旧码立即失效 |
| AU-07 | `DELETE /api/v1/admin/users/{user_id}/login-code` | P-A13 | → 204 | `CREDENTIAL_REQUIRED` | 否 | `login_code_revoke` | 否 | 幂等 |
| AU-08 | `POST /api/v1/admin/students/{student_id}/login-account` | P-A13 | `StudentAccountCreate` → 201 `StudentAccountCreated` | `STUDENT_ACCOUNT_EXISTS` `USERNAME_TAKEN` `CREDENTIAL_REQUIRED` `STUDENT_PURGING` | 否 | `student_account_create` | 否 | 学生 `user_id` 唯一键防重 |

规则：

- **新增家长/管理员账号（AU-03）**：`roles` 取 `parent`、`admin` 的非空子集；学生账号不能走这个端点。`guardian_student_ids` 只对含 `parent` 的账号有效，同事务写 `student_guardians`（`is_primary=false`）。创建者写 `created_by`。成功响应不回显任何凭据。
- **停用/改角色（AU-04）**：`is_active=false` 或去掉 `admin` 角色时，服务层在事务内锁定全部启用的管理员并计数，剩余少于 1 个即 `409 LAST_ADMIN_PROTECTED` 并写审计 `result_code=rejected`（docs/07 §3.3、F-PRO-07）；停用同事务删除该账号在 `sessions` 与 `student_sessions` 的全部会话（下一次请求即 401）。账号类型与角色必须符合 `user_roles` 的 CHECK（学生账号只能是 `student`），否则 `ROLE_COMBINATION_INVALID`。去掉 `parent` 角色而该账号仍是某生监护人时，同事务解除其监护绑定；若这使该生没有监护人，则拒绝 `GUARDIAN_SET_INVALID`（`detail.reason=last_guardian`）。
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
- **监护绑定（AU-13）**：`guardians` 整体替换，须满足：至少 1 人；恰好 1 个 `is_primary=true`；每个 `user_id` 为启用的成人账号且具备 `parent` 角色；无重复。违反即 `422 GUARDIAN_SET_INVALID`，`detail.reason ∈ {empty, no_primary, multiple_primary, not_parent, inactive, duplicate}`。被移出的家长，其会话中的学生作用域在下一次请求按新绑定重新构造（docs/07 §10.2），无需注销会话。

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
| `REAUTH_RATE_LIMITED` | 429 | 重输密码失败过多被限速，`retry_after_seconds`（§13.1，§17、§16 同用） |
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
- 知识点前置/关联关系随版本提交（`relations` 字段，对应 `relations_snapshot`），**在该版本被发布的同一事务里**整体替换 `knowledge_point_relations` 中该知识点的出边；提交与发布时都做无环校验（拓扑排序）。该替换时机 docs/07 §4.11 未写明，见跨任务事项。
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
- **知识点行的落法**（docs/07 §4.3）：新编号 → 新建主表行与 `v1`，`origin_channel` 取文件 `source` 映射值（`ai_draft/manual/import`），统一追溯列 `source='human'`、`ai_call_id=NULL`，`review_status` 取文件值；已存在且规范内容摘要 `content_sha256` 未变 → `unchanged`，不生成新版本；摘要变化 → 新版本（旧版本已发布则新版为 `pending`，否则为文件指定的 `draft/pending`），旧发布版继续生效。
- 报告只列 `create/update/error` 行（上限 500 条，超出置 `truncated=true`，计数仍完整）；`unchanged` 只计数。

```python
class ImportRowIssue(BaseModel):
    field: str | None
    code: str                       # CODE_FORMAT / PARENT_MISSING / DUPLICATE_CODE / PREREQ_MISSING
                                    # / REQUIRED_EMPTY / IMPORT_STATUS_NOT_ALLOWED / RELATION_CYCLE / LESSON_UNIT_MISMATCH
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
- **docs/07 缺这张作业表**：§10.13 的作业表清单没有“教材草拟请求”，而 docs/06 §3.4 要求每个后台作业都有持久化作业记录，因此本接口假定存在系统作业表 `kp_draft_requests`（列：§10.13 共用列去掉 `student_id`、`unit_id`、`lesson_id`、`requested_count`、`ai_scene_config_id`、`prompt_version_id`、`idempotency_key`、`result_draft_ids`），已写进跨任务事项，**待合并者在 docs/07 补表**。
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

- `item_kind ∈ ai_draft / version`。`item_id` 在 `ai_draft` 时是 `kp_drafts.id`，在 `version` 时是 `knowledge_point_versions.id`。`revision` 在 `ai_draft` 时是 `kp_drafts.revision`，在 `version` 时是该知识点主表的 `revision`。
- **决定**：
  - `approve`：原样通过。`ai_draft` 在同事务内创建（或复用）主表行、写 `published` 版本（`source='ai'`，保留 `ai_call_id`、`confidence`，`origin_channel='ai_draft'`）并切换 `current_published_version_id`；`version` 直接把该版本置 `published` 并切换指针。同事务按版本替换关系出边（§14.1）。
  - `modify_approve`：必须给 `revised_content`（完整 `KnowledgePointContent`）。**不覆写**原草拟或原版本，新建 `based_on` 它的版本，`source='human'`、`published`；`kp_drafts.revised_payload` 保存修订内容、`draft_payload` 保持 AI 原值（docs/07 §4.2 第 4 条、§4.12）。
  - `reject`：`note` 必填；`ai_draft` 置 `rejected`，`version` 置该版本 `rejected`。已有已发布版本的知识点不受影响。
- 发布前再做一次 `KP_CONTENT_INCOMPLETE` 与 `KP_RELATION_INVALID` 校验（内容可能是导入的），失败不改状态。发布后异步发布事件（§14.1）；响应里 `events_scheduled=true` 只表示已写入 outbox。

```python
class KpReviewItem(BaseModel):
    item_kind: Literal["ai_draft", "version"]
    item_id: UUID
    kp_code: str                                  # draft 为 proposed_code
    name: str
    unit_code: str | None
    source: Literal["ai", "human"]
    origin_channel: Literal["ai_draft", "manual", "import"]
    confidence: float | None                      # 仅 ai_draft
    has_published_version: bool                   # 为 true 时是“已发布点的新版本”
    created_at: datetime
    revision: int

class KpReviewDetail(KpReviewItem):
    content: KnowledgePointContent                # ai_draft 取 draft_payload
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
| AQ-09 | `POST /api/v1/admin/public-questions/figures` | P-A08 | `multipart/form-data`：`file`（JPEG/PNG，≤ `UPLOAD_MAX_MB`）→ 201 `FigureRef` | `FIGURE_INVALID` | 否 | 同一文件摘要返回同一 `figure_id` |

- 导入的模式、整批阻断、摘要绑定与 §14.4 相同：任何一行有错整批不写入；成功提交的每道题落 `validating`、`origin=admin_import`，各自起第 1 轮校验。导入列与 `PublicQuestionContent` 一一对应，模板文件由第八阶段与 docs/10 §9 的模板放在同一目录。
- 配图只存**系统存储前缀 `system/`**，不含学生内容：服务端重新编码以剥离 EXIF，计算摘要，返回 `figure_id`；`figure_refs`（docs/07 §12.14）固化 `figure_id` 与摘要。docs/07 没有配图资产表，上传后一周内未被任何版本引用的孤立文件由每日清理回收（宽限期第八阶段定，见跨任务事项）。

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

- **暂停**：同一事务锁定该 Prompt 版本行与（若有）`prompt_pauses` 行，写 `is_paused=true`、`reason_code`、`paused_at` 与审计引用（docs/07 §12.9）。此后该版本新生成的题即使通过全部校验，发布写入时也转 `needs_review`（`review_reason=prompt_paused`），不可被练习、选题、打印读取；**已经 `verified` 的题不受影响**，它们只有经抽检/下架才变化。
- **恢复**：必须给 `review_note`（“审核原因”，docs/12 §7，写入审计之外的审核记录不单设列，随审计事件引用保存）并 `acknowledge=true`（“明确恢复”）。同事务置 `is_paused=false`、`resumed_at`。`requeue=true`（默认）时，对受影响学生各发一条重验事件，使其 `needs_review / prompt_paused` 的题回到 `validating` 重新跑全部校验（不直达 `verified`）；已 `retired` 的保持终态。响应里的 `requeue_student_count` 是计划重验的学生数，进度观察用 `held_question_count`（AQ-10 / AQ-13）下降。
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

class PromptPauseRequest(BaseModel):
    revision: int
    reason_code: Literal["admin_manual", "quality_incident"]
    review_note: str | None = None

class PromptResumeRequest(BaseModel):
    revision: int
    review_note: str                              # 1～500 字，必填
    acknowledge: Literal[True]                    # 明确恢复
    requeue: bool = True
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

导入类错误码 `IMPORT_FILE_INVALID`、`IMPORT_VALIDATION_FAILED`、`IMPORT_PREVIEW_MISMATCH` 与 §14.8 共用。

## 16. 管理端：AI 厂商、模型、场景、Prompt 版本、调用日志与计量 — T014

覆盖 P-A09～P-A12。依据 docs/09 §2～§7、docs/07 §3.10、§11。通用约定见 §13.1；编号 `AI-xx`。

### 16.1 规则

- **API Key 只写不读**：只有 AI-03（创建时可带）与 AI-05 能提交明文 Key；任何响应只返回 `has_api_key` 与 `api_key_last4`（授权接口临时解密后截取，docs/07 §11.1），既不返回密文、`api_key_key_ver`，也不返回完整 Key 或其哈希。请求体日志脱敏器过滤 `api_key`（§13.1）。
- **端点变更使旧测试失效**：`base_url` 变化时同事务 `endpoint_revision + 1`，并把厂商 `is_enabled` 置 `false`，旧探针结果不再被采信；重新启用须给 `confirm_endpoint_identity=true`（管理员已核实厂商身份、服务地域与能力，docs/09 §2）。
- **启用顺序**：厂商必须已配 Key 才能启用（`PROVIDER_KEY_MISSING`）；模型可在厂商启用前登记和测试；场景配置要求主/备模型与其厂商均已启用且探针通过（§16.5）。已被当前场景引用的厂商/模型可以停用，历史调用继续可查，被影响的场景变为“未就绪”，响应里的 `warnings` 列出（docs/07 §11.2）。
- **出站安全**：`base_url` 须 `https`，不得带用户信息、查询串、片段，主机名不得解析到内网/回环/链路本地地址（防 SSRF），每次实际调用前再校验一次；违反 `422 BASE_URL_INVALID`。
- **重输密码范围**：厂商、模型、场景、Prompt 切换、探针**不要求** `current_password`；第三方图片厂商清单的**每一个写操作**（新增、修改、启停、核实）都要求（§16.4，docs/07 §3.10）。
- **配置版本化**：场景路由、阈值或 Prompt 有变化时新增 `ai_scene_configs` 行，旧行只关闭 `is_current`；已入队的任务继续用入队时固定的版本（docs/07 §11.3），响应里不提供“修改既有配置行”的路径，**唯一能改既有行的是启用开关**（AI-21）。
- **没有 Prompt 内容的写入口**：A 阶段 Prompt 由代码导入、不可修改（docs/07 §11.5）；管理端只读查看与切换（AI-22～24），V1.1 开放编辑时新增端点。
- **调用日志的受限读取**：行级日志只经“元数据行视图”（§13.1）：不含 `parsed_result`、`validation_summary`、`request_options`、请求/图片摘要、`business_id`、重试链外的业务内容。原始输出明文只经 AI-28（受控例外 ②）。

### 16.2 厂商与 API Key（P-A09）

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 重输密码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- |
| AI-01 | `GET /api/v1/admin/ai/providers` | → `AiProviderList`（条数很少，不分页） | — | 否 | 否 | — |
| AI-02 | `GET /api/v1/admin/ai/providers/{provider_id}` | → `AiProviderItem` | `NOT_FOUND` | 否 | 否 | — |
| AI-03 | `POST /api/v1/admin/ai/providers` | `AiProviderCreate` → 201 `AiProviderItem`（`is_enabled=false`） | `PROVIDER_CODE_EXISTS` `BASE_URL_INVALID` `VALIDATION_FAILED` | 否 | `ai_provider_create` | `code` 唯一键防重 |
| AI-04 | `PATCH /api/v1/admin/ai/providers/{provider_id}` | `AiProviderPatch` → `AiProviderResult` | `BASE_URL_INVALID` `PROVIDER_KEY_MISSING` `ENDPOINT_NOT_CONFIRMED` `CONFLICT_REVISION` | 否 | `ai_provider_update` | `revision` |
| AI-05 | `PUT /api/v1/admin/ai/providers/{provider_id}/api-key` | `AiProviderKeySet` → `AiProviderResult` | `VALIDATION_FAILED` `CONFLICT_REVISION` | 否 | `ai_provider_key_set` | `revision`；覆盖式，重复提交同值等价 |
| AI-06 | `DELETE /api/v1/admin/ai/providers/{provider_id}/api-key?revision=` | → `AiProviderResult`（同事务 `is_enabled=false`） | `CONFLICT_REVISION` | 否 | `ai_provider_key_clear` | `revision`；无 Key 时幂等返回当前状态 |

- 厂商编码 `code` 创建后不可改（历史调用快照引用）；`adapter_kind` 创建后不可改，换协议须新建厂商。AI-04 可改 `display_name`、`base_url`、`max_concurrency`、`is_enabled`。
- **启用（`is_enabled: false → true`）前置**：已有 Key，且 `confirm_endpoint_identity=true`；否则分别返回 `409 PROVIDER_KEY_MISSING`、`422 ENDPOINT_NOT_CONFIRMED`。停用不需要确认。
- AI-05 的 Key 由服务端立即用当前 `k_secrets` 版本加密，响应只带末四位；Key 的字符集与长度只做通用校验（非空、≤ 512、无空白），其格式不由本接口判断，以探针结果为准。

```python
class AiProviderItem(BaseModel):
    id: UUID
    code: str
    display_name: str
    base_url: str
    adapter_kind: str                          # 已注册类型，A 阶段只有 "openai_compatible"
    endpoint_revision: int
    has_api_key: bool
    api_key_last4: str | None                  # 仅末四位；无 Key 为 null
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
| AI-11 | `POST /api/v1/admin/ai/models/{model_id}/probes` | `ProbeRequest` → 200 `ProbeResult`（**同步**，见下） | `PROVIDER_KEY_MISSING` `PROBE_KIND_UNSUPPORTED` `PROBE_IN_PROGRESS` `BASE_URL_INVALID` | 否 | `ai_probe_run` | 同一模型同一时刻只有一个探针在飞，其余 `PROBE_IN_PROGRESS` |
| AI-12 | `GET /api/v1/admin/ai/models/{model_id}/probes` | → `list[ProbeResult]`（当前端点版本下每种探针最近一次，另附上一版本的最近一次） | `NOT_FOUND` | 否 | 否 | — |

- `model_code`、`model_revision`、`ai_provider_id` 创建后不可改（调用快照引用）；要换修订就新建一行。AI-10 可改能力声明、`max_tokens`、`temperature`、超时、重试、价格与 `is_enabled`。价格内容（`price_schedule`）有变化时 `price_version` 必须同时变化，否则 `422 VALIDATION_FAILED`（`detail.errors[].code=price_version_unchanged`），以免历史费用快照与当前价格混淆。
- **探针为什么同步**：docs/07 没有“探针作业”表，探针结果就是 `ai_system_calls` 的一行（`probe_kind` 必填、场景三列为空，§11.9）。单次请求受 `default_timeout_ms`（≤ 60 s）约束，故这是**唯一一个在请求内等待外部 AI 响应的管理端点**：nginx 对该路径的读超时须 ≥ 75 s（部署项，列入跨任务事项）。连接断开后探针仍落库，结果可由 AI-12 取回。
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
| AI-15 | `PATCH /api/v1/admin/ai/image-vendors/{vendor_code}` | `ImageVendorPatch` → `ImageVendorItem` | `REAUTH_REQUIRED` `REAUTH_RATE_LIMITED` `IMAGE_VENDOR_PREFIX_INVALID` `IMAGE_VENDOR_NOT_READY` `CONFLICT_REVISION` | **是** | `image_vendor_update` | `list_version` |
| AI-16 | `POST /api/v1/admin/ai/image-vendors/{vendor_code}/verification` | `ImageVendorVerify` → `ImageVendorItem` | `REAUTH_REQUIRED` `REAUTH_RATE_LIMITED` `CONFLICT_REVISION` | **是** | `image_vendor_verify` | `list_version` |

- **并发令牌是 `list_version`**（不是 `revision`）：请求带当前 `list_version`，不一致返回 `409 CONFLICT_REVISION`，`detail.field="list_version"`。每次成功写入 `list_version + 1`，`image_gate` 在外发前据此复核（docs/07 §3.10、docs/09 §4 第 2 项）。重输密码失败**不**递增。
- **启用前置**（AI-15 `is_enabled: false → true`）：①已核实（`endpoint_verified_at` 非空且晚于最近一次 `allowed_endpoint_prefix` 变更）；②已关联 `ai_provider_id`，且该厂商已启用；③该厂商下至少一个图片能力模型的图片探针当前有效（§16.3）；④`allowed_endpoint_prefix` 是该厂商 `base_url` 的前缀。任一不满足 `409 IMAGE_VENDOR_NOT_READY`，`detail.missing ⊆ {verification, provider_link, provider_enabled, image_probe, prefix_mismatch}`。
- **改前缀即失去核实**：`allowed_endpoint_prefix` 变化时同事务清空 `endpoint_verified_at/by` 并置 `is_enabled=false`（docs/09 §2“端点变更须重新核实”）；之后只能经 AI-16 重新核实再启用。**停用立即生效**：此后指向该厂商的图片发送在 `image_gate` 第 2 项被拦为 `awaiting_auth`，排队任务不受额外通知，下次执行即被拦（docs/09 §4）。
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
| AI-26 | `GET /api/v1/admin/ai/calls` | 查询见下 → `Page[AiCallLogItem]`，**含 `total`** | `VALIDATION_FAILED` | 否 | 元数据行视图；`total` 与 AI-25 同过滤下的 `sent_count` 之和可对账 |
| AI-27 | `GET /api/v1/admin/ai/calls/{call_id}?source=student\|system` | → `AiCallDetail` | `NOT_FOUND` | 否 | `source` 必填，因两张调用表的主键各自独立 |

**AI-25 查询**：`from`、`to`（日期，含端点，按 Asia/Shanghai 的 `usage_day`）、`group_by`（可多选 `day`、`model`、`scene`、`provider`、`source`，缺省 `day,model,scene`）、`model_id`、`provider_id`、`scene_code`、`source`（`student`/`system`，缺省两者合并）、`include_reconciliation`（默认 `false`）。

**AI-26 查询**：`from`、`to`（按 `sent_at` 的 Asia/Shanghai 自然日）、`source`、`scene_code`、`model_id`、`provider_id`、`state`、`route_kind`、`error_code`、`handoff_state`、`student_id`、`invocation_id`、`cursor`、`limit`。排序固定为 `sent_at DESC, call_id DESC`，游标编码 `(sent_at, source, call_id)`。

- 统计口径照搬 docs/09 §7：**次数** = 已发出的尝试（`sent_count`）；**成功率** = `schema_pass_count ÷ ended_count`；**平均耗时** = `elapsed_ms_sum ÷ ended_count`；分母为 0 时为 `null`（显示“无数据”）；Token 分互斥计费档；费用 = 有价格覆盖的估算和，缺用量或缺价格**单列**（`unknown_usage_count`、`unknown_cost_count`），**不当作零成本**；重试与备用分别计。**不同币种分开汇总**，不折算。
- **对账**：`include_reconciliation=true` 时，另按调用表实时统计同过滤条件下的 `sent_count`、`ended_count` 与 Token 和，与每日聚合表对比，结果放入 `reconciliation`；`matched=false` 通常表示聚合表仍在刷新（见 `as_of`），不是错误。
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

class AiCallDetail(AiCallLogItem):
    provider_request_ref: str | None
    endpoint_revision: int
    price_version: str | None
    usage_snapshot: dict[str, Any] | None      # 归一化用量档，不含内容
    raw_expires_at: datetime | None
    previous_call_id: UUID | None
    attempts: list[AiCallLogItem]              # 同一 invocation_id 的全部尝试，按 attempt_no
```

`raw_status`：`available` = 有密文且未到期；`expired` = `raw_expires_at` 已过（密文已或将被清除，读取时立即按过期处理，docs/07 §11.7）；`none` = 无响应（超时、传输错误等）；`missing` = 应有而缺失，属异常，管理员界面标红。

### 16.7 AI 原始输出查看（P-A12，受控例外 ②）

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 重输密码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- | --- |
| AI-28 | `GET /api/v1/admin/ai/calls/{call_id}/raw-output?source=student\|system` | → `RawOutputView`；响应头 `Cache-Control: no-store` | `NOT_FOUND` | 否 | `ai_raw_output_view`（每次成功解密或判定过期都写） | — |

- **这是 §13.1 受控例外②**：管理员可查看单条调用的响应原文（F-AIC-07、docs/09 §7，“管理员跨记录检索经 P-A12；查看动作写审计”）。原文可能含 AI 对学生作业的识别文字，因此：仅一次解密一条、不批量、不导出；不缓存；不写入应用日志；审计事件只记 `object_kind=ai_call`，`system` 调用记 `object_id`，`student` 调用只记带用途标签的 HMAC（`object_hash` + `ref_key_ver`，docs/07 §10.6），不含学生 UUID。
- 到期不是错误：`raw_status=expired` 时返回 200，`content=null`，界面显示“原始输出已过期”（docs/07 §11.7，F-AIC-07）；仍写一条审计，`result_code=expired`。
- 密文只在服务内解密，响应里没有密文、`output_ciphertext`、`key_ver`。
- 速率：同一管理员每分钟最多 30 次，超出 `429 RATE_LIMITED`（通用码，§1 若未定义由 §19 汇总者定义）。该限制防止通过此端点批量拉取学生衍生文本。

```python
class RawOutputView(BaseModel):
    call_id: UUID
    source: Literal["student", "system"]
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
| `RawOutputView` | 解密后的响应原文 | 密文、密钥版本；仅 AI-28 一处返回原文，见受控例外② |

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
| `IMAGE_VENDOR_NOT_READY` | 409 | 启用图片厂商的前置不满足，`detail.missing[]` |
| `SCENE_CONFIG_INVALID` | 422 | 场景配置校验失败，`detail.errors[]` 见 §16.5 表 |
| `RATE_LIMITED` | 429 | 通用频率限制（AI-28）；`detail.retry_after_seconds` |

沿用的码：`AI_SCENE_NOT_READY`（§14.8）、`REAUTH_REQUIRED`、`REAUTH_RATE_LIMITED`（§13.6）、`CONFLICT_REVISION`、`NOT_FOUND`、`VALIDATION_FAILED`、`MAINTENANCE`。

## 17. 管理端：运维（备份、还原请求、整档导出与删除、维护状态）— T014

覆盖 P-A14、P-A17，并为 P-A01、P-C04 提供维护与告警数据。依据 docs/06 §3.2、§3.8、docs/07 §10.13、§15、docs/05 §2.9。通用约定见 §13.1；编号 `AO-xx`。

### 17.1 规则

- **三类重输密码操作在本节**：整档导出（AO-09）、整档删除（AO-15，及其续跑 AO-18）、还原备份（AO-05）。请求体带 `current_password`，顺序、失败行为、限速见 §13.1“重输密码协议”：**密码缺失或错误一律 `403 REAUTH_REQUIRED`，不创建作业、不签发 `admin_grants`、不改任何业务数据**，只写一条 `reauth_failed` 审计。（第四、五类“修改图片厂商清单”在 §16.4；“修改第三方图片授权”在家长端，归 T013。）
- **授权与作业同事务**：整档导出/删除在密码校验通过后，**同一事务**写 `admin_grants`（`action=export|purge`，`bound_job_id` = 新作业 ID，`expires_at = issued_at + GRANT_TTL`，初始 30 分钟）、作业行与审计。授权只绑定这一个作业、这一个学生、这一个操作（docs/06 §3.2）。作业 ID 即请求 ID（`export_requests.id`、`purge_requests.id`），查询与轮询用本节自己的 `GET`，**不走 T013 的 `/api/v1/jobs/{id}`**（系统控制作业，决策 0011）。
- **授权时限只约束“开始”**：worker 首次认领作业时校验并消费授权；`GRANT_TTL` 内未被认领，作业转 `failed`，`error_code=grant_expired`，需要重新发起（导出）或经 AO-18 重新授权（删除）。已开始的作业后续重试沿用原授权，不再受 `GRANT_TTL` 约束（docs/06 §3.8.2）。
- **管理员无学生内容读取权**：导出包由 worker 在 `AdminStudentScope` 下生成并存文件卷；管理端 API 只返回作业元数据与下载链接，不解包、不预览内容（§13.1）。
- **幂等**：`Idempotency-Key` 缺失返回 `400 IDEMPOTENCY_KEY_REQUIRED`（适用于 §14.6、§15.3、§17.2、§17.4 全部要求该头的端点）。备份、还原请求、删除请求靠“同类/同目标只有一个进行中请求”，重复提交返回已有记录并带 `reused=true`。
- **维护期不可用**：本节全部端点在维护期返回 `503 MAINTENANCE`（§13.1）；还原进度在维护期只能看 `GET /api/v1/ready`，解除维护后再看 AO-07 的最终结果。
- **`student_id` 的取值**：作业项的 `student_id` 是学生档案 UUID（§13.1）。整档删除 `done` 之后档案已不存在，该字段为 `null`；`student_uuid` 临时字段永不返回。
- 本节不返回昵称，**除** AO-14 删除预览（用于二次确认，F-OPS-02）。

### 17.2 备份（P-A14）

每日 03:00 自动备份（`scheduled`）、迁移前自动备份（`pre_migration`）与管理员手动备份（`manual`）都在 `backup_records`（docs/07 §15.5）。备份记录是系统级记录，不含学生数据，**不要求重输密码**。

| 编号 | 方法与路径 | 请求 → 响应 | 错误码 | 审计 | 幂等/并发 |
| --- | --- | --- | --- | --- | --- |
| AO-01 | `GET /api/v1/admin/ops/backups` | 查询 `state` `source_kind` `restorable`（bool）→ `Page[BackupItem]`（新的在前，**含 `total`**） | — | 否 | — |
| AO-02 | `GET /api/v1/admin/ops/backups/{backup_id}` | → `BackupItem` | `NOT_FOUND` | 否 | — |
| AO-03 | `POST /api/v1/admin/ops/backups` | 请求体 `{}` → 202 `BackupCreateResult` | `IDEMPOTENCY_KEY_REQUIRED` | `backup_start`（手动） | 请求头 `Idempotency-Key` 必填；已有 `queued/running` 的备份时返回它，`reused=true` |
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
- **取消（AO-08）**：只允许 `approved`（宿主机尚未开始）。取消用条件更新 `WHERE state='approved'` 完成；宿主机脚本开始时也须以同样的条件更新把 `approved` 抢占为 `running` 再写维护标记（跨任务事项，docs/06 §3.8.4 第 1 步需明确），两者互斥，输的一方得到 `409 RESTORE_NOT_CANCELLABLE`。docs/07 `restore_requests.state` 没有 `cancelled`，接口把“管理员取消”存为 `state=failed, error_code=cancelled_by_admin`，对外**派生**为 `state=cancelled`（跨任务事项：建议 docs/07 增加该状态）。已取消的请求不可复用，需重新发起并重输密码。
- **没有自动过期**：`approved` 的请求当前不设有效期（docs/07 未定义）；`RestoreRequestItem.approved_age_hours` 供界面提示“长期未执行”，同时进入 AO-19 告警。是否加有效期列入“待用户确认”。
- **还原之后**：业务库已被备份内容替换。当前请求的投影由宿主机的独立运行记录重建（docs/07 §15.3），所以 `done` 之后仍能查到本请求；备份点之后创建的其他还原请求、备份记录、导出请求等控制记录随业务库回到备份时刻（`backup_records` 可由备份卷重建，docs/07 §15.5）。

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
| AO-09 | `POST /api/v1/admin/students/{student_id}/exports` | `ExportCreate` → 202 `ExportCreateResult` | `REAUTH_REQUIRED` `REAUTH_RATE_LIMITED` `NOT_FOUND` `STUDENT_PURGING` `IDEMPOTENCY_KEY_REQUIRED` | **是** | `export_request_create` | **是**（`export_id`） | 请求头 `Idempotency-Key` 必填，同生同发起人同键返回首次请求；该生已有 `queued/running/publishing` 的导出时返回它，`reused=true` |
| AO-10 | `GET /api/v1/admin/ops/exports` | 查询 `student_id` `state` → `Page[ExportRequestItem]`（新的在前，**含 `total`**） | — | 否 | 否 | — | — |
| AO-11 | `GET /api/v1/admin/ops/exports/{export_id}` | → `ExportRequestItem` | `NOT_FOUND` | 否 | 否 | — | — |
| AO-12 | `POST /api/v1/admin/ops/exports/{export_id}/download-links` | 请求体 `{}` → 201 `ExportDownloadLink`（`Cache-Control: no-store`） | `EXPORT_NOT_READY` `EXPORT_EXPIRED` `EXPORT_OWNER_MISMATCH` `STUDENT_PURGING` `NOT_FOUND` | 否 | `export_link_issue` | — | 每次签发使该导出已有的有效链接全部作废（`revoked_at`） |
| AO-13 | `POST /api/v1/admin/ops/exports/{export_id}/cancellation` | 请求体 `{}` → `ExportRequestItem` | `EXPORT_NOT_CANCELLABLE` `NOT_FOUND` | 否 | `export_request_cancel` | — | 条件更新；重复取消返回当前状态 |

- **创建（AO-09）事务**：密码通过后，同一事务写 `admin_grants(action=export, student_id, subject_hash, bound_job_id)`、`export_requests(state=queued, admin_grant_id, idempotency_key)` 与审计；之后后台 worker 认领作业并消费授权（docs/07 §15.2、§15.4）。请求体不带任何导出范围选项——**总是整档**。
- **状态**：`queued / running / publishing / succeeded / failed / cancelled / expired`。导出工件就绪（`is_artifact_ready=true`）时 `state=succeeded`，就绪后 24 小时到期并清理（`expires_at`，F-OPS-01）。下载链接有效期取 `min(DOWNLOAD_TOKEN_TTL, expires_at - now)`，到期立即拒绝。
- **下载链接（AO-12）是受控例外 ③**：响应里的 `download_url` 含一次性随机令牌，**仅此一次出现**，库里只存 `token_sha256`（docs/07 §10.14）；响应 `no-store`，不写日志与审计载荷。该 URL 的路径形式属 T013 `/api/v1/files/*` 的文件下载约定（§1.2），本节只规定它由 `download_tokens` 登记且 `user_id` = 当前管理员；下载时仍验证会话、令牌、角色、学生非 `purging` 与工件仍可下载（docs/07 §10.14）。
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
    download_url: str                           # 含一次性令牌；仅此一次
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
- **续跑（AO-18）**：仅 `state=failed`。同样要重输密码（它是整档删除这一敏感操作的继续）。该请求的授权若**已被消费**，沿用原授权；若**从未被消费且已过期**（作业在授权时限内没有被认领），在同一事务以本次密码为依据**重签授权**，覆盖同一 `bound_job_id` 的授权行（docs/07 §15.2 的 UNIQUE `(action, bound_job_id)` 要求，需 docs/07 确认，列入跨任务事项）；然后把作业置为可认领并清空 `next_run_at`。`origin=registry` 的补删失败也走这里（`admin_id` 取本次发起人，`grant_id` 仍为空，作业只用登记作用域）。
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
    retryable: bool                             # state = failed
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
| 档案已删但 `files` 残留目录 | 不需要管理端操作（启动自检自动补删）；结果在告警里可见 | AO-19（`purge_failed` 与登记告警）、AO-16（`origin=registry`） |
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
        "backup_failed",             # 最近一次备份失败
        "backup_stale",              # 超过 36 小时没有成功备份
        "purge_failed",              # 有 failed 的删除请求
        "purge_stuck",               # 同一阶段停留超过 PURGE_DRAIN_TIMEOUT 的数倍
        "export_failed",
        "registry_degraded",         # 登记/镜像状态不是 ok
        "dead_events",               # 有死信事件
        "audit_chain_unverified",    # 审计链超过 7 天未做校验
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
| `IDEMPOTENCY_KEY_REQUIRED` | 400 | 缺少必填的 `Idempotency-Key` 请求头（§14、§15、§17 共用） |
| `BACKUP_NOT_RESTORABLE` | 409 | 所选备份不可还原，`detail.reason` 同 `not_restorable_reason` |
| `RESTORE_REQUEST_OPEN` | 409 | 已有指向其他备份的未结束还原请求，`detail.restore_id` |
| `RESTORE_NOT_CANCELLABLE` | 409 | 请求已不是 `approved`（宿主机已开始或已结束），`detail.state` |
| `EXPORT_NOT_READY` | 409 | 导出尚未就绪，`detail.state` |
| `EXPORT_EXPIRED` | 410 | 导出包已到期并清理，需重新发起 |
| `EXPORT_OWNER_MISMATCH` | 403 | 只有发起人能签发下载链接；写审计 `export_link_denied` |
| `EXPORT_NOT_CANCELLABLE` | 409 | 导出处于 `publishing` 或终态，`detail.state` |
| `PURGE_CONFIRMATION_MISMATCH` | 422 | 二次确认的昵称与档案不一致（不泄露正确昵称） |
| `PURGE_NOT_RETRYABLE` | 409 | 删除请求不是 `failed`，`detail.state` |

沿用的码：`REAUTH_REQUIRED`、`REAUTH_RATE_LIMITED`（§13.6）、`STUDENT_PURGING`、`MAINTENANCE`、`VALIDATION_FAILED`、`NOT_FOUND`。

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

- **AS-07 是同步、有界的**：`max_entries` ≤ 100 000（默认 20 000），从 `from_seq`（缺省为链末往前 `max_entries` 条）起逐条重算 `entry_hash` 并核对 `prev_hash`、序号连续、与外部锚点比对；全链校验是部署者的命令行运维动作（跨任务事项），不经 HTTP 长时间占用请求。docs/07 没有“校验作业”表，因此不做异步。
- **结果不另建表**：校验结果就是一条 `audit_chain_verify` 审计（`result_code=success|failed`），AS-06 的 `last_verification` 取最近一条该事件。
- `AuditChainVerification.result` 取 `ok / hash_mismatch / sequence_gap / anchor_mismatch / truncated / boundary_mismatch`；`first_bad_seq` 给出首个异常序号。校验失败**不修改任何数据**，只写审计并在 AO-19 的 `audit_chain_unverified` 之外另列 `critical` 告警（失败不是“未校验”）。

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
| question | `prompt_pause` / `prompt_resume` | `prompt_version` | id | AQ-11、AQ-12 |
| ai | `ai_provider_create` / `_update` / `_key_set` / `_key_clear` | `ai_provider` | id | AI-03～AI-06 |
| ai | `ai_model_create` / `_update` | `ai_model` | id | AI-09、AI-10 |
| ai | `ai_probe_run` | `ai_model` | id | AI-11 |
| ai | `image_vendor_create` / `_update` / `_verify` | `image_vendor` | id | AI-14～AI-16 |
| ai | `ai_scene_config_create` / `_activate` / `_enable` | `ai_scene_config` | id | AI-19～AI-21 |
| ai | `ai_prompt_switch` | `ai_scene_config` | id | AI-22 |
| ai | `ai_raw_output_view` | `ai_call` | system 调用写 id；学生调用写 hash | AI-28 |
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

## 19. 错误码总表 — 合并者

（合并时汇总 T013、T014 新增的错误码）

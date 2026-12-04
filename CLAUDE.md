@AGENTS.md

<!-- ai-kit:begin -->
## Claude 专属补充

> 本区块由 ai-dev-kit 管理，请勿手动修改。

- 共享规则全部在 AGENTS.md（上方已导入）。新的项目约定写进 AGENTS.md 或 `docs/ai/`，不要只写进本文件或 Claude 的记忆，否则其他工具看不到。
- 用 Plan Mode 规划完后，先把方案写进任务记录和 `docs/ai/`，再结束会话。
- 子代理（subagent）得出的结论，同样要落到仓库文件里。
<!-- ai-kit:end -->

# CLAUDE.md — Claude Code 项目规范

通用规范见 @AGENTS.md，本文件只补充 Claude Code 专用约定。

## 工作方式

- 先读 PROGRESS.md 确认当前阶段；当前阶段未通过验收时，只做该阶段的工作。
- 多步骤任务先用任务列表拆解；涉及数据结构、接口、算法的改动，先给出方案再动代码。
- 不确定的需求列为“假设 / 待确认”写入 PROGRESS.md，不自行拍板。
- 完成一个阶段或模块后：更新 PROGRESS.md、CHANGELOG.md，必要时更新 DECISIONS.md 和对应 docs/。

## 环境

- 开发机：Windows，本地目录 `D:\codespace\student_homework`，推荐 Docker Desktop（WSL2）运行依赖服务。
- 部署目标：中国大陆云服务器（无 GPU），Docker Compose。
- 不在仓库中写入任何真实学生信息、作业照片或密钥；本地测试样本放 `samples/`（已被 .gitignore 忽略）。

## 代码约定

- Python：ruff + mypy（strict），pytest；所有 AI 输出结构用 Pydantic 模型定义。
- TypeScript：ESLint + Prettier，`strict: true`；接口类型由后端 OpenAPI 生成。
- 数学相关的判分与校验必须有单元测试，覆盖分数、小数、单位换算与等价答案。
- 掌握度算法的任何改动必须附带回归测试，并给参数打版本号。

## 禁止事项

- 不引入 LiteLLM、GPL/AGPL 依赖、未锁版本的依赖。
- 不在业务代码中直接调用厂商 SDK，统一走 `ai` 模块。
- 不跳过置信度判断把 AI 结果直接写成事实。
- 未经用户确认，不执行破坏性 git 操作（强推、重写历史、删除分支）。

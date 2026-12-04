# 技术架构

> 架构变化时更新。具体决定的来龙去脉见根目录 DECISIONS.md（ADR-001～010）与 docs/06。

## 总体结构

模块化单体：Vue 3 前端（学生/家长 Vant 4，管理端 Element Plus，PWA）→ Nginx → FastAPI（12 个业务模块：档案、教材知识库、错题、识别、出题校验、练习判分、掌握度、复习、诊断报告、组卷打印、AI 接入、运维）→ worker（Procrastinate）→ PostgreSQL 16 + pgvector、本地文件（Storage 接口）。架构图见 docs/02“系统总体功能架构”。

## 数据模型

实体清单见 docs/07（第五阶段细化）。核心：学生 × 知识点掌握度；错题与作答为证据；所有 AI 记录保存模型、Prompt 版本、原始输出、置信度。

## 外部依赖与服务

DeepSeek（主模型，含图片输入）、通义千问视觉模型（识别复核）、PaddleOCR（CPU，本地）、SymPy、py-fsrs。服务器在中国大陆，境外模型默认不启用。不使用 LiteLLM。

## 关键流程

错题识别、举一反三与校验、练习—掌握度—复习闭环，流程图见 docs/02“核心业务流程”，第三阶段在 docs/05 细化。

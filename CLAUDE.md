# Agent 接手规则（兼容 Claude 文件名）

## 本轮计划与交接（2026-11-04）

T5/T6/T7 已随 0.8.0 完成提交、推送、Mooncakes、GitHub Release 和线上验收。发布源码为 `5ac466d1a9a95c83b8de55428e7011820b159d8f`，CI `41821337175` 的 Windows、Linux 和 Pages 全部成功。Windows 引擎 SHA256 为 `619affad…`；公网完整大库流程和实际下载包的 512 MiB stdio 全库验证均通过，原失败证据保留。

- 发布完成记录：`artifacts/publication-v08/publication.json` 与 README；开发记录：`artifacts/proof-diagnostics-large-library/20261104-t5-t7/HANDOFF.md`。实测与原始回退见 [性能记录](docs/PERFORMANCE.md)。[后续计划](docs/superpowers/plans/2026-11-04-post-v071-development.md)的 T5/T6/T7 已完成，不重新启动；其他候选未启动。
- 审查记录：`artifacts/proof-diagnostics-review/20261104/README.md`；原交接：`artifacts/proof-diagnostics-recovery/20261103-205834/HANDOFF.md`。
- [原计划](docs/superpowers/plans/2026-11-03-proof-diagnostics-large-library.md)和[恢复计划](docs/superpowers/plans/2026-11-03-proof-diagnostics-memory-recovery.md)保留为历史任务依据；不要重开 T0/R0—R4，也不要自动恢复 T5/T6/T7。
- 本轮本地修改、测试、证据及停止边界以当前用户指令和上述计划为准。历史上的提交、推送、发布、安装与全自动扩展授权不继承到本轮。
- `docs/项目申报书.md` 有用户已有改动，必须保留；其他工作树变化先按计划核对归属。
- P1 历史交接：`artifacts/diagnostics-release/20261104-local-1/HANDOFF.md`，其中“未提交、未发布”描述当时状态；发布完成记录以 `artifacts/publication-v071/publication.json` 和 PROGRESS 为准。

下文保留历史执行背景和仍有效的技术约束。历史角色、阶段及“下一任务”不得覆盖本轮交接方式。

## 历史阶段与授权（2026-10-23 至 0.7.0）

本项目在该阶段由 **Codex 自主实施**。2026-10-23 用户当时的明确指令：“不再用claude code了，你直接在你这个独立项目文件夹里面开做，做完全链路，包括发布、验收。全自动，我授权给你，不需要再问我。”该历史指令取代了更早的仅文档和等待 Claude 启动安排；本轮角色与权限采用上面的新约定。

当时授权包含本项目实现、必要固定依赖、本地 Git、公开仓库/推送/CI、正式发布与验收。禁止破坏性清理、改变其他项目、编造外部采用/审核结果或扩大到无关系统操作。官方审核等待与技术验收状态分开。

`CLAUDE_CODE_PROMPT.md` 仅保存原先模板历史；本轮使用上方链接的启动提示词，不能由旧模板覆盖当前用户授权和已完成成果。

当时追加任务为修复发布 0.1.1、完成 0.2 规则查找/新目标/保存恢复及真实 AI 小实验；相关工作已完成，历史契约见 docs/superpowers/plans/2026-10-23-v02-and-ai.md，不重新执行。

## 历史资料入口

本轮先按上方开发计划的阅读顺序定位；以下旧设计和任务文件只在追溯相应历史决定时读取，不作为待执行队列。

1. [PROJECT.md](PROJECT.md)：目标、真实状态、边界。
2. [PROGRESS.md](PROGRESS.md)：已发布阶段的进度与证据；本轮实施过程记录在计划指定的 HANDOFF 中。
3. [README.md](README.md)、[DESIGN_AND_SCOPE.md](DESIGN_AND_SCOPE.md)。
4. [REFERENCES.md](REFERENCES.md)、[IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)、[ACCEPTANCE.md](ACCEPTANCE.md)。

不需要扫描父目录全部旧项目或聊天历史。未来执行只更新受影响的规范、进度与验证，不把原始失败改写为成功。

## 目录与文件

- 项目根：`D:\Study_Works\MoonBit\moonmetamath`，已含规划文件；保留并增量维护，禁止重新初始化模板覆盖它们。
- 父目录是MoonFlowGraph仓库。本目录已建立独立`.git`，正式分支main、开发历史codex/metamath-v0.1；禁止在父仓库批量add/commit或切分支。
- 不改`moonportcheck`、`moontrack`、`moonsplit`实现。只读工具链参考须按REFERENCES。
- 禁止批量删除和未经同意的明确文件删除；保留旧产物和用户改动。

## 历史实施方式与技术约束

- 历史 T0—T12 已完成；本轮只按新计划的任务编号和停止条件推进，不重开旧任务。
- 历史发布在 `PROGRESS.md` 记录版本和证据；本轮由 DeepSeek 保留 HANDOFF，Codex 审查整合后再更新正式进度。
- 可并行不共享源码的子任务；同一核心文件/接口仅一写者。完成必须由主实现者检查实际产物。
- 不为惯例扩大测试或追加通用平台。可以延后AI/视觉/大库性能，不删掉语义检查来赶日期。
- 运行时由MoonBit完成数学检查；参考Python/C/Rust不能参与产品判定。

## 不可放宽的语义与证据

普通/压缩/交互共用核心；加载不等于验证；目标自身、未来定理和未验证$p不能作为前提；合法活动$f/$e与公理仍可用。正确处理顺序、作用域、空代换、类型码、`$d`、压缩保存和最终结论。

错误步骤保持原状态。未完成、超限、取消不标Valid。只有ApplyLabel构造的完成会话可作首版普通导出；不得在缺少provenance时展开压缩replay。

对照实际执行proof verification，不只读取文件或匹配一句verified。本地通过、远端CI、registry、报名、审核与奖励分开；没有真实试用不写已有用户，没有模型调用不写AI自主证明。

## 权限边界

本地Git/提交需要用户当前启动指令授予。创建远程仓库、push/PR/合并、Mooncakes发布、部署、报名、外发消息/邀请试用、改全局环境、后台调度均需要对应明确授权。先完成独立可做的本地工作，把外部操作准备成可审查结果，不反复询问已批准事项。

0.7.0 收尾时没有 Claude 生产会话、Goal 或后台任务；不能从计划文件推断新任务已经启动。不要改变用户模型 provider 或创建新会话来替代当前任务。

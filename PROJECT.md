# MoonMetamath 开发说明

MoonBit 原生 Metamath 验证与逐步证明执行库。JSON API 面向 agent 和程序，CLI 负责文件与批次操作，Web 工作台供查看、调试和手动操作。产品入口见 [README](README.md)，模块复用记录见 [notes/PROJECT_REUSE.md](notes/PROJECT_REUSE.md)。

## 代码与数据流

| 模块 | 职责 |
| --- | --- |
| src/core/lexer、parser、environment | 源集合、ASCII 输入、include、声明与作用域 |
| proof_step、substitution、compressed、verifier | 普通、压缩、交互共用的证明执行与检查 |
| session、rules、goal、goal_grammar、goal_match、goal_search、export | 会话、标签精确查询、可信目标、语法词项与模式合一、从当前栈规划子目标及导出 |
| repair、repair_wire、repair_search、repair_paired、repair_evidence | 有界修复会话、隔离候选试验、见证匹配与证据排序、跨轮路径、批前检查点和共享计数。 [成对搜索与验收](docs/REPAIR_SEARCH.md) |
| src/proof_budget | 代换准入和修复收费的可独立验证算术 |
| dispatch、dispatch_codec、根 api.mbt | schema 1 协议与编解码、独立 Engine 与公共入口 |
| bin | 文件读取、文件命令、JSONL stdio Worker、动作校验及失败上下文 |
| web | MoonBit 与 Metamath C WebAssembly 的独立 Worker、工作台视图、保存与恢复 |
| scripts | 工具链、构建、检查、独立对照及打包 |
| tests | 宿主和浏览器回归、固定外部样例 |
| artifacts | 忽略的运行记录与临时复现材料 |

本目录为独立 Git 仓库；父目录 MoonFlowGraph 及相邻项目各自维护。

## 核心约定

加载只解析声明；验证后才允许已验证定理成为依赖。目标自身、未来定理与非活动假设不可作为前提。普通、压缩和交互路径共用执行器，检查必要假设顺序、同时代换、类型码和不交变量约束。

失败步骤保持会话状态。预览复制会话与预算，完成要求最终栈恰有一项且逐 token 等于目标。保存文件包含源和动作，恢复时重新解析、验证、重放。构造和回放有独立展示状态。

schema 1 旧操作保持兼容；摘要查询不返回原证明。数据库与会话属于其 Engine，调用者负责关闭会话和卸载数据库。资源参数及错误约定集中在 [API](docs/API.md) 与 [兼容性](docs/COMPATIBILITY.md)。

证明修复通过 [schema 1 修复会话](docs/API.md#证明修复会话) 使用。模型或脚本提供规则标签及可选回退基线，MoonBit 负责确定性执行。文件 CLI 通过独立进程检查导出的自足证明。静态 Web 让本机文件和刚导出的证明共用同一个 C WebAssembly 检查流程，所有证明字节留在浏览器内。 [独立检查用法](docs/CLI.md#独立-c-检查) · [修复语料](examples/repair/README.md) · [程序验证](docs/PROGRAM_VERIFICATION.md)

搜索模式用同一预算试两条续证路径。文件 CLI 和浏览器工作台可通过 `goal_plan` 生成候选，复用 `repair_try` 执行并通过 `repair_export` 导出。Node 评测保存模型派发、回复与 C 裁决以便恢复。 [文件和 Web 用法](docs/CLI.md#按目标生成证明候选) · [候选修复与评测架构](docs/REPAIR_SEARCH.md)

`--solve` 接收输入理论与目标标签。`--goal-directed` 让 MoonBit 按可信规则结论构造子目标，显式模型模式还可请求精确标签。宿主在固定上下文中调用独立 C，并归档当前运行以供零模型重判。 [求证入口](docs/AI_EXPERIMENT.md#solve-an-arbitrary-goal-with-bounded-rule-retrieval)

`scripts/moon-verify.mjs` 可对 MoonBit 模块提取调用关系、提出规约、运行隔离探针并按变更选择复验。MoonTrack 与本项目使用同一个入口。 [通用 MoonBit 验证](docs/MOON_VERIFY.md)

## 开发环境

源码构建使用 Node.js 24、MoonBit 编译器 `v1.0.0-rc1+3c0520448` 和 `moon 0.1.20261126`。项目安装器按 `scripts/toolchain.lock.json` 校验归档，也可通过 `MOONMETAMATH_TOOLCHAIN_HOME` 指定同版本的隔离环境。

```sh
node scripts/toolchain.mjs install
node scripts/toolchain.mjs version
node scripts/fixtures.mjs fetch --profile october
node scripts/build.mjs
node scripts/check.mjs
node scripts/consumer.mjs
node scripts/agent-smoke.mjs
node examples/agent-client.mjs
npm ci
npx playwright install chromium
node scripts/browser-check.mjs
node scripts/package.mjs
```

外部样例准备需要网络。原生官方 C 检查器在 Windows 使用 MSVC x86、Linux 使用 gcc。静态 Web 检查器用 Emscripten 4.0.23 编译同一套 C 源码。Python 用于参考检查和制品脚本。 [WebAssembly 构建](docs/CLI.md#独立-c-检查)

run_check.sh/.ps1、run_foundation.sh/.ps1 沿用上述脚本。验收覆盖核心 JS 与 wasm-gc、宿主、固定外部样例和相关浏览器流程。发行包另检查实际解压后的 CLI 与本地文档链接。

## 历史与当前工作

基于 `d1dc345` 的本地求证改进按常量的括号层级过滤不可匹配的规则，并在实际受理的动作前缀一致时接续已经规划出的长证明。新增独立 NF 对照从 4/12 到 5/12。 [逐题归因与复现入口](notes/PROJECT_REUSE.md#2026-12-11-nf-求证归因与跨批续证)

2026-12-11 的本地内核增加语法切分验证、深度边界的有类型一跳证明和带类型的定义等式补全。三个旧 HOL 目标从空栈通过独立 C，原主面板保持 12/12。 [离线结果与模块位置](notes/PROJECT_REUSE.md#2026-12-11-hol-语法与类型义务)

基于 `20b7b05` 的本地原生规划改进已从空栈完成冻结 HOL／NF 面板 12/12。规则筛选、证明前提排序和边界控制见 [原生空栈求证](notes/PROJECT_REUSE.md#2026-12-10-原生空栈求证)。

2026-12-10 的本地候选以 `63a80382` 为基线，修复增量复验、独立 C 判定和文件 CLI 资源诊断，并支持继续已保存的双路径修复。实现定位与复验入口见 [判定修复与断点恢复](notes/PROJECT_REUSE.md#2026-12-10-判定修复与断点恢复)。

0.9.3 完成核心性能与 `$d` 校验顺序修复、`goal_search` 多类型语法／上下文绑定／有界前向消去与重复前提去重、`repair_paired` 多次使用义务归因修复、`--solve --rule-profile`（含 `multi-typed-recent-8`）及 Web 规划子目标精确检视与填入交互；核心双后端各 168 项、宿主 229 项、外部样例 79 项与 `set.mm` 512 MiB 全量 48,097 证明回归通过。性能记录见 [性能记录](docs/PERFORMANCE.md)，最近进展见 [PROGRESS](PROGRESS.md)。

0.8.0 已发布并完成线上验收，源码 `5ac466d`、CI `41821337175`。新增 interaction 测量、create_goal 可选真实报告和空查询定理索引；核心双后端各 151 项、宿主 117 项、外部样例 79 项通过，公网浏览器含完整 set.mm 的 24 项及实际大库导出官方 C 验证通过。注册表新接口和下载包的 512 MiB stdio 全库流程均已验证。三次样本中位数显示 set 新目标链由 19.30 秒降至 10.98 秒，T7 独立全页查询由 1.53 秒降至 0.187 秒；hol 查询无确定收益。512 MiB 对照总耗时增加 12.60%，低于既定判断线。完整取舍与数据见 [性能记录](docs/PERFORMANCE.md)，发布入口为 [PROGRESS](PROGRESS.md) 和源码工作区的 `artifacts/publication-v08/publication.json`。

证明诊断已采用错误时局部重扫。2026-11-04，Codex 审查接受 R0—R4 的核心实现与资源结果：在原 512 MiB old-space 配置下，新旧引擎均完成 48,097 条证明，候选未触及资源停止线。首轮常驻偏移数组造成的 OOM 及原始记录保留。

0.7.1 已发布并完成线上验收，发布源码为 `7ac4de0`，CI `41778108583`。当时核心双后端各 145 项、宿主 101 项、外部样例 79 项及公网浏览器 21 项通过；注册表消费者和实际下载包均已验证。审查与发布入口分别为源码工作区的 `artifacts/proof-diagnostics-review/20261104/README.md`、`artifacts/publication-v071/publication.json`。

版本发布与历史验收见 [PROGRESS](PROGRESS.md)、[CHANGELOG](CHANGELOG.md)。0.4 性能和 0.5 大库工作台记录分别在 [性能报告](docs/PERFORMANCE.md) 和 [大库记录](docs/LARGE_WORKBENCH.md)，保留当时条件及失败。

原设计、实施计划和启动提示词作为历史材料保留；当前开发以本说明、API 和实际代码为准。2026-10-29 重构范围来自用户对代码质量审查的批准，记录位于 artifacts/refactor-20261029。本地修改与正式发布分别记录。

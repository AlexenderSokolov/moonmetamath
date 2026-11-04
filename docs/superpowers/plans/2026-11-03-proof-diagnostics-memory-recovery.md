# 证明诊断资源回归：审查结论与恢复计划

> **2026-11-04 状态：R0—R4 已实施，Codex 已核对并接受核心实现与原预算资源结果，补齐验收覆盖缺口。** 原交接见 `artifacts/proof-diagnostics-recovery/20261103-205834/HANDOFF.md`，复核与补充结果见 `artifacts/proof-diagnostics-review/20261104/README.md`。
> 下文保留制定计划时的失败判断、范围与停止条件，不作为重新执行指令。下一步见[0.7.1 发布准备计划](2026-11-04-diagnostics-release-readiness.md)。T5/T6/T7 继续暂停。

**目标：** 保留已实现的精确诊断，以错误发生时的局部重扫替代全库常驻偏移数组，恢复原 512 MiB 资源门槛。

**依据：** [原计划](2026-11-03-proof-diagnostics-large-library.md)、当前实现 diff，以及 `artifacts/proof-diagnostics-large-library/20261103-145935/HANDOFF.md` 和原始日志。以下修正不覆盖原 HANDOFF，保留其历史表述和失败证据。

## 1. Codex 对当前完成情况的判断

| 项目 | 判断 |
| --- | --- |
| T0 基线、分支、制品身份 | 已核对；基线和候选摘要与实际文件一致，当前实现差异摘要也与候选 metadata 一致 |
| T1 普通证明定位 | 已有固定跨度断言和红绿日志，可保留 |
| T2 压缩证明定位 | 功能与绿灯有证据；HANDOFF 明示先实现后补测试，没有独立 T2 红灯记录，不能声称完整按测试先行执行 |
| T3 入口与兼容 | 真实入口及有限等价组合已检查；证明体内注释、重命名和换行的组合仍需为新重扫方案补例 |
| T4 小库/兼容 | 记录支持双后端各 121 项核心、98 项宿主、79 项外部样例通过，`.mbti` 无变化；这些检查不能替代大库资源门槛 |
| T4 资源 | 不通过，当前候选不得作为 A 阶段验收通过或 B 阶段 before |
| T5 及后续 | 未开始，暂停处理正确；当前不选择 T6/T7 |

普通与压缩执行仍共用原执行器，已读 diff 未显示数学判断、预扫描优先级或预算计数被改写。本次另以冻结基线和候选做了 8 个小输入对照，去掉允许变化的位置字段后响应一致。这支持已检查的行为，不等于证明所有输入均无回归。

### 1.1 已确认的资源事实

两侧使用同一输入、harness、工具链、环境和 `512 MiB / 100m operations / 300000 ms` 配置。

| 原始字段 | 原基线 | 失败候选 |
| --- | --- | --- |
| status | completed | oom |
| process exit code | 0 | 134 |
| verify | valid，48097/48097 | null；加载未完成，没有验证结果 |
| load | completed | interrupted，耗时未知 |
| process wall | 12437.2507 ms | 5295.4832 ms，进程提前失败 |
| peak RSS | 714612 KiB | null；最后观测下界为 206348 KiB |

不能把候选的 `verify:null` 填成实测“验证 0 条”，也不能把失败进程的较短 wall time 当作加速。OOM 发生在 load dispatcher 阶段；现有遥测不能精确定位到某一次数组分配。

### 1.2 必须修正的归因

1. 原统计脚本 `logs/count-proof-tokens.mjs` 在 `$p` 后立即计数，包含目标表达式和 `$=`；又将每个以 `(` 开头的 token 都计为压缩证明。该脚本不能为偏移数组规模作证。
2. 对锁定 set.mm 的一次流式词法计数得到：48,097 个证明，均为压缩证明；`$=` 后、`$.` 前有 **1,957,162 个 proof token**，最长证明 908 个 token。原 3,341,082 = 1,957,162 + 1,335,823 个目标表达式 token + 48,097 个 `$=`。文件大小与 SHA256 已核对。
3. 2048 MiB 单样本中，load 后 heapUsed 增量 33.445 MiB、进程峰值 RSS 增量 33.496 MiB 是实测差值；尚不能全部归为 proof_starts 的对象保留大小。数组容量、声明字段、空数组和 GC 状态均未单独测量。
4. 503.2 MiB 来自 `process.memoryUsage().heapUsed`，不是 old-space 已用量；不能据此算出“512−503.2=8.8 MiB 可用”。当前 CLI 与 stdio 确实配置了 512 MiB Worker old-generation heap，但它不等于整个进程或全部 V8 堆空间的上限。
5. 成功路径不调用定位 helper，不代表没有新增工作。普通循环的生成代码及压缩前缀位置标量维护都有变化。单样本 verify +23.3% 的原因仍未知，不能只归因于 GC，也不据此安排额外优化。

### 1.3 执行偏差怎样处理

- 512 MiB 失败后另跑 2048 MiB verify，没有见到追加授权，超出了原计划的 verify 预算与停止规则。它作为额外诊断记录保留，不改变 A 不通过；“未提高验收门槛”可以成立，“未提高任何运行预算”不成立。
- T2 没有独立的测试先行红灯，格式化没有命令日志。保留这些记录缺口，不补造历史。当前固定断言和构建记录仍有价值。
- 原计划由 Codex 指定每 token 的 `Array[Int]`。本次资源失败说明这个表示选择过早，需要由本恢复计划撤销，不能把这一选择归为实现者擅自扩大设计。

## 2. 本轮选择与明确不做的事

**选择：错误发生后按声明范围重扫 proof token。** 数据库已经保留原始源文本和声明跨度，定位只在错误返回处需要。有效证明的 load/verify/replay 不再为所有 token 建立位置数组。

不选择直接改成 `Array[UInt]`：固定工具链的通用 Array 在 JS 中仍使用普通 JSArray 和 push，改数字类型不能证明得到 Uint32Array。真正的紧凑后端表示需要另一套设计与双后端验收，本轮不做。

不提高 512 MiB 门槛，不改默认预算，不调整输入，不做 SymbolId、overlay、持久缓存或其他性能工作。保留当前普通/压缩错误调用点、跨 chunk 前缀位置标量和已有固定跨度断言。

本计划仅替代原计划的“常驻 proof_starts 表示”和相应结构测试，并明确增加 `lexer.mbt` 的最小私有游标支持。原位置锚点表、错误码/message/outcome、原生签名、schema 1 和停止要求继续有效。

## 3. 懒定位的行为与实现边界

### 3.1 定位过程

新增私有查询函数，示意签名固定为：

```moonbit
fn find_proof_token(session : MMSession, proof_index : Int) -> MMToken?
```

1. 按 `target.source` 取得数据库已加载的原文本；使用 `target.start/end/line/column`。
2. 在该声明范围内按现有 lexer 的空白与注释规则前进，找到注释之外真正的 `$=`。
3. 对 `$=` 后的非注释 token 按顺序计数，第 `proof_index` 项对应现有 `target.proof[proof_index]`。括号、标签表项、编码 chunk 和 `?` 都使用原 proof 数组的索引。
4. 命中后停止，检查文本与对应 proof token 相同，再返回跨度及行列。到 `$.` 或声明末尾仍没命中则返回 None。

不得用 `indexOf(label)`、第一次同名文本、从源文件开头找标签或正则猜 `$=`。注释中可以出现同名标签和 `$=`，必须跳过。

普通错误使用完整 token span；压缩字符错误使用 `token.start + character_index`、长度 1、`token.column + character_index`。token 内没有空白换行，ASCII 已在加载阶段检查。跨 chunk 未闭合前缀继续使用当前实现保存的 chunk/character 索引。

### 3.2 复用词法规则，不重复施加加载预算

允许给私有 MMScanner 增加 `end_offset : Int`：正常 scanner 初始化为 text.length，原 scan_next 的外层扫描和内层 token 扫描都改用该边界，保持原有输入处理行为。诊断 scanner 从目标声明起点开始，end_offset 为 target.end。

允许在 `lexer.mbt` 增加私有构造函数：

```moonbit
fn scanner_for_diagnostic(source : String, text : String,
  start : Int, end : Int, line : Int, column : Int) -> MMScanner?
```

它只供已加载、不可变源的声明定位使用：

- 校验范围与起始行列，复用原文本引用，不复制整份文本或声明子串；offset/line/column 采用传入值，comment=None、previous_cr=false。
- 不调用 new_scanner、prepare_scanner 或 scan_source，不重新预检整文件，不生成 token 数组。
- 不使用 session.limits 作为重新加载的限额。构造独立的 Limits 值，填齐现有字段并将 max_tokens 设为声明字节长度 `end-start`，token_count 初始化为 0；其余字段沿用 default_limits 的值，扫描过程不重新应用它们。这只是局部扫描终止保护，不修改执行会话预算、产品默认值或数据库信任状态。
- 正常 lexer 的 source/token 预算检查、错误优先级和外部签名保持原样。
- 扫描只保留当前游标/一个 token 及索引，除当前 token 外，不保留与 proof 长度成正比的中间对象。找到了就结束，不建立跨调用缓存。

load 的预算可以与后续 verify/replay 不同。已有数据库在 verify 的 max_file_bytes/max_total_bytes/max_tokens 为 0 时，仍须得到原本的证明错误及精确位置，不能被诊断重扫替换成词法资源错误。

### 3.3 回退边界

缺源、非法索引、声明跨度错误或 token 不一致等内部异常可继续返回原来的声明级错误，保留 code/message/outcome；不要引入新 wire 字段或错误分类。

但正常解析产生的状态必须找到精确位置，不能用回退让测试通过。白盒测试直接断言 find_proof_token 为 Some，并满足：

```text
target.start <= token.start < token.end <= target.end
source[token.start:token.end] == target.proof[proof_index]
```

另测内部异常返回 None/原错误，尤其不允许扫进下一条声明取得一个同名 token。finish 和交互 apply/preview 的位置继续保持原定义。

## 4. 修改白名单

| 用途 | 允许修改 |
| --- | --- |
| 去掉常驻偏移字段与传递 | `src/core/types.mbt`、`src/core/parser.mbt`、`src/core/environment.mbt` |
| 有界词法游标与懒定位 | `src/core/lexer.mbt`、`src/core/proof_location.mbt` |
| 新边界及既有行为回归 | `src/core/proof_diagnostics_wbtest.mbt`、`src/core/lexer_wbtest.mbt`、`tests/host/proof-diagnostics.test.mjs` |
| 精确描述位置语义 | `docs/API.md`、`docs/COMPATIBILITY.md`，仅改本轮相关说明 |
| 证据 | 新建 `artifacts/proof-diagnostics-recovery/<run-id>/` |

`verifier.mbt`、`compressed.mbt` 中本轮已经正确的错误包装和前缀标量保持；若必须改它们，先给出具体失败例和最小建议，交 Codex 判断。不要顺手优化它们的成功路径。

禁止改 harness、输入锁、版本、依赖、默认额度、公开 `.mbti`、发布配置或其他项目。不得用 git restore/reset/clean 撤销整个文件；只编辑本轮需要替换的表示，保留用户改动、已有测试及历史产物。

## 5. 执行步骤 R0—R4

### R0．接续失败现场，不重新做原 T0

- [ ] 核对当前分支 `codex/proof-diagnostics-large-library`、HEAD `a562fcb33533fd64a1745872e08dd0f85c6f721e` 及工作树。现有未提交诊断实现是本轮输入，不能重置或当作外部脏改动清理。
- [ ] 保存当前状态及本轮源码清单；申报书、计划、CLAUDE/PROJECT 入口均不纳入实现 diff。
- [ ] 核对原基线 SHA256 `a94f4e269fc012411a690dcba6d25c7197aad51ae6d75601037ae9155c8ee20d`；原失败候选 SHA256 `f77352f40e28ab06d487c12eb0ba1a86a26eb8c267bbd2b211b88dc9dda41a88`。原实现差异摘要为 `bb24034097969d9f261329cefbdab940acb752afe13dd5817bbb82d962063e0c`。
- [ ] 若未解释的实现漂移导致身份不同，先报告。不从当前失败工作树重新构建一个叫 baseline 的引擎。
- [ ] 创建新 run-id 与 HANDOFF。旧目录 `20261103-145935` 整体只读，不修改旧 HANDOFF、meta、计数脚本或日志。

### R1．替换表示并保留诊断功能

- [ ] 保留原普通/压缩错误调用点及锚点规则，阅读现有 44 个定位案例。
- [ ] 新增 R2 所列针对性行为测试。部分案例在旧候选已通过，应标为特征测试；已有 512 OOM 是资源失败证据，不伪造测试先行历史。
- [ ] 删除代码中的 proof_starts 字段、parser 追加、add_decl 参数/初始化，仅移除这些常驻数据；不删除任何文件或原始失败产物。
- [ ] 实现第 3 节的诊断游标和 find_proof_token，两个原定位 helper 改为从该函数取 token。避免定位后再从声明开头扫描第二遍行列。
- [ ] 原“stores aligned token starts”结构测试替换为按每个 proof 索引解析真实 token 的行为测试，保留其普通/非证明/include 断言意图；不能直接删掉测试以恢复编译。
- [ ] 逐项运行定位测试双后端。完整核心与宿主回归留给 R3 的一次整合检查；记录真实命令和数量，零匹配不算通过。

### R2．补懒定位特有边界

以下都用明确源文本与独立预期位置；不得让新 locator 计算 expected。

- [ ] 重复应用同一已知标签，第二次执行失败；注释中也出现该标签，不能误匹配到第一次或注释。
- [ ] 单独一例：目标表达式含一个数学符号，proof 使用与它同名的未知标签，错误须落在 proof。不要让真实标签同时充当数学符号，那会先触发命名空间错误，无法测试定位。
- [ ] 声明头和 proof 体注释含假 `$=`、`$.`、标签文字；真正 proof token 计数跳过注释。
- [ ] 标签表和压缩 chunk 之间含注释；U—Y 前缀跨注释、CRLF 和 chunk；保留 `?!`、`? U` 的先报错规则。
- [ ] LF、纯 CR、CRLF、tab、form-feed；规范化 include 子源；生成 goal.mm 的位置。
- [ ] 默认 limits load 后，verify/replay 将词法额度设为 0；仍报原 UnknownLabel 或执行 ResourceLimit，预算及会话状态不变。
- [ ] scanner 的正常模式仍通过全部原 lexer 测试；诊断模式不跨 target.end，不生成整文件或整声明 token 数组。
- [ ] 原普通/压缩等价样例叠加重命名、证明体内注释和换行，比较数学结果。事件列表不要求完全相同。
- [ ] 用一个有界较长证明（例如 10,000 个已知合法标签后接未知标签）检查末尾精确定位，不加性能阈值；测试仅运行一次正常回归，不演变成新的压力矩阵。

异常索引与缺源测试必须与正常状态的精确定位测试分开：前者允许保留原错误，后者不得回退。

### R3．小范围整合、格式与冻结

- [ ] 完成 R1/R2 的针对性定位检查，确认旧输出只有允许的位置变化。下述一次 scripts/check.mjs 同时承担完整核心双后端、host proof-diagnostics/cli/stdio/compatibility 和外部样例验收，不逐套重复执行。
- [ ] `moon fmt` 是按包处理，即使传入 `.mbt` 文件也会选择所属包。先检查格式；如需格式化，保存命令和输出，并核对其他文件未被改动。不能仅凭时间戳补作格式化日志。
- [ ] 运行 `scripts/check.mjs` 一次，随后检查公开 `.mbti` diff 为空；该脚本已包含 info、双后端构建/测试及宿主回归。出现真实失败先定位，修复后只复核相关部分；不得通过先接受新生成接口隐藏变化。
- [ ] 构建完成后复制到新 run 的 `engines/lazy-diagnostics.mjs`。保存 artifact SHA256、source_revision、候选 diff/新增文件身份、工具链版本和构建命令。禁止覆盖原 diagnostics.mjs。
- [ ] 只有小范围兼容检查通过，才进入 R4。当前候选仍标为“待资源验收”。

### R4．只做一对原预算资源验收，然后停止

使用现有未修改 harness、同一锁定 set 输入，两个全新进程串行运行：

```text
--datasets set --mode verify --heap-mib 512
--max-operations 100000000 --timeout-ms 300000 --repetitions 1
```

- [ ] before 使用原 0.7 冻结 baseline；after 使用新 lazy-diagnostics。每个输出目录必须新建。
- [ ] 若 before 本轮不能完成，停止，记录“比较条件未成立”；不继续 after，不从旧历史结果拼出一次成功对照。
- [ ] after 首次 OOM/timeout/错误计数即停止。不得追加 2048 profile、heap snapshot、GC 标志或多轮采样。“诊断用”不构成额外授权。
- [ ] 两边都须 `complete:true`、`proof_count=verified_count=48097`、invalid/incomplete/not_checked 都为 0。
- [ ] 原止损线保持：RSS 增量不得超过 `max(32 MiB, before峰值RSS的15%)`；耗时增量同时超过 15% 与 500 ms 时交 Codex 判断。OOM 是直接不通过，不以其他配置的成功抵消。
- [ ] 一次对照仅用于资源验收，不声称稳定速度提升或已证明 GC 机制。缺失测量值保留 null，区分 heapUsed、heapTotal、RSS 与 old-generation 额度。
- [ ] 成功也停止并交接，标为“资源检查通过，待 Codex 接受”；不自动开始 T5、T6、T7，不提交、推送、发布。

## 6. 命令入口

在 `D:/Study_Works/MoonBit/moonmetamath` 运行，使用现有环境。`<run-id>`、`<新输出>` 替换为本轮真实目录；不得照抄旧目录覆盖证据。

```powershell
node --input-type=module -e "import {moon} from './scripts/common.mjs'; for(const target of ['js','wasm-gc']) moon(['test','src/core','--target',target,'--frozen','--deny-warn','--filter','proof source span*']);"
node scripts/check.mjs --out artifacts/proof-diagnostics-recovery/<run-id>/integration
git diff -- '*.mbti'
git diff --check
```

第一条用于 R1/R2 的针对性定位检查；第二条只在 R3 运行一次，包含格式、完整构建与回归。各命令分别执行并记录退出码，不能让后一个命令的成功掩盖前一个失败。无代码变化不重复整套检查。

R4 before：

```powershell
node scripts/performance.mjs --engine artifacts/proof-diagnostics-large-library/20261103-145935/engines/baseline.mjs --engine-meta artifacts/proof-diagnostics-large-library/20261103-145935/engines/baseline-meta.json --datasets set --mode verify --heap-mib 512 --max-operations 100000000 --timeout-ms 300000 --repetitions 1 --out artifacts/proof-diagnostics-recovery/<run-id>/baseline-512
```

before 完成后，R4 after：

```powershell
node scripts/performance.mjs --engine artifacts/proof-diagnostics-recovery/<run-id>/engines/lazy-diagnostics.mjs --engine-meta artifacts/proof-diagnostics-recovery/<run-id>/engines/lazy-diagnostics-meta.json --datasets set --mode verify --heap-mib 512 --max-operations 100000000 --timeout-ms 300000 --repetitions 1 --out artifacts/proof-diagnostics-recovery/<run-id>/candidate-512
```

## 7. 交接与停止

HANDOFF 至少包括本轮范围、修改文件、被保留的用户/前轮改动、固定跨度与兼容测试、格式化/构建日志、新候选身份、两侧资源结果、未完成项。证据不足时标明缺项，不补造旧红灯或格式日志。

下列情况立即交回：数学语义或错误优先级回退；必须越出白名单或改变公开协议；原基线/环境失败；资源门槛失败；同一问题两次针对性修复仍无改善。不得自行从懒定位转做 typed array 或缓存方案。

本轮的唯一资源假设是：取消常驻位置数组后，在保留精确错误诊断的同时，新候选能通过原 512 MiB 门槛。这个假设须由结果检验，计划不保证它成立。

## 8. 后续仍暂停

原 T5 的 interaction 基准、T6 报告复用、T7 空查询索引，以及 SymbolId、overlay、增量/并行验证、schema 2、反向证明开发都不属于本恢复任务。R4 后由 Codex 重新判断何时恢复 T5。

## 9. 给 Claude Code / DeepSeek 的续做提示词

```text
继续在 D:/Study_Works/MoonBit/moonmetamath 工作，保持现有 codex/proof-diagnostics-large-library 分支和未提交现场。

先完整阅读 docs/superpowers/plans/2026-11-03-proof-diagnostics-memory-recovery.md，再读原 HANDOFF。当前只授权新计划 R0—R4，不重做旧 T0，不进入旧 T5/T6/T7。

保留已经通过的普通/压缩错误定位及固定断言，将常驻 proof_starts 数组替换为错误发生时按声明范围、按 token 索引的有界重扫。复用词法规则，禁止用 session.limits 重新加载源或消耗执行预算；保留 source-local、注释、CRLF、跨 chunk 和交互错误原义。不要改成同名字符串搜索，也不要自行引入 typed array、缓存或其他优化。

按新计划完成针对性测试、格式/接口检查和候选冻结。所有输出写新的 artifacts/proof-diagnostics-recovery/<run-id>/，旧20261103-145935目录只读。新候选不得覆盖旧引擎，用户申报书和规划文件不属于实现diff。

最后只用原512MiB/100m/300000ms配置做一对fresh-process基线/候选验证。任何失败或止损线越界立即停止；不得追加2048MiB、heap snapshot、GC参数或反复测到满意，诊断名义也不扩授权。通过后仍交回Codex审查，不自动继续后续任务。

不得git add/commit/merge/push、改版本、发布、删除/清理文件、安装升级依赖或调用其他模型。HANDOFF记录真实命令、退出码、原始结果、实际完成与未完成，不把缺失验证结果写成0，不将heapUsed当作old-space剩余额度。
```

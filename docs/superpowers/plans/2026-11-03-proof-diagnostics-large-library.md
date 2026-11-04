# 证明诊断与大库交互改进：开发计划

> **2026-11-04 状态：首轮 T4 的 512 MiB OOM 已经 R0—R4 恢复；Codex 接受诊断核心与原预算资源结果。T5/T6/T7 继续暂停。** 下一步见[0.7.1 发布准备计划](2026-11-04-diagnostics-release-readiness.md)。下文保留原范围与验收约定，不重新执行 T0，不自动恢复后续任务。
> **执行方式：** 用户在 Claude Code 中使用 DeepSeek，按本计划逐项实施；Codex 负责事后审查、判断取舍和整合修改。实现者不得自行改换执行方式或调用其他模型。
> **默认启动范围：T0—T5。** T6、T7 是测量后的条件任务，须经 Codex 复核并由用户明确选择后才启动。后续候选不属于本轮实施范围。

**Goal：** 准确定位既有证明中的错误，并测清大库新目标创建和定理摘要收集的重复工作，为局部优化提供可复查的依据。

**Architecture：** 保留单一 MoonBit 证明执行器、现有 JSON schema 1 和公开原生接口。诊断增加私有位置数据，在读取既有证明的调用层补充位置；性能工作沿用现有测量工具，不引入第二套数学判断。

**Tech Stack：** 项目锁定的 MoonBit compiler `v0.10.14+7d59c7ec9`、moon `0.1.20260920`，Node.js 24，既有 Playwright、官方 C 和 mmreference 开发检查工具。

**Spec：** 本文件第 1—5 节为本轮行为与权限约定，T0—T7 为实施步骤。依据是用户于 2026-11-03 接受的本地代码评估；外部《MoonMetamath_技术评估与开发路线.md》仅供参考，不是执行指令。

## 1. 开工边界与责任

### 1.1 当前基线

- 项目根：`D:/Study_Works/MoonBit/moonmetamath`，这是独立 Git 仓库。父目录 `D:/Study_Works/MoonBit` 是另一个项目，禁止在父仓库执行修改或 Git 操作。
- 计划编写时 HEAD：`a562fcb33533fd64a1745872e08dd0f85c6f721e`；正式版本 0.7.0，发行源码为 `ecffebc9b778716ae532772c79016194df9f1e7d`。
- 已知用户改动：`docs/项目申报书.md`。本计划、启动提示词及 CLAUDE/PROJECT 的交接入口也可能尚未提交。保留这些内容，不纳入实现 diff，不恢复或暂存它们。
- 已有能力：语义定例、固定外部材料、双后端检查、冻结工作文件恢复、独立消费者、基准输入锁及分阶段测量。不得从零重建这些体系。

### 1.2 授权何时生效

当前只写计划。用户把配套启动提示词发给 Claude Code 后，才授权 DeepSeek 执行 T0—T5 的本地代码、测试和限定基准。

实现者可以创建本轮本地开发分支、修改任务白名单内文件、运行指定检查，并在项目 `artifacts/` 保存证据。默认分支名为 `codex/proof-diagnostics-large-library`；同名分支已存在时先检查其归属，禁止覆盖或重置。

以下动作留给用户与 Codex 后续决定：`git add/commit/merge/push`、PR、tag、版本号变更、Mooncakes 发布、Release、线上部署与公网验收。不能把旧 CLAUDE.md、历史计划中“全自动发布”的文字当成本轮授权。

### 1.3 硬约束

1. 禁止删除文件或目录，禁止 `git reset --hard`、`git clean`、覆盖用户改动、批量格式化和复制整个仓库。撤销自己的失败方案也先保留 diff，交接时说明，不用清理销毁证据。
2. 不修改其他项目、全局工具链、模型 provider、凭据、系统配置。现有环境或固定缓存缺项时报告具体缺项，不自行联网下载、安装或升级。
3. 不加依赖，不改 `moon.mod`、`moon.pkg`、package 锁文件、输入锁、默认资源额度、旧测试预期和发布工作流来让检查通过。
4. 证明正确性、顺序信任、作用域、同时代换、DV、失败原子性、预算计数及 `?` 的处理顺序保持原义。
5. 不实现 schema 2、SymbolId、overlay、持久验证缓存、增量/并行验证、反向证明搜索、native 后端或新服务。
6. 不把注释、说明文档、测试 mock 或返回固定结果当成功能实现。报告成功须对应实际执行的断言和输出。
7. 不改本计划的范围、预算或验收标准。命令失败先定位；受限或未执行必须如实记录。
8. 同一文件只有一个写入者。默认由 DeepSeek 顺序实施，不自行派出额外模型或启动后台循环。

### 1.4 进度与交接

运行材料放在 `artifacts/proof-diagnostics-large-library/<run-id>/`，`run-id` 采用实际日期时间；每次检查使用新子目录。首次创建一个 `HANDOFF.md`，持续记录任务、改动、命令、退出码、结果路径、阻碍和下一步。不要新建第二套状态库。

实现者完成一个任务，按其出口继续下一任务；遇到第 9 节的停止条件，保留现场并交回用户。T5 结束后必须停止代码修改，等待 Codex 审查；不得自动开始 T6、T7。

## 2. 阅读顺序与现有入口

按需读取，禁止将全部历史计划当作待办重做：

1. 本计划、当前 `CLAUDE.md`、`PROJECT.md`。
2. `docs/API.md` 的错误、会话、预算约定，`docs/COMPATIBILITY.md` 的语义边界与参考工具分歧。
3. 对应任务的代码和测试，文件列于各任务。
4. B 阶段读 `benchmarks/README.md`、`benchmarks/databases.lock.json`、`scripts/performance*.mjs`；历史数字仅作定位线索。

已有关键事实：

- `MMDecl.proof` 是字符串数组；parser 当前只保存 token.text；`proof_error` 使用整条定理的位置。
- CLI 的 `session_context.action_index` 已能定位批次动作；这与 `.mm` 文件中的证明位置是不同信息。
- `create_goal` 内部已解析并验证新前缀，Web 随后又调用一次 `verify` 取得报告。
- `theorems` 每页扫描全部声明；Web 的 `readTheorems` 收齐所有摘要。48,097 个定理按 100 条一页，需要 481 次请求。
- 0.7 的 31 次 stdio 验收包含 24 次小库请求和 7 次完整 set 请求，不能将小库 create_goal 计时标成大库结果。

## 3. A 阶段：诊断行为约定

### 3.1 允许改变什么

只提高既有证明验证、回放诊断的 `source/start/end/line/column` 精度。字段集合、错误 code、message、outcome、计数和公开函数签名不变。诊断位置变化是本轮明确允许的行为改进，不能据“旧输出完全相等”将它挡回，也不能借此改其他错误语义。

- `start/end` 为原源文件 ASCII 字节偏移，左闭右开。
- 行、列从 1 开始；CR 换行，CRLF 只换一次行；tab/form-feed 按现有 lexer 规则计列，不按显示宽度展开。
- include 内错误定位到规范化的子源 ID 与子源局部偏移。
- 新目标的错误位置属于重新生成并解析的 `goal.mm`，不沿用旧目标的偏移。
- 交互 apply/preview、批次 action_index 保持现状，不将新动作映射为原证明中的 token。

### 3.2 固定的内部表示

在 `MMDecl` 中新增私有 `proof_starts : Array[Int]`，保留现有 `proof : Array[String]`。两个数组等长且逐项对应；非 `$p` 声明为空。

token i 的完整跨度为 `[proof_starts[i], proof_starts[i] + proof[i].length())`。输入已被限定为 ASCII；不要给每个 token 复制 source 字符串、完整 MMToken 或行列对象，也不要缓存解压后的全部 opcode/event。

在新私有文件 `src/core/proof_location.mbt` 定义三个 helper，均不导出：

```moonbit
fn relocate_proof_error(session : MMSession, error : MMError,
  start : Int, end : Int) -> MMError
fn proof_token_error(session : MMSession, error : MMError,
  proof_index : Int) -> MMError
fn proof_character_error(session : MMSession, error : MMError,
  proof_index : Int, character_index : Int) -> MMError
```

helper 保留 code/message，仅更新位置。以目标 source 找到 `db.sources` 原文本，从目标声明的 start、line、column 扫描到错误位置；起点是声明首 token，previous_cr 为 false。索引对齐、跨度在源内必须有测试保护，禁止越界后静默伪造位置。

### 3.3 错误位置表

| 错误来源 | 必须使用的位置 |
| --- | --- |
| 普通 proof 的未知、自身/未来、非活动、未验证标签 | 本次引用标签的完整 token |
| 普通 proof 的 typecode、essential、DV、栈不足、执行预算错误 | 触发错误的应用标签 token |
| 普通 proof 的 `?` | 该 token |
| 压缩标签表的错误，包括未实际用到的坏标签 | 表中的标签 token |
| 压缩标签表缺少 `)` | 开头 `(` token |
| A—T 解码后执行错误或 saved reference 错误 | 完成该整数的 A—T 字符，跨度 1 |
| Z 保存错误 | Z 字符，跨度 1 |
| 非法字符、整数溢出、正常 `?` | 实际触发字符，跨度 1 |
| `U?`、`UZ` 等未完成前缀被打断 | 打断前缀的 `?` 或 Z 字符 |
| 到编码结束仍有未闭合 U—Y 前缀 | 该未闭合前缀的第一个字符；跨 chunk 也保留首字符位置 |
| 压缩字符预算耗尽 | 第一个未获预算处理的字符 |
| finish 的空栈、多项栈、结论不符 | 保留整条定理跨度，不能猜测是哪一步造成 |

普通 proof 的全标签预检查、压缩证明的整串语法预扫描保持原顺序。`?!` 仍先报非法字符，`? U` 仍先报悬空前缀；不得遇到 `?` 就提前返回 incomplete。普通与压缩结果等价不要求原始事件序列相同，Z/save/reuse 有自己的事件含义。

## 4. B 阶段：测量与条件优化约定

### 4.1 复用现有工具

扩展 `scripts/performance.mjs` 与 `scripts/performance-child.mjs`，增加明确命名的 `--mode interaction`，workload 标识为 `agent-interaction-v1`。旧 verify/workbench 模式及 `safe-public-operations-v1` 的动作、含义和输出不变。

新模式在同一已验证数据库中依次测量：

1. theorems 空查询第一页、末页，limit 固定 100。
2. 从 offset 0 起按 100 条收齐全部定理摘要；保留全部元数据至阶段结束，模拟现有 Web。断言总数、顺序、无重复/遗漏、不含 proof；set 的请求数为 481。
3. 先按输入锁的 target_label 建立原目标会话，取得公开 goal，再使用输入锁的 query 测 theorems 和 rules；另测 rules 空 query 和目标 typecode 筛选。上下文/信任筛选只约束 rules；theorems 是全库摘要，可返回原目标及后续定理，不得擅自截断。
4. 使用上一步取得的 goal 运行旧 Web 同构调用链：create_goal → verify → 摘要全页收集 → start/rules。固定新标签 `moonmm-perf-goal-v1`，输入与目标不得随结果更换。原目标 start 不计入新目标链耗时。
5. 关闭原/新会话并卸载两个数据库。产生的完整源文本只用于真实调用和内存测量，不另外输出数据库副本。

每个测量阶段分别记录请求序列化、dispatcher、响应解析、请求数和响应字节数；全页收集还记录整轮 wall time。逐页计时先内存汇总，结束后写日志，禁止把逐页同步 fsync 的时间归为产品查询耗时。

`created.chain_wall_ms` 固定为：生成 create_goal 请求 JSON 之前开始，到 created.rules 响应解析及必要成功断言结束为止；包含新目标源文本的序列化/解析、报告取得、摘要收集、新会话及规则请求。排除原库 load/verify、原目标 start、原库查询、cleanup、DOM、网络和写证据时间。这是与 Web 相同操作顺序的宿主调用链测量，不是浏览器页面耗时。

整条 created chain 计时前先同步写一条 chain_start，内部阶段遥测暂存在有界数组中，计时结束后统一落盘。不要在链计时中执行 emit/fsync；非致命异常也须保留已完成的缓冲记录。若进程异常终止，chain_start 已存在但结束未知，应记 interrupted/未知耗时，不能补写成功或零值。原 verify/workbench 模式的遥测行为不变。

新模式的阶段名固定为 `theorems.first`、`theorems.last`、`theorems.collect`、`theorems.query`、`rules.empty`、`rules.query`、`rules.typecode`、`create_goal`、`created.verify`、`created.theorems.collect`、`created.start`、`created.rules`。load/verify/cleanup 沿用真实公共操作。第一页 offset=0，末页 offset=`max(0,floor((proof_count-1)/100)*100)`；query 使用输入锁的 workload.query，rules 的 target_label 使用锁中目标，typecode 取 start 返回的 goal 首 token。不得通过读取原 proof 选择输入。

在新 mode 的结果中增加 `interaction` 摘要，至少记录：原库 theorem total、实际收集数量/页数、各阶段请求数/响应字节、摘要收集整轮 wall time、`created.chain_wall_ms`、新库 verify 的真实 outcome/计数。原 verify/workbench 结果不增删字段。原库元数据在创建目标期间仍保留；新库元数据接管后才释放旧集合，与 Web 的使用方式一致。输出可以只保存计数和断言结果，但测量进程必须实际保留这些数组。

create_goal 内部的前缀生成、parse、verify 暂无直接 wall-time 接口。T5 记录真实端到端时间和额外 verify 时间；不能凭外层时间捏造内部分段数字。需要进一步归因时，可提出 CPU sampling 的限定诊断，不能给生产协议加 profiling 字段或给核心引入全局计时状态。

### 4.2 固定配置与证据规则

- 输入只用现有锁定 hol/nf/set，不改数据库或锁。缺失缓存时停止相关测量并报告，不自动下载。
- verify 资源检查：512 MiB Node old-space，set 显式 100,000,000 operations，300,000 ms 子进程截止。
- interaction 测量：2048 MiB Node old-space、显式 100,000,000 operations、300,000 ms 子进程截止；同一 workload 的对照必须完全同配置。
- B 测量每格 3 个全新、顺序子进程，报告全部样本、中位数和范围，不报告稳定 p95 或统计显著性。
- 大库任务串行执行；遇 OOM、timeout、错误 outcome、计数不符，按现有规则停止该格，不换小输入或提高额度重跑。
- 已有 v0.4/v0.6/v0.7 数字只作历史线索，不充当本轮 before。冻结引擎记录真实 artifact SHA 与 source_revision；候选未提交时，还记录相对实现起点的源码 diff 身份。
- 原样本和失败保留。没有新原因不得反复测到满意为止。

### 4.3 条件任务只允许以下两项

**T6：复用新目标创建时的真实验证报告。** 保留内部验证；让 Web 使用该次报告，取消为了取得报告而进行的第二次 verify。不得删掉保存恢复时的新内核验证。

**T7：空查询的定理声明索引。** 只优化空 query 的 total 和分页访问，保持非空查询及原 list 行为。不得趁机改 Web 为服务端搜索、缓存结论字符串或增加全文索引。

T5 只提出选择建议。Codex 根据原始测量判断选 T6、T7、先后顺序或都不选，用户明确发出续做指令后才实施。一次启用一项；完成后按第 8 节交接，不能自行进入另一项。

## 5. 修改范围

只有当前任务行列出的文件可改。其他文件需要先给出调用关系、必要性和最小变更建议，由用户/Codex确认；“顺便整理”不构成理由。

| 任务 | 允许修改或新增 |
| --- | --- |
| T1—T2：位置数据与定位 | `src/core/types.mbt`、`environment.mbt`、`parser.mbt`、`verifier.mbt`、`compressed.mbt`；新增 `proof_location.mbt`、`proof_diagnostics_wbtest.mbt`；相关 `parser_wbtest.mbt`、`compressed_wbtest.mbt` |
| T3：兼容和语义回归 | `src/core/proof_diagnostics_wbtest.mbt`、`dispatch_wbtest.mbt`、`session_wbtest.mbt`、`workbench_wbtest.mbt`；新增 `tests/host/proof-diagnostics.test.mjs`；`docs/API.md`、`docs/COMPATIBILITY.md` |
| T5：基准扩展 | `scripts/performance.mjs`、`scripts/performance-child.mjs`、`tests/host/performance.test.mjs`、`benchmarks/README.md` |
| T6，须另行启用 | `src/core/goal.mbt`、`dispatch.mbt`、`workbench_wbtest.mbt`、`dispatch_wbtest.mbt`；`web/app.mjs`、`tests/web/foundation.spec.mjs`；上述性能脚本及测试、`docs/API.md` |
| T7，须另行启用 | `src/core/types.mbt`、`parser.mbt`、`dispatch.mbt`；相关 parser/dispatch/workbench 白盒测试；上述性能脚本及测试 |
| 所有已启用任务的记录 | 本轮 `artifacts/proof-diagnostics-large-library/<run-id>/`；文件在此目录内按用途归类，不写到仓库根 |

`proof_error`、`checked_label`、`execute_op`、`apply_label`、`preview_label`、`finish`、独立恢复逻辑均保留原行为；不要为定位重写它们。`api.mbt`、`MMError`、`MMCreatedGoal` 的公开字段与签名以及生成 `.mbti` 不在改动范围内。生成接口有差异时先停下查原因，不手工修改生成文件。

## 6. 默认实施步骤：T0—T5

### T0．核对现场，冻结真实基线

**修改范围：** 仅本轮 artifacts；允许创建本地开发分支，不提交。

- [ ] 在项目根运行 `git rev-parse --show-toplevel`、`git status --short`、`git rev-parse HEAD`、`git branch --show-current`，写入 HANDOFF。
- [ ] 若 HEAD 不同于计划基线，先检查新增提交。只涉及已知申报书/本轮规划入口的改动可保留继续；涉及核心、接口或运行脚本的漂移，提交差异后停止。不得自行切回旧版本。
- [ ] 确认没有其他会话写入相同源码。保留既有未提交改动清单；禁止 stash/restore 用户文件。
- [ ] 创建本轮分支并记录原分支；如 branch 操作被权限阻止，报告，不在 main 上悄悄继续实施。
- [ ] 用现有环境运行 `node scripts/toolchain.mjs verify` 和下方 C1 核心基线检查。已有失败先报告，不把本轮扩大成修复历史问题。
- [ ] `node scripts/build.mjs`；复制当前 `dist/moonmetamath-core.mjs` 至本轮 `engines/baseline.mjs`，保存 `baseline-meta.json`：真实 `source_revision`、`artifact_sha256`、Node 与工具链版本。不得把未提交候选称为已发布构建。
- [ ] 记录源文件是否存在：`.references/performance/{hol,nf,set}.mm`、独立检查器和 Playwright；只检查本轮需要的现有路径。

**出口：** 基线身份可回查、核心基线通过、工作分支和用户改动归属清楚。环境不足时到此停止。

### T1．保留位置数据，修复普通证明定位

**消费：** 第 3 节的位置约定；现有 lexer 已产生正确 MMToken。

**产出：** 私有 proof_starts 及三个位置 helper；普通 verify/replay 精确定位。

- [ ] 新增测试，名称统一以 `proof source span` 开头。先写 unknown label 的固定位置断言，运行 C2，确认失败来自“仍指向定理开头”；不以编译失败当红灯证据。
- [ ] 在 parser `proof.push(token.text)` 旁同步 push token.start。私有 add_decl 增加对应参数；唯一 MMDecl 构造点及三处 add_decl 调用都更新，scope 声明传空数组。
- [ ] 实现第 3.2 节 helper。普通证明的预检查与执行循环改为带索引的遍历，仅在错误返回处重新定位。
- [ ] 补 typecode、essential、DV、栈不足、future/self/inactive/unverified 标签和 `?` 的定位案例；保留原结果与错误码。
- [ ] 补数组对齐、非证明声明为空、include 子源、CRLF/tab、生成 goal.mm 的测试。验证源码不是通过重新分词或搜索第一个同名标签来猜位置。
- [ ] 运行 C2 和 C1；记录 diff、命令及结果，再进入 T2。

**出口：** 普通 proof 错误精确落在引用 token；replay 与 verify 使用同一路径；原生签名不变。

### T2．压缩证明的字符定位

**消费：** T1 的 offsets/helper；原压缩语法预扫描与执行逻辑。

- [ ] 对第 7 节压缩案例先增加精确 code/span 断言，记录定位红灯。
- [ ] 标签表错误使用 token helper；编码错误使用字符 helper，严格按第 3.3 节锚点表处理。
- [ ] 在语法预扫描中跟踪未闭合前缀的首字符位置，跨 chunk 保留；A—T 终止后清空。不得合并预扫描与执行循环。
- [ ] 补 `?!`、`? U`、`U?`、`UZ`、跨 chunk 的整数、保存/复用、字符预算边界。检查返回顺序与旧实现一致。
- [ ] 运行 C2、C1，核对 compressed 及 verifier 既有案例；finish 错误仍保持整条定理位置。

**出口：** 压缩 label table、字符和未闭合前缀的锚点明确且经断言，验证数学结论不变。

### T3．验证公开入口及关键不变量

**产出：** 定位契约、host 回归、有限组合测试；不建设通用 fuzz 框架。

- [ ] 选择 ordinary、compressed、include 三类固定例，经真实 dispatcher、文件 CLI、stdio 检查位置和 code/outcome 一致；stdio 使用真实进程，句柄来自响应。
- [ ] `tests/host/proof-diagnostics.test.mjs` 的临时输入只放本轮 artifacts 或既有测试临时目录；进程必须有截止时间，不删除输出。
- [ ] 交互错误单独测试：apply_label/preview 不改变完整状态；原定理 span 与 CLI action_index 保持原义。不能拿原 proof 的 offset 解释新动作。
- [ ] 使用两份现有已知等价的普通/压缩小证明，组合 LF/CRLF、空白/注释、标签一致重命名，验证目标、最终栈和 outcome 相同；不要求事件列表完全相同。每个变换均有固定预期，不引入随机库。
- [ ] 将“语义要求—现有测试—新增测试”的简表写入 HANDOFF；只给尚缺覆盖的点补例，不能复制整套已有测试凑数。
- [ ] 更新 API 的定位解释和必要兼容说明，指出 finish 和交互诊断的位置范围。保留两种资源错误码及既有 outcome，不增加新的分类体系。
- [ ] 运行 C3；运行 `moon info` 并检查 `.mbti` 无变化。

**出口：** 真实入口读到正确位置，旧会话和 wire 契约不变，新增测试体现新要求而非实现细节。

### T4．A 阶段整合与内存门槛

- [ ] 运行 C4 完整本地检查一次；所有失败定位到原因后只复测受影响部分。
- [ ] 运行本地 workspace consumer、agent smoke（不带 full-set）与可执行例子。不得加 `--registry` 或执行发布检查。
- [ ] 从本次已构建的 dist 复制 A 候选为 `engines/diagnostics.mjs`，写入真实 artifact/source-diff 身份和 `diagnostics-meta.json`，状态标为“待资源验收”。先保存候选，不能等下面的对照检查通过才创建它。
- [ ] 用冻结 baseline 与 A 候选各做一次 set verify 资源检查，使用第 4.2 节 512 MiB/100m 配置。两边均须验证 48,097 个证明，计数一致。一次资源检查不用于声称统计性能改善。
- [ ] 记录新增位置数组的内存开销与耗时。如果同配置基线完成而候选 OOM/timeout，A 不通过。若完整进程峰值 RSS 增量超过 `max(32 MiB, 基线的15%)`，或耗时增量同时超过 15% 与 500 ms，标记“需 Codex 判断”，不得改额度或阈值后宣称通过。这些是本轮止损线，不是跨机器性能承诺。
- [ ] 通过后将该冻结候选标记为“可用作 B 阶段 before”。不得再次覆盖候选文件；若源码修复后需重测，创建新的候选与输出子目录。B 阶段使用通过门槛的 A 构建，避免将 A 的成本混入优化收益。

**出口：** A 可交独立审查；不得自行提交或发布。若触发止损线，可整理已取得证据，但不继续 B 的大库测量。

### T5．扩展交互基准并交回 Codex

**消费：** 冻结 A 构建、现有 input lock 与测量 runner。

- [ ] 先用 tiny 合成库为新 mode 写测试：CLI 参数解析、阶段名称、请求顺序、完整性、失败停止、计时与内存字段；旧 verify/workbench 行为不变。
- [ ] 按第 4.1 节添加 `interaction` 模式，所有阶段走真实 dispatcher。theorems 的 limit=0/Int.MAX 等正确性边界用小库测，不混入主要耗时指标。
- [ ] 全页收集验证所有元数据的数量、顺序和无 proof，不只断言最后一页。每轮新进程；输出中明确整轮与单页数据的区别。
- [ ] 记录 create_goal 的完整端到端开销和紧随的第二次 verify 开销；对未观测的内部分段写“未测”，不填 0 或推算值。
- [ ] 运行 `node --test tests/host/performance.test.mjs`，再按 C5 对 hol/nf/set 各运行 3 次交互样本。新 workload 不进入默认 CI 重库循环。
- [ ] 在 HANDOFF 比较两项候选的适用性：T6 可消除哪部分实际计算；T7 的空查询全页收集占多大成本。提出优先选一项的建议，或说明两项都不值得。
- [ ] **停止修改并交回用户/Codex。** 不自行启用 T6/T7，不把 T5 的完成等同于性能优化已完成。

## 7. A 阶段固定验收样例

这些是测试预期，不是已经实现的结果。精确模板使用 LF：

```text
B = "$c t $.\na $a t $.\np $p t $=\n  "
source = B + proof + " $.\n"
source_id = "probe.mm"
```

| proof | code | start,end | line,column |
| --- | --- | --- | --- |
| `missing` | UnknownLabel | 30,37 | 4,3 |
| `( missing ) A` | UnknownLabel | 32,39 | 4,5 |
| `( a ) A!` | InvalidCompressedCharacter | 37,38 | 4,10 |
| `( a ) Z` | EmptySave | 36,37 | 4,9 |
| `( a ) B` | InvalidSavedReference | 36,37 | 4,9 |
| `( a ) U?` | DanglingCompressedPrefix | 37,38 | 4,10 |
| `( a ) U\n V ?` | DanglingCompressedPrefix | 41,42 | 5,4 |
| `( a ) U\n V` | DanglingCompressedPrefix | 36,37 | 4,9 |
| `( a ) ?` | IncompleteProof | 36,37 | 4,9 |
| `( a` | UnclosedCompressedLabels | 30,31 | 4,3 |
| `( a ) ` + 16 个 Y + A | CompressedIntegerOverflow | 49,50 | 4,22 |
| `a a` | ExtraFinalStack | 18,36 | 3,1 |

表中 `\n` 表示实际 LF。每例同时断言 source、code、跨度、行列及预期 outcome；IncompleteProof 为 incomplete，其余表中错误为 invalid。不能通过本轮新增定位函数计算 expected 值。

include/CRLF 例：`main.mm` 内容为 `$[ child.mm $]`，子源精确内容为：

```text
"$c t $.\r\na $a t $.\r\np $p t $=\r\n\tmissing $.\r\n"
```

预期 UnknownLabel、source=child.mm、start=32、end=39、line=4、column=2。

再从现有 verifier/session 测试中取 typecode、essential、DV、forward、inactive 案例，加上直接由测试文本算出的固定引用位置。涉及相同标签出现多次时，断言真正触发错误的那一次；不能只比较标签字符串。

## 8. 条件任务细则：须另行选择

### T6．新目标报告复用

**启用依据：** T5 已展示额外 verify 的成本，Codex 已检查测量和兼容设计，用户明确选择本任务。

**固定接口：**

```moonbit
// 私有；公开 create_goal 的签名和 MMCreatedGoal 均不变。
fn create_goal_with_report(db : MMDatabase, context_label : String,
  new_label : String, goal : Array[String], limits : Limits
) -> Result[(MMCreatedGoal, MMReport), MMError]
```

原 public create_goal 调用私有 helper 并只返回第一项。helper 返回本次真实 verify_database 的报告，不额外 verify，也不由历史 decl.status 拼装。

wire 只对 create_goal 新增可选布尔 `include_report`：

- 省略或 false：原字段集合、外层 status/outcome/diagnostics 与 data 完全保持原义。
- true：仅在 data 中新增 `report`，含 `outcome`、`complete`、`declaration_count`、`proof_count`、`verified_count`、`invalid_count`、`incomplete_count`、`not_checked_count` 和 `diagnostics`；诊断使用现有序列化规则。
- 外层 create_goal 的 outcome 仍为 null，成功 diagnostics 仍为空；报告里的 incomplete 表示新库含未完成目标，不能改成创建失败。
- null、字符串、数字、对象均报 InputError；在创建新库/句柄前校验类型。

执行步骤：

- [ ] 先写省略/false 兼容、true 报告、非法字段原子性及低预算失败测试。注意现有 report_json 只有 complete/计数，不能漏掉 report 的 outcome/diagnostics。
- [ ] 抽取 helper，保留原顺序、完整 sources 返回、源重解析和验证，不加入缓存。
- [ ] dispatcher 支持上述 opt-in；报告与同一新库、同预算随后实际 verify 的报告一致。
- [ ] Web 创建时显式请求报告，先把返回数据保存到 created，再检查报告；校验失败走现有清理路径，释放新库并保留旧工作。不得无声回退到第二次 verify。
- [ ] 适配 renderReport，移除仅用于取得报告的后续 verify。保存恢复路径中的 verify 完整保留。
- [ ] 浏览器测试断言一次创建仅发出一个 create_goal、零次额外 verify，显示的计数/incomplete 诊断正确；失败/取消的资源归属不变。
- [ ] 为 interaction 模式新增 `--goal-report legacy|included`，默认 legacy；其他 mode 拒绝该选项。legacy 使用旧 create_goal 后独立 verify；included 发送 include_report:true、读取 data.report，省去 created.verify 请求，不能把未执行阶段记为零耗时。结果保存所选策略。对照只允许“取得报告的方式”不同，其余输入和动作一致。
- [ ] 按本节效果门槛与 C4/C6 验收后交回 Codex，不能自动继续 T7。

### T7．空查询定理索引

**启用依据：** T5 已展示空查询全页收集的成本，Codex 复核后用户明确选择。

**固定内部表示：** MMDatabase 新增私有 `theorem_indices : Array[Int]`。仅在 parser 成功构造数据库时，按 statements 的真实数组位置收集 `$p` 下标。load/include/create_goal/restore 都经 parser，不另维护第二套可变索引。

- [ ] 先补空库、混合声明、include 顺序、末页、越界、limit=0、offset=Int.MAX、生成目标后的索引测试。
- [ ] 空 query 使用索引长度作为 total，再取相应声明。先处理 offset>=total，再用 `min(limit,total-offset)` 算数量，禁止直接 offset+limit 造成 Int 溢出。
- [ ] label、decl_id、goal、status 每次读取原声明；不缓存 status。测试 not_checked 到 verified/incomplete/invalid 的变化即时可见。
- [ ] 非空 query（包括单个空格）的原子串匹配、大小写和声明顺序保持，旧 list 不变；Web 仍保留全量元数据搜索及 DOM 分页。
- [ ] 同配置对照空查询全页收集，检查返回元数据等价；单页时间仅作辅助指标。若 T6 已获接受，则 before 为 T6 的冻结构建，两边 goal-report 策略相同；否则 before 为 A 的冻结构建。不能混用不同目标报告策略把其收益算作索引收益。
- [ ] 按本节效果门槛与 C4/C6 验收后交回 Codex，不扩展非空查询索引或 SymbolId。

### 条件优化的效果门槛

T6 主指标为第 4.1 节定义的 `created.chain_wall_ms`；T7 主指标为空查询全页收集。固定配置下三次完成样本的中位耗时改善目标为至少 20%，同时公开全部样本和范围。该目标是本机工程筛选线，不是现有证据保证的收益。

未达目标、样本范围明显重叠、发生 OOM/timeout，均保留结果并停止优化扩展，标为“未建议合入/需复核”，由 Codex 决定。不得反复加样本、换预算、缩小数据库、删减步骤或顺手加其他优化达标。小库回退同时超过 10% 和 5 ms，或 RSS 增量触发 T4 止损线，也交回判断。

若两项后来分别获准，逐项保存 before/after，最后只补一次必要组合验收，不能把 T6 收益记到 T7 名下。

## 9. 必须停止并交回的情况

| 情况 | 动作 |
| --- | --- |
| 验证器接受原应拒绝的证明，可信状态、DV、作用域或原子性回退 | 立即停止后续修改，保存最小输入、diff和失败结果，不继续性能优化 |
| 需要改公开原生签名、MMError/MMCreatedGoal、schema版本、默认预算或旧格式 | 写出具体消费者影响和备选方案，交 Codex/用户决定 |
| 新增实现需要越出当前任务白名单 | 先说明必要调用关系；未获准前不改 |
| 工具链/缓存/检查器缺失，基线已失败，或其他会话改了同一文件 | 保留现场，报告实际阻碍；不自行安装、降级或覆盖 |
| 大库失败或超过止损线 | 保留失败，不提高资源预算；无新假设不机械重跑 |
| 同一验收点两次针对性修复仍没有改善 | 汇报两次假设、改动和证据，交 Codex 定位；不循环重写整个模块 |
| T0—T5 完成 | 整理 HANDOFF，停止执行，等待 Codex；T6/T7 不自动启用 |
| 单独获准的 T6 或 T7 完成 | 整理候选与数据，停止执行；合并、发布另行决定 |

停止不是删掉失败工作，也不是把任务标为成功。实现者可以整理已取得的证据，不能用无关改动替代未完成目标。

## 10. 命令与验证顺序

以下在项目根的 PowerShell 运行。示例 `<run>` 应一次替换为实际运行目录，后续不复用已存在的测量输出子目录。缺少工具时报告，不自行改成全局 moon。

**C1：核心包双后端。**

```powershell
node --input-type=module -e "import { moon } from './scripts/common.mjs'; for (const target of ['js','wasm-gc']) moon(['test','src/core','--target',target,'--frozen','--deny-warn']);"
```

**C2：新增定位测试。** 先用 `--outline` 确认筛选命中，再运行；0 个测试不算通过。

```powershell
node --input-type=module -e "import { moon } from './scripts/common.mjs'; moon(['test','src/core','--target','js','--frozen','--deny-warn','--filter','proof source span*']);"
node --input-type=module -e "import { moon } from './scripts/common.mjs'; moon(['test','src/core','--target','wasm-gc','--frozen','--deny-warn','--filter','proof source span*']);"
```

**C3：生成接口与真实入口。**

```powershell
node --input-type=module -e "import { moon } from './scripts/common.mjs'; moon(['info']);"
git diff -- '*.mbti'
node scripts/build.mjs
node --test tests/host/proof-diagnostics.test.mjs tests/host/cli.test.mjs tests/host/stdio.test.mjs tests/host/compatibility.test.mjs
```

**C4：整合一次。** `--task` 不是过滤器；不要靠它宣称只运行了某子集。

```powershell
node scripts/check.mjs --out artifacts/proof-diagnostics-large-library/<run>/integration
node scripts/consumer.mjs
node scripts/agent-smoke.mjs --out artifacts/proof-diagnostics-large-library/<run>/agent-smoke
node examples/agent-client.mjs
git diff --check
```

consumer 使用既有工具固定输出目录，记录其实际路径即可；不要移动工具管理的环境。

**C5：测量。** 首行可在当前已有 runner 使用；第二行依赖 T5 新 mode 完成。baseline/candidate 各用独立路径和真实 meta 文件。

```powershell
node scripts/performance.mjs --engine artifacts/proof-diagnostics-large-library/<run>/engines/baseline.mjs --engine-meta artifacts/proof-diagnostics-large-library/<run>/engines/baseline-meta.json --datasets set --mode verify --heap-mib 512 --max-operations 100000000 --timeout-ms 300000 --repetitions 1 --out artifacts/proof-diagnostics-large-library/<run>/baseline-set
node scripts/performance.mjs --engine artifacts/proof-diagnostics-large-library/<run>/engines/diagnostics.mjs --engine-meta artifacts/proof-diagnostics-large-library/<run>/engines/diagnostics-meta.json --datasets set --mode verify --heap-mib 512 --max-operations 100000000 --timeout-ms 300000 --repetitions 1 --out artifacts/proof-diagnostics-large-library/<run>/diagnostics-set
node scripts/performance.mjs --engine artifacts/proof-diagnostics-large-library/<run>/engines/diagnostics.mjs --engine-meta artifacts/proof-diagnostics-large-library/<run>/engines/diagnostics-meta.json --datasets hol,nf,set --mode interaction --heap-mib 2048 --max-operations 100000000 --timeout-ms 300000 --repetitions 3 --out artifacts/proof-diagnostics-large-library/<run>/interaction-baseline
```

meta 至少包含实际 `artifact_sha256` 与 `source_revision`；候选另记 `source_diff_sha256` 和生成命令。源码差异证据须同时包含已跟踪文件的 diff 和新增源码文件的路径/内容摘要，不能只对 git diff 求摘要而遗漏 untracked 文件。排除用户申报书和本轮规划文档。当前源码未提交时不能只写旧 HEAD 冒充完整候选身份。输入锁与引擎哈希交给现有 runner 验证。

**C6：条件任务涉及 Web 时的本地检查。** 确认当前子进程环境没有 `MOONMM_WEB_URL` 指向公网，也没有 `MOONMM_LARGE_WORKBENCH=1` 意外启用重库。

```powershell
node scripts/browser-check.mjs --out artifacts/proof-diagnostics-large-library/<run>/browser
```

T6 最终还需一次本地 full-set 流程验证报告、保存恢复和独立导出。只在普通回归通过后显式设置 `MOONMM_LARGE_WORKBENCH=1`，同一既定测试预算下串行执行，用新输出目录；记录并在结束后恢复原进程环境。大库下载须单独调用 `scripts/oracle.mjs verify --file <实际大库下载路径> --out <新目录>`，普通 browser-proof 的检查不能代替大库检查。T7 不重复大库 Web，使用元数据一致性、小库分页浏览器和全页基准即可。

## 11. 交给 Codex 的材料

HANDOFF 必须能让未参与实施的审查者定位以下内容：

1. 起点 HEAD、开发分支、启动前用户改动清单、当前 `git status`；按任务列出实现文件和新增文件。
2. T0—T5 或本次单独获准任务的状态；未完成项、原因、停止条件是否触发。
3. 每个行为的红灯与绿灯：实际命令、退出码、测试名称/数量、stdout/stderr 路径。特征测试原先就通过要如实标明。
4. `.mbti`、旧 wire 字段、错误码/outcome、会话原子性及冻结工作文件的兼容检查结果。
5. 本轮基准的输入、引擎与 harness 身份、预算、每个样本、失败、完整原始路径；将“观察到的时间”与“推测原因”分开。
6. 一份针对本轮源码的 diff，以及白名单外变更为空的核对。不能把用户申报书或本轮规划文档混入实现 diff。
7. B 的选择建议及尚未实施的方案，不把“建议”写成“已优化”。临时进程是否已结束。

Codex 的后续职责：独立读 diff 和关键证据，复核有争议结果；决定接受、退回或局部整合；只有用户另行授权时才提交、发布。DeepSeek 的自检通过不等于 Codex 接受，也不等于可发布。

## 12. 后续候选及触发条件

| 候选 | 再讨论的条件 |
| --- | --- |
| 符号驻留、活动变量/假设索引 | 当前 profile 明确表明相关比较或分配占主要成本，局部改进后仍达不到已约定目标 |
| Engine 内目标 overlay/前缀共享 | T6 后新目标创建仍是主要成本，已明确报告、生命周期、source生成和导出契约 |
| 持久缓存、增量验证 | 有真实数据库编辑用例，能定义来源身份、版本和依赖失效规则 |
| schema 2、流式事件、并发修订号 | 具体消费者需求无法在当前串行schema 1中合理表达 |
| 反向 GoalState、规则排序、搜索 | 有限定任务集、表达式匹配范围和预算；成功结果仍由现有forward执行器验证 |
| 并行验证、native后端、跨证书生态 | 有单独用户需求与资源依据，不作为当前任务的前置条件 |
| 大规模fuzz/变异框架 | 固定案例与小型生成式检查已暴露具体覆盖需求，再决定投入 |

本轮不实施此表。外部路线稿中的重复章节、项目级 Agent 规则和历史发布命令也不自动进入本计划。

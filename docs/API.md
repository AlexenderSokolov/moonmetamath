# API · schema_version 1

公共根包 `AlexenderSokolov/moonmetamath` 暴露 `dispatch_json(String) -> String`。它接受一个 JSON 请求并返回一个 JSON 响应；数学语义由 MoonBit 核心执行。JS 构建产物 `dist/moonmetamath-core.mjs` 导出同名函数。根包与 `src/core` 的实际导出分别见 `pkg.generated.mbti`、`src/core/pkg.generated.mbti`。

schema 1 同时支持旧全量查询和分页定理摘要。

## 独立实例与兼容入口

原根 `dispatch_json(String)->String` 仍使用默认实例，所有旧操作保持 schema 1。原生消费者新增根公开 `Engine`（字段私有）、`new_engine()->Engine` 和 `dispatch_engine(Engine,String)->String`。既有 `src/core` 结构化接口继续保留。

JavaScript 构建产物额外导出 `create_dispatcher()`，每次返回拥有独立数据库与会话的 `(requestJson)=>responseJson` 函数。`bin/host.mjs` 的 `coreClient()` 仍返回原签名的请求函数，现在每次调用都会创建独立 dispatcher。

实例内最多保留16个数据库和64个活动构造会话。`close_session` 单独释放会话；完成但未关闭的会话仍占用资源。`unload_database` 遇到活动会话返回 `DatabaseInUse`，不会隐式级联关闭；先关闭属于该库的会话再卸载。释放后旧句柄拒绝，reset也不会使它们复活；不同实例不能串用句柄。

诊断code保留原兼容拼写；`resource_limit` 与 `ResourceLimit` 均映射为 `outcome: resource_limit`。加载失败的status仍为error，批量验证报告的status语义不变。

`verify` 的计数、complete和outcome描述本次检查。源与证明不可变，已经取得的verified依据不会被较小预算重验撤销；因此本次报告可能resource_limit，而list和先前会话仍可使用早先验证的定理。未验证过的定理依旧不可用。持久化文件通过重新验证恢复可信状态。

## 请求与响应

所有请求必须包含整数 `schema_version: 1`、字符串 `request_id` 与字符串 `operation`。未知操作、未知字段、错误字段类型都会被拒绝；不忽略调用者传入的未知动作。

```json
{"schema_version":1,"request_id":"load-1","operation":"load","entry":"mini.mm","sources":[{"source_id":"mini.mm","text":"$c |- a $. ax $a |- a $. th $p |- a $= ax $."}]}
```

响应统一包含：

```json
{"schema_version":1,"request_id":"load-1","operation":"load","status":"ok","outcome":null,"data":{"database_id":"db-1","declaration_count":3,"verified_count":0},"diagnostics":[]}
```

`status` 是请求执行状态 `ok|error`，不等于数学验证结论。数据库验证可以返回 `status: "ok", outcome: "invalid"`；纯查询的 outcome 为 null。结果枚举包括 `valid`、`invalid`、`incomplete`、`unsupported`、`resource_limit`、`cancelled`，实际操作按适用范围返回。单步拒绝返回 `status: "error"` 与诊断，普通拒绝的 outcome 可以是 null。

诊断字段为 `code`、`message`、`source`、`start`、`end`、`line`、`column`。位置以源文件为准：字节范围左闭右开，行列从 1 开始；请求结构错误使用 source `request`。宿主 IO 错误由 CLI/Web 宿主产生，不伪装成数学反例。

离线验证和原证明回放按下列规则定位证明错误：

- 普通证明的错误跨度是触发错误的那个证明 token（未知标签、类型码不匹配、栈下溢等）。
- 压缩证明的标签表项错误跨度是该表项 token；标签表未闭合时定位到左括号 `(`。非法字符、整数溢出、字符预算、`?` 和执行失败定位到对应单字符，长度为 1。证明末尾仍未闭合的整数前缀定位到前缀首字符；前缀被 `?` 或 `Z` 中断时定位到中断字符。
- include 进来的子源使用子源自己的 `source` 和本地字节偏移，不折算到包含它的文件。
- 最终栈错误（`EmptyFinalStack`、`ExtraFinalStack`、`GoalMismatch`）保留整条 `$p` 声明跨度。交互操作产生的声明级会话错误也保持原位置语义。
- CLI `session_context.action_index` 是请求动作列表中的下标，从 0 开始，与源文件偏移无关。

`code`、`message`、`outcome` 和资源预算语义不因定位而改变。定位仅在错误发生时重扫对应声明；它不重复施加加载限额，也不消耗证明执行或事件保留额度。回放本身仍受事件保留额度约束。

## 操作

表中“输入”不重复三项公共字段。`limits` 只接受额度表列出的整数字段；省略字段使用默认值。

| operation | 输入 | data 与作用 |
| --- | --- | --- |
| `load` | `entry`, `sources`, 可选 `limits` | `database_id`, `declaration_count`, `verified_count: 0`；解析源集合，不验证 `$p` |
| `verify` | `database_id`, 可选 `limits` | 顺序检查数据库；返回下述完整性与计数 |
| `list` | `database_id`, 可选 `limits` | `theorems`: label、decl_id、status、goal、proof；不会隐式验证 |
| `theorems` | `database_id`，可选 `query`, `offset`, `limit` | `theorems`: label、decl_id、status、goal；以及 total、offset，不含 proof |
| `rules` | `database_id`, `target_label`，可选 `query`, `typecode`, `offset`, `limit` | `rules`, `total`, `offset`；按可信目标上下文查找可用规则，不返回 proof |
| `rules_exact` | `database_id`、`target_label`、`labels: String[]` | `rules`、`missing`、`oversized` 和 `mandatory`。按标签精确取得可用规则，最多查询 32 个标签 |
| `create_goal` | `database_id`, `context_label`, `new_label`, `goal: String[]`，可选 `limits`、`include_report: Bool` | 新 `database_id`, `target_label`, `entry`, `sources`, `goal`, `active_hypotheses`, `disjoint`；`include_report: true` 时增加 `report`；创建继承上下文的独立未完成目标，不创建会话 |
| `start` | `database_id`, `target_label`, 可选 `limits` | `session_id`, `view`；从空栈开始重做现有 `$p` |
| `apply_label` | `session_id`, `label` | `event`, `view`；所有检查通过后原子提交 |
| `preview` | `session_id`, `label` | `event`, `view`；返回执行该步后的假想视图，不修改原会话 |
| `inspect` | `session_id` | `view`；只读快照 |
| `rewind` | `session_id`, `successful_step_count` | `view`；用相同执行器重放成功前缀 |
| `finish` | `session_id` | `view`；只有栈恰有一项且与目标逐 token 相等才完成 |
| `export` | `session_id`, `new_label` | `text`, `new_label`, `source_ids`；导出自足普通证明 |
| `replay` | `database_id`, `target_label`, 可选 `limits` | `view`, `events`, `mode: "replay"`；只读检查原证明 |
| `close_session` | `session_id` | 成功data为null；未知或已关闭句柄返回UnknownSession |
| `unload_database` | `database_id` | 成功data为null；活动会话存在时DatabaseInUse，未知句柄UnknownDatabase |
| `reset` | 无额外字段 | data 为 null；释放本实例全部数据库和会话句柄 |

`sources` 是 `{source_id: String, text: String}` 数组。源名是逻辑名字，不授予磁盘或网络访问权限。include 只在集合内解析；相对路径以包含文件所在逻辑目录为基准，规范化后同名源只处理第一次。

所有句柄只属于当前 dispatcher 实例。当前最多持有 16 个数据库，普通构造和修复会话合计最多 64 个。达到上限时返回资源诊断。`reset` 后旧句柄失效，宿主重建模块或终止 Worker 同样会丢弃上下文。

## 证明修复会话

以下操作通过同一个 schema 1 dispatcher 和 `stdio` 使用。修复会话从同一个可信目标前缀开始，拥有独立的栈、回退点和预算。

| 操作 | 输入 | 返回 |
| --- | --- | --- |
| `repair_start` | `database_id`、`target_label`，可选 `limits`、`initial_labels: String[]` 和 `mode` | 验证并应用初始动作后登记修复会话，返回下面的视图 |
| `repair_submit` | `repair_id`、`expected_round`、`base`、`labels: String[]` | 返回本轮结果和视图。基线可选 `current`，有检查点时也可选 `checkpoint` |
| `repair_try` | 搜索模式的 `repair_id`、`expected_round` 和 `candidates: [{base, labels}]` | 在同一轮上独立执行候选，最多提交一个结果并返回各候选的实际执行记录 |
| `repair_inspect` | `repair_id` | 只读检查视图、最近失败和剩余可操作状态 |
| `goal_plan` | 搜索或成对模式的 `repair_id` | 只读规划。返回 `candidates`、已实例化的 `subgoals`、终栈原因和规划计数 |
| `repair_export` | `repair_id`、`new_label` | 已完成的候选返回 `text`、`new_label`、`source_ids`，`outcome` 为 null |
| `repair_close` | `repair_id` | 释放修复句柄，`data` 为 null |

视图包含 `repair_id`、普通会话格式的 `view`、`state`、`next_round`、`checkpoint`、`failure`、`work_used`、`work_limit` 和 `stop_reason`。状态是 `open`、`candidate` 或 `exhausted`。轮次从 1 开始，检查点是该批开始前的成功步数。初始前缀、尝试（含失败）和回退重放合计最多 1,024 步。到达终态后，`next_round` 和 `checkpoint` 为 null。资源、工作量或轮次耗尽分别用 `resource_limit`、`work_limit`、`round_limit` 表示，重放异常用 `replay_failed`。

非法请求、不可用标签、旧轮次和无效检查点返回请求错误。默认线性模式最多两轮，每批最多 64 个标签。该模式下，合法提交在首个证明语义失败或证明确实完成时停止。证明语义失败时，`status` 仍为 `ok`，检查 `data.failure` 判断本轮状态。线性模式保留成功前缀，并在同一批推进后再失败时提供回退选项。只有当前栈恰剩目标时才产生 `candidate`，独立 C 检查由项目实验宿主执行。

`failure` 绑定失败当时的 `action_index`、`successful_step_count`、`rule` 和 `code`。必需假设不匹配和类型码不匹配给出假设、栈位及 `expected` 和 `actual`。栈深不足给出所需与实际深度。不交变量错误给出原变量对、替换后的变量对和 `reason`。每个 token 列表包含 `tokens`、`token_count` 和 `truncated`，最多显示 64 个 token，每个最多 256 ASCII 字节。精确复现应重放固定输入和动作前缀。

### 搜索模式

显式设置 `mode: "search"` 后使用 `repair_try` 提交。每会话最多四批，每批接受一或两个非空候选，标签总数最多 64。初始动作、每条实际尝试与重放共享 1,024 次执行器调用。所有候选的字段、基线和全部标签在执行前校验。若回退重放和至少一次新尝试无法同时计入额度，跳过该候选并保留其他候选的机会。

先选 `finish` 完成的候选并结束本轮。未完成时，先选有进展且整批合法的候选，再选推进后遇到语义失败的候选，同档按提交顺序。无可提交进展时保持原证明状态。只有提交未完成的进展才产生新的批前检查点，旧检查点在下一次合法提交后过期。候选的资源失败仅影响该候选。可信前缀重放异常时停止会话，记录 `replay_failed`。

- `current_stack`、`checkpoint_stack` 分别描述当前与回退栈。栈摘要包括原深度 `depth`、底部从 0 编号的首个可见位置 `start_index`、截断标志和 `entries`。最多显示顶部 8 项，每项最多 64 个 token，每个 token 最多 256 字节，单个摘要不超过 16 KiB。`checkpoint_stack` 在无检查点时为 null。搜索模式的 `view.stack` 由摘要投影，判断深度请使用 `current_stack.depth`。
- `finish_reason` 在证明未完成时给出 `EmptyFinalStack`、`ExtraFinalStack` 或 `GoalMismatch`。`selected_candidate` 为从 0 起算的提交索引，未提交时为 null。`attempts` 按请求顺序给出 `base`、`status`、`attempted`、`applied`、`replay_calls`、`failure`、`finish_reason` 和 `skip_reason`。未执行的候选将实际工作量记为 0。
- 宿主可通过所选基线与 `applied` 维护规范成功动作序列。选择 `checkpoint` 时先截断到提交前报告的检查点步数，再添加所选标签的已应用前缀。独立 C 仍由宿主验收导出的原生候选。

### 成对搜索模式

`repair_start` 可设 `mode: "paired_search"`，并提供 `selection: "progress" | "evidence"`、`path_limit: 1 | 2`。该模式的 `repair_try` 候选包含 `path_id`、`base` 和 `labels`。每轮接受 1 至 2 个非空候选，合计最多 64 条标签。两条候选来自同一个基线时，至少有一个不同的动作出现在两条序列的重叠部分。

`paths` 按最终顺序给出可用路径。每条包括 `path_id`、`successful_step_count`、`current_stack`、`checkpoint`、`checkpoint_stack`、`failure`、`failure_base` 和 `finish_reason`。`current_base_id` 与 `checkpoint_base_id` 供比较当前轮的基线。不同路径若指向同一成功标签前缀，其基线 ID 相同。只使用最近一次返回的路径 ID。`attempts` 额外记录 `path_id`、`base_id`、`result_path_id`、`evidence` 和 `rank`。`evidence` 区分已解决、重复、其他失败、不同实例、未尝试和无可比见证。证据与父路径关联，`failure_base` 指明失败发生的基线。

两条候选共享 1,024 次执行器调用。若预算足以让两条都开始，内核为第二条保留回退和一次新尝试所需的额度。首条完成时保存该结果，第二条有额度仍执行。完成时按提交顺序选择可导出的候选。未完成时按指定顺序保留不同的成功标签历史，最多 `path_limit` 条。全部预检完成后才改变轮次和预算。

`rules_exact` 复用动作执行时的上下文检查。目标、未来规则、失活假设和未知标签进入 `missing`。首条阻断的未验证前置定理位于验证因额度中止的位置或其后时，返回原资源诊断及 `resource_limit`。较早的未验证前置定理仍返回 `UnverifiedPrefix`。可见规则描述超出返回字节额度的标签进入 `oversized`。非空查询的 `mandatory` 为已请求的目标必需假设。空查询返回有界的目标必需假设标签。

### 目标导向规划

`goal_plan` 从目标匹配规则并按声明的必需假设顺序规划。它在当前栈和可取得完整状态的检查点上规划，共享 4,096 条不同规则、512 个不同子目标状态和 8 层递归上限。另有限制同规则匹配和同状态重访的工作量。候选最多两条，合计至多 64 个标签，触及标签上限时可能只返回续证的前缀。对检查点截断、找不到完整计划或触及搜索上限的情况，调用者可以继续使用已有状态。规划不调用证明执行器。候选须通过正式的 `repair_try` 和 `repair_export`，使用独立 C 验收的宿主还会检查冻结目标和上下文。 [文件 CLI 和 Web 用法](CLI.md#按目标生成证明候选)

搜索模式从空栈规划出跨批证明时，可以在当前修复句柄内暂存该序列。后续规划会逐项检查已受理标签是否仍是该序列的前缀。匹配时按剩余轮次、执行额度和每批 64 个标签的上限给出 `current` 续段，本次规划计数为 0。收紧栈、表达式或留存词项上限时走普通规划。关闭或重建修复句柄后，规划从已重放的当前状态重新开始。

## 定理摘要

`theorems` 不隐式验证。query 默认空串，按大小写敏感子串匹配标签或空格连接的结论。offset 默认 0，须非负；limit 默认 20，范围 0..100。按声明顺序返回，total 为筛选后的总数。limit 为 0 或 offset 越界时返回空数组。旧 list 的全量含 proof 输出不变。

## 规则查找、预览与新目标

`rules` 使用与 `start`/标签应用相同的上下文与信任检查；前缀中的 `$p` 须先验证。候选规则为活动 `$f/$e`、此前可见 `$a` 和此前 verified 的 `$p`。原目标、未来声明和非活动假设被排除；已结束作用域内声明的公理仍按其原有必要假设框架使用。

`query` 默认空串，按大小写敏感的子串匹配标签或以空格连接的结论；`typecode` 默认空串，否则精确匹配结论的第一个 token。`offset` 默认 0 且须非负；`limit` 默认 20，范围 0..100。`total` 是筛选后的总条数，规则按声明顺序返回。每条规则的字段为：

```json
{"label":"copy","kind":"$a","conclusion":["t","x"],"mandatory_hypotheses":[{"label":"vx","kind":"$f","expression":["t","x"]}],"disjoint":[]}
```

`mandatory_hypotheses` 保持原声明次序；假设自身直接入栈，该数组为空。`disjoint` 为变量名二元数组。结果没有 proof 数组或源文本。旧 `list` 返回 `proof`，`replay` 读取原证明。无参考证明的模型策略应使用 `theorems`、`rules` 与会话反馈。

`preview` 在私有会话副本上调用同一执行器。成功返回的 `view` 包含预计的新栈和成功步数；原会话的栈、日志、完成状态与额度都不变，错误同样不改变原会话。宿主可随后 `inspect` 比较当前状态，或显式 `apply_label` 真正提交。预览只检查这一步能否合法执行，不评估其对目标的帮助。

`create_goal` 的 `context_label` 必须是可开始构造的已有 `$p`。核心保留其原声明前缀、作用域、全部活动假设和 `$d`，以 `new_label $p ... $= ? $.` 替换原目标并关闭作用域。它排除原目标及全部后续声明，不插入新公理。新标签只能包含 ASCII 字母、数字、点、下划线或连字符，并不得与原数据库任何标签或数学符号冲突。目标不可为空，只能使用此前声明的常量和当前活动变量；解析器继续检查表达式/typecode 结构。

`include_report` 省略或为 false 时返回字段保持不变。为 true 时，`data.report` 返回本次创建过程中实际执行的验证报告，包含 `outcome`、`complete`、全部计数和 `diagnostics`；调用者可直接使用，无需为取得报告再验证一次。创建成功的外层 `outcome` 仍为 null、`diagnostics` 仍为空；报告为 incomplete、`complete: false`，表示新目标尚未证明。该选项只接受布尔值，其他类型返回 InputError。保存与恢复仍须重新验证。

`include_report` 自 0.8.0 起提供；0.7.1 及更早版本不支持该字段。

生成的独立数据库会重新解析并验证，只有前缀有效、恰有一个未完成目标时才登记新句柄。响应不含 `session_id`，须对返回的新 `database_id` 和 `target_label` 调用 `start`。`goal`、`active_hypotheses: {label, expression}[]` 与 `disjoint` 是新上下文的元数据；`entry` 和 `sources: {source_id, text}[]` 可供保存、下载和重新加载。

生成源保留此前可信定理的完整证明。进行无参考证明的生成或评测时，应只向策略提供目标、活动假设、规则元数据、`inspect` 视图和步骤反馈，避免通过源文件、`list` 或 `replay` 提供参考证明。解释、审查或复现已有证明的 agent 可以按任务需要读取这些内容。

完整 JavaScript 接入示例见 [examples/agent-client.mjs](../examples/agent-client.mjs)：

```sh
node examples/agent-client.mjs
```

示例实际执行正常构造、零操作预算后的重新验证、新目标 incomplete、错误步骤后的 inspect 与继续构造、预览和导出。所有数据库与会话句柄取自响应，finally 关闭两个会话并卸载两个数据库。失败步骤保持原状态；正常请求仍须读取 outcome，不能只判断 status。

持续的 shell 调用可使用 [JSONL stdio](CLI.md#持续-jsonl-请求)，与这里相同的 schema 1 请求直接从 stdin 输入。

## 读取验证结果

`verify.data` 包含 `complete`、`declaration_count`、`proof_count`、`verified_count`、`invalid_count`、`incomplete_count`、`not_checked_count`。只有本次范围完整检查且应验证的证明全部有效，才返回 outcome valid。`?` 是 incomplete；依赖未验证、无效或未完成证明的项不能升级为 verified。合法的纯声明数据库可返回 valid，此时 proof_count 为 0。

```json
{"schema_version":1,"request_id":"verify-1","operation":"verify","database_id":"db-1"}
```

不要硬编码示例句柄；实际应用从 load.data.database_id 取值。

## 会话与事件

`SessionView` 含 `target_label`、`goal: String[]`、`state: "open"|"complete"`、`mode: "construct"|"replay"`、`active_hypotheses: {label, expression}[]`、`successful_step_count`、`stack: String[][]`。栈的末项是栈顶。

`StepEvent` 含 `label`、必要假设标签 `hypotheses`、`substitutions: {variable, expression}[]`、`popped`、`pushed`、`result`。代换是同时代换；表达式是 token 数组，不能用视觉排版等价替代逐 token 相等。

`start` 固定目标原声明位置及活动作用域。允许活动 `$f/$e`、可见 `$a`、早于目标且 verified 的 `$p`；目标自身与未来标签被拒绝。目标之前存在未验证证明时不可开始。

失败的 apply 不改变栈、成功步数或日志。失败的 finish 保持会话可编辑。完成后想继续修改须显式 rewind 或重新 start。export 要求 complete 的构造会话与无冲突的新标签；它保留合法声明前缀及上下文，不把原目标或未来定理当作可用前提。replay 不产生可编辑会话句柄，也不把保存项冒充普通证明推导。

完整最小会话顺序为 `load → verify → start → apply_label("ax") → finish → export`，针对本页 mini.mm。每步使用前一步返回的真实句柄。

## 原生结构化 API

需要结果类型的 MoonBit 消费者可以导入 `AlexenderSokolov/moonmetamath/src/core`。主要签名为：

```moonbit
parse_sources(String, Array[(String, String)]) -> Result[MMDatabase, MMError]
parse_sources_with_limits(String, Array[(String, String)], Limits) -> Result[MMDatabase, MMError]
verify_database(MMDatabase, Limits) -> MMReport
start_proof(MMDatabase, String, Limits) -> Result[MMSession, MMError]
search_rules(MMDatabase, String, String, String, Int, Int) -> Result[MMRulePage, MMError]
create_goal(MMDatabase, String, String, Array[String], Limits) -> Result[MMCreatedGoal, MMError]
apply_label(MMSession, String) -> Result[MMStepEvent, MMError]
preview_label(MMSession, String) -> Result[(MMStepEvent, MMSessionView), MMError]
inspect_session(MMSession) -> MMSessionView
rewind(MMSession, Int) -> Result[MMSessionView, MMError]
finish(MMSession) -> Result[MMSessionView, MMError]
export_normal_proof(MMSession, String) -> Result[MMExport, MMError]
replay_proof(MMDatabase, String, Limits) -> Result[MMSession, MMError]
```

数据库、会话与声明字段保持私有。完整签名及公开结果字段以生成接口为准；对宿主集成优先使用稳定的 schema 1 dispatcher。

## 工作文件与恢复宿主

`web/notebook.mjs` 提供独立的异步保存恢复助手：

```js
const document = await createNotebook({ bundle: { entry, sources },
  target_label, actions, completed });
const restored = await restoreNotebook(document, isolatedRequest);
```

`createNotebook`、`restoreNotebook` 从该模块导入。工作文件严格包含 `schema_version: 1`、`entry`、`sources: [{source_id, text, sha256}]`、`target_label`、`actions: [{operation: "apply_label", label}]` 和布尔 `completed`；缺失或未知字段均拒绝。最多 128 MiB UTF-8 序列化数据和 10,000 个成功动作；源名需规范化、互不重复且不得逃出集合。撤回后只保存剩余成功前缀，不存 rewind/finish 动作、数据库/会话句柄、原始栈或内部可信状态。

恢复时先核对源文本 SHA-256，再在**新建且隔离**的核心/Worker 中执行 `load → verify → theorems → start → apply_label...`。`isolatedRequest` 是接收 `{operation, ...fields}` 并异步返回完整 schema 1 响应的函数；宿主补齐公共字段。verify 可报告 valid/incomplete/invalid；选定目标前缀是否可信仍由原生 start 决定。只有 `completed: true` 才额外调用 finish，且必须再次得到有效完成；完成状态以此次 finish 结果为准。返回 bundle、实际句柄、view、events、theorems、report 和 target。

调用者须在恢复全部成功后才采用返回的新内核，失败时保留当前工作。浏览器按此方式隔离候选 Worker；主动保存时至多 2 MiB 的文档另存本机上次保存，不自动上传，不自动持续保存。文件恢复和本机恢复均重新验证/重放。

工作台的「保存修复进度」下载 `{schema_version: 2, work, repair}`。其中 `work` 是修复前的 v1 手工前缀，`repair` 保存数据库和手工会话的准备额度、修复启动参数、实际受理的 `repair_try` 请求和末状态 SHA-256。导入时使用保存的额度在同一候选 Worker 中恢复前缀，再执行 `repair_start` 和原请求序列。账本、保留路径、检查点和确认的标签由重新执行得到，摘要一致才接续修复。普通工作文件和本机保存继续使用 v1。

## 额度与取消

load 对所有保留源执行 ASCII 与单文件大小检查，再累计总字节数。解析时 `$d` 展开的变量对累计受 max_operations 限制，计数跨 include 共享；证明验证使用独立的执行计数。二者分别适用同一配置值。

默认额度见 [COMPATIBILITY.md](COMPATIBILITY.md)。同步 `dispatch_json` 不接收可中断当前调用的 cancel 消息。Web 宿主使用 Worker.terminate() 真正取消；最后确认视图只读，继续需要重新加载或恢复此前保存的工作文件。保存恢复通过新内核重放，不恢复已终止 Worker 的内部状态。Node CLI 将操作放入 worker_threads，默认 120000 ms 截止及 512 MiB old-generation heap 限制；`--timeout-ms N` 可设为 1..300000，超时或 SIGINT 由宿主终止线程并以退出码 5 返回未完成。CLI 不自动保存会话或提供精细进度。

## CLI 退出码

| 码 | 意义 |
| --- | --- |
| 0 | 验证/完成通过，或纯查询成功 |
| 1 | 输入证明被拒绝 |
| 2 | 参数、编码、请求结构或声明结构错误 |
| 3 | 宿主 IO、不可访问源或缺少构建产物 |
| 4 | 未完成或不支持的结果；含最终栈未达目标 |
| 5 | 资源额度或取消 |

具体诊断仍须读取 JSON。CLI session 接受动作数组或 `{schema_version:1, actions:[...]}`，可执行 apply_label、rewind、finish；由宿主注入 session_id，执行后最终调用 finish。CLI export 默认使用 `moonmm-session-1`，可用 `--new-label` 指定新标签，不覆盖已有文件。`--max-operations` 显式传入本次 load、verify、start 或 replay；各阶段分别计数。参数详见 [CLI](CLI.md)。

## 跨版本兼容检查

保存格式保持schema 1，未知字段/未知动作/新版本仍明确拒绝。tests/fixtures/notebooks/v0.2.0固定保存由0.2.0原写入器产生的include、部分/完成、作用域和$d样例；新版本必须重放恢复并独立检查完成导出。将来改变格式时显式升版，不通过放宽严格动作校验来兼容。

## 大库使用

公开JSON字段及schema1工作文件不变。浏览器提供默认一千万和显式一亿操作额度；完整set的加载、验证、新目标及恢复前选择一亿。已有会话使用开始时的额度，更改后重新开始。工作文件仍不包含可信状态或limits字段，恢复采用当前显式配置并重新验证。

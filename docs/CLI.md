# CLI

发行包使用 Node.js 24。运行 `node bin/moonmetamath.mjs --help` 查看命令。默认输出 JSON，失败时也从 stdout 读取响应，再判断退出码。

## 文件命令

| 命令 | 用途 |
| --- | --- |
| `verify FILE` | 验证数据库，读取 outcome 和完整性计数 |
| `check-c EXPORTED.mm [--format json\|text] [--timeout-ms N]` | 用本机独立 Metamath C 检查导出文件，返回裁决和原始诊断 |
| `theorems FILE` | 分页查询标签、目标与状态，不验证证明、不返回原证明 |
| `rules FILE --theorem LABEL` | 验证后查询指定目标可用的规则 |
| `list FILE` | 旧全量查询，包含原证明 |
| `replay FILE --theorem LABEL` | 检查并回放原证明 |
| `session FILE --theorem LABEL --actions FILE` | 执行动作并检查完成，可追加导出 |
| `repair FILE --theorem LABEL --actions PLAN.json --export OUT.mm` | 试执行修复批次，完成后导出原生候选 |
| `repair FILE --theorem LABEL --goal-directed [--plan-only \| --export OUT.mm]` | 从空栈生成候选，可仅查看计划，或试执行并在完成后导出 |

```sh
node bin/moonmetamath.mjs theorems tests/fixtures/upstream/set-mm/demo0.mm --offset 0 --limit 1
node bin/moonmetamath.mjs rules tests/fixtures/upstream/set-mm/demo0.mm --theorem th1 --query tt --limit 1
node bin/moonmetamath.mjs session database.mm --theorem target --actions actions.json --export candidate.mm --new-label candidate
```

两种分页查询的 offset 默认 0，须为非负整数；limit 默认 20，范围 0..100。query 按标签或结论子串筛选，rules 还支持精确 typecode。查询结果中的 total 是筛选后的总数。rules 的前提可用性由核心检查；数据库中后续的未完成证明不会阻止合法目标前缀的查询。

公共选项为 `--format json|text`、`--root DIR`、`--timeout-ms N` 和 `--max-operations N`。include 默认限定在入口目录，可用 --root 指定源目录。默认操作预算为 10,000,000，超时为 120,000 ms，可设为 1..300000；各执行阶段分别使用操作预算。

session 的 --export 指定新文件，--new-label 指定新定理名；省略标签时沿用 moonmm-session-1。导出不会覆盖已有文件，处理以前导出的数据库时应使用未占用的标签。

## 动作失败与修正

动作文件接受数组或 `{ "schema_version": 1, "actions": [...] }`，支持 apply_label、rewind、finish，字段见 [API](API.md)。文件整体校验通过后才执行，末尾由宿主调用 finish。

session 返回错误时，原响应字段和退出码保持原义，另附 session_context：

| 字段 | 含义 |
| --- | --- |
| phase | validation、load、verify、start、action、finish 或 export |
| action_index | 失败输入动作的零基索引；不对应输入动作时为 null |
| successful_actions | 失败前成功执行的输入动作前缀，包含 rewind 和 finish |
| successful_action_count | 上述动作前缀长度 |
| view | 最近成功操作后的会话视图；尚未建立会话时为 null |

view.successful_step_count 是当前证明的步数。一次成功 rewind 会减少证明步数，但仍算一个已执行输入动作。失败步骤不改变会话，所以 view 可用于判断应如何修改动作。校验失败不执行有效前缀；硬超时或 Worker 崩溃时无法取得可靠会话快照，返回宿主错误。

例如，在 demo0.mm 的 th1 上依次执行 tt、missing-rule，第二个动作失败。实际响应中的相关字段如下（省略源定位和其余视图字段）：

```json
{
  "status": "error",
  "diagnostics": [
    {
      "code": "UnknownLabel",
      "message": "th1: Unknown proof label missing-rule"
    }
  ],
  "session_context": {
    "phase": "action",
    "action_index": 1,
    "successful_action_count": 1,
    "successful_actions": [
      {
        "operation": "apply_label",
        "label": "tt"
      }
    ],
    "view": {
      "state": "open",
      "successful_step_count": 1,
      "stack": [
        [
          "term",
          "t"
        ]
      ]
    }
  }
}
```

修正动作文件后重新运行 session。需要在同一会话中检查、修正和继续时，使用下面的 stdio 入口。

## 文件修复计划

```sh
node bin/moonmetamath.mjs repair database.mm --theorem target --actions plan.json --export candidate.mm --new-label repaired
```

假设 `axb` 压入 `t b`，`axa` 压入 `t a`，`rule` 消费 `t a` 并得到目标 `t c`。以下计划先让 `rule` 在 `t b` 上失败，再比较从当前栈继续和回退到批前空栈的结果。

```json
{
  "schema_version": 1,
  "initial_labels": [],
  "rounds": [
    {"candidates": [{"base": "current", "labels": ["axb", "rule"]}]},
    {"candidates": [
      {"base": "current", "labels": ["axa", "rule"]},
      {"base": "checkpoint", "labels": ["axa", "rule"]}
    ]}
  ]
}
```

`initial_labels` 可省略，默认为空数组。`schema_version` 若提供，必须为 1。宿主校验完整文件结构，再启用 schema 1 的搜索会话。最多四批，每批一至两个候选且合计最多 64 个标签。所有批次共享 1,024 次内核执行额度。只有内核当前提供检查点时才能选择 `checkpoint`。候选完成后停止执行后续批次。

`mode` 默认为 `search`。设为 `paired_search` 时，每个候选都要包含上一轮返回的 `path_id`。可指定 `selection: "progress" | "evidence"` 和 `path_limit: 1 | 2`。文件计划的默认值为 `progress` 和 2。成对搜索仍共享同一执行额度，路径各自保留检查点。可直接运行以下固定用例。 [成对计划](../examples/repair/paired-plan.json)

```sh
node bin/moonmetamath.mjs repair examples/repair/paired-workbench.mm --theorem target --actions examples/repair/paired-plan.json --export paired-candidate.mm --new-label paired-workbench-result
```

输出 `outcome: "candidate"` 表示原生内核已完成证明。指定导出路径后同时写出候选。`data.repair` 含选中候选、尝试、栈摘要与用量。导出后可另发起独立 C 检查。未完成退出 4，资源额度耗尽退出 5，两者都不写导出文件。导出默认使用新标签 `moonmm-repair-1`，已有文件不会被覆盖。 [导出后检查](#独立-c-检查)

成对计划可加 `--recover-overlap`。如果内核给出的基线 ID 相同，且一条序列是另一条序列的前缀，宿主只提交较长的一条。完全相同时采用候选 1。整批原始标签仍受 64 个动作上限约束，提交后的路径和规则由内核检查。JSON 中的 `recoveries` 记录发生恢复的轮次、原候选序号和基线 ID，索引从 0 开始。计划的后续轮次须引用单条提交后分配的路径 ID。例如原候选 2 单独提交后，新路径按实际候选 1 编号。

Web 工作台在「手动构造」中提供「开启修复」。从已经确认的动作前缀开始，每轮输入一至两份规则标签并选择基线。在「成对搜索」中，每份候选还可选择路径。工作台显示各路径的检查点、成功动作、剩余额度和证据复核结果，也显示实际执行的标签与从独有后备基线开始的尝试。可以为当前轮勾选候选重叠时改为执行一条。导出使用选中的原生候选，保存笔记使用当前采用路径的成功标签，恢复时由原生内核重新执行。「返回手动构造」回到开启修复前的手动会话。

## 按目标生成证明候选

普通文件 CLI 可以直接从理论文件与目标标签开始，无需动作文件或模型。

```sh
node bin/moonmetamath.mjs repair database.mm --theorem th --goal-directed --plan-only
node bin/moonmetamath.mjs repair database.mm --theorem th --goal-directed --export candidate.mm
```

`--plan-only` 只调用一次 `goal_plan`，有候选时输出 `outcome: "planned"` 并退出 0。省略该选项后，宿主用原生搜索会话试执行候选，并在仍可推进时继续规划，最多四轮。`data.planning.rounds` 保留每轮候选、必要前提和规划计数，以及发生试执行时的失败、选中项和累计用量。找不到候选时记录 `no_candidates`，试执行没有推进时记录 `no_progress`。耗尽轮次时可查看 `data.repair.stop_reason` 和各次尝试。未完成退出 4，执行资源耗尽退出 5。只有得到内核完成的候选并指定了 `--export` 才写出 `.mm`。

Web 选定定理后，在「手动构造 → 求证与修复」点击「生成候选」。已有证明动作时，从当前成功前缀或修复会话规划。候选会填入相应的路径、基线和标签框，可先查看或编辑，再点「试执行本轮候选」。当轮尝试可展开查看完整提交、实际执行的标签和失败信息。修复仍处于开放状态时可继续规划。完成后用原有的导出按钮下载 `.mm`。 [规划 API](API.md#目标导向规划)

## 独立 C 检查

导出自足 `.mm` 后运行以下命令。C 须报告读入至少一条 `$p` 并明确完成全部证明验证，检查才记为通过。

```sh
node bin/moonmetamath.mjs check-c candidate.mm --format text
```

默认 JSON 中，`data.status` 区分 `valid`、`invalid`、`incomplete`、`unsupported`、`timeout`、`resource_limit`、`cancelled`、`not_available`、`input_error` 和 `checker_error`。响应附有诊断、C 的标准输出与错误输出、以及可取得的输入和可执行文件 SHA-256。`referenceSource` 指项目固定的上游参考源码，实际运行的二进制由摘要标识。`--format text` 显示裁决、诊断、摘要和原始输出。退出码分别为通过 0、C 拒绝 1、参数错误 2、文件或检查器故障 3、未完成或输入格式不支持 4、超时、取消或资源限制 5。

Web 工作台有两个入口。

- **刚导出的证明。** 点击「下载 .mm」，再点击旁边的「独立 C 检查」，检查的是该次下载的原始字节。
- **本机已有的证明。** 在「检查本机证明」选择 `.mm`，再点「检查所选文件」。可以直接检查有效或无效的文件，当前数据库和证明会话无需切换。检查结束后保留结果并清空文件选择，可以重新选择已修改的同名文件。

两个入口都把原始字节交给同一个 Web Worker，在虚拟文件系统里运行官方 Metamath C WebAssembly。结果标明文件名和来源，可展开「C 检查器原始输出」。证明内容留在浏览器里。HTTPS 或 localhost 还显示证明及实际运行的 Wasm 的 SHA-256。

文件 CLI 使用 `.references/metamath-exe/metamath.exe`（Windows）或 `.references/metamath-exe/metamath`（其他平台）。源码树可用 `node scripts/fixtures.mjs fetch --profile october` 准备固定版本。解包后可将单独取得的官方可执行文件放入同一相对路径。两个入口接收不超过 64 MiB 的自足 ASCII `.mm`。包含实际 `$[ ... $]` 指令或官方 C 特殊 include 标记的文件须先导出为自足证明。普通注释中的 `$[` 可保留。默认限时 120 秒，输出合计最多 1 MiB。浏览器将文件读取和检查计入同一限时，Wasm 内存上限为 512 MiB，超时时终止已启动的检查线程。 [来源和许可](THIRD_PARTY.md#独立官方-c-检查器)

已准备固定 C 源文件并激活 Emscripten 4.0.23 后，可以构建静态站点。`dist/metamath-wasm/` 包含运行代码、Wasm、构建摘要和对应源码归档。部署时将 `artifacts/site/` 作为普通静态目录提供。

```sh
node scripts/build-c-wasm.mjs
node scripts/site.mjs
```

## 持续 JSONL 请求

```sh
node bin/moonmetamath.mjs stdio
```

进程启动后，可以直接输入这一行：

```json
{"schema_version":1,"request_id":"load-1","operation":"load","entry":"mini.mm","sources":[{"source_id":"mini.mm","text":"$c |- a $. ax $a |- a $. th $p |- a $= ax $."}]}
```

从响应 data.database_id 取得句柄，在同一进程继续发送 verify。下面的 `<database_id>` 须替换为刚收到的值：

```json
{"schema_version":1,"request_id":"verify-1","operation":"verify","database_id":"<database_id>"}
{"schema_version":1,"request_id":"start-1","operation":"start","database_id":"<database_id>","target_label":"th"}
```

start 返回 data.session_id。后续 preview、inspect、apply_label 使用该句柄；完成后 close_session，再 unload_database。保持 stdin/stdout 管道及进程存活，才能沿用这些句柄。

自动修复可在同一个 `stdio` 进程中用 `repair_start` 创建独立的 `repair_id`。默认模式使用 `repair_submit`。`search` 和 `paired_search` 使用 `repair_try`。成对搜索还需显式传入排序策略与路径上限。只有当响应提供检查点时，下一批才可选 `base: "checkpoint"`。完成后用 `repair_export` 导出候选、用 `repair_close` 释放会话。请求字段和有界失败详情见 [证明修复会话](API.md#证明修复会话)。

每个非空 UTF-8 行输入一个完整 schema 1 JSON 请求，stdout 返回一个 JSON 响应。保留返回的 database_id、session_id，用于同一进程中的后续请求。可调用 load、verify、theorems、rules、start、preview、inspect、apply_label、create_goal、finish、export、close_session、unload_database 等全部 [API 操作](API.md)。

请求中的 schema_version、request_id、operation 必须显式提供，宿主不补默认字段。请求错误和无效证明通过各自响应报告，随后仍可继续请求。空白行忽略，CRLF 可用，EOF 前最后一行无需换行；EOF 等待已读取请求处理完毕后正常退出。

文件输入示例：

```sh
node bin/moonmetamath.mjs stdio < requests.jsonl
```

PowerShell 可使用：

```powershell
Get-Content -Raw -Encoding utf8 requests.jsonl | node bin/moonmetamath.mjs stdio
```

stdio 仅接受 --timeout-ms 和 --max-line-bytes。默认每请求 120,000 ms，计时覆盖请求派发、Worker 中解析和执行；不包含等待用户输入或 stdout 消费者读取的时间。Worker old-generation heap 限额为 512 MiB，父进程输入缓冲另占内存。

默认单行传输上限为 256 MiB，可用 --max-line-bytes 显式设置 1..1,073,741,824 字节；LF 不计入，CR 计入。该额度约束编码后的 JSONL 行，源文本的 JSON 转义会增加体积。核心仍按 [资源额度](COMPATIBILITY.md) 检查源集合和证明。

超时、SIGINT 或行超限会终止 Worker，输出一次 resource_limit 或 cancelled 终态，退出码为 5，全部句柄失效。终态尽可能带当前 request_id 和 operation；尚未解析到标识或空闲时取消，两字段为空串。Worker 或 IO 故障退出 3。普通请求错误不会改变 stdio 的正常 EOF 退出码，调用者应逐条读取 status、outcome 和 diagnostics。

## 退出码

| 码 | 文件命令含义 |
| --- | --- |
| 0 | 验证或构造完成，或查询成功 |
| 1 | 证明被拒绝 |
| 2 | 参数、编码、请求或声明结构错误 |
| 3 | 文件 IO、缺少源或构建产物 |
| 4 | 未完成、不支持或最终栈未达目标 |
| 5 | 资源限制或取消 |

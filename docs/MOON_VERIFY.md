# MoonBit 模块的规约、探针和增量复验

从源码 checkout 使用 `scripts/moon-verify.mjs`，指定具有 `moon.mod` 或 `moon.mod.json` 的 MoonBit 模块。默认使用项目锁定的工具链和 JS 目标，也可用 `--target wasm-gc`。输出目录必须是新目录。四条命令都可以离线执行。

```sh
node scripts/moon-verify.mjs scan --project . --out artifacts/moon-verify-scan
node scripts/moon-verify.mjs propose --scan artifacts/moon-verify-scan --out artifacts/moon-verify-draft
node scripts/moon-verify.mjs verify --scan artifacts/moon-verify-scan --contracts examples/program-verification/moon-verify/metamath.json --out artifacts/moon-verify-result
node scripts/moon-verify.mjs replay artifacts/moon-verify-result --out artifacts/moon-verify-replay
```

| 命令 | 输入和行为 | 可检查的输出 |
| --- | --- | --- |
| `scan` | 把模块输入复制到 `source/`，在另一个副本运行 `moon check --frozen`、编译器符号索引和 `moon ide find-references`。引用按精确位置归属符号。互相递归的函数进入同一个强连通分量。默认检查全模块。`--focus FILE#SYMBOL` 只追踪所选函数和已识别的调用方。 | `scan.json` 保存源码摘要、包、函数签名和区间、调用位置、依赖图、强连通分量及覆盖状态。完整命令和诊断在 `compiler-evidence.json`。 |
| `propose` | 结合原函数和实际调用位置记录候选条件与检验入口。`--symbol FILE#SYMBOL` 指定函数。显式传入 `--with-model --codex-js PATH` 会使用已有的 `gpt-6.1-sol`、low 传输，向服务发送最多一段声明及六段有界调用点摘录。 | `proposal-input.json` 可审阅实际请求。`draft.json` 保存绑定的源码区间、草案状态和模型用量。模型派发及原始返回分别落盘。离线草案保留 `needs_expected_behavior`，可据源码和调用方填写预期结果。 |
| `verify` | 读取明确标记 `reviewed` 的规约文件。`--since RECEIPT` 沿旧图和新图的反向调用关系传播变更，删除的边仍可影响旧调用方。证据内容、文件级变更和上次未完成检验也参与选择。 | `result.json` 保存收据、源码、规约、运行工具副本的身份及逐条状态。检查包括固定探针、已登记的 Moon 测试和指定 `moon prove` 义务。 |
| `replay` | 校验源码、规约、归档脚本和当前工具链身份，在新目录重跑原来的检查。 | 新 `result.json` 给出 `reproduced` 或 `different`、原始和重放的检查结果。模型调用为零。 |

基线缺少目标后端、切换目标后端，或聚焦扫描的源码快照发生变化时，`verify --since` 重新执行全部已审阅规约。`impact.reasons` 分别记录 `baseline_target_missing`、`target_changed` 或 `source_changed_in_focused_scan`。

规约文件使用 `schema_version: 1`、`status: "reviewed"` 和 `contracts` 数组。每条规约包含唯一 `id`、`symbol`、调用条件 `rely`、承诺 `guarantee`、源码跨度 `evidence`、固定输入 `probes`、现有 `tests` 和 `proof`。证据跨度的 `line` 和 `end_line` 从 1 开始。固定探针的 `args` 和 `expected` 均使用文字表示，例如 `["1", "2", "3"]` 和 `"true"`。支持有界整数、布尔值、有限小数、可打印 ASCII 字符串和具有无参构造器的枚举参数。复杂状态场景在 `tests` 登记现有 MoonBit 测试的文件和准确名称。机器证明在 `proof` 指定 `package_dir` 与 `obligations`，例如 `can_append_tokens'vc`。须有成功的证明报告及对应 Why3 规约。

遇到函数值传递、语义引用缺失或无法可靠归属的位置，扫描将覆盖状态记为 `conservative`，复验选中全部相关规约并运行模块测试。`tested` 和 `proved` 分别表示实际测试通过和机器义务通过。固定输入得到不同结果时记录 `counterexample`、期望和可观察值。`not_proved`、`coverage_insufficient` 和 `tool_error` 有各自的状态。命令退出值 0 表示命令完成，1 表示发现固定反例或重放差异，2 表示诊断需要处理。

验证运行在冻结副本中。`verify` 仍会执行项目自己的 Moon 测试，适合对已经信任的模块使用。此前保存的草案需要核对其来源及语义，才能加入 `reviewed` 文件。

## 本地复验样例

| 样例 | 真实调用点和隔离变体 | 可复跑的检查 |
| --- | --- | --- |
| MoonMetamath | `bounded_substitute` 使用 `can_append_tokens`。把允许的 `<=` 改为 `<` 后，`(1, 2, 3)` 的准入结果由 `true` 变为 `false`。 | 固定边界、源码对应的 Why3 义务、隔离变体、重放和修正副本。 |
| MoonTrack | `TrackingStore::transition_run` 调用 `is_valid_transition`。变体允许 `Completed` 移动到 `Running`，固定调用与既有 `complete_run rejects already completed run` 测试同时检出。 | 已审阅规约、固定枚举输入、公共行为测试、隔离变体、重放和修正副本。 |
| 多包夹具 | 两个包定义同名函数，第三个包单独调用它们。两函数互相递归。删去一条跨包调用边只复验相关规约。 | 固定输入观测值差异、删边传播、函数值保守覆盖、归档篡改和越界探针拒绝。 |

```sh
node scripts/moon-verify-study.mjs --out artifacts/moon-verify-study
node --test tests/host/moon-verify.test.mjs
```

MoonMetamath 的 JSONL 规约、目标导向搜索和独立 C 验收另见 [程序验证](PROGRAM_VERIFICATION.md)。

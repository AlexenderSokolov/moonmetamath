# 证明代换与修复预算的程序验证

`dispatch → apply_label → proof_step → bounded_substitute` 这条实际调用链使用 `can_append_tokens` 判断是否还能追加 token。代换以原表达式的顺序处理 token，未绑定的 token 原样留下。输出长度等于上限时允许，超过上限时返回 `ResourceLimit`，失败前后的会话栈、成功步骤和事件保持一致。

## 运行验证

从项目根目录运行。普通测试使用项目锁定的 MoonBit 工具链和既有 Metamath C 参考检查器。正式证明操作另需 Z3，可用 `--z3 PATH` 或 `Z3PATH` 指定可执行文件，也可将 `z3` 放在 `PATH` 中。

```sh
node scripts/build.mjs
node --test tests/host/program-verification.test.mjs
node scripts/program-proof.mjs --out artifacts/program-proof-run
```

`examples/program-verification/token-limit.mm` 提供固定输入。公共 JSON 接口执行 `seed, dup`：

| `max_expression_tokens` | 执行结果 |
| --- | --- |
| `2` | `dup` 返回 `ResourceLimit`，保持栈 `[["t", "a"]]` 和 1 个成功步骤。白盒测试还核对事件、留存 token 计数和已保存表达式。 |
| `3` | `dup` 生成 `t a a`，`finish` 成功。导出的同一目标交 Metamath C 验收。 |

白盒测试另以直接平铺作参考，覆盖未绑定、空代换和多 token 代换。正式证明针对生产代码里的 `can_append_tokens`：在 `0 ≤ used ≤ limit`、`0 ≤ additional` 下，函数返回真当且仅当数学整数意义下 `used + additional ≤ limit`。生产实现比较 `additional` 和 `limit - used`。在前置条件内，减法有界，无需在运行时执行可能溢出的加法。代换顺序和失败时的状态由执行测试核验。

## 修复会话的工作量与状态

| 生产调用点 | 调用条件与承诺 | 验证方式 |
| --- | --- | --- |
| `proof_step → bounded_substitute → can_append_tokens` | 已用长度在上限内，追加长度非负。保持拼接顺序，恰达上限仍允许，超限保留调用前的证明状态。 | 长度准入有机器证明。顺序、原栈与事件由公共入口及白盒用例核验。 |
| `repair_try → 候选执行或回退重放 → charge_work` | 先检查剩余额度，再给每次实际执行收费。候选走错或未选中时仍计实耗。 | `can_append_tokens` 证明准入条件。`charge_work` 在 `0 ≤ used ≤ limit`、`0 ≤ amount ≤ limit − used` 下证明结果为 `used + amount`，且仍在 `[used, limit]` 内。测试核对实际调用与计数。 |
| `repair_try → 标签预检 → 临时会话 → 选中状态` | 目标上下文固定，验证全部标签后再执行。原始状态与试验隔离，只有选中的证明状态可以提交。 | JSONL 测试核对同基线分支、旧轮次、无效标签、失败证据、回退后成功动作和栈。 |
| `try_paired_repair → paired_checkpoint → run_repair_candidate` | 每条候选使用轮前已保留的父路径和可见规则。检查点属于父路径。两条候选的试执行与重放共享收费。规划和拒绝过期轮次均保持会话状态。 | 公共 JSONL 规划从第二条路径的检查点续证。携带第 2 轮提交当前候选收到 `InvalidRepairRound`，`repair_inspect` 保持第 3 轮、已计 5 步及原路径状态。改用第 3 轮提交同组候选后累计 9 步。文件 CLI 走单路径流程，两种导出字节相同并分别由独立 C 检查。 |
| `rules_exact → exact_rules_json → checked_label` | 目标位于可信前缀，批次最多 32 个标签。活动假设和当前可用的声明沿用执行器的可见性条件。 | 闭域假设、未来规则、自己的目标和未验证声明用固定 JSON 请求检查。宿主另测标签出现在观测和动作白名单中。 |
| `goal_plan → goal_plan_json → find_goal_proof` | 当前状态与检查点来自同一固定目标。规划保持会话状态，构造出的子证明按必需假设顺序提交给生产执行器。 | 固定目标通过 `goal_plan` 得到 `seed, dup`。规划前后会话相同，普通执行、导出和独立 C 接收相同的目标表达式。 |

搜索模式要同时付得起检查点重放和至少一次新尝试。普通修复模式允许仅重放就恰好用尽预算。这两种边界分别由各自的入口测试固定。证明义务覆盖算术，重放忠实性和状态隔离由执行测试核验。

## 证明记录

脚本在新产物目录保存 `result.json`、原始诊断、工具版本、Why3 配置和 proof report。它还复制生产函数到隔离模块，把实现中的 `≤` 改成 `<`，保留原规约，再运行 `moon prove` 和固定边界用例。边界用例让已编译的变体实际接收 `used = 1`、`additional = 2`、`limit = 3`，记录其返回 `false`。运行时见证使用预先固定的输入。若求解器只报告未证，`result.json` 会保留实际失败分类。

`inputs_sha256` 将记录绑定到生产调用路径、规约、工具链锁和用例。输入在验证期间变化时，记录状态为 `stale`。机器证明报告和固定程序重放的见证分别留存。

## 变更影响与规约演化

传入 `--since 上次的result.json` 会重新构建并运行受影响规约的回归。锁定的 `moon check --frozen` 生成语义索引。随后用 `moon ide find-references` 取得代换、收费和路径保留相关符号的实际调用位置，并用 `moon ide outline` 把引用归属到所在函数。记录保存函数摘要、引用位置和从变更点到规约入口的调用链。新旧调用边都参与影响传播，删除调用位置时仍会检查旧调用方。

函数体外的更改及宿主、规约或测试文件继续按文件依赖匹配。旧记录没有调用图时也按文件依赖匹配。若工具无法提取语义引用，记录 `conservative_checks` 和原始日志，执行已登记生产规约的全部相关检查。锁定工具链按包证明两个算术义务。其他 MoonBit 模块可用 [通用验证工具](MOON_VERIFY.md) 采集调用图、评审规约、运行探针和重放归档。

| 隔离变更 | 受影响规约 | 公共输入的负向检验 |
| --- | --- | --- |
| 长度比较改成严格小于 | 代换、修复、成对搜索、目标规划 | 上限为 3 时，`seed, dup` 无法产生长度恰为 3 的栈表达式。 |
| 收费少计一次 | 修复、成对搜索 | 成对候选首轮执行三步，但共享收费少于三步。 |
| 读取第一条路径的检查点来执行第二条 | 成对搜索 | 第二条回退深度错误，无法完成同一目标。 |
| 移除 `try_paired_repair` 的轮次比较 | 成对搜索 | 使用当前有效候选提交过期轮次，变体接受了应返回 `InvalidRepairRound` 的请求。 |

用下述命令复验单路径到成对搜索的规约演化。它在新产物目录冻结所需 MoonBit 源码、宿主入口和用例，基线与各变体均从同一份源码独立构建。各变体必须由约定的公共输入检出。原始 C 输出、变体诊断和调用影响记录一同保留。

```sh
node scripts/program-verification-evolution.mjs --out artifacts/program-contract-evolution
```

Windows 验收使用 Z3 4.15.3。官方 `z3-4.15.3-x64-win.zip` 的 SHA-256 为 `5091684243e7d7cd57da81991d27ee50aa97333757e53d42d0fc1b7429c99408`。脚本可识别项目缓存 `.references/proof-z3-4.15.3/z3-4.15.3-x64-win/bin/z3.exe`，不用改全局环境。若受限环境的 Why3 子进程报 `high failure`，查看保存的诊断，再用本机可启动该子进程的命令环境重跑。 [Z3 官方发行](https://github.com/Z3Prover/z3/releases/tag/z3-4.15.3)

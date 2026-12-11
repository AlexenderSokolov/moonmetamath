# MoonMetamath 实现与复用卡片

## 2026-12-11 NF 求证归因与跨批续证

- `src/core/goal_search.mbt` 在结论匹配和语法求证中按括号层级筛常量。只有所有代换都受原有平衡约束时才启用层级筛选。保留了半开区间和可跨层的代换。真实 CLI 与固定 C 的新独立 12 道 NF 从 4/12 到 5/12，新增 `eqeq2d` 17 步。此前主面板 12/12 和旧八题 5/8 保持。
- `goal_plan` 在搜索模式的修复句柄内暂存空栈找到的完整长证明。逐标签核对受理前缀后分批给出余段，执行仍由 `repair_try` 收费和检查。相同栈但不同标签会走普通规划，重建句柄会重新求证。`hol-pm2-21` 和 `hol-alrimiv` 均复用其余段，第二轮规划计数为 0。
- 用户要求定位十道无候选的 NF 题并用没见过的题验收。六条参考路径在代换补全时缺项。隔离的一跳提序使旧题退回 11/12，等价式补全在六道适用题的独立对照里从 2/6 降至 0/6，两个策略留在实验目录。逐题和复跑入口为工作区 `.work/moonmetamath-improvements-20261210/goal-diagnosis/nf-followup-20261211/README.md`。

## 2026-12-11 HOL 语法与类型义务

- `src/core/goal_match.mbt` 和 `goal_search.mbt` 在同一语法目标的普通规则均失败后，有界尝试相邻变量的额外切分。类型证明和 `$d` 通过才保留切分。局部截断不缓存为已穷尽。39 和 57 次匹配的回归覆盖原分割和后声明语法规则。
- `src/core/goal_hop.mbt` 在原深度边界用活动类型假设闭合同端点判断。`goal_typed_definitions.mbt` 用可见定义、真实类型证明和精确上下文，从同一绑定数组补入至多两个有证据的词项。等式已知而类型待证时，备选仍可在后续重新枚举。
- 用户批准逐题实施并在现有预算内验收。真实文件 CLI 和固定 C `9898f5d1` 的最终主面板 12/12，旧对照 2/8 → 5/8。新增 `hol-hbl1`、`hol-isfree`、`hol-alrimiv` 分别执行 54、42、111 步。NF 排序在旧题中找回三个证明，独立的 12 道 NF 题仍通过相同的 2 道，排序补丁留在实验目录。复现入口为工作区 `.work/moonmetamath-improvements-20261210/goal-diagnosis/transfer-20261211/README.md`。

## 2026-12-10 原生空栈求证

- 沿用 schema 1 的只读规划、尝试和导出流程。按序常量预筛减少无效匹配。有证据的前向派生事实用于补全共享变量，活动假设、实际栈与原有定义先参与匹配。消费规则的 `$d` 在补全时检查，冲突代换不占绑定槽。
- 内核优先尝试有短闭式事实支撑的根分支、有一跳证明支撑的内层备选，以及 HOL 的可见定义和反身义务。新增计算从原有额度扣除并保留普通搜索的余量。局部截断的备选和失败不进入缓存，已经构造的证明可以复用。空检查点的完整证明只有在前 64 个标签与当前已受理前缀逐项一致时，才将余段交给当前栈续证。
- 用户批准的《MoonMetamath 原生空栈求证改进计划》以 `20b7b05` 为基线。真实文件 CLI 的冻结主面板从 8/12 提到 12/12，留出维持原有 2/8，均核对冻结声明上下文和固定 Metamath C `9898f5d1`。HOL 从空栈按 64+11 步续成，第二轮规划用满 1,536 次访问和 131,072 次匹配。复跑入口及逐题证据在工作区 `.work/moonmetamath-improvements-20261210/goal-diagnosis/IMPLEMENTATION.md`。模型调用为 0，正式四组停在资格门槛。

## 2026-12-10 判定修复与断点恢复

- **复验和资源诊断。** `scripts/moon-verify-graph.mjs` 在切换目标、旧记录缺目标或聚焦图遇到源码变更时重验全部规约。以跨包返回值 3→4 和 JS→wasm-gc 两条实际 CLI 用例复验。内核记录验证遇到资源上限的声明及诊断，目标入口按实际挡住它的首条前证判定，供文件 CLI 统一返回额度退出码。
- **独立 C。** `web/c-proof-input.mjs` 和 `web/c-verdict.mjs` 由 Node 和 Web 共用。普通注释和 C 的 include 指令分别处理，末行格式提示留在原始输出。相同候选通过固定源 `9898f5d1` 的 Windows 与 Ubuntu 原生检查器。
- **浏览器恢复。** `web/notebook.mjs` 的 v2 工作文件保存源和手工前缀、三项操作预算、受理轮次及末状态摘要。候选 Worker 重建状态并验证摘要后切换。浏览器回归从独有次路径续证，恢复与不中断的导出字节一致，独立 C 接受。协议与 v1 兼容入口见 [工作文件](../docs/API.md#工作文件与恢复宿主)。
- **组合规约。** `pathIsolationWorkload` 在最后一轮前插入只读规划与过期轮次，拒绝后会话一致，后续证明计费 9 次。隔离变体故意移除轮号比较，同一入口检出错误。复验用 `node scripts/check.mjs`、`node scripts/browser-check.mjs` 及 `node scripts/program-verification-evolution.mjs --out <新目录>`。

本地候选来自用户在 2026-12-10 批准的 MoonMetamath 完善计划。困难面板的原生 8/12 和八条定向控制记录分别保留，复现材料在工作区 `.work/moonmetamath-improvements-20261210/research/`。

## 2026-12-02 0.9.3 核心热路径、目标规划与困难 HOL／NF 修复

- **关键架构经验（大库内存边界）**：在 `MMDecl`（`set.mm` 共 254,647 条声明）上常驻活动假设／不交变量哈希表会导致 512 MiB 甚至 2 GiB 下加载 OOM。改为在 `MMSession` 上惰性构建、`verify_database` 内以单槽 `physical_equal` 跨定理复用、解析器在 `$}` 退出作用域时直接恢复入栈前保存的父不可变快照数组，并共享空数组常量，兼顾 `O(1)` 查表与低驻留堆（`set.mm` 512 MiB `verify` 3/3 通过 48,097/48,097，中位总耗时 10.622 s，中位峰值 RSS 726,584 KiB）。
- **目标导向规划（`src/core/goal_search.mbt`）**：针对多类型 HOL 语料新增上下文词项优先绑定（目标与 `$e` 出现变量 → 0 元常量与短平衡子项 → 受限兜底 `$f`）、有界 1 前提收缩／类型提取前向消去闭包（严格限制 192 展开与 64 状态以免饿死主搜索）及 `goal_alternatives` 相同前提签名去重；困难 HOL／NF 12 题面板离线解出率由 3/12 升至 8/12（HOL 0/6 → 5/6），`hol.mm` 151 题解出 57 题且零失败步。
- **工程与前端复用**：拆分 `web/worker-client.mjs`、统一 `bin/experiment-common.mjs`、为 `--solve` 冻结 `--rule-profile`（含 `multi-typed-recent-8`），并在 Web 规划区通过 `rules_exact` 实现精确规则检视与候选 1 填入。独立 diff 审查发现的 2 项重要边界与 7 项细节问题已全部修闭。真实 Codex CLI 8 次有界调用中 `hol-syldan` 与 `nf-pm2-61iii` 首轮通过独立 Metamath C 核验与零模型 `--rejudge`，`hol-pm2-21` 在 3 轮内未完成（保留真实负结果）。

## 2026-11-28 静态 Web 的 Metamath C 检查

从锁定的 `metamath-exe` C 源码用 Emscripten 4.0.23 编译批处理程序。Web Worker 通过虚拟文件系统读取与下载共用的证明字节，复用原生检查器的裁决解析。静态站点将 Wasm、加载文件、构建摘要和对应源码一同交付。此次已生成 550,499 字节的 Wasm，并构建到 `artifacts/static-c-wasm-20261128/`。完成了源码审查和产物摘要核对，浏览器运行、证明用例和模型评测均未执行。 [构建与用法](../docs/CLI.md#独立-c-检查)

## 2026-11-28 重叠候选的单条提交

`nf/impbida` 的历史回复包含同一基线上的前缀和扩展。严格合同在内核前拒绝了整批，单独提交原较长候选的历史复放已获 C 接受。复放记录保存在工作区的 `.work/moonmetamath-witness-harder-20261128/impbida-counterfactual/`。文件 CLI、Web 和单题模型求证的源码新增显式恢复入口。恢复凭据留在宿主，内核接收正常的单条候选，评测仍用严格合同。Web 按轮前基线 ID 标记后备路径的实际续证。此次源码修改未执行测试。 [入口](../docs/CLI.md#文件修复计划)

## 2026-11-28 定向重试和正式见证评测

- 旧面板在参考续证之外注入失败，且校验允许两条候选都跳过原义务。新面板从确实需要的规则构造失败，离线核对动作窗口、可比重试、换选、次路径续证和独立 C。模型首轮分别提交探索与重试，执行计数区分写出规则、真正到达和可比义务。
- 六题试跑 22/24 由 C 接受，18 次真实派发。以独有执行基线核对次路径，排除共享检查点别名后仍有两题达标。正式 12 道 NF 定理采用三次配对、四组。进展单路径 30/36，证据单路径与两个双路径组各 35/36，77 次真实派发。比较仅覆盖预检通过的面板。
- 预检运行入口与锁定策略见 [评测文档](../docs/AI_EXPERIMENT.md)。原始用量、选步和重判存放在工作区的 `.work/moonmetamath-witness-20261128/`。

## 2026-11-28 目标导向求证与 MoonBit 模块验证

- 规则 `rules_exact` 复用生产执行器的上下文检查。离线复判早期被窗宽挡住的 27 份模型回复，全部补回已观察标签并进入执行。该批动作完成证明数为 0。
- `goal_plan` 按必需假设顺序展开栈子目标。冻结的开发题 4/12、首次留出题 3/8 由独立 C 接受，两组均覆盖 HOL 与 NF。生产执行器继续收费并完整校验候选。
- `--solve`、`--repair` 和成对试验保存运行版本。恢复复用已提交回复，重判绑定输入及 C。三种产品入口共用成对搜索状态与导出。 [命令与预算](../docs/AI_EXPERIMENT.md) · [协议](../docs/API.md)
- 固定模型空栈试跑增强组 6/8、基线 0/8，各 20 次真实派发。见证试跑的 30 次派发覆盖 24 个单元，6 题使用次路径，可比义务与 C 通过数均为 0。六个首轮观测中有四个缺少合法的失败规则。随后把保留路径的失败规则加入精确查询，六个固定失败均可重放。正式四组对照须通过见证门槛后开启。
- 同一个 MoonBit 验证 CLI 通过 MoonMetamath、MoonTrack 和多包夹具验收。当前代换预算由 Why3 证明，边界变体由固定探针检出。公开源码模型草案分别覆盖 MoonMetamath 的标签边界及 MoonTrack 的状态迁移。 [规约与验证](../docs/PROGRAM_VERIFICATION.md) · [通用工具](../docs/MOON_VERIFY.md)

## 2026-11-27 成对搜索、证据排序与跨轮路径

依据本轮用户批准的《MoonMetamath 双候选求证、证据排序与跨轮保留》。`paired_search` 让两条候选共享真实工作量，按实际成功标签前缀识别同一基线。`selection` 在原进展与复核后证据之间切换，`path_limit` 决定跨轮保留数。真实 JSONL 用例验证首条完成后仍运行第二条，并验证第二路径从自己的检查点续成 C 有效候选。`--solve-cohort` 原子保存宿主、内核和检查器，离线可逐轮还原。

- 双候选诊断的三组分别取得 0/4、0/4、4/4 条达到实际分歧的成对回复。正式 144 项实发 258 次，按组内计 318 次到达分歧，99 轮使用次路径。四组各 0/36，636 条尝试没有可比较证据。27 次不可用标签拒绝都只涉及固定前缀中可见但未进入本轮窗口的规则。严格重放 144 项与 180 个配对逐项一致，模型调用 0。
- 依赖拓扑离线复核 `hol/beta` 和 `nf/3jao`，两条展开证明由独立 C 接受，各完成 8 次删项。语义调用图提取 43 个生产函数、74 处调用引用。Z3 证明两项预算义务。规约演化的三个变异分别检出了边界、收费和检查点隔离违例。
- [实现和入口](../docs/REPAIR_SEARCH.md#成对搜索排序与保留路径)。运行索引、逐题结果和重放证据在工作区 `../.work/moonmetamath-paired-20261127/README.md`。

## 2026-11-26 完善跨轮反馈与未知目标求证

本轮依据用户批准的《五个参考项目的机制吸收核对与实施顺序》。模型输入绑定原生候选的基线、执行标签与失败归属。评测共用可见边界，增强反馈组额外获得检查点栈与最终栈诊断。启动时原子发布语料与声明。旧 144 项用匹配的宿主、JS 内核与 C 检查器快照完成严格重判。

- 冻结 `hol/eqtri` 验证第二候选恢复进展、下一轮完成以及严格重判，独立 C 接受。CLI、Chromium 和中断恢复回归通过。未知模型耗时按覆盖次数记录。
- 代换与修复共享准入义务，收费变更只选修复规约。新的依赖复验记录包括生产算术证明、MoonBit 白盒与 Node 公共入口。
- `--solve` 从目标与可信前缀出发。规则查询窗口和最终允许的标签都留痕。锁定 `nf/luk-2` 共有 1,432 条可见规则，直接策略与真实模型均找到两步证明，独立 C 接受。这个用例使用可见的早期等价规则，复杂目标的成功率看冻结四组对照。
- 真实模型四组通过数依次为 32/36、33/36、33/36、36/36。严格重判逐项一致。增强反馈在 `hol/con2d` 重复带来通过，在六道留出题的同候选上限对照中没有增加 C 通过数。允许双候选的组没有一轮提交两条，双分支实耗与收益仅有确定性用例的功能证据。实验维持显式启用。
- 源码入口见 [评测和求证](../docs/AI_EXPERIMENT.md)。本地取证、锁定版本、恢复命令和真实逐题对照的状态见 `../.work/moonmetamath-repair-search-20261126/FOLLOWUP.md`。

## 2026-11-26 隔离候选与可恢复评测

本轮落实用户确认的《MoonMetamath 架构图、执行拓扑与实现对照》。[架构与对照](../docs/REPAIR_SEARCH.md) 记录五个上游版本和实际复用点。[修复协议](../docs/API.md#搜索模式) 中的 `repair_try` 复用生产执行器，从同轮基线隔离试验，按实耗计费，最多提交一个状态。CLI 和 Web 调用同一协议。当前栈、批前栈和单个失败的栈位各有明确含义。

- Node 的派发、回复、执行及 C 凭据按试验轮次落盘。实际子进程中断回归覆盖模型发送前后、回复保存后和 C 完成后。无法确认模型退出时停止派发，重判目录不接受实时恢复。搜索候选须收到 C 的完整证明通过提示。
- 锁定 6 道诊断题和 6 道新留出题，每题 3 次、4 组。固定续证在四组各 36/36 通过独立 C，重判 144/144 一致，模型调用 0。旧 12 题四组重判 7/12、8/12、12/12、12/12，旧 10 题 10/10。固定动作验收支持可用性，模型选步效果留待显式实测。
- [生产规约](../docs/PROGRAM_VERIFICATION.md)中 `can_append_tokens` 和 `charge_work` 两项机器义务通过。代换边界变体在隔离运行中复现差异。回退忠实性、分支独立性与实际工作量由 JSONL 用例验证。
- CLI 和真实 `stdio` 产出字节相同的候选，独立 C 接受。Chromium 24 项通过，两份实际浏览器下载分别通过独立 C。下游 workspace 的 JS 和 wasm-gc 路径通过。同设置下基线和候选各三次验完 48,097 条，资源记录见 [大库回归](../docs/PERFORMANCE.md#候选修复的完整库回归)。原始记录入口在 `../.work/moonmetamath-repair-search-20261126/README.md`。
- 项目主检查通过 JS、wasm-gc 各 153 项、Node 宿主 145 项和外部样例 79 项。便携包另在解压目录测试文件修复命令与真实 `stdio`。

## 2026-11-26 原生证明修复与生产代换规约

本轮执行用户在 Codex 对话中明确批准的《MoonMetamath 原生修复与 MoonBit 程序验证方案》。修复逻辑在 `src/core/repair.mbt`，协议在 `src/core/repair_wire.mbt`。独立句柄复用同一证明执行器与可信目标前缀。失败证据只在交互修复时采集。回退重放实际步数由修复会话累计，不能用重建后的普通会话操作数代替。Node 宿主负责模型传输、证据记录与独立 C 复判。

- [实验入口](../docs/AI_EXPERIMENT.md#opt-in-native-proof-repair)与[锁定任务](../examples/repair/README.md)。`--repair` 四组离线结果为 8/12、8/12、12/12、12/12，原十题 10/10。`--rejudge` 重跑 58 项并重新判定候选，结果一致。原始证据在 `artifacts/repair-factorial-receipt-final/summary.json` 和 `artifacts/repair-rejudge-receipt-final/summary.json`。固定动作对照说明此批用例的回退收益，未运行真实模型。
- [程序验证](../docs/PROGRAM_VERIFICATION.md)中的 `can_append_tokens` 被真实代换代码调用。锁定 MoonBit 与 Z3 通过该长度判断的证明义务，变异版未获证明，隔离运行在等于上限处检出违例。代换顺序和错误后的状态由执行测试支持。原始记录在 `artifacts/program-proof/acceptance-final/result.json`。
- [大库验收](../docs/PERFORMANCE.md)使用固定 set.mm、512 MiB old-space、显式 100m 操作。新旧各三次验完 48,097 条，默认预算另跑一遍，核对了精确未检查数量。原始对照在 `artifacts/repair-implementation/`。
- 本地验收通过 JS 与 wasm-gc 各 153 项、Node 宿主 128 项和外部样例 79 项。Chromium 23 项通过，下载的证明由 C 判为有效。下游双后端各运行 80 次会话复用，解压后的便携包另通过修复 JSONL 调用。主检查、浏览器收据和本地便携包都在 `artifacts/repair-implementation/`。

## 2026-11-04：报告复用与定理分页本地完成

用户明确要求连续完成 T5/T6/T7，由 Codex 实施并整合。基于既有性能 runner 增加 interaction 与 legacy/included 报告策略；私有 create_goal_with_report 保留本次实际验证报告，公开 create_goal 签名不变，wire 通过 include_report 显式启用。Web 使用该报告，保存恢复仍执行验证；坏报告先校验再替换状态，失败释放候选库。MMDatabase 的私有 theorem_indices 在成功解析后精确分配，只存真实声明位置；空查询使用索引，状态即时读取，非空查询保持原语义。

最终引擎 619affad…，核心双后端各 151、宿主 117、fixtures 79、含完整 set.mm 的浏览器 24 项及大库导出官方 C 验证通过。set 新目标调用链三次中位数 19.30→10.98 秒，T7 独立全页收集 1.53→0.187 秒；hol 查询未达效果目标。初始组合的 512 MiB 总耗时 +45.13% 保留；精确分配候选的新一对为 +12.60%、RSS +4264 KiB，均在原门槛内，但两轮差异未建立因果解释。

0.8.0 已完成发布，源码5ac466d、CI41821337175。双平台、Mooncakes新选项消费者、实际Release下载、公网24项及13个资产字节比对通过；下载包在512 MiB Worker下用31请求完成48097条证明，公网大库导出独立C valid。开发验收入口为 artifacts/proof-diagnostics-large-library/20261104-t5-t7/HANDOFF.md 与 result.json，完整比较在 docs/PERFORMANCE.md，40个逐样本摘要随 benchmarks/results/v0.8.0.json 分发。用户授权覆盖三项连续执行及计划中的2048 MiB interaction，随后明确授权提交、推送、发布和线上验收；verify 的512 MiB门槛保持。发布结果为 artifacts/publication-v08/publication.json。

## 2026-11-04：证明错误按需定位与资源恢复

Claude Code / DeepSeek 实施，Codex 审查整合。首次为每个 proof token 保留偏移数组，导致锁定 set.mm 在 512 MiB old-space 下加载 OOM；失败候选保留于 artifacts/proof-diagnostics-large-library/20261103-145935。恢复方案使用 src/core/lexer.mbt 的私有有界游标和 proof_location.mbt：错误时从声明起点扫描到指定 proof 索引，同时得到行列；成功路径不保留位置数组。诊断重扫复用已加载源，独立于会话词法额度，不消耗执行或事件保留预算。

恢复候选在原预算下完成 48,097 / 48,097，峰值 RSS 726,244 KiB，基线 726,856 KiB；每侧仅一次，支持本次资源验收，不支持稳定提速结论。Codex 补齐缺源、文本不一致、截断声明、预算状态和 proof 体内注释组合测试；定位 JS/wasm-gc 各 65 项、网页 21 项通过，真实下载经官方 C 判为 valid。核心执行器未因审查而改动，运行时 SHA256 仍为 34b50385155b2f2e282fed4fd1c4bfeb238ebe2e340f57051e4d1a968ada3725。

0.7.1 已完成发布和线上验收，源码 7ac4de0、CI 41778108583。最终核心双后端各 145 项、宿主 101 项、外部样例 79 项、公网浏览器 21 项通过；13 个公网资产与准确 CI 制品相同，实际 Release 下载包及 Mooncakes 消费者通过。首轮 CI 的固定空文件 HTTP 501 通过 Git 空 blob 身份恢复解决，原内容校验保留。Mooncakes 使用准确提交的独立源码快照发布，避免工作树用户改动进入包；父仓库忽略规则和沙箱临时路径导致的本地失败保留于 artifacts/publication-v071。

下一步为源码中的 docs/superpowers/plans/2026-11-04-post-v071-development.md，T5/T6/T7 未启动。原 R0—R4 启动提示词来自本对话的用户限定，保留于恢复计划第 9 节，实际执行与复核分别见 artifacts/proof-diagnostics-recovery/20261103-205834/HANDOFF.md、artifacts/proof-diagnostics-review/20261104/README.md；发布汇总为 artifacts/publication-v071/publication.json。

## 2026-10-29：0.7 shell agent 接入

用户继续要求“完成全流程修改”，沿用已授权发布链。bin/stdio.mjs 按行处理 stdin、等待请求与 stdout 完成再读下一行，bin/stdio-worker.mjs 复用独立 dispatcher；每请求截止、单行传输上限和 Worker 堆额度分别说明。bin/moonmetamath.mjs 提供分页查询和 session_context，动作索引/成功输入前缀与当前证明步数区分。examples/agent-client.mjs 给出结果分支、失败后继续及 finally 释放；scripts/agent-smoke.mjs 对源码或解压包执行相同真实 stdin/stdout 链。

额外 JSON.parse 的大源对象若留在消息回调活动帧，会与核心解析并存。首次 set.mm 52 MB 请求在 512 MiB Worker 下 OOM；把 metadata 解析隔离成仅返回两字符串的函数后，同输入同额度的 31 请求通过。保留原失败与成功结果，不用加堆额度替代修复。0.7.0 已发布，发行源码 ecffebc、CI 40803787575；下载包 24 请求 stdio 链、错误上下文、查询与例子通过，本地/公网普通浏览器各 18 项通过。公网初始化网络等待与普通动作断言分开，测试修正为 741b59d，运行资产保持发行源码不变。完整记录见 PROGRESS，证据为 artifacts/v07-agent-usage 与 publication-v07。


## 2026-10-29：agent 接口与维护结构整理

用户在代码质量审查后要求“就按照你上一轮的分析，改进完善，做好项目重构吧”。本轮在 codex/agent-interface-refactor 修改。随后用户明确批准完整大库复验及 0.6.0 公开发布；0.6.0 已完成发布、注册表消费者和公网验收，发行源码 ddb7c35、CI 40793006292，当前状态见 PROGRESS。

新增 theorems 提供不含 proof 的分页摘要，旧 list 保持兼容；web/theorems.mjs 供网页与 Notebook 恢复共用。bin/actions.mjs 负责完整动作文件校验，CLI 允许显式新标签和操作预算。parser 为活动不交变量对维护集合，随作用域同步回收；解析派生对与证明执行分别使用 max_operations 配置。所有保留源预检 ASCII 与大小。

README、API、CLI、PROJECT 各负其责；旧 SCENARIOS 保留导航入口。发行包使用 scripts/package-docs.mjs 的明确清单，并验证全部文档相对链接。已有测试样例继续作为回归输入，网页撤下练习引导。

本轮整套检查：核心 JS/wasm-gc 各 77 项、宿主 74 项、外部样例 79 项通过；浏览器 14 项通过，实际下载由官方 C 接受。独立审查补充回放切换后的步号重置后，对应 2 项浏览器回归及格式整理后的 15 项 CLI 测试通过。最终发行包 44 条相对文档链接、5 条无编译器命令通过，记录见 artifacts/refactor-20261029。原始失败保留。后续已按新增授权完成完整 set.mm API/CLI 验证及实际浏览器重库复验。定理 DOM 分页修复全量列表造成的阻塞，恢复后导出从首次 249.717 秒降为 1.610 秒；公网恢复后导出为 1.497 秒；正式 ZIP 下载后的无编译器运行、摘要和重复导出均通过。证据见 artifacts/publication-v06/publication.json。

## 历史阶段记录


更新2026-10-23。原规划已由Codex实现，G0–G5技术验收通过；Mooncakes0.1.0、双平台CI、独立registry消费者及公网实验室实际使用通过。正式资产与精确提交见Release，赛事外部审核仍待真实回执。

## 最小阅读路径

先PROJECT.md、PROGRESS.md，再docs/API.md和COMPATIBILITY.md。核心入口src/core/dispatch.mbt与根api.mbt；消费者脚本scripts/consumer.mjs展示真实公共调用。

## 可复用模块与接口

- src/core：MoonBit纯数学语义，源集合→数据库→验证状态→受控构造/回放会话→自足普通证明。普通、压缩、交互共用proof_step；内部可变数据私有。
- dispatch_json：schema_version1/request_id/operation，成功请求与数学outcome分层。根Mooncakes包公开此单入口；句柄reset/Worker终止后失效。
- bin/host.mjs：只负责有根目录边界的include读取，不参与数学判断。CLI以Worker提供取消/截止/old-generation heap额度。
- web：独立Worker；构造、原证明回放分开；原子失败与回退；本地上传源集合；实际取消使句柄失效。
- scripts/fixtures.mjs与oracle.mjs：固定来源/字节/许可、独立C三态自测、真正VERIFY PROOF及输出分类；不能只READ或搜索verified字样。
- scripts/check.mjs、consumer.mjs、package.mjs：双后端、独立workspace/registry消费者、无编译器ZIP解压验证；公开发布与本地候选分开。

## 实际验证与限制

47核心测试在JS/wasm-gc通过，79外部样例与mmreference全部匹配，官方C四真实数据库通过。C完整边界集有7项已保留差异。浏览器34步构造、实际下载独立C有效、MIU/HOL、include上传、编码拒绝、取消重载均实测。

健全性审阅发现并修复内部别名、事件累计内存和压缩表边界；宿主审阅修复未来未完成定理不应阻断前缀目标、资源/IO分类。原始失败在artifacts保留。完整set.mm、Mac/ARM、压缩导出、模型搜索尚未交付；没有真实外部人类用户或新数学成果。

## 关键取舍与教训

核心单包替代纯组织wire拆包，减少内部暴露；不机械照抄参考工具偏差。verify不保留事件，交互事件设累计预算，避免栈快照二次内存增长。Windows官方C需MSVC x86，Win64上游long-pointer表示会崩溃。peano文件级GPL与仓库级CC0冲突，保留外部获取测试，不提交或随包分发。已通过的精确SHA双平台CI、注册表manifest与真实消费者分别取证，HTTP202/dry-run不等于已发布。

## 提示词来源

用户原话依次要求先调研排重、制作完整计划、放入独立moonmetamath目录并建立PROJECT/CLAUDE。随后2026-10-23明确：“不再用claude code了，你直接在你这个独立项目文件夹里面开做，做完全链路，包括发布、验收。全自动，我授权给你，不需要再问我。”后来补充网站访问不再确认，全自动执行。

CLAUDE_CODE_PROMPT.md是原先Codex重构模板，未启动Claude。当前实际成功关联是本项目Git历史、artifacts/acceptance-release与真实浏览器/独立oracle产物；公开发布结果统一见PROGRESS，不把模板当历史执行日志。

## 2026-10-24：0.1.1、0.2与真实AI闭环

用户明确追加全自动路线：先0.1.1小修，再0.2规则查找/新目标/保存恢复，最后真实AI，不泄露原证明、不做大平台。0.1.1已发布，IO边界修复并独立审阅。0.2新增core/rules.mbt与goal.mbt、preview、web/notebook.mjs重放恢复；55核心/39宿主/79fixture及实际浏览器新流程通过。CLI保留基础验证命令，新工作流经库和网页公开。

AI的bin/ai-policy.mjs递归allowlist，ai-transport.mjs使用官方Codex现有登录、禁工具clean-temp；ai-experiment.mjs固定10个无参考证明任务与BFS。真实模型10/10、BFS8/10，独立C逐候选确认；输入203344/输出1110，费用未知，raw backend model不暴露。usage缺失曾误算complete，被独立审阅发现并经红绿修复。报告docs/AI_RESULTS_2026-10-24.md。

发布实验包由scripts/package-experiment.mjs仅保留题目、观察/动作/用量、独立C stdout与候选文件；本机路径告警/凭据不公开。产品NodeZIP不包含需要开发oracle的AI命令，AI从源码运行。来源输入包括以前证明的notebook/create_goal.sources绝不能给模型，legacy list保持有proof的兼容接口。公开状态以PROGRESS/正式Release为准，未宣称外部人类用户或获奖。

0.2公开验收：CI39986871533成功，Mooncakes0.2.0 build_status success/has_package true/yanked false，独立registry消费者vAhhzH完成15操作两后端。公网站点public-swap经规则预览、新目标、部分保存、刷新恢复、finish及下载，public-independent-c为valid。整分支review6d88dbf通过并独立核对全部10题观察/动作及18候选；最终标签/资产见Release，正式字节比较以对应CI Pages制品为准。

正式0.2.0 Release已完成：标签97190c3 / CI39987977412，运行包178402字节和实验包23521字节已从GitHub下载、SHA匹配并解压验收。公网11文件与对应CI Linux制品逐字一致。初次TLS网络失败保留，串行本机TLS恢复，无模型重跑。完整进度/artifactreceipt见PROGRESS。临时服务已停，未增加持久任务。


## 2026-10-26：0.3长期运行基础与独立下游

完成第一阶段并正式发布0.3.0，源码e99a812，CI40271500241，公开验收与Release归档清单见PROGRESS和artifacts/publication-v03.json。

可复用入口：api.mbt公开Engine/new_engine/dispatch_engine及JS create_dispatcher；src/core/dispatch.mbt管理实例内资源和不复用句柄，close_session后再unload_database，活动引用拒绝卸载。verify_database针对不可变数据库保留已成功验证证据，报告仍按当前尝试计数；不把保存状态当证据。

web/app.mjs的候选会话/数据库/Worker先成功后提交、失败清候选、成功清旧资源及epoch/任务序号处理，可用于长期编辑器。独立review发现真实Worker错误被epoch隐藏，已通过实际Worker抛错的红绿回归修复。

兼容资产：tests/fixtures/notebooks/v0.2.0来自对应Git标签原写入器，manifest记录来源；tests/host/compatibility.test.mjs不依赖当前writer生成预期文件。examples/downstream为可复制独立MoonBit模块；scripts/downstream.mjs分别在新workspace和纯registry目录跑两个后端，导出交官方C复核，不宣称外部采用。

发布证据：scripts/browser-check.mjs执行真实Playwright并对实际受测本地/公网资源做前后绑定、原报告摘要及下载C复核；scripts/browser-receipt.mjs拒绝错构建、缺项、skip/flaky记录。CI发布直接采用受测Linux站点制品。当前publication与历史版本归档区分，Release清单长期保留工具链、源码、资源及验收摘要。

验证：61核心/后端、47宿主、79外部与独立参考、4官方小库、本地及公网各12浏览器、独立下游workspace/registry双后端、实际发行ZIP下载与HOL151通过。源码/宿主/整分支review完成且发现关闭。原红测保留；无大库性能、训练、外部采用、Firefox/WebKit或Mac/ARM结论。

提示词来源：2026-10-26本次对话用户原文：“那就按你推荐的路线推进，先把第一阶段的长期使用基础做完，并准备一个独立下游接入示例。保持统一内核和旧接口兼容，完成测试、独立审查、发布与验收，全自动推进，不用反复问我，也别扩成大平台。”对应规格/计划、发布提交和以上验收构成成功关联；没有创建新模型实验或持久后台任务。


## 2026-10-28：0.4 真实规模测量与发布

固定 hol／nf／set 三档完整库，46 条样本与失败记录保存在 benchmarks/results/v0.4.0.json；测量脚本在独立进程中分开记录输入、序列化、dispatcher、响应解析，OOM 未完成时间及峰值保持未知。旧 parent wall 混入后处理的问题已通过延迟负控修复，旧数据不改写。

去掉字符数组、复用私有上下文、按声明消费 token，保持完整词法预检与公开数组接口。实际默认 CLI 又暴露宿主正则输入缓存保留，顺序 include 扫描并释放缓存后，默认预算可正常报告44552／48097超限。完整验证需要显式100m预算；大库新目标在已测512／2048MiB下仍未完成。数据范围与复现见 docs/PERFORMANCE.md。

发布v0.4.0／4e8bd8a，CI40288835815、69核心双后端、70宿主、79样例、注册表及公网12浏览器通过；Release ZIP下载与HOL151通过。Pages短期制品过期后，以同一CI保留的verified-site复核部署字节，保留初次失败。材料沿用原artifacts／.references／.superpowers位置，未移动或删除。

提示词来源：2026-10-26用户批准第二阶段真实数据库基线和测量后优化，要求统一内核、旧接口兼容、全自动发布验收；2026-10-28追加全自动收尾和MD申报书。实际交付关联为上述发布及验收，申报书位于docs/项目申报书.md，尚未对主办方提交。


## 2026-10-28：0.5 完整大库工作台

用户要求继续做完此前失败流程，并明确不因预算停止。定位固定stdlib长字符串转义逐字符拼接链后，以私有wire_json.mbt分块委托原转义、保护代理对解决内存放大；不改全局标准库和数学执行器。web显式操作预算统一经过请求入口和候选恢复，schema1仍仅保存来源与动作。

复现入口scripts/large-workbench.mjs及MOONMM_LARGE_WORKBENCH=1的浏览器重库用例。默认CI13项轻量回归；重库显式启用，不产生默认skip。完整set最后上下文创建原表达式，然后用wph完成wff ph，再保存、新Worker恢复、导出，API、本地及公网浏览器全部通过，导出官方C有效。公网约5分钟；大文件导出仍需等待，不能混作毫秒级交互。

发布v0.5.0／2b46d5f，CI40714461684，72核心／后端、71宿主、79样例、普通浏览器13项以及额外重库单项通过。Release含真实保存与导出示例，下载字节再次核对。源文件、诊断和失败保留于原artifacts路径；入口artifacts/v05-large-workbench/README.md。提示词来源为用户本轮“那你要做完啊，得做完，不管什么预算”，关联上述真实验收；先前将未完成项作收束的选择已撤回。

# 候选修复与可恢复评测

CLI、Web 和 JSONL 复用 MoonBit 的执行器和会话协议。搜索会话在同一轮隔离试验一或两个标签序列，共享实际执行预算，最多提交一个候选。Node 负责模型传输、恢复和独立 C 裁决。 [协议](API.md#搜索模式) · [文件示例](../examples/repair/README.md) · [评测入口](AI_EXPERIMENT.md)

```mermaid
flowchart TB
    X["CLI / JSONL / Web Worker"] --> S["MoonBit 搜索会话"]
    J["Node 实验宿主<br/>先提交派发，再保存模型回复"] --> S
    S --> V["校验整轮全部标签和基线"]
    V --> O["冻结本轮状态和共享预算"]
    O --> C["current：隔离试执行"]
    O --> R["checkpoint：重放后隔离试执行"]
    C --> B["串行比较，最多提交一条"]
    R --> B
    B -->|"未完成"| F["失败义务、当前栈和检查点摘要"]
    F --> J
    B -->|"finish 成功"| D["导出固定目标的候选"]
    D --> I["Node 校验上下文和字节<br/>独立 Metamath C"]
    I --> P["提交逐题裁决与用量"]
```

```mermaid
flowchart LR
    Start["进程恢复"] --> Inspect{"读取逐轮派发与回复凭据"}
    Inspect -->|"未派发"| Send["独占预留后调用模型"]
    Inspect -->|"已派发，缺少完整凭据"| Unknown["completion_unknown<br/>保留调用占用"]
    Inspect -->|"回复已保存"| Run["本地重建会话、执行和 C"]
    Inspect -->|"试验已提交"| Keep["校验并复用记录"]
```

## 上游机制与实现边界

| 对照项目 | 上游机制 | 本项目对应实现 |
| --- | --- | --- |
| ExVerus `4e513a1` | 在支持的失败上复核反例，执行多份候选并筛选。 [候选筛选](https://github.com/claudeyj/exverus/blob/4e513a1c49e8ba0731a4e23b3b9fe4e20662cd8c/vinv/pipeline/mut_val_generalization.py#L205-L374) | `repair_try` 串行试验，优先提交原生完成的候选。见证来自固定状态下的真实规则失败。 |
| TopoVerus `8784962` | 独立采样链使用本链失败反馈继续，并能脱离模型重判冻结响应。 [评测循环](https://github.com/Etha-Sun/Topoverus/blob/878496237052eeccdd8478b9f9037041affe1431/topoverus/evaluate.py#L108-L237) | 保留一个跨轮选中状态，携带回退栈摘要、失败或未完成信息续证。评测对照反馈和候选数量。 |
| FM-Agent `716d775` | 从调用方提取规约约束，另设实际探针。 [调用方约束](https://github.com/fmagent-project/FM-Agent/blob/716d7753b2fb699f2f979d47720f009d48dd5cf2/src/generate_batch_prompts.py#L358-L413) | [程序规约](PROGRAM_VERIFICATION.md) 按生产调用点映射要求、机器义务、实际入口和验证证据。 |
| OSVerify `c43385b` | 按冻结身份保存作业、用量与结果，核验缓存后恢复。 [作业实现](https://github.com/OSVerify/OSVerify/blob/c43385bcbedec943cabe0d7e95df5b50404d9acb/src/osverifier/jobs.py#L103-L200) | 按试验和轮次提交派发、回复、状态及 C 裁决。收到回复后，恢复可重做本地工作。 |
| SysSPEC `92c12be` | 为模块写依赖条件和接口承诺，运行系统工作负载。 [规约实例](https://github.com/LLMNativeOS/specfs-ae/blob/92c12be1da11f62f7af90e4a7471190a325ec498/sysspec/specfs/path/locate.spec#L23-L52) · [实际测试](https://github.com/LLMNativeOS/specfs-ae/blob/92c12be1da11f62f7af90e4a7471190a325ec498/tests/test_specfs.py#L113-L227) | 真实 JSONL 和浏览器走生产会话，核对预算和可见性；独立 C 检查导出的同一份候选。 |

## 留出题与复现

选择器 `scripts/repair-search-cohort.mjs` 接收已存的六道诊断题档案，按锁定语料的声明顺序，从 `nf.mm` 和 `hol.mm` 各选三个新目标。候选题必须复现固定失败，两个基线都无一步捷径，已知续证由独立 C 验收。参考证明用来生成和预检任务，模型输入由独立的白名单投影生成。

本轮留出题为 `nf/bi3`、`nf/pm5.74`、`nf/bi3ant`、`hol/leq`、`hol/eqtri`、`hol/hbxfr`。冻结记录包含选题条件、尝试顺序、目标上下文与 C 证据。开发工作区原始记录在 `../.work/moonmetamath-repair-search-20261126/`。

```sh
node scripts/repair-search-cohort.mjs --diagnostic DIAGNOSTIC_COHORT.json --out NEW_FROZEN_DIRECTORY
node bin/ai-experiment.mjs --repair --cohort NEW_FROZEN_DIRECTORY/cohort.json --out NEW_RUN_DIRECTORY
node bin/ai-experiment.mjs --repair --rejudge NEW_RUN_DIRECTORY --out NEW_REJUDGE_DIRECTORY
```

两条基线分别指保留当前成功前缀和回退到批前检查点。四组的干预轴是反馈内容及一次提交的候选数量。最终固定续证在四组各 36/36 通过 C，新目录重判 144/144，模型调用为 0。正式记录为 `offline-final/report.md`、`offline-final/pairs.json` 和 `rejudge-final/summary.json`。固定续证验证流程及验收边界。真实模型的逐题比较需使用显式模型入口，默认策略保持搜索模式按需启用。

后续的 `hol/eqtri` 回归使用正式评测宿主。第一候选失败，第二候选从检查点恢复且保持未完成，下一轮续证由独立 C 验收。同一记录可严格重判。`--solve` 另支持没有标准答案的目标。锁定 `nf/luk-2` 的 1,432 条可见规则经过分轮筛选，两步候选由独立 C 判为有效。 [求证命令与回执说明](AI_EXPERIMENT.md#solve-an-arbitrary-goal-with-bounded-rule-retrieval)

## 成对搜索、排序与保留路径

`paired_search` 从同一轮的冻结状态试执行两个候选。即使第一条已经完成证明，剩余预算内仍执行第二条。完成候选始终优先。同为完成时按提交顺序导出。未完成时，`progress` 沿用原进展级别，`evidence` 按同一个义务已解决、无可比证据、原失败重复排序，再比较进展。每个仍可用的路径保有自己的检查点和失败归属。

文件 CLI、Web 和单题模型求证可显式开启重叠候选恢复。同一基线的两条候选若共享完整的短序列，只提交较长的一条，原生内核按单候选收费。Web 在候选结果中列出真实执行的标签，并按轮前基线 ID 判断是否使用了后备路径的独有状态。冻结的四组评测继续按严格双候选合同执行。 [文件与 Web](CLI.md#文件修复计划) · [单题模型求证](AI_EXPERIMENT.md#paired-search-from-an-empty-stack)

| 来源机制 | MoonMetamath 入口与对应验收 |
| --- | --- |
| ExVerus 的候选试验与见证复核 | `paired_search` 记录实际执行和见证复核。公共接口用例覆盖四类见证、重复与非同一实例。 |
| TopoVerus 的独立链与拓扑 | `path_limit` 控制跨轮保留。离线 `--proof-dependencies` 导出实际栈消费边和逐项删除的首个失败位置。 |
| OSVerify 的作业恢复 | `--solve-cohort` 自动保存冻结的宿主、内核和 C，按试验重建并离线重判。 |
| FM-Agent 的调用方影响 | `program-proof --since` 沿生产调用关系复验规约。 |
| SysSPEC 的规约演化 | 成对搜索的公共入口工作负载核对路径隔离、收费和独立 C。 |

[成对评测入口](AI_EXPERIMENT.md#paired-search-from-an-empty-stack) · [程序规约与复验](PROGRAM_VERIFICATION.md)

## 目标导向求证与模块复验

```mermaid
flowchart LR
  Goal["固定输入、目标和可信声明"] --> Rules["rules_exact 与有界规则窗口"]
  Goal --> Plan["MoonBit goal_plan<br/>规则结论、必需假设、当前栈或检查点"]
  Plan --> Draft["确定性动作<br/>或给模型的子目标反馈"]
  Rules --> Draft
  Draft -->|"精确规则请求，占一次模型调用"| Rules
  Draft -->|"提交标签"| Repair["repair_try<br/>预检、原生执行、收费与保留路径"]
  Repair -->|"未完成"| Plan
  Repair -->|"候选"| Check["绑定冻结目标和文件字节<br/>独立 C"]
  Check --> Archive["逐轮凭据与运行版本"]
  Prior["归档中已保存的回复"] --> Repair
```

模型观测只投影允许执行的活动假设。规则窗口同时记录超出额度的假设和未取得的显式请求。确定性规划返回动作，模型只接收规则和子目标提示。完整证明由原生执行器检验，固定上下文的导出再交给独立 C。 [入口、预算与归档命令](AI_EXPERIMENT.md#qualify-goal-guidance-evidence-ranking-and-path-retention)

```mermaid
flowchart LR
  Module["MoonBit 模块"] --> Scan["moon check、outline、语义引用"]
  Scan --> Draft["规约草案与调用点依据"]
  Draft --> Contract["核对并接受的规约"]
  Scan --> Graph["前后调用图与覆盖状态"]
  Contract --> Checks["调度已有测试、固定探针及机器义务"]
  Graph --> Checks
  Checks --> Record["证据、固定输入与可重放版本"]
```

MoonMetamath、MoonTrack 和多包夹具都通过 `scripts/moon-verify.mjs`。函数或跨包引用无法解析时，复验扩大到相关包或模块。草案、机器证明、已重放反例和工具故障按各自的凭据报告。 [通用验证命令](MOON_VERIFY.md)

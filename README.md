<div align="center">

<img src="docs/assets/logo.svg" width="84" height="84" alt="MoonMetamath logo">

# MoonMetamath

**用 MoonBit 写的确定性 Metamath 验证与逐步证明内核**

把只给机器看的 `.mm` 证明标签，变成一步步看得见栈、看得见代换、也能交给官方 C 复核的工作台与工具链

<p>
  <a href="https://alexendersokolov.github.io/moonmetamath/web/"><img src="https://img.shields.io/badge/Live_Workbench-Open-225d4c?style=flat-square" alt="Live Workbench"></a>
  <a href="https://github.com/AlexenderSokolov/moonmetamath/releases/latest"><img src="https://img.shields.io/badge/Release-v0.9.2-243832?style=flat-square" alt="Release v0.9.2"></a>
  <a href="https://mooncakes.io/docs/AlexenderSokolov/moonmetamath/0.9.2"><img src="https://img.shields.io/badge/Mooncakes-0.9.2-cf8a3d?style=flat-square" alt="Mooncakes 0.9.2"></a>
  <img src="https://img.shields.io/badge/MoonBit-v1.0.0--rc1-2b6cb0?style=flat-square" alt="MoonBit v1.0.0-rc1">
  <img src="https://img.shields.io/badge/Node.js-24-3c873a?style=flat-square" alt="Node.js 24">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-5e6d64?style=flat-square" alt="MIT License"></a>
</p>

[在线体验工作台](https://alexendersokolov.github.io/moonmetamath/web/) ·
[下载便携发行包](https://github.com/AlexenderSokolov/moonmetamath/releases/latest) ·
[CLI 手册](docs/CLI.md) ·
[schema 1 API](docs/API.md)

</div>

---

打开一份 Metamath 的 `.mm` 数据库，看到的是一条条公理声明，后面跟着一长串紧凑的证明标签。机器几秒钟就能扫完几十兆的库，但换成人来读证明或自己试着写一步，很快就会卡住：此时栈顶压着什么表达式？下一条规则要按什么顺序吃掉假设？哪些变量正被 `$d` 不交条件锁着？

MoonMetamath 就是为了把这套黑盒拆开而写的。它用 MoonBit 实现了一套确定性的验证与执行内核，让命令行、持久 JSONL 管道和纯静态浏览器工作台共用同一套栈与同时代换规则。你可以拿它一口气验完整个 `set.mm`，也可以把任意定理拆开一步步试：每一步代换了什么、栈顶变成什么都摊在眼前，拿不准时先在副本上预览，走岔了随时撤回或分两条路修。证明写完后，导出的自足 `.mm` 文件还能直接在浏览器或本机交给官方 Metamath C 再审一遍。

<p align="center">
  <img src="docs/assets/architecture.svg" width="900" alt="MoonMetamath 整体架构：MoonBit 确定性内核、多通道入口与独立 Metamath C 复核">
</p>

## <img src="docs/assets/icons/quick-start.svg" width="20" height="20" align="absmiddle" alt=""> 从一个两步证明上手

仓库自带的入门练习 [01-first-steps.mm](examples/exercises/01-first-steps.mm) 只有五行声明，很适合看清 Metamath 栈式证明是怎么转起来的：

```metamath
$c wff |- ( -> ) $.
$v ph $.
wph $f wff ph $.
identity $a |- ( ph -> ph ) $.
first-steps $p |- ( ph -> ph ) $= ? $.
```

这里的 `first-steps` 留着一个未完成的 `?`。按栈式规则走两步就能收尾：先压入浮动假设 `wph`，让栈里出现 `wff ph`，给变量 `ph` 绑定类型；接着应用公理 `identity`，吃掉栈顶的 `wff ph`，吐出目标 `|- ( ph -> ph )`。

### 直接在浏览器里试（免安装）

打开[在线工作台](https://alexendersokolov.github.io/moonmetamath/web/)就能加载自带示例库，点选规则观察每一步的栈变化。手头如果有现成的 `.mm` 文件，也可以直接拖进页面底部的「检查本机证明」。浏览器会在本地 Web Worker 里跑官方 Metamath C（WebAssembly），文件字节全程留在你自己的机器上，也不用打断手头正在证的定理。

### 在命令行里跑一遍（Node.js 24）

解压便携发行包（或在源码根目录构建后），依次执行下面三条命令：

```sh
# 1. 验证上游示例库 demo0.mm
node bin/moonmetamath.mjs verify tests/fixtures/upstream/set-mm/demo0.mm

# 2. 对 first-steps 做自动规划，先看内核给出的候选步骤
node bin/moonmetamath.mjs repair examples/exercises/01-first-steps.mm --theorem first-steps --goal-directed --plan-only

# 3. 真正试执行并导出自足证明（不会覆盖已有文件）
node bin/moonmetamath.mjs repair examples/exercises/01-first-steps.mm --theorem first-steps --goal-directed --export first-steps-proof.mm --new-label first-steps-checked
```

第二条命令会返回候选标签 `["wph", "identity"]`。第三条跑完后，当前目录会多出一个自足的 `first-steps-proof.mm`。

导出文件后，你可以按习惯二选一做独立复核：
- **浏览器复核**：把 `first-steps-proof.mm` 放进工作台的「检查本机证明」，或者在工作台内导出后直接点「独立 C 检查」，查看官方 C 的原始终端输出与文件哈希。
- **本机原生 C 复核**：按[独立 C 检查说明](docs/CLI.md#独立-c-检查)备好官方可执行文件后，执行：
  ```sh
  node bin/moonmetamath.mjs check-c first-steps-proof.mm --format text
  ```

## 核心能力

### <img src="docs/assets/icons/verify.svg" width="18" height="18" align="absmiddle" alt=""> 完整数据库验证，出错时才局部重扫

验证器覆盖普通证明与压缩证明、`include` 多文件集合（路径严格限制在指定源根目录内）、嵌套词法作用域、必要假设顺序、同时代换以及 `$d` 不交变量约束，并明确区分 `valid`、`invalid`、`incomplete` 与 `resource_limit`。

为了扛住大库，正常验证路径不会常驻庞大的逐词偏移数组。在 Node 512 MiB 堆上限与显式 1 亿次操作额度下，完整的 `set.mm`（51.7 MB，48,097 条定理）单机 3 次样本中位耗时约 10.6 秒（详测见 [性能记录](docs/PERFORMANCE.md)）。只有真正碰到错误时，内核才按需局部重扫那一条声明，精确定位到普通证明的出错标签、压缩证明表项或单个字符跨度。

### <img src="docs/assets/icons/workbench.svg" width="18" height="18" align="absmiddle" alt=""> 看得见的逐步构造、无损预览与安全恢复

- **可信规则过滤**：选定目标定理后，规则查询直接复用执行器的可见性与可信前缀逻辑，自动屏蔽目标自身、后文声明、失活假设以及尚未通过验证的定理。
- **先预览再落手**：每一步都会展示弹出的必要假设、变量同时代换映射和栈顶新表达式。拿不准某条公理对不对口时，点「预览」在副本上试跑，不碰当前栈也不扣正式进度。
- **衍生新目标与可靠存档**：可以在任意定理的作用域和假设之上新建目标（`create_goal`）。工作进度导出为带源码 SHA-256 的 JSON 文件（2 MiB 以内顺手存一份在浏览器本地）；恢复时会在全新的隔离 Worker 里重新解析、验证并逐条重放，哪怕存档损坏或校验失败，当前工作台现场也原封不动。

### <img src="docs/assets/icons/repair.svg" width="18" height="18" align="absmiddle" alt=""> 目标导向规划与成对路径修复

写证明很少一次写对，MoonMetamath 把「找下一步」和「修错路」也做进了内核：

- **自动规划（`goal_plan`）**：从目标结论反向匹配规则、提取上下文词项，再配合有界的单前提前向消去，按必要假设顺序拼出候选标签序列。在 `hol.mm` 的 151 条定理上，离线零错误可推进 57 条（其中 52 条首轮直接给出完整候选、5 条给出 64 步无错前缀）；网页工作台里可以直接点开规划涉及的子目标规则，精确查看它的前提，或者一键填进候选框。
- **双路径隔离试证（`repair_try`）**：修复模式允许在同一轮里对「顺着当前栈继续」和「退回检查点换路」同时提交 1–2 条候选，共享 1,024 次执行额度。成对搜索（`paired_search`）会盯着栈下溢、`$f` 类型码、`$e` 表达式和 `$d` 约束四类失败见证，分清原来的失败义务是真解掉了、原地重犯还是换了个无关实例，跨轮最多保留两条独立路径。详见 [候选修复与可恢复评测](docs/REPAIR_SEARCH.md)。

## <img src="docs/assets/icons/channels.svg" width="20" height="20" align="absmiddle" alt=""> 四种接入方式

不管你是想在浏览器里慢慢啃一条证明，还是写脚本批量跑库、接大模型 Agent，背后都是同一套 MoonBit 内核：

| 接入方式 | 适合做什么 | 入口与说明 |
| --- | --- | --- |
| **浏览器工作台** | 看原证明回放、手动试步、可视化修复、浏览器内 Wasm C 复核 | [打开在线版](https://alexendersokolov.github.io/moonmetamath/web/)，或本地运行 `node scripts/serve.mjs --port 4173` |
| **文件批处理 CLI** | 零 npm 运行时依赖，支持 `verify`、`theorems`、`rules`、`replay`、`session`、`repair`、`check-c`，固定退出码 `0..5` | [CLI 手册](docs/CLI.md) |
| **持久 JSONL 会话** | 运行 `node bin/moonmetamath.mjs stdio`，单进程维持多库与多会话句柄，适合外部程序和证明 Agent 交互 | [持续 JSONL 请求](docs/CLI.md#持续-jsonl-请求) |
| **MoonBit / JS 嵌入式库** | MoonBit 通过 `moon add AlexenderSokolov/moonmetamath@0.9.2`（源码树为 `0.9.3`）引入 `Engine` 或 `src/core`，支持 `js` 与 `wasm-gc`；JS 调用 `create_dispatcher()` 创建隔离实例 | [schema 1 API](docs/API.md) · [JS 示例](examples/agent-client.mjs) |

## <img src="docs/assets/icons/build.svg" width="20" height="20" align="absmiddle" alt=""> 源码构建与配套研究工具

便携发行包已经打包好了编译后的内核和浏览器 Wasm C 检查器，拿来就能跑。如果你想从源码构建、改代码或启动本地工作台，环境锁定为 Node.js 24 与 MoonBit `v1.0.0-rc1`（`moon 0.1.20261126`）：

```sh
node scripts/toolchain.mjs install
node scripts/build.mjs
node scripts/serve.mjs --port 4173
```

启动后访问 `http://127.0.0.1:4173/web/` 即可。配齐外部测试语料、重建官方 C 检查器或跑 JS / `wasm-gc` 双后端全量回归，见 [开发说明](PROJECT.md) 与 [独立 C 检查说明](docs/CLI.md#独立-c-检查)。

除了证明器本体，仓库里还带着两套单独维护的配套工具：

- **有界模型求证与离线零模型重判（[AI_EXPERIMENT.md](docs/AI_EXPERIMENT.md)）**：只把白名单观测字段交给语言模型，并在禁掉外部工具、不含仓库内容的隔离临时目录里评测选步，原证明和源文件正文不会泄露给模型。每轮派发、原始回复与独立 C 裁决都会原子落盘，事后用 `--rejudge` 零模型调用就能逐字节复验历史实验。
- **MoonBit 程序验证与增量复验（[MOON_VERIFY.md](docs/MOON_VERIFY.md) · [PROGRAM_VERIFICATION.md](docs/PROGRAM_VERIFICATION.md)）**：代换长度准入与修复计费算术经 Why3/Z3 机器证明；通用工具 `scripts/moon-verify.mjs` 也能直接扫其他带 `moon.mod` 的 MoonBit 项目，抽取语义调用图与强连通分量，按调用边变更做增量复验。

## <img src="docs/assets/icons/docs.svg" width="20" height="20" align="absmiddle" alt=""> 已知边界与文档索引

自动求证与修复都刻意设了硬边界：原生规划最多检视 4,096 条规则，模型求证单轮最多带入 96 条规则（48 KiB），执行器也受明确步数预算约束。超出预算或搜索深度的定理会如实停在 `incomplete` 或 `resource_limit`，不会悄悄放宽校验。

独立 Metamath C 检查入口接收不超过 64 MiB 的自足 ASCII `.mm` 文件；如果手头是带 `$[` 包含指令的多文件数据库，先通过会话导出成自足 `.mm` 再交由 C 复核即可。更多资源限额及与参考检查器的细节差异，见 [兼容性说明](docs/COMPATIBILITY.md)。

| 你想看什么 | 文档位置 |
| --- | --- |
| 命令行参数、修复计划文件、JSONL 与独立 C 检查 | [docs/CLI.md](docs/CLI.md) |
| schema 1 请求协议、句柄生命周期与工作文件格式 | [docs/API.md](docs/API.md) |
| 成对修复、失败见证排序与参考实现对照 | [docs/REPAIR_SEARCH.md](docs/REPAIR_SEARCH.md) |
| 模型求证实验、冻结面板、中断恢复与零模型重判 | [docs/AI_EXPERIMENT.md](docs/AI_EXPERIMENT.md) |
| 调用链规约、变异负控与 `scripts/moon-verify.mjs` | [docs/PROGRAM_VERIFICATION.md](docs/PROGRAM_VERIFICATION.md) · [docs/MOON_VERIFY.md](docs/MOON_VERIFY.md) |
| 大库性能测量与浏览器重库记录 | [docs/PERFORMANCE.md](docs/PERFORMANCE.md) · [docs/LARGE_WORKBENCH.md](docs/LARGE_WORKBENCH.md) |
| 模块结构、版本进展、更新日志与第三方许可 | [PROJECT.md](PROJECT.md) · [PROGRESS.md](PROGRESS.md) · [CHANGELOG.md](CHANGELOG.md) · [docs/THIRD_PARTY.md](docs/THIRD_PARTY.md) |

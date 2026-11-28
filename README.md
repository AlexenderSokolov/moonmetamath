# MoonMetamath

MoonMetamath 是用 MoonBit 编写的 Metamath 证明检查器。它能验证已有的 `.mm` 数据库，也能把一个定理的证明拆成逐步操作。选定目标后，可以手动应用规则，或让程序生成候选，再查看每一次尝试的结果。完成的证明可导出为自足的 `.mm` 文件，交给独立的 Metamath C 检查。

[打开在线工作台](https://alexendersokolov.github.io/moonmetamath/web/) · [下载 Node.js 24 发行包](https://github.com/AlexenderSokolov/moonmetamath/releases/latest) · [Mooncakes 库](https://mooncakes.io/docs/AlexenderSokolov/moonmetamath/0.9.1)

## 从一个两步证明开始

在线工作台可以直接打开自带练习。也可把本机 `.mm` 放进「检查本机证明」，用浏览器中的 Metamath C 检查，不必先载入工作台的证明会话。

命令行使用 Node.js 24。解压发行包后，在包目录运行以下命令。第一条检查一个范例数据库。后两条处理同一个练习定理，先查看计划，再试执行并导出。

```sh
node bin/moonmetamath.mjs verify tests/fixtures/upstream/set-mm/demo0.mm
node bin/moonmetamath.mjs repair examples/exercises/01-first-steps.mm --theorem first-steps --goal-directed --plan-only
node bin/moonmetamath.mjs repair examples/exercises/01-first-steps.mm --theorem first-steps --goal-directed --export first-steps-proof.mm --new-label first-steps-checked
```

计划返回两个规则标签 `wph` 和 `identity`。试执行完成后，MoonMetamath 写出 `first-steps-proof.mm`。可以把该文件交给工作台的「检查本机证明」。如果在工作台内完成并下载证明，也可直接点「独立 C 检查」，它使用该次下载的原始字节。浏览器会显示裁决和 C 的原始输出，证明文件留在浏览器内。

已单独安装原生 Metamath C 的用户也可运行 `node bin/moonmetamath.mjs check-c first-steps-proof.mm --format text`。安装位置、退出码及输入限制见 [独立 C 检查说明](docs/CLI.md#独立-c-检查)。

## 可以做什么

| 使用场景 | 功能 |
| --- | --- |
| **验证数据库** | 检查普通和压缩证明、作用域、必要假设与不交变量约束。报告有效、无效、未完成和资源限制等结果，可定位出错的声明或证明步骤。 |
| **构造或阅读证明** | 查询指定目标可用的规则，预览并应用步骤，撤回成功步骤，回放原证明。工作文件可保存，恢复时重新验证并重放。 |
| **求证和修复** | 按目标构造子目标并生成有界候选。失败后可查看诊断，选择当前路径或可用的检查点再试。成对模式支持隔离试执行、失败证据排序和跨轮保留至多两条路径。 [修复与排序说明](docs/REPAIR_SEARCH.md) |
| **用独立检查器复核** | 在工作台选择本机文件或检查刚导出的文件。浏览器用 WebAssembly 运行 Metamath C，文件 CLI 可调用原生 C 检查器。两种检查入口接收自足 ASCII `.mm` 文件。 |
| **从程序接入** | 用 `node bin/moonmetamath.mjs stdio` 启动持久 JSONL 会话，或从 JavaScript 创建 dispatcher。MoonBit 项目可用 `moon add AlexenderSokolov/moonmetamath@0.9.1` 安装根包，通过 `Engine` 管理独立会话。 [CLI](docs/CLI.md) · [API](docs/API.md) · [JavaScript 示例](examples/agent-client.mjs) |

自动求证受规则和执行预算约束，可能停在未完成状态。工作台与文件 CLI 的候选规划在本地运行。输入格式、操作额度及独立检查器的已知差异见 [兼容性说明](docs/COMPATIBILITY.md)。

## 源码构建与实验

源码开发固定使用 MoonBit 1.0 RC1。项目脚本会检查编译器、`moon` 和标准库的版本。发行包已包含编译后的验证核心和浏览器检查器。

```sh
node scripts/toolchain.mjs install
node scripts/build.mjs
node scripts/serve.mjs --port 4173
```

用浏览器打开 `http://127.0.0.1:4173/web/`。从源码配齐或重建浏览器 C 检查器时，按 [静态检查器构建说明](docs/CLI.md#独立-c-检查) 准备固定版本的 C 源码和 Emscripten。双后端测试、依赖和打包方法见 [开发说明](PROJECT.md)。

源码还提供 [模型求证实验与离线重判](docs/AI_EXPERIMENT.md)、[通用 MoonBit 验证工具](docs/MOON_VERIFY.md) 和 [生产路径验证记录](docs/PROGRAM_VERIFICATION.md)。

[更新记录](CHANGELOG.md) · [性能记录](docs/PERFORMANCE.md) · [许可证与第三方来源](docs/THIRD_PARTY.md)

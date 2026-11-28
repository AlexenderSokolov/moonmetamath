# 固定证明修复任务

`tasks.json` 固定 12 个任务的失败批次、预期错误和离线修复动作。`bin/repair-tasks.mjs` 核对源文件哈希，为真实题目创建不含原目标证明的新目标。数据只供宿主执行，`answer` 和原源文本不能进入模型观测。

| 任务 | 失败 | 离线策略 |
| --- | --- | --- |
| `essential-retain` / `essential-rewind` | 必要假设不匹配 | 前者保留 `t a`，后者回退清除 `t b`，重放批前的 `t a` |
| `underflow-retain` / `underflow-rewind` | 所需栈项不足 | 前者保留 `t a`，后者回退清除 `t b` |
| `typecode-retain` / `typecode-rewind` | 浮动假设类型码不符 | 前者保留类型正确的项，后者回退清除无法消费的 `v b` |
| `disjoint-retain` / `disjoint-rewind` | 重复替换变量 / 缺少活动 `$d` | 前者改用允许同一变量的规则，后者回退清除变量项 |
| `demo0-th1`、`miu-theorem1`、`hol-syl`、`hol-jca` | 在合法前缀后故意应用引发栈不足的可见规则 | 保留首个正确动作并续接参考动作 |

真实题目取自项目 [固定外部样例](../../tests/fixtures/manifest.json) 中 `metamath/set.mm@b4c3130f3b8081e1e4a33b47321141359e3380ae`。宿主用 `create_goal` 保留原活动假设、`$d` 条件和可信声明前缀，验证派生源哈希。原题标签和后续声明不进入派生理论。参考动作来自锁定语料的证明重放，仅用于离线功能对照。

在项目根目录运行 `node --test tests/host/repair-tasks.test.mjs`。测试重放每个固定失败，确认拒绝不改变视图，执行固定修复，再让独立 C 检查器接受修复证明并拒绝失败批次。原始检查器输出在 `artifacts/repair-fixture-oracle-*`。

`search-plan.json` 是文件 CLI 的搜索模式示例。第一批保留合法但多余的 `wrong`，第二批分别从当前栈和检查点试候选。只有检查点候选完成目标。导出为原生候选，独立验收见项目的评测入口。

```sh
node bin/moonmetamath.mjs repair examples/repair/essential-and-stack.mm --theorem target --actions examples/repair/search-plan.json --export artifacts/search-example.mm
```

`paired-workbench.mm` 与 `paired-plan.json` 用于文件 CLI、JSONL 和浏览器的同源验收。第一轮保留两条路径。第二轮在一条路径上推进，另一条遇到 `need-b` 的必要假设不匹配并保留原成功前缀。第三轮分别从前者的检查点和后者的当前栈试 `rule`，选中的证明动作为 `axa keep rule`。 [文件入口](../../docs/CLI.md#文件修复计划)

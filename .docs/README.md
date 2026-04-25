# QuickTrace 文档导航

这套文档面向第一次接手 QuickTrace SDK（monorepo）的同学，目标是：**能跑起来、能定位问题、能新增采集点/扩展上报能力并可回归验证**。

## 你应该先看哪篇

- 先跑起来： [getting-started.md](./getting-started.md)
- 理解整体架构与数据流： [architecture.md](./architecture.md)
- 快速查包边界与入口： [packages.md](./packages.md)
- 事件数据与配置项： [data-model.md](./data-model.md)
- 调试/测试/常见坑： [debugging.md](./debugging.md)
- 常见问题： [faq.md](./faq.md)

## 文档范围

- 覆盖：Browser 采集（performance/error/behavior）、batch 聚合、transport（sendBeacon/xhr/img）、React/Vue2 集成层。
- 不覆盖：服务端存储与分析（仓库仅提供了 demo 接收端），以及采样、重试、持久化队列等 TODO 能力（见根 [README.md](../README.md) 的 TODO 列表）。

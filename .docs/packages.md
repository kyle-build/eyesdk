# Packages 速查

本仓库是 pnpm workspace 的 monorepo（[pnpm-workspace.yaml](../pnpm-workspace.yaml)），各包独立发布。

## quicktrace-core

- 目录：`packages/core`
- 职责：平台无关内核能力（配置、缓存、工具、类型）
- 不做：不触碰 `window/document/navigator`，不做采集、不做上报通道选择
- 入口：`src/index.ts`（[packages/core/src/index.ts](../packages/core/src/index.ts)）

常用导出（以源码为准）：

- `config`：全局配置对象（[config.ts](../packages/core/src/config/config.ts)）
- `setConfig(options)`：写配置
- `addCache/getCache/clearCache`：内存 batch 队列
- `generateUniqueId`、`deepCopy` 等工具

## quicktrace-platform-browser

- 目录：`packages/platform-browser`
- 职责：Browser 采集与上报（performance/error/behavior/request）
- 入口：`src/index.ts`（[packages/platform-browser/src/index.ts](../packages/platform-browser/src/index.ts)）

对外主要 API：

- `init(options)`：初始化配置 + 启动采集装配

内部结构（按领域分目录）：

- `performance/`：性能与请求耗时（fetch/xhr/PerformanceObserver）
- `error/`：错误采集（onerror/unhandledrejection/资源错误）
- `behavior/`：行为采集（click/pv/route change）
- `request/`：batch 与 transport（`lazyReportBatch/report`）

## quicktrace-integration-react

- 目录：`packages/integration-react`
- 职责：React 场景对接（初始化一次 + ErrorBoundary 辅助上报）
- 入口：`src/index.ts`（[packages/integration-react/src/index.ts](../packages/integration-react/src/index.ts)）

对外主要 API：

- `setup(options)`：内部调用 browser `init`，并做“一次性初始化”保护
- `errorBoundary(err, info)`：把 React 错误补充框架信息后上报（最终走 `lazyReportBatch`）

## quicktrace-integration-vue（Vue2）

- 目录：`packages/integration-vue`
- 职责：Vue2 场景对接（初始化一次 + Vue.config.errorHandler 挂钩）
- 入口：`src/index.ts`（[packages/integration-vue/src/index.ts](../packages/integration-vue/src/index.ts)）

对外主要 API：

- 默认导出 `install(Vue, options)`：供 `Vue.use()` 使用；内部会包装 `Vue.config.errorHandler`


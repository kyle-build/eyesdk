# QuickTrace

一个面向 Browser 场景的前端监控 SDK，包含性能、异常、用户行为三类采集，并提供 React/Vue 的可选集成层。

## Packages

本仓库使用 pnpm workspace 的 monorepo 结构，各包独立发版：

- quicktrace-core：平台无关能力（配置、缓存、工具、类型等）
- quicktrace-platform-browser：Browser 平台采集与上报（performance / error / behavior / report）
- quicktrace-integration-react：React 集成增强（ErrorBoundary 辅助上报）
- quicktrace-integration-vue：Vue2 集成增强（Vue.config.errorHandler）

## Features

- 性能：资源加载耗时、FCP/FP、LCP、fetch/xhr 请求耗时
- 异常：JS 运行时异常、Promise 异常、资源加载失败
- 行为：点击、PV、路由变更（hashchange / popstate）
- 上报：支持 sendBeacon / xhr / image（按配置选择）

## Docs

新人接手与设计沉淀文档在 [.docs/README.md](./.docs/README.md)。

## Install

```bash
pnpm add quicktrace-platform-browser
```

如需框架增强能力：

```bash
pnpm add quicktrace-integration-react
pnpm add quicktrace-integration-vue
```

## Usage

### Browser

```ts
import { init } from "quicktrace-platform-browser";

init({
  url: "http://127.0.0.1:9800/reportData",
  appId: "10000",
  batchSize: 50
});
```

### Vue2

```ts
import Vue from "vue";
import QuickTraceVue from "quicktrace-integration-vue";

Vue.use(QuickTraceVue, {
  url: "http://127.0.0.1:9800/reportData",
  appId: "10000",
  batchSize: 50
});
```

### React

```ts
import React from "react";
import { setup, errorBoundary } from "quicktrace-integration-react";

setup({
  url: "http://127.0.0.1:9800/reportData",
  appId: "10000",
  batchSize: 50
});

export class MyErrorBoundary extends React.Component<React.PropsWithChildren> {
  componentDidCatch(err: unknown, info: unknown) {
    errorBoundary(err, info);
  }

  render() {
    return this.props.children;
  }
}
```

## Local Demo Server

本地接收上报的 demo 在 examples/report-server：

```bash
pnpm --dir examples/report-server install
pnpm --dir examples/report-server start
```

## Development

```bash
pnpm install
pnpm -r build
```

## TODO

- **支持按类型分类上报（error、behavior、perf）；**
- **支持本地存储兜底重试（localStorage + retry 机制）；**
- **多 tab 通信同步（BroadcastChannel）避免重复；**
- **上报失败重试（指数退避或最大重试次数）；**
- **支持队列暂停、恢复、销毁（供插件统一控制）。**
- 采样率问题

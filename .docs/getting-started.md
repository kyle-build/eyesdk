# 开发上手（能跑起来）

## 仓库结构

- `packages/core`：平台无关内核（配置、缓存、工具等）
- `packages/platform-browser`：浏览器采集与上报（performance/error/behavior/request）
- `packages/integration-react`：React 集成（初始化 + ErrorBoundary 辅助上报）
- `packages/integration-vue`：Vue2 集成（初始化 + Vue.config.errorHandler 挂钩）
- `examples/report-server`：本地接收上报的 demo server（Express）

## 环境要求

- Node.js（建议用 LTS）
- pnpm

## 安装依赖

在仓库根目录：

```bash
pnpm install
```

## 构建

```bash
pnpm run build
```

说明：

- 根脚本等价于 `pnpm -r build`，递归执行 workspace 各包的 `build`。
- 当前各包是 `tsc -p tsconfig.json` 输出到 `dist/`。

## 跑本地接收端（用于验证上报）

```bash
pnpm --dir examples/report-server install
pnpm --dir examples/report-server start
```

默认会起一个 `POST /reportData` 接口（见 [server.js](../examples/report-server/server.js)）。

## 在你的业务项目里接入验证

### Browser

```ts
import { init } from "quicktrace-platform-browser";

init({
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

## 本地调试方式（推荐路径）

- 先用 demo server 确认“确实收到上报”。
- 再在浏览器 Network 里看请求：
  - `sendBeacon`：可能不会出现在常规 XHR/fetch 列表（不同浏览器表现不一）。
  - `xhr`：会显示为 `POST /reportData`，请求体是 JSON 字符串（当前未设置 `Content-Type`）。
  - `img`：会是 `GET /reportData?data=...`，payload 在 query string 里。


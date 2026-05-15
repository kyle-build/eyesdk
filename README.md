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

## Current Status

当前版本已经具备前端监控 SDK 的基础骨架，适合本地联调、Demo 演示和最小可用验证：

- 已完成 Browser 侧三类采集能力：`performance`、`error`、`behavior`
- 已完成基础上报链路：内存队列聚合 + `sendBeacon` / `xhr` / `image`
- 已完成 React / Vue2 的最小集成层
- 已具备 monorepo 包拆分，核心边界比较清晰

当前实现更偏向“可运行的 PoC 版本”，离“可稳定上线的生产版 SDK”还有一些工程化能力待补齐，主要集中在：

- 队列可靠性：未达到 `batchSize` 时缺少定时 flush 和页面卸载兜底
- 初始化幂等：重复 `init` 后可能重复监听、重复上报
- SPA 路由覆盖：暂未覆盖 `history.pushState` / `replaceState`
- 指标准确性：部分性能指标时间轴和最终取值策略仍可优化
- 兼容与隐私：个别字段依赖非标准属性，点击数据也缺少脱敏/截断策略
- 测试保障：仓库已预留 `vitest` 脚本，但目前没有成体系的自动化测试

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

## Checklist

下面这份清单把“当前已经具备什么”和“下一步优先补什么”放在一起，方便作为 README 自查项和后续迭代路线图。

### 已有能力

- [x] Browser 平台初始化入口
- [x] 基础配置项：`url`、`projectName`、`appId`、`userId`、`isImageUpload`、`batchSize`
- [x] JS 运行时错误采集
- [x] Promise 未处理异常采集
- [x] 资源加载错误采集
- [x] 资源性能、FP/FCP、LCP、fetch、xhr 采集
- [x] 点击、PV、基础路由变化采集
- [x] `sendBeacon` / `xhr` / `image` 三种传输方式
- [x] React / Vue2 集成入口
- [x] 本地 demo server 用于接收上报

### 当前短板

- [ ] 批量队列只有内存缓存，缺少定时 flush 和页面关闭前兜底上报
- [ ] 队列读取后整体清空，存在并发场景下的潜在丢数风险
- [ ] Browser `init()` 缺少全局幂等控制和 teardown 能力
- [ ] `page-change` 未覆盖 `pushState` / `replaceState`
- [ ] SPA 导航不会自动产生新的 PV 事件
- [ ] `window.onerror` 直接覆写，和宿主/其他 SDK 可能互相影响
- [ ] 部分浏览器兼容性处理不足，例如非标准事件字段
- [ ] 点击采集包含 `innerHTML` / `outerHTML`，需要长度控制和隐私脱敏
- [ ] 上报通道缺少失败重试、超时控制和更细的降级策略
- [ ] 仓库缺少自动化测试覆盖主链路

## Roadmap

### P0 - 先补可靠性

- [ ] 增加定时 flush 机制，避免小流量页面长期积压
- [ ] 在 `pagehide` / `visibilitychange` / `beforeunload` 阶段触发兜底上报
- [ ] 重构 batch 队列，避免“读取快照后清空”带来的潜在丢数
- [ ] 支持队列暂停、恢复、销毁，便于插件统一控制

### P1 - 补场景覆盖

- [ ] 支持 `history.pushState` / `history.replaceState` 路由监听
- [ ] 支持 SPA 场景下的自动 PV 更新
- [ ] 支持按事件类型分类上报：`error` / `behavior` / `performance`
- [ ] 增加重复初始化保护，避免重复挂载监听器

### P2 - 补生产可用性

- [ ] 支持本地存储兜底重试，例如 `localStorage` / `IndexedDB`
- [ ] 支持上报失败重试、指数退避和最大重试次数
- [ ] 支持采样率与限流，避免异常风暴冲垮上报端
- [ ] 支持多 tab 通信同步，减少重复上报
- [ ] 增加隐私脱敏、字段裁剪和 payload 大小控制

### P3 - 补工程化

- [ ] 为 core、browser、React、Vue 包补齐单元测试
- [ ] 增加主链路回归用例：错误采集、性能采集、行为采集、batch flush
- [ ] 完善浏览器兼容性说明与约束文档
- [ ] 补充生产接入建议和排障文档

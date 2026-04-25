# 架构与数据流

QuickTrace 的整体设计是典型的“分层 + 插件化采集点”：

- `core`：只做平台无关的配置/缓存/工具/类型，不接触浏览器 API。
- `platform-browser`：只做浏览器侧采集与上报能力，把采集事件转成统一的上报数据并送入 batch。
- `integration-*`：只做框架场景对接（生命周期钩子、错误边界），不实现采集细节。

## 模块边界与依赖方向

依赖方向固定为：

```
integration-react ─┐
integration-vue  ──┼──> platform-browser ──> core
                   └──> core
```

约束：

- `core` 不应依赖任何浏览器/框架包（避免“内核被平台绑死”）。
- `platform-browser` 不应依赖 React/Vue（避免业务/框架渗入采集层）。
- `integration-*` 不应复制/改写采集逻辑，只复用 browser 的 init 与 report 能力。

## 初始化流程（Browser）

入口：`init(options)`（[packages/platform-browser/src/index.ts](../packages/platform-browser/src/index.ts)）

1. `setConfig(options)`：写入全局配置（[packages/core/src/config/config.ts](../packages/core/src/config/config.ts)）
2. 启动采集装配：
   - `performance()`：性能与请求耗时
   - `error()`：错误采集
   - `behavior()`：用户行为采集

所有采集点最终会调用 `lazyReportBatch(data)`（[packages/platform-browser/src/request/report.ts](../packages/platform-browser/src/request/report.ts)）。

## 采集链路（从事件到 reportData）

### Performance

装配入口：`performance/index.ts`（[packages/platform-browser/src/performance/index.ts](../packages/platform-browser/src/performance/index.ts)）

典型采集点：

- `fetch`：覆写 `window.fetch`，在 `then/catch` 里补齐 `endTime/duration/status`（[fetch.ts](../packages/platform-browser/src/performance/fetch.ts)）
- `xhr`：覆写 `XMLHttpRequest.open/send`，在 `loadend` 里计算耗时并上报（[xhr.ts](../packages/platform-browser/src/performance/xhr.ts)）
- `PerformanceObserver(resource)`：上报资源条目（[observer-entries.ts](../packages/platform-browser/src/performance/observer-entries.ts)）
- `pageshow` 相关：估算 load（[observer-load.ts](../packages/platform-browser/src/performance/observer-load.ts)）

### Error

装配入口：`error/index.ts`（[packages/platform-browser/src/error/index.ts](../packages/platform-browser/src/error/index.ts)）

典型采集点：

- `window.onerror`：JS 运行时异常（[js-error.ts](../packages/platform-browser/src/error/js-error.ts)）
- `unhandledrejection`：Promise 异常（[promise-error.ts](../packages/platform-browser/src/error/promise-error.ts)）
- 捕获阶段 `error`：资源加载失败（[resource-error.ts](../packages/platform-browser/src/error/resource-error.ts)）

### Behavior

装配入口：`behavior/index.ts`（[packages/platform-browser/src/behavior/index.ts](../packages/platform-browser/src/behavior/index.ts)）

典型采集点：

- 点击：`mousedown/touchstart`（[on-click.ts](../packages/platform-browser/src/behavior/on-click.ts)）
- 路由：`hashchange/popstate`（[page-change.ts](../packages/platform-browser/src/behavior/page-change.ts)）
- PV：初始化时上报一次（[pv.ts](../packages/platform-browser/src/behavior/pv.ts)）

## batch 与 transport（上报策略）

### batch（内存队列）

入口：`lazyReportBatch(data)`（[report.ts](../packages/platform-browser/src/request/report.ts)）

- `addCache(data)`：把采集事件 push 到内存数组（[cache.ts](../packages/core/src/cache/cache.ts)）
- 当 `cache.length >= config.batchSize`：
  - `report(cacheCopy)`
  - `clearCache()`

注意：当前 batch 仅有“按数量触发”，没有“按时间触发/flush on unload/失败重试/持久化兜底”等能力（见根 README 的 TODO）。

### transport（发送通道选择）

`report(data)` 会把 payload 统一包成：

```json
{
  "id": "unique-id",
  "data": "event 或 event[]"
}
```

发送优先级（[report.ts](../packages/platform-browser/src/request/report.ts)）：

1. `config.isImageUpload === true` → `imgRequest`（GET + query string）
2. 支持 `navigator.sendBeacon` → `beaconRequest`
3. 否则 fallback → `xhrRequest`

两点实现细节很关键：

- `xhrRequest`/`beaconRequest` 会优先用 `requestIdleCallback` 延后发送（避免抢主线程）。
- `report.ts` 在模块初始化时缓存了 `XMLHttpRequest.prototype.open/send` 的原始引用，并在 `xhrRequest` 中强制调用“原始 open/send”，用来避免被 `performance/xhr.ts` 的覆写逻辑二次采集导致递归上报。


# 调试、测试与常见问题

## 调试 Checklist（从“没上报”开始排）

1. `url` 是否配置且可访问
   - `config.url` 为空会直接不发送（[report.ts](../packages/platform-browser/src/request/report.ts)）
2. `batchSize` 是否太大
   - 只有达到 `cache.length >= batchSize` 才会触发发送（[lazyReportBatch](../packages/platform-browser/src/request/report.ts)）
3. transport 走的是什么通道
   - `isImageUpload=true`：请求会是 GET + query string
   - 否则优先 `sendBeacon`，再 fallback `xhr`
4. demo server 是否在跑
   - `examples/report-server` 默认监听 9800，接口是 `POST /reportData`（[server.js](../examples/report-server/server.js)）

## 如何快速验证“SDK 真的在工作”

推荐用一个最小页面复现：

- 初始化时直接把 `batchSize` 调小（例如 `1` 或 `2`）
- 打开页面后立即触发一个点击、或发起一次 XHR/fetch
- 在 Network 观察：
  - `xhr`：会看到 `POST /reportData`，请求体是一段 JSON 字符串
  - `sendBeacon`：浏览器里展示不稳定，必要时从服务端日志验证

## requestIdleCallback 的影响

`xhrRequest` / `beaconRequest` 会优先走 `requestIdleCallback` 延后发送（[report.ts](../packages/platform-browser/src/request/report.ts)）。

现象：

- 页面很忙或很快关闭时，上报可能延后或丢失（当前没有 unload flush / 重试）。

验证时建议：

- 先把 `batchSize` 调小，再在页面停留几秒钟观察请求是否出现。

## 避免“上报请求被自己采集”递归的问题

SDK 对 XHR 性能采集是通过覆写 `XMLHttpRequest.open/send` 实现的（[performance/xhr.ts](../packages/platform-browser/src/performance/xhr.ts)）。

上报 fallback 也使用 XHR，但 `request/report.ts` 在模块加载时缓存了原始 `open/send`，并在发送时强制用原始方法，从而避免上报请求被性能采集再次捕获导致递归上报（[request/report.ts](../packages/platform-browser/src/request/report.ts)）。

## 测试（vitest）

根目录脚本是 `pnpm -r test`（[package.json](../package.json)），各包当前使用：

```bash
vitest run --passWithNoTests
```

如果要给某个采集点补测试，建议：

- 把与浏览器 API 强耦合的逻辑拆成纯函数（更好测）
- 对 `window.fetch/XMLHttpRequest` 这类覆写行为，用 `jsdom` 环境做最小 mock（仓库 vitest 默认就是 `jsdom`）

## 常见问题

### 为什么 demo server 收不到 JSON？

`xhrRequest` 发送的是字符串 body，但没有设置 `Content-Type`。demo server 同时启用了 `bodyParser.json()` 和 `bodyParser.text()`（[server.js](../examples/report-server/server.js)），因此能接到；如果你的接收端只解析 JSON，可能会失败。

建议：

- 接收端支持 `text/plain` 并对字符串做 `JSON.parse`，或
- 后续 SDK 在 `xhrRequest` 显式设置 `Content-Type: application/json`（属于行为变更，需要联动服务端验收）。

# 配置与数据模型

## QuickTraceConfig（初始化配置）

配置定义在 [packages/core/src/config/config.ts](../packages/core/src/config/config.ts)：

- `url?: string`：上报地址（为空则不发送）
- `projectName?: string`：项目名（当前仅作为配置存储，未进入 payload）
- `appId?: string`：应用标识（当前仅作为配置存储，未进入 payload）
- `userId?: string`：用户标识（当前仅作为配置存储，未进入 payload）
- `isImageUpload?: boolean`：是否强制走 image 上报
- `batchSize?: number`：batch 阈值（达到数量触发发送）

注意：

- 目前 `appId/userId/projectName` 没有被拼进事件或 envelope，如果接收端需要这些字段，需要在后续版本把它们注入上报数据（属于“协议变更”）。

## 上报 envelope（transport 层 payload）

上报入口：`report(data)`（[packages/platform-browser/src/request/report.ts](../packages/platform-browser/src/request/report.ts)）

最终发送的字符串是：

```json
{
  "id": "unique-id",
  "data": {}
}
```

- `id`：本次上报请求 ID（由 `generateUniqueId()` 生成）
- `data`：单条事件对象或事件数组（batch 触发时为数组）

## 事件通用字段约定

当前事件没有集中 schema 文件，采集点以“按需拼对象”为主。为了新人改动时不踩坑，可以先按下面约定理解：

- `type`：一级分类
  - `"performance"`：性能/请求耗时
  - `"error"`：异常
  - `"behavior"`：行为
- `subType`：二级子类型（例如 `fetch`/`xhr`/`resource`/`click` 等）
- `startTime`：事件开始时间
  - 部分使用 `performance.now()`，部分使用 `Date.now()`，部分使用事件 `timeStamp`（存在单位/基准不一致的情况）

建议（后续演进方向）：

- 统一 `startTime` 的时间基准（例如统一使用 `performance.now()` 并配套 `timeOrigin` 或统一用 epoch 毫秒）。
- 增加 `schemaVersion`，避免服务端解析随着字段变化而脆弱。

## 已实现事件（按源码归纳）

### behavior: click

类型定义在 core（[ClickReport](../packages/core/src/types/on-click.ts)），采集点在 browser（[on-click.ts](../packages/platform-browser/src/behavior/on-click.ts)）。

字段要点：

- `target`：标签名（`DIV`/`BUTTON` 等）
- `innerHtml/outerHtml`：点击元素的 HTML 字符串
- `path`：事件路径（若浏览器支持 `composedPath()`）

安全注意：

- `innerHtml/outerHtml/path` 可能包含用户输入、业务数据或敏感信息，接入生产前应评估是否需要脱敏/裁剪（例如只保留 tag/class/id，禁止上报 innerHTML）。

### behavior: pv / hashchange / popstate

见：

- [pv.ts](../packages/platform-browser/src/behavior/pv.ts)
- [page-change.ts](../packages/platform-browser/src/behavior/page-change.ts)

包含 `pageUrl/referrer/from/to/uuid` 等字段。

### error: js / promise / resource

见：

- [js-error.ts](../packages/platform-browser/src/error/js-error.ts)
- [promise-error.ts](../packages/platform-browser/src/error/promise-error.ts)
- [resource-error.ts](../packages/platform-browser/src/error/resource-error.ts)

安全注意：

- `resource-error` 中的 `target.outerHTML` 可能暴露页面结构与业务信息；需要评估脱敏策略。

### performance: fetch / xhr / resource / paint / fcp / lcp / load

见 `packages/platform-browser/src/performance/` 目录。

字段大体包含：

- `url/method/status/success`
- `startTime/endTime/duration`


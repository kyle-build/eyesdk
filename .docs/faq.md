# FAQ

## 为什么我触发了事件但没有任何上报请求？

优先检查：

- `url` 是否为空（为空直接不发送）
- `batchSize` 是否太大（达到阈值才发送）
- 是否走了 `sendBeacon`（Network 面板不一定稳定可见）

细节排查见 [debugging.md](./debugging.md)。

## 上报为什么是字符串而不是 JSON？

当前 `xhrRequest` 发送的是字符串 body 且未设置 `Content-Type`，demo server 同时支持 `json/text` 所以能接到。

建议接收端支持 `text/plain` 并对 body 做 `JSON.parse`，或在后续版本里给 SDK 增加 `Content-Type: application/json` 并联动服务端验收。

## 点击/资源错误里为什么会带 HTML？

为了方便复现与定位，click 与 resource error 采集点会把 `innerHTML/outerHTML` 带上。

生产环境需要评估合规与敏感信息风险，常见做法是：

- 只保留 tag/class/id 等结构化信息
- 对文本内容做截断/脱敏
- 禁止上报 innerHTML

## 我想新增一个采集点，应该放哪里？

原则：

- 平台无关：放 `core`（但 core 不要触碰浏览器 API）
- Browser 采集：放 `packages/platform-browser/src/{performance|error|behavior}`，并在对应的 `index.ts` 装配入口注册
- React/Vue 场景：放 `integration-*`，只做框架钩子与补充上下文，不要复制采集逻辑


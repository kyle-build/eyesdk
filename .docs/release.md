# 构建与发布

## 构建

根目录：

```bash
pnpm install
pnpm run build
```

说明：

- `pnpm run build` 等价于 `pnpm -r build`，会递归执行各包的 `tsc -p tsconfig.json`。
- 构建产物在各包的 `dist/`。

## 版本管理

各包均有独立 `version` 字段（例如 [packages/platform-browser/package.json](../packages/platform-browser/package.json)），当前仓库没有内置的版本联动或 changelog 生成脚本。

建议的最小约定（不改工具链也能落地）：

- 只改动某个包时：只 bump 该包版本，并确认依赖方是否需要同步 bump（例如 integration 包依赖 platform-browser）。
- 变更包含“上报协议/字段”时：按 breaking/change/additive 的影响决定 semver（至少在版本号上有可追踪性）。

## 发布（当前状态说明）

仓库目前未提供 `publish` 脚本（例如 changesets / lerna / release-it 等）。

如果你需要把某个包发布到 npm registry，通常做法是：

- 进入对应包目录（例如 `packages/platform-browser`）
- 确保已构建（`dist/` 已生成）
- 使用 npm/pnpm 的发布命令发布该包

发布前请确认：

- `package.json` 的 `main/types/exports` 指向 `dist` 正确（各包已配置）
- `type: "module"` 对你的使用方是否兼容（当前为 ESM）


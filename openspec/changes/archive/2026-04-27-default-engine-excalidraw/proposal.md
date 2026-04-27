## Why

目前打开画布的快捷键 `ctrl+shift+c` 和 `/draw` 命令在不传参数时默认使用 tldraw 引擎，但 Excalidraw 更轻量、界面更简洁，且支持手绘风格，更适合快速草图场景，符合大多数用户的使用习惯。

## What Changes

- 将 `openCanvas` 函数的默认引擎参数从 `"tldraw"` 改为 `"excalidraw"`
- 将 `parseDrawEngine` 的兜底返回值从 `"tldraw"` 改为 `"excalidraw"`
- 快捷键 `ctrl+shift+c` 和无参数的 `/draw` 命令将自动打开 Excalidraw 画布
- 用户仍可通过 `/draw tldraw` 显式指定 tldraw 引擎

## Capabilities

### New Capabilities

_(无新能力，属于现有行为变更)_

### Modified Capabilities

- `default-engine`: 默认引擎从 tldraw 切换为 excalidraw，影响所有不显式传入引擎参数的入口

## Impact

- **受影响文件**：`draw.ts`（单文件项目）
- **受影响位置**：`openCanvas` 默认参数（约第 182 行）、`parseDrawEngine` 返回逻辑（约第 332 行）
- **无破坏性变更**：用户仍可通过 `/draw tldraw` 或 `/draw excalidraw` 显式选择引擎，行为不变
- **无 API 变更**：HTTP 服务端行为不变，仅默认值不同

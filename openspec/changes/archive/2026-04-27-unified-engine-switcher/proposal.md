## Why

目前每次调用 `/draw` 命令或快捷键时，用户必须在启动前就决定使用哪个引擎，且一旦打开后无法切换，只能关掉重开一个新标签页。将引擎选择下沉到页面内，让用户在绘图过程中可以随时切换，体验更流畅。

## What Changes

- 服务端不再基于 `engine` URL 参数分叉渲染两套独立 HTML，改为统一渲染一个页面
- 页面右下角提交区域增加 select 下拉菜单，供用户切换引擎（tldraw / excalidraw）
- 切换引擎时懒加载：卸载当前引擎组件，挂载目标引擎组件；各引擎状态独立持久化到 localStorage，切换后可恢复
- `/draw [tldraw|excalidraw]` 命令参数保留，但语义由"打开指定引擎页面"变为"打开统一页面并设置初始引擎"
- 删除 `renderTldrawPage()` 和 `renderExcalidrawPage()` 两个独立渲染函数，合并为 `renderUnifiedPage(token, initialEngine)`

## Capabilities

### New Capabilities
- `engine-switcher`: 页面内引擎切换能力——通过 select 组件在 tldraw 与 excalidraw 间切换，每个引擎独立保存/恢复画布状态

### Modified Capabilities
- `default-engine`: 默认引擎仍为 Excalidraw，但"URL engine 参数决定渲染哪个页面"的 scenario 需更新为"URL engine 参数决定统一页面的初始引擎"

## Impact

- `draw.ts`：`handleRequest` 路由逻辑、`openCanvas` 函数、`renderTldrawPage` / `renderExcalidrawPage` → `renderUnifiedPage`
- 无新增外部依赖（tldraw、excalidraw、React 版本不变）
- 不影响 `/submit`、`/events`、`/closed` 等 API 端点

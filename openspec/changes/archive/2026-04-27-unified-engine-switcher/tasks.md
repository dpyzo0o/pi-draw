## 1. 服务端重构

- [x] 1.1 新增 `renderUnifiedPage(token: string, initialEngine: DrawEngine): string` 函数，生成包含两个引擎懒加载逻辑的统一 HTML 页面
- [x] 1.2 修改 `handleRequest` 中 `/draw` 路由：不再读取 `engine` 参数分叉渲染，统一调用 `renderUnifiedPage(token, parseDrawEngine(url.searchParams.get("engine")))`
- [x] 1.3 删除 `renderTldrawPage()` 和 `renderExcalidrawPage()` 两个独立渲染函数

## 2. 页面 UI 结构

- [x] 2.1 在 `renderUnifiedPage` 的 HTML 中，将 `INITIAL_ENGINE` JS 常量注入为服务端传入的 `initialEngine` 值
- [x] 2.2 在 `.draw-submit-wrap` 区域的 submit 按钮左侧增加 `<select id="engine-select">` 元素，包含 `excalidraw` 和 `tldraw` 两个 option，初始选中值为 `INITIAL_ENGINE`
- [x] 2.3 为 select 添加与 submit 按钮风格协调的 CSS 样式

## 3. React 组件重构

- [x] 3.1 将 `submitting`、`feedbackState` 等状态迁入 React，使用 `React.useState`
- [x] 3.2 新增 `activeEngine` state（`React.useState(INITIAL_ENGINE)`），驱动引擎组件的条件渲染
- [x] 3.3 使用 `React.useRef` 管理 `editorRef`（tldraw）和 `excalidrawAPIRef`（excalidraw），替代原来的模块级变量
- [x] 3.4 在 `React.useEffect` 中监听 `activeEngine` 变化，切换时主动清空非活跃引擎的 ref（解决 excalidraw API 回调不在 unmount 时触发的问题）
- [x] 3.5 将 submit 按钮和 engine select 迁入 React 组件树，由 React 管理 disabled 状态和点击事件

## 4. 引擎条件渲染与懒加载

- [x] 4.1 实现条件渲染：`activeEngine === 'tldraw'` 时渲染 `<Tldraw>`，否则渲染 `<Excalidraw>`
- [x] 4.2 确认 tldraw `onMount` 返回的 cleanup 函数在 unmount 时正确置空 `editorRef.current`
- [x] 4.3 确认 excalidraw 切走时 `excalidrawAPIRef.current` 被 useEffect 正确清空

## 5. Submit 逻辑适配

- [x] 5.1 修改 `submitDrawing` 函数：根据 `activeEngine` 分支，tldraw 使用 `editorRef.current.toImage()`，excalidraw 使用 `exportToBlob()`
- [x] 5.2 确认 `isReady` 逻辑：`activeEngine === 'tldraw' ? !!editorRef.current : !!excalidrawAPIRef.current`，用于控制 submit 按钮 disabled 状态

## 6. 验证

- [x] 6.1 打开页面，默认显示 excalidraw，select 选中值为 "excalidraw"
- [x] 6.2 切换到 tldraw，canvas 正常渲染，submit 按钮在 tldraw 挂载后变为可用
- [x] 6.3 在 tldraw 画内容，切换到 excalidraw，再切回 tldraw，内容恢复
- [x] 6.4 在 excalidraw 画内容，切换到 tldraw，再切回 excalidraw，内容恢复
- [x] 6.5 `/draw tldraw` 命令打开页面，初始 select 选中 "tldraw"
- [x] 6.6 `ctrl+shift+c` 打开页面，初始 select 选中 "excalidraw"
- [x] 6.7 两个引擎分别 submit，截图均能正确插入 prompt

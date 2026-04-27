## Context

当前 `draw.ts` 维护两套独立的 HTML 渲染函数（`renderTldrawPage` / `renderExcalidrawPage`），服务端在处理 `/draw` 请求时根据 `engine` URL 参数分叉，每次打开都是一个全新的独立页面。切换引擎必须关闭当前页面、重新执行命令。

两套页面存在大量重复代码（submit 按钮逻辑、SSE 连接、页面关闭通知），维护成本较高。

## Goals / Non-Goals

**Goals:**
- 合并为单一统一页面，通过页面内 select 切换引擎
- 切换时懒加载目标引擎，各引擎画布状态独立持久化
- 消除两套页面间的重复代码

**Non-Goals:**
- 不支持跨引擎转换画布内容（tldraw ↔ excalidraw 数据格式不兼容）
- 不改变 `/submit`、`/events`、`/closed` 等 HTTP 端点的行为
- 不升级 tldraw / excalidraw / React 版本

## Decisions

### 决策 1：UI 控件使用 select，放置在右下角提交区域

**选择**：在现有 `.draw-submit-wrap` 区域内的 submit 按钮左侧增加 `<select>` 元素。

**理由**：
- 右下角区域已经存在，不额外占用 canvas 空间
- 两个引擎（尤其是 tldraw）自带顶部工具栏，顶部加 tab 会产生视觉冲突
- select 语义清晰，实现简单

**备选方案**：顶部 tab 栏——放弃，因与引擎自带 UI 冲突。

---

### 决策 2：懒加载策略（unmount + mount）

**选择**：切换引擎时卸载当前引擎组件，挂载目标引擎组件。

**理由**：
- tldraw 和 excalidraw 均从 CDN 加载，同时挂载两者会造成不必要的网络请求和内存占用
- 两个引擎都有内置持久化，unmount 后状态不丢失，remount 可自动恢复

**备选方案**：两者同时挂载、用 CSS `display:none` 切换——放弃，启动时加载双倍资源。

---

### 决策 3：将 submit 按钮和 select 迁入 React 组件树

**选择**：整个 UI（canvas + submit 区域）统一用 React 管理，原来的 vanilla JS 逻辑迁入 React hooks。

**理由**：
- `activeEngine` 状态需要同时影响：渲染哪个引擎、submit 时调用哪套 API、按钮的 disabled 状态
- 用 React state 驱动比模块级变量 + 命令式 DOM 操作更清晰
- `useRef` 管理 `editorRef` / `excalidrawAPIRef`，生命周期与组件绑定

**关键细节**：
- tldraw `onMount` 返回 cleanup 函数，unmount 时自动置 `editorRef.current = null` ✓
- excalidraw `excalidrawAPI` 回调仅在 mount 时触发，unmount 时不自动清空——需在 `useEffect` 监听 `activeEngine` 变化时手动清理对应 ref

---

### 决策 4：服务端保留 `engine` 参数作为初始引擎 hint

**选择**：`/draw?engine=tldraw` 仍然有效，但含义变为"统一页面的初始选中引擎"，而非"渲染哪个引擎的独立页面"。

**理由**：保持 `/draw tldraw` 命令向后兼容，用户行为预期不变；服务端只需将 `initialEngine` 注入 HTML 的 JS 常量即可。

---

### 决策 5：状态持久化 key 不变

| 引擎 | 持久化方式 | Key |
|---|---|---|
| tldraw | 内置 `persistenceKey` → IndexedDB | `"pi-draw-canvas"` |
| excalidraw | 手动 `onChange` → localStorage | `"pi-draw-excalidraw-canvas"` |

两者各自独立，切换后回来可恢复。无需额外改动。

## Risks / Trade-offs

- **首次切换引擎有延迟**：懒加载意味着切换时才开始从 CDN 拉取目标引擎的 JS。对于本地开发场景（CDN 缓存通常已热），影响可接受。

- **excalidraw ref 清理依赖 useEffect**：如果 React 在极短时间内多次切换引擎，理论上存在 ref 残留窗口。实际上用户手动操作 select 不会触发此场景，风险极低。

- **两套 submit 逻辑仍然存在**：虽然合并到一个文件，但 `submitDrawing` 内部仍需 `if activeEngine === 'tldraw'` 分支。这是两个引擎 API 差异的必然结果，无法消除。

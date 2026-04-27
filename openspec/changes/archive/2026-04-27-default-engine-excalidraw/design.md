## Context

`pi-draw` 是一个单文件 TypeScript 项目（`draw.ts`），集成了 tldraw 和 Excalidraw 两种绘图引擎。默认引擎由两处代码控制：

1. `openCanvas(ctx, engine: DrawEngine = "tldraw")` — 函数默认参数
2. `parseDrawEngine(args)` — 未识别引擎时的兜底返回值

当前默认为 tldraw，本次变更将两处均改为 `"excalidraw"`。

## Goals / Non-Goals

**Goals:**
- 快捷键 `ctrl+shift+c` 默认打开 Excalidraw
- `/draw` 命令不带参数时默认打开 Excalidraw
- 通过 URL 访问时不传 `engine` 参数默认渲染 Excalidraw 页面

**Non-Goals:**
- 不移除 tldraw 支持（仍可通过 `/draw tldraw` 显式使用）
- 不新增引擎别名或配置文件
- 不修改 HTML 模板渲染逻辑

## Decisions

### 修改两处代码而非一处

`openCanvas` 的默认参数和 `parseDrawEngine` 的兜底逻辑各自独立工作，前者服务于 programmatic 调用（快捷键），后者服务于用户输入解析（命令和 URL）。两处均需修改才能保证所有入口一致。

**备选方案**：只改 `parseDrawEngine` 并让 `openCanvas` 调用它 — 但这会引入不必要的重构，超出本次变更范围。

### 不引入配置项

默认引擎属于产品偏好决策，不需要运行时可配置。硬编码即可，保持代码简单。

## Risks / Trade-offs

- [习惯风险] 已有用户依赖默认 tldraw → 仍可通过 `/draw tldraw` 恢复，影响有限
- [一致性] 两处需同时修改，漏改一处会导致不同入口行为不一致 → 任务中明确列出两处改动

## Migration Plan

1. 修改 `draw.ts` 中两处默认值
2. 无需数据迁移，无需部署流程变更
3. 回滚：将两处 `"excalidraw"` 改回 `"tldraw"` 即可

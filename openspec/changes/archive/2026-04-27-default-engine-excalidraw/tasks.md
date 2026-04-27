## 1. 修改默认引擎

- [x] 1.1 将 `draw.ts` 中 `openCanvas` 函数的默认参数从 `"tldraw"` 改为 `"excalidraw"`（约第 182 行）
- [x] 1.2 将 `draw.ts` 中 `parseDrawEngine` 函数的兜底返回值从 `"tldraw"` 改为 `"excalidraw"`（约第 332 行）

## 2. 验证

- [x] 2.1 确认快捷键 `ctrl+shift+c` 打开 Excalidraw 画布
- [x] 2.2 确认 `/draw` 不带参数打开 Excalidraw 画布
- [x] 2.3 确认 `/draw tldraw` 仍正常打开 tldraw 画布
- [x] 2.4 确认 `/draw excalidraw` 和 `/draw excal` 正常打开 Excalidraw 画布

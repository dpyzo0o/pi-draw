## MODIFIED Requirements

### Requirement: Default drawing engine is Excalidraw
当用户未显式指定引擎时，系统 SHALL 使用 Excalidraw 作为默认绘图引擎。

#### Scenario: 快捷键打开画布使用 Excalidraw
- **WHEN** 用户按下 `ctrl+shift+c` 快捷键
- **THEN** 系统 SHALL 打开 Excalidraw 画布

#### Scenario: 无参数 /draw 命令使用 Excalidraw
- **WHEN** 用户执行 `/draw` 命令且不带任何参数
- **THEN** 系统 SHALL 打开 Excalidraw 画布

#### Scenario: URL 不带 engine 参数使用 Excalidraw
- **WHEN** 浏览器访问 `/draw` 路径且不携带 `engine` 查询参数
- **THEN** 服务器 SHALL 渲染 Excalidraw 页面

#### Scenario: 显式指定 tldraw 仍可正常打开
- **WHEN** 用户执行 `/draw tldraw`
- **THEN** 系统 SHALL 打开 tldraw 画布

#### Scenario: 显式指定 excalidraw 正常打开
- **WHEN** 用户执行 `/draw excalidraw` 或 `/draw excal`
- **THEN** 系统 SHALL 打开 Excalidraw 画布

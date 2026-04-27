## Purpose
当用户未显式指定引擎时，系统使用 Excalidraw 作为统一画布页面的默认初始引擎。

## Requirements

### Requirement: Default drawing engine is Excalidraw
当用户未显式指定引擎时，系统 SHALL 使用 Excalidraw 作为默认绘图引擎。

#### Scenario: 快捷键打开画布使用 Excalidraw
- **WHEN** 用户按下 `ctrl+shift+c` 快捷键
- **THEN** 系统 SHALL 打开统一画布页面，且初始活跃引擎 SHALL 为 Excalidraw

#### Scenario: 无参数 /draw 命令使用 Excalidraw
- **WHEN** 用户执行 `/draw` 命令且不带任何参数
- **THEN** 系统 SHALL 打开统一画布页面，且初始活跃引擎 SHALL 为 Excalidraw

#### Scenario: URL 不带 engine 参数默认 Excalidraw
- **WHEN** 浏览器访问 `/draw` 路径且不携带 `engine` 查询参数
- **THEN** 服务器 SHALL 渲染统一画布页面，且页面初始活跃引擎 SHALL 为 Excalidraw

#### Scenario: 显式指定 tldraw 作为初始引擎
- **WHEN** 用户执行 `/draw tldraw`
- **THEN** 系统 SHALL 打开统一画布页面，且初始活跃引擎 SHALL 为 tldraw

#### Scenario: 显式指定 excalidraw 作为初始引擎
- **WHEN** 用户执行 `/draw excalidraw` 或 `/draw excal`
- **THEN** 系统 SHALL 打开统一画布页面，且初始活跃引擎 SHALL 为 Excalidraw

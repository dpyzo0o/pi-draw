## Purpose

统一画布页面内切换绘图引擎、隔离各引擎画布状态，并按当前活跃引擎执行截图导出与提交控件行为。

## Requirements

### Requirement: 页面内提供引擎切换控件
统一画布页面 SHALL 在右下角提交区域内提供 select 下拉菜单，列出所有可用绘图引擎，允许用户在不关闭页面的情况下切换引擎。

#### Scenario: select 控件可见且可交互
- **WHEN** 统一画布页面加载完成
- **THEN** 页面右下角 SHALL 显示包含 "excalidraw" 和 "tldraw" 选项的 select 控件

#### Scenario: 切换引擎后渲染目标引擎
- **WHEN** 用户通过 select 控件选择另一个引擎
- **THEN** 系统 SHALL 卸载当前引擎组件并挂载目标引擎组件

### Requirement: 各引擎画布状态独立持久化
切换引擎时，每个引擎的画布内容 SHALL 独立保存，切换回来后 SHALL 自动恢复之前的状态。

#### Scenario: 切换后再切回状态恢复
- **WHEN** 用户在引擎 A 上绘制内容，切换到引擎 B，再切换回引擎 A
- **THEN** 引擎 A 的画布 SHALL 恢复切换前的内容

#### Scenario: 引擎间状态互不影响
- **WHEN** 用户在引擎 A 上绘制内容后切换到引擎 B
- **THEN** 引擎 B 的画布 SHALL 不包含引擎 A 的内容

### Requirement: submit 按钮使用当前活跃引擎的截图导出 API
点击 Submit 时，系统 SHALL 使用当前活跃引擎对应的截图导出方法生成 PNG。

#### Scenario: tldraw 活跃时使用 tldraw 导出
- **WHEN** 当前活跃引擎为 tldraw 且用户点击 Submit
- **THEN** 系统 SHALL 调用 tldraw 的 `editor.toImage()` 导出 PNG

#### Scenario: excalidraw 活跃时使用 excalidraw 导出
- **WHEN** 当前活跃引擎为 excalidraw 且用户点击 Submit
- **THEN** 系统 SHALL 调用 excalidraw 的 `exportToBlob()` 导出 PNG

### Requirement: 引擎加载期间 submit 按钮保持禁用
切换引擎后，目标引擎 API 就绪前，submit 按钮 SHALL 保持禁用状态。

#### Scenario: 切换中按钮禁用
- **WHEN** 用户切换引擎且目标引擎尚未完成挂载
- **THEN** Submit 按钮 SHALL 处于 disabled 状态

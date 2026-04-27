## Purpose

Pi draw extension 的内部模块组织与发布包内容要求，确保入口、服务端、页面渲染和共享基础类型合理分离，同时保持小项目的根目录平铺结构。

## Requirements

### Requirement: Extension entrypoint remains root draw module
The package SHALL keep `draw.ts` at the repository root as the Pi extension entrypoint referenced by package metadata.

#### Scenario: Pi loads the extension entrypoint
- **WHEN** the package metadata is inspected
- **THEN** the Pi extension path SHALL remain `./draw.ts`

#### Scenario: Entrypoint contains Pi integration responsibilities
- **WHEN** maintainers inspect `draw.ts`
- **THEN** it SHALL primarily contain Pi lifecycle, command, shortcut, browser-opening, status, and prompt-insertion integration logic

### Requirement: Local server responsibilities are isolated
The package SHALL place local HTTP server responsibilities in a root-level `server.ts` module.

#### Scenario: Server module owns HTTP behavior
- **WHEN** maintainers inspect server-related implementation
- **THEN** route handling, submit upload handling, SSE connection tracking, server startup, and server shutdown SHALL be implemented in `server.ts`

#### Scenario: Server module avoids direct Pi UI dependencies
- **WHEN** maintainers inspect `server.ts`
- **THEN** it SHALL not depend directly on Pi extension UI context types for prompt insertion or status updates

### Requirement: Browser page rendering is isolated
The package SHALL place unified draw page rendering in a root-level `page.ts` module.

#### Scenario: Page module owns rendered browser document
- **WHEN** maintainers inspect browser page rendering
- **THEN** the `renderUnifiedPage` implementation and its embedded HTML, CSS, and browser-side script SHALL be located in `page.ts`

#### Scenario: Browser template remains cohesive
- **WHEN** the refactor is complete
- **THEN** the browser page CSS and browser-side script SHALL not be split into separate asset files or additional modules

### Requirement: Shared draw primitives are isolated
The package SHALL place shared draw-engine types, constants, and parsing helpers in a root-level `shared.ts` module.

#### Scenario: Shared module contains cross-module primitives
- **WHEN** maintainers inspect cross-module draw primitives
- **THEN** draw-engine typing, submit result typing, common constants, and draw-engine parsing SHALL be available from `shared.ts`

### Requirement: Runtime package includes all root modules
The package metadata SHALL include every runtime TypeScript module needed by the root extension entrypoint.

#### Scenario: Package files include runtime modules
- **WHEN** package publish metadata is inspected
- **THEN** `draw.ts`, `server.ts`, `page.ts`, `shared.ts`, and `README.md` SHALL be included in packaged files

### Requirement: Refactor preserves drawing behavior
The module-structure refactor SHALL preserve existing user-facing drawing behavior.

#### Scenario: Default draw launch remains Excalidraw
- **WHEN** the user presses `ctrl+shift+c` or runs `/draw` without arguments
- **THEN** the opened unified canvas page SHALL initially use Excalidraw

#### Scenario: Explicit tldraw launch remains supported
- **WHEN** the user runs `/draw tldraw`
- **THEN** the opened unified canvas page SHALL initially use tldraw

#### Scenario: Explicit Excalidraw launch remains supported
- **WHEN** the user runs `/draw excalidraw`
- **THEN** the opened unified canvas page SHALL initially use Excalidraw

#### Scenario: Submit behavior remains unchanged
- **WHEN** the user submits a non-empty drawing from the active engine
- **THEN** the system SHALL export a PNG, save it under `/tmp/pi-draw-*.png`, and append its `@path` reference to the current prompt when Pi UI context is available

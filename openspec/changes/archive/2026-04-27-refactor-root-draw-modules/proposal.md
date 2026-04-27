## Why

`draw.ts` has grown to 636 lines because it combines the Pi extension entrypoint, local HTTP server, upload handling, and the browser page template in one file. This makes small changes harder to review and increases the risk of accidentally touching unrelated responsibilities.

## What Changes

- Split the current monolithic `draw.ts` into a small set of root-level TypeScript modules:
  - `draw.ts` remains the Pi extension entrypoint.
  - `server.ts` owns the local HTTP server, routes, SSE connection tracking, PNG upload handling, and shutdown.
  - `page.ts` owns `renderUnifiedPage()` and the embedded browser HTML/CSS/client React template.
  - `shared.ts` owns shared constants, types, and draw-engine parsing.
- Keep files in the repository root; do not introduce a `src/` directory.
- Keep the browser page template together in `page.ts`; do not split CSS/client code into many additional files.
- Update package publishing metadata so all runtime TypeScript modules are included.
- Preserve existing user-facing behavior for `/draw`, `ctrl+shift+c`, default Excalidraw selection, engine switching, screenshot submission, local server binding, and prompt insertion.

## Capabilities

### New Capabilities
- `module-structure`: Internal module organization and packaging requirements for the Pi draw extension.

### Modified Capabilities
- None.

## Impact

- Affected files: `draw.ts`, `package.json`, and new root-level modules `server.ts`, `page.ts`, `shared.ts`.
- No intended changes to public commands, shortcuts, HTTP endpoints, browser UI behavior, or drawing/export behavior.
- No new runtime dependencies and no new build system.

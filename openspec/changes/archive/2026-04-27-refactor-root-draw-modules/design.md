## Context

The extension currently exposes a single `draw.ts` entrypoint that also contains all server routes, request helpers, browser-opening logic, shared draw-engine parsing, and the complete rendered browser page. This keeps distribution simple, but the file has grown large enough that unrelated concerns are difficult to review independently.

The project is intentionally small. The refactor should improve readability without introducing a deep module tree, build pipeline, or many fine-grained files.

## Goals / Non-Goals

**Goals:**

- Keep `draw.ts` as the Pi extension entrypoint and the only path referenced by `package.json#pi.extensions`.
- Move local HTTP server behavior into root-level `server.ts`.
- Move the browser page template into root-level `page.ts`.
- Move shared constants, types, and draw-engine parsing into root-level `shared.ts`.
- Keep all new modules in the repository root.
- Preserve all existing user-facing behavior.
- Keep packaging metadata explicit so installed packages include every runtime module.

**Non-Goals:**

- Do not introduce a `src/` directory.
- Do not split the browser template into separate CSS, client JS, React component, or asset files.
- Do not introduce a bundler, transpiler configuration, or build step.
- Do not change HTTP endpoints, command names, shortcut bindings, drawing engines, or export settings.
- Do not add new dependencies.

## Decisions

### Use four root-level modules

The implementation will use:

```text
draw.ts
server.ts
page.ts
shared.ts
```

Rationale: this is the smallest split that separates the major responsibilities while avoiding excessive file hopping. Alternatives considered were keeping a single file with internal helper sections, which would not sufficiently separate responsibilities, and a larger `src/` tree with many utility modules, which is too much structure for this package.

### Keep `draw.ts` as the integration/glue layer

`draw.ts` will keep Pi-specific state and UI integration:

- last `ExtensionContext`
- prompt insertion behavior
- status notifications
- shortcut and command registration
- session lifecycle hooks
- browser-opening flow

The local server will be accessed through a small server handle/factory rather than having `draw.ts` own route internals.

### Keep server code independent of Pi APIs

`server.ts` will not import `ExtensionAPI` or `ExtensionContext`. It will accept callbacks such as:

- insert a submitted screenshot path into the prompt
- report page connection status

Rationale: this keeps HTTP concerns decoupled from Pi UI concerns and makes the server module easier to reason about.

### Keep the page template whole in `page.ts`

`page.ts` will export `renderUnifiedPage(token, initialEngine)`. The embedded CSS and browser-side React module script will remain inside that rendered page.

Rationale: the browser UI is currently a single self-contained page loaded from CDN dependencies. Splitting CSS/client code into more files would add routes and packaging complexity without enough benefit for the current size.

### Update package files explicitly

`package.json#files` will include:

```json
[
  "draw.ts",
  "server.ts",
  "page.ts",
  "shared.ts",
  "README.md"
]
```

Rationale: explicit packaging avoids accidentally omitting runtime modules while keeping the package contents narrow.

## Risks / Trade-offs

- **Risk: runtime module imports fail after installation** → Mitigation: keep relative imports simple and include every runtime `.ts` file in `package.json#files`.
- **Risk: refactor accidentally changes behavior** → Mitigation: preserve code movement as the main change; verify `/draw`, `/draw tldraw`, `/draw excalidraw`, shortcut launch, engine switching, and submit flow after refactoring.
- **Risk: `page.ts` remains large** → Mitigation: accept this intentionally because the page is a single cohesive browser document; revisit only if browser functionality expands substantially.
- **Trade-off: root-level files are less visually grouped than a `src/` directory** → Accepted because the project is small and the requested structure avoids an extra directory.

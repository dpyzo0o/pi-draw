## 1. Module Extraction

- [x] 1.1 Create root-level `shared.ts` with `DrawEngine`, `SubmitResult`, shared constants, and `parseDrawEngine()`.
- [x] 1.2 Create root-level `page.ts` with `renderUnifiedPage()` and browser dependency version constants.
- [x] 1.3 Create root-level `server.ts` with server lifecycle, route handling, SSE connection tracking, PNG upload handling, and HTTP helpers.
- [x] 1.4 Refactor `draw.ts` to remain the Pi extension entrypoint and delegate server behavior through the new server module.

## 2. Packaging

- [x] 2.1 Update `package.json#files` to include `draw.ts`, `server.ts`, `page.ts`, `shared.ts`, and `README.md`.
- [x] 2.2 Confirm `package.json#pi.extensions` still references `./draw.ts`.

## 3. Behavior Verification

- [x] 3.1 Verify the TypeScript modules load without syntax/import errors.
- [x] 3.2 Verify `/draw` and `ctrl+shift+c` still open the unified canvas with Excalidraw as the default engine.
- [x] 3.3 Verify `/draw tldraw` and `/draw excalidraw` still select the requested initial engine.
- [x] 3.4 Verify the in-page engine switcher still switches between Excalidraw and tldraw.
- [x] 3.5 Verify submitting a drawing still saves a PNG under `/tmp/pi-draw-*.png` and appends its `@path` to the prompt when UI context is available.

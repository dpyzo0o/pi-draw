import type { DrawEngine } from "./shared.ts";

const TLDRAW_VERSION = "4.5.10";
const EXCALIDRAW_VERSION = "0.18.0";
const REACT_VERSION = "19.2.1";

export function renderUnifiedPage(token: string, initialEngine: DrawEngine): string {
	const tokenJson = JSON.stringify(token);
	const initialEngineJson = JSON.stringify(initialEngine);
	const tldrawVersion = encodeURIComponent(TLDRAW_VERSION);
	const excalidrawVersion = encodeURIComponent(EXCALIDRAW_VERSION);
	const reactVersion = encodeURIComponent(REACT_VERSION);
	return `<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<title>pi draw</title>
	<script>
		window.EXCALIDRAW_ASSET_PATH = "https://unpkg.com/@excalidraw/excalidraw@${excalidrawVersion}/dist/prod/";
	</script>
	<link rel="stylesheet" href="https://unpkg.com/tldraw@${tldrawVersion}/tldraw.css" />
	<link rel="stylesheet" href="https://unpkg.com/@excalidraw/excalidraw@${excalidrawVersion}/dist/prod/index.css" />
	<style>
		* { box-sizing: border-box; }
		html, body, #root { width: 100%; height: 100%; margin: 0; }
		body {
			background: #ffffff;
			overflow: hidden;
		}
		#root { position: fixed; inset: 0; }

		.draw-submit-wrap {
			position: fixed;
			right: 0;
			bottom: 0;
			z-index: 10000;
			display: flex;
			align-items: center;
			gap: 8px;
			padding: 8px;
			border: 1px solid rgba(0, 0, 0, 0.08);
			border-right: 0;
			border-bottom: 0;
			border-radius: 20px 0 0 0;
			background: rgba(255, 255, 255, 0.94);
			box-shadow: 0 3px 10px rgba(0, 0, 0, 0.16), 0 18px 42px rgba(0, 0, 0, 0.12);
			backdrop-filter: blur(18px) saturate(1.15);
		}

		.engine-select {
			appearance: none;
			border: 1px solid rgba(0, 0, 0, 0.15);
			border-radius: 10px;
			background: rgba(255, 255, 255, 0.9);
			color: #1a1a1a;
			cursor: pointer;
			font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
			font-size: 13px;
			font-weight: 500;
			padding: 10px 28px 10px 12px;
			background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23555' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
			background-repeat: no-repeat;
			background-position: right 8px center;
			transition: border-color 120ms ease;
		}

		.engine-select:hover { border-color: rgba(0, 0, 0, 0.3); }
		.engine-select:focus {
			outline: none;
			border-color: #2f80ed;
			box-shadow: 0 0 0 2px rgba(47, 128, 237, 0.2);
		}

		.draw-button {
			appearance: none;
			border: 0;
			border-radius: 12px;
			background: #2f80ed;
			color: white;
			cursor: pointer;
			font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
			font-size: 15px;
			font-weight: 700;
			line-height: 1;
			padding: 17px 22px;
			box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22);
			transition: transform 120ms ease, background 120ms ease, opacity 120ms ease;
		}

		.draw-button:hover:not(:disabled) { background: #2374df; }
		.draw-button:active:not(:disabled) { transform: scale(0.97); }
		.draw-button:disabled { opacity: 0.5; cursor: default; }
		.draw-button.is-submitting { opacity: 0.72; }
		.draw-button.did-submit { background: #1f9d55; }
		.draw-button.did-error { background: #d64545; }

		@media (prefers-reduced-motion: reduce) {
			.draw-button, .engine-select { transition: none; }
		}
	</style>
</head>
<body>
	<div id="root"></div>

	<script type="module">
		import React from "https://esm.sh/react@${reactVersion}";
		import { createRoot } from "https://esm.sh/react-dom@${reactVersion}/client";
		import { Tldraw } from "https://esm.sh/tldraw@${tldrawVersion}?deps=react@${reactVersion},react-dom@${reactVersion}";
		import { Excalidraw, exportToBlob } from "https://esm.sh/@excalidraw/excalidraw@${excalidrawVersion}?deps=react@${reactVersion},react-dom@${reactVersion}";

		const TOKEN = ${tokenJson};
		const INITIAL_ENGINE = ${initialEngineJson};
		const EXCALIDRAW_STORAGE_KEY = "pi-draw-excalidraw-canvas";

		function loadSavedScene() {
			try {
				const saved = localStorage.getItem(EXCALIDRAW_STORAGE_KEY);
				return saved ? JSON.parse(saved) : null;
			} catch (error) {
				console.warn("Could not load saved Excalidraw scene", error);
				return null;
			}
		}

		function saveScene(elements, appState, files) {
			try {
				localStorage.setItem(EXCALIDRAW_STORAGE_KEY, JSON.stringify({
					elements,
					appState: {
						viewBackgroundColor: appState.viewBackgroundColor,
						currentItemStrokeColor: appState.currentItemStrokeColor,
						currentItemBackgroundColor: appState.currentItemBackgroundColor,
						currentItemFillStyle: appState.currentItemFillStyle,
						currentItemStrokeWidth: appState.currentItemStrokeWidth,
						currentItemStrokeStyle: appState.currentItemStrokeStyle,
						currentItemRoughness: appState.currentItemRoughness,
						currentItemOpacity: appState.currentItemOpacity,
						currentItemFontFamily: appState.currentItemFontFamily,
						currentItemFontSize: appState.currentItemFontSize,
						currentItemTextAlign: appState.currentItemTextAlign,
						currentItemStartArrowhead: appState.currentItemStartArrowhead,
						currentItemEndArrowhead: appState.currentItemEndArrowhead,
						scrollX: appState.scrollX,
						scrollY: appState.scrollY,
						zoom: appState.zoom,
					},
					files,
				}));
			} catch (error) {
				console.warn("Could not save Excalidraw scene", error);
			}
		}

		const events = new EventSource("/events?token=" + encodeURIComponent(TOKEN));

		function notifyClosed() {
			try {
				navigator.sendBeacon("/closed?token=" + encodeURIComponent(TOKEN), new Blob([], { type: "text/plain" }));
			} catch (_) {
				// Best effort only.
			}
		}
		window.addEventListener("pagehide", notifyClosed);
		window.addEventListener("beforeunload", notifyClosed);

		function App() {
			const [activeEngine, setActiveEngine] = React.useState(INITIAL_ENGINE);
			const [engineReady, setEngineReady] = React.useState(false);
			const [submitting, setSubmitting] = React.useState(false);
			const [feedbackState, setFeedbackState] = React.useState("");
			const editorRef = React.useRef(null);
			const excalidrawAPIRef = React.useRef(null);
			const feedbackTimerRef = React.useRef(null);

			React.useEffect(() => {
				setEngineReady(false);
				if (activeEngine === "tldraw") {
					excalidrawAPIRef.current = null;
				}
			}, [activeEngine]);

			function flashFeedback(state) {
				setFeedbackState(state);
				if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
				feedbackTimerRef.current = setTimeout(() => setFeedbackState(""), 650);
			}

			async function submitDrawing() {
				if (!engineReady || submitting) return;
				setSubmitting(true);
				try {
					let blob;
					if (activeEngine === "tldraw") {
						const editor = editorRef.current;
						const ids = Array.from(editor.getCurrentPageShapeIds());
						if (ids.length === 0) {
							setSubmitting(false);
							flashFeedback("did-error");
							return;
						}
						if (editor.fonts?.loadRequiredFontsForCurrentPage) {
							await editor.fonts.loadRequiredFontsForCurrentPage(editor.options.maxFontsToLoadBeforeRender);
						}
						const result = await editor.toImage(ids, {
							format: "png",
							background: true,
							padding: 48,
							scale: 2,
							darkMode: false,
						});
						if (!result?.blob) throw new Error("Could not render this drawing.");
						blob = result.blob;
					} else {
						const api = excalidrawAPIRef.current;
						const elements = api.getSceneElements();
						if (elements.length === 0) {
							setSubmitting(false);
							flashFeedback("did-error");
							return;
						}
						const appState = api.getAppState();
						const files = api.getFiles();
						blob = await exportToBlob({
							elements,
							appState: {
								...appState,
								exportBackground: true,
								exportWithDarkMode: false,
								viewBackgroundColor: appState.viewBackgroundColor || "#ffffff",
							},
							files,
							mimeType: "image/png",
							exportPadding: 48,
							getDimensions: (width, height) => ({
								width: width * 2,
								height: height * 2,
								scale: 2,
							}),
						});
						if (!blob) throw new Error("Could not render this drawing.");
					}
					const response = await fetch("/submit?token=" + encodeURIComponent(TOKEN), {
						method: "POST",
						headers: { "Content-Type": "image/png" },
						body: blob,
					});
					const data = await response.json().catch(() => ({}));
					if (!response.ok || !data.ok) {
						throw new Error(data.error || response.statusText || "Submit failed");
					}
					flashFeedback(data.inserted ? "did-submit" : "did-error");
				} catch (error) {
					console.error(error);
					flashFeedback("did-error");
				} finally {
					setSubmitting(false);
				}
			}

			const buttonClass = ["draw-button", submitting ? "is-submitting" : "", feedbackState]
				.filter(Boolean)
				.join(" ");

			const canvas = activeEngine === "tldraw"
				? React.createElement(Tldraw, {
						persistenceKey: "pi-draw-canvas",
						autoFocus: true,
						onMount: (editor) => {
							editorRef.current = editor;
							setEngineReady(true);
							return () => { editorRef.current = null; };
						},
					})
				: React.createElement(Excalidraw, {
						excalidrawAPI: (api) => {
							excalidrawAPIRef.current = api;
							setEngineReady(true);
						},
						initialData: loadSavedScene(),
						onChange: saveScene,
					});

			return React.createElement(React.Fragment, null,
				canvas,
				React.createElement("div", { className: "draw-submit-wrap" },
					React.createElement("select", {
						className: "engine-select",
						value: activeEngine,
						onChange: (e) => setActiveEngine(e.target.value),
					},
						React.createElement("option", { value: "excalidraw" }, "Excalidraw"),
						React.createElement("option", { value: "tldraw" }, "tldraw"),
					),
					React.createElement("button", {
						className: buttonClass,
						type: "button",
						disabled: !engineReady || submitting,
						onClick: submitDrawing,
						"aria-busy": submitting ? "true" : "false",
					}, "Submit to Pi"),
				),
			);
		}

		createRoot(document.getElementById("root")).render(React.createElement(App));
	</script>
</body>
</html>`;
}

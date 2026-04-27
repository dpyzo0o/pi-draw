import type { ExtensionAPI, ExtensionContext } from "@mariozechner/pi-coding-agent";
import { spawn } from "node:child_process";
import { createDrawServer } from "./server.ts";
import { parseDrawEngine, type DrawEngine } from "./shared.ts";

export default function (pi: ExtensionAPI) {
	let lastCtx: ExtensionContext | undefined;

	function setLastCtx(ctx: ExtensionContext) {
		lastCtx = ctx;
	}

	function setPageConnected(connected: boolean) {
		if (lastCtx?.hasUI) {
			lastCtx.ui.setStatus("draw", connected ? "draw: open" : undefined);
		}
	}

	function insertScreenshotIntoPrompt(path: string): boolean {
		const ctx = lastCtx;
		if (!ctx?.hasUI) return false;

		const ref = `@${path}`;
		const current = ctx.ui.getEditorText();
		const separator = current.length === 0 || /\s$/.test(current) ? "" : " ";
		ctx.ui.setEditorText(`${current}${separator}${ref}`);
		ctx.ui.notify(`Added drawing to prompt: ${path}`, "info");
		return true;
	}

	const drawServer = createDrawServer({
		insertScreenshotIntoPrompt,
		onConnectionChange: setPageConnected,
	});

	async function openCanvas(ctx: ExtensionContext, engine: DrawEngine = "excalidraw") {
		setLastCtx(ctx);
		const urlBase = await drawServer.ensureServer();
		const url = `${urlBase}/draw?token=${encodeURIComponent(drawServer.getToken())}&engine=${encodeURIComponent(engine)}`;

		try {
			await openBrowser(url);
			const message = drawServer.isPageConnected()
				? "Drawing canvas reopened. Click Submit to add a screenshot to the prompt."
				: "Drawing canvas opened. Click Submit to add a screenshot to the prompt.";
			ctx.ui.notify(message, "info");
		} catch (error) {
			ctx.ui.notify(`Could not open browser: ${error instanceof Error ? error.message : String(error)}. Open ${url} manually.`, "error");
		}
	}

	pi.on("session_start", (_event, ctx) => {
		setLastCtx(ctx);
	});

	pi.on("session_shutdown", async () => {
		await drawServer.shutdown();
		lastCtx = undefined;
	});

	pi.registerShortcut("ctrl+shift+c", {
		description: "Open drawing canvas and add submitted screenshots to the prompt",
		handler: async (ctx) => {
			await openCanvas(ctx);
		},
	});

	pi.registerCommand("draw", {
		description: "Open drawing canvas and add submitted screenshots to the prompt. Usage: /draw [tldraw|excalidraw]",
		getArgumentCompletions: (prefix: string) => {
			const engines = [
				{ value: "tldraw", label: "tldraw", detail: "Default tldraw canvas" },
				{ value: "excalidraw", label: "excalidraw", detail: "Excalidraw canvas" },
			];
			const normalizedPrefix = prefix.trim().toLowerCase();
			const filtered = engines.filter((engine) => engine.value.startsWith(normalizedPrefix));
			return filtered.length > 0 ? filtered : null;
		},
		handler: async (args, ctx) => {
			await openCanvas(ctx, parseDrawEngine(args));
		},
	});
}

function openBrowser(url: string): Promise<void> {
	const command = process.platform === "darwin" ? "open" : process.platform === "win32" ? "cmd" : "xdg-open";
	const args = process.platform === "win32" ? ["/c", "start", "", url] : [url];

	return new Promise((resolve, reject) => {
		const child = spawn(command, args, { detached: true, stdio: "ignore" });
		child.once("error", reject);
		child.once("spawn", () => {
			child.unref();
			resolve();
		});
	});
}

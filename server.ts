import { randomUUID } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { join } from "node:path";
import { renderUnifiedPage } from "./page.ts";
import { HOST, MAX_UPLOAD_BYTES, TMP_DIR, parseDrawEngine, type SubmitResult } from "./shared.ts";

type DrawServerOptions = {
	insertScreenshotIntoPrompt(path: string): boolean;
	onConnectionChange(connected: boolean): void;
};

export type DrawServerHandle = {
	ensureServer(): Promise<string>;
	shutdown(): Promise<void>;
	getToken(): string;
	isPageConnected(): boolean;
};

export function createDrawServer(options: DrawServerOptions): DrawServerHandle {
	let server: Server | undefined;
	let baseUrl: string | undefined;
	let token = randomUUID();
	let pageConnected = false;
	const eventClients = new Set<ServerResponse>();

	function setPageConnected(connected: boolean) {
		pageConnected = connected;
		options.onConnectionChange(connected);
	}

	async function handleSubmit(req: IncomingMessage): Promise<SubmitResult> {
		const body = await readRequestBody(req, MAX_UPLOAD_BYTES);
		if (body.length === 0) {
			throw httpError(400, "Empty screenshot upload.");
		}
		if (!isPng(body)) {
			throw httpError(415, "Expected a PNG screenshot.");
		}

		const fileName = `pi-draw-${new Date().toISOString().replace(/[:.]/g, "-")}-${randomUUID().slice(0, 8)}.png`;
		const filePath = join(TMP_DIR, fileName);
		await writeFile(filePath, body, { mode: 0o600 });

		const inserted = options.insertScreenshotIntoPrompt(filePath);
		return { path: filePath, inserted };
	}

	async function handleRequest(req: IncomingMessage, res: ServerResponse) {
		const url = new URL(req.url ?? "/", `http://${HOST}`);

		if (req.method === "GET" && url.pathname === "/favicon.ico") {
			res.writeHead(204);
			res.end();
			return;
		}

		if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/draw")) {
			if (url.searchParams.get("token") !== token) {
				writeText(res, 403, "Forbidden");
				return;
			}
			writeHtml(res, renderUnifiedPage(token, parseDrawEngine(url.searchParams.get("engine"))));
			return;
		}

		if (req.method === "GET" && url.pathname === "/events") {
			if (url.searchParams.get("token") !== token) {
				writeText(res, 403, "Forbidden");
				return;
			}
			handleEvents(req, res);
			return;
		}

		if (req.method === "POST" && url.pathname === "/closed") {
			if (url.searchParams.get("token") !== token) {
				writeJson(res, 403, { ok: false, error: "Forbidden" });
				return;
			}
			for (const client of eventClients) {
				client.end();
			}
			eventClients.clear();
			setPageConnected(false);
			writeJson(res, 200, { ok: true });
			return;
		}

		if (req.method === "POST" && url.pathname === "/submit") {
			if (url.searchParams.get("token") !== token) {
				writeJson(res, 403, { ok: false, error: "Forbidden" });
				return;
			}

			try {
				const result = await handleSubmit(req);
				writeJson(res, 200, { ok: true, ...result });
			} catch (error) {
				const statusCode = getHttpStatus(error);
				writeJson(res, statusCode, { ok: false, error: error instanceof Error ? error.message : String(error) });
			}
			return;
		}

		writeText(res, 404, "Not found");
	}

	function handleEvents(req: IncomingMessage, res: ServerResponse) {
		res.writeHead(200, {
			"Content-Type": "text/event-stream; charset=utf-8",
			"Cache-Control": "no-cache, no-store, must-revalidate",
			Connection: "keep-alive",
			"X-Accel-Buffering": "no",
		});
		res.write("event: ready\ndata: {}\n\n");
		eventClients.add(res);
		setPageConnected(true);

		const ping = setInterval(() => {
			if (!res.destroyed) res.write(": ping\n\n");
		}, 15_000);

		req.on("close", () => {
			clearInterval(ping);
			eventClients.delete(res);
			setPageConnected(eventClients.size > 0);
		});
	}

	async function ensureServer(): Promise<string> {
		if (server && baseUrl) return baseUrl;

		token = randomUUID();
		server = createServer((req, res) => {
			void handleRequest(req, res).catch((error) => {
				const message = error instanceof Error ? error.message : String(error);
				if (!res.headersSent) {
					writeJson(res, 500, { ok: false, error: message });
				} else {
					res.end();
				}
			});
		});

		await new Promise<void>((resolve, reject) => {
			server!.once("error", reject);
			server!.listen(0, HOST, () => resolve());
		});

		const address = server.address();
		if (!address || typeof address === "string") {
			throw new Error("Could not determine draw server port.");
		}

		baseUrl = `http://${HOST}:${address.port}`;
		return baseUrl;
	}

	async function shutdown() {
		for (const client of eventClients) {
			client.end();
		}
		eventClients.clear();
		setPageConnected(false);

		if (!server) return;
		const serverToClose = server;
		server = undefined;
		baseUrl = undefined;
		await new Promise<void>((resolve) => serverToClose.close(() => resolve()));
	}

	return {
		ensureServer,
		shutdown,
		getToken: () => token,
		isPageConnected: () => pageConnected,
	};
}

async function readRequestBody(req: IncomingMessage, maxBytes: number): Promise<Buffer> {
	const chunks: Buffer[] = [];
	let total = 0;

	for await (const chunk of req) {
		const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
		total += buffer.length;
		if (total > maxBytes) {
			throw httpError(413, `Screenshot is too large. Maximum size is ${Math.round(maxBytes / 1024 / 1024)}MB.`);
		}
		chunks.push(buffer);
	}

	return Buffer.concat(chunks);
}

function isPng(buffer: Buffer): boolean {
	return (
		buffer.length >= 8 &&
		buffer[0] === 0x89 &&
		buffer[1] === 0x50 &&
		buffer[2] === 0x4e &&
		buffer[3] === 0x47 &&
		buffer[4] === 0x0d &&
		buffer[5] === 0x0a &&
		buffer[6] === 0x1a &&
		buffer[7] === 0x0a
	);
}

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
	const error = new Error(message) as Error & { statusCode: number };
	error.statusCode = statusCode;
	return error;
}

function getHttpStatus(error: unknown): number {
	if (error && typeof error === "object" && "statusCode" in error) {
		const statusCode = Number((error as { statusCode: unknown }).statusCode);
		if (Number.isInteger(statusCode) && statusCode >= 400 && statusCode < 600) return statusCode;
	}
	return 500;
}

function writeHtml(res: ServerResponse, html: string) {
	res.writeHead(200, {
		"Content-Type": "text/html; charset=utf-8",
		"Cache-Control": "no-cache, no-store, must-revalidate",
	});
	res.end(html);
}

function writeText(res: ServerResponse, statusCode: number, text: string) {
	res.writeHead(statusCode, {
		"Content-Type": "text/plain; charset=utf-8",
		"Cache-Control": "no-cache, no-store, must-revalidate",
	});
	res.end(text);
}

function writeJson(res: ServerResponse, statusCode: number, value: unknown) {
	res.writeHead(statusCode, {
		"Content-Type": "application/json; charset=utf-8",
		"Cache-Control": "no-cache, no-store, must-revalidate",
	});
	res.end(JSON.stringify(value));
}

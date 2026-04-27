export const HOST = "127.0.0.1";
export const TMP_DIR = "/tmp";
export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

export type DrawEngine = "tldraw" | "excalidraw";

export type SubmitResult = {
	path: string;
	inserted: boolean;
};

export function parseDrawEngine(args: unknown): DrawEngine {
	const values = Array.isArray(args) ? args : typeof args === "string" ? args.split(/\s+/) : [];
	const first = values.find((value) => typeof value === "string" && value.trim().length > 0);
	const engine = typeof first === "string" ? first.trim().toLowerCase() : "";
	return engine === "tldraw" ? "tldraw" : "excalidraw";
}

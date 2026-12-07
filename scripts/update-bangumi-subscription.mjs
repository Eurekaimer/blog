import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const BANGUMI_API_URL = "https://api.bgm.tv";
export const BANGUMI_USER_AGENT =
	"Eurekaimer/blog (https://github.com/Eurekaimer/blog)";
export const BANGUMI_REQUEST_TIMEOUT_MS = 15_000;
export const BANGUMI_MAX_ATTEMPTS = 4;
export const BANGUMI_RETRY_AFTER_CAP_MS = 10_000;
export const BANGUMI_PAGE_LIMIT = 50;
export const BANGUMI_ITEM_LIMIT = 12;

const mangaKeywords = ["漫画", "manga", "comic", "comics", "manhua", "manhwa"];

export class BangumiHttpError extends Error {
	constructor(url, status, retryAfterMs) {
		super(`Bangumi API request failed with HTTP ${status}: ${url}`);
		this.name = "BangumiHttpError";
		this.url = url;
		this.status = status;
		this.retryAfterMs = retryAfterMs;
	}
}

const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function isTransientError(error) {
	if (error instanceof BangumiHttpError) {
		return error.status === 429 || error.status >= 500;
	}
	if (error instanceof Error) {
		if (error.name === "TimeoutError" || error.name === "AbortError") {
			return true;
		}
	}
	// fetch() rejects with TypeError for DNS, connection reset, and similar failures.
	return error instanceof TypeError;
}

function parseRetryAfterMs(response) {
	const raw = response.headers?.get?.("retry-after");
	if (!raw) return undefined;

	const seconds = Number(raw);
	if (!Number.isFinite(seconds) || seconds < 0) return undefined;

	return Math.min(seconds * 1000, BANGUMI_RETRY_AFTER_CAP_MS);
}

async function requestJson(url, options) {
	const {
		fetchImpl,
		sleepFn,
		maxAttempts,
		timeoutMs,
		baseDelayMs,
	} = options;
	let lastError;

	for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
		try {
			const response = await fetchImpl(url, {
				headers: {
					"User-Agent": BANGUMI_USER_AGENT,
					Accept: "application/json",
				},
				signal: AbortSignal.timeout(timeoutMs),
			});

			if (!response.ok) {
				throw new BangumiHttpError(
					url,
					response.status,
					parseRetryAfterMs(response),
				);
			}

			return await response.json();
		} catch (error) {
			lastError = error;
			if (!isTransientError(error) || attempt === maxAttempts) break;

			const backoffMs = baseDelayMs * 2 ** (attempt - 1);
			await sleepFn(error?.retryAfterMs ?? backoffMs);
		}
	}

	throw lastError;
}

export async function fetchBooks({
	userId,
	apiUrl = BANGUMI_API_URL,
	limit = BANGUMI_PAGE_LIMIT,
	fetchImpl = fetch,
	sleepFn = defaultSleep,
	maxAttempts = BANGUMI_MAX_ATTEMPTS,
	timeoutMs = BANGUMI_REQUEST_TIMEOUT_MS,
	baseDelayMs = 1000,
} = {}) {
	if (!userId) {
		throw new Error("Missing BANGUMI_USER_ID or siteConfig.bangumi.userId.");
	}

	let offset = 0;
	let all = [];

	while (true) {
		// type=3 表示「在读」，只分页读取想看的漫画，避免遍历整个书籍收藏。
		const url = `${apiUrl}/v0/users/${userId}/collections?subject_type=1&type=3&limit=${limit}&offset=${offset}`;
		const json = await requestJson(url, {
			fetchImpl,
			sleepFn,
			maxAttempts,
			timeoutMs,
			baseDelayMs,
		});

		const batch = Array.isArray(json?.data) ? json.data : [];
		all = all.concat(batch);

		if (batch.length < limit) break;
		offset += limit;
	}

	return all;
}

const normalize = (value = "") => value.toLowerCase().trim();

export function isManga(item) {
	const tags = [
		...(item.tags || []),
		...((item.subject?.tags || []).map((tag) => tag.name) || []),
	].map(normalize);
	const subjectName = normalize(
		`${item.subject?.name_cn || ""} ${item.subject?.name || ""}`,
	);

	return (
		tags.some((tag) => mangaKeywords.some((key) => tag.includes(key))) ||
		mangaKeywords.some((key) => subjectName.includes(key))
	);
}

export function filterMangaItems(books) {
	return books
		.filter((item) => item?.type === 3)
		.filter(isManga)
		.slice(0, BANGUMI_ITEM_LIMIT)
		.map((item) => ({
			subjectId: item.subject.id,
			name: item.subject.name_cn || item.subject.name,
			url: `https://bgm.tv/subject/${item.subject.id}`,
			progressVol: item.vol_status || 0,
			totalVol: item.subject.volumes || 0,
		}));
}

async function readSnapshotIfValid(outputPath) {
	try {
		const parsed = JSON.parse(await fs.readFile(outputPath, "utf8"));
		return parsed && Array.isArray(parsed.items) ? parsed : null;
	} catch {
		return null;
	}
}

function describeError(error) {
	if (error instanceof BangumiHttpError) return `HTTP ${error.status}`;
	if (error instanceof Error) return error.message;
	return String(error);
}

export async function updateBangumiSnapshot({
	userId,
	outputPath,
	strict = false,
	fetchImpl = fetch,
	sleepFn = defaultSleep,
	maxAttempts = BANGUMI_MAX_ATTEMPTS,
	now = () => new Date(),
} = {}) {
	let books;

	try {
		books = await fetchBooks({ userId, fetchImpl, sleepFn, maxAttempts });
	} catch (error) {
		if (!isTransientError(error)) throw error;

		const existing = await readSnapshotIfValid(outputPath);
		if (!existing) throw error;

		const message = `[Bangumi] 暂时无法获取数据（${describeError(error)}），保留已有快照 ${path.relative(
			process.cwd(),
			outputPath,
		)}。`;

		if (strict) {
			throw new Error(`${message} BANGUMI_STRICT 已启用，按失败处理。`, {
				cause: error,
			});
		}

		console.warn(message);
		if (process.env.GITHUB_ACTIONS === "true") {
			console.log(`::warning::${message}`);
		}

		return { status: "degraded", output: existing, error };
	}

	const items = filterMangaItems(books);
	const output = {
		userId,
		updatedAt: now().toISOString(),
		total: items.length,
		items,
	};

	await fs.mkdir(path.dirname(outputPath), { recursive: true });
	await fs.writeFile(outputPath, `${JSON.stringify(output, null, 2)}\n`, "utf8");

	return { status: "updated", output, items };
}

export async function resolveUserId({ env = process.env } = {}) {
	const envUserId = env.BANGUMI_USER_ID?.trim();
	if (envUserId) {
		return envUserId;
	}

	const configPath = path.join(process.cwd(), "config/siteConfig.ts");
	const configSource = await fs.readFile(configPath, "utf8");
	const bangumiConfig = configSource.match(
		/bangumi\s*:\s*\{(?<body>[\s\S]*?)\n\s*\}/,
	);
	const configUserId = bangumiConfig?.groups?.body
		.match(/userId\s*:\s*["']([^"']+)["']/)?.[1]
		?.trim();

	return configUserId || "";
}

export async function runCli({
	argv = process.argv,
	env = process.env,
	cwd = process.cwd(),
} = {}) {
	const userId = await resolveUserId({ env });
	if (!userId) {
		throw new Error(
			"Missing BANGUMI_USER_ID env var and siteConfig.bangumi.userId.",
		);
	}

	const strict = argv.includes("--strict") || env.BANGUMI_STRICT === "1";
	const outputPath = path.join(cwd, "src/data/bangumi-manga-progress.json");

	return updateBangumiSnapshot({ userId, outputPath, strict });
}

const entryUrl = process.argv[1]
	? pathToFileURL(process.argv[1]).href
	: undefined;

if (entryUrl && import.meta.url === entryUrl) {
	runCli()
		.then((result) => {
			if (result.status === "updated") {
				console.log(
					`Updated src/data/bangumi-manga-progress.json with ${result.items.length} items.`,
				);
			} else {
				console.log("[Bangumi] 保留已有快照，未写入新数据。");
			}
		})
		.catch((error) => {
			console.error("[Bangumi] 快照更新失败:", error);
			process.exitCode = 1;
		});
}

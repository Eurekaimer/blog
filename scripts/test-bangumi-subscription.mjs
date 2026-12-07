import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import {
	BANGUMI_USER_AGENT,
	BangumiHttpError,
	fetchBooks,
	filterMangaItems,
	isTransientError,
	updateBangumiSnapshot,
} from "./update-bangumi-subscription.mjs";

let tmpDir;

before(async () => {
	tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "bangumi-subscription-"));
});

after(async () => {
	await fs.rm(tmpDir, { recursive: true, force: true });
});

const noopSleep = async () => {};

function jsonResponse(body, { status = 200, headers = {} } = {}) {
	return new Response(JSON.stringify(body), {
		status,
		headers: { "content-type": "application/json", ...headers },
	});
}

function mangaItem(id, overrides = {}) {
	return {
		type: 3,
		vol_status: 1,
		subject: {
			id,
			name: `Book ${id}`,
			name_cn: `漫画 ${id}`,
			volumes: 3,
			tags: [{ name: "漫画" }],
		},
		...overrides,
	};
}

function nonMangaItem(id) {
	return {
		type: 3,
		vol_status: 0,
		subject: {
			id,
			name: `Artbook ${id}`,
			name_cn: `画集 ${id}`,
			volumes: 1,
			tags: [{ name: "画集" }],
		},
	};
}

describe("fetchBooks", () => {
	it("requests only reading (type=3) books with the Bangumi-compliant user agent", async () => {
		const requests = [];
		const fetchImpl = async (url, options) => {
			requests.push({ url: new URL(String(url)), options });
			return jsonResponse({ data: [] });
		};

		await fetchBooks({
			userId: "tester",
			fetchImpl,
			sleepFn: noopSleep,
		});

		assert.equal(requests.length, 1);
		const { url, options } = requests[0];
		assert.equal(url.pathname, "/v0/users/tester/collections");
		assert.equal(url.searchParams.get("subject_type"), "1");
		assert.equal(url.searchParams.get("type"), "3");
		assert.equal(url.searchParams.get("limit"), "50");
		assert.equal(options.headers["User-Agent"], BANGUMI_USER_AGENT);
	});

	it("paginates while a full page comes back", async () => {
		const offsets = [];
		const fetchImpl = async (url) => {
			const offset = Number(new URL(String(url)).searchParams.get("offset"));
			offsets.push(offset);
			const size = offset === 0 ? 50 : 2;
			return jsonResponse({
				data: Array.from({ length: size }, (_, index) =>
					mangaItem(offset + index),
				),
			});
		};

		const books = await fetchBooks({
			userId: "tester",
			fetchImpl,
			sleepFn: noopSleep,
		});

		assert.deepEqual(offsets, [0, 50]);
		assert.equal(books.length, 52);
	});
});

describe("retry behavior", () => {
	it("retries a 504 and succeeds, then writes the expected snapshot schema", async () => {
		const outputPath = path.join(tmpDir, "retry-success.json");
		let calls = 0;
		const fetchImpl = async () => {
			calls += 1;
			if (calls === 1) return jsonResponse(null, { status: 504 });
			return jsonResponse({ data: [mangaItem(1), nonMangaItem(2)] });
		};

		const result = await updateBangumiSnapshot({
			userId: "tester",
			outputPath,
			fetchImpl,
			sleepFn: noopSleep,
			now: () => new Date("2026-01-02T03:04:05.000Z"),
		});

		assert.equal(calls, 2);
		assert.equal(result.status, "updated");

		const written = JSON.parse(await fs.readFile(outputPath, "utf8"));
		assert.deepEqual(written, {
			userId: "tester",
			updatedAt: "2026-01-02T03:04:05.000Z",
			total: 1,
			items: [
				{
					subjectId: 1,
					name: "漫画 1",
					url: "https://bgm.tv/subject/1",
					progressVol: 1,
					totalVol: 3,
				},
			],
		});
	});

	it("honors a numeric Retry-After up to the cap", async () => {
		const delays = [];
		let calls = 0;
		const fetchImpl = async () => {
			calls += 1;
			if (calls === 1) {
				return jsonResponse(null, {
					status: 429,
					headers: { "retry-after": "2" },
				});
			}
			return jsonResponse({ data: [] });
		};

		await fetchBooks({
			userId: "tester",
			fetchImpl,
			sleepFn: async (ms) => delays.push(ms),
		});

		assert.deepEqual(delays, [2000]);
	});

	it("preserves a valid snapshot after repeated 504s and resolves degraded", async () => {
		const outputPath = path.join(tmpDir, "degraded.json");
		const existing = {
			userId: "tester",
			updatedAt: "2025-12-01T00:00:00.000Z",
			total: 1,
			items: [
				{
					subjectId: 9,
					name: "旧快照",
					url: "https://bgm.tv/subject/9",
					progressVol: 1,
					totalVol: 2,
				},
			],
		};
		const beforeContent = `${JSON.stringify(existing, null, 2)}\n`;
		await fs.writeFile(outputPath, beforeContent, "utf8");

		let calls = 0;
		const fetchImpl = async () => {
			calls += 1;
			return jsonResponse(null, { status: 504 });
		};

		const result = await updateBangumiSnapshot({
			userId: "tester",
			outputPath,
			fetchImpl,
			sleepFn: noopSleep,
		});

		assert.equal(result.status, "degraded");
		assert.equal(calls, 4);
		assert.equal(await fs.readFile(outputPath, "utf8"), beforeContent);
	});

	it("strict mode rejects instead of degrading", async () => {
		const outputPath = path.join(tmpDir, "strict.json");
		await fs.writeFile(
			outputPath,
			JSON.stringify({ userId: "tester", total: 0, items: [] }),
			"utf8",
		);

		const fetchImpl = async () => jsonResponse(null, { status: 503 });

		await assert.rejects(
			() =>
				updateBangumiSnapshot({
					userId: "tester",
					outputPath,
					strict: true,
					fetchImpl,
					sleepFn: noopSleep,
				}),
			/strict|BANGUMI_STRICT/i,
		);
	});

	it("fails immediately on a permanent 404 without retrying", async () => {
		let calls = 0;
		const fetchImpl = async () => {
			calls += 1;
			return jsonResponse(null, { status: 404 });
		};

		await assert.rejects(
			() =>
				fetchBooks({
					userId: "tester",
					fetchImpl,
					sleepFn: noopSleep,
				}),
			(error) => {
				assert.ok(error instanceof BangumiHttpError);
				assert.equal(error.status, 404);
				return true;
			},
		);
		assert.equal(calls, 1);
	});

	it("classifies only 429, 5xx, timeout, and network errors as transient", () => {
		assert.equal(isTransientError(new BangumiHttpError("u", 504)), true);
		assert.equal(isTransientError(new BangumiHttpError("u", 429)), true);
		assert.equal(isTransientError(new BangumiHttpError("u", 404)), false);
		assert.equal(isTransientError(new BangumiHttpError("u", 400)), false);

		const timeout = new Error("timed out");
		timeout.name = "TimeoutError";
		assert.equal(isTransientError(timeout), true);
		assert.equal(isTransientError(new TypeError("fetch failed")), true);
		assert.equal(isTransientError(new Error("unexpected")), false);
	});
});

describe("filterMangaItems", () => {
	it("keeps only manga items, maps the snapshot fields, and caps at 12", () => {
		const books = [
			...Array.from({ length: 14 }, (_, index) => mangaItem(index + 1)),
			nonMangaItem(100),
			{ ...mangaItem(101), type: 1 },
		];

		const items = filterMangaItems(books);

		assert.equal(items.length, 12);
		assert.deepEqual(items[0], {
			subjectId: 1,
			name: "漫画 1",
			url: "https://bgm.tv/subject/1",
			progressVol: 1,
			totalVol: 3,
		});
		assert.equal(
			items.some((item) => item.subjectId === 100 || item.subjectId === 101),
			false,
		);
	});
});

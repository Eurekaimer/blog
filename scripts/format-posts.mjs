import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const TOKEN_START = "\uE000";
const TOKEN_END = "\uE001";
const HAN = /\p{Script=Han}/u;
const LATIN_DIGIT = /[A-Za-z0-9]/;
const DIGIT = /\d/;
const WHITESPACE = /\s/;

const HALF_TO_FULL = {
	",": "，",
	";": "；",
	":": "：",
	"?": "？",
	"!": "！",
};
const FULL_TO_HALF = Object.fromEntries(
	Object.entries(HALF_TO_FULL).map(([half, full]) => [full, half]),
);
const SPACE_AFTER_HALF = new Set([",", ";", ":"]);

function findMatching(text, start, open, close) {
	let depth = 0;
	for (let i = start; i < text.length; i += 1) {
		if (text[i] === "\\") {
			i += 1;
			continue;
		}
		if (text[i] === open) depth += 1;
		else if (text[i] === close) {
			depth -= 1;
			if (depth === 0) return i;
		}
	}
	return -1;
}

function findLinkParen(text, openIndex) {
	let depth = 0;
	for (let i = openIndex; i < text.length; i += 1) {
		if (text[i] === "\\") {
			i += 1;
			continue;
		}
		if (text[i] === "(") depth += 1;
		else if (text[i] === ")") {
			depth -= 1;
			if (depth === 0) return i;
		}
	}
	return -1;
}

function protectInlineCode(text, addToken) {
	let result = "";
	let i = 0;
	while (i < text.length) {
		if (text[i] !== "`") {
			result += text[i];
			i += 1;
			continue;
		}
		let runLength = 0;
		while (text[i + runLength] === "`") runLength += 1;
		const fence = "`".repeat(runLength);
		const end = text.indexOf(fence, i + runLength);
		if (end === -1) {
			result += text[i];
			i += 1;
			continue;
		}
		result += addToken(text.slice(i, end + runLength));
		i = end + runLength;
	}
	return result;
}

function protectMarkdownLinks(text, addToken) {
	let result = "";
	let i = 0;
	while (i < text.length) {
		const isImage = text[i] === "!" && text[i + 1] === "[";
		const isLink = text[i] === "[";
		if (!isImage && !isLink) {
			result += text[i];
			i += 1;
			continue;
		}
		const openIndex = i + (isImage ? 1 : 0);
		const closeBracket = findMatching(text, openIndex, "[", "]");
		if (closeBracket === -1 || text[closeBracket + 1] !== "(") {
			result += text[i];
			i += 1;
			continue;
		}
		const closeParen = findLinkParen(text, closeBracket + 1);
		if (closeParen === -1) {
			result += text[i];
			i += 1;
			continue;
		}
		result += addToken(text.slice(i, closeParen + 1));
		i = closeParen + 1;
	}
	return result;
}

function protectInline(text) {
	const tokens = [];
	const addToken = (value, allowSpacing = true) => {
		tokens.push({ value, allowSpacing });
		return `${TOKEN_START}${tokens.length - 1}${TOKEN_END}`;
	};

	let result = protectInlineCode(text, addToken);
	result = result.replace(/(?<!\\)\$\$[^$\n]*?\$\$/g, (match) =>
		addToken(match),
	);
	result = result.replace(
		/(?<!\\)\$(?!\s)([^$\n]+?)(?<!\s)\$(?!\d)/g,
		(match) => addToken(match),
	);
	result = protectMarkdownLinks(result, addToken);
	result = result.replace(/<!--[\s\S]*?-->/g, (match) =>
		addToken(match, false),
	);
	result = result.replace(/<\/?[A-Za-z][^>\n]*>/g, (match) =>
		addToken(match, false),
	);
	result = result.replace(
		/&(?:[A-Za-z][A-Za-z0-9]+|#\d+|#x[0-9a-fA-F]+);/g,
		(match) => addToken(match, false),
	);
	result = result.replace(/\[![A-Za-z][A-Za-z0-9-]*\]/g, (match) =>
		addToken(match, false),
	);
	result = result.replace(/https?:\/\/[^\s<>"'）】，。；、]+/g, (match) =>
		addToken(match),
	);
	return { text: result, tokens };
}

function restoreInline(text, tokens) {
	let result = text;
	for (let i = tokens.length - 1; i >= 0; i -= 1) {
		result = result
			.split(`${TOKEN_START}${i}${TOKEN_END}`)
			.join(tokens[i].value);
	}
	return result;
}

function isChineseLine(text) {
	const hanCount = (text.match(/\p{Script=Han}/gu) || []).length;
	if (hanCount < 2) return false;
	const latinCount = (text.match(/[A-Za-z]/g) || []).length;
	const ratio = hanCount / (hanCount + latinCount);
	return ratio >= 0.18;
}

function isEnglishExclamation(chars, index) {
	const char = chars[index];
	if (char !== "!" && char !== "?" && char !== "！" && char !== "？") {
		return false;
	}
	let start = index;
	while (start > 0 && /[!?！？]/.test(chars[start - 1])) start -= 1;
	return /[A-Za-z0-9]/.test(chars[start - 1] ?? "");
}

function convertParentheses(text, chineseLine) {
	if (!chineseLine) return text;
	return text.replace(/\(([^()\n]*)\)/g, (match, inner) =>
		HAN.test(inner) ? `（${inner}）` : match,
	);
}

function convertPunctuation(text, chineseLine) {
	const chars = [...text];
	const output = [];
	const latinParenRanges = [...text.matchAll(/\(([^()\n]*)\)/g)]
		.filter((match) => !HAN.test(match[1]))
		.map((match) => [match.index, match.index + match[0].length]);
	const inLatinParens = (index) =>
		latinParenRanges.some(
			([start, end]) => index > start && index < end - 1,
		);

	const findPrevious = (index) => {
		for (let i = index - 1; i >= 0; i -= 1) {
			if (!/[ \t]/.test(chars[i])) return chars[i];
		}
		return undefined;
	};
	const findNext = (index) => {
		for (let i = index + 1; i < chars.length; i += 1) {
			if (!/[ \t]/.test(chars[i])) return chars[i];
		}
		return undefined;
	};

	for (let i = 0; i < chars.length; i += 1) {
		const char = chars[i];
		if (
			chars[i - 1] === "\\" ||
			(!HALF_TO_FULL[char] && !FULL_TO_HALF[char])
		) {
			output.push(char);
			continue;
		}

		if (chineseLine) {
			const previous = findPrevious(i);
			const next = findNext(i);
			const numericNeighbors =
				Boolean(previous) &&
				Boolean(next) &&
				DIGIT.test(previous) &&
				DIGIT.test(next);
			if (numericNeighbors) {
				output.push(FULL_TO_HALF[char] ?? char);
				continue;
			}
			const full = HALF_TO_FULL[char];
			if (
				!full ||
				inLatinParens(i) ||
				(char === ":" && chars[i + 1] === "=") ||
				isEnglishExclamation(chars, i)
			) {
				output.push(char);
				continue;
			}
			output.push(full);
			while (i + 1 < chars.length && /[ \t]/.test(chars[i + 1])) {
				i += 1;
			}
			continue;
		}

		if (!FULL_TO_HALF[char]) {
			output.push(char);
			continue;
		}
		const previous = findPrevious(i);
		const next = findNext(i);
		const latinNeighbors =
			Boolean(previous) &&
			Boolean(next) &&
			LATIN_DIGIT.test(previous) &&
			LATIN_DIGIT.test(next);
		if (!latinNeighbors) {
			output.push(char);
			continue;
		}

		const half = FULL_TO_HALF[char];
		output.push(half);
		if (
			SPACE_AFTER_HALF.has(half) &&
			previous &&
			next &&
			!(DIGIT.test(previous) && DIGIT.test(next)) &&
			chars[i + 1] !== undefined &&
			!WHITESPACE.test(chars[i + 1])
		) {
			output.push(" ");
		}
	}

	return output.join("");
}

function convertPeriod(text, chineseLine) {
	if (!chineseLine) return text;
	let result = text.replace(
		/(?<!\\)(?<=\p{Script=Han})\.(?!\.)[ \t]*(?=\p{Script=Han}|[，。；：？！、」』）】》])/gu,
		"。",
	);
	result = result.replace(
		/(?<!\\)(?<=\p{Script=Han})\.(?!\.)(?=[ \t]*$)/gu,
		"。",
	);
	return result;
}

function normalizeSpacing(text, tokens) {
	let result = text;
	result = result.replace(
		/(\p{Script=Han})[ \t]*([A-Za-z0-9])/gu,
		"$1 $2",
	);
	result = result.replace(
		/([A-Za-z0-9])[ \t]*(\p{Script=Han})/gu,
		"$1 $2",
	);
	const tokenPattern = `(${TOKEN_START}\\d+${TOKEN_END})`;
	const tokenIndex = new RegExp(`^${TOKEN_START}(\\d+)${TOKEN_END}$`);
	const allowsSpacing = (token) => {
		const match = token.match(tokenIndex);
		return Boolean(match && tokens[Number(match[1])]?.allowSpacing);
	};
	result = result.replace(
		new RegExp(`(\\p{Script=Han})[ \\t]*${tokenPattern}`, "gu"),
		(match, han, token) =>
			allowsSpacing(token) ? `${han} ${token}` : match,
	);
	result = result.replace(
		new RegExp(`${tokenPattern}[ \\t]*(\\p{Script=Han})`, "gu"),
		(match, token, han) =>
			allowsSpacing(token) ? `${token} ${han}` : match,
	);
	result = result.replace(/[ \t]+([，。；：？！、）】》」』])/g, "$1");
	result = result.replace(/([（【《「『])[ \t]+/g, "$1");
	return result;
}

function formatLine(line, language) {
	const { text, tokens } = protectInline(line);
	const chineseLine =
		language === "en" ? false : isChineseLine(text);
	let result = convertParentheses(text, chineseLine);
	result = convertPunctuation(result, chineseLine);
	result = convertPeriod(result, chineseLine);
	result = normalizeSpacing(result, tokens);
	return restoreInline(result, tokens);
}

/**
 * Format Chinese/English prose in a Markdown document.
 *
 * Frontmatter, fenced code, block math, raw HTML blocks, inline code, math,
 * links/images, HTML tags, and URLs are preserved verbatim.
 */
export function formatMarkdown(source, { language = "auto" } = {}) {
	const frontmatterMatch = source.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/);
	const frontmatter = frontmatterMatch ? frontmatterMatch[0] : "";
	let body = source.slice(frontmatter.length);

	const newline = body.includes("\r\n") ? "\r\n" : "\n";
	const lines = body.split(/\r?\n/);
	const output = [];
	let fence = null;
	let inMathBlock = false;
	let htmlBlock = null;

	for (const line of lines) {
		if (fence) {
			output.push(line);
			const closePattern = new RegExp(
				`^\\s*${fence.char}{${fence.length},}\\s*$`,
			);
			if (closePattern.test(line)) fence = null;
			continue;
		}
		if (htmlBlock) {
			output.push(line);
			if (new RegExp(`</${htmlBlock}\\s*>`, "i").test(line)) {
				htmlBlock = null;
			}
			continue;
		}
		if (inMathBlock) {
			output.push(line);
			if (/^\s*\$\$\s*$/.test(line)) inMathBlock = false;
			continue;
		}

		const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
		if (fenceMatch) {
			fence = { char: fenceMatch[1][0], length: fenceMatch[1].length };
			output.push(line);
			continue;
		}
		if (/^\s*\$\$\s*$/.test(line)) {
			inMathBlock = true;
			output.push(line);
			continue;
		}
		const htmlBlockMatch = line.match(/^\s*<(script|style|pre)(?:\s|>)/i);
		if (htmlBlockMatch) {
			htmlBlock = htmlBlockMatch[1];
			output.push(line);
			continue;
		}

		output.push(formatLine(line, language));
	}

	body = output.join(newline);
	return frontmatter + body;
}

function languageForFile(file) {
	if (/(?:^|\/)[^/]+_en\//.test(file) || /\.en\.md$/.test(file)) return "en";
	if (/(?:^|\/)[^/]+_zh\//.test(file)) return "zh";
	return "auto";
}

async function collectMarkdownFiles(target) {
	const stats = await readdir(target, { withFileTypes: true }).catch(() => null);
	if (!stats) {
		return target.endsWith(".md") ? [target] : [];
	}
	const files = [];
	for (const entry of stats.sort((a, b) => a.name.localeCompare(b.name))) {
		const fullPath = path.join(target, entry.name);
		if (entry.isDirectory()) {
			files.push(...(await collectMarkdownFiles(fullPath)));
		} else if (entry.isFile() && entry.name.endsWith(".md")) {
			files.push(fullPath);
		}
	}
	return files;
}

export async function runCli(argv = process.argv) {
	const args = argv.slice(2);
	let write = false;
	const targets = [];
	for (const arg of args) {
		if (arg === "--write") write = true;
		else if (arg === "--check") write = false;
		else targets.push(arg);
	}
	if (targets.length === 0) targets.push("content/posts");

	const files = [];
	for (const target of targets) {
		files.push(...(await collectMarkdownFiles(target)));
	}
	const uniqueFiles = [...new Set(files)].sort();

	let changed = 0;
	for (const file of uniqueFiles) {
		const source = await readFile(file, "utf8");
		const formatted = formatMarkdown(source, {
			language: languageForFile(file),
		});
		if (formatted === source) continue;
		changed += 1;
		if (write) {
			await writeFile(file, formatted, "utf8");
			console.log(`formatted ${file}`);
		} else {
			console.log(`needs formatting: ${file}`);
		}
	}

	if (write) {
		console.log(
			changed > 0
				? `Formatted ${changed} file(s).`
				: "All Markdown files are already formatted.",
		);
		return { changed, write };
	}

	if (changed > 0) {
		console.error(
			`${changed} file(s) need formatting. Run \`node scripts/format-posts.mjs --write ${targets.join(" ")}\` to fix them.`,
		);
		process.exitCode = 1;
	} else {
		console.log("Markdown formatting check passed.");
	}
	return { changed, write };
}

const entryUrl = process.argv[1]
	? pathToFileURL(process.argv[1]).href
	: undefined;

if (entryUrl && import.meta.url === entryUrl) {
	runCli().catch((error) => {
		console.error(error);
		process.exitCode = 1;
	});
}

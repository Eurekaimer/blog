const FENCED_CODE = /^(```|~~~)[^\n]*\n[\s\S]*?^\1/gm;
const INLINE_CODE = /(`+)[\s\S]+?\1/g;

/**
 * Whether a Markdown document contains math for `remark-math` / `rehype-katex`.
 * Mirrors the delimiter rules loosely: fenced and inline code are ignored,
 * `$$…$$` always counts, and `$…$` needs a non-space opening and closing `$`
 * on the same line with an unescaped pair.
 */
export function hasMath(markdown: string): boolean {
	const prose = markdown.replace(FENCED_CODE, "").replace(INLINE_CODE, "");

	if (/\$\$[\s\S]+?\$\$/.test(prose)) {
		return true;
	}

	return /(?<![\\$])\$(?![\s$])(?:[^$\n\\]|\\.)+?(?<=\S)(?<!\\)\$/m.test(prose);
}

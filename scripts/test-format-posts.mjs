import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatMarkdown } from "./format-posts.mjs";

describe("formatMarkdown", () => {
	it("spaces CJK and Latin letters or digits with one space", () => {
		assert.equal(
			formatMarkdown("使用Python处理3个文件"),
			"使用 Python 处理 3 个文件",
		);
		assert.equal(
			formatMarkdown("2025年度总结 和 Linux使用一周年"),
			"2025 年度总结 和 Linux 使用一周年",
		);
		assert.equal(formatMarkdown("已经有 空格 的 2025 年度"), "已经有 空格 的 2025 年度");
	});

	it("chooses full-width punctuation in Chinese and half-width in English", () => {
		assert.equal(
			formatMarkdown("你好,世界!这是测试:可以吗?"),
			"你好，世界！这是测试：可以吗？",
		);
		assert.equal(formatMarkdown("Hello, world! Is this ok?"), "Hello, world! Is this ok?");
		assert.equal(formatMarkdown("Hello，world：test"), "Hello, world: test");
		assert.equal(formatMarkdown("时间12：30结束"), "时间 12:30 结束");
		assert.equal(formatMarkdown("中文(注释)和(Regression Analysis)"), "中文（注释）和(Regression Analysis)");
		assert.equal(formatMarkdown("句子.下一句"), "句子。下一句");
		assert.equal(formatMarkdown("句子. 下一句"), "句子。下一句");
		assert.equal(formatMarkdown("访问 example.com 即可"), "访问 example.com 即可");
	});

	it("keeps repeated punctuation, greetings, and English sentences intact", () => {
		assert.equal(formatMarkdown("太好了！！！"), "太好了！！！");
		assert.equal(formatMarkdown("可能，，，"), "可能，，，");
		assert.equal(formatMarkdown("亲爱的 Eurekaimer："), "亲爱的 Eurekaimer：");
		assert.equal(formatMarkdown("「神様、どうして？」"), "「神様、どうして？」");
		assert.equal(formatMarkdown("clean version of 申雅. Also good"), "clean version of 申雅. Also good");
		assert.equal(formatMarkdown("I met 小灯, and he said (her 冯 flew away)"), "I met 小灯, and he said (her 冯 flew away)");
		assert.equal(formatMarkdown("**Warning!!! 以下内容有很强的个人情绪**"), "**Warning!!! 以下内容有很强的个人情绪**");
		assert.equal(formatMarkdown("你好, 世界"), "你好，世界");
		assert.equal(formatMarkdown("456 以下 &gt; 中文,测试"), "456 以下 &gt; 中文，测试");
		assert.equal(formatMarkdown("> [!note]- 个人评价"), "> [!note]- 个人评价");
		assert.equal(formatMarkdown("> [!QUESTION] 以下是问题,继续"), "> [!QUESTION] 以下是问题，继续");
		assert.equal(formatMarkdown('类似之前说的"Who is Adam?"'), '类似之前说的"Who is Adam?"');
		assert.equal(formatMarkdown("**XB Inequality:= 总结>计划**"), "**XB Inequality:= 总结>计划**");
		assert.equal(formatMarkdown("有了一些认识 (Monument Valley, MV)"), "有了一些认识 (Monument Valley, MV)");
		assert.equal(
			formatMarkdown("擅长捉弄的高木同学 (Takagi-san): a super sweet one", { language: "en" }),
			"擅长捉弄的高木同学 (Takagi-san): a super sweet one",
		);
	});

	it("adds one space around inline links next to Chinese prose", () => {
		assert.equal(
			formatMarkdown("可以参考[文章](https://example.com/a(b))阅读"),
			"可以参考 [文章](https://example.com/a(b)) 阅读",
		);
		assert.equal(
			formatMarkdown("![图](https://example.com/a.png)文字"),
			"![图](https://example.com/a.png) 文字",
		);
	});

	it("preserves frontmatter, code, math, HTML, and URLs verbatim", () => {
		const source = [
			"---",
			"title: 使用Python处理3个文件",
			"description: 保持原样,不改",
			"---",
			"",
			"正文使用Python,但是保留 `使用Python` 和 $x+1$ 不动。",
			"",
			"```js",
			"const 使用 = 'Python,原样';",
			"```",
			"",
			"$$",
			"a+b=c, 中文",
			"$$",
			"",
			'<div class="x">中文English</div>',
			"",
			"链接 https://example.com/使用Python?a=1,2 保持原样。",
		].join("\n");
		const formatted = formatMarkdown(source);
		assert.ok(formatted.startsWith("---\ntitle: 使用Python处理3个文件\ndescription: 保持原样,不改\n---\n"));
		assert.ok(formatted.includes("正文使用 Python，但是保留 `使用Python` 和 $x+1$ 不动。"));
		assert.ok(formatted.includes("```js\nconst 使用 = 'Python,原样';\n```"));
		assert.ok(formatted.includes("$$\na+b=c, 中文\n$$"));
		assert.ok(formatted.includes('<div class="x">中文 English</div>'));
		assert.ok(formatted.includes("链接 https://example.com/使用Python?a=1,2 保持原样。"));
	});

	it("is idempotent", () => {
		const source = [
			"使用Python处理3个文件(测试),比如Hello，world：好。",
			"参考[文章](https://example.com)，还有 `code,中文` 和 $a+b$。",
			"",
			"- [x] GTD(Get Things Done)和Workflow",
		].join("\n");
		const once = formatMarkdown(source);
		assert.equal(formatMarkdown(once), once);
	});
});

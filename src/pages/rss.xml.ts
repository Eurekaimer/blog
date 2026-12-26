import { type CollectionEntry, getCollection } from "astro:content";
import rss, { type RSSFeedItem } from "@astrojs/rss";
import { siteConfig } from "@config";
import { url } from "@utils/url-utils";
import type { APIContext } from "astro";

// Number of recent posts included in the feed.
const RSS_ITEM_LIMIT = 20;
const EXCERPT_LENGTH = 160;

function createExcerpt(body: string): string {
	const paragraph = body
		.split(/\r?\n\s*\r?\n/)
		.map((block) => block.trim())
		.find(
			(block) =>
				block.length > 0 &&
				!/^(#{1,6}\s|>|[-*+]|\[!|\d+\.\s|```|~~~|<)/.test(block),
		);
	if (!paragraph) {
		return "";
	}
	const text = paragraph
		.replace(/!\[[^\]]*\]\([^)]*\)/g, "")
		.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
		.replace(/[`*_~]/g, "")
		.replace(/\s+/g, " ")
		.trim();
	return text.length > EXCERPT_LENGTH
		? `${text.slice(0, EXCERPT_LENGTH).trimEnd()}…`
		: text;
}

function getPostSummary(post: CollectionEntry<"posts">): string {
	return (
		post.data.description.trim() ||
		createExcerpt(post.body ?? "") ||
		post.data.title
	);
}

export async function GET(context: APIContext) {
	const posts = (
		await getCollection("posts", ({ data }) =>
			import.meta.env.PROD ? data.draft !== true : true,
		)
	)
		.sort((a, b) => b.data.published.getTime() - a.data.published.getTime())
		.slice(0, RSS_ITEM_LIMIT);

	const items: RSSFeedItem[] = posts.map((post) => {
		const categories = [
			...new Set(
				[post.data.category, ...post.data.tags].filter(
					(category): category is string => Boolean(category),
				),
			),
		];
		return {
			title: post.data.title,
			pubDate: post.data.published,
			description: getPostSummary(post),
			link: url(`/posts/${post.id}/`),
			...(categories.length > 0 ? { categories } : {}),
		};
	});

	const site = new URL(
		import.meta.env.BASE_URL,
		context.site ?? import.meta.env.SITE,
	);
	const feedUrl = new URL(url("rss.xml"), site).href;

	return rss({
		title: siteConfig.title,
		description: siteConfig.subtitle || "No description",
		site: site.href,
		xmlns: { atom: "http://www.w3.org/2005/Atom" },
		customData: `<language>${siteConfig.lang.replace("_", "-")}</language>
<atom:link href="${feedUrl}" rel="self" type="application/rss+xml"/>
<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>`,
		items,
	});
}

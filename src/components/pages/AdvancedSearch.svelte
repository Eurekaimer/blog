<script context="module" lang="ts">
import Key from "@i18n/i18nKey";
import { i18n } from "@i18n/translation-client";
import { formatDateToYYYYMMDD } from "@/utils/date-utils";
import { loadPagefind } from "@utils/pagefind-utils";
import { url } from "@/utils/url-utils";
import { onMount } from "svelte";

type Post = {
	id: string;
	title: string;
	description: string;
	published: number;
	category: string;
	tags: string[];
};
type Hit = { href: string; title: string; excerpt: string; post?: Post };
let pending: Promise<Post[]> | undefined;

async function metadata(): Promise<Post[]> {
	const cache = window as Window & { __allPostMetaCache?: Post[] };
	if (cache.__allPostMetaCache) return cache.__allPostMetaCache;
	pending ??= fetch(url("/api/allPostMeta.json")).then(async (response) => {
		if (!response.ok) throw new Error(response.statusText);
		const data: Post[] = await response.json();
		cache.__allPostMetaCache = data;
		return data;
	}).finally(() => { pending = undefined; });
	return pending;
}

function tagIndex(posts: Post[]) {
	const counts = new Map<string, number>();
	for (const post of posts) {
		for (const tag of new Set(post.tags)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
	}
	return [...counts].sort(([a, n], [b, m]) => m - n || a.localeCompare(b));
}

function searchUrl(query: string, tags: string[]) {
	const params = new URLSearchParams();
	if (query) params.set("q", query);
	for (const tag of tags) params.append("tag", tag);
	return url("/search/") + (params.size ? `?${params}` : "");
}

function slug(href: string) {
	return decodeURIComponent(new URL(href, location.origin).pathname)
		.replace(/^.*?\/posts\//, "").replace(/\/(index\.html)?$/, "");
}

async function matches(query: string, posts: Post[]): Promise<Hit[]> {
	const local = (post: Post): Hit => ({
		post, href: url(`/posts/${post.id}/`), title: post.title, excerpt: post.description,
	});
	if (!query) return posts.map(local);
	await loadPagefind();
	if (!window.pagefind) {
		const term = query.toLowerCase();
		return posts.filter(post => post.title.toLowerCase().includes(term) ||
			post.description?.toLowerCase().includes(term)).map(local);
	}
	const byId = new Map(posts.map(post => [post.id, post]));
	const response = await window.pagefind.search(query);
	return Promise.all(response.results.map(async item => {
		const data = await item.data();
		const post = byId.get(slug(data.url));
		return {
			post, href: data.url, title: post?.title ?? data.meta.title,
			excerpt: data.excerpt.replace(/<\/?mark>/g, "") || post?.description || "",
		};
	}));
}
</script>

<script lang="ts">
export let compact = false;
export let title = i18n(Key.advancedSearch);
export let description = "";
export let keyword = "";
export let onNavigate: (() => void) | undefined = undefined;

let posts: Post[] | undefined;
let selected: string[] = [];
let expanded = false;
let ready = false;
let loading = true;
let failed = false;
let hits: Hit[] = [];
let timer: ReturnType<typeof setTimeout>;
let revision = 0;

onMount(() => {
	if (!compact) {
		const params = new URLSearchParams(location.search);
		keyword = params.get("q") ?? "";
		selected = [...new Set(params.getAll("tag").flatMap(value => value.split(","))
			.map(tag => tag.trim()).filter(Boolean))];
	} else {
		void loadPagefind();
	}
	ready = true;
	metadata().then(data => { posts = data; }).catch(() => { failed = true; });
	return () => { clearTimeout(timer); revision++; };
});

function toggle(tag: string) {
	selected = selected.includes(tag) ? selected.filter(t => t !== tag) : [...selected, tag];
}

function search(query: string, data: Post[]) {
	clearTimeout(timer);
	const current = ++revision;
	failed = false;
	loading = true;
	timer = setTimeout(async () => {
		try {
			const result = await matches(query, data);
			if (current === revision) hits = result;
		} catch {
			if (current === revision) failed = true;
		} finally {
			if (current === revision) loading = false;
		}
	}, query ? 250 : 0);
}

$: query = keyword.trim();
$: destination = searchUrl(query, selected);
$: if (ready && !compact && location.pathname + location.search !== destination) {
	history.replaceState(history.state, "", destination + location.hash);
}
$: tags = posts ? tagIndex(posts) : [];
$: visible = compact && !expanded ? tags.filter(([tag], i) => i < 12 || selected.includes(tag)) : tags;
$: if (posts) search(query, posts);
$: results = selected.length ? hits.filter(hit => selected.every(tag => hit.post?.tags.includes(tag))) : hits;
</script>

{#snippet chip(tag: string, count?: number)}
	<button aria-pressed={selected.includes(tag)} on:click={() => toggle(tag)}
		class="min-h-6 min-w-6 rounded-xs border px-2 py-0.5 text-sm break-all hover:underline {selected.includes(tag) ? 'bg-(--primary) text-white dark:text-neutral-950 border-(--primary)' : 'border-(--line-divider)'}">
		#{tag}{count ? ` (${count})` : ''}
	</button>
{/snippet}

<div class="text-neutral-900 dark:text-neutral-100 {compact ? 'text-sm' : 'space-y-4'}">
	<section class={compact ? '' : 'card-base rounded-(--radius-large) border border-(--line-divider) p-5'}>
		{#if !compact}
			<p class="text-3xl font-bold mb-3">{title}</p>
			{#if description}<p>{description}</p>{/if}
			<input type="search" aria-label={i18n(Key.search)} placeholder={i18n(Key.search)} bind:value={keyword}
				class="w-full mb-4 p-3 bg-transparent border border-(--line-divider) rounded-xs placeholder:opacity-100" />
		{/if}
		<div class="flex flex-wrap items-center gap-2 mb-2">
			<h2 class="font-bold">{i18n(Key.filterTags)}{selected.length ? ` (${selected.length})` : ''}</h2>
			{#if selected.length}
				<button class="min-h-6 min-w-6 underline" on:click={() => selected = []}>{i18n(Key.clearTags)}</button>
			{/if}
			{#if compact}
				<a class="ml-auto min-h-6 min-w-6 inline-flex items-center underline" href={destination} on:click={onNavigate}>{i18n(Key.advancedSearch)} →</a>
			{:else}
				<button class="ml-auto min-h-6 min-w-6 underline" on:click={() => { keyword = ''; selected = []; }}>{i18n(Key.resetSearch)}</button>
			{/if}
		</div>
		<div class="flex flex-wrap gap-1.5">
			{#each visible as [tag, count] (tag)}{@render chip(tag, count)}{/each}
			{#if compact && tags.length > 12}
				<button class="min-h-6 min-w-6 px-1 underline" aria-expanded={expanded} on:click={() => expanded = !expanded}>
					{i18n(expanded ? Key.hideTags : Key.showTags)}
				</button>
			{/if}
		</div>
	</section>
	<div role="status">
		{#if failed}{i18n(Key.searchError)}
		{:else if loading}{i18n(Key.searchLoading)}
		{:else if !results.length && (query || selected.length)}{i18n(Key.searchNoResults)}{/if}
	</div>
	{#if !failed && !loading && (query || selected.length)}
		{#each compact ? results.slice(0, 6) : results as hit}
			<article class={compact ? 'mt-2 pt-2 border-t border-(--line-divider)' : 'card-base rounded-(--radius-large) border border-(--line-divider) p-5'}>
				<h2 class={compact ? 'font-bold' : 'font-bold text-xl'}>
					<a class="inline-block min-h-6 min-w-6 hover:underline" href={hit.href} on:click={onNavigate}>{hit.title}</a>
				</h2>
				{#if !compact && hit.post}
					{@const date = formatDateToYYYYMMDD(new Date(hit.post.published))}
					<p class="my-2 text-sm"><time datetime={date}>{date}</time> {hit.post.category}</p>
					<div class="flex flex-wrap gap-1.5 mb-2">
						{#each hit.post.tags as tag}{@render chip(tag)}{/each}
					</div>
				{/if}
				{#if hit.excerpt}<p class:line-clamp-2={compact}>{hit.excerpt}</p>{/if}
			</article>
		{/each}
		{#if compact && results.length > 6}
			<a class="inline-block min-h-6 min-w-6 mt-2 underline" href={destination} on:click={onNavigate}>
				{i18n(Key.searchViewMore).replace('{count}', String(results.length - 6))}
			</a>
		{/if}
	{/if}
</div>

<style>
	button, a { min-width: 24px; min-height: 24px; }
	input::placeholder { color: inherit; }
</style>

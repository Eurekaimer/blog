<script lang="ts">
import { onMount } from "svelte";

import I18nKey from "@/i18n/i18nKey";
import { i18n } from "@/i18n/translation-client";
import { formatDateToYYYYMMDD } from "@/utils/date-utils";
import { getPostUrlBySlug, url } from "@/utils/url-utils";

export let tags: string[] = [];
export let categories: string[] = [];
export let sortedPosts: Post[] = [];

const params = new URLSearchParams(window.location.search);
tags = params.has("tag") ? params.getAll("tag") : [];
categories = params.has("category") ? params.getAll("category") : [];
const uncategorized = params.get("uncategorized");

interface Post {
	id: string;
	data: {
		title: string;
		tags: string[];
		category?: string | null;
		published: Date;
		updated?: Date;
	};
}

interface Group {
	year: number;
	posts: Post[];
}

interface ActiveFilter {
	labelKey: I18nKey;
	values: string[];
}

let groups: Group[] = [];
let activeFilters: ActiveFilter[] = [];
let primaryFilter: ActiveFilter | null = null;
let secondaryFilters: ActiveFilter[] = [];
let filteredPostCount = 0;

function formatDate(date: Date) {
	const month = (date.getMonth() + 1).toString().padStart(2, "0");
	const day = date.getDate().toString().padStart(2, "0");
	return `${month}-${day}`;
}

function formatTag(tagList: string[]) {
	return tagList.map((t) => `#${t}`).join(" ");
}

function formatFilterValues(filter: ActiveFilter) {
	const prefix = filter.labelKey === I18nKey.tags ? "#" : "";
	return filter.values.map((value) => `${prefix}${value}`).join(" / ");
}

function resolvePrimaryFilter(filters: ActiveFilter[]) {
	return (
		filters.find((filter) => filter.labelKey === I18nKey.tags) ??
		filters[0] ??
		null
	);
}

function formatFilterSummary(filters: ActiveFilter[]) {
	return filters
		.map((filter) => `${i18n(filter.labelKey)}: ${formatFilterValues(filter)}`)
		.join("  ·  ");
}

onMount(async () => {
	let filteredPosts: Post[] = sortedPosts;
	const currentFilters: ActiveFilter[] = [];

	if (categories.length > 0) {
		currentFilters.push({ labelKey: I18nKey.categories, values: categories });
	}

	if (uncategorized) {
		currentFilters.push({
			labelKey: I18nKey.categories,
			values: [i18n(I18nKey.uncategorized)],
		});
	}

	if (tags.length > 0) {
		currentFilters.push({ labelKey: I18nKey.tags, values: tags });
	}

	activeFilters = currentFilters;
	primaryFilter = resolvePrimaryFilter(activeFilters);
	secondaryFilters = primaryFilter
		? activeFilters.filter((filter) => filter !== primaryFilter)
		: [];

	if (tags.length > 0) {
		filteredPosts = filteredPosts.filter(
			(post) =>
				Array.isArray(post.data.tags) &&
				post.data.tags.some((tag) => tags.includes(tag)),
		);
	}

	if (categories.length > 0) {
		filteredPosts = filteredPosts.filter(
			(post) => post.data.category && categories.includes(post.data.category),
		);
	}

	if (uncategorized) {
		filteredPosts = filteredPosts.filter((post) => !post.data.category);
	}

	// 按发布时间倒序排序，确保不受置顶影响
	filteredPosts = filteredPosts
		.slice()
		.sort((a, b) => b.data.published.getTime() - a.data.published.getTime());

	filteredPostCount = filteredPosts.length;

	const grouped = filteredPosts.reduce(
		(acc, post) => {
			const year = post.data.published.getFullYear();
			if (!acc[year]) {
				acc[year] = [];
			}
			acc[year].push(post);
			return acc;
		},
		{} as Record<number, Post[]>,
	);

	const groupedPostsArray = Object.keys(grouped).map((yearStr) => ({
		year: Number.parseInt(yearStr, 10),
		posts: grouped[Number.parseInt(yearStr, 10)],
	}));

	groupedPostsArray.sort((a, b) => b.year - a.year);

	groups = groupedPostsArray;
});
</script>

<div class="card-base px-8 py-6">
	{#if primaryFilter}
		<div class="mb-5">
			<div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-(--line-divider) bg-[var(--btn-regular-bg)]/30 px-4 py-2.5">
				<div class="min-w-0 text-sm text-75">
					<span class="text-50">{i18n(primaryFilter.labelKey)}</span>
					<span class="mx-2 text-30">/</span>
					<span class="font-semibold text-(--primary)">{formatFilterValues(primaryFilter)}</span>
					{#if secondaryFilters.length > 0}
						<span class="ml-2 text-50">· {formatFilterSummary(secondaryFilters)}</span>
					{/if}
				</div>
				<div class="flex shrink-0 items-center gap-3">
					<div class="text-xs text-50 tabular-nums">
						{filteredPostCount} {i18n(filteredPostCount === 1 ? I18nKey.postCount : I18nKey.postsCount)}
						<span class="mx-1.5 text-30">·</span>
						{groups.length} {i18n(I18nKey.year)}
					</div>
					<a
						href={url("/archive/")}
						class="inline-flex items-center gap-1 rounded-md border border-(--line-divider) bg-(--card-bg) px-2 py-1 text-xs font-medium text-50 transition-colors hover:border-(--primary) hover:text-(--primary)"
					>
						<span aria-hidden="true">←</span>
						{i18n(I18nKey.all)}
					</a>
				</div>
			</div>
		</div>
	{/if}

	{#each groups as group}
		<div>
			<div class="flex flex-row w-full items-center h-14">
				<div class="w-[15%] md:w-[10%] flex justify-end pr-1">
					<span class="transition whitespace-nowrap text-sm md:text-base font-bold tabular-nums text-75 rounded-lg border border-(--line-divider) bg-[var(--btn-regular-bg)]/40 px-1.5 py-0.5">
						{group.year}
					</span>
				</div>
				<div class="w-[15%] md:w-[10%]">
					<div
							class="h-2.5 w-2.5 bg-(--primary) rounded-full ring-4 ring-(--card-bg) mx-auto z-50"
					></div>
				</div>
				<div class="w-[70%] md:w-[80%] transition text-left text-xs text-50 tabular-nums">
					{group.posts.length} {i18n(group.posts.length === 1 ? I18nKey.postCount : I18nKey.postsCount)}
				</div>
			</div>

			{#each group.posts as post}
				{@const updated = post.data.updated && post.data.updated.getTime() > post.data.published.getTime() ? post.data.updated : undefined}
				{@const updatedId = `archive-updated-${encodeURIComponent(post.id)}`}
				<a
						href={getPostUrlBySlug(post.id)}
						aria-label={post.data.title}
						aria-describedby={updated ? updatedId : undefined}
						class="group btn-plain block! min-h-14 w-full rounded-xl hover:text-[initial]"
				>
					<div class="flex flex-row justify-start items-stretch min-h-14">
						<!-- date -->
						<div class="w-[15%] md:w-[10%] self-center transition text-[13px] tabular-nums text-right text-50">
							<time datetime={post.data.published.toISOString()}>{formatDate(post.data.published)}</time>
						</div>

						<!-- dot and line -->
						<div class="w-[15%] md:w-[10%] relative dash-line flex items-center">
							<div
									class="transition-all mx-auto w-1 h-1 rounded group-hover:h-5
                       bg-[oklch(0.5_0.05_var(--hue))] group-hover:bg-(--primary)
                       outline outline-4 z-50
                       outline-(--card-bg)
                       group-hover:outline-(--btn-plain-bg-hover)
                       group-active:outline-(--btn-plain-bg-active)"
							></div>
						</div>

						<!-- post title -->
						<div
								class="w-[70%] md:max-w-[65%] md:w-[65%] min-w-0 py-2 text-left font-bold
                     group-hover:translate-x-1 transition-all group-hover:text-(--primary)
                     text-75 pr-8"
						>
							<div class="whitespace-nowrap text-ellipsis overflow-hidden">{post.data.title}</div>
							{#if updated}
								<div id={updatedId} class="mt-0.5 text-[11px] font-normal tabular-nums text-50">
									{i18n(I18nKey.updatedAt)} <time datetime={updated.toISOString()}>{formatDateToYYYYMMDD(updated)}</time>
								</div>
							{/if}
						</div>

						<!-- tag list -->
						<div
								class="hidden md:block md:w-[15%] self-center text-left text-[13px] transition
                     whitespace-nowrap text-ellipsis overflow-hidden text-30"
						>
							{formatTag(post.data.tags)}
						</div>
					</div>
				</a>
			{/each}
		</div>
	{/each}
</div>
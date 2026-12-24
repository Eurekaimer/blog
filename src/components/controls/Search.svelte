<script lang="ts">
import Key from "@i18n/i18nKey";
import { i18n } from "@i18n/translation-client";
import Icon from "@/components/common/Icon.svelte";

let keyword = "";
let panel: HTMLDivElement;
let content: Promise<typeof import("../pages/AdvancedSearch.svelte")> | undefined;

function open() {
	panel.classList.remove("float-panel-closed");
	if (!content) content = import("../pages/AdvancedSearch.svelte");
}

function close() {
	panel.classList.add("float-panel-closed");
}
</script>

<svelte:window on:keydown={(event) => { if (event.key === 'Escape') close(); }} />

<div id="search-bar" class="hidden lg:flex items-center h-11 mr-2 rounded-xs border border-(--line-divider) text-neutral-900 dark:text-neutral-100">
	<input type="search" aria-label={i18n(Key.search)} placeholder={i18n(Key.search)}
		aria-controls="search-panel" bind:value={keyword} on:focus={open} on:click={open} on:input={open}
		class="px-3 text-sm bg-transparent h-full w-36 placeholder:opacity-100" />
	<button aria-label={i18n(Key.filterTags)} aria-controls="search-panel" on:click={open}
		class="grid place-items-center size-9 rounded-xs hover:bg-(--btn-plain-bg-hover)">#</button>
</div>
<button id="search-switch" aria-label={i18n(Key.search)} aria-controls="search-panel"
	on:click={() => panel.classList.contains('float-panel-closed') ? open() : close()}
	class="grid place-items-center lg:hidden! rounded-xs size-11 text-neutral-900 dark:text-neutral-100">
	<Icon icon="material-symbols:search" class="text-[1.25rem]" />
</button>
<div id="search-panel" bind:this={panel}
	class="float-panel float-panel-closed search-panel absolute md:w-120 top-20 left-4 md:left-[unset] right-4 rounded-xs border border-(--line-divider) p-3 text-neutral-900 dark:text-neutral-100">
	<input id="search-bar-inside" type="search" aria-label={i18n(Key.search)} placeholder={i18n(Key.search)}
		bind:value={keyword} on:focus={open} on:input={open}
		class="lg:hidden w-full h-11 px-3 mb-3 rounded-xs border border-(--line-divider) bg-transparent text-neutral-900 dark:text-neutral-100 placeholder:opacity-100" />
	{#if content}
		{#await content}
			<p role="status">{i18n(Key.searchLoading)}</p>
		{:then module}
			<svelte:component this={module.default} compact {keyword} onNavigate={close} />
		{:catch}
			<p role="alert">{i18n(Key.searchError)}</p>
		{/await}
	{/if}
</div>

<style>
	.search-panel { max-height: calc(100dvh - 100px); overflow-y: auto; }
	.float-panel-closed { visibility: hidden; }
	input::placeholder { color: inherit; }
</style>

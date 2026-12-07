type Pagefind = NonNullable<Window["pagefind"]>;

declare global {
	interface Window {
		loadPagefind?: () => Promise<void>;
	}
}

let pagefindPromise: Promise<Pagefind | null> | null = null;

async function importPagefind(): Promise<Pagefind | null> {
	try {
		// pagefind.js only exists in the built site, so it cannot be a static import
		const scriptUrl = `${import.meta.env.BASE_URL}pagefind/pagefind.js`.replace(
			/\/{2,}/g,
			"/",
		);
		const pagefind = await import(/* @vite-ignore */ scriptUrl);
		await pagefind.options({ excerptLength: 20 });
		window.pagefind = pagefind;
		document.dispatchEvent(new CustomEvent("pagefindready"));
		return pagefind;
	} catch (error) {
		console.warn("Pagefind script not found or failed to load.", error);
		document.dispatchEvent(new CustomEvent("pagefindloaderror"));
		return null;
	}
}

/**
 * Fetch Pagefind once, on first search intent. Concurrent callers share one
 * promise, and repeat calls resolve immediately.
 */
export function loadPagefind(): Promise<void> {
	if (typeof window === "undefined" || import.meta.env.DEV) {
		return Promise.resolve();
	}
	if (!pagefindPromise) {
		pagefindPromise = window.pagefind
			? Promise.resolve(window.pagefind)
			: importPagefind();
	}
	return pagefindPromise.then(() => undefined);
}

if (typeof window !== "undefined") {
	window.loadPagefind = loadPagefind;
}

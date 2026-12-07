function updateSiteStats(root: HTMLElement) {
	const today = new Date();
	const startDate = new Date(root.dataset.startDate || "2025-01-01");
	const diffDays = Math.ceil(
		Math.abs(today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24),
	);

	root
		.querySelectorAll<HTMLElement>('[data-stat-id="running-days"]')
		.forEach((element) => {
			element.textContent = diffDays.toString();
		});

	const lastActivityDate = root.dataset.lastActivity;
	if (!lastActivityDate) return;

	const lastActivity = new Date(lastActivityDate);
	const daysSinceLastUpdate = Math.floor(
		Math.abs(today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24),
	);

	root
		.querySelectorAll<HTMLElement>('[data-stat-id="last-update"]')
		.forEach((element) => {
			const suffix = element.nextElementSibling as HTMLElement | null;
			if (daysSinceLastUpdate === 0) {
				element.textContent = root.dataset.todayText || "0";
				if (suffix) suffix.style.display = "none";
			} else {
				element.textContent = daysSinceLastUpdate.toString();
				if (suffix) suffix.style.display = "";
			}
		});
}

function updateAllSiteStats() {
	document.querySelectorAll<HTMLElement>("[data-site-stats]").forEach(
		updateSiteStats,
	);
}

/** Update every site-stats widget and repeat after Swup navigations. */
export function initSiteStatsWidget() {
	updateAllSiteStats();

	// The compiled module can be inlined into the page and re-executed after
	// Swup swaps, so the shared hook registration must stay idempotent.
	const widgetState = window as Window & { __siteStatsWidgetBound?: boolean };
	if (widgetState.__siteStatsWidgetBound) return;
	widgetState.__siteStatsWidgetBound = true;

	const bindSwupHooks = () => {
		if (!window.swup?.hooks) return;
		window.swup.hooks.on("content:replace", updateAllSiteStats);
		window.swup.hooks.on("page:view", updateAllSiteStats);
	};

	bindSwupHooks();
	document.addEventListener("swup:enable", bindSwupHooks);
	document.addEventListener("astro:page-load", updateAllSiteStats);
}

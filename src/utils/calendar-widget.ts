interface CalendarPost {
	id: string;
	title: string;
	published: string;
}

interface CalendarConfig {
	monthNames: string[];
	weekDays: string[];
	yearText: string;
	currentLang: string;
	dataUrl: string;
	postUrlPrefix: string;
}

interface CalendarDay {
	day: number | null;
	hasPost: boolean;
	count: number;
	dateKey: string;
}

function setupCalendar(root: HTMLElement) {
	if (root.dataset.calendarBound === "true") return;

	const config = JSON.parse(
		root.dataset.calendarConfig || "{}",
	) as CalendarConfig;
	const { monthNames, yearText, currentLang, dataUrl, postUrlPrefix } = config;
	const query = (selector: string) => root.querySelector<HTMLElement>(selector);
	const queryAll = (selector: string) =>
		root.querySelectorAll<HTMLElement>(selector);

	const now = new Date();
	let displayYear = now.getFullYear();
	let displayMonth = now.getMonth();
	let currentView: "day" | "month" | "year" = "day";
	let postDateMap: Record<string, CalendarPost[]> = {};
	let allPostsData: CalendarPost[] = [];
	let availableYears: number[] = [];

	root.dataset.calendarBound = "true";

	function dateKeyFor(date: Date) {
		return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
	}

	async function fetchData() {
		try {
			// 使用缓存避免 swup 导航时重复请求
			const cache = window as Window & {
				__allPostMetaCache?: CalendarPost[];
			};
			if (cache.__allPostMetaCache) {
				allPostsData = cache.__allPostMetaCache;
			} else {
				const response = await fetch(dataUrl);
				allPostsData = await response.json();
				cache.__allPostMetaCache = allPostsData;
			}

			postDateMap = {};
			const yearsSet = new Set<number>();
			for (const post of allPostsData) {
				const date = new Date(post.published);
				const dateKey = dateKeyFor(date);
				if (!postDateMap[dateKey]) {
					postDateMap[dateKey] = [];
				}
				postDateMap[dateKey].push(post);
				yearsSet.add(date.getFullYear());
			}

			availableYears = Array.from(yearsSet).sort((a, b) => b - a);
			renderCalendar();
		} catch (error) {
			console.error("Failed to fetch calendar data", error);
		}
	}

	function updateHeader() {
		const navDisplay = query("#current-month-display");
		const resetBtn = query("#reset-month-btn");
		const prevBtn = query("#prev-month-btn");
		const nextBtn = query("#next-month-btn");

		if (navDisplay) {
			if (currentView === "day") {
				if (currentLang.startsWith("zh") || currentLang.startsWith("ja")) {
					navDisplay.textContent = `${displayYear}${yearText}${monthNames[displayMonth]}`;
				} else {
					navDisplay.textContent = `${monthNames[displayMonth]} ${displayYear}`;
				}
			} else if (currentView === "month") {
				navDisplay.textContent = `${displayYear}${yearText}`;
			} else {
				navDisplay.textContent = yearText;
			}
		}

		if (resetBtn) {
			const today = new Date();
			const isCurrent =
				displayYear === today.getFullYear() &&
				displayMonth === today.getMonth();
			resetBtn.style.display =
				currentView === "day" && isCurrent ? "none" : "flex";
		}

		// Hide prev/next buttons in year view as we show all years
		if (prevBtn)
			prevBtn.style.visibility = currentView === "year" ? "hidden" : "visible";
		if (nextBtn)
			nextBtn.style.visibility = currentView === "year" ? "hidden" : "visible";
	}

	function showMonthlyPosts(currentMonthPosts: CalendarPost[]) {
		const postsWrapper = query("#calendar-posts");
		const postsList = query("#calendar-posts-list");
		const divider = query("#calendar-posts-divider");

		if (postsWrapper) {
			postsWrapper.style.display = currentMonthPosts.length > 0 ? "block" : "none";
		}

		if (postsList) {
			postsList.innerHTML = currentMonthPosts
				.map((post) => {
					const date = new Date(post.published);
					const dateStr = `${date.getMonth() + 1}-${date.getDate()}`;
					return `
        <a href="${postUrlPrefix}${post.id}/" class="flex justify-between items-center text-sm text-neutral-700 dark:text-neutral-300 hover:text-(--primary) dark:hover:text-(--primary) transition-colors px-2 py-1 rounded hover:bg-(--btn-plain-bg-hover)">
          <span class="truncate">${post.title}</span>
          <span class="text-xs text-neutral-500 dark:text-neutral-400 ml-2 whitespace-nowrap">${dateStr}</span>
        </a>
      `;
				})
				.join("");
		}

		if (divider) {
			divider.style.display = currentMonthPosts.length > 0 ? "block" : "none";
		}
	}

	function setupClickHandlers(currentMonthPosts: CalendarPost[]) {
		const postsWrapper = query("#calendar-posts");
		const calendarDays = queryAll(".calendar-day[data-date]");
		const postsList = query("#calendar-posts-list");
		const divider = query("#calendar-posts-divider");

		let currentSelectedDay: HTMLElement | null = null;

		calendarDays.forEach((dayElement) => {
			dayElement.addEventListener("click", () => {
				const dateKey = dayElement.getAttribute("data-date");
				const hasPost = dayElement.getAttribute("data-has-post") === "true";

				if (!hasPost || !dateKey) return;

				if (currentSelectedDay === dayElement) {
					dayElement.classList.remove("calendar-day-selected");
					currentSelectedDay = null;
					showMonthlyPosts(currentMonthPosts);
					return;
				}

				if (currentSelectedDay) {
					currentSelectedDay.classList.remove("calendar-day-selected");
				}

				dayElement.classList.add("calendar-day-selected");
				currentSelectedDay = dayElement;

				const posts = postDateMap[dateKey] || [];

				if (posts.length > 0 && postsList) {
					if (postsWrapper) {
						postsWrapper.style.display = "block";
					}

					postsList.innerHTML = posts
						.map((post) => {
							const date = new Date(post.published);
							const dateStr = `${date.getMonth() + 1}-${date.getDate()}`;
							return `
            <a href="${postUrlPrefix}${post.id}/" class="flex justify-between items-center text-sm text-neutral-700 dark:text-neutral-300 hover:text-(--primary) dark:hover:text-(--primary) transition-colors px-2 py-1 rounded hover:bg-(--btn-plain-bg-hover)">
              <span class="truncate">${post.title}</span>
              <span class="text-xs text-neutral-500 dark:text-neutral-400 ml-2 whitespace-nowrap">${dateStr}</span>
            </a>
          `;
						})
						.join("");

					if (divider) {
						divider.style.display = "block";
					}
				}
			});
		});
	}

	function renderDayView() {
		const today = new Date();
		const isCurrentMonth =
			displayYear === today.getFullYear() &&
			displayMonth === today.getMonth();
		const firstDayOfMonth = new Date(displayYear, displayMonth, 1).getDay();
		const daysInMonth = new Date(displayYear, displayMonth + 1, 0).getDate();

		const calendarGrid = query("#calendar-grid");
		if (!calendarGrid) return;

		const calendarDays: CalendarDay[] = [];

		for (let i = 0; i < firstDayOfMonth; i++) {
			calendarDays.push({ day: null, hasPost: false, count: 0, dateKey: "" });
		}

		for (let day = 1; day <= daysInMonth; day++) {
			const dateKey = `${displayYear}-${String(displayMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
			const count = (postDateMap[dateKey] || []).length;
			calendarDays.push({ day, hasPost: count > 0, count, dateKey });
		}

		calendarGrid.innerHTML = calendarDays
			.map(({ day, hasPost, count, dateKey }) => {
				const isToday = day === today.getDate() && isCurrentMonth;
				const classes = [
					"calendar-day aspect-square flex items-center justify-center rounded text-sm relative cursor-pointer",
				];

				if (!day) {
					classes.push("text-neutral-400 dark:text-neutral-600");
				} else if (!hasPost) {
					classes.push("text-neutral-700 dark:text-neutral-300");
				} else {
					classes.push("text-neutral-900 dark:text-neutral-100 font-bold");
				}

				if (isToday) {
					classes.push("ring-2 ring-(--primary)");
				}

				return `
        <div
          class="${classes.join(" ")}"
          data-date="${dateKey}"
          data-has-post="${hasPost}"
        >
          ${day || ""}
          ${hasPost ? '<span class="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-(--primary)"></span>' : ""}
          ${hasPost && count > 1 ? `<span class="absolute top-0 right-0 text-[10px] text-(--primary) font-bold">${count}</span>` : ""}
        </div>
      `;
			})
			.join("");

		const currentMonthPosts = allPostsData.filter((post) => {
			const date = new Date(post.published);
			return (
				date.getFullYear() === displayYear &&
				date.getMonth() === displayMonth
			);
		});

		showMonthlyPosts(currentMonthPosts);
		setupClickHandlers(currentMonthPosts);
	}

	function renderMonthView() {
		const container = query("#month-view-container");
		if (!container) return;

		const monthsWithPosts = new Set<number>();
		for (const post of allPostsData) {
			const date = new Date(post.published);
			if (date.getFullYear() === displayYear) {
				monthsWithPosts.add(date.getMonth());
			}
		}

		container.innerHTML = monthNames
			.map((name, index) => {
				const classes = [
					"p-2 text-center text-sm rounded cursor-pointer hover:bg-(--btn-plain-bg-hover) transition-colors relative",
				];
				if (index === displayMonth) {
					classes.push("text-(--primary) font-bold bg-(--btn-plain-bg-hover)");
				} else {
					classes.push("text-neutral-700 dark:text-neutral-300");
				}

				const dotHtml = monthsWithPosts.has(index)
					? '<span class="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-(--primary)"></span>'
					: "";

				return `<div class="${classes.join(" ")}" data-month="${index}">${name}${dotHtml}</div>`;
			})
			.join("");

		container.querySelectorAll("[data-month]").forEach((element) => {
			element.addEventListener("click", () => {
				displayMonth = Number.parseInt(
					element.getAttribute("data-month") || "0",
					10,
				);
				currentView = "day";
				renderCalendar();
			});
		});
	}

	function renderYearView() {
		const container = query("#year-view-container");
		if (!container) return;

		container.innerHTML = availableYears
			.map((year) => {
				const classes = [
					"p-2 text-center text-sm rounded cursor-pointer hover:bg-(--btn-plain-bg-hover) transition-colors relative",
				];
				if (year === displayYear) {
					classes.push("text-(--primary) font-bold bg-(--btn-plain-bg-hover)");
				} else {
					classes.push("text-neutral-700 dark:text-neutral-300");
				}
				return `<div class="${classes.join(" ")}" data-year="${year}">${year}<span class="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-(--primary)"></span></div>`;
			})
			.join("");

		container.querySelectorAll("[data-year]").forEach((element) => {
			element.addEventListener("click", () => {
				displayYear = Number.parseInt(
					element.getAttribute("data-year") || "0",
					10,
				);
				currentView = "month";
				renderCalendar();
			});
		});
	}

	function renderCalendar() {
		const container = query("#calendar-view-container");
		const monthContainer = query("#month-view-container");
		const yearContainer = query("#year-view-container");
		const postsContainer = query("#calendar-posts");

		if (container)
			container.style.display = currentView === "day" ? "block" : "none";
		if (monthContainer)
			monthContainer.style.display = currentView === "month" ? "grid" : "none";
		if (yearContainer)
			yearContainer.style.display = currentView === "year" ? "grid" : "none";
		if (postsContainer)
			postsContainer.style.display = currentView === "day" ? "block" : "none";

		updateHeader();

		if (currentView === "day") {
			renderDayView();
		} else if (currentView === "month") {
			renderMonthView();
		} else {
			renderYearView();
		}
	}

	function changeMonth(delta: number) {
		if (currentView === "day") {
			displayMonth += delta;
			if (displayMonth > 11) {
				displayMonth = 0;
				displayYear++;
			} else if (displayMonth < 0) {
				displayMonth = 11;
				displayYear--;
			}
		} else if (currentView === "month") {
			displayYear += delta;
		}
		renderCalendar();
	}

	function resetToToday() {
		const today = new Date();
		displayYear = today.getFullYear();
		displayMonth = today.getMonth();
		currentView = "day";
		renderCalendar();
	}

	const prevBtn = query("#prev-month-btn");
	const nextBtn = query("#next-month-btn");
	const resetBtn = query("#reset-month-btn");
	const navDisplay = query("#current-month-display");

	if (prevBtn) prevBtn.addEventListener("click", () => changeMonth(-1));
	if (nextBtn) nextBtn.addEventListener("click", () => changeMonth(1));
	if (resetBtn) resetBtn.addEventListener("click", resetToToday);

	if (navDisplay) {
		navDisplay.addEventListener("click", () => {
			if (currentView === "day") {
				currentView = "month";
			} else if (currentView === "month") {
				currentView = "year";
			}
			renderCalendar();
		});
	}

	void fetchData();
}

function setupAllCalendars() {
	document
		.querySelectorAll<HTMLElement>("[data-calendar-config]")
		.forEach((root) => {
			// 隐藏的组件（移动端侧栏、非文章页）不请求文章元数据
			if (root.offsetParent === null) return;
			setupCalendar(root);
		});
}

/** Initialise every calendar widget and re-initialise it after Swup navigations. */
export function initCalendarWidget() {
	setupAllCalendars();

	const widgetState = window as Window & { __calendarWidgetBound?: boolean };
	if (widgetState.__calendarWidgetBound) return;
	widgetState.__calendarWidgetBound = true;

	const bindSwupHooks = () => {
		if (!window.swup?.hooks) return;
		window.swup.hooks.on("content:replace", setupAllCalendars);
		window.swup.hooks.on("page:view", setupAllCalendars);
	};

	bindSwupHooks();
	document.addEventListener("swup:enable", bindSwupHooks);
	document.addEventListener("astro:page-load", setupAllCalendars);
}

import type {
	MediaType,
	WatchlistFilters,
	WatchlistFilterStatus,
	WatchlistItem,
	WatchlistSort,
	WatchlistStatus,
} from "@/types/watchlist";

export const WATCHLIST_STATUSES: WatchlistStatus[] = [
	"want_to_watch",
	"watching",
	"watched",
];

export const WATCHLIST_STATUS_META: Record<
	WatchlistStatus,
	{ label: string; badgeClass: string; dotClass: string; activeClass: string }
> = {
	want_to_watch: {
		label: "Want to Watch",
		badgeClass: "border-teal-400/30 bg-teal-500/15 text-teal-200",
		dotClass: "bg-teal-400",
		activeClass: "bg-teal-600 text-white shadow-lg shadow-teal-900/30",
	},
	watching: {
		label: "Watching",
		badgeClass: "border-amber-400/30 bg-amber-500/15 text-amber-200",
		dotClass: "bg-amber-400",
		activeClass: "bg-amber-500 text-black shadow-lg shadow-amber-900/20",
	},
	watched: {
		label: "Watched",
		badgeClass: "border-emerald-400/30 bg-emerald-500/15 text-emerald-200",
		dotClass: "bg-emerald-400",
		activeClass: "bg-emerald-600 text-white shadow-lg shadow-emerald-900/30",
	},
};

export const DEFAULT_WATCHLIST_FILTERS: WatchlistFilters = {
	status: "all",
	mediaType: "all",
	sort: "recent",
};

export const isWatchlistStatus = (value: string): value is WatchlistStatus =>
	(WATCHLIST_STATUSES as string[]).includes(value);

export const isMediaType = (value: string): value is MediaType =>
	value === "movie" || value === "tv";

export const isWatchlistSort = (value: string): value is WatchlistSort =>
	value === "recent" || value === "title" || value === "rating";

export const parseWatchlistFilters = (
	params: URLSearchParams,
): WatchlistFilters => {
	const status = params.get("status") ?? "all";
	const mediaType = params.get("type") ?? "all";
	const sort = params.get("sort") ?? "recent";

	return {
		status:
			status === "all" || isWatchlistStatus(status) ? status : "all",
		mediaType:
			mediaType === "all" || isMediaType(mediaType) ? mediaType : "all",
		sort: isWatchlistSort(sort) ? sort : "recent",
	};
};

const byRecent = (a: WatchlistItem, b: WatchlistItem) =>
	new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

export const filterAndSortWatchlist = (
	items: WatchlistItem[],
	filters: WatchlistFilters,
): WatchlistItem[] => {
	const filtered = items.filter((item) => {
		if (filters.status !== "all" && item.status !== filters.status) {
			return false;
		}
		if (filters.mediaType !== "all" && item.mediaType !== filters.mediaType) {
			return false;
		}
		return true;
	});

	return [...filtered].sort((a, b) => {
		switch (filters.sort) {
			case "title":
				return (
					a.title.localeCompare(b.title, undefined, { sensitivity: "base" }) ||
					byRecent(a, b)
				);
			case "rating":
				return (b.userRating ?? -1) - (a.userRating ?? -1) || byRecent(a, b);
			case "recent":
			default:
				return byRecent(a, b);
		}
	});
};

export const getWatchlistStatusCounts = (
	items: WatchlistItem[],
): Record<WatchlistFilterStatus, number> => {
	const counts: Record<WatchlistFilterStatus, number> = {
		all: items.length,
		want_to_watch: 0,
		watching: 0,
		watched: 0,
	};

	for (const item of items) {
		counts[item.status] += 1;
	}

	return counts;
};

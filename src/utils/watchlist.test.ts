import type { WatchlistItem } from "@/types/watchlist";
import { watchlistItemKey } from "@/types/watchlist";
import {
	DEFAULT_WATCHLIST_FILTERS,
	filterAndSortWatchlist,
	getWatchlistStatusCounts,
	parseWatchlistFilters,
} from "@/utils/watchlist";
import { describe, expect, it } from "vitest";

const makeItem = (overrides: Partial<WatchlistItem> = {}): WatchlistItem => ({
	id: 1,
	mediaType: "movie",
	title: "Arrival",
	year: "2016",
	image: "/arrival.jpg",
	hoverImage: "/arrival-backdrop.jpg",
	genre: "Drama",
	rating: "7.6",
	status: "want_to_watch",
	userRating: null,
	note: null,
	createdAt: "2026-01-01T10:00:00.000Z",
	updatedAt: "2026-01-01T10:00:00.000Z",
	...overrides,
});

describe("watchlistItemKey", () => {
	it("distinguishes the same numeric TMDB id across media types", () => {
		expect(watchlistItemKey("movie", 100)).not.toBe(
			watchlistItemKey("tv", 100),
		);
	});
});

describe("filterAndSortWatchlist", () => {
	const items = [
		makeItem({
			id: 1,
			mediaType: "movie",
			title: "Dune: Part Two",
			status: "watched",
			userRating: 10,
			createdAt: "2026-01-03T00:00:00.000Z",
		}),
		makeItem({
			id: 2,
			mediaType: "tv",
			title: "severance",
			status: "watching",
			userRating: 8,
			createdAt: "2026-01-01T00:00:00.000Z",
		}),
		makeItem({
			id: 3,
			mediaType: "tv",
			title: "Andor",
			status: "want_to_watch",
			userRating: null,
			createdAt: "2026-01-04T00:00:00.000Z",
		}),
		makeItem({
			id: 4,
			mediaType: "movie",
			title: "Arrival",
			status: "watched",
			userRating: 10,
			createdAt: "2026-01-02T00:00:00.000Z",
		}),
	];

	it("filters by status", () => {
		const result = filterAndSortWatchlist(items, {
			...DEFAULT_WATCHLIST_FILTERS,
			status: "watching",
		});
		expect(result.map((item) => item.id)).toEqual([2]);
	});

	it("filters by media type", () => {
		const result = filterAndSortWatchlist(items, {
			...DEFAULT_WATCHLIST_FILTERS,
			mediaType: "movie",
		});
		expect(result.map((item) => item.id)).toEqual([1, 4]);
	});

	it("combines status and media type filters", () => {
		const result = filterAndSortWatchlist(items, {
			...DEFAULT_WATCHLIST_FILTERS,
			status: "watched",
			mediaType: "movie",
		});
		expect(result.map((item) => item.id)).toEqual([1, 4]);
	});

	it("sorts by recently added", () => {
		const result = filterAndSortWatchlist(items, DEFAULT_WATCHLIST_FILTERS);
		expect(result.map((item) => item.id)).toEqual([3, 1, 4, 2]);
	});

	it("sorts titles case-insensitively", () => {
		const result = filterAndSortWatchlist(items, {
			...DEFAULT_WATCHLIST_FILTERS,
			sort: "title",
		});
		expect(result.map((item) => item.title)).toEqual([
			"Andor",
			"Arrival",
			"Dune: Part Two",
			"severance",
		]);
	});

	it("sorts by personal rating with unrated items last", () => {
		const result = filterAndSortWatchlist(items, {
			...DEFAULT_WATCHLIST_FILTERS,
			sort: "rating",
		});
		expect(result.map((item) => item.id)).toEqual([1, 4, 2, 3]);
	});

	it("does not mutate the input array", () => {
		const original = [...items];
		filterAndSortWatchlist(items, DEFAULT_WATCHLIST_FILTERS);
		expect(items).toEqual(original);
	});
});

describe("getWatchlistStatusCounts", () => {
	it("returns totals per status", () => {
		const counts = getWatchlistStatusCounts([
			makeItem({ status: "watching" }),
			makeItem({ status: "watching" }),
			makeItem({ status: "watched" }),
			makeItem({ status: "want_to_watch" }),
		]);
		expect(counts).toEqual({
			all: 4,
			want_to_watch: 1,
			watching: 2,
			watched: 1,
		});
	});
});

describe("parseWatchlistFilters", () => {
	it("returns defaults for empty or invalid params", () => {
		expect(parseWatchlistFilters(new URLSearchParams())).toEqual(
			DEFAULT_WATCHLIST_FILTERS,
		);
		expect(
			parseWatchlistFilters(
				new URLSearchParams("status=unknown&type=book&sort=random"),
			),
		).toEqual(DEFAULT_WATCHLIST_FILTERS);
	});

	it("parses valid URL filters", () => {
		expect(
			parseWatchlistFilters(
				new URLSearchParams("status=watching&type=tv&sort=rating"),
			),
		).toEqual({
			status: "watching",
			mediaType: "tv",
			sort: "rating",
		});
	});
});

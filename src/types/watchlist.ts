export type MediaType = "movie" | "tv";

export type WatchlistStatus = "want_to_watch" | "watching" | "watched";

export type WatchlistSort = "recent" | "title" | "rating";

export type WatchlistFilterStatus = "all" | WatchlistStatus;

export type WatchlistFilterType = "all" | MediaType;

/** Display-only TMDB fields stored alongside a watchlist row. */
export interface MediaSnapshot {
	id: number;
	mediaType: MediaType;
	title: string;
	year: string;
	image: string;
	hoverImage: string;
	genre: string;
	rating: string;
}

export interface WatchlistItem extends MediaSnapshot {
	status: WatchlistStatus;
	userRating: number | null;
	note: string | null;
	createdAt: string;
	updatedAt: string;
}

export type WatchlistUpsertInput = MediaSnapshot & {
	status?: WatchlistStatus;
	userRating?: number | null;
	note?: string | null;
};

export type WatchlistUpdateInput = Partial<
	Pick<WatchlistItem, "status" | "userRating" | "note">
>;

export interface WatchlistFilters {
	status: WatchlistFilterStatus;
	mediaType: WatchlistFilterType;
	sort: WatchlistSort;
}

/** Stable identity for a TMDB title across movies and TV series. */
export const watchlistItemKey = (mediaType: MediaType, id: number) =>
	`${mediaType}:${id}`;

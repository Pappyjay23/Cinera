import type { MediaType } from "./watchlist";

export interface TrailerTarget {
	title: string;
	mediaType: MediaType;
	id: number;
	/** Known YouTube video key, when TMDB details already included videos. */
	key?: string;
}

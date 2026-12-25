import type {
	MediaSnapshot,
	MediaType,
	WatchlistItem,
	WatchlistStatus,
	WatchlistUpdateInput,
	WatchlistUpsertInput,
} from "@/types/watchlist";
import { supabase } from "./supabaseClient";

interface WatchlistRow {
	id: string;
	user_id: string;
	media_type: MediaType;
	media_id: number;
	media_snapshot: Partial<MediaSnapshot> | null;
	status: WatchlistStatus;
	user_rating: number | null;
	note: string | null;
	created_at: string;
	updated_at: string;
}

const SELECT_COLUMNS =
	"id, user_id, media_type, media_id, media_snapshot, status, user_rating, note, created_at, updated_at";

const MAX_NOTE_LENGTH = 500;

const toSnapshot = (input: MediaSnapshot): MediaSnapshot => ({
	id: input.id,
	mediaType: input.mediaType,
	title: input.title,
	year: input.year,
	image: input.image,
	hoverImage: input.hoverImage,
	genre: input.genre,
	rating: input.rating,
});

const normalizeNote = (note: string | null | undefined) => {
	if (note === undefined) return undefined;
	if (note === null) return null;
	const trimmed = note.trim();
	return trimmed.length > 0 ? trimmed.slice(0, MAX_NOTE_LENGTH) : null;
};

const mapRow = (row: WatchlistRow): WatchlistItem => ({
	id: row.media_id,
	mediaType: row.media_type,
	title: row.media_snapshot?.title ?? "Untitled",
	year: row.media_snapshot?.year ?? "N/A",
	image: row.media_snapshot?.image ?? "/placeholder.png",
	hoverImage:
		row.media_snapshot?.hoverImage ??
		row.media_snapshot?.image ??
		"/placeholder.png",
	genre: row.media_snapshot?.genre ?? "N/A",
	rating: row.media_snapshot?.rating ?? "N/A",
	status: row.status,
	userRating: row.user_rating,
	note: row.note,
	createdAt: row.created_at,
	updatedAt: row.updated_at,
});

export const watchlistService = {
	async getWatchlist(userId: string): Promise<WatchlistItem[]> {
		const { data, error } = await supabase
			.from("watchlist_items")
			.select(SELECT_COLUMNS)
			.eq("user_id", userId)
			.order("created_at", { ascending: false });

		if (error) throw error;
		return ((data ?? []) as unknown as WatchlistRow[]).map(mapRow);
	},

	async addToWatchlist(
		userId: string,
		input: WatchlistUpsertInput,
	): Promise<void> {
		const { error } = await supabase.from("watchlist_items").upsert(
			{
				user_id: userId,
				media_type: input.mediaType,
				media_id: input.id,
				media_snapshot: toSnapshot(input),
				status: input.status ?? "want_to_watch",
				user_rating: input.userRating ?? null,
				note: normalizeNote(input.note) ?? null,
			},
			{
				onConflict: "user_id,media_type,media_id",
				ignoreDuplicates: true,
			},
		);

		if (error) throw error;
	},

	async updateWatchlistItem(
		userId: string,
		mediaType: MediaType,
		mediaId: number,
		updates: WatchlistUpdateInput,
	): Promise<WatchlistItem | null> {
		const patch: Record<string, unknown> = {};

		if (updates.status !== undefined) patch.status = updates.status;
		if ("userRating" in updates) patch.user_rating = updates.userRating ?? null;
		if ("note" in updates) patch.note = normalizeNote(updates.note) ?? null;

		if (Object.keys(patch).length === 0) return null;

		const { data, error } = await supabase
			.from("watchlist_items")
			.update(patch)
			.eq("user_id", userId)
			.eq("media_type", mediaType)
			.eq("media_id", mediaId)
			.select(SELECT_COLUMNS)
			.single();

		if (error) throw error;
		return mapRow(data as unknown as WatchlistRow);
	},

	async removeFromWatchlist(
		userId: string,
		mediaType: MediaType,
		mediaId: number,
	): Promise<void> {
		const { error } = await supabase
			.from("watchlist_items")
			.delete()
			.eq("user_id", userId)
			.eq("media_type", mediaType)
			.eq("media_id", mediaId);

		if (error) throw error;
	},

	async resetDemoWatchlist(): Promise<void> {
		const { error } = await supabase.rpc("reset_demo_watchlist");
		if (error) throw error;
	},
};

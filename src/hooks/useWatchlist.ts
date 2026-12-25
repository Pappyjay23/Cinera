import { UserAuth } from "@/context/AuthContext";
import type {
	MediaType,
	WatchlistItem,
	WatchlistUpdateInput,
	WatchlistUpsertInput,
} from "@/types/watchlist";
import { watchlistItemKey } from "@/types/watchlist";
import { watchlistService } from "@/utils/supabase/watchlistService";
import {
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";

export const watchlistKeys = {
	all: ["watchlist"] as const,
	user: (userId: string | undefined) =>
		["watchlist", userId ?? "guest"] as const,
};

const findByKey = (
	items: WatchlistItem[] | undefined,
	mediaType: MediaType,
	id: number,
) =>
	items?.find(
		(item) => item.mediaType === mediaType && item.id === id,
	);

const replaceItem = (
	items: WatchlistItem[] | undefined,
	next: WatchlistItem,
): WatchlistItem[] => {
	if (!items) return [next];
	const targetKey = watchlistItemKey(next.mediaType, next.id);
	const exists = items.some(
		(item) => watchlistItemKey(item.mediaType, item.id) === targetKey,
	);
	if (!exists) return [next, ...items];
	return items.map((item) =>
		watchlistItemKey(item.mediaType, item.id) === targetKey
			? { ...item, ...next, createdAt: item.createdAt }
			: item,
	);
};

export const useWatchlist = () => {
	const { session } = UserAuth();
	const userId = session?.user.id;

	return useQuery({
		queryKey: watchlistKeys.user(userId),
		queryFn: () => watchlistService.getWatchlist(userId!),
		enabled: Boolean(userId),
		staleTime: 1000 * 30,
	});
};

export const useAddToWatchlist = () => {
	const { session } = UserAuth();
	const userId = session?.user.id;
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (input: WatchlistUpsertInput) => {
			if (!userId) throw new Error("You must be signed in to use a watchlist.");
			await watchlistService.addToWatchlist(userId, input);
		},
		onMutate: async (input) => {
			if (!userId) return { previous: undefined as WatchlistItem[] | undefined };

			const queryKey = watchlistKeys.user(userId);
			await queryClient.cancelQueries({ queryKey });
			const previous = queryClient.getQueryData<WatchlistItem[]>(queryKey);
			const now = new Date().toISOString();
			const existing = findByKey(previous, input.mediaType, input.id);

			const optimistic: WatchlistItem = {
				id: input.id,
				mediaType: input.mediaType,
				title: input.title,
				year: input.year,
				image: input.image,
				hoverImage: input.hoverImage,
				genre: input.genre,
				rating: input.rating,
				status: input.status ?? "want_to_watch",
				userRating: input.userRating ?? null,
				note: input.note?.trim() ? input.note.trim().slice(0, 500) : null,
				createdAt: existing?.createdAt ?? now,
				updatedAt: now,
			};

			queryClient.setQueryData<WatchlistItem[]>(queryKey, (old) =>
				replaceItem(old, optimistic),
			);

			return { previous };
		},
		onError: (_error, _input, context) => {
			if (!userId) return;
			queryClient.setQueryData<WatchlistItem[]>(
				watchlistKeys.user(userId),
				context?.previous,
			);
		},
		onSettled: () => {
			if (!userId) return;
			void queryClient.invalidateQueries({
				queryKey: watchlistKeys.user(userId),
			});
		},
	});
};

interface UpdateVariables {
	mediaType: MediaType;
	mediaId: number;
	updates: WatchlistUpdateInput;
}

export const useUpdateWatchlistItem = () => {
	const { session } = UserAuth();
	const userId = session?.user.id;
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ mediaType, mediaId, updates }: UpdateVariables) => {
			if (!userId) throw new Error("You must be signed in to use a watchlist.");
			return watchlistService.updateWatchlistItem(
				userId,
				mediaType,
				mediaId,
				updates,
			);
		},
		onMutate: async ({ mediaType, mediaId, updates }: UpdateVariables) => {
			if (!userId) return { previous: undefined as WatchlistItem[] | undefined };

			const queryKey = watchlistKeys.user(userId);
			await queryClient.cancelQueries({ queryKey });
			const previous = queryClient.getQueryData<WatchlistItem[]>(queryKey);
			const now = new Date().toISOString();

			queryClient.setQueryData<WatchlistItem[]>(queryKey, (old) =>
				old?.map((item) => {
					if (item.mediaType !== mediaType || item.id !== mediaId) return item;
					return {
						...item,
						status: updates.status ?? item.status,
						userRating:
							"userRating" in updates
								? updates.userRating ?? null
								: item.userRating,
						note:
							"note" in updates
								? updates.note?.trim()
									? updates.note.trim().slice(0, 500)
									: null
								: item.note,
						updatedAt: now,
					};
				}),
			);

			return { previous };
		},
		onSuccess: (serverItem, variables) => {
			if (!userId || !serverItem) return;
			queryClient.setQueryData<WatchlistItem[]>(
				watchlistKeys.user(userId),
				(old) =>
					old?.map((item) =>
						item.mediaType === variables.mediaType &&
						item.id === variables.mediaId
							? { ...item, ...serverItem }
							: item,
					),
			);
		},
		onError: (_error, _variables, context) => {
			if (!userId) return;
			queryClient.setQueryData<WatchlistItem[]>(
				watchlistKeys.user(userId),
				context?.previous,
			);
		},
		onSettled: () => {
			if (!userId) return;
			void queryClient.invalidateQueries({
				queryKey: watchlistKeys.user(userId),
			});
		},
	});
};

interface RemoveVariables {
	mediaType: MediaType;
	mediaId: number;
}

export const useRemoveFromWatchlist = () => {
	const { session } = UserAuth();
	const userId = session?.user.id;
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ mediaType, mediaId }: RemoveVariables) => {
			if (!userId) throw new Error("You must be signed in to use a watchlist.");
			await watchlistService.removeFromWatchlist(userId, mediaType, mediaId);
		},
		onMutate: async ({ mediaType, mediaId }: RemoveVariables) => {
			if (!userId) return { previous: undefined as WatchlistItem[] | undefined };

			const queryKey = watchlistKeys.user(userId);
			await queryClient.cancelQueries({ queryKey });
			const previous = queryClient.getQueryData<WatchlistItem[]>(queryKey);

			queryClient.setQueryData<WatchlistItem[]>(queryKey, (old) =>
				old?.filter(
					(item) => item.mediaType !== mediaType || item.id !== mediaId,
				),
			);

			return { previous };
		},
		onError: (_error, _variables, context) => {
			if (!userId) return;
			queryClient.setQueryData<WatchlistItem[]>(
				watchlistKeys.user(userId),
				context?.previous,
			);
		},
		onSettled: () => {
			if (!userId) return;
			void queryClient.invalidateQueries({
				queryKey: watchlistKeys.user(userId),
			});
		},
	});
};

export const useResetDemoWatchlist = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: () => watchlistService.resetDemoWatchlist(),
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: watchlistKeys.all });
		},
	});
};

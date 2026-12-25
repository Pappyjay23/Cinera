import { movieService } from "@/api/movieService";
import type { TrailerTarget } from "@/types/trailer";
import type { MediaType } from "@/types/watchlist";
import { useQuery } from "@tanstack/react-query";

export const trailerKeys = {
	video: (mediaType: MediaType, id: number) =>
		["trailer", mediaType, id] as const,
};

/**
 * Resolves a trailer for a title, unless the caller already supplied a key
 * from cached TMDB details. Cached per title so reopening is instant.
 */
export const useTrailerVideo = (target: TrailerTarget) =>
	useQuery({
		queryKey: trailerKeys.video(target.mediaType, target.id),
		queryFn: () =>
			movieService.getTrailerById(target.mediaType, String(target.id)),
		enabled: !target.key,
		staleTime: 1000 * 60 * 60,
		retry: 1,
	});

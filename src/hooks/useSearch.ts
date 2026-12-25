import { useState, useEffect } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { movieService } from "@/api/movieService";
import { getTmdbImage } from "@/utils/tmdb";

interface SearchResult {
	id: number;
	media_type: "movie" | "tv";
	title?: string;
	name?: string;
	release_date?: string;
	first_air_date?: string;
	genre_ids?: number[];
	poster_path?: string;
	backdrop_path?: string;
	vote_average: number;
}

export const useSearch = (query: string) => {
	const trimmedQuery = query.trim();
	const [debouncedQuery, setDebouncedQuery] = useState(trimmedQuery);

	// Update the internal query only after the user stops typing for 500ms.
	useEffect(() => {
		const handler = setTimeout(() => setDebouncedQuery(trimmedQuery), 500);
		return () => clearTimeout(handler);
	}, [trimmedQuery]);

	const genreQuery = useQuery({
		queryKey: ["genres", "unified"],
		queryFn: movieService.getUnifiedGenres,
		staleTime: Infinity,
	});
	const genreMap = genreQuery.data;

	const searchResults = useInfiniteQuery({
		queryKey: ["search", debouncedQuery],
		queryFn: async ({ pageParam = 1 }) => {
			const data = await movieService.getSearchResults(
				debouncedQuery,
				pageParam,
			);

			const transformed = data.results
				.filter(
					(item: SearchResult) =>
						item.media_type === "movie" || item.media_type === "tv",
				)
				.map((item: SearchResult) => ({
					id: item.id,
					title: item.title || item.name || "Untitled",
					year:
						(item.release_date || item.first_air_date || "").split("-")[0] ||
						"N/A",
					genre:
						item.genre_ids?.map((id: number) => genreMap?.[id])[0] || "N/A",
					image: getTmdbImage(item.poster_path ?? "", "medium"),
					hoverImage: getTmdbImage(item.backdrop_path ?? "", "medium"),
					mediaType: item.media_type,
					rating: item.vote_average.toFixed(1),
				}));

			return {
				results: transformed,
				nextPage: pageParam + 1,
				totalPages: data.total_pages,
				pageItemsCount: transformed.length,
			};
		},
		getNextPageParam: (lastPage) =>
			lastPage.nextPage <= lastPage.totalPages ? lastPage.nextPage : undefined,
		enabled: debouncedQuery.length > 1 && !!genreMap,
		staleTime: 1000 * 60 * 5,
		initialPageParam: 1,
	});

	return {
		...searchResults,
		debouncedQuery,
		isDebouncing: trimmedQuery !== debouncedQuery,
		isLoading:
			(!genreMap && genreQuery.isLoading) || searchResults.isLoading,
		isError: genreQuery.isError || searchResults.isError,
		refetchSearch: async () => {
			if (genreQuery.isError) await genreQuery.refetch();
			else await searchResults.refetch();
		},
	};
};

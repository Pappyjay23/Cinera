export type TmdbImageSize =
	| "tiny"
	| "small"
	| "medium"
	| "large"
	| "original";

const IMAGE_BASE = import.meta.env.VITE_TMDB_IMAGE_BASE_URL;

const IMAGE_SIZES: Record<TmdbImageSize, string> = {
	tiny: "w185",
	small: "w342",
	medium: "w500",
	large: "w780",
	original: "original",
};

export const getTmdbImage = (
	path: string | null | undefined,
	size: TmdbImageSize = "medium",
) => {
	if (!path) return "/placeholder.jpg";
	return `${IMAGE_BASE}/${IMAGE_SIZES[size]}${path}`;
};

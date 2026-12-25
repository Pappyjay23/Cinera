const YOUTUBE_KEY_PATTERN = /^[A-Za-z0-9_-]{6,}$/;

export const isValidYouTubeKey = (key?: string | null): key is string =>
	Boolean(key) && YOUTUBE_KEY_PATTERN.test(key as string);

export const getYouTubeEmbedUrl = (key: string) =>
	`https://www.youtube-nocookie.com/embed/${encodeURIComponent(
		key,
	)}?autoplay=1&playsinline=1&rel=0`;

export const getYouTubeWatchUrl = (key: string) =>
	`https://www.youtube.com/watch?v=${encodeURIComponent(key)}`;

const CACHEABLE_IMAGE_HOSTS = new Set(["image.tmdb.org"]);

/**
 * Only public TMDB artwork is cached by the service worker. Third-party
 * avatars (Google, DiceBear, etc.) must bypass the worker so they load
 * directly under CSP `img-src` and personal photos are never cached.
 */
export const isCacheableExternalImage = (url: URL | string): boolean => {
	try {
		const parsed = typeof url === "string" ? new URL(url) : url;
		return (
			parsed.protocol === "https:" &&
			CACHEABLE_IMAGE_HOSTS.has(parsed.hostname)
		);
	} catch {
		return false;
	}
};

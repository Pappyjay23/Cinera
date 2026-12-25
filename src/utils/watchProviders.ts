export interface WatchProvider {
	provider_id: number;
	provider_name: string;
	logo_path: string;
	display_priority: number;
}

export interface WatchProviderRegion {
	link?: string;
	flatrate?: WatchProvider[];
	rent?: WatchProvider[];
	buy?: WatchProvider[];
	ads?: WatchProvider[];
	free?: WatchProvider[];
}

type ProviderResults = Record<string, WatchProviderRegion | undefined> | undefined;

const FALLBACK_REGION = "US";

/** Picks the visitor's region when TMDB has data for it, otherwise falls back. */
export const getPreferredRegion = (results: ProviderResults): string => {
	if (!results) return FALLBACK_REGION;

	const languages =
		typeof navigator !== "undefined"
			? [navigator.language, ...(navigator.languages ?? [])]
			: [];

	for (const language of languages) {
		try {
			const region = new Intl.Locale(language).region;
			if (region && results[region]) return region;
		} catch {
			// Ignore malformed locale strings and try the next one.
		}
	}

	if (results[FALLBACK_REGION]) return FALLBACK_REGION;
	return Object.keys(results)[0] ?? FALLBACK_REGION;
};

export const getRegionName = (region: string) => {
	try {
		return (
			new Intl.DisplayNames(["en"], { type: "region" }).of(region) ?? region
		);
	} catch {
		return region;
	}
};

export const getWatchProvidersForRegion = (
	watchProviderData:
		| { results?: Record<string, WatchProviderRegion | undefined> }
		| undefined,
	region: string,
) => {
	const regionData = watchProviderData?.results?.[region];
	if (!regionData) {
		return { providers: [] as WatchProvider[], link: undefined };
	}

	const all = [
		...(regionData.flatrate ?? []),
		...(regionData.free ?? []),
		...(regionData.ads ?? []),
		...(regionData.rent ?? []),
		...(regionData.buy ?? []),
	];

	const providers = Array.from(
		new Map(all.map((provider) => [provider.provider_id, provider])).values(),
	)
		.sort((a, b) => a.display_priority - b.display_priority)
		.slice(0, 6);

	return { providers, link: regionData.link };
};

import {
	getPreferredRegion,
	getRegionName,
	getWatchProvidersForRegion,
	type WatchProvider,
	type WatchProviderRegion,
} from "@/utils/watchProviders";
import { describe, expect, it } from "vitest";

const provider = (
	id: number,
	name: string,
	priority: number,
): WatchProvider => ({
	provider_id: id,
	provider_name: name,
	logo_path: `/${id}.jpg`,
	display_priority: priority,
});

const setLanguages = (language: string, languages = [language]) => {
	Object.defineProperty(window.navigator, "language", {
		value: language,
		configurable: true,
	});
	Object.defineProperty(window.navigator, "languages", {
		value: languages,
		configurable: true,
	});
};

describe("getPreferredRegion", () => {
	it("uses the first browser locale that TMDB has data for", () => {
		setLanguages("en-NG", ["en-NG", "en-US"]);
		expect(
			getPreferredRegion({
				US: { link: "https://tmdb/us" },
				NG: { link: "https://tmdb/ng" },
			}),
		).toBe("NG");
	});

	it("falls back to US, then any available region", () => {
		setLanguages("fr-FR", ["fr-FR"]);
		expect(getPreferredRegion({ US: {} })).toBe("US");
		expect(getPreferredRegion({ GB: {}, CA: {} })).toBe("GB");
		expect(getPreferredRegion(undefined)).toBe("US");
	});

	it("falls back to US when the locale has no region subtag", () => {
		setLanguages("en", ["en"]);
		expect(getPreferredRegion({ US: {} })).toBe("US");
	});
});

describe("getRegionName", () => {
	it("returns human-readable region names", () => {
		expect(getRegionName("US")).toBe("United States");
		expect(getRegionName("NG")).toBe("Nigeria");
	});
});

describe("getWatchProvidersForRegion", () => {
	const results: Record<string, WatchProviderRegion> = {
		US: {
			link: "https://www.themoviedb.org/movie/1/watch?locale=US",
			flatrate: [provider(8, "Netflix", 1), provider(9, "Prime Video", 2)],
			rent: [provider(8, "Netflix", 1), provider(10, "Apple TV", 3)],
			free: [provider(11, "Tubi", 4)],
			buy: [provider(12, "Vudu", 5)],
			ads: [provider(13, "Pluto", 6)],
		},
	};

	it("merges availability types, deduplicates, sorts and caps at six", () => {
		const { providers, link } = getWatchProvidersForRegion(
			{ results },
			"US",
		);
		expect(providers.map((p) => p.provider_name)).toEqual([
			"Netflix",
			"Prime Video",
			"Apple TV",
			"Tubi",
			"Vudu",
			"Pluto",
		]);
		expect(link).toBe(results.US.link);
	});

	it("returns empty results when the region is unavailable", () => {
		expect(
			getWatchProvidersForRegion({ results }, "NG"),
		).toEqual({ providers: [], link: undefined });
		expect(getWatchProvidersForRegion(undefined, "US")).toEqual({
			providers: [],
			link: undefined,
		});
	});
});

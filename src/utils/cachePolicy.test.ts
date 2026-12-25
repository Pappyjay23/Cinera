import { isCacheableExternalImage } from "@/utils/cachePolicy";
import { describe, expect, it } from "vitest";

describe("isCacheableExternalImage", () => {
	it("caches TMDB artwork over HTTPS", () => {
		expect(
			isCacheableExternalImage(
				"https://image.tmdb.org/t/p/w342/6izwz7rsy95ARzTR3poZ8H6c5pp.jpg",
			),
		).toBe(true);
		expect(
			isCacheableExternalImage(
				new URL("https://image.tmdb.org/t/p/original/abc.jpg"),
			),
		).toBe(true);
	});

	it("never caches profile avatars or other external images", () => {
		expect(
			isCacheableExternalImage(
				"https://lh3.googleusercontent.com/a/ACg8oc-example=s96-c",
			),
		).toBe(false);
		expect(
			isCacheableExternalImage(
				"https://api.dicebear.com/7.x/avataaars/svg?seed=Cinera",
			),
		).toBe(false);
		expect(
			isCacheableExternalImage("https://evil.image.tmdb.org/poster.jpg"),
		).toBe(false);
	});

	it("rejects insecure URLs and malformed input", () => {
		expect(
			isCacheableExternalImage("http://image.tmdb.org/t/p/w342/abc.jpg"),
		).toBe(false);
		expect(isCacheableExternalImage("not a url")).toBe(false);
	});
});

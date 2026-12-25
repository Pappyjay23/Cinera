import {
	getYouTubeEmbedUrl,
	getYouTubeWatchUrl,
	isValidYouTubeKey,
} from "@/utils/youtube";
import { describe, expect, it } from "vitest";

describe("isValidYouTubeKey", () => {
	it("accepts real-format video keys", () => {
		expect(isValidYouTubeKey("Way9Dexny3w")).toBe(true);
		expect(isValidYouTubeKey("abc_DEF-123")).toBe(true);
	});

	it("rejects missing or malformed keys", () => {
		expect(isValidYouTubeKey(undefined)).toBe(false);
		expect(isValidYouTubeKey(null)).toBe(false);
		expect(isValidYouTubeKey("")).toBe(false);
		expect(isValidYouTubeKey("abc")).toBe(false);
		expect(isValidYouTubeKey("bad key<script>")).toBe(false);
	});
});

describe("YouTube URLs", () => {
	it("builds a privacy-enhanced mobile-friendly embed URL", () => {
		expect(getYouTubeEmbedUrl("Way9Dexny3w")).toBe(
			"https://www.youtube-nocookie.com/embed/Way9Dexny3w?autoplay=1&playsinline=1&rel=0",
		);
	});

	it("builds a watch URL fallback", () => {
		expect(getYouTubeWatchUrl("Way9Dexny3w")).toBe(
			"https://www.youtube.com/watch?v=Way9Dexny3w",
		);
	});
});

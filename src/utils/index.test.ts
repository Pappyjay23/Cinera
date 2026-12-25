import { formatReadableDate, formatRuntime, getTrailer } from "@/utils";
import { describe, expect, it } from "vitest";

describe("getTrailer", () => {
	const trailer = (name: string, key = name.toLowerCase()) => ({
		type: "Trailer",
		name,
		key,
	});

	it("returns null when there are no videos", () => {
		expect(getTrailer([])).toBeNull();
	});

	it("prefers an exact Official Trailer", () => {
		const videos = [
			{ type: "Teaser", name: "Teaser", key: "teaser" },
			trailer("Trailer 2", "trailer2"),
			trailer("Official Trailer", "official"),
		];
		expect(getTrailer(videos)?.key).toBe("official");
	});

	it("falls back to any Trailer before a Teaser", () => {
		const videos = [
			{ type: "Teaser", name: "Teaser", key: "teaser" },
			trailer("Main Trailer", "main"),
		];
		expect(getTrailer(videos)?.key).toBe("main");
	});

	it("falls back to a Teaser, then the first video", () => {
		expect(
			getTrailer([
				{ type: "Clip", name: "Clip", key: "clip" },
				{ type: "Teaser", name: "Teaser", key: "teaser" },
			])?.key,
		).toBe("teaser");
		expect(
			getTrailer([{ type: "Featurette", name: "Making of", key: "feature" }])
				?.key,
		).toBe("feature");
	});
});

describe("formatRuntime", () => {
	it("formats hours and minutes", () => {
		expect(formatRuntime(124)).toBe("2h 4m");
		expect(formatRuntime(45)).toBe("45m");
		expect(formatRuntime(120)).toBe("2h 0m");
	});

	it("handles missing runtime", () => {
		expect(formatRuntime(0)).toBe("N/A");
	});
});

describe("formatReadableDate", () => {
	it("adds correct ordinal suffixes", () => {
		expect(formatReadableDate("2024-02-01")).toBe("1st February 2024");
		expect(formatReadableDate("2024-02-02")).toBe("2nd February 2024");
		expect(formatReadableDate("2024-02-03")).toBe("3rd February 2024");
		expect(formatReadableDate("2024-02-11")).toBe("11th February 2024");
		expect(formatReadableDate("2024-02-12")).toBe("12th February 2024");
		expect(formatReadableDate("2024-02-13")).toBe("13th February 2024");
		expect(formatReadableDate("2024-02-21")).toBe("21st February 2024");
	});
});

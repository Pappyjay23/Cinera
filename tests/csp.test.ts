import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

interface HeaderRule {
	source: string;
	headers: { key: string; value: string }[];
}

const config = JSON.parse(
	readFileSync(resolve(process.cwd(), "vercel.json"), "utf8"),
) as { headers: HeaderRule[] };

const globalHeaders =
	config.headers.find((rule) => rule.source === "/(.*)")?.headers ?? [];
const csp =
	globalHeaders.find(
		(header) => header.key.toLowerCase() === "content-security-policy",
	)?.value ?? "";

const directives = new Map(
	csp
		.split(";")
		.map((part) => part.trim())
		.filter(Boolean)
		.map((part) => {
			const [name, ...values] = part.split(/\s+/);
			return [name, values] as const;
		}),
);

const imgSrc = directives.get("img-src") ?? [];

describe("production Content-Security-Policy", () => {
	it("allows Google OAuth profile images", () => {
		expect(imgSrc).toContain("https://*.googleusercontent.com");
	});

	it("allows DiceBear fallback avatars and TMDB artwork", () => {
		expect(imgSrc).toContain("https://api.dicebear.com");
		expect(imgSrc).toContain("https://image.tmdb.org");
	});

	it("keeps the restrictive defaults intact", () => {
		expect(directives.get("default-src")).toEqual(["'self'"]);
		expect(directives.get("frame-ancestors")).toEqual(["'none'"]);
	});
});

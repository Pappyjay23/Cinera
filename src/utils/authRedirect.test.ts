import {
	clearReturnTo,
	getReturnTo,
	setReturnTo,
} from "@/utils/authRedirect";
import { beforeEach, describe, expect, it } from "vitest";

describe("authRedirect", () => {
	beforeEach(() => {
		sessionStorage.clear();
	});

	it("stores and reads a safe internal path", () => {
		setReturnTo("/watchlist?status=watching");
		expect(getReturnTo("/")).toBe("/watchlist?status=watching");
	});

	it("returns the fallback when nothing is stored", () => {
		expect(getReturnTo("/watchlist")).toBe("/watchlist");
	});

	it("rejects external or malformed redirect targets", () => {
		setReturnTo("//evil.example/phish");
		setReturnTo("https://evil.example");
		setReturnTo("/\\evil.example");
		setReturnTo("/ok\nLocation: https://evil.example");
		expect(getReturnTo("/")).toBe("/");
		expect(sessionStorage.getItem("returnTo")).toBeNull();
	});

	it("clears the stored path", () => {
		setReturnTo("/movie/550");
		clearReturnTo();
		expect(getReturnTo("/")).toBe("/");
	});
});

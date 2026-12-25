import { getAvatarInitials } from "@/utils/avatar";
import { describe, expect, it } from "vitest";

describe("getAvatarInitials", () => {
	it("uses first and last name initials", () => {
		expect(getAvatarInitials("Demo Explorer")).toBe("DE");
		expect(getAvatarInitials("ada lovelace")).toBe("AL");
		expect(getAvatarInitials("  Grace   Hopper  ")).toBe("GH");
		expect(getAvatarInitials("Mary-Jane Watson")).toBe("MW");
	});

	it("handles single names and email addresses", () => {
		expect(getAvatarInitials("prince")).toBe("PR");
		expect(getAvatarInitials("demo@cinera.app")).toBe("DE");
		expect(getAvatarInitials("ada.lovelace@example.com")).toBe("AL");
	});

	it("falls back to a C when no usable name is available", () => {
		expect(getAvatarInitials(undefined)).toBe("C");
		expect(getAvatarInitials(null)).toBe("C");
		expect(getAvatarInitials("   ")).toBe("C");
		expect(getAvatarInitials("@example.com")).toBe("C");
	});
});

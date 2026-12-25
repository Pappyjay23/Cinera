/**
 * Derives one or two initials for the local fallback avatar.
 * Works with full names ("Ada Lovelace" → "AL") and email local parts.
 */
export const getAvatarInitials = (value?: string | null): string => {
	const trimmed = value?.trim();
	if (!trimmed) return "C";

	const source = trimmed.includes("@") ? trimmed.split("@")[0] : trimmed;
	const parts = source.split(/[\s._-]+/).filter(Boolean);
	if (parts.length === 0) return "C";

	if (parts.length === 1) {
		return parts[0].slice(0, 2).toUpperCase();
	}

	return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

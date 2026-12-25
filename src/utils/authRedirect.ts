const RETURN_TO_KEY = "returnTo";

const isSafeInternalPath = (value: string) =>
	value.startsWith("/") &&
	!value.startsWith("//") &&
	!value.includes("\\") &&
	!value.includes("\n") &&
	!value.includes("\r");

export const setReturnTo = (path: string) => {
	if (!isSafeInternalPath(path)) return;
	sessionStorage.setItem(RETURN_TO_KEY, path);
};

export const getReturnTo = (fallback = "/") => {
	const stored = sessionStorage.getItem(RETURN_TO_KEY);
	if (!stored || !isSafeInternalPath(stored)) return fallback;
	return stored;
};

export const clearReturnTo = () => {
	sessionStorage.removeItem(RETURN_TO_KEY);
};

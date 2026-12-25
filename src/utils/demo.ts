/** Seeded public showcase account (see supabase/seed.sql). */
export const DEMO_EMAIL = "demo@cinera.app";
export const DEMO_PASSWORD = "CineraDemo!2026";

export const isDemoUser = (email?: string | null) =>
	email?.toLowerCase() === DEMO_EMAIL;

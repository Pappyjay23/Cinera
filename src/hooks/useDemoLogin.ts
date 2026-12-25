import { UserAuth } from "@/context/AuthContext";
import { clearReturnTo, getReturnTo } from "@/utils/authRedirect";
import { watchlistService } from "@/utils/supabase/watchlistService";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { watchlistKeys } from "./useWatchlist";

/**
 * One-click entry into the seeded public demo account.
 * Resets the demo watchlist first so every visitor sees the curated showcase.
 */
export const useDemoLogin = () => {
	const { signInWithDemo } = UserAuth();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const [isStartingDemo, setIsStartingDemo] = useState(false);

	const startDemo = async () => {
		if (isStartingDemo) return;
		// Capture before auth state changes can consume the stored return path.
		const destination = getReturnTo("/watchlist");
		setIsStartingDemo(true);

		try {
			const result = await signInWithDemo();
			if (!result.success) {
				toast.error("The demo is unavailable right now. Please try again.");
				return;
			}

			try {
				await watchlistService.resetDemoWatchlist();
			} catch (error) {
				// Sign-in still works if the seed script was not applied locally.
				console.warn("Demo watchlist reset skipped:", error);
			}

			await queryClient.invalidateQueries({ queryKey: watchlistKeys.all });

			clearReturnTo();
			navigate(destination, { replace: true });
		} finally {
			setIsStartingDemo(false);
		}
	};

	return { startDemo, isStartingDemo };
};

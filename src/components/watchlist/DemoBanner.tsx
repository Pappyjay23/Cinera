import { UserAuth } from "@/context/AuthContext";
import { useResetDemoWatchlist } from "@/hooks/useWatchlist";
import { isDemoUser } from "@/utils/demo";
import { IoRefreshOutline } from "react-icons/io5";
import { toast } from "sonner";

const DemoBanner = () => {
	const { session } = UserAuth();
	const resetMutation = useResetDemoWatchlist();

	if (!isDemoUser(session?.user.email)) return null;

	const handleReset = async () => {
		try {
			await resetMutation.mutateAsync();
			toast.success("Demo watchlist reset", {
				description: "The curated showcase titles are back.",
			});
		} catch (error) {
			console.error("Failed to reset demo watchlist:", error);
			toast.error("Couldn't reset the demo watchlist", {
				description: "Please try again in a moment.",
			});
		}
	};

	return (
		<div className='mb-5 flex flex-col gap-3 rounded-2xl border border-amber-400/20 bg-amber-500/[0.07] px-4 py-3 sm:flex-row sm:items-center sm:justify-between'>
			<div className='flex items-start gap-2.5'>
				<span
					aria-hidden='true'
					className='mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-400'
				/>
				<div>
					<p className='text-xs font-semibold text-amber-100'>
						You&apos;re exploring the shared demo
					</p>
					<p className='mt-0.5 text-[11px] leading-relaxed text-white/50'>
						Add, rate, and organize titles freely. The watchlist resets every
						time the demo is launched.
					</p>
				</div>
			</div>

			<button
				type='button'
				onClick={handleReset}
				disabled={resetMutation.isPending}
				className='flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-2 self-start rounded-full border border-amber-300/25 bg-amber-400/10 px-4 py-2 text-xs font-medium text-amber-100 transition-all duration-300 hover:bg-amber-400/20 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:self-auto'>
				<IoRefreshOutline
					aria-hidden='true'
					className={resetMutation.isPending ? "animate-spin" : ""}
					size={14}
				/>
				{resetMutation.isPending ? "Resetting…" : "Reset demo"}
			</button>
		</div>
	);
};

export default DemoBanner;

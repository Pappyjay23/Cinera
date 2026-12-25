import { UserAuth } from "@/context/AuthContext";
import { useAddToWatchlist, useWatchlist } from "@/hooks/useWatchlist";
import type {
	MediaSnapshot,
	WatchlistItem,
} from "@/types/watchlist";
import { watchlistItemKey } from "@/types/watchlist";
import { setReturnTo } from "@/utils/authRedirect";
import { WATCHLIST_STATUS_META } from "@/utils/watchlist";
import { useState } from "react";
import { FaPlus } from "react-icons/fa";
import { IoPencil } from "react-icons/io5";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import WatchlistEditorSheet from "./WatchlistEditorSheet";

interface DetailWatchlistControlProps {
	snapshot: MediaSnapshot;
}

const DetailWatchlistControl = ({ snapshot }: DetailWatchlistControlProps) => {
	const { session } = UserAuth();
	const isLoggedIn = !!session;
	const location = useLocation();
	const navigate = useNavigate();

	const { data: watchlist = [], isLoading } = useWatchlist();
	const addMutation = useAddToWatchlist();
	const [editorItem, setEditorItem] = useState<WatchlistItem | null>(null);

	const watchlistItem = watchlist.find(
		(item) =>
			item.mediaType === snapshot.mediaType && item.id === snapshot.id,
	);

	const handleAdd = async () => {
		if (!isLoggedIn) {
			setReturnTo(location.pathname);
			toast.info("Sign in or try the demo to save titles");
			navigate("/login");
			return;
		}

		if (watchlistItem || addMutation.isPending) return;

		try {
			await addMutation.mutateAsync({
				...snapshot,
				status: "want_to_watch",
			});
			toast.success("Added to Watchlist", {
				description: "Saved as Want to Watch. Open it to set a status or rating.",
				action: {
					label: "View",
					onClick: () => navigate("/watchlist"),
				},
			});
		} catch (error) {
			console.error("Failed to add to watchlist:", error);
			toast.error("Couldn't add to Watchlist", {
				description: "Please try again.",
			});
		}
	};

	if (isLoggedIn && isLoading) {
		return (
			<button
				type='button'
				disabled
				className='relative z-20 flex min-h-11 min-w-40 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-3 text-[10px] font-normal text-white/60 backdrop-blur-sm md:min-w-50 md:text-sm'>
				<span className='h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/20 border-t-white/70' />
				Checking Watchlist…
			</button>
		);
	}

	if (watchlistItem) {
		const meta = WATCHLIST_STATUS_META[watchlistItem.status];
		return (
			<>
				<button
					type='button'
					onClick={() => setEditorItem(watchlistItem)}
					aria-label={`Edit ${snapshot.title} in watchlist (${meta.label})`}
					className='relative z-20 flex min-h-11 min-w-40 cursor-pointer items-center justify-center gap-2 rounded-full bg-teal-700 px-4 py-3 text-[10px] font-normal text-white backdrop-blur-sm threed-effect transition-all duration-300 ease-in-out hover:bg-teal-600 active:scale-95 md:min-w-50 md:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
					<span
						aria-hidden='true'
						className={`h-2 w-2 rounded-full ${meta.dotClass}`}
					/>
					<span>{meta.label}</span>
					<span className='text-white/50'>·</span>
					<span className='flex items-center gap-1 text-white/80'>
						<IoPencil aria-hidden='true' size={12} />
						Edit
					</span>
				</button>

				{editorItem && (
					<WatchlistEditorSheet
						key={watchlistItemKey(editorItem.mediaType, editorItem.id)}
						item={editorItem}
						onClose={() => setEditorItem(null)}
					/>
				)}
			</>
		);
	}

	return (
		<button
			type='button'
			onClick={() => void handleAdd()}
			disabled={addMutation.isPending}
			className='relative z-20 flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-white/10 px-4 py-3 text-[10px] font-normal backdrop-blur-sm threed-effect transition-all duration-300 ease-in-out hover:bg-teal-700 active:scale-95 disabled:cursor-wait disabled:opacity-70 md:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
			{addMutation.isPending ? (
				<>
					<span className='h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white' />
					Adding…
				</>
			) : (
				<>
					<FaPlus aria-hidden='true' />
					<span>Add to Watchlist</span>
				</>
			)}
		</button>
	);
};

export default DetailWatchlistControl;

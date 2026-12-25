import { UserAuth } from "@/context/AuthContext";
import {
	useRemoveFromWatchlist,
	useUpdateWatchlistItem,
	watchlistKeys,
} from "@/hooks/useWatchlist";
import type {
	WatchlistItem,
	WatchlistStatus,
	WatchlistUpsertInput,
} from "@/types/watchlist";
import { watchlistService } from "@/utils/supabase/watchlistService";
import {
	WATCHLIST_STATUSES,
	WATCHLIST_STATUS_META,
} from "@/utils/watchlist";
import { useQueryClient } from "@tanstack/react-query";
import { useId, useState } from "react";
import { FaStar } from "react-icons/fa";
import { IoTrashOutline } from "react-icons/io5";
import { toast } from "sonner";

interface WatchlistEditorProps {
	item: WatchlistItem;
	onDone?: () => void;
}

const MAX_NOTE_LENGTH = 500;

const WatchlistEditor = ({ item, onDone }: WatchlistEditorProps) => {
	const { session } = UserAuth();
	const queryClient = useQueryClient();
	const updateMutation = useUpdateWatchlistItem();
	const removeMutation = useRemoveFromWatchlist();

	const [status, setStatus] = useState<WatchlistStatus>(item.status);
	const [userRating, setUserRating] = useState<number | null>(item.userRating);
	const [note, setNote] = useState(item.note ?? "");

	const noteId = useId();
	const ratingLabelId = useId();

	const normalizedNote = note.trim() ? note.trim() : null;
	const isDirty =
		status !== item.status ||
		userRating !== item.userRating ||
		normalizedNote !== item.note;
	const isSaving = updateMutation.isPending || removeMutation.isPending;

	const handleSave = async (event: React.FormEvent) => {
		event.preventDefault();
		if (!isDirty || isSaving) return;

		try {
			await updateMutation.mutateAsync({
				mediaType: item.mediaType,
				mediaId: item.id,
				updates: {
					status,
					userRating,
					note: normalizedNote,
				},
			});
			toast.success("Watchlist updated", {
				description: `${item.title} · ${WATCHLIST_STATUS_META[status].label}`,
			});
			onDone?.();
		} catch (error) {
			console.error("Failed to update watchlist item:", error);
			toast.error("Couldn't update watchlist", {
				description: "Your change was reverted. Please try again.",
			});
		}
	};

	const handleRemove = async () => {
		if (isSaving) return;

		try {
			await removeMutation.mutateAsync({
				mediaType: item.mediaType,
				mediaId: item.id,
			});

			const restore: WatchlistUpsertInput = {
				id: item.id,
				mediaType: item.mediaType,
				title: item.title,
				year: item.year,
				image: item.image,
				hoverImage: item.hoverImage,
				genre: item.genre,
				rating: item.rating,
				status: item.status,
				userRating: item.userRating,
				note: item.note,
			};

			toast.info(`Removed ${item.title}`, {
				description: "It's no longer in your watchlist.",
				action: {
					label: "Undo",
					onClick: async () => {
						const userId = session?.user.id;
						if (!userId) return;
						try {
							await watchlistService.addToWatchlist(userId, restore);
							await queryClient.invalidateQueries({
								queryKey: watchlistKeys.user(userId),
							});
							toast.success("Restored to Watchlist", {
								description: `${item.title} is back in your library.`,
							});
						} catch (error) {
							console.error("Failed to restore watchlist item:", error);
							toast.error("Couldn't restore title");
						}
					},
				},
			});
			onDone?.();
		} catch (error) {
			console.error("Failed to remove watchlist item:", error);
			toast.error("Couldn't remove from watchlist", {
				description: "Please try again.",
			});
		}
	};

	return (
		<form onSubmit={handleSave} className='space-y-5' noValidate>
			<div>
				<p className='mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/50'>
					Status
				</p>
				<div
					role='group'
					aria-label='Watchlist status'
					className='grid grid-cols-3 gap-2'>
					{WATCHLIST_STATUSES.map((value) => {
						const meta = WATCHLIST_STATUS_META[value];
						const isActive = status === value;
						return (
							<button
								key={value}
								type='button'
								aria-pressed={isActive}
								onClick={() => setStatus(value)}
								className={`min-h-11 cursor-pointer rounded-xl border px-2 py-2 text-[11px] font-semibold transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 sm:text-xs ${
									isActive
										? `${meta.activeClass} border-transparent`
										: "border-white/10 bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
								}`}>
								{meta.label}
							</button>
						);
					})}
				</div>
			</div>

			<div>
				<div className='mb-2 flex items-center justify-between gap-3'>
					<p
						id={ratingLabelId}
						className='text-[10px] font-bold uppercase tracking-[0.2em] text-white/50'>
						Your rating
					</p>
					<div className='flex items-center gap-2'>
						<span className='text-xs font-medium tabular-nums text-white/70'>
							{userRating ? `${userRating}/10` : "Not rated"}
						</span>
						{userRating !== null && (
							<button
								type='button'
								onClick={() => setUserRating(null)}
								className='cursor-pointer rounded-lg px-2 py-1 text-[10px] text-white/45 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-teal-400'>
								Clear
							</button>
						)}
					</div>
				</div>
				<div
					role='group'
					aria-labelledby={ratingLabelId}
					className='grid w-full grid-cols-10 gap-x-0.5 sm:gap-x-1'>
					{Array.from({ length: 10 }, (_, index) => index + 1).map((value) => {
						const isFilled = (userRating ?? 0) >= value;
						return (
							<button
								key={value}
								type='button'
								aria-label={`${value} out of 10`}
								aria-pressed={userRating === value}
								onClick={() =>
									setUserRating(userRating === value ? null : value)
								}
								className='flex h-10 w-full min-w-0 cursor-pointer items-center justify-center rounded-lg transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 active:scale-95'>
								<FaStar
									aria-hidden='true'
									className={`text-[20px] transition-colors duration-200 ${
										isFilled ? "text-amber-400" : "text-white/20"
									}`}
								/>
							</button>
						);
					})}
				</div>
			</div>

			<div>
				<div className='mb-2 flex items-center justify-between gap-3'>
					<label
						htmlFor={noteId}
						className='text-[10px] font-bold uppercase tracking-[0.2em] text-white/50'>
						Your note <span className='normal-case tracking-normal text-white/30'>(optional)</span>
					</label>
					<span className='text-[10px] tabular-nums text-white/35'>
						{note.length}/{MAX_NOTE_LENGTH}
					</span>
				</div>
				<textarea
					id={noteId}
					value={note}
					onChange={(event) => setNote(event.target.value)}
					maxLength={MAX_NOTE_LENGTH}
					rows={3}
					placeholder='What did you think? Add a quick reminder for future you.'
					className='w-full resize-none rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-sm leading-relaxed text-white outline-none transition-colors duration-300 placeholder:text-white/25 focus:border-teal-400/60 focus:bg-black/35'
				/>
			</div>

			<div className='flex flex-col gap-2 pt-1'>
				<button
					type='submit'
					disabled={!isDirty || isSaving}
					className='flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-900/30 transition-all duration-300 hover:bg-teal-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-teal-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
					{updateMutation.isPending ? (
						<>
							<span className='h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white' />
							Saving…
						</>
					) : isDirty ? (
						"Save changes"
					) : (
						"Saved"
					)}
				</button>

				<button
					type='button'
					onClick={handleRemove}
					disabled={isSaving}
					className='flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-red-400/30 bg-red-600 px-5 py-3 text-xs font-semibold text-white shadow-lg shadow-red-950/25 transition-all duration-300 hover:bg-red-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300'>
					{removeMutation.isPending ? (
						<>
							<span className='h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white' />
							Removing…
						</>
					) : (
						<>
							<IoTrashOutline aria-hidden='true' size={15} />
							Remove from Watchlist
						</>
					)}
				</button>
			</div>
		</form>
	);
};

export default WatchlistEditor;

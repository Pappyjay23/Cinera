import { UserAuth } from "@/context/AuthContext";
import { UseAppContext } from "@/context/AppCinemaContext";
import { useAddToWatchlist, useWatchlist } from "@/hooks/useWatchlist";
import type {
	MediaSnapshot,
	MediaType,
	WatchlistItem,
} from "@/types/watchlist";
import { watchlistItemKey } from "@/types/watchlist";
import { setReturnTo } from "@/utils/authRedirect";
import { WATCHLIST_STATUS_META } from "@/utils/watchlist";
import WatchlistEditorSheet from "@/components/watchlist/WatchlistEditorSheet";
import { useState } from "react";
import { FaPlay, FaPlus } from "react-icons/fa";
import {
	IoCheckmarkDoneSharp,
	IoFilmOutline,
	IoPencil,
	IoStar,
} from "react-icons/io5";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import MovieCardSkeleton from "./MovieCardSkeleton";

interface MovieCardProps {
	title: string;
	year: string;
	image: string;
	hoverImage: string;
	genre: string;
	size?: "sm" | "lg";
	mediaType?: MediaType;
	type?: string;
	id: number;
	rating: string;
}

const MovieCard = ({
	title,
	year,
	image,
	genre,
	hoverImage,
	type,
	size = "sm",
	id,
	mediaType = "movie",
	rating,
}: MovieCardProps) => {
	const { openTrailer } = UseAppContext();
	const { session } = UserAuth();
	const isLoggedIn = !!session;

	const { data: watchlist = [] } = useWatchlist();
	const addMutation = useAddToWatchlist();

	const [imgError, setImgError] = useState(false);
	const [isImageLoading, setIsImageLoading] = useState(true);
	const [shouldLoadHover, setShouldLoadHover] = useState(false);
	const [editorItem, setEditorItem] = useState<WatchlistItem | null>(null);
	const navigate = useNavigate();

	const watchlistItem = watchlist.find(
		(movie) => movie.mediaType === mediaType && movie.id === id,
	);
	const isBookmarked = Boolean(watchlistItem);

	const snapshot: MediaSnapshot = {
		id,
		mediaType,
		title,
		year,
		image,
		hoverImage,
		genre,
		rating,
	};

	const handlePlayTrailer = () => {
		openTrailer({
			title,
			mediaType,
			id,
		});
	};

	const handleAdd = async () => {
		if (!isLoggedIn) {
			setReturnTo(window.location.pathname);
			toast.info("Sign in or try the demo to save titles");
			navigate("/login");
			return;
		}

		if (isBookmarked || addMutation.isPending) return;

		try {
			await addMutation.mutateAsync({
				...snapshot,
				status: "want_to_watch",
			});
			toast.success("Added to Watchlist", {
				description: `${title} saved as Want to Watch.`,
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

	const handleManage = () => {
		if (watchlistItem) setEditorItem(watchlistItem);
	};

	const dimensions =
		size === "sm"
			? "w-[140px] md:w-[180px] h-[210px] md:h-[270px]"
			: "w-[140px] md:w-[220px] h-[210px] md:h-[330px]";

	const Placeholder = (
		<div className='absolute inset-0 flex flex-col items-center justify-center bg-slate-950'>
			<div className='absolute w-20 h-20 bg-teal-500/10 blur-2xl rounded-full' />

			<div className='relative z-10 flex flex-col items-center'>
				<IoFilmOutline
					className='text-teal-500/30 mb-2 transform group-hover:scale-110 transition-transform duration-700'
					size={size === "sm" ? 32 : 44}
				/>
				<span className='text-[8px] uppercase tracking-widest text-white/50 font-bold'>
					No Preview
				</span>
			</div>
		</div>
	);

	const isWatchlistCard = type === "watchlist";
	const statusMeta = watchlistItem
		? WATCHLIST_STATUS_META[watchlistItem.status]
		: null;

	return (
		<>
			<div
				onMouseEnter={() => setShouldLoadHover(true)}
				className={`relative ${dimensions} shrink-0 rounded-2xl overflow-hidden cursor-pointer bg-[#053330] shadow-xl group border ${
					imgError ? "border-white/10" : "border-white/30"
				} transition-all duration-700 ease-in-out transform-gpu active:[&:not(:has(button:hover))]:scale-95`}>
				{isImageLoading && !imgError && (
					<div className='pointer-events-none absolute inset-0 z-40 bg-slate-900 overflow-hidden'>
						<MovieCardSkeleton size={size} />
					</div>
				)}

				{!image || imgError ? (
					Placeholder
				) : (
					<>
						<img
							src={image}
							alt=''
							aria-hidden='true'
							loading='lazy'
							decoding='async'
							draggable={false}
							onLoad={() => setIsImageLoading(false)}
							onError={() => {
								setImgError(true);
								setIsImageLoading(false);
							}}
							className={`absolute inset-0 w-full h-full object-cover will-change-transform transition-all duration-700 ease-in-out group-hover:scale-110 ${
								isImageLoading
									? "opacity-0"
									: "opacity-100 group-hover:opacity-0"
							}`}
						/>
						{shouldLoadHover && (
							<img
								src={hoverImage || image}
								alt=''
								aria-hidden='true'
								loading='lazy'
								decoding='async'
								draggable={false}
								className='absolute inset-0 w-full h-full object-cover will-change-transform opacity-0 group-hover:opacity-100 transition-all duration-700 ease-in-out group-hover:scale-110'
							/>
						)}
					</>
				)}

				{/* Premium Scrim (Bottom Gradient) */}
				<div className='pointer-events-none absolute inset-0 bg-linear-to-b from-transparent via-black/60 to-black z-10' />

				{/* Stretched card link sits underneath the action buttons */}
				<Link
					to={`/${mediaType}/${id}`}
					aria-label={`View details for ${title}`}
					className='absolute inset-0 z-20 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'
				/>

				{/* Hover Overlay Content */}
				<div className='pointer-events-none absolute inset-0 z-30'>
					<div
						aria-hidden='true'
						className='pointer-events-none absolute inset-0 hidden bg-black/40 opacity-0 backdrop-blur-[1px] transition-all duration-700 ease-in-out group-hover:opacity-100 group-focus-within:opacity-100 can-hover:block'
					/>
					<div className='pointer-events-auto absolute top-4 right-4 flex gap-2 opacity-100 transition-opacity duration-300 can-hover:opacity-0 can-hover:group-hover:opacity-100 can-hover:group-focus-within:opacity-100'>
						{type === "watchlist" ? (
							<>
								<button
									type='button'
									onClick={(e) => {
										e.preventDefault();
										e.stopPropagation();
										handleManage();
									}}
									aria-label={`Edit ${title} in watchlist`}
									className='transform-gpu p-2 bg-teal-500/50 can-hover:bg-white/10 threed-effect hover:bg-teal-500 backdrop-blur-md border border-white/20 rounded-full text-white transition-all duration-700 ease-in-out cursor-pointer active:scale-90 h-7 w-7 flex justify-center items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
									<IoPencil aria-hidden='true' className='text-[10px] md:text-[11px]' />
								</button>
								<button
									type='button'
									onClick={(e) => {
										e.preventDefault();
										e.stopPropagation();
										handlePlayTrailer();
									}}
									aria-label={`Play trailer for ${title}`}
									className='transform-gpu p-2 bg-teal-500/50 can-hover:bg-white/10 threed-effect hover:bg-teal-500 backdrop-blur-md border border-white/20 rounded-full text-white transition-all duration-700 ease-in-out cursor-pointer active:scale-90 h-7 w-7 flex justify-center items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
									<FaPlay aria-hidden='true' className='text-[6px] md:text-[8px]' />
								</button>
							</>
						) : (
							<>
								{isBookmarked ? (
									<button
										type='button'
										onClick={(e) => {
											e.preventDefault();
											e.stopPropagation();
											handleManage();
										}}
										aria-label={`Manage ${title} in watchlist${
											statusMeta ? ` (${statusMeta.label})` : ""
										}`}
										className='transform-gpu p-2 bg-teal-500 hover:bg-teal-400 threed-effect backdrop-blur-md border border-white/20 rounded-full text-white transition-all duration-700 ease-in-out cursor-pointer active:scale-90 h-7 w-7 flex justify-center items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
										<IoCheckmarkDoneSharp
											aria-hidden='true'
											className='text-[10px] md:text-[12px]'
										/>
									</button>
								) : (
									<button
										type='button'
										onClick={(e) => {
											e.preventDefault();
											e.stopPropagation();
											void handleAdd();
										}}
										disabled={addMutation.isPending}
										aria-label={`Add ${title} to watchlist`}
										className='transform-gpu p-2 bg-teal-500/50 can-hover:bg-white/10 threed-effect hover:bg-teal-500 backdrop-blur-md border border-white/20 rounded-full text-white transition-all duration-700 ease-in-out cursor-pointer active:scale-90 h-7 w-7 flex justify-center items-center disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
										{addMutation.isPending ? (
											<span className='h-3 w-3 animate-spin rounded-full border-2 border-white/30 border-t-white' />
										) : (
											<FaPlus aria-hidden='true' className='text-[6px] md:text-[8px]' />
										)}
									</button>
								)}
								<button
									type='button'
									onClick={(e) => {
										e.preventDefault();
										e.stopPropagation();
										handlePlayTrailer();
									}}
									aria-label={`Play trailer for ${title}`}
									className='transform-gpu p-1 bg-teal-500/50 can-hover:bg-white/10 threed-effect hover:bg-teal-500 backdrop-blur-md border border-white/20 rounded-full text-white transition-all duration-700 ease-in-out cursor-pointer active:scale-90 h-7 w-7 flex justify-center items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
									<FaPlay aria-hidden='true' className='text-[6px] md:text-[8px]' />
								</button>
							</>
						)}
					</div>
				</div>

				{isWatchlistCard ? (
					<div className='pointer-events-none absolute bottom-0 left-0 w-full px-2 py-3 z-30 md:p-5'>
						<div className='flex items-center gap-1 md:gap-1.5'>
							{watchlistItem && statusMeta && (
								<span
									className={`inline-flex items-center rounded-full border px-1.5 py-0.5 text-[9px] font-normal tracking-wide backdrop-blur-md select-none md:px-2 md:text-[10px] ${statusMeta.badgeClass}`}>
									{statusMeta.label}
								</span>
							)}
							{watchlistItem?.userRating ? (
								<span
									title='Your rating out of 10'
									className='inline-flex items-center gap-0.5 whitespace-nowrap text-[9px] leading-none text-white md:gap-1 md:text-[10px]'>
									<span className='sr-only'>Your rating: </span>
									<IoStar
										aria-hidden='true'
										className='text-[9px] text-amber-400 md:text-[10px]'
									/>
									<span className='font-medium'>
										{watchlistItem.userRating.toFixed(1)}
									</span>
									<span className='sr-only'> out of 10</span>
								</span>
							) : null}
						</div>
						<h3
							className={`my-2 ${
								size === "sm"
									? "text-[11px] md:text-xs"
									: "text-xs md:text-sm"
							} font-light leading-tight text-white`}>
							{title}
						</h3>
						<div
							className={`mt-1 flex flex-wrap items-center gap-x-1 gap-y-1 md:gap-x-2 ${
								size === "sm"
									? "text-[9px] md:text-[10px]"
									: "text-[10px] md:text-xs"
							}`}>
							<span className='text-white'>{year}</span>
							<span
								aria-hidden='true'
								className='h-1 w-1 rounded-full bg-white/30'
							/>
							{mediaType && (
								<>
									<span className='font-medium text-teal-400'>
										{mediaType === "tv" ? "Tv Series" : "Movie"}
									</span>
									<span
										aria-hidden='true'
										className='h-1 w-1 rounded-full bg-white/30'
									/>
								</>
							)}
							<span className='flex items-center gap-1 font-medium text-white'>
								<IoStar
									aria-hidden='true'
									className='text-[10px] text-teal-400'
								/>{" "}
								<span className='flex items-center'>{rating}</span>
							</span>
						</div>
					</div>
				) : (
					<div className='pointer-events-none absolute bottom-0 left-0 w-full p-4 md:p-5 z-30'>
						<div className='flex flex-wrap items-center gap-1.5'>
							{watchlistItem && statusMeta && (
								<span
									className={`px-2 py-0.5 backdrop-blur-md border rounded-full text-[9px] font-semibold tracking-wide flex items-center gap-1 select-none ${statusMeta.badgeClass}`}>
									<span
										aria-hidden='true'
										className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`}
									/>
									{statusMeta.label}
								</span>
							)}
							<span
								className={`px-2 py-0.5 bg-white/10 backdrop-blur-md border border-white/10 rounded-full text-[9px] capitalize tracking-wide font-normal text-teal-300 select-none`}>
								{genre}
							</span>
						</div>
						<h3
							className={`my-2 ${
								size === "sm"
									? "text-[11px] md:text-xs"
									: "text-xs md:text-sm"
							} font-light text-white leading-tight`}>
							{title}
						</h3>
						<div
							className={`flex items-center gap-2 flex-wrap mt-1 ${
								size === "sm"
									? "text-[9px] md:text-[10px]"
									: "text-[10px] md:text-xs"
							}`}>
							<span className='text-white'>{year}</span>
							<span className='w-1 h-1 bg-white/30 rounded-full' />
							{mediaType && (
								<>
									<span className='text-teal-400 font-medium flex items-center gap-1'>
										{mediaType === "tv" ? "Tv Series" : "Movie"}
									</span>
									<span className='w-1 h-1 bg-white/30 rounded-full' />
								</>
							)}
							<span className='text-white font-medium flex items-center gap-1'>
								<IoStar
									aria-hidden='true'
									className='text-[10px] text-orange-500'
								/>{" "}
								<span className='flex items-center'>{rating}</span>
							</span>
						</div>
					</div>
				)}
			</div>

			{editorItem && (
				<WatchlistEditorSheet
					key={watchlistItemKey(editorItem.mediaType, editorItem.id)}
					item={editorItem}
					onClose={() => setEditorItem(null)}
				/>
			)}
		</>
	);
};

export default MovieCard;

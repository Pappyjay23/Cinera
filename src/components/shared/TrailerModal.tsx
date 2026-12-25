import { useTrailerVideo } from "@/hooks/useTrailer";
import type { TrailerTarget } from "@/types/trailer";
import {
	getYouTubeEmbedUrl,
	getYouTubeWatchUrl,
	isValidYouTubeKey,
} from "@/utils/youtube";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
	IoClose,
	IoFilmOutline,
	IoOpenOutline,
	IoRefreshOutline,
} from "react-icons/io5";

interface TrailerModalProps {
	target: TrailerTarget;
	onClose: () => void;
}

const FOCUSABLE_SELECTOR = [
	"a[href]",
	"button:not([disabled])",
	"input:not([disabled])",
	"[tabindex]:not([tabindex='-1'])",
].join(",");

const TrailerModal = ({ target, onClose }: TrailerModalProps) => {
	const panelRef = useRef<HTMLDivElement>(null);
	const closeButtonRef = useRef<HTMLButtonElement>(null);
	const onCloseRef = useRef(onClose);
	const titleId = useId();

	const [isFrameLoaded, setIsFrameLoaded] = useState(false);

	const {
		data: fetchedVideo,
		isLoading,
		isFetching,
		refetch,
	} = useTrailerVideo(target);

	const rawKey = target.key ?? fetchedVideo?.key;
	const videoKey = isValidYouTubeKey(rawKey) ? rawKey : undefined;
	const isResolving = !target.key && isLoading;
	const isUnavailable = !isResolving && !videoKey;

	const embedUrl = videoKey ? getYouTubeEmbedUrl(videoKey) : null;
	const watchUrl = videoKey ? getYouTubeWatchUrl(videoKey) : null;

	useEffect(() => {
		onCloseRef.current = onClose;
	}, [onClose]);

	useEffect(() => {
		const previouslyFocused = document.activeElement as HTMLElement | null;
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";

		const focusTimer = window.setTimeout(() => {
			closeButtonRef.current?.focus();
		}, 0);

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				event.preventDefault();
				onCloseRef.current();
				return;
			}

			if (event.key !== "Tab" || !panelRef.current) return;

			const focusable = Array.from(
				panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
			).filter((element) => element.offsetParent !== null);

			if (focusable.length === 0) {
				event.preventDefault();
				return;
			}

			const first = focusable[0];
			const last = focusable[focusable.length - 1];
			const active = document.activeElement;
			const panel = panelRef.current;

			if (event.shiftKey && (active === first || !panel.contains(active))) {
				event.preventDefault();
				last.focus();
			} else if (
				!event.shiftKey &&
				(active === last || !panel.contains(active))
			) {
				event.preventDefault();
				first.focus();
			}
		};

		document.addEventListener("keydown", handleKeyDown);

		return () => {
			window.clearTimeout(focusTimer);
			document.removeEventListener("keydown", handleKeyDown);
			document.body.style.overflow = previousOverflow;
			previouslyFocused?.focus?.();
		};
	}, []);

	if (typeof document === "undefined") return null;

	return createPortal(
		<div
			className='fixed inset-0 z-[10000] flex flex-col bg-black md:items-center md:justify-center md:bg-black/90 md:p-6'
			onMouseDown={(event) => {
				if (event.target === event.currentTarget) onCloseRef.current();
			}}>
			<div
				ref={panelRef}
				role='dialog'
				aria-modal='true'
				aria-labelledby={titleId}
				className='relative flex h-full w-full flex-col md:h-auto md:max-h-[92dvh] md:max-w-[min(72rem,calc((100dvh-10rem)*16/9))]'>
				<header className='flex shrink-0 items-center justify-between gap-3 px-4 pb-2.5 pt-[max(1rem,env(safe-area-inset-top))] md:px-0 md:pb-3 md:pt-0'>
					<div className='min-w-0'>
						<p className='text-[9px] font-bold uppercase tracking-[0.3em] text-teal-400 md:text-[10px]'>
							Now Playing
						</p>
						<h2
							id={titleId}
							className='truncate text-base font-semibold text-white md:text-2xl'>
							{target.title}
						</h2>
					</div>

					<div className='flex shrink-0 items-center gap-2'>
						{watchUrl && (
							<a
								href={watchUrl}
								target='_blank'
								rel='noopener noreferrer'
								aria-label='Open trailer on YouTube (opens in a new tab)'
								className='flex min-h-11 items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 text-[10px] font-semibold uppercase tracking-wider text-white/65 transition-colors duration-300 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
								<IoOpenOutline aria-hidden='true' size={14} />
								<span className='hidden sm:inline'>YouTube</span>
							</a>
						)}
						<button
							ref={closeButtonRef}
							type='button'
							onClick={() => onCloseRef.current()}
							aria-label='Close trailer'
							className='flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors duration-300 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
							<IoClose aria-hidden='true' size={22} />
						</button>
					</div>
				</header>

				<div className='flex min-h-0 flex-1 items-center justify-center md:block md:flex-none'>
					<div className='relative aspect-video w-full max-w-[min(100%,calc((100dvh-7rem)*16/9))] overflow-hidden bg-black md:max-w-none md:rounded-3xl md:border md:border-white/15'>
						{isResolving ? (
							<div className='flex h-full w-full flex-col items-center justify-center gap-2.5 bg-black px-6 text-center'>
								<span className='h-6 w-6 animate-spin rounded-full border-2 border-teal-400/25 border-t-teal-400' />
								<p className='text-xs text-white/55'>Loading trailer…</p>
							</div>
						) : isUnavailable ? (
							<div className='flex h-full w-full flex-col items-center justify-center gap-2.5 overflow-y-auto bg-black px-5 py-4 text-center sm:gap-4 sm:px-6'>
								<div className='hidden h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white/40 sm:flex'>
									<IoFilmOutline aria-hidden='true' size={24} />
								</div>
								<div>
									<h3 className='text-base font-semibold text-white sm:text-lg'>
										Trailer unavailable
									</h3>
									<p className='mx-auto mt-1 max-w-sm text-[11px] leading-relaxed text-white/45 sm:mt-1.5 sm:text-xs'>
										We couldn&apos;t find a playable trailer for{" "}
										<span className='text-white/70'>{target.title}</span> right
										now.
									</p>
								</div>
								<div className='flex flex-wrap items-center justify-center gap-2'>
									{!target.key && (
										<button
											type='button'
											onClick={() => void refetch()}
											disabled={isFetching}
											className='flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-teal-600 px-4 py-2.5 text-[11px] font-semibold text-white transition-all duration-300 hover:bg-teal-500 active:scale-95 disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 sm:min-h-11 sm:px-5 sm:py-3 sm:text-xs'>
											<IoRefreshOutline
												aria-hidden='true'
												size={15}
												className={isFetching ? "animate-spin" : ""}
											/>
											{isFetching ? "Trying again…" : "Try again"}
										</button>
									)}
									<button
										type='button'
										onClick={() => onCloseRef.current()}
										className='min-h-10 cursor-pointer rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-[11px] font-semibold text-white transition-all duration-300 hover:bg-white/10 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 sm:min-h-11 sm:px-5 sm:py-3 sm:text-xs'>
										Back to Cinera
									</button>
								</div>
							</div>
						) : (
							<>
								<iframe
									key={videoKey}
									src={embedUrl ?? undefined}
									width='100%'
									height='100%'
									title={`${target.title} trailer`}
									allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
									allowFullScreen
									referrerPolicy='strict-origin-when-cross-origin'
									onLoad={() => setIsFrameLoaded(true)}
									className='absolute inset-0 block h-full w-full border-0'
								/>

								{!isFrameLoaded && (
									<div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-black px-6 text-center'>
										<span className='h-6 w-6 animate-spin rounded-full border-2 border-teal-400/25 border-t-teal-400' />
										<p className='text-xs text-white/55'>Loading player…</p>
									</div>
								)}
							</>
						)}
					</div>
				</div>

				<footer className='hidden shrink-0 items-center justify-between gap-3 px-1 pt-3 text-[10px] text-white/35 md:flex'>
					<span>Press ESC or click outside to exit the theater.</span>
					<span className='uppercase tracking-[0.2em]'>Cinera Theater</span>
				</footer>
			</div>
		</div>,
		document.body,
	);
};

export default TrailerModal;

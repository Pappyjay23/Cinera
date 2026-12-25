import WatchlistEditor from "@/components/watchlist/WatchlistEditor";
import type { WatchlistItem } from "@/types/watchlist";
import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { IoClose } from "react-icons/io5";

interface WatchlistEditorSheetProps {
	item: WatchlistItem;
	onClose: () => void;
}

const FOCUSABLE_SELECTOR = [
	"a[href]",
	"button:not([disabled])",
	"textarea:not([disabled])",
	"input:not([disabled])",
	"select:not([disabled])",
	"[tabindex]:not([tabindex='-1'])",
].join(",");

const WatchlistEditorSheet = ({ item, onClose }: WatchlistEditorSheetProps) => {
	const panelRef = useRef<HTMLDivElement>(null);
	const closeButtonRef = useRef<HTMLButtonElement>(null);
	const onCloseRef = useRef(onClose);
	const titleId = useId();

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

			if (event.shiftKey && (active === first || !panelRef.current.contains(active))) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && (active === last || !panelRef.current.contains(active))) {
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
			className='fixed inset-0 z-[10000] flex items-end justify-center sm:items-center sm:p-6'
			onClick={(event) => event.stopPropagation()}
			onMouseDown={(event) => event.stopPropagation()}>
			<div
				className='absolute inset-0 bg-black/80 sm:backdrop-blur-sm'
				aria-hidden='true'
				onMouseDown={onClose}
			/>

			<div
				ref={panelRef}
				role='dialog'
				aria-modal='true'
				aria-labelledby={titleId}
				className='relative z-10 flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#04211f] shadow-[0_-10px_50px_rgba(0,0,0,0.6)] sm:max-w-lg sm:rounded-3xl sm:shadow-2xl'>
				<div className='mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-white/15 sm:hidden' />

				<div className='flex shrink-0 items-start justify-between gap-4 border-b border-white/10 px-5 pb-4 pt-3 sm:px-6 sm:pt-5'>
					<div className='min-w-0'>
						<p className='text-[10px] font-bold uppercase tracking-[0.25em] text-teal-400'>
							Watchlist
						</p>
						<h2
							id={titleId}
							className='mt-1 truncate text-lg font-semibold text-white'>
							{item.title}
						</h2>
						<p className='mt-0.5 text-xs text-white/45'>
							{item.year} · {item.mediaType === "tv" ? "TV Series" : "Movie"}
						</p>
					</div>

					<button
						ref={closeButtonRef}
						type='button'
						onClick={onClose}
						aria-label='Close watchlist editor'
						className='flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 transition-colors duration-300 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400'>
						<IoClose aria-hidden='true' size={20} />
					</button>
				</div>

				<div className='overflow-y-auto px-5 py-5 sm:px-6'>
					<WatchlistEditor item={item} onDone={onClose} />
				</div>
			</div>
		</div>,
		document.body,
	);
};

export default WatchlistEditorSheet;

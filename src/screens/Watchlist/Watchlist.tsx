import MovieCard from "@/components/shared/MovieCard";
import MovieCardSkeleton from "@/components/shared/MovieCardSkeleton";
import DemoBanner from "@/components/watchlist/DemoBanner";
import { useWatchlist } from "@/hooks/useWatchlist";
import type {
	WatchlistFilters,
	WatchlistFilterStatus,
	WatchlistFilterType,
	WatchlistSort,
} from "@/types/watchlist";
import { watchlistItemKey } from "@/types/watchlist";
import {
	DEFAULT_WATCHLIST_FILTERS,
	WATCHLIST_STATUSES,
	WATCHLIST_STATUS_META,
	filterAndSortWatchlist,
	getWatchlistStatusCounts,
	parseWatchlistFilters,
} from "@/utils/watchlist";
import { useMemo, useRef, useState } from "react";
import {
	IoArrowUp,
	IoBookmark,
	IoRefreshOutline,
} from "react-icons/io5";
import { Link, useSearchParams } from "react-router-dom";

const statusTabs: { value: WatchlistFilterStatus; label: string }[] = [
	{ value: "all", label: "All" },
	...WATCHLIST_STATUSES.map((status) => ({
		value: status,
		label: WATCHLIST_STATUS_META[status].label,
	})),
];

const typeTabs: { value: WatchlistFilterType; label: string }[] = [
	{ value: "all", label: "All" },
	{ value: "movie", label: "Movies" },
	{ value: "tv", label: "TV Series" },
];

const sortOptions: { value: WatchlistSort; label: string }[] = [
	{ value: "recent", label: "Recently added" },
	{ value: "title", label: "Title A–Z" },
	{ value: "rating", label: "My rating" },
];

const WatchlistScreen = () => {
	const [searchParams, setSearchParams] = useSearchParams();
	const filters = useMemo(
		() => parseWatchlistFilters(searchParams),
		[searchParams],
	);

	const { data: items = [], isLoading, isError, isFetching, refetch } =
		useWatchlist();

	const filteredItems = useMemo(
		() => filterAndSortWatchlist(items, filters),
		[items, filters],
	);
	const counts = useMemo(() => getWatchlistStatusCounts(items), [items]);

	const containerRef = useRef<HTMLDivElement | null>(null);
	const [showScrollTop, setShowScrollTop] = useState(false);

	const handleScroll = () => {
		const el = containerRef.current;
		if (!el) return;

		window.requestAnimationFrame(() => {
			setShowScrollTop(el.scrollTop > 500);
		});
	};

	const scrollToTop = () => {
		containerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
	};

	const updateFilter = <K extends keyof WatchlistFilters>(
		key: K,
		value: WatchlistFilters[K],
	) => {
		setSearchParams(
			(previous) => {
				const next = new URLSearchParams(previous);
				const paramName = key === "mediaType" ? "type" : key;

				if (value === DEFAULT_WATCHLIST_FILTERS[key]) {
					next.delete(paramName);
				} else {
					next.set(paramName, value);
				}

				return next;
			},
			{ replace: true },
		);
	};

	const clearFilters = () => {
		setSearchParams({}, { replace: true });
	};

	const hasActiveFilters =
		filters.status !== DEFAULT_WATCHLIST_FILTERS.status ||
		filters.mediaType !== DEFAULT_WATCHLIST_FILTERS.mediaType ||
		filters.sort !== DEFAULT_WATCHLIST_FILTERS.sort;

	const showEmptyState = !isLoading && !isError && items.length === 0;
	const showFilteredEmpty =
		!isLoading && !isError && items.length > 0 && filteredItems.length === 0;
	const showItems = !isLoading && !isError && filteredItems.length > 0;

	return (
		<div className='relative flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden bg-black/40 backdrop-blur-xs'>
			<div
				ref={containerRef}
				onScroll={handleScroll}
				className='no-scrollbar flex-1 overflow-y-auto px-4 pb-28 pt-20 md:px-6'>
				<DemoBanner />

				{/* Header */}
				<div className='mb-4 border-b border-white/5 pb-4'>
				<div className='flex flex-col justify-between gap-3 md:flex-row md:items-end'>
					<div>
						<div className='mb-2 flex items-center gap-2 text-[10px] text-teal-500'>
							<IoBookmark aria-hidden='true' />
							<span className='font-bold uppercase tracking-[0.3em]'>
								Personal Collection
							</span>
						</div>
						<h1 className='flex items-baseline gap-2 text-2xl font-bold tracking-tight text-white md:text-4xl'>
							My Watchlist
							<span className='text-lg font-medium text-white/35 md:text-2xl'>
								({items.length})
							</span>
							{isFetching && !isLoading && (
								<span
									aria-label='Refreshing watchlist'
									className='ml-1 inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-teal-400/25 border-t-teal-400'
								/>
							)}
						</h1>
						<p className='mt-1 text-xs text-white/40 md:text-sm'>
							Track what you want to watch, what you&apos;re watching, and what
							you loved.
						</p>
					</div>

					<label className='flex items-center gap-2 self-start text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 md:self-auto'>
						Sort
						<select
							value={filters.sort}
							onChange={(event) =>
								updateFilter("sort", event.target.value as WatchlistSort)
							}
							className='min-h-10 cursor-pointer rounded-full border border-white/10 bg-[#062b28] px-3 py-2 text-[11px] font-medium normal-case tracking-normal text-white outline-none transition-colors hover:border-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400'>
							{sortOptions.map((option) => (
								<option key={option.value} value={option.value}>
									{option.label}
								</option>
							))}
						</select>
					</label>
				</div>

				<div className='mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center'>
					{/* Status tabs */}
					<div
						role='group'
						aria-label='Filter watchlist by status'
						className='no-scrollbar flex w-full items-center gap-1 overflow-x-auto rounded-full border border-white/10 bg-white/5 p-1 sm:w-fit'>
						{statusTabs.map((tab) => {
							const isActive = filters.status === tab.value;
							const activeClass =
								tab.value === "all"
									? "bg-teal-600 text-white shadow-lg shadow-teal-900/30"
									: WATCHLIST_STATUS_META[tab.value].activeClass;

							return (
								<button
									key={tab.value}
									type='button'
									aria-pressed={isActive}
									onClick={() => updateFilter("status", tab.value)}
									className={`flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-[11px] font-medium transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 sm:text-xs ${
										isActive
											? activeClass
											: "border border-transparent text-white/50 hover:bg-white/5 hover:text-white"
									}`}>
									{tab.label}
									<span
										className={`rounded-full px-1.5 py-0.5 text-[9px] tabular-nums ${
											isActive ? "bg-black/20 text-white" : "bg-white/5 text-white/40"
										}`}>
										{counts[tab.value]}
									</span>
								</button>
							);
						})}
					</div>

					{/* Media type filter */}
					<div
						role='group'
						aria-label='Filter watchlist by media type'
						className='flex w-fit shrink-0 items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1'>
						{typeTabs.map((tab) => {
							const isActive = filters.mediaType === tab.value;
							return (
								<button
									key={tab.value}
									type='button'
									aria-pressed={isActive}
									onClick={() => updateFilter("mediaType", tab.value)}
									className={`min-h-10 cursor-pointer whitespace-nowrap rounded-full px-3.5 py-2 text-[11px] font-medium transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 sm:text-xs ${
										isActive
											? "bg-teal-700 text-white shadow-lg shadow-teal-900/30"
											: "text-white/50 hover:bg-white/5 hover:text-white"
									}`}>
									{tab.label}
								</button>
							);
						})}
					</div>
				</div>
			</div>

			<div className='relative pb-4'>
				{isLoading && (
					<div className='flex flex-wrap content-start justify-center gap-6 pb-4 pt-2'>
						{Array(6)
							.fill(0)
							.map((_, index) => (
								<MovieCardSkeleton size='lg' key={index} />
							))}
					</div>
				)}

				{isError && !isLoading && (
					<div className='flex min-h-[40svh] flex-col items-center justify-center px-4 py-12 text-center'>
						<div className='mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-red-400/20 bg-red-500/10 text-red-300'>
							<IoRefreshOutline aria-hidden='true' size={26} />
						</div>
						<h2 className='text-lg font-semibold text-white md:text-xl'>
							Couldn&apos;t load your watchlist
						</h2>
						<p className='mb-6 mt-2 max-w-sm text-xs leading-relaxed text-white/45 md:text-sm'>
							Something went wrong while fetching your saved titles. Check your
							connection and try again.
						</p>
						<button
							type='button'
							onClick={() => void refetch()}
							className='min-h-11 cursor-pointer rounded-full bg-teal-600 px-6 py-3 text-sm font-medium text-white transition-all duration-300 hover:bg-teal-500 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
							Try again
						</button>
					</div>
				)}

				{showEmptyState && (
					<div className='flex min-h-[40svh] flex-col items-center justify-center px-4 py-12 text-center'>
						<div className='mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-white/10 bg-white/5'>
							<IoBookmark aria-hidden='true' className='text-4xl text-white' />
						</div>
						<h2 className='mb-2 text-lg font-semibold text-white md:text-xl'>
							Your list is empty
						</h2>
						<p className='mb-8 max-w-xs text-xs text-white/40 md:text-sm'>
							Add a movie or TV series and choose whether you want to watch it,
							are watching it, or have finished it.
						</p>
						<Link
							to='/movies'
							className='rounded-full bg-white px-8 py-3 text-sm font-medium text-black transition-all duration-300 hover:bg-teal-500 hover:text-white active:scale-95'>
							Explore Content
						</Link>
					</div>
				)}

				{showFilteredEmpty && (
					<div className='flex min-h-[40svh] flex-col items-center justify-center px-4 py-12 text-center'>
						<div className='mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/5 text-2xl text-white/70'>
							<IoBookmark aria-hidden='true' />
						</div>
						<h2 className='text-lg font-semibold text-white md:text-xl'>
							No titles match these filters
						</h2>
						<p className='mb-6 mt-2 max-w-sm text-xs leading-relaxed text-white/45 md:text-sm'>
							Try another status or media type to see more of your collection.
						</p>
						<button
							type='button'
							onClick={clearFilters}
							className='min-h-11 cursor-pointer rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-medium text-white transition-all duration-300 hover:bg-white/10 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400'>
							Clear filters
						</button>
					</div>
				)}

				{showItems && (
					<div className='flex flex-wrap content-start justify-center gap-6 pb-4 pt-2'>
						{filteredItems.map((item) => (
							<Link
								key={watchlistItemKey(item.mediaType, item.id)}
								to={`/${item.mediaType}/${item.id}`}
								className='h-fit'>
								<MovieCard
									id={item.id}
									size='lg'
									type='watchlist'
									mediaType={item.mediaType}
									title={item.title}
									year={item.year}
									image={item.image}
									hoverImage={item.hoverImage}
									genre={item.genre}
									rating={item.rating}
								/>
							</Link>
						))}
					</div>
				)}
			</div>
			</div>

			{hasActiveFilters && showItems && (
				<button
					type='button'
					onClick={clearFilters}
					className='absolute bottom-4 left-4 z-40 hidden min-h-10 cursor-pointer rounded-full border border-white/10 bg-black/60 px-4 py-2 text-[11px] font-medium text-white/70 backdrop-blur-md transition-colors hover:bg-white/10 hover:text-white sm:block'>
					Clear filters
				</button>
			)}

			{showScrollTop && (
				<button
					type='button'
					onClick={scrollToTop}
					aria-label='Scroll to top'
					className='absolute bottom-4 right-4 z-80 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-teal-600 text-white shadow-2xl transition-all duration-300 hover:bg-teal-500 active:scale-95 md:bottom-8 md:right-8'>
					<IoArrowUp aria-hidden='true' />
				</button>
			)}
		</div>
	);
};

export default WatchlistScreen;

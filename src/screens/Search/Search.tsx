import EmptyResult from "@/components/Search/EmptyResult";
import MovieCard from "@/components/shared/MovieCard";
import MovieCardSkeleton from "@/components/shared/MovieCardSkeleton";
import { UseAppContext } from "@/context/AppCinemaContext";
import { useSearch } from "@/hooks/useSearch";
import { useEffect, useRef, useState } from "react";
import {
	IoArrowUp,
	IoRefreshOutline,
	IoSearch,
} from "react-icons/io5";
import { useInView } from "react-intersection-observer";
import { Link } from "react-router-dom";

const SearchScreen = () => {
	const { searchQuery, setSearchQuery } = UseAppContext();
	const { ref, inView } = useInView();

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

	const {
		data,
		isLoading,
		isError,
		isFetching,
		isDebouncing,
		debouncedQuery,
		refetchSearch,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
	} = useSearch(searchQuery);

	const movies = data?.pages.flatMap((page) => page.results) || [];
	const trimmedQuery = searchQuery.trim();
	const hasSearchableQuery = trimmedQuery.length > 1;

	const lastPage = data?.pages[data.pages.length - 1];
	const hasMoviesOnLastPage = lastPage ? lastPage.pageItemsCount > 0 : false;

	const showPrompt = !hasSearchableQuery;
	const showInitialLoading =
		hasSearchableQuery &&
		!isError &&
		movies.length === 0 &&
		(isLoading || isDebouncing || isFetching);
	const showError = hasSearchableQuery && isError && movies.length === 0;
	const showEmpty =
		hasSearchableQuery &&
		!isError &&
		!isLoading &&
		!isDebouncing &&
		movies.length === 0;
	const showResults = hasSearchableQuery && movies.length > 0;

	useEffect(() => {
		if (
			inView &&
			hasNextPage &&
			!isFetchingNextPage &&
			!isError &&
			hasMoviesOnLastPage
		) {
			fetchNextPage();
		}
	}, [
		inView,
		hasNextPage,
		isFetchingNextPage,
		isError,
		hasMoviesOnLastPage,
		fetchNextPage,
	]);

	return (
		<div className='overflow-hidden w-full pt-15 md:pt-20 pb-8 bg-black/40 backdrop-blur-xs px-4 md:px-6 relative'>
			<div role='search' className='flex justify-center mt-5'>
				<div className='threed-effect text-xs flex items-center gap-2 px-4 py-3 rounded-full bg-white/10 backdrop-blur-md font-extralight w-[90%] md:w-[40%] lg:w-[30%]'>
					<IoSearch aria-hidden='true' className='shrink-0 text-xl' />
					<div className='h-5 w-px bg-white/20 rounded-full' />
					<input
						type='text'
						aria-label='Search movies and TV series'
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						className='outline-none border-0 w-full bg-transparent text-white placeholder:text-white/70'
						placeholder='Search for a Movie or TV Series'
						autoComplete='off'
						spellCheck={false}
						enterKeyHint='search'
						autoFocus
					/>
				</div>
			</div>

			{showPrompt && (
				<div className='flex flex-col items-center justify-center py-20 text-center'>
					<div className='mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-white/10 bg-white/5'>
						<IoSearch aria-hidden='true' className='text-4xl text-white/20' />
					</div>
					<h3 className='text-lg font-medium text-white'>
						Find your next watch
					</h3>
					<p className='mt-2 max-w-xs text-xs leading-relaxed text-white/45'>
						Search across movies and TV series by title. Try “Dune”,
						“Severance”, or “Arrival”.
					</p>
				</div>
			)}

			{showInitialLoading && (
				<div className='relative mt-4 flex h-[70svh] flex-wrap content-start justify-center gap-3 overflow-hidden px-2 py-4 md:h-[60svh]'>
					{Array(8)
						.fill(null)
						.map((_, index) => (
							<MovieCardSkeleton key={index} size='lg' />
						))}
				</div>
			)}

			{showError && (
				<div className='flex flex-col items-center justify-center py-20 text-center'>
					<div className='mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-red-400/20 bg-red-500/10 text-red-300'>
						<IoRefreshOutline aria-hidden='true' size={26} />
					</div>
					<h3 className='text-lg font-semibold text-white md:text-xl'>
						Search is temporarily unavailable
					</h3>
					<p className='mb-6 mt-2 max-w-sm text-xs leading-relaxed text-white/45 md:text-sm'>
						We couldn&apos;t reach TMDB. Check your connection and try again.
					</p>
					<button
						type='button'
						onClick={() => void refetchSearch()}
						className='min-h-11 cursor-pointer rounded-full bg-teal-600 px-6 py-3 text-sm font-medium text-white transition-all duration-300 hover:bg-teal-500 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
						Try again
					</button>
				</div>
			)}

			{showResults && (
				<div className='relative flex mt-4'>
					<div
						ref={containerRef}
						onScroll={handleScroll}
						className={`relative flex justify-center gap-3 items-center pt-4 w-full h-[70svh] md:h-[60svh] [@media(min-width:2000px)]:h-[35svh] pb-10 lg:pb-20 overflow-y-auto flex-wrap ${
							isLoading ? "opacity-0 z-1" : "opacity-100 z-2"
						} transition-all duration-700 ease-in-out`}>
						{movies.map((movie) => (
							<Link
								to={`/${movie.mediaType}/${movie.id}`}
								key={`${movie.mediaType}-${movie.id}`}>
								<MovieCard
									id={movie.id}
									size='lg'
									genre={movie.genre}
									image={movie.image}
									hoverImage={movie.hoverImage}
									title={movie.title}
									year={movie.year}
									mediaType={movie.mediaType}
									rating={movie.rating}
								/>
							</Link>
						))}
						{/* Infinite scroll with subtle loader */}
						{hasNextPage && hasMoviesOnLastPage && (
							<div
								ref={ref}
								className='w-full h-5 flex justify-center items-center'>
								{isFetchingNextPage && (
									<div className='flex flex-col items-center gap-3'>
										<div className='w-4 h-4 border-2 border-teal-600/30 border-t-teal-500 rounded-full animate-spin' />
									</div>
								)}
							</div>
						)}
						{isError && (
							<div className='flex w-full items-center justify-center gap-3 pb-4 text-xs text-white/50'>
								<span>Couldn&apos;t load more results.</span>
								<button
									type='button'
									onClick={() => void refetchSearch()}
									className='min-h-9 cursor-pointer rounded-full bg-teal-600 px-4 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-teal-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
									Try again
								</button>
							</div>
						)}
					</div>
				</div>
			)}

			{showEmpty && (
				<EmptyResult
					title={`No results for “${debouncedQuery}”`}
					description='Try a different title, check the spelling, or explore one of these genres.'
				/>
			)}

			{showScrollTop && (
				<button
					type='button'
					onClick={scrollToTop}
					aria-label='Scroll to top'
					className='absolute bottom-4 md:bottom-8 right-4 md:right-8 z-80 w-9 h-9 text-sm rounded-full bg-teal-600 text-white flex items-center justify-center shadow-2xl hover:bg-teal-500 active:scale-95 transition-all duration-500 ease-in-out cursor-pointer'>
					<IoArrowUp aria-hidden='true' />
				</button>
			)}
		</div>
	);
};

export default SearchScreen;

import MovieCard from "@/components/shared/MovieCard";
import MovieCardSkeleton from "@/components/shared/MovieCardSkeleton";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";

type CarouselMovie = {
	id: number;
	title: string;
	year: string;
	genre: string;
	image: string;
	hoverImage: string;
	rating: string;
	media_type: string;
};

interface MovieCarouselProps {
	isLoading: boolean;
	isError?: boolean;
	onRetry?: () => void;
	movies: CarouselMovie[];
	title?: string;
	type?: string;
	activeTab?: string;
	size?: "sm" | "lg";
}

const MovieCarousel = ({
	isLoading,
	isError = false,
	onRetry,
	movies,
	title,
	size = "sm",
	type,
	activeTab,
}: MovieCarouselProps) => {
	const scrollRef = useRef<HTMLDivElement>(null);
	const [showLeftArrow, setShowLeftArrow] = useState(false);
	const [showRightArrow, setShowRightArrow] = useState(true);
	const prefersReducedMotion = usePrefersReducedMotion();

	const toggleArrows = () => {
		if (scrollRef.current) {
			const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
			setShowLeftArrow(scrollLeft > 10); // Show if scrolled more than 10px
			setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
		}
	};

	useEffect(() => {
		const el = scrollRef.current;
		if (el) {
			el.addEventListener("scroll", toggleArrows);
			// Initial check
			toggleArrows();
			return () => el.removeEventListener("scroll", toggleArrows);
		}
	}, [movies, isLoading]);

	const scroll = (direction: "left" | "right") => {
		if (scrollRef.current) {
			const { scrollLeft, clientWidth } = scrollRef.current;
			const scrollAmount = clientWidth * 0.8; // Scroll 80% of view for better context
			const target =
				direction === "left"
					? scrollLeft - scrollAmount
					: scrollLeft + scrollAmount;

			if (prefersReducedMotion) {
				scrollRef.current.scrollLeft = target;
				toggleArrows();
				return;
			}

			gsap.to(scrollRef.current, {
				scrollLeft: target,
				duration: 2,
				ease: "power2.out",
				onUpdate: toggleArrows,
			});
		}
	};

	const dimensions =
		size === "sm"
			? "min-h-[210px] md:min-h-[270px]"
			: "min-h-[210px] md:min-h-[330px]";

	const rowError = isError && movies.length === 0;
	const rowEmpty = !isLoading && !isError && movies.length === 0;

	return (
		<div className='flex flex-col group/carousel'>
			{title && (
				<p className='capitalized tracking-normal font-plus-jakarta font-medium mb-1'>
					{title}
				</p>
			)}

			{rowError ? (
				<div className='my-4 flex min-h-30 flex-col items-start justify-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between'>
					<span>Couldn&apos;t load this row right now.</span>
					{onRetry && (
						<button
							type='button'
							onClick={onRetry}
							className='min-h-9 cursor-pointer rounded-full bg-teal-600 px-4 py-2 text-[11px] font-semibold text-white transition-colors duration-300 hover:bg-teal-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
							Try again
						</button>
					)}
				</div>
			) : rowEmpty ? (
				<div className='my-4 flex min-h-30 items-center justify-center rounded-2xl border border-dashed border-white/10 px-4 py-4 text-xs text-white/40'>
					Nothing to show here right now.
				</div>
			) : (
			<div className='relative'>
				{!isLoading && (
					<>
						{/* Left Arrow */}
						<button
							type='button'
							aria-label='Scroll carousel left'
							onClick={() => scroll("left")}
							className={`absolute left-2 top-1/2 -translate-y-1/2 z-30 p-2 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white transition-all duration-300 hover:bg-teal-500 cursor-pointer hidden md:block ${
								showLeftArrow
									? "opacity-0 group-hover/carousel:opacity-100"
									: "opacity-0 pointer-events-none"
							}`}>
							<HiChevronLeft aria-hidden='true' size={24} />
						</button>

						{/* Right Arrow */}
						<button
							type='button'
							aria-label='Scroll carousel right'
							onClick={() => scroll("right")}
							className={`absolute right-2 top-1/2 -translate-y-1/2 z-30 p-2 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white transition-all duration-300 hover:bg-teal-500 cursor-pointer hidden md:block ${
								showRightArrow
									? "opacity-0 group-hover/carousel:opacity-100"
									: "opacity-0 pointer-events-none"
							}`}>
							<HiChevronRight aria-hidden='true' size={24} />
						</button>
					</>
				)}
				<div
					ref={scrollRef}
					className={`relative flex gap-3 items-center overflow-x-scroll overflow-y-hidden my-4 w-full no-scrollbar ${dimensions} ${
						isLoading ? "opacity-0 z-1" : "opacity-100 z-2"
					} transition-all duration-700 ease-in-out`}>
					{movies.map((movie) => {
						const mediaType: "movie" | "tv" = (movie.media_type ||
							(activeTab === "all" ? "movie" : activeTab) ||
							"movie") as "movie" | "tv";
						return (
							<MovieCard
								key={`carousel-${mediaType}-${movie.id}`}
								id={movie.id}
								size={size}
								genre={movie.genre}
								image={movie.image}
								hoverImage={movie.hoverImage}
								title={movie.title}
								year={movie.year}
								type={type}
								mediaType={mediaType}
								rating={movie.rating}
							/>
						);
					})}
				</div>

				<div
					className={` absolute inset-0 flex gap-3 items-center overflow-x-scroll py-4 w-full no-scrollbar ${
						isLoading ? "opacity-100 z-2" : "opacity-0 z-1 pointer-events-none"
					} transition-all duration-700 ease-in-out`}>
					{Array(8)
						.fill(null)
						.map((_, index) => (
							<MovieCardSkeleton key={index} size={size} />
						))}
				</div>
			</div>
			)}
		</div>
	);
};

export default MovieCarousel;

import { UseAppContext } from "@/context/AppCinemaContext";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useTrendingMovies, type MovieData } from "@/hooks/useMovies";
import { formatReadableDate } from "@/utils";
import { getTmdbImage } from "@/utils/tmdb";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef } from "react";
import { BsFillPlayFill } from "react-icons/bs";
import { GrCircleInformation } from "react-icons/gr";
import { IoIosArrowRoundForward } from "react-icons/io";
import { MdKeyboardDoubleArrowDown } from "react-icons/md";
import { Link } from "react-router-dom";
import HeroSkeleton from "./HeroSkeleton";

const Hero = () => {
	const {
		activeMovie,
		nextMovie,
		handleNext,
		heroMovies,
		setHeroMovies,
		isTransitioning,
		openTrailer,
		trailerTarget,
	} = UseAppContext();

	const textContainerRef = useRef<HTMLDivElement>(null);
	const prefersReducedMotion = usePrefersReducedMotion();

	const { data, isError, refetch } = useTrendingMovies();

	const handlePlayTrailer = () => {
		if (!activeMovie) return;
		openTrailer({
			title: activeMovie.title,
			mediaType: "movie",
			id: activeMovie.id,
		});
	};

	useEffect(() => {
		if (data && heroMovies.length === 0) {
			setHeroMovies(
				data.map((movie: MovieData) => ({
					id: movie.id,
					title: movie.title ?? movie.name ?? "Untitled",
					bg: getTmdbImage(movie.backdrop_path ?? "", "original"),
					previewBg: getTmdbImage(movie.backdrop_path ?? "", "small"),
					description: movie.overview ?? "No description available.",
					releaseDate: movie.release_date ?? movie.first_air_date ?? "",
					genres: movie.genres ?? [],
				})),
			);
		}
	}, [data, setHeroMovies, heroMovies.length]);

	useGSAP(
		() => {
			if (!textContainerRef.current || prefersReducedMotion) return;

			const tl = gsap.timeline();

			tl.fromTo(
				textContainerRef.current.children,
				{
					opacity: 0,
					y: 20,
					filter: "blur(10px)",
				},
				{
					opacity: 1,
					y: 0,
					filter: "blur(0px)",
					duration: 0.8,
					stagger: 0.1,
					ease: "power3.out",
				},
			);
		},
		[activeMovie?.id, prefersReducedMotion],
	);

	useGSAP(
		() => {
			if (!textContainerRef.current || prefersReducedMotion) return;

			if (isTransitioning) {
				// Fade OUT when the transition starts
				gsap.to(textContainerRef.current.children, {
					opacity: 0,
					y: -20,
					filter: "blur(10px)",
					duration: 0.3,
					ease: "power2.in",
				});
			}
		},
		[isTransitioning, prefersReducedMotion],
	);

	// Auto-rotate (premium feel) — paused while a trailer is open or motion is reduced.
	useEffect(() => {
		if (
			heroMovies.length === 0 ||
			trailerTarget ||
			prefersReducedMotion
		)
			return;
		const timer = setInterval(handleNext, 10000);
		return () => clearInterval(timer);
	}, [heroMovies.length, handleNext, trailerTarget, prefersReducedMotion]);

	// Preload only the next full-size backdrop, never every hero image at once.
	useEffect(() => {
		if (!nextMovie?.bg) return;
		const image = new Image();
		image.src = nextMovie.bg;
	}, [nextMovie?.bg]);

	if (!activeMovie) {
		if (isError || (data && data.length === 0)) {
			return (
				<div className='flex h-full w-full items-center px-4 md:px-6'>
					<div className='max-w-md rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm'>
						<p className='text-[10px] font-bold uppercase tracking-[0.3em] text-teal-400'>
							Featured
						</p>
						<h2 className='mt-2 text-xl font-semibold text-white md:text-2xl'>
							Couldn&apos;t load tonight&apos;s spotlight
						</h2>
						<p className='mt-2 text-xs leading-relaxed text-white/50 md:text-sm'>
							TMDB didn&apos;t respond as expected. Check your connection and
							try again.
						</p>
						<button
							type='button'
							onClick={() => void refetch()}
							className='mt-5 min-h-11 cursor-pointer rounded-full bg-teal-600 px-5 py-2.5 text-xs font-semibold text-white transition-all duration-300 hover:bg-teal-500 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
							Try again
						</button>
					</div>
				</div>
			);
		}

		return <HeroSkeleton />;
	}

	return (
		<div className='flex items-center relative h-full w-full px-4 md:px-6'>
			<div className='text-[9px] absolute bottom-10 left-5 text-white text-center'>
				<p className='flex items-center gap-1 font-normal animate-bounce'>
					Scroll down to explore <MdKeyboardDoubleArrowDown />
				</p>
			</div>

			<button
				type='button'
				onClick={handleNext}
				aria-label='Show next featured title'
				className='absolute bottom-10 z-40 right-5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-300'>
				<span className='flex flex-col items-center gap-2 active:scale-95 transition-transform duration-500 ease-in-out group'>
					<span className='h-20 md:h-25 w-30 md:w-40 border border-white/5 bg-white/5 backdrop-blur-sm rounded-xl md:rounded-2xl overflow-hidden relative block'>
						{nextMovie && (
							<img
								key={nextMovie.id}
								src={nextMovie.previewBg || nextMovie.bg}
								alt=''
								aria-hidden='true'
								loading='lazy'
								decoding='async'
								className='absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-110'
							/>
						)}
						<span className='absolute inset-0 z-20 bg-black/40 group-hover:bg-transparent transition-all duration-300 ease-in-out' />
					</span>
					<span className='capitalize font-normal flex items-center gap-1 text-[9px] md:text-[10px] animate-pulse group-hover:animate-none'>
						up next <IoIosArrowRoundForward className='' />
					</span>
				</span>
			</button>

			<div ref={textContainerRef} className='w-full flex flex-col gap-1'>
				<div className='flex items-center gap-1.5'>
					<img
						src={"/logo.png"}
						alt=''
						aria-hidden='true'
						width={28}
						height={28}
						decoding='async'
						className='w-6 md:w-7 h-6 md:h-7 rounded-full border border-white/15 bg-black/5 p-0.45 threed-effect backdrop-blur-[1px]'
					/>
				</div>
				<div className='flex items-center gap-1 md:gap-1.5 font-normal text-[8px] md:text-[10px] mb-2'>
					{activeMovie.genres?.map((genre, index) => (
						<div
							key={index}
							className='px-2 py-1 bg-black/10 border border-white/20 rounded-full backdrop-blur-[1px]'>
							{genre}
						</div>
					))}
				</div>
				<h1 className='uppercase mb-2 text-2xl md:text-4xl font-light font-raleway tracking-normal drop-shadow-[0_2px_1px_rgba(0,0,0,0.8)] [text-shadow:0px_1px_0px_rgba(255,255,255,0.4)] transition-all'>
					{activeMovie.title}
				</h1>
				<div className='flex mb-4'>
					<button
						type='button'
						onClick={handlePlayTrailer}
						className='text-[10px] md:text-xs mr-4 px-6 py-2 rounded bg-white/10 font-medium flex items-center backdrop-blur-[2px] cursor-pointer active:scale-95 transition-all duration-300 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
						<span className='mr-1' aria-hidden='true'>
							<BsFillPlayFill />
						</span>
						Play Trailer
					</button>
					<Link
						to={`/movie/${activeMovie.id}`}
						className='text-[10px] md:text-xs mr-4 px-6 py-2 rounded bg-white/10 font-medium flex items-center backdrop-blur-[2px] transition-all duration-300 ease-in-out active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
						<span className='text-white mr-2' aria-hidden='true'>
							<GrCircleInformation />
						</span>
						More info
					</Link>
				</div>
				<p className='text-xs md:text-sm font-normal'>
					Released: {formatReadableDate(activeMovie.releaseDate || "")}
				</p>
				<p className='text-[10px] md:text-xs tracking-wide w-full md:w-[70%] lg:w-[50%] line-clamp-2'>
					{activeMovie.description}
				</p>
			</div>
		</div>
	);
};

export default Hero;

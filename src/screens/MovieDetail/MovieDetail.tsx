import CastImage from "@/components/Movies/CastImage";
import DetailWatchlistControl from "@/components/watchlist/DetailWatchlistControl";
import { UseAppContext } from "@/context/AppCinemaContext";
import { useMediaDetails } from "@/hooks/useMovies";
import type { MediaSnapshot } from "@/types/watchlist";
import { formatRuntime, getTrailer } from "@/utils";
import { getTmdbImage } from "@/utils/tmdb";
import {
	getPreferredRegion,
	getRegionName,
	getWatchProvidersForRegion,
} from "@/utils/watchProviders";
import { useState } from "react";
import { FaPlay } from "react-icons/fa";
import { HiChevronLeft } from "react-icons/hi";
import { IoFilmOutline } from "react-icons/io5";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ErrorScreen from "../Error/Error";
import LoadingScreen from "../Loading/Loading";

const MovieDetailScreen = () => {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const location = useLocation();

	const { openTrailer, setSelectedGenres } = UseAppContext();
	const [imgError, setImgError] = useState(false);

	const mediaType: "movie" | "tv" = location.pathname.startsWith("/tv/")
		? "tv"
		: "movie";

	const {
		data: media,
		isLoading,
		error,
		refetch,
	} = useMediaDetails(mediaType, id);

	const handleBack = () => {
		if (location.key === "default") {
			navigate("/");
		} else {
			navigate(-1);
		}
	};

	if (isLoading) return <LoadingScreen />;

	if (error || !media) {
		return (
			<ErrorScreen
				message="The cinematic universe couldn't find this page. It may be unavailable right now."
				onBack={() => navigate("/")}
				onRetry={() => void refetch()}
			/>
		);
	}

	const Placeholder = (
		<div className='absolute inset-0 flex flex-col items-center justify-center bg-slate-950'>
			<div className='absolute w-20 h-20 bg-teal-500/10 blur-2xl rounded-full' />

			<div className='relative z-10 flex flex-col items-center -mt-50 text-6xl'>
				<IoFilmOutline className='text-teal-500/30 mb-2 transform group-hover:scale-110 transition-transform duration-700' />
				<span className='text-[8px] uppercase tracking-widest text-white/50 font-bold'>
					No Preview
				</span>
			</div>
		</div>
	);

	const releaseDate = media.release_date || media.first_air_date;
	const title = media.title || media.name || "Untitled";
	const runtime =
		mediaType === "movie" && media.runtime
			? formatRuntime(media.runtime)
			: mediaType === "tv" &&
				media.number_of_seasons &&
				`${media.number_of_seasons} ${
					media.number_of_seasons === 1 ? "Season" : "Seasons"
				}`;

	const casts = media.credits?.cast?.slice(0, 10) || [];
	const trailer = getTrailer(media.videos?.results);
	const trailerKey = trailer?.key;
	const isReleased = releaseDate ? new Date(releaseDate) <= new Date() : false;

	const region = getPreferredRegion(media["watch/providers"]?.results);
	const regionName = getRegionName(region);
	const { providers: movieProviders, link: tmdbWatchLink } =
		getWatchProvidersForRegion(media["watch/providers"], region);
	const watchLink =
		tmdbWatchLink ??
		`https://www.themoviedb.org/${mediaType}/${media.id}/watch`;

	const watchlistSnapshot: MediaSnapshot = {
		id: media.id,
		mediaType,
		title,
		year: releaseDate ? releaseDate.split("-")[0] : "N/A",
		image: getTmdbImage(media.poster_path, "medium"),
		hoverImage: getTmdbImage(media.backdrop_path, "medium"),
		genre: media.genres?.[0]?.name || "N/A",
		rating: media.vote_average.toFixed(1),
	};

	const handleGenreClick = (genreName: string) => {
		setSelectedGenres([genreName]);
		navigate("/movies", { state: { mediaType } });
	};

	const genres: { id: number; name: string }[] = media.genres ?? [];

	return (
		<div
			className='min-h-svh w-full relative'
			style={{
				backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url(${
					getTmdbImage(media.poster_path, "medium") || ""
				})`,
				backgroundSize: "cover",
				backgroundPosition: "center",
				backgroundAttachment: "fixed",
			}}>
			<div className='absolute inset-0 bg-black/60 z-5 backdrop-blur-sm'></div>

			<div className='px-4 md:px-6 z-10 relative h-svh overflow-y-auto pt-20 pb-35 md:pb-80 xl:pb-50 [@media(min-width:2000px)]:pb-180'>
				<button
					type='button'
					onClick={handleBack}
					className='mb-4 flex min-h-10 cursor-pointer items-center gap-1 rounded-full pr-3 text-sm font-medium text-white/80 transition-colors duration-300 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 md:text-base'>
					<HiChevronLeft aria-hidden='true' />
					<span>Go back</span>
				</button>

				<div className='md:w-[80%] mx-auto flex flex-col items-center lg:items-start lg:flex-row gap-5 lg:gap-10'>
					<div
						className={`relative w-60 md:w-75 aspect-2/3 shrink-0 rounded-2xl overflow-hidden cursor-pointer bg-[#053330] shadow-xl group border border-white/30transition-all duration-700 ease-in-out transform-gpu flex items-center justify-center flex-1`}>
						{imgError ? (
							Placeholder
						) : (
							<>
								<img
									src={getTmdbImage(media.poster_path, "medium") || ""}
									alt={title}
									decoding='async'
									fetchPriority='high'
									onError={() => setImgError(true)}
									className='absolute inset-0 w-full h-full object-cover will-change-transform opacity-100 group-hover:opacity-0 transition-all duration-700 ease-in-out group-hover:scale-110'
								/>
								<img
									src={getTmdbImage(media.backdrop_path, "large") || ""}
									alt=''
									aria-hidden='true'
									loading='lazy'
									decoding='async'
									className='absolute inset-0 w-full h-full object-cover will-change-transform opacity-0 group-hover:opacity-100 transition-all duration-700 ease-in-out group-hover:scale-110'
								/>
							</>
						)}

						{/* Premium Scrim (Bottom Gradient) */}
						<div className='absolute inset-0 bg-linear-to-b from-transparent via-black/60 to-black z-10' />

						<div className='flex flex-col gap-3'>
							<DetailWatchlistControl snapshot={watchlistSnapshot} />
							<button
								type='button'
								disabled={!trailerKey}
								onClick={() => {
									if (!trailerKey) return;
									openTrailer({
										title,
										mediaType,
										id: media.id,
										key: trailerKey,
									});
								}}
								className='relative z-20 flex min-h-11 items-center justify-center gap-2 rounded-full bg-white/10 px-4 py-3 text-[10px] font-normal backdrop-blur-sm threed-effect transition-all duration-300 ease-in-out hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 enabled:cursor-pointer enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-white/10 md:text-sm'>
								<FaPlay aria-hidden='true' />
								<span>{trailerKey ? "Watch Trailer" : "Trailer unavailable"}</span>
							</button>
						</div>
					</div>
					<div className='flex flex-col gap-2 flex-1 w-[95%] lg:w-[50%]'>
						<h1 className='text-[1.7rem] leading-8 lg:text-[2.6rem] lg:leading-12 font-bold text-center lg:text-left drop-shadow-[0_2px_1px_rgba(0,0,0,0.8)] [text-shadow:0px_1px_0px_rgba(255,255,255,0.4)]'>
							{title}
						</h1>

						<div className='mt-3'>
							<p className='capitalize tracking-normal text-xs md:text-sm font-normal mb-1'>
								Overview
							</p>
							<p className='font-extralight tracking-wide text-[10px] md:text-xs font-plus-jakarta leading-[1.3rem]'>
								{media.overview ? media.overview : "No overview"}
							</p>
						</div>

						<div className='flex items-center flex-wrap gap-3 text-white text-[10px] md:text-xs tracking-wide font-medium'>
							{releaseDate && (
								<>
									<span>{new Date(releaseDate).getFullYear()}</span>
									<span className='w-1 h-1 bg-white/50 rounded-full' />
									<span>
										{new Intl.DateTimeFormat("en-US", {
											month: "short",
											day: "numeric",
										}).format(new Date(releaseDate))}
									</span>
									<span className='w-1 h-1 bg-white/50 rounded-full' />
								</>
							)}
							<div className='flex items-center gap-1 px-5 py-2 rounded-full bg-white/10 backdrop-blur-sm font-normal threed-effect'>
								<span aria-hidden='true' className='text-orange-500 text-[10px]'>
									★
								</span>
								<span className='text-white'>
									{media.vote_average.toFixed(1)}
								</span>
							</div>
							<span className='w-1 h-1 bg-white/50 rounded-full' />
							<span className='text-teal-400 font-semibold'>
								{mediaType === "movie" ? "Movie" : "Tv Series"}
							</span>
							{runtime && (
								<>
									<span className='w-1 h-1 bg-white/50 rounded-full' />
									<span className='text-white font-semibold'>{runtime}</span>
								</>
							)}
						</div>

						<div className='mt-3'>
							<p className='capitalize tracking-normal text-xs md:text-sm font-normal mb-1'>
								Genre
							</p>
							<div className='flex items-center gap-1 text-[10px] md:text-xs flex-wrap'>
								{genres.map((genre) => (
									<button
										key={genre.id}
										type='button'
										onClick={() => handleGenreClick(genre.name)}
										className='relative z-20 flex cursor-pointer items-center gap-2 rounded-full bg-white/10 px-5 py-2 font-normal backdrop-blur-sm threed-effect transition-all duration-300 hover:bg-teal-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
										<span>{genre.name}</span>
									</button>
								))}
								{genres.length === 0 && (
									<p className='text-white/50'>No Genre available.</p>
								)}
							</div>
						</div>

						<div className='mt-3'>
							<p className='capitalize tracking-normal text-xs md:text-sm font-normal mb-1'>
								Cast
							</p>
							<div className='flex items-start gap-2 overflow-x-auto no-scrollbar w-full text-xs text-center font-medium'>
								{casts.map(
									(cast: {
										id: number;
										profile_path: string;
										name: string;
									}) => (
										<div
											key={cast.id}
											className='flex flex-col gap-1 items-center w-25 shrink-0'>
											<CastImage path={cast.profile_path} />
											<p>{cast.name}</p>
										</div>
									),
								)}
								{casts.length === 0 && (
									<p className='text-white/50'>No Cast available.</p>
								)}
							</div>
						</div>

						<div className='mt-3'>
							<p className='capitalize tracking-normal text-xs md:text-sm font-normal mb-2'>
								{region ? `Available to Watch in ${regionName}` : "Available to Watch"}
							</p>
							<div className='flex flex-wrap items-center gap-2'>
								{movieProviders.length > 0 ? (
									movieProviders.map((provider) => (
										<a
											key={provider.provider_id}
											href={watchLink}
											target='_blank'
											rel='noopener noreferrer'
											aria-label={`${provider.provider_name} — view streaming options on TMDB (opens in a new tab)`}
											className={`
											group relative z-20 flex items-center gap-2 px-3 py-1.5 
											rounded-full cursor-pointer threed-effect bg-white/5 backdrop-blur-md 
											border border-white/10 text-white/80
											transition-all duration-300 ease-in-out
											hover:bg-white/10 hover:border-white/30 hover:scale-105
										`}>
											<div className='w-5 h-5 rounded-md overflow-hidden shrink-0 shadow-md transition-transform duration-300 group-hover:scale-110'>
												<img
													src={getTmdbImage(provider.logo_path, "tiny")}
													alt=''
													aria-hidden='true'
													className='w-full h-full object-cover'
												/>
											</div>
											<span className='text-[10px] font-medium tracking-wide text-white'>
												{provider.provider_name}
											</span>
										</a>
									))
								) : (
									<p className='flex items-center gap-1 text-xs text-white/60'>
										<IoFilmOutline aria-hidden='true' />{" "}
										{!isReleased
											? "Coming soon to theaters"
											: `Streaming availability unavailable in ${regionName}`}
									</p>
								)}
							</div>

							<p className='mt-3 max-w-xl text-[10px] leading-relaxed text-white/55'>
								Streaming availability data provided by{" "}
								<a
									href='https://www.justwatch.com'
									target='_blank'
									rel='noopener noreferrer'
									className='underline decoration-white/20 underline-offset-2 transition-colors hover:text-white/60'>
									JustWatch
								</a>
								. This product uses the{" "}
								<a
									href='https://www.themoviedb.org'
									target='_blank'
									rel='noopener noreferrer'
									className='underline decoration-white/20 underline-offset-2 transition-colors hover:text-white/60'>
									TMDB API
								</a>{" "}
								but is not endorsed or certified by TMDB.
							</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default MovieDetailScreen;

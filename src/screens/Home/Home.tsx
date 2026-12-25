import Hero from "@/components/Home/Hero";
import MovieCarousel from "@/components/Home/MovieCarousel";
import { useHomeMovies } from "@/hooks/useMovies";

const HomeScreen = () => {
	const { data, rows } = useHomeMovies();

	return (
		<div className='flex-1 overflow-x-hidden'>
			<Hero />
			<div className='p-4 relative w-full'>
				<div className='absolute inset-0 z-20 bg-linear-to-b from-black/40 via-black/80 to-black blur-lg' />
				<div className='relative flex flex-col gap-2 z-30 pb-10'>
					<MovieCarousel
						title='Trending Now'
						movies={data.trending}
						isLoading={rows.trending.isLoading}
						isError={rows.trending.isError}
						onRetry={() => void rows.trending.refetch()}
					/>

					<MovieCarousel
						title='New Releases'
						movies={data.upcoming}
						isLoading={rows.upcoming.isLoading}
						isError={rows.upcoming.isError}
						onRetry={() => void rows.upcoming.refetch()}
					/>

					<MovieCarousel
						title='Modern Classics'
						movies={data.topRated}
						isLoading={rows.topRated.isLoading}
						isError={rows.topRated.isError}
						onRetry={() => void rows.topRated.refetch()}
						size='lg'
					/>

					<MovieCarousel
						title='Adrenaline Rush'
						movies={data.action}
						isLoading={rows.action.isLoading}
						isError={rows.action.isError}
						onRetry={() => void rows.action.refetch()}
					/>

					<MovieCarousel
						title='Sci-Fi TV'
						movies={data.sciFi}
						isLoading={rows.sciFi.isLoading}
						isError={rows.sciFi.isError}
						onRetry={() => void rows.sciFi.refetch()}
					/>
				</div>
			</div>
		</div>
	);
};

export default HomeScreen;

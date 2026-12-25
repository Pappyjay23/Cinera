import { UseAppContext } from "@/context/AppCinemaContext";
import { IoSearch } from "react-icons/io5";
import { Link } from "react-router-dom";

const EmptyResult = ({
	title = "No Results Found",
	description = "We couldn't find any movies or TV series matching your search. Try different keywords or explore one of these genres.",
}: {
	title?: string;
	description?: string;
}) => {
	const { setSelectedGenres } = UseAppContext();

	return (
		<div className='flex flex-col items-center justify-center py-20 text-center animate-in fade-in duration-700'>
			<div className='relative mb-6'>
				<IoSearch aria-hidden='true' className='text-7xl text-white/10' />
				<div className='absolute top-0 right-0 w-4 h-4 bg-teal-500 rounded-full animate-pulse' />
			</div>

			<h3 className='text-xl font-medium text-white mb-2'>{title}</h3>
			<p className='text-white/70 text-xs max-w-xs mb-8'>{description}</p>

			{/* Re-engagement chips */}
			<div className='flex flex-wrap justify-center gap-2'>
				{["Action", "Animation", "Comedy", "Fantasy", "Thriller"].map((tag) => (
					<Link
						onClick={() => setSelectedGenres([tag])}
						to='/movies'
						key={tag}
						className='px-4 py-2 bg-white/5 border border-white/10 rounded-full text-xs hover:bg-teal-500/20 hover:border-teal-500/50 active:scale-95 cursor-pointer transition-all duration-500 ease-in-out'>
						{tag}
					</Link>
				))}
			</div>
		</div>
	);
};

export default EmptyResult;

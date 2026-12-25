import { HiChevronLeft } from "react-icons/hi";
import { IoFilmOutline, IoRefreshOutline } from "react-icons/io5";

interface ErrorScreenProps {
	message: string;
	onBack: () => void;
	onRetry?: () => void;
}

const ErrorScreen = ({ message, onBack, onRetry }: ErrorScreenProps) => (
	<div className='h-svh w-full bg-background flex flex-col items-center justify-center px-6 text-center'>
		<div className='relative mb-6'>
			<div className='absolute inset-0 bg-red-500/20 blur-3xl rounded-full' />
			<div className='relative border border-white/10 bg-white/5 p-6 rounded-2xl backdrop-blur-xl'>
				<IoFilmOutline className='text-white/20 text-5xl mb-2 mx-auto' />
				<div className='h-0.5 w-8 bg-red-500/50 mx-auto rounded-full' />
			</div>
		</div>

		<h2 className='text-xl font-bold text-white mb-2'>Lost in the Reels?</h2>
		<p className='text-white/50 text-sm max-w-xs mb-8 leading-relaxed'>
			{message ||
				"We couldn't retrieve the details for this title. It might be unavailable in your region."}
		</p>

		<div className='flex flex-wrap items-center justify-center gap-3'>
			{onRetry && (
				<button
					type='button'
					onClick={onRetry}
					className='flex cursor-pointer items-center gap-2 rounded-full bg-teal-600 px-7 py-3 text-sm font-medium text-white transition-all duration-300 ease-in-out hover:bg-teal-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 active:scale-95'>
					<IoRefreshOutline aria-hidden='true' className='text-lg' />
					Try again
				</button>
			)}
			<button
				type='button'
				onClick={onBack}
				className='flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-transparent px-8 py-3 text-sm font-medium text-white transition-all duration-300 ease-in-out hover:border-white/30 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 active:scale-95'>
				<HiChevronLeft className='text-lg' />
				Back to Browse
			</button>
		</div>
	</div>
);

export default ErrorScreen;

import type { TrailerTarget } from "@/types/trailer";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
	type ReactNode,
} from "react";

export type HeroMovie = {
	id: number;
	title: string;
	bg: string;
	previewBg: string;
	description?: string;
	releaseDate?: string;
	genres?: string[];
};

interface AppCinemaContextType {
	activeMovie: HeroMovie | null;
	nextMovie: HeroMovie | null;
	activeIndex: number;
	handleNext: () => void;
	isTransitioning: boolean;
	heroMovies: HeroMovie[];
	setHeroMovies: React.Dispatch<React.SetStateAction<HeroMovie[]>>;
	trailerTarget: TrailerTarget | null;
	openTrailer: (target: TrailerTarget) => void;
	closeTrailer: () => void;
	searchQuery: string;
	setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
	selectedGenres: string[];
	setSelectedGenres: React.Dispatch<React.SetStateAction<string[]>>;
}

const AppCinemaContext = createContext<AppCinemaContextType | undefined>(
	undefined,
);

export const AppCinemaProvider = ({ children }: { children: ReactNode }) => {
	const [heroMovies, setHeroMovies] = useState<HeroMovie[]>([]);

	const [activeIndex, setActiveIndex] = useState(0);
	const [isTransitioning, setIsTransitioning] = useState(false);

	const activeMovie = heroMovies.length > 0 ? heroMovies[activeIndex] : null;
	const nextIndex =
		heroMovies.length > 0 ? (activeIndex + 1) % heroMovies.length : 0;
	const nextMovie = heroMovies.length > 0 ? heroMovies[nextIndex] : null;

	const [trailerTarget, setTrailerTarget] = useState<TrailerTarget | null>(
		null,
	);

	const [searchQuery, setSearchQuery] = useState("");

	const [selectedGenres, setSelectedGenres] = useState<string[]>([]);

	const handleNext = useCallback(() => {
		if (isTransitioning || heroMovies.length === 0) return;

		setIsTransitioning(true);

		setTimeout(() => {
			setActiveIndex(nextIndex);
			setIsTransitioning(false);
		}, 500);
	}, [heroMovies.length, isTransitioning, nextIndex]);

	const openTrailer = useCallback((target: TrailerTarget) => {
		setTrailerTarget(target);
	}, []);

	const closeTrailer = useCallback(() => {
		setTrailerTarget(null);
	}, []);

	const value = useMemo(
		() => ({
			activeMovie,
			nextMovie,
			activeIndex,
			handleNext,
			isTransitioning,
			heroMovies,
			setHeroMovies,
			trailerTarget,
			openTrailer,
			closeTrailer,
			searchQuery,
			setSearchQuery,
			selectedGenres,
			setSelectedGenres,
		}),
		[
			activeMovie,
			nextMovie,
			activeIndex,
			handleNext,
			isTransitioning,
			heroMovies,
			trailerTarget,
			openTrailer,
			closeTrailer,
			searchQuery,
			selectedGenres,
		],
	);

	return (
		<AppCinemaContext.Provider value={value}>
			{children}
		</AppCinemaContext.Provider>
	);
};

export const UseAppContext = () => {
	const context = useContext(AppCinemaContext);
	if (!context)
		throw new Error("UseAppContext must be used within AppCinemaProvider");
	return context;
};

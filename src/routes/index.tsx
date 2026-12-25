import { lazy } from "react";
import AppLayout from "@/components/AppLayout";

const AuthCallback = lazy(() => import("@/components/AuthCallback"));
const AuthScreen = lazy(() => import("@/screens/Auth/Auth"));
const HomeScreen = lazy(() => import("@/screens/Home/Home"));
const MovieDetailScreen = lazy(
	() => import("@/screens/MovieDetail/MovieDetail"),
);
const MoviesScreen = lazy(() => import("@/screens/Movies/Movies"));
const NotFoundScreen = lazy(() => import("@/screens/NotFound/NotFound"));
const SearchScreen = lazy(() => import("@/screens/Search/Search"));
const BookmarksScreen = lazy(() => import("@/screens/Watchlist/Watchlist"));

export type AppRoute = {
	path: string;
	element: React.ReactElement;
	protected?: boolean;
	guestOnly?: boolean;
	children?: AppRoute[];
};

const routes: AppRoute[] = [
	{
		path: "/",
		element: <AppLayout />,
		children: [
			{ path: "/", element: <HomeScreen /> },
			{ path: "/search", element: <SearchScreen /> },
			{ path: "/movie/:id", element: <MovieDetailScreen /> },
			{ path: "/tv/:id", element: <MovieDetailScreen /> },
			{ path: "/movies", element: <MoviesScreen /> },
			{ path: "/watchlist", element: <BookmarksScreen />, protected: true },
		],
	},

	{ path: "/auth/v1/callback", element: <AuthCallback /> },

	{ path: "/login", element: <AuthScreen />, guestOnly: true },
	{ path: "/signup", element: <AuthScreen />, guestOnly: true },

	{ path: "*", element: <NotFoundScreen /> },
];

export default routes;

import { AppCinemaProvider } from "@/context/AppCinemaContext";
import { AuthContextProvider } from "@/context/AuthContext";
import { BrowserRouter } from "react-router-dom";

const Providers = ({ children }: { children: React.ReactNode }) => {
	return (
		<BrowserRouter>
			<AuthContextProvider>
				<AppCinemaProvider>
					<main className='grow'>{children}</main>
				</AppCinemaProvider>
			</AuthContextProvider>
		</BrowserRouter>
	);
};

export default Providers;

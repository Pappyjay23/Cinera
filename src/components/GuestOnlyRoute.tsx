import { Navigate } from "react-router-dom";
import { UserAuth } from "@/context/AuthContext";
import LoadingScreen from "@/screens/Loading/Loading";
import { clearReturnTo, getReturnTo } from "@/utils/authRedirect";

const GuestOnlyRoute = ({ children }: { children: React.ReactNode }) => {
	const { session, isLoadingSession } = UserAuth();

	if (isLoadingSession) {
		return <LoadingScreen />;
	}

	if (session) {
		const returnTo = getReturnTo("/");
		clearReturnTo();
		return <Navigate to={returnTo} replace />;
	}

	return <>{children}</>;
};

export default GuestOnlyRoute;

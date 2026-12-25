import { Navigate, useLocation } from "react-router-dom";
import { UserAuth } from "@/context/AuthContext";
import LoadingScreen from "@/screens/Loading/Loading";
import { setReturnTo } from "@/utils/authRedirect";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
	const { session, isLoadingSession } = UserAuth();
	const location = useLocation();

	if (isLoadingSession) {
		return <LoadingScreen />;
	}

	if (!session) {
		setReturnTo(location.pathname);
		return <Navigate to='/login' replace />;
	}

	return <>{children}</>;
};

export default ProtectedRoute;

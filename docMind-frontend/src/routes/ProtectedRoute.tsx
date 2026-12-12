import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { FullPageLoader } from "../components/FullPageLoader";

export function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

    if (isLoading) {
    return <FullPageLoader />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <Outlet />;
}
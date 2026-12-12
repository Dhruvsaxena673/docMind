import { Navigate, Outlet } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { FullPageLoader } from "../components/FullPageLoader";

export function PublicOnlyRoute() {
  const { user, isLoading } = useAuth();

    if (isLoading) {
    return <FullPageLoader />;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
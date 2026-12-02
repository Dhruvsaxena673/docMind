import { useNavigate } from "react-router";
import { Button } from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-indigo-600">DocMind</h1>
        <Button variant="ghost" onClick={handleLogout}>
          Log out
        </Button>
      </div>
      <p className="mt-6 text-lg">Welcome, {user?.fullName}!</p>
      <p className="text-sm text-slate-500">Your documents will appear here.</p>
    </div>
  );
}
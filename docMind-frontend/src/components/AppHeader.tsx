import { Link, useNavigate } from "react-router";
import { Button } from "./ui/Button";
import { Logo } from "./Logo";
import { useAuth } from "../hooks/useAuth";

const getInitials = (name: string | undefined) =>
  (name ?? "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

export function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const initials = getInitials(user?.fullName);

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-cream/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link to="/dashboard" aria-label="DocMind home">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          {initials && (
            <span
              className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-800"
              title={user?.fullName}
            >
              {initials}
            </span>
          )}
          <span className="hidden text-sm font-medium text-ink sm:inline">{user?.fullName}</span>
          <Button variant="ghost" onClick={handleLogout}>
            Log out
          </Button>
        </div>
      </div>
    </header>
  );
}

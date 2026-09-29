import { LogOut } from "lucide-react";
import { useNavigate } from "react-router";
import ThemeButton from "./ThemeButton";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

// Reads the clock on each render, so it updates whenever the navbar re-renders
const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 5) return "Good night";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

const NavBar = () => {
  const { theme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };
  const flowers = theme === "dark" ? "🪻🌹🌺" : "🌻🌼💮";
  return (
    <header className={`navbar ${theme}`}>
      <div className="nav-greeting p-2 flex items-center gap-2">
        <ThemeButton />

        <p>
          {user?.username === "ola"
            ? "Hey " +
              user.username.charAt(0).toUpperCase() +
              user.username.slice(1) +
              flowers
            : getGreeting() + ", " + user?.username}
        </p>
      </div>
      <div className="nav-links justify-between flex gap-10">
        <div className={`nav-buttons ${theme}`}>
          <button onClick={() => navigate("/dashboard")}>Dashboard</button>
        </div>
        <div className={`nav-buttons ${theme}`}>
          <button onClick={() => navigate("/Profile")}>Profile</button>
        </div>
        <div className="nav-buttons">
          <button
            className="logout-button"
            onClick={handleLogout}
            aria-label="Log out"
            title="Log out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
};
export default NavBar;

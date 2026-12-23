import { useLayoutEffect, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import AuthProvider from "./context/AuthContext";
import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/ProfilePage";
import SignupPage from "./pages/SignupPage";
import "./styles/index.css";
import ThemeProvider, { useTheme } from "./context/ThemeContext";
import FriendContextProvider from "./context/FriendContext";
import ProtectedLayout from "./Layout/ProtectedLayout";
function AppBackground({ children }: { children: ReactNode }) {
  const { theme } = useTheme();

  useLayoutEffect(() => {
    const themeClasses = ["app-theme-dark", "app-theme-light"];
    const currentThemeClass = `app-theme-${theme}`;

    document.documentElement.classList.remove(...themeClasses);
    document.body.classList.remove(...themeClasses);
    document.documentElement.classList.add(currentThemeClass);
    document.body.classList.add(currentThemeClass);

    return () => {
      document.documentElement.classList.remove(currentThemeClass);
      document.body.classList.remove(currentThemeClass);
    };
  }, [theme]);

  return <div className={`gradientbg ${theme}`}>{children}</div>;
}
// ==================== MAIN APP COMPONENT ====================
function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <AppBackground>
          {" "}
          <BrowserRouter>
            {/* NOT Protected */}
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              {/*  Protected */}
              <Route
                element={
                  <ProtectedRoute>
                    {/* inside ProtectedRoute so logging out clears the friends */}
                    <FriendContextProvider>
                      <ProtectedLayout />
                    </FriendContextProvider>
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>
              <Route path="/" element={<Navigate to="/dashboard" />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </AppBackground>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;

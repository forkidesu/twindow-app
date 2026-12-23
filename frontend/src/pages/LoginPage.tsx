import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

type Field = "username" | "password";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [user, setUser] = useState({
    username: "",
    password: "",
  });
  const [error, setError] = useState<{ field?: Field; message: string } | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    setSubmitting(true);
    try {
      await login(user.username, user.password);
      navigate("/dashboard");
    } catch (err) {
      const message = (err as { message?: string })?.message || "Login failed";
      // Point the error at the field the backend complained about
      if (message === "User doesn't exist") {
        setError({ field: "username", message: "No account with that username" });
      } else if (message === "Invalid username or password") {
        setError({ field: "password", message: "Wrong password" });
      } else if (message === "Server error") {
        setError({ message: "Something went wrong on our end, try again" });
      } else {
        setError({ message });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!user.username.trim()) {
      setError({ field: "username", message: "Enter your username" });
      return;
    }
    if (!user.password) {
      setError({ field: "password", message: "Enter your password" });
      return;
    }
    setError(null);
    handleLogin();
  };

  const clearError = (field: Field) => {
    if (error && (!error.field || error.field === field)) setError(null);
  };

  return (
    <div className="auth-page">
      <div className="outline-0">
        <form className="auth-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className={`inputField ${error?.field === "username" ? "invalid" : ""}`}
            aria-invalid={error?.field === "username"}
            value={user.username}
            onChange={(event) => {
              clearError("username");
              setUser({
                ...user,
                username: event.target.value,
              });
            }}
            placeholder="username"
            aria-label="Username"
            autoComplete="username"
          />

          <input
            className={`inputField m-5 ${error?.field === "password" ? "invalid" : ""}`}
            type="password"
            aria-invalid={error?.field === "password"}
            value={user.password}
            onChange={(event) => {
              clearError("password");
              setUser({
                ...user,
                password: event.target.value,
              });
            }}
            placeholder="password"
            aria-label="Password"
            autoComplete="current-password"
          />
          <button type="submit" disabled={submitting}>
            {submitting ? "Logging in..." : "Login"}
          </button>
        </form>
        <p className="form-message error" role="alert">
          {error?.message}
        </p>
        <button type="button" onClick={() => navigate("/signup")}>
          Don't have an account?
        </button>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

type Field = "username" | "password";

export default function SignUpPage() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [user, setUser] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState<{ field?: Field; message: string } | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSignup = async () => {
    setSubmitting(true);
    try {
      await signup(user.username, user.password);
      navigate("/dashboard");
    } catch (err) {
      const message = (err as { message?: string })?.message || "Signup failed";
      // Point the error at the field the backend complained about
      if (message === "User already exists") {
        setError({ field: "username", message: "That username is already taken" });
      } else if (message === "Password must be at least 8 characters") {
        setError({ field: "password", message });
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
      setError({ field: "username", message: "Choose a username" });
      return;
    }
    if (!user.password.trim()) {
      setError({ field: "password", message: "Choose a password" });
      return;
    }
    if (user.password.length < 8) {
      setError({ field: "password", message: "Password must be at least 8 characters" });
      return;
    }
    setError(null);
    handleSignup();
  };

  const clearError = (field: Field) => {
    if (error && (!error.field || error.field === field)) setError(null);
  };

  return (
    <div className="auth-page">
      <form className="auth-form" onSubmit={handleSubmit}>
        <input
          className={`inputField ${error?.field === "username" ? "invalid" : ""}`}
          type="text"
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
          autoComplete="new-password"
        />
        <button className="" type="submit" disabled={submitting}>
          {submitting ? "Signing up..." : "SignUp"}
        </button>
      </form>
      <p className="form-message error" role="alert">
        {error?.message}
      </p>
      <button type="button" onClick={() => navigate("/login")}>
        Already have an account?
      </button>
    </div>
  );
}

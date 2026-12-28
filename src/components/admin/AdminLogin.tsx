import { useState } from "react";
import { ArrowLeft, ArrowUpRight, LockKeyhole } from "lucide-react";
import { Link } from "react-router-dom";
import ThemeToggle from "@/components/layout/ThemeToggle";

export default function AdminLogin({
  onLogin,
}: {
  onLogin: (token: string) => void;
}) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || ""}/api/auth/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password }),
        },
      );
      const data = await response.json();
      if (response.ok) onLogin(data.token);
      else setError(data.message || "Login failed");
    } catch {
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <main className="admin-login" id="main-content">
      <ThemeToggle />
      <section className="login-card">
        <Link to="/" className="brand" aria-label="DevOps Chronicle home">
          <span className="brand-icon">D.</span>
          <span className="brand-wordmark">
            <strong>DEVOPS.CHRONICLE</strong>
            <small>THE WRITING WORKSHOP</small>
          </span>
        </Link>
        <div className="eyebrow">
          <LockKeyhole size={13} /> PRIVATE WORKSPACE
        </div>
        <h1>Back to the workshop.</h1>
        <p>
          Sign in to write your next field note, document a build, or pick up
          where you left off.
        </p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="admin-password">Admin password</label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-describedby={error ? "login-error" : undefined}
            placeholder="Enter your password"
            required
          />
          {error && (
            <p className="login-error" id="login-error" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="button button-primary"
          >
            {loading ? "Verifying…" : "Open the dashboard"}
            <ArrowUpRight size={16} />
          </button>
        </form>
        <Link to="/" className="text-link">
          <ArrowLeft size={14} /> Back to the journal
        </Link>
      </section>
    </main>
  );
}

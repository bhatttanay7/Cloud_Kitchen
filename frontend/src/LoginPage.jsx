import { useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api, storeAuthToken } from "./api";

export default function LoginPage({ onAuth, notify }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const formData = new FormData(event.currentTarget);
    const rememberMe = formData.get("rememberMe") === "on";

    try {
      const result = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: formData.get("email"),
          password: formData.get("password"),
          rememberMe,
        }),
      });
      storeAuthToken(result.token, rememberMe);
      onAuth(result.user);
      notify(`Welcome back, ${result.user.name.split(" ")[0]}.`);
      navigate("/");
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-image">
        <img src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1100&q=85" alt="A freshly prepared meal" />
        <div><span>COOKED WITH A LITTLE MORE CARE</span><h2>Pull up a<br /><em>chair.</em></h2></div>
      </div>
      <div className="auth-panel">
        <div className="eyebrow"><span className="eyebrow-line" /> NICE TO SEE YOU AGAIN</div>
        <h1>Welcome back.</h1>
        <p>Your next favourite meal is just around the corner.</p>
        <form onSubmit={submit}>
          <label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label>
          <label>Password
            <span className="password-field">
              <input name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required placeholder="Your password" />
              <button type="button" className="password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>
          <div className="login-options">
            <label className="remember-me"><input name="rememberMe" type="checkbox" /> Remember me</label>
          </div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-primary auth-submit" disabled={busy}>
            {busy ? "One moment..." : "Sign in"} <ArrowRight size={16} />
          </button>
        </form>
        <div className="auth-swap">New around here? <Link to="/register">Make yourself at home</Link></div>
      </div>
    </section>
  );
}

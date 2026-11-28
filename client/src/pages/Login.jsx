import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../services/authservice";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();

  const { loginUser } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await login(formData);

      loginUser(response.user, response.token);

      navigate("/dashboard");
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <aside className="auth-story">
          <Link to="/" className="brand-lockup" aria-label="Folio home">
            <span className="brand-animation" aria-hidden="true">
              <img className="brand-image" src="/new.gif" alt="" />
            </span>
            <span className="brand-name">olio</span>
          </Link>
          <div className="auth-story-copy">
            <span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>
            <h1>A resume that feels as good as your work.</h1>
            <p>Bring your experience together in a polished, personal story that opens doors.</p>
          </div>
          <div className="auth-showcase" aria-hidden="true">
            <div className="showcase-line showcase-line-short" />
            <div className="showcase-title">Alex Morgan</div>
            <div className="showcase-line" />
            <div className="showcase-columns">
              <div><i /><i /><i /></div>
              <div><i /><i /><i /><i /></div>
            </div>
            <span className="showcase-orbit">✳</span>
          </div>
          <span className="auth-caption">A little structure. A lot of you.</span>
        </aside>

        <section className="auth-panel">
          <div className="auth-panel-heading">
            <span className="eyebrow">WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p>Pick up right where you left off.</p>
          </div>

          {error && <p className="form-message form-message-error" role="alert">{error}</p>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                name="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>
            <button className="btn btn-primary auth-submit" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="auth-switch">
            New to Folio? <Link to="/register">Create an account</Link>
          </p>
        </section>
      </div>
    </main>
  );
};

export default Login;
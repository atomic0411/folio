import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../services/authservice";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await register(formData);

      if (response.success) {
        setSuccess("Registration successful! Redirecting to login...");

        setTimeout(() => {
          navigate("/");
        }, 1500);
      }
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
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
            <span className="eyebrow">MAKE YOUR EXPERIENCE MATTER</span>
            <h1>Good work deserves a great introduction.</h1>
            <p>Build a clear, confident resume one thoughtful detail at a time.</p>
          </div>
          <div className="auth-showcase" aria-hidden="true">
            <div className="showcase-line showcase-line-short" />
            <div className="showcase-title">Your next role</div>
            <div className="showcase-line" />
            <div className="showcase-columns">
              <div><i /><i /><i /></div>
              <div><i /><i /><i /><i /></div>
            </div>
            <span className="showcase-orbit">✳</span>
          </div>
          <span className="auth-caption">Start with a blank page. Finish with your story.</span>
        </aside>

        <section className="auth-panel">
          <div className="auth-panel-heading">
            <span className="eyebrow">LET'S GET STARTED</span>
            <h2>Create your account</h2>
            <p>Your next opportunity is closer than you think.</p>
          </div>

          {error && <p className="form-message form-message-error" role="alert">{error}</p>}
          {success && <p className="form-message form-message-success" role="status">{success}</p>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="register-name">Your name</label>
              <input
                id="register-name"
                type="text"
                name="name"
                autoComplete="name"
                placeholder="Alex Morgan"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="register-email">Email address</label>
              <input
                id="register-email"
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
              <label htmlFor="register-password">Password</label>
              <input
                id="register-password"
                type="password"
                name="password"
                autoComplete="new-password"
                placeholder="At least 6 characters"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={6}
              />
            </div>
            <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
              {loading ? "Creating your account..." : "Create account"}
              {!loading && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/">Sign in</Link>
          </p>
        </section>
      </div>
    </main>
  );
};

export default Register;
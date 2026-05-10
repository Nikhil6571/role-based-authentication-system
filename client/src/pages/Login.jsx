import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form,    setForm]    = useState({ email: '', password: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => { setError(''); setForm(p => ({ ...p, [e.target.name]: e.target.value })); };

  const onSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);

    try {
      const { data } = await authAPI.login(form);

      // 🔐 login → stores token + role in localStorage and state
      login(data.token, data.user);

      // Navigate based on role immediately — login() is synchronous
      if (data.user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }

    } catch (err) {
      setError(err?.response?.data?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
    };

  return (
    <div className="auth-shell">
      <aside className="auth-sidebar">
        <div className="sidebar-logo">Auth<em>App</em></div>
        <div className="sidebar-body">
          <span className="sidebar-tag">Secure Login</span>
          <h2 className="sidebar-headline">Welcome<br />back.</h2>
          <p className="sidebar-desc">
            JWT-protected sessions with role-based access. Admins go to the
            control panel, users go to their dashboard.
          </p>
        </div>
        <div className="sidebar-pills">
          <div className="sidebar-pill">Role-based access control</div>
          <div className="sidebar-pill">JWT tokens, 7-day expiry</div>
          <div className="sidebar-pill">bcrypt password hashing</div>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <p className="auth-card__eyebrow">Sign in</p>
          <h1 className="auth-card__title">Your account</h1>
          <p className="auth-card__sub">No account? <Link to="/register">Create one</Link></p>

          <form className="auth-form" onSubmit={onSubmit} noValidate>
            {error && <div className="alert alert-err">⚠ {error}</div>}
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" placeholder="you@example.com"
                value={form.email} onChange={onChange} required autoFocus />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" placeholder="Your password"
                value={form.password} onChange={onChange} required />
            </div>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading && <span className="spin" />}
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

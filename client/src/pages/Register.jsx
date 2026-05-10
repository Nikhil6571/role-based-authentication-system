import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

function scorePwd(p) {
  if (!p) return 0;
  let s = 0;
  if (p.length >= 6)  s++;
  if (p.length >= 10) s++;
  if (/[A-Z]/.test(p) && /[0-9]/.test(p)) s++;
  return s;
}

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form,    setForm]    = useState({ firstName:'', lastName:'', email:'', password:'', confirm:'' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const score = scorePwd(form.password);
  const onChange = (e) => { setError(''); setForm(p => ({ ...p, [e.target.name]: e.target.value })); };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return setError("Passwords don't match.");
    if (form.password.length < 6)       return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      const { data } = await authAPI.register({
        firstName: form.firstName, lastName: form.lastName,
        email: form.email, password: form.password,
      });
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally { setLoading(false); }
  };

  const barClass = (i) => {
    if (i > score) return 'pwd-bar';
    return `pwd-bar ${['','active-weak','active-medium','active-strong'][score]}`;
  };

  return (
    <div className="auth-shell">
      <aside className="auth-sidebar">
        <div className="sidebar-logo">Auth<em>App</em></div>
        <div className="sidebar-body">
          <span className="sidebar-tag">MERN Stack</span>
          <h2 className="sidebar-headline">Join the<br />platform.</h2>
          <p className="sidebar-desc">
            Create your account. JWT-secured, bcrypt-hashed, with
            role-based access control built in.
          </p>
        </div>
        <div className="sidebar-pills">
          <div className="sidebar-pill">Passwords hashed with bcrypt</div>
          <div className="sidebar-pill">RBAC — user &amp; admin roles</div>
          <div className="sidebar-pill">Profile pic + name updates</div>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <p className="auth-card__eyebrow">Get started</p>
          <h1 className="auth-card__title">Create account</h1>
          <p className="auth-card__sub">Have one? <Link to="/login">Sign in</Link></p>

          <form className="auth-form" onSubmit={onSubmit} noValidate>
            {error && <div className="alert alert-err">⚠ {error}</div>}

            <div className="row-2">
              <div className="field">
                <label htmlFor="firstName">First name</label>
                <input id="firstName" name="firstName" type="text" placeholder="Nikhil"
                  value={form.firstName} onChange={onChange} required autoFocus />
              </div>
              <div className="field">
                <label htmlFor="lastName">Last name</label>
                <input id="lastName" name="lastName" type="text" placeholder="Sharma"
                  value={form.lastName} onChange={onChange} required />
              </div>
            </div>

            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" placeholder="you@example.com"
                value={form.email} onChange={onChange} required />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" placeholder="Min. 6 characters"
                value={form.password} onChange={onChange} required />
              {form.password && (
                <div className="pwd-strength">
                  <div className={barClass(1)} /><div className={barClass(2)} /><div className={barClass(3)} />
                </div>
              )}
            </div>

            <div className="field">
              <label htmlFor="confirm">Confirm password</label>
              <input id="confirm" name="confirm" type="password" placeholder="Repeat password"
                value={form.confirm} onChange={onChange} required />
            </div>

            <button type="submit" className="btn-submit" disabled={loading}>
              {loading && <span className="spin" />}
              {loading ? 'Creating…' : 'Create account'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

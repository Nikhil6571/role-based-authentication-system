import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AVATAR_BASE = '/uploads/';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase()
    : '?';

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="nav-logo">
        Auth<em>App</em>
      </Link>

      <div className="nav-links">
        <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}>
          Dashboard
        </Link>
        <Link to="/profile" className={`nav-link ${isActive('/profile') ? 'active' : ''}`}>
          Profile
        </Link>
        {isAdmin && (
          <Link to="/admin" className={`nav-link nav-link--admin ${isActive('/admin') ? 'active' : ''}`}>
            ⚡ Admin
          </Link>
        )}
      </div>

      <div className="nav-right">
        <div className="nav-avatar-wrap">
          {user?.avatar ? (
            <img
              src={`${AVATAR_BASE}${user.avatar}`}
              alt="avatar"
              className="nav-avatar-img"
            />
          ) : (
            <div className="nav-avatar-initials">{initials}</div>
          )}
        </div>
        <div className="nav-user-info">
          <span className="nav-name">{user?.firstName} {user?.lastName}</span>
          <span className={`nav-role ${user?.role === 'admin' ? 'role-admin' : 'role-user'}`}>
            {user?.role}
          </span>
        </div>
        <button className="btn-logout" onClick={handleLogout}>Log out</button>
      </div>
    </nav>
  );
}

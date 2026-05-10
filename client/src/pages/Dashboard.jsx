import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AVATAR_BASE = '/uploads/';

export default function Dashboard() {
  const { user } = useAuth();

  const joined = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', { year:'numeric', month:'long', day:'numeric' })
    : '—';

  const initials = user
    ? `${user.firstName?.[0]??''}${user.lastName?.[0]??''}`.toUpperCase()
    : '?';

  return (
    <div className="dash-shell">
      <div className="dash-body">
        {/* Welcome */}
        <div className="dash-greeting">
          <p className="label">Dashboard</p>
          <h1>Hey, {user?.firstName} 👋</h1>
          <p>You're securely authenticated as <strong>{user?.role}</strong>.</p>
        </div>

        {/* Stats */}
        <div className="dash-stats">
          <div className="stat-tile">
            <div className="ico">🔐</div>
            <div className="lbl">Auth</div>
            <div className="val">JWT Bearer</div>
          </div>
          <div className="stat-tile">
            <div className="ico">🛡️</div>
            <div className="lbl">Role</div>
            <div className={`val role-badge ${user?.role === 'admin' ? 'role-badge--admin' : 'role-badge--user'}`}>
              {user?.role}
            </div>
          </div>
          <div className="stat-tile">
            <div className="ico">✅</div>
            <div className="lbl">Session</div>
            <div className="val">Active</div>
          </div>
          <div className="stat-tile">
            <div className="ico">📅</div>
            <div className="lbl">Joined</div>
            <div className="val" style={{ fontSize:'15px' }}>{joined}</div>
          </div>
        </div>

        {/* Profile card */}
        <div className="dash-profile-card">
          <div className="profile-card-header">
            <h3>Profile Information</h3>
            <Link to="/profile" className="btn-edit-profile">✏️ Edit Profile</Link>
          </div>

          <div className="profile-card-body">
            {/* Avatar */}
            <div className="profile-avatar-section">
              {user?.avatar ? (
                <img src={`${AVATAR_BASE}${user.avatar}`} alt="avatar" className="profile-avatar-lg" />
              ) : (
                <div className="profile-avatar-placeholder">{initials}</div>
              )}
              <span className={`profile-role-tag ${user?.role === 'admin' ? 'tag-admin' : 'tag-user'}`}>
                {user?.role}
              </span>
            </div>

            {/* Fields */}
            <div className="profile-grid">
              <div className="pf"><span className="pf-label">First Name</span><span className="pf-val">{user?.firstName}</span></div>
              <div className="pf"><span className="pf-label">Last Name</span><span className="pf-val">{user?.lastName}</span></div>
              <div className="pf"><span className="pf-label">Email</span><span className="pf-val">{user?.email}</span></div>
              <div className="pf">
                <span className="pf-label">User ID</span>
                <span className="pf-val" style={{ fontFamily:'monospace', fontSize:'11px', color:'var(--c-muted)' }}>{user?._id}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

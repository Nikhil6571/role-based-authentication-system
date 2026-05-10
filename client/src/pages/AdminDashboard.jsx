import { useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const AVATAR_BASE = '/uploads/';

export default function AdminDashboard() {
  const { user: me } = useAuth();

  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [msg,     setMsg]     = useState('');

  // Confirm delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getAllUsers();
      setUsers(data.users);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const flash = (text) => { setMsg(text); setTimeout(() => setMsg(''), 3000); };

  const handleRoleToggle = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      await adminAPI.updateRole(userId, newRole);
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: newRole } : u));
      flash(`Role updated to "${newRole}"`);
    } catch (err) {
      setError(err.response?.data?.message || 'Role update failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminAPI.deleteUser(deleteTarget._id);
      setUsers(prev => prev.filter(u => u._id !== deleteTarget._id));
      setDeleteTarget(null);
      flash('User deleted successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed.');
      setDeleteTarget(null);
    }
  };

  const adminCount = users.filter(u => u.role === 'admin').length;
  const userCount  = users.filter(u => u.role === 'user').length;

  return (
    <div className="dash-shell">
      <div className="dash-body">
        {/* Header */}
        <div className="dash-greeting">
          <p className="label">Admin Panel</p>
          <h1>User Management ⚡</h1>
          <p>Manage roles, view accounts, and control access.</p>
        </div>

        {/* Stats */}
        <div className="dash-stats" style={{ marginBottom: '28px' }}>
          <div className="stat-tile">
            <div className="ico">👥</div>
            <div className="lbl">Total Users</div>
            <div className="val">{users.length}</div>
          </div>
          <div className="stat-tile">
            <div className="ico">⚡</div>
            <div className="lbl">Admins</div>
            <div className="val">{adminCount}</div>
          </div>
          <div className="stat-tile">
            <div className="ico">👤</div>
            <div className="lbl">Regular Users</div>
            <div className="val">{userCount}</div>
          </div>
        </div>

        {/* Flash messages */}
        {msg   && <div className="alert alert-ok"  style={{ marginBottom:'16px' }}>✓ {msg}</div>}
        {error && <div className="alert alert-err" style={{ marginBottom:'16px' }}>⚠ {error}</div>}

        {/* Table */}
        <div className="admin-table-card">
          <div className="admin-table-header">
            <h3>All Users</h3>
            <button className="btn-refresh" onClick={fetchUsers}>↻ Refresh</button>
          </div>

          {loading ? (
            <div className="table-loading"><div className="ring" /></div>
          ) : (
            <div className="table-wrap">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const isSelf    = u._id === me?._id;
                    const initials  = `${u.firstName?.[0]??''}${u.lastName?.[0]??''}`.toUpperCase();
                    const joined    = new Date(u.createdAt).toLocaleDateString('en-IN', { year:'numeric', month:'short', day:'numeric' });

                    return (
                      <tr key={u._id} className={isSelf ? 'row-self' : ''}>
                        {/* User */}
                        <td>
                          <div className="table-user-cell">
                            {u.avatar ? (
                              <img src={`${AVATAR_BASE}${u.avatar}`} alt="" className="table-avatar" />
                            ) : (
                              <div className="table-avatar-initials">{initials}</div>
                            )}
                            <div>
                              <div className="table-name">
                                {u.firstName} {u.lastName}
                                {isSelf && <span className="self-tag">you</span>}
                              </div>
                              <div className="table-id">{u._id}</div>
                            </div>
                          </div>
                        </td>

                        {/* Email */}
                        <td className="table-email">{u.email}</td>

                        {/* Role */}
                        <td>
                          <span className={`role-pill ${u.role === 'admin' ? 'pill-admin' : 'pill-user'}`}>
                            {u.role}
                          </span>
                        </td>

                        {/* Joined */}
                        <td className="table-date">{joined}</td>

                        {/* Actions */}
                        <td>
                          <div className="table-actions">
                            {!isSelf && (
                              <>
                                <button
                                  className={`btn-role-toggle ${u.role === 'admin' ? 'demote' : 'promote'}`}
                                  onClick={() => handleRoleToggle(u._id, u.role)}
                                  title={u.role === 'admin' ? 'Demote to user' : 'Promote to admin'}
                                >
                                  {u.role === 'admin' ? '↓ Demote' : '↑ Promote'}
                                </button>
                                <button
                                  className="btn-delete-user"
                                  onClick={() => setDeleteTarget(u)}
                                  title="Delete user"
                                >
                                  🗑
                                </button>
                              </>
                            )}
                            {isSelf && <span className="action-na">—</span>}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ── Delete Confirm Modal ── */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal-title">Delete User?</h3>
            <p className="modal-body">
              You are about to permanently delete{' '}
              <strong>{deleteTarget.firstName} {deleteTarget.lastName}</strong>{' '}
              ({deleteTarget.email}). This cannot be undone.
            </p>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button className="btn-confirm-delete" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

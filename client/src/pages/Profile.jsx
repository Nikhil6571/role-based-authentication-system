import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

const AVATAR_BASE = '/uploads/';

export default function Profile() {
  const { user, updateUser } = useAuth();

  // ── Name form ──────────────────────────────────────────────────────────────
  const [nameForm,    setNameForm]    = useState({ firstName: user?.firstName || '', lastName: user?.lastName || '' });
  const [nameLoading, setNameLoading] = useState(false);
  const [nameMsg,     setNameMsg]     = useState({ type: '', text: '' });

  // ── Password form ──────────────────────────────────────────────────────────
  const [pwdForm,    setPwdForm]    = useState({ currentPassword: '', newPassword: '', confirmNew: '' });
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdMsg,     setPwdMsg]     = useState({ type: '', text: '' });

  // ── Avatar ─────────────────────────────────────────────────────────────────
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile,    setAvatarFile]    = useState(null);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [avatarMsg,     setAvatarMsg]     = useState({ type: '', text: '' });
  const fileRef = useRef();

  const initials = user
    ? `${user.firstName?.[0]??''}${user.lastName?.[0]??''}`.toUpperCase()
    : '?';

  // ── Handlers ───────────────────────────────────────────────────────────────
  const onNameChange = (e) => setNameForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const onPwdChange  = (e) => setPwdForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleNameSubmit = async (e) => {
    e.preventDefault();
    if (!nameForm.firstName.trim() || !nameForm.lastName.trim())
      return setNameMsg({ type: 'err', text: 'Both fields are required.' });
    setNameLoading(true);
    setNameMsg({ type: '', text: '' });
    try {
      const { data } = await authAPI.updateProfile(nameForm);
      updateUser(data.user);
      setNameMsg({ type: 'ok', text: 'Name updated successfully!' });
    } catch (err) {
      setNameMsg({ type: 'err', text: err.response?.data?.message || 'Update failed.' });
    } finally { setNameLoading(false); }
  };

  const handlePwdSubmit = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmNew)
      return setPwdMsg({ type: 'err', text: "New passwords don't match." });
    if (pwdForm.newPassword.length < 6)
      return setPwdMsg({ type: 'err', text: 'New password must be at least 6 characters.' });
    setPwdLoading(true);
    setPwdMsg({ type: '', text: '' });
    try {
      const { data } = await authAPI.updatePassword({
        currentPassword: pwdForm.currentPassword,
        newPassword:     pwdForm.newPassword,
      });
      setPwdMsg({ type: 'ok', text: data.message });
      setPwdForm({ currentPassword: '', newPassword: '', confirmNew: '' });
    } catch (err) {
      setPwdMsg({ type: 'err', text: err.response?.data?.message || 'Password update failed.' });
    } finally { setPwdLoading(false); }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setAvatarMsg({ type: '', text: '' });
  };

  const handleAvatarUpload = async () => {
    if (!avatarFile) return;
    setAvatarLoading(true);
    setAvatarMsg({ type: '', text: '' });
    try {
      const fd = new FormData();
      fd.append('avatar', avatarFile);
      const { data } = await authAPI.uploadAvatar(fd);
      updateUser(data.user);
      setAvatarMsg({ type: 'ok', text: 'Profile picture updated!' });
      setAvatarFile(null);
      setAvatarPreview(null);
    } catch (err) {
      setAvatarMsg({ type: 'err', text: err.response?.data?.message || 'Upload failed.' });
    } finally { setAvatarLoading(false); }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="dash-shell">
      <div className="dash-body">
        <div className="dash-greeting">
          <p className="label">Settings</p>
          <h1>Your Profile</h1>
          <p>Manage your account details, photo and security.</p>
        </div>

        <div className="profile-sections">

          {/* ── Avatar Section ── */}
          <section className="profile-section">
            <div className="section-header">
              <h2>Profile Photo</h2>
              <p>JPG, PNG or WEBP · Max 2 MB</p>
            </div>

            <div className="avatar-editor">
              <div className="avatar-current">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="preview" className="avatar-lg" />
                ) : user?.avatar ? (
                  <img src={`${AVATAR_BASE}${user.avatar}`} alt="avatar" className="avatar-lg" />
                ) : (
                  <div className="avatar-placeholder-lg">{initials}</div>
                )}
                {avatarPreview && <span className="avatar-preview-tag">Preview</span>}
              </div>

              <div className="avatar-actions">
                <input
                  ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp"
                  style={{ display: 'none' }} onChange={handleFileSelect}
                />
                <button className="btn-secondary" onClick={() => fileRef.current.click()}>
                  📁 Choose Photo
                </button>
                {avatarFile && (
                  <button className="btn-primary-sm" onClick={handleAvatarUpload} disabled={avatarLoading}>
                    {avatarLoading && <span className="spin-sm" />}
                    {avatarLoading ? 'Uploading…' : '✓ Save Photo'}
                  </button>
                )}
                {avatarMsg.text && (
                  <div className={`alert ${avatarMsg.type === 'ok' ? 'alert-ok' : 'alert-err'}`}>
                    {avatarMsg.type === 'ok' ? '✓' : '⚠'} {avatarMsg.text}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* ── Name Section ── */}
          <section className="profile-section">
            <div className="section-header">
              <h2>Display Name</h2>
              <p>Update your first and last name</p>
            </div>

            <form onSubmit={handleNameSubmit} className="profile-form">
              {nameMsg.text && (
                <div className={`alert ${nameMsg.type === 'ok' ? 'alert-ok' : 'alert-err'}`}>
                  {nameMsg.type === 'ok' ? '✓' : '⚠'} {nameMsg.text}
                </div>
              )}
              <div className="row-2">
                <div className="field">
                  <label htmlFor="firstName">First name</label>
                  <input
                    id="firstName" name="firstName" type="text"
                    value={nameForm.firstName} onChange={onNameChange} required
                  />
                </div>
                <div className="field">
                  <label htmlFor="lastName">Last name</label>
                  <input
                    id="lastName" name="lastName" type="text"
                    value={nameForm.lastName} onChange={onNameChange} required
                  />
                </div>
              </div>
              <div className="field readonly-field">
                <label>Email address</label>
                <input type="email" value={user?.email || ''} disabled />
                <span className="field-hint">Email cannot be changed</span>
              </div>
              <button type="submit" className="btn-primary-sm" disabled={nameLoading}>
                {nameLoading && <span className="spin-sm" />}
                {nameLoading ? 'Saving…' : 'Save changes'}
              </button>
            </form>
          </section>

          {/* ── Password Section ── */}
          <section className="profile-section">
            <div className="section-header">
              <h2>Change Password</h2>
              <p>Choose a strong password with at least 6 characters</p>
            </div>

            <form onSubmit={handlePwdSubmit} className="profile-form">
              {pwdMsg.text && (
                <div className={`alert ${pwdMsg.type === 'ok' ? 'alert-ok' : 'alert-err'}`}>
                  {pwdMsg.type === 'ok' ? '✓' : '⚠'} {pwdMsg.text}
                </div>
              )}
              <div className="field">
                <label htmlFor="currentPassword">Current password</label>
                <input
                  id="currentPassword" name="currentPassword" type="password"
                  placeholder="Your current password"
                  value={pwdForm.currentPassword} onChange={onPwdChange} required
                />
              </div>
              <div className="field">
                <label htmlFor="newPassword">New password</label>
                <input
                  id="newPassword" name="newPassword" type="password"
                  placeholder="Min. 6 characters"
                  value={pwdForm.newPassword} onChange={onPwdChange} required
                />
              </div>
              <div className="field">
                <label htmlFor="confirmNew">Confirm new password</label>
                <input
                  id="confirmNew" name="confirmNew" type="password"
                  placeholder="Repeat new password"
                  value={pwdForm.confirmNew} onChange={onPwdChange} required
                />
              </div>
              <button type="submit" className="btn-primary-sm" disabled={pwdLoading}>
                {pwdLoading && <span className="spin-sm" />}
                {pwdLoading ? 'Updating…' : 'Update password'}
              </button>
            </form>
          </section>

        </div>
      </div>
    </div>
  );
}
